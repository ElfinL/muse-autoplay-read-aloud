(function () {
  'use strict';
  var KEY = 'ellieAutoplayEnabled';
  var statusEl = document.getElementById('status');
  var toggleBtn = document.getElementById('toggle');

  function render(enabled, extra) {
    toggleBtn.textContent = enabled ? '關閉自動朗讀' : '開啟自動朗讀';
    statusEl.textContent = (enabled ? '狀態：已開啟' : '狀態：已關閉') + (extra ? '（' + extra + '）' : '');
  }
  function readEnabled(cb) {
    chrome.storage.local.get([KEY], function (res) { cb(!!(res && res[KEY])); });
  }
  function refreshFromTab(enabled) {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      var tab = tabs && tabs[0];
      if (!tab || !tab.id) { render(enabled); return; }
      chrome.tabs.sendMessage(tab.id, { type: 'ellie-autoplay-status' }, function (resp) {
        if (chrome.runtime.lastError || !resp) { render(enabled, '目前分頁不是 Muse 聊天頁'); return; }
        var extra = resp.playing ? '播放中' : (resp.unlocked ? '聲音已啟用' : '尚未啟用聲音');
        render(resp.enabled, extra);
      });
    });
  }
  readEnabled(refreshFromTab);
  toggleBtn.addEventListener('click', function () {
    readEnabled(function (enabled) {
      var next = !enabled;
      var obj = {}; obj[KEY] = next;
      chrome.storage.local.set(obj, function () { refreshFromTab(next); });
    });
  });
})();
