# Muse 自動朗讀播放 — muse.ai 朗讀自動播放插件 / Muse Autoplay Read-Aloud Extension for muse.ai

讓 Muse 網頁版聊天中的朗讀語音附件自動播放：回覆一完成，聲音自己響起，你切到其他分頁工作也聽得到。
Makes read-aloud voice attachments in Muse web chat play automatically: the moment a reply finishes, you hear it — even while working in another tab.

---

## 為什麼需要這個插件 / Why this extension matters

Muse 的聊天可以附上語音朗讀，但語音附件預設**不會自動播放**，要手動點播放鈕。這帶來兩個實際問題：

1. **不知道回覆何時完成。** 你把任務交給 Muse 後切去做別的事，只能一直切回來盯畫面，或乾等。
2. **主動訊息聽不到。** Muse 的提醒和主動更新如果沒人點播放，就只是躺在聊天紀錄裡的一行字。

這個插件把「回覆完成」變成一個**聽得見的訊號**：分頁開著（哪怕在背景），新語音就自動依序播放，你用耳朵就能知道它做完了、說了什麼。

它不是 Muse 官方功能，而是使用者自己做的補丁：只在 muse.ai 頁面上偵測新出現的語音附件並觸發播放，不蒐集、不上傳任何資料（見下方「隱私」）。

Muse chat can attach read-aloud voice notes, but they do **not** autoplay — you must click play. That creates two practical problems:

1. **You can't tell when a reply is done.** You hand Muse a task, switch away, and must keep checking the tab.
2. **Proactive messages go unheard.** Reminders and proactive updates just sit in the chat history until someone clicks them.

This extension turns "reply finished" into an **audible signal**: as long as the tab is open (even in the background), new voice notes play automatically in order, so you can hear that Muse finished and what it said.

It is not an official Muse feature; it is a user-built patch. It only detects new voice attachments on muse.ai pages and triggers playback. It collects and uploads nothing (see "Privacy" below).

---

## 效果是怎麼來的：兩半缺一不可 / How the effect works: two halves, both required

自動朗讀由兩半組成，少了任何一半都不成立：

**第一半：讓你的 Muse 每篇回覆都附上朗讀語音。** 插件只能播放頁面上已經存在的語音；如果回覆沒有語音附件，插件無事可做。設定方法見下一節——本質上是給你的 Muse 一條長期指示：每篇回覆最後附上一段朗讀全文的語音。

**第二半：這個插件自動播放新語音。** 插件偵測聊天中新出現的語音附件，依序播放，不重播舊的，也尊重你手動暫停。

Auto read-aloud has two halves; either one alone does nothing:

**Half 1: make your Muse attach a read-aloud voice note to every reply.** The extension can only play voice notes that already exist on the page. Setup is in the next section — in essence, a standing instruction telling your Muse to end every reply with a voice note reading the full reply aloud.

**Half 2: this extension autoplays new voice notes.** It detects newly appeared voice attachments in the chat, plays them in order, never replays old ones, and respects your manual pauses.

---

## 第一步：設定你的 Muse 每篇回覆都朗讀 / Step 1: Set up your Muse to read every reply aloud

把下面這段話貼給你的 Muse（主聊天即可）。它會把指示存進長期記憶，之後每篇回覆都會照做：

> 從現在起，你每一次回覆最後都附上一段朗讀語音，不管回覆長短。朗讀內容是回覆全文：不要唸 Markdown 符號、引用標記和連結，數字與時間改成自然口語說法；連結與來源留在文字裡就好。長回覆請分段合成、完整朗讀，不要擅自改成摘要。聲音請選一個你能長期固定使用的，並記住這個設定，之後每篇都用同一個聲音。

幾個實用提醒：

- **先試聽選聲。** 請 Muse 用幾個不同聲音各唸一小段，你挑一個順耳的再固定下來。語言與口音也可在這時一起定（例如中文朗讀、偏台灣的用語）。
- **額度成本。** 語音合成會消耗你的 Muse 使用額度，回覆越長消耗越多。介意的話，請 Muse 同時把回覆寫得精簡一點。
- **驗證方式。** 設定後隨便聊一句，看回覆最後是否出現語音附件；連續兩三篇都有，就代表設定生效。

Paste the following to your Muse (main chat is fine). It stores the instruction in long-term memory and applies it to every reply from then on:

> From now on, end every reply with a read-aloud voice note, no matter how short the reply is. The voice note reads the full reply aloud: do not read Markdown symbols, citation markers, or links; speak numbers and times in natural spoken form; keep links and sources in the text only. For long replies, synthesize in segments and read the complete text — do not silently replace it with a summary. Pick one voice you can keep using long-term, remember this setting, and use the same voice for every reply.

