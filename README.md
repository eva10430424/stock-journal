# 股票交易筆記（Android）

## 方法一：直接安裝 APK（推薦）
1. 用手機打開 https://github.com/eva10430424/stock-journal/releases/latest
2. 點 `stock-journal.apk` 下載，下載完點開。
3. 若跳出「不允許安裝不明應用程式」，依提示到設定允許 Chrome（或檔案管理員）安裝，再回來按「安裝」。
4. Play 保護機制若提示「無法辨識的應用程式」，選「仍要安裝」。

每次修改程式推到 main，GitHub Actions 會自動打包新版 APK 並發布在 Releases。下載新版直接安裝即可覆蓋更新，資料會保留。


## 方法二：網頁版 PWA
PWA 必須放在 HTTPS 網址上才能安裝，最簡單是用 GitHub Pages：
1. 到 github.com 註冊／登入，按右上「＋ → New repository」，名稱例如 `stock-journal`，選 Public，建立。
2. 按「uploading an existing file」，把這個資料夾內的所有檔案（index.html、stocks.js、manifest.json、sw.js、icon-192.png、icon-512.png）拖進去，按 Commit。
3. 進 repo 的 Settings → Pages → Branch 選 `main`，按 Save。等 1～2 分鐘。
4. 用手機 Chrome 打開 `https://你的帳號.github.io/stock-journal/`
5. 點右上角「安裝 App」按鈕，或 Chrome 選單 ⋮ →「安裝應用程式／加到主畫面」。

之後桌面就有「交易筆記」圖示，全螢幕執行、可離線使用。

## 注意
- 資料只存在手機本機，不會上傳。換手機或清除 Chrome 資料前，請在「設定」頁匯出 JSON 備份。
- 損益採移動平均成本法，自動扣手續費（可設券商折扣、最低 20 元）與證交稅（一般 0.3%、當沖 0.15%）。
- 輸入代號會自動帶出股票名稱；也可輸入中文名稱（例如「國泰」）從清單挑選。內建約 2,300 檔上市櫃股票與 ETF，手機連網時每週會自動從證交所／櫃買中心更新最新清單。查不到的代號自行輸入名稱一次後會被記住。
- ETF 賣出自動套用 0.1% 證交稅。
- 🧭 策略筆記：記錄每個策略的進場、出場、停損、資金控管，修改會保留版本紀錄；交易的「策略/標籤」填同名就會自動統計該策略的勝率與損益。
- 支援美股：代號是英文字母（如 AAPL）會自動切到美股，以美元計價、可輸入小數股，手續費在「設定 → 美股手續費」調整（複委託費率／最低手續費，或零佣金）。台股、美股損益分開統計。
- 已經裝過舊版的話：把新檔案覆蓋上傳到 GitHub 後，App 關掉重開兩次就會更新。
