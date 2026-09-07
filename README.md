# Neon Breakout (經典霓虹打磚塊)

一個以 **HTML5 Canvas** 與現代霓虹（Neon）視覺效果打造的經典打磚塊遊戲。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-cyan.svg)
![Vite](https://img.shields.io/badge/Vite-6-purple.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-sky.svg)

---

## ✨ 遊戲特色

- 🌈 **現代霓虹光暈美學**：球拍、彩球與彩虹磚塊均具備 Neon 發光視覺與拖尾粒子特效。
- 💥 **碎磚粒子噴發**：擊碎磚塊時會向外噴射對應色彩的動態發光碎片。
- 📐 **動態反彈角度機制**：球擊中球拍中心垂直向上彈射；打在球拍邊緣折射角最高可達 60°，方便瞄準角落死角磚塊。
- 🕹️ **雙操作模式**：
  - **滑鼠控制**：在畫布內滑動，球拍即時水平跟隨。
  - **鍵盤操作**：左右方向鍵 `←` / `→` 或 `A` / `D`。
  - **手機觸控**：支援行動裝置與平板螢幕滑動拖曳。
- 🔊 **復古 8-Bit Web Audio 音效**：內建 Procedural 8-bit 合成器音效（擊球、擊碎磚塊階梯升調、失誤音效與過關慶祝），可一鍵靜音。
- 🏆 **最高紀錄自動儲存**：分數與連擊自動記錄於瀏覽器 LocalStorage。
- ⚡ **多難度支援**：提供「輕鬆（5 命）」、「標準（3 命）」與「挑戰（高速小球拍）」三種模式。

---

## 🚀 部署到 GitHub (GitHub Pages)

本專案已為您預先設定好 GitHub 相關設定（包含 `vite.config.ts` 中的相對路徑 `base: './'` 與自動部署工作流程）。

### 方法一：使用自動化 GitHub Actions（最推薦）

1. 將本專案推送到您的 GitHub 儲存庫（Repository）。
2. 在您的 GitHub 儲存庫頁面，點選頂部 **Settings**（設定）。
3. 在左側選單點選 **Pages**。
4. 在 **Build and deployment** 下方的 **Source**，切換為 **GitHub Actions**。
5. 下次推送至 `main` 分支時，`.github/workflows/deploy.yml` 將會自動編譯並發布到 GitHub Pages！
6. 部署完成後，您即可透過 `https://<您的帳號>.github.io/<儲存庫名稱>/` 線上暢玩。

---

### 方法二：本機編譯後上傳

1. 在終端機執行：
   ```bash
   npm install
   npm run build
   ```
2. 編譯完成後的靜態檔案皆存放於 `dist/` 資料夾中。
3. 您可以將 `dist` 的內容發布到任何靜態網站主機（GitHub Pages, Vercel, Netlify, Cloudflare Pages 等）。

---

### 方法三：單一 HTML 檔案直接開啟（免安裝）

本專案同時包含零依賴的單檔版本 `breakout.html`：
- 直接在電腦上用任何瀏覽器（Chrome、Edge、Safari、Firefox）雙擊開啟 `breakout.html` 即可立即遊玩！

---

## 💻 本地端開發 (Local Development)

```bash
# 1. 安裝依賴
npm install

# 2. 啟動開發伺服器
npm run dev

# 3. 專案打包
npm run build
```

---

## ⌨️ 鍵盤快捷鍵

| 按鍵 | 功能 |
| :--- | :--- |
| `←` / `→` 或 `A` / `D` | 移動球拍 |
| `Space` (空白鍵) | 開始遊戲 / 暫停 / 繼續 |
| `M` 鍵 | 音效開啟 / 靜音切換 |
| `R` 鍵 | 重置遊戲 |