Practical notes:

- **Audition voices first.** Ask Muse to read a short passage in a few different voices, pick the one you like, then lock it in. Set language and accent at the same time (for example, Chinese read-aloud with Taiwan-leaning wording).
- **Quota cost.** Speech synthesis consumes your Muse usage allowance, and longer replies cost more. If that matters, ask Muse to keep replies concise as well.
- **Verify.** After setting it up, send any message and check that a voice attachment appears at the end of the reply. Two or three replies in a row with voice notes means it stuck.

---

## 第二步：安裝插件 / Step 2: Install the extension

**推薦：從 Chrome 線上應用程式商店安裝**（自動更新，免開發人員模式）：https://chromewebstore.google.com/detail/emdjjhmaneblbcigeocijiocoelhddjp
安裝後打開 muse.ai 聊天頁面，點頁面右下角的「啟用自動朗讀」按鈕即可（Chrome 規定有聲自動播放前必須先有一次使用者點擊）。

**Recommended: install from the Chrome Web Store** (auto-updates, no developer mode): https://chromewebstore.google.com/detail/emdjjhmaneblbcigeocijiocoelhddjp
After installing, open a muse.ai chat page and click the "啟用自動朗讀 / Enable autoplay" button at the bottom-right (Chrome requires one user click before audible autoplay).

以下為手動安裝方式（適用 Chrome / Edge，Manifest V3），供想自行檢視或修改程式碼的人使用：

1. 下載本倉庫：點頁面右上 **Code → Download ZIP**，解壓縮到一個固定資料夾（插件會從那裡載入，之後不要刪掉或移動它）。
2. 產生圖示檔（倉庫以純文字保存圖示，需執行一次）：在解壓縮的資料夾裡執行 `python3 tools/make-icons.py`。沒有 Python 的話，可跳過這步並把 `manifest.json` 裡的 `icons` 與 `default_icon` 欄位刪掉，插件仍可運作，只是圖示變成預設圖案。
3. 打開 `chrome://extensions`（Edge 用 `edge://extensions`），開啟右上角「開發人員模式」。
4. 點「載入未封裝項目」，選剛才解壓縮的資料夾。
5. 打開 muse.ai 聊天頁面，點頁面右下角的「啟用自動朗讀」按鈕。Chrome 規定有聲自動播放前必須先有一次使用者點擊，這是瀏覽器規則，所以第一次要手動點這一下。
6. 之後每篇回覆最後附的朗讀語音會自動依序播放。右下角浮動按鈕可隨時開關與停止；瀏覽器工具列的插件圖示也可開關。

更新方式：下載新版覆蓋原資料夾（記得重跑第 2 步產生圖示），在擴充功能頁點重新載入（↻），回到聊天頁重新整理並重新啟用聲音即可。

For Chrome / Edge (Manifest V3):

1. Download this repository: **Code → Download ZIP**, and extract it to a fixed folder (the extension loads from there; do not delete or move it afterwards).
2. Generate the icon files (the repo stores icons as plain text, so run this once): inside the extracted folder, run `python3 tools/make-icons.py`. If you have no Python, skip this step and delete the `icons` and `default_icon` fields from `manifest.json`; the extension still works, just with a default icon.
3. Open `chrome://extensions` (Edge: `edge://extensions`) and enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder.
5. Open a muse.ai chat page and click the "啟用自動朗讀 / Enable autoplay" button at the bottom-right. Chrome requires one user click before audible autoplay is allowed — a browser rule — so this first click is manual.
6. From then on, the read-aloud voice note at the end of each reply plays automatically in order. The floating button toggles and stops playback; the toolbar icon toggles it too.

To update: download the new version over the same folder (re-run step 2 for icons), click reload (↻) on the extensions page, refresh the chat page, and enable sound again.

---

## 運作原理 / How it works

- 插件在 muse.ai 頁面載入時先把已存在的語音標記為「舊的」，之後只處理新出現的語音附件，依文件順序排隊播放，不重疊。
- Muse 的語音訊息在點播放前並不存在可播放的音訊元素，所以插件的做法是**精確點按該訊息容器內的語音播放鈕**：只點有訊息標記的容器裡、標籤為播放、且看起來像語音附件的按鈕，側邊欄與其他介面按鈕永遠不會被點到。
- 每段語音的身分（訊息 ID 或來源指紋）會存進瀏覽器本機儲存，已播過的永遠不會重播，即使頁面重新整理或聊天介面重繪。
- 你手動暫停某一段時，插件把該段視為結束，不硬續播。
- 若瀏覽器擋下自動播放，插件會在你下一次點擊或按鍵時自動續播。

