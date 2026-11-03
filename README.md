# 💍 Vowify (誓約)

> 現代化電子喜帖與婚禮管理平台 — 打造高質感數位喜帖、即時掌握賓客 RSVP 與互動體驗。

---

## ⚡ 技術棧 (Tech Stack)

- **前端框架**：[Next.js 16 (App Router)](https://nextjs.org) + [React 19](https://react.dev) + TypeScript
- **樣式與動效**：[Tailwind CSS v4](https://tailwindcss.com) + [Framer Motion](https://motion.dev) + [Lucide Icons](https://lucide.dev)
- **資料庫與認證**：[Supabase](https://supabase.com) (PostgreSQL / Auth)
- **快取與速率限制**：[Redis](https://redis.io) (`ioredis`)
- **郵件服務**：[Resend](https://resend.com) (OTP 驗證碼與通知信)
- **表單驗證**：[Zod](https://zod.dev)
- **國際化 (i18n)**：內建多語系支援（繁中 `zh-TW`、簡中 `zh-CN`、英文 `en`、日文 `ja`）

---

## 🚀 核心功能 (Features)

- **婚禮專案總覽 (Project Hub)**：多專案管理、草稿/發布狀態控制、婚期倒數。
- **數位喜帖產生器 (Invitation Builder)**：自訂新人姓名、日期、宴席地址與專屬網址別名 (`/i/[slug]`)。
- **賓客 RSVP 與互動**：在線出席調查、祝福留言、即時統計反饋。
- **安全認證系統**：基於 Redis 的 OTP 郵件驗證碼、密碼雜湊加密 (`bcrypt`)。
- **高效快取架構**：整合 Redis 快取熱門專案資訊與計數，減輕資料庫讀取負擔。

---

## 📂 專案結構 (Directory Structure)

```text
src/
├── actions/        # Next.js Server Actions (Auth, Projects)
├── app/            # App Router 路由配置
│   ├── auth/       # 登入、註冊、忘記密碼
│   ├── dashboard/  # 專案管理儀表板 ([id])
│   ├── i/          # 賓客喜帖公開頁面 ([slug])
│   └── invite/     # 喜帖編輯與設定介面
├── constants/      # 路由定義與全域常數
├── features/       # 業務邏輯模組 (Landing, Auth, Dashboard, Invite)
├── lib/            # 第三方客戶端初始化 (Supabase, Redis, Resend)
└── shared/         # 共用組件、Context、i18n 多語系、Zod Schemas 與工具函式
```

---

## 🛠️ 本地開發環境設置 (Getting Started)

### 1. 安裝相依套件

```bash
npm install
# or
pnpm install
# or
yarn install
```

### 2. 環境變數設定

在專案根目錄建立 `.env.local` 檔案：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Resend (Email)
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com

# Redis
REDIS_URL=redis://localhost:6379

# Environment
NODE_ENV=development
```

### 3. 啟動開發伺服器

```bash
npm run dev
```

開啟瀏覽器造訪 [http://localhost:3000](http://localhost:3000)。

### 4. 程式碼檢查與打包

```bash
# 執行 ESLint 檢查
npm run lint

# 生產環境打包
npm run build

# 啟動生產伺服器
npm run start
```

---

## 🔒 授權 (License)

Private Repository - All rights reserved.
