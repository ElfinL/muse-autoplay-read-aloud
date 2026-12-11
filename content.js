// Muse 自動朗讀播放 — content script v1.3.2
// 目的：在 Muse 網頁版聊天中，偵測新出現的朗讀語音並依序自動播放。
// 瀏覽器限制：有聲自動播放通常需要使用者先與頁面互動一次。
// 因此本插件提供頁面右下角的啟用按鈕；點過一次後，後續新語音即可自動播放。
//
// v1.3.0 以實測正常的 v1.0.0 為底，只加「抑制舊語音重播」：
// 偵測與播放路徑與 v1.0.0 相同（新節點直接入列、play() 被擋時等下一次
// 點擊/按鍵續播）。抑制只發生在入列前：語音身分（訊息 ID／正規化來源，
// blob 來源時用訊息文字雜湊）已在持久已播清單中，或它插在已知舊語音
// 之前（舊訊息被捲動載入）時，才跳過。另修復重新整理後啟用需點兩次的問題，
// 並在切換聊天時重建基準。
// v1.3.1 移除 v1.0.0 的「點播放鈕」備援後實測完全不播放，證明 Muse 的
// 語音訊息在點擊播放前沒有可播的 audio 元素，點擊播放鈕是啟動播放的
// 必要路徑。v1.3.2 恢復點擊路徑但嚴格限定：只點擊「訊息容器內、且該
// 訊息尚無 audio 元素」的語音播放鈕；訊息容器以 data-message-id／
// article／li／message 標記嚴格認定，側邊欄與任務按鈕不在訊息容器內，
// 永遠不會被點擊。按鈕身分持久記錄，舊訊息的播放鈕不重播。
(function () {
  'use strict';
  if (window.__ellieAutoplayInstalled) return;
  window.__ellieAutoplayInstalled = true;

  var STORAGE_KEY = 'ellieAutoplayEnabled';
  var SEEN_KEY = 'ellieAutoplaySeenV3';
  var SEEN_LIMIT = 1000;
  var enabled = false;
  var unlocked = false; // 是否已取得頁面使用者手勢（點過啟用按鈕或頁面任意處）
  var playing = false;
  var currentAudio = null;
  var currentStopByUs = false;
  var queue = [];
  var seenAudios = new WeakSet();
  var seenButtons = new WeakSet();
  var baselineDone = false;
  var baselineUrl = '';
  var statusEl = null;
  var toggleBtn = null;
  var retryArmed = false;
  var seenKeys = {}; // 持久已播身分清單：只用來抑制舊語音重播
  var seenLoaded = false;
  var persistTimer = null;
  var playedCount = 0;
  var skippedCount = 0;

  // ---------- storage ----------
  function storageGet(cb) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get([STORAGE_KEY, SEEN_KEY], function (res) {
          cb(!!(res && res[STORAGE_KEY]), (res && res[SEEN_KEY]) || {});
        });
        return;
      }
    } catch (e) { /* fall through */ }
    try {
      var seen = {};
      try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); } catch (e) { seen = {}; }
      cb(localStorage.getItem(STORAGE_KEY) === '1', seen);
    } catch (e) { cb(false, {}); }
  }
  function persistSeen() {
    if (persistTimer) return;
    persistTimer = setTimeout(function () {
      persistTimer = null;
      var keys = Object.keys(seenKeys);
      if (keys.length > SEEN_LIMIT) {
        keys.sort(function (a, b) { return seenKeys[a] - seenKeys[b]; });
        keys.slice(0, keys.length - SEEN_LIMIT).forEach(function (k) { delete seenKeys[k]; });
      }
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          var obj = {}; obj[SEEN_KEY] = seenKeys;
          chrome.storage.local.set(obj);
          return;
        }
      } catch (e) { /* fall through */ }
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(seenKeys)); } catch (e) { /* ignore */ }
    }, 300);
  }
  function storageSet(val) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        var obj = {}; obj[STORAGE_KEY] = !!val;
        chrome.storage.local.set(obj);
        return;
      }
    } catch (e) { /* fall through */ }
    try { localStorage.setItem(STORAGE_KEY, val ? '1' : '0'); } catch (e) { /* ignore */ }
  }
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (changes, area) {
        if (area === 'local' && changes[STORAGE_KEY]) {
          setEnabled(!!changes[STORAGE_KEY].newValue, false);
        }
      });
    }
  } catch (e) { /* ignore */ }

  // ---------- UI ----------
  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }
  function renderToggle() {
    if (!toggleBtn) return;
    if (!enabled) {
      toggleBtn.textContent = '啟用自動朗讀';
      toggleBtn.setAttribute('aria-pressed', 'false');
      setStatus('已關閉');
    } else if (!unlocked) {
      toggleBtn.textContent = '點我啟用聲音';
      toggleBtn.setAttribute('aria-pressed', 'true');
      setStatus('已開啟，點按鈕啟用聲音');
    } else {
      toggleBtn.textContent = '關閉自動朗讀';
      toggleBtn.setAttribute('aria-pressed', 'true');
      if (!playing) setStatus(queue.length ? ('等待播放（' + queue.length + '）')
        : ('已啟用，等待新朗讀（已播 ' + playedCount + '・忽略舊 ' + skippedCount + '）'));
    }
  }
  function buildUI() {
    var host = document.createElement('div');
    host.id = 'ellie-autoplay-host';
    host.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;';
    var shadow = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent = [
      ':host{all:initial}',
      '.box{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:rgba(24,24,28,.92);color:#f5f5f7;border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:10px 12px;box-shadow:0 8px 28px rgba(0,0,0,.35);max-width:260px}',
      '.title{font-size:13px;font-weight:700;margin-bottom:2px}',
      '.status{font-size:12px;opacity:.85;margin-bottom:8px;line-height:1.4}',
      '.row{display:flex;gap:8px}',
      'button{cursor:pointer;border:0;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:600}',
      '.toggle{background:#e88ca0;color:#241016}',
      '.stop{background:rgba(255,255,255,.14);color:#f5f5f7}',
      'button:focus-visible{outline:2px solid #fff;outline-offset:2px}',
    ].join('\n');
    var box = document.createElement('div');
    box.className = 'box';
    var title = document.createElement('div');
    title.className = 'title';
    title.textContent = 'Muse 自動朗讀';
    statusEl = document.createElement('div');
    statusEl.className = 'status';
    statusEl.setAttribute('role', 'status');
    var row = document.createElement('div');
    row.className = 'row';
    toggleBtn = document.createElement('button');
    toggleBtn.className = 'toggle';
    toggleBtn.type = 'button';
    toggleBtn.addEventListener('click', function () {
      var wasUnlocked = unlocked;
      unlockAudio();
      if (!enabled) {
        setEnabled(true, true);
      } else if (!wasUnlocked) {
        unlocked = true;
        markBaseline();
        renderToggle();
        playNext();
      } else {
        setEnabled(false, true);
      }
    });
    var stopBtn = document.createElement('button');
    stopBtn.className = 'stop';
    stopBtn.type = 'button';
    stopBtn.textContent = '停止';
    stopBtn.addEventListener('click', function () { stopAll(true); });
    row.appendChild(toggleBtn);
    row.appendChild(stopBtn);
    box.appendChild(title);
    box.appendChild(statusEl);
    box.appendChild(row);
    shadow.appendChild(style);
    shadow.appendChild(box);
    document.documentElement.appendChild(host);
    renderToggle();
  }
  function unlockAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        var ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
      }
    } catch (e) { /* ignore */ }
    unlocked = true;
  }

  // ---------- enable / disable ----------
  function setEnabled(val, fromPageGesture) {
    enabled = !!val;
    storageSet(enabled);
    if (enabled) {
      if (fromPageGesture) unlocked = true;
      markBaseline();
      renderToggle();
      playNext();
    } else {
      stopAll(false);
      unlocked = false;
      baselineDone = false;
      renderToggle();
    }
  }
  function stopAll(keepEnabled) {
    queue = [];
    if (currentAudio) {
      currentStopByUs = true;
      try { currentAudio.pause(); } catch (e) { /* ignore */ }
      currentAudio = null;
    }
    playing = false;
    if (keepEnabled) setStatus('已停止，等待新朗讀');
    renderToggle();
  }

  // ---------- detection ----------
  function audioSrc(el) {
    if (!el) return '';
    var src = el.currentSrc || el.src || '';
    if (!src) {
      var s = el.querySelector ? el.querySelector('source') : null;
      if (s) src = s.src || s.getAttribute('src') || '';
    }
    return src || '';
  }
  function isPlayableAudio(el) {
    if (!el || el.tagName !== 'AUDIO') return false;
    if (el.dataset && el.dataset.ellieSkip === '1') return false;
    return true; // src 可能稍後才載入；播放時再確認
  }
  function findAudios() {
    var list = [];
    try { list = Array.prototype.slice.call(document.querySelectorAll('audio')); } catch (e) { list = []; }
    return list.filter(isPlayableAudio);
  }
  // ---------- 語音身分（只用於抑制舊語音重播） ----------
  var SIGNATURE_PARAMS = {
    sig: 1, signature: 1, token: 1, auth: 1, expires: 1, exp: 1, policy: 1,
    'x-amz-signature': 1, 'x-amz-credential': 1, 'x-amz-date': 1, 'x-amz-expires': 1,
    'x-amz-security-token': 1, 'key-pair-id': 1, 'x-goog-signature': 1, 'x-goog-credential': 1,
    'x-goog-date': 1, 'x-goog-expires': 1
  };
  function normalizeSrc(src) {
    if (!src) return '';
    try {
      var u = new URL(src, location.href);
      var keep = [];
      u.searchParams.forEach(function (v, k) {
        if (!SIGNATURE_PARAMS[k.toLowerCase()]) keep.push(k + '=' + v);
      });
      keep.sort();
      return u.origin + u.pathname + (keep.length ? '?' + keep.join('&') : '');
    } catch (e) {
      return String(src).split('#')[0];
    }
  }
  function djb2(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function messageContainerOf(el) {
    var node = el;
    var candidate = null;
    var candidateLen = 0;
    for (var i = 0; i < 14 && node; i++) {
      node = node.parentElement;
      if (!node) break;
      var tag = node.tagName || '';
      var mid = (node.getAttribute && node.getAttribute('data-message-id')) || '';
      var idAttr = (node.getAttribute && (node.getAttribute('data-testid') || node.id)) || '';
      if (mid || tag === 'ARTICLE' || tag === 'LI' || /message/i.test(idAttr)) return node;
      var len = (node.textContent || '').replace(/\s+/g, ' ').trim().length;
      if (!candidate && len >= 40) { candidate = node; candidateLen = len; }
      else if (candidate && len > candidateLen * 3) break;
    }
    return candidate || el.parentElement || el;
  }
  function messageIdOf(el) {
    var node = el;
    for (var i = 0; i < 14 && node; i++) {
      node = node.parentElement;
      if (!node || !node.getAttribute) break;
      var v = node.getAttribute('data-message-id') || '';
      if (v) return v;
      if (node.id && /message/i.test(node.id)) return node.id;
    }
    return '';
  }
  function identityOf(el) {
    var strong = [];
    var src = audioSrc(el);
    if (src && !/^blob:/i.test(src)) strong.push('s:' + normalizeSrc(src));
    var mid = messageIdOf(el);
    if (mid) strong.push('m:' + mid);
    var c = messageContainerOf(el);
    var text = c ? (c.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 240) : '';
    var secondary = text.length >= 40 ? ('h:' + djb2(text)) : null;
    return { strong: strong, secondary: secondary };
  }
  function isOldByIdentity(idn) {
    for (var i = 0; i < idn.strong.length; i++) {
      if (seenKeys[idn.strong[i]]) return true;
    }
    if (idn.strong.length) return false;
    return !!(idn.secondary && seenKeys[idn.secondary]);
  }
  function recordIdentity(idn) {
    var now = Date.now();
    idn.strong.forEach(function (k) { if (!seenKeys[k]) seenKeys[k] = now; });
    if (idn.secondary && !seenKeys[idn.secondary]) seenKeys[idn.secondary] = now;
    persistSeen();
  }
  function hasKnownAudioAfter(el, audios) {
    var idx = audios.indexOf(el);
    if (idx < 0) return false;
    for (var i = idx + 1; i < audios.length; i++) {
      if (seenAudios.has(audios[i])) return true;
      if (isOldByIdentity(identityOf(audios[i]))) return true;
    }
    return false;
  }

  // ---------- 語音播放鈕（嚴格限定訊息容器內） ----------
  function strictMessageContainerOf(el) {
    // 只認嚴格訊息容器；側邊欄、頁首、任務面板等不在訊息容器內，永遠不點。
    var node = el;
    for (var i = 0; i < 14 && node; i++) {
      node = node.parentElement;
      if (!node) break;
      var tag = node.tagName || '';
      var mid = (node.getAttribute && node.getAttribute('data-message-id')) || '';
      var idAttr = (node.getAttribute && (node.getAttribute('data-testid') || node.id)) || '';
      if (mid || tag === 'ARTICLE' || tag === 'LI' || /message/i.test(idAttr)) return node;
    }
    return null;
  }
  function buttonIdentity(btn, container) {
    var mid = messageIdOf(btn);
    if (mid) return 'b:m:' + mid;
    var text = container ? (container.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 240) : '';
    return 'b:h:' + djb2(text);
  }
  function findVoiceButtons() {
    var nodes = [];
    try {
      nodes = Array.prototype.slice.call(document.querySelectorAll('button,[role="button"]'));
    } catch (e) { nodes = []; }
    var out = [];
    nodes.forEach(function (btn) {
      var label = [
        btn.getAttribute && btn.getAttribute('aria-label'),
        btn.getAttribute && btn.getAttribute('title'),
        btn.textContent
      ].join(' ').toLowerCase();
      if (!/(play|播放|▶|►)/.test(label)) return;
      if (/(pause|暫停)/.test(label)) return;
      if (/(任務|task|goal|目標|設定|settings|menu|選單|sidebar|側邊)/i.test(label)) return;
      var container = strictMessageContainerOf(btn);
      if (!container) return; // 不在訊息容器內：不點（任務按鈕等）
      if (container.querySelector && container.querySelector('audio')) return; // 已有 audio，走 audio 路徑
      if (container.querySelector && container.querySelector('video')) return;
      var text = container.textContent || '';
      var looksVoice = /\b\d{1,2}:\d{2}\b/.test(text) ||
        /(audio|voice|語音|mp3|m4a|wav|ogg)/i.test((container.className || '') + ' ' + text + ' ' + label);
      if (!looksVoice) return;
      out.push({ btn: btn, container: container, id: buttonIdentity(btn, container) });
    });
    return out;
  }
  function hasKnownCandidateAfter(candidates, idx) {
    for (var i = idx + 1; i < candidates.length; i++) {
      var c = candidates[i];
      if (c.type === 'audio') {
        if (seenAudios.has(c.el)) return true;
        if (isOldByIdentity(identityOf(c.el))) return true;
      } else if (c.type === 'button') {
        if (seenButtons.has(c.el)) return true;
        if (seenKeys[c.id]) return true;
      }
    }
    return false;
  }

  function markBaseline() {
    // 啟用當下已存在的語音視為舊訊息，不自動播放，避免一開啟就重播歷史。
    findAudios().forEach(function (el) {
      seenAudios.add(el);
      attachAudioListeners(el);
      recordIdentity(identityOf(el));
    });
    findVoiceButtons().forEach(function (vb) {
      seenButtons.add(vb.btn);
      if (!seenKeys[vb.id]) seenKeys[vb.id] = Date.now();
    });
    persistSeen();
    baselineUrl = location.href;
    baselineDone = true;
  }
  function scan() {
    if (!enabled || !baselineDone || !seenLoaded) return;
    if (location.href !== baselineUrl) {
      // SPA 切換到另一個聊天：重新建立基準，避免把該聊天的歷史當新訊息播。
      markBaseline();
      return;
    }
    var candidates = [];
    findAudios().forEach(function (el) { candidates.push({ type: 'audio', el: el }); });
    findVoiceButtons().forEach(function (vb) {
      candidates.push({ type: 'button', el: vb.btn, container: vb.container, id: vb.id });
    });
    candidates.sort(function (a, b) {
      var pos = a.el.compareDocumentPosition(b.el);
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
      if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
      return 0;
    });
    candidates.forEach(function (cand, idx) {
      if (cand.type === 'audio') {
        var el = cand.el;
        if (seenAudios.has(el)) return;
        seenAudios.add(el);
        attachAudioListeners(el);
        // 使用者已經在播這一段：不重播，只記錄身分。
        if (!el.paused && !el.ended) { recordIdentity(identityOf(el)); return; }
        var idn = identityOf(el);
        if (isOldByIdentity(idn) || hasKnownCandidateAfter(candidates, idx)) {
          skippedCount++;
          recordIdentity(idn);
          return;
        }
        recordIdentity(idn);
        queue.push({ type: 'audio', el: el });
      } else {
        var btn = cand.el;
        if (seenButtons.has(btn)) return;
        seenButtons.add(btn);
        if (seenKeys[cand.id] || hasKnownCandidateAfter(candidates, idx)) {
          skippedCount++;
          if (!seenKeys[cand.id]) seenKeys[cand.id] = Date.now();
          persistSeen();
          return;
        }
        seenKeys[cand.id] = Date.now();
        persistSeen();
        queue.push({ type: 'button', el: btn, container: cand.container, id: cand.id });
      }
    });
    if (queue.length) renderToggle();
    playNext();
  }

  // ---------- playback ----------
  function attachAudioListeners(el) {
    if (!el || el.__ellieListeners) return;
    el.__ellieListeners = true;
    el.addEventListener('ended', function () {
      if (currentAudio === el) { currentAudio = null; playing = false; renderToggle(); playNext(); }
    });
    el.addEventListener('error', function () {
      if (currentAudio === el) { currentAudio = null; playing = false; setStatus('這段語音載入失敗，已跳過'); playNext(); }
    }, true);
    el.addEventListener('pause', function () {
      if (currentAudio !== el || el.ended) return;
      if (currentStopByUs) { currentStopByUs = false; return; }
      // 使用者手動暫停：尊重它，不自動續播這一段。
      currentAudio = null;
      playing = false;
      setStatus('你已暫停，等待下一段新朗讀');
      playNext();
    });
  }
  function armRetryOnGesture(item) {
    if (retryArmed) return;
    retryArmed = true;
    var retry = function () {
      retryArmed = false;
      document.removeEventListener('pointerdown', retry, true);
      document.removeEventListener('keydown', retry, true);
      unlocked = true;
      if (item) queue.unshift(item);
      renderToggle();
      playNext();
    };
    document.addEventListener('pointerdown', retry, true);
    document.addEventListener('keydown', retry, true);
  }
  function playAudioItem(item) {
    var el = item.el;
    if (!document.contains(el)) { playNext(); return; }
    if (!audioSrc(el)) {
      // src 尚未載入：等一下再試，最多等約 5 秒。
      item.tries = (item.tries || 0) + 1;
      if (item.tries <= 10) {
        setTimeout(function () { queue.unshift(item); playNext(); }, 500);
        playing = false;
        return;
      }
      playNext();
      return;
    }
    currentAudio = el;
    playing = true;
    setStatus('播放中…');
    var p;
    try { p = el.play(); } catch (e) { p = Promise.reject(e); }
    if (p && typeof p.then === 'function') {
      p.then(function () { if (!el.paused && !item.counted) { item.counted = true; playedCount++; } }, function () {
        playing = false;
        currentAudio = null;
        unlocked = false;
        renderToggle();
        setStatus('瀏覽器擋下自動播放，點一下頁面即可繼續');
        armRetryOnGesture(item);
      });
    }
  }
  function playButtonItem(item) {
    var btn = item.el;
    if (!document.contains(btn)) { playNext(); return; }
    // 點擊前再確認一次：仍在訊息容器內、且該訊息尚無 audio（有 audio 就走 audio 路徑）。
    var container = strictMessageContainerOf(btn);
    if (!container) { playNext(); return; }
    var existing = container.querySelector ? container.querySelector('audio') : null;
    if (existing) {
      seenAudios.add(existing);
      attachAudioListeners(existing);
      recordIdentity(identityOf(existing));
      queue.unshift({ type: 'audio', el: existing });
      playNext();
      return;
    }
    playing = true;
    setStatus('播放中…');
    try { btn.click(); } catch (e) { playing = false; playNext(); return; }
    var waited = 0;
    var timer = setInterval(function () {
      waited += 250;
      var audios = findAudios();
      var active = null;
      for (var i = 0; i < audios.length; i++) {
        if (!audios[i].paused && !audios[i].ended) { active = audios[i]; break; }
      }
      if (container.querySelector) {
        var inContainer = container.querySelector('audio');
        if (inContainer) {
          seenAudios.add(inContainer);
          attachAudioListeners(inContainer);
          if (inContainer.ended) {
            // 語音在偵測到之前就播完了：直接視為完成。
            clearInterval(timer);
            recordIdentity(identityOf(inContainer));
            if (!item.counted) { item.counted = true; playedCount++; }
            playing = false;
            renderToggle();
            playNext();
            return;
          }
          if (!active && !inContainer.paused) active = inContainer;
        }
      }
      if (active) {
        clearInterval(timer);
        seenAudios.add(active);
        attachAudioListeners(active);
        recordIdentity(identityOf(active));
        currentAudio = active;
        if (!item.counted) { item.counted = true; playedCount++; }
        return; // ended / pause 事件會接手下一段
      }
      if (waited >= 3000) {
        clearInterval(timer);
        playing = false;
        setStatus('找不到可播放的語音，已跳過');
        renderToggle();
        playNext();
      }
    }, 250);
  }
  function playNext() {
    if (!enabled || !unlocked || playing) return;
    var item = queue.shift();
    if (!item) { renderToggle(); return; }
    if (item.type === 'button') playButtonItem(item);
    else playAudioItem(item);
  }

  // ---------- observe ----------
  function startObserver() {
    var observer = new MutationObserver(function () { scan(); });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['src']
    });
    setInterval(scan, 2000); // SPA 虛擬清單的保險掃描
  }

  // ---------- popup 通訊 ----------
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
        if (msg && msg.type === 'ellie-autoplay-status') {
          sendResponse({ enabled: enabled, unlocked: unlocked, playing: playing, queued: queue.length });
        }
        return false;
      });
    }
  } catch (e) { /* ignore */ }

  // ---------- init ----------
  function init() {
    buildUI();
    startObserver();
    storageGet(function (val, seen) {
      enabled = !!val;
      if (seen && typeof seen === 'object') seenKeys = seen;
      seenLoaded = true;
      if (enabled) markBaseline(); // 重新整理後不重播舊語音；仍需點按鈕啟用聲音
      renderToggle();
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