- On page load, the extension marks existing voice notes as "old" and only handles newly appeared ones, queueing them in document order without overlap.
- A Muse voice message has no playable audio element until its play button is clicked, so the extension **precisely clicks the voice play button inside that message's container**: only buttons inside a marked message container, labeled as play, in something that looks like a voice attachment. Side panels and other UI buttons are never clicked.
- Each voice note's identity (message ID or source fingerprint) is stored in local browser storage, so played notes never replay — even after refresh or UI re-renders.
- If you manually pause a segment, the extension treats it as finished and does not force-resume it.
- If the browser blocks autoplay, playback resumes automatically on your next click or keypress.

---

## 疑難排解 / Troubleshooting

- **完全沒聲音。** 先確認三件事：插件已載入且啟用；已點過右下角「啟用自動朗讀」；回覆最後確實有語音附件（沒有語音附件代表第一步的 Muse 設定沒生效，先回去修那一步）。
- **切分頁後沒播。** 分頁在背景時應該照播；若瀏覽器把分頁休眠或凍結（Chrome 的分頁節能功能），聲音會停。把 muse.ai 加入瀏覽器的「永遠保持活動」清單，或關閉該分頁的節能。分頁完全關閉時插件不存在，聲音自然不會播——訊息仍在聊天紀錄裡，不會消失。
- **重播舊語音。** v1.3.2 已修復；若仍發生，請在擴充功能頁重新載入插件並重新整理聊天頁。已播指紋存在本機，清除瀏覽器網站資料會讓它忘記播過什麼。
- **點錯東西。** v1.3.2 只點訊息容器內的語音播放鈕；若你看到其他介面被誤觸，請開 issue 附上版本與重現步驟。

- **No sound at all.** Check three things: the extension is loaded and enabled; you clicked the bottom-right enable button; replies actually end with a voice attachment (if not, Step 1's Muse setup didn't stick — fix that first).
- **No playback after switching tabs.** Background tabs should keep playing; if the browser puts the tab to sleep or freezes it (Chrome's tab energy-saver), sound stops. Add muse.ai to the browser's "always keep active" list or disable energy saving for that tab. With the tab fully closed the extension doesn't exist, so nothing plays — messages remain in chat history regardless.
- **Old voice notes replay.** Fixed in v1.3.2; if it still happens, reload the extension and refresh the chat page. Played fingerprints live in local storage, so clearing site data makes it forget what was played.
- **Something else gets clicked.** v1.3.2 only clicks voice play buttons inside message containers; if you see other UI being triggered, open an issue with your version and reproduction steps.

---

## 隱私 / Privacy

- 只在 muse.ai 網域運作（`host_permissions` 僅限 muse.ai），權限只有 `storage`。
- 只讀取頁面上的語音播放元素來觸發播放，不蒐集、不上傳任何資料，也沒有任何網路請求。
- 開關狀態與已播語音指紋（來源路徑雜湊，不含對話內容）只存在瀏覽器本機。
- 程式碼全部公開，上述每一句都可自行查證——這正是開源的意義。

- Runs only on muse.ai domains (`host_permissions` limited to muse.ai); the only permission is `storage`.
- It only reads voice playback elements on the page to trigger playback. It collects nothing, uploads nothing, and makes no network requests.
- Toggle state and played-voice fingerprints (source-path hashes, no conversation content) live only in local browser storage.
- The code is fully public; every claim above can be verified by reading it — that is the point of open source.

---

## 版本 / Versions

目前版本 v1.3.2（2026-12-10 實測驗收：新語音自動播放、舊語音不重播、不誤觸其他介面）。完整迭代紀錄（含失敗版本與回檔過程）見 `README-full-history.md`。

Current version v1.3.2 (verified in real use on 2026-12-10: new voice notes autoplay, old ones never replay, no stray UI clicks). Full iteration history, including failed versions and the rollback, is in `README-full-history.md`.

---

## 授權 / License

MIT License — 免費使用、修改與再散布。任何人都可以複製這套做法並驗證效果，不需要任何付費服務：Muse 免費層加這個免費插件，就是完整的鏈。

MIT License — free to use, modify, and redistribute. Anyone can replicate this setup and verify the effect with no paid service at all: Muse's free tier plus this free extension is the complete chain.
