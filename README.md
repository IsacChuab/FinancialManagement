# Financial Management

**🔗 Live: [financial-management.chuab.com](https://financial-management.chuab.com)**

Click **Try the demo** on the login page. The demo account is reset with fresh sample bills every time someone signs in, so feel free to edit, delete, reorder and close the month.

A personal finance app for tracking monthly bills (one-off, installments and recurring), reordering them with drag & drop, and closing out each month. It's a pnpm/Turborepo monorepo with an end-to-end typed API through tRPC.

![Bills list in light mode](docs/screenshots/bills-light.png)

## 🎯 Features

- **Three bill types**: debit (one-off), credit (installments) and recurring (fixed monthly due date)
- **Status tracking**: paid, pending and late, with overdue bills flagged automatically
- **Close month**: rolls recurring and installment bills into the next month in one action
- **Drag & drop**: reorder bills on desktop and mobile
- **Offline-friendly**: installable PWA that keeps showing your last-loaded bills when the network drops
- **Auth**: email/password with a JWT in an httpOnly cookie, a 3-step password recovery by email, and a one-click demo account
- **Light/dark theme**
- **Responsive on mobile and desktop**

## 📸 Screenshots

| Light mode | Dark mode |
| --- | --- |
| ![Bills list in light mode](docs/screenshots/bills-light.png) | ![Bills list in dark mode](docs/screenshots/bills-dark.png) |

| Drag & drop reordering | Mobile |
| --- | --- |
| ![Dragging a bill card to reorder it](docs/screenshots/drag-and-drop.png) | <img src="docs/screenshots/mobile.png" alt="Bills list on mobile" width="260"> |

![Login page with the Try the demo button](docs/screenshots/login.png)

## 🧠 Key decisions

- **tRPC + a shared Zod package as the single source of truth.** Every input schema lives in `packages/shared` and is used by both the API (validation) and the frontend (form types). The frontend imports the API's router type, so renaming a field or changing a procedure breaks the build instead of breaking production.
- **A JWT in an httpOnly cookie, not localStorage.** The token can't be read by JavaScript, which removes the most common XSS token-theft path. The cookie is `Secure` and `SameSite=None` because the API runs on a different origin. The trade-off: there's no refresh token, so a session simply lasts one week, and there's no server-side revocation yet.
- **Closing the month is explicit, not a cron job.** The user decides when a month is over. At that point, one-off debit bills are archived; paid recurring bills move their due date forward a month; paid installment bills advance to the next installment (or are archived after the last one); unpaid bills are marked late and a fresh pending copy is created for next month, so nothing silently disappears. Pending bills past their due date are also switched to late whenever the list is loaded.
- **Soft delete.** Deleting a bill sets `isActive: false` and `deletedAt` instead of removing the document. Finance data is the kind people want back, and closing a month reuses the same flag to archive bills, so history is kept by default.
- **Offline-first read path.** Bills are cached in IndexedDB (Dexie) and the app is a PWA. When the network drops, the last-loaded data stays on screen and every action is disabled, which is safer than queuing writes that could conflict later.

## 🛠️ Tech stack

| Area | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Ant Design v6, TanStack Query, tRPC client, Zustand, Dexie (IndexedDB), vite-plugin-pwa, Pragmatic drag and drop, Day.js |
| Backend | Node.js 22, Express, tRPC, MongoDB + Mongoose, JWT, bcrypt, Resend (email) |
| Shared | Zod schemas and types in `packages/shared` |
| Tooling | pnpm workspaces, Turborepo, ESLint, Prettier, Docker |

## 🏗️ Architecture

```
apps/
  api/        Backend: Express + tRPC + MongoDB
  front/      Frontend: React + Vite (PWA)
packages/
  shared/     Zod schemas + types shared by api and front
```

```
apps/api/src/
├── billings/          # Bill router, service and repository
├── user/              # Auth router, service and repository
├── demo/              # Sample data for the demo account
├── trpc/              # tRPC setup and context
├── middlewares/       # Auth middleware
├── lib/               # Email sender
└── utils/             # Ordering, summary and bill action helpers

apps/front/src/
├── pages/             # Routes (login, financial)
├── components/        # Modals, cards, table pieces
├── hooks/             # Drag & drop, theme, online status
├── infrastructure/    # Dexie database and offline repository
├── providers/         # Theme, offline and notification providers
└── theme/             # Layout and Ant Design tokens
```

## 🚢 CI/CD

| Part | Where it runs | How it deploys |
| --- | --- | --- |
| API | [Fly.io](https://fly.io) | GitHub Actions (`.github/workflows/api-prod.yaml`): every push to `main` that touches `apps/api/**` runs `flyctl deploy`, which builds the multi-stage `apps/api/Dockerfile` (installs the workspace, builds `shared` then the API, and ships a slim production-only image) |
| Frontend | Cloudflare | Built with `pnpm --filter front build` and served from Cloudflare |

The pipeline currently deploys only. Lint, typecheck and build run locally; adding them as a required check on pull requests is the next step.

## 🧪 Tests

There is no automated test suite yet. Changes are verified with `tsc`/`pnpm build`, `pnpm lint`, and by running the app in the browser. The planned first step is a small Playwright end-to-end suite covering login, creating a bill and reordering bills.

## 🚀 Getting started

**Prerequisites:** Node.js 22+, pnpm 10+, and a MongoDB instance.

```bash
git clone https://github.com/IsacChuab/FinancialManagement.git
cd FinancialManagement
pnpm install
```

**`apps/api/.env`**

```env
PORT=3000
MONGO_URL=mongodb://localhost:27017/financial
JWT_SECRET=your_jwt_secret_here
FRONTEND_ORIGIN=http://localhost:5173
RESEND_API_KEY=your_resend_key_here
MAIL_FROM=your_email@example.com
```

**`apps/front/.env.development.local`**

```env
VITE_API_ENDPOINT=http://localhost:3000
```

Then start everything:

```bash
pnpm dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:3000`

### Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the API and the frontend together |
| `pnpm --filter front dev` | Frontend only |
| `pnpm --filter api dev` | API only |
| `pnpm build` | Builds `shared`, then the API and the frontend |
| `pnpm lint` | Lints every workspace |
| `pnpm start` | Runs the built API |

### Docker (API)

The Dockerfile needs the whole monorepo as its build context:

```bash
docker build -f apps/api/Dockerfile -t financial-api .
docker run -p 3000:3000 --env-file apps/api/.env financial-api
```

## 📝 API reference

All procedures are served under `/trpc`.

- **auth**: `login`, `demoLogin`, `createUser`, `me`, `changePassword`, `logout`, `firstStepForgotPassword`, `secondStepForgotPassword`, `thirdStepForgotPassword`
- **bill**: `allBills`, `newBill`, `updateBill`, `updateStatus`, `deleteBill`, `closeMonth`, `updateReorderBills`, `summary`

## 📧 Contact

**Isac Chuab**

- LinkedIn: [linkedin.com/in/isac-chuab](https://linkedin.com/in/isac-chuab)
- Email: [isachuab@gmail.com](mailto:isachuab@gmail.com)
