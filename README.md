# Financial Management

**🔗 Live: [financial-management.chuab.com](https://financial-management.chuab.com) · Demo login: `demo@chuab.com` / `demo123`**

Or just click **Try the demo** on the login page. The demo account is reset with fresh sample bills every time someone signs in, so feel free to edit, delete, reorder and close the month.

![Bills list in light mode](docs/screenshots/bills-light.png)

A complete personal finance management application built with modern technologies, allowing you to organize and control your bills intuitively.

## 🎯 Features

- **Bill Management**: Create, edit and delete different types of bills (debit, credit and recurring)
- **Status Organization**: Track paid, pending and late bills
- **Drag & Drop**: Reorder your bills intuitively
- **Secure Authentication**: Login system with JWT tokens
- **Password Recovery**: Complete flow with code validation
- **Light/Dark Theme**: Interface that adapts to user preferences
- **Responsive**: Works perfectly on mobile and desktop devices

## 📸 Screenshots

| Light mode | Dark mode |
| --- | --- |
| ![Bills list in light mode](docs/screenshots/bills-light.png) | ![Bills list in dark mode](docs/screenshots/bills-dark.png) |

| Drag & drop reordering | Mobile |
| --- | --- |
| ![Dragging a bill card to reorder it](docs/screenshots/drag-and-drop.png) | <img src="docs/screenshots/mobile.png" alt="Bills list on mobile" width="260"> |

![Login page with the Try the demo button](docs/screenshots/login.png)

## 🏗️ Architecture

The project follows a monorepo architecture with a clear separation between frontend, backend and shared code.

```
├── apps/
│   ├── api/           # Backend (Node.js + Express + tRPC)
│   └── front/         # Frontend (React + TypeScript + Vite)
├── packages/
│   └── shared/        # Shared schemas and types (Zod)
```

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast builds
- **Tailwind CSS** for styling
- **Ant Design** for UI components
- **React Query** for state management
- **tRPC** for type-safe API calls
- **Day.js** for date manipulation

### Backend
- **Node.js** with TypeScript
- **Express** for the HTTP server
- **tRPC** for type-safe API
- **MongoDB** with Mongoose for persistence
- **JWT** for authentication
- **Resend** for sending emails

### DevOps
- **Turbo** for monorepo management
- **pnpm** for package management
- **Docker** for containerization

## 📋 Prerequisites

- Node.js 22+
- pnpm 9+
- MongoDB
- Environment variables configured

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd FinancialManagement
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Configure environment variables

**Backend (.env in the api root):**
```env
PORT=3000
NODE_ENV=development
MONGO_URL=mongodb://localhost:27017/financial
JWT_SECRET=your_jwt_secret_here
FRONTEND_ORIGIN=http://localhost:5173
RESEND_API_KEY=your_resend_key_here
MAIL_FROM=your_email@example.com
DEMO_EMAIL=demo@chuab.com
DEMO_PASSWORD=demo123
```

**Frontend (.env in the front root):**
```env
VITE_API_ENDPOINT=http://localhost:3000
```

## 📦 Scripts

### Development
```bash
# Starts all services in development
pnpm dev

# Frontend only
pnpm dev:front

# Backend only
pnpm dev:api
```

### Build
```bash
# Build all packages
pnpm build

# Build the frontend
pnpm build:front

# Build the backend
pnpm build:api
```

### Tests
```bash
pnpm test
```

### Linting
```bash
pnpm lint
```

## 🏃 Running the Project

### Development Mode
```bash
pnpm dev
```

The application will be available at:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

### Production Mode
```bash
pnpm build
cd apps/api
node dist/index.js
```

## 🐳 Docker

```bash
# Build the image
docker build -t financial-api apps/api/

# Run the container
docker run -p 3000:3000 --env-file .env financial-api
```

## 📚 Folder Structure

```
apps/api/src/
├── billings/          # Bill logic
├── user/              # Authentication and users
├── trpc/              # tRPC configuration
├── middlewares/       # Middlewares
├── lib/               # Utilities and services
└── utils/             # Helper functions

apps/front/src/
├── components/        # React components
├── pages/             # Main pages
├── hooks/             # Custom hooks
├── utils/             # Helper functions
├── providers/         # Context providers
└── theme/             # Themes and layout
```

## 🔐 Authentication

The application uses **JWT (JSON Web Tokens)** with automatic refresh via httpOnly cookies. The flow includes:

- Login with email/password
- One-click demo login (the demo account's password can't be changed or reset)
- Account creation with validation
- Password recovery in 3 steps
- Authenticated password change

## 📝 API Endpoints

### Authentication
- `POST /trpc/auth.login` - Login
- `POST /trpc/auth.demoLogin` - Sign in to the demo account (resets its sample data)
- `POST /trpc/auth.createUser` - Create account
- `POST /trpc/auth.changePassword` - Change password
- `POST /trpc/auth.firstStepForgotPassword` - Start recovery
- `POST /trpc/auth.secondStepForgotPassword` - Validate code
- `POST /trpc/auth.thirdStepForgotPassword` - Reset password
- `GET /trpc/auth.me` - Get authenticated user

### Bills
- `GET /trpc/bill.allBills` - List all bills
- `POST /trpc/bill.newBill` - Create bill
- `PUT /trpc/bill.updateBill` - Update bill
- `DELETE /trpc/bill.deleteBill` - Delete bill
- `POST /trpc/bill.updateStatus` - Update status
- `POST /trpc/bill.closeMonth` - Close month

## 🎨 Bill Types

### Debit
One-off bills with no installments

### Credit
Installment bills with a due date

### Recurring
Recurring bills with a fixed due date

## 💾 Persisted Data

Bills keep a history with:
- Creation and update date
- Status (paid, pending, late)
- Display order (reorderable)
- Soft delete (deletedAt)

## 🤝 Contributing

1. Create a branch for your feature (`git checkout -b feature/AmazingFeature`)
2. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
3. Push to the branch (`git push origin feature/AmazingFeature`)
4. Open a Pull Request

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for more details.

## 📧 Contact

For questions or suggestions, please reach out through the channels available in the repository.

---

**Built with ❤️ using modern technologies and development best practices.**
