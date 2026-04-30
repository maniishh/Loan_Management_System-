# 🏦 Loan Management System (LMS)

A full-stack lending platform where borrowers apply for loans and internal executives manage them through their lifecycle.

Built with **MERN + Next.js + TypeScript**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Login Credentials](#login-credentials)
- [API Reference](#api-reference)
- [Business Rules (BRE)](#business-rules-bre)
- [Loan Calculation](#loan-calculation)
- [Loan Status Lifecycle](#loan-status-lifecycle)
- [Role-Based Access Control](#role-based-access-control)

---

## Tech Stack

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Frontend   | Next.js 14 (App Router) + TypeScript + Tailwind CSS     |
| Backend    | Node.js + Express.js + TypeScript                       |
| Database   | MongoDB + Mongoose                                      |
| Auth       | JWT + bcrypt                                            |
| File Upload| Multer (PDF / JPG / PNG, max 5 MB)                      |

---

## Project Structure

```
lms/
├── backend/
│   └── src/
│       ├── config/
│       │   └── database.ts               # MongoDB connection
│       ├── controllers/
│       │   ├── authController.ts         # register, login, getMe
│       │   └── applicationController.ts  # all loan lifecycle actions
│       ├── middleware/
│       │   └── auth.ts                   # authenticate + authorize (RBAC)
│       ├── models/
│       │   ├── User.ts                   # User schema with roles
│       │   └── Application.ts            # Loan application schema
│       ├── routes/
│       │   ├── auth.ts
│       │   └── applications.ts
│       ├── utils/
│       │   ├── bre.ts                    # Business Rule Engine + calculator
│       │   └── seed.ts                   # Seeds one account per role
│       └── index.ts                      # Express entry point
│
└── frontend/
    └── src/
        ├── app/
        │   ├── login/                    # Login page
        │   ├── register/                 # Register page (borrowers only)
        │   ├── borrower/
        │   │   ├── details/              # Step 1 — Personal details + BRE
        │   │   ├── upload/               # Step 2 — Salary slip upload
        │   │   ├── loan-config/          # Step 3 — Sliders + live calculator
        │   │   └── status/               # Application status tracker
        │   └── dashboard/
        │       ├── sales/                # Lead tracking
        │       ├── sanction/             # Approve / reject applications
        │       ├── disbursement/         # Release funds
        │       └── collection/           # Record repayments
        ├── components/
        │   ├── Navbar.tsx
        │   └── ui/                       # Reusable UI components
        └── lib/
            ├── api.ts                    # Axios instance with interceptors
            ├── auth.tsx                  # Auth context + useAuth hook
            └── utils.ts                  # Formatters + loan calculator
```

---

## Prerequisites

- **Node.js** v18 or higher — https://nodejs.org
- **MongoDB Atlas** account (free tier works) — https://www.mongodb.com/cloud/atlas
- **Git** — https://git-scm.com

---

## Setup Instructions

### Step 1 — Clone the Repository

```bash
git clone <your-repo-url>
cd lms
```

---

### Step 2 — Backend Setup

```bash
cd backend
```

**Create your environment file:**

```bash
cp .env.example .env
```

Open `backend/.env` and fill in your values (see Environment Variables section below).

**Install dependencies:**

```bash
npm install
```

**Seed the database** (creates one account per role):

```bash
npm run seed
```

Expected output:
```
Connected to MongoDB
Created user: admin@lms.com (admin)
Created user: sales@lms.com (sales)
Created user: sanction@lms.com (sanction)
Created user: disbursement@lms.com (disbursement)
Created user: collection@lms.com (collection)
Created user: borrower@lms.com (borrower)
✅ Seed complete!
```

**Start the backend server:**

```bash
npm run dev
```

Server runs at `http://localhost:5000`

Verify it is working by opening: `http://localhost:5000/api/health`
You should see: `{ "status": "ok", "message": "LMS API is running" }`

---

### Step 3 — Frontend Setup

Open a **new terminal** and run:

```bash
cd frontend
cp .env.example .env.local
```

Open `frontend/.env.local` and set your API URL (see Environment Variables below).

```bash
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

---

### Step 4 — Open the App

Go to `http://localhost:3000` in your browser.
The login page has one-click demo credential buttons for quick testing.

---

## Environment Variables

### Backend — `backend/.env`

```env
# Server port
PORT=5000

# MongoDB connection string
# IMPORTANT: include /lms before the ? or login will not work
# Format: mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/lms?appName=Cluster0
MONGODB_URI=mongodb+srv://your_user:your_password@cluster0.xxxxx.mongodb.net/lms?appName=Cluster0

# JWT secret — use any long random string in production
JWT_SECRET=replace_this_with_a_long_random_secret

# JWT token expiry
JWT_EXPIRES_IN=7d

# Directory to store uploaded salary slips
UPLOAD_DIR=uploads
```

> ⚠️ Common mistake: the MongoDB URI must include `/lms` before `?appName`.
> Without it, users land in a different database and login will always fail.

---

### Frontend — `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

> ⚠️ Use `.env.local` (not `.env`) for Next.js local development.
> After creating or editing this file, restart `npm run dev`.

---

## Login Credentials

Created automatically by `npm run seed`:

| Role         | Email                 | Password      |
|--------------|-----------------------|---------------|
| Admin        | admin@lms.com         | Admin@123     |
| Sales        | sales@lms.com         | Sales@123     |
| Sanction     | sanction@lms.com      | Sanction@123  |
| Disbursement | disbursement@lms.com  | Disburse@123  |
| Collection   | collection@lms.com    | Collect@123   |
| Borrower     | borrower@lms.com      | Borrower@123  |

---

## API Reference

### Auth

| Method | Endpoint           | Access        | Description           |
|--------|--------------------|---------------|-----------------------|
| POST   | /api/auth/register | Public        | Register new borrower |
| POST   | /api/auth/login    | Public        | Login any user        |
| GET    | /api/auth/me       | Authenticated | Get current user      |

### Applications

| Method | Endpoint                              | Access              | Description                       |
|--------|---------------------------------------|---------------------|-----------------------------------|
| POST   | /api/applications/personal-details    | Borrower            | Save details + run BRE            |
| POST   | /api/applications/upload-salary-slip  | Borrower            | Upload salary slip                |
| POST   | /api/applications/apply               | Borrower            | Submit loan amount + tenure       |
| GET    | /api/applications/my                  | Borrower            | Get own application status        |
| GET    | /api/applications/leads               | Sales, Admin        | All borrowers + their stage       |
| GET    | /api/applications/applied             | Sanction, Admin     | Loans awaiting review             |
| PATCH  | /api/applications/:id/sanction        | Sanction, Admin     | Approve or reject with reason     |
| GET    | /api/applications/sanctioned          | Disbursement, Admin | Approved loans pending disbursal  |
| PATCH  | /api/applications/:id/disburse        | Disbursement, Admin | Mark loan as disbursed            |
| GET    | /api/applications/disbursed           | Collection, Admin   | Active and closed loans           |
| POST   | /api/applications/:id/payment         | Collection, Admin   | Record a repayment (UTR required) |
| GET    | /api/applications/all                 | Admin only          | All applications                  |

---

## Business Rules (BRE)

Runs server-side on `/api/applications/personal-details` before saving any data.

| Rule       | Condition                                        |
|------------|--------------------------------------------------|
| Age        | Must be between **23 and 50** years old          |
| Salary     | Monthly salary must be **≥ ₹25,000**             |
| PAN        | Must match `^[A-Z]{5}[0-9]{4}[A-Z]{1}$`         |
| Employment | Must **not** be Unemployed                       |

All 4 rules must pass. If any fail, the application is blocked with clear error messages.

Why server-side? Client-side BRE can be bypassed via DevTools or direct API calls. The server is the only trusted enforcement point.

---

## Loan Calculation

Simple Interest formula:

```
SI = (P × R × T) / (365 × 100)
Total Repayment = P + SI

P = Principal (loan amount in ₹)
R = 12 (fixed annual rate %)
T = Tenure in days
```

Example: ₹1,50,000 for 180 days
```
SI = (150000 × 12 × 180) / (36500) = ₹8,876.71
Total Repayment = ₹1,58,876.71
```

The loan config page recalculates live as sliders move.

---

## Loan Status Lifecycle

```
[Borrower fills details]  →  incomplete
          ↓
[Borrower submits loan]   →  applied
          ↓
  [Sanction reviews]
      ↓         ↓
sanctioned    rejected
      ↓
[Disbursement releases funds]  →  disbursed
      ↓
[Collection records payments]
      ↓
[totalPaid >= totalRepayment]  →  closed  (auto)
```

| Status     | Triggered By                              |
|------------|-------------------------------------------|
| incomplete | Borrower saves personal details           |
| applied    | Borrower submits loan configuration       |
| sanctioned | Sanction executive approves               |
| rejected   | Sanction executive rejects (reason req.)  |
| disbursed  | Disbursement executive releases funds     |
| closed     | Auto-set when all repayments are received |

---

## Role-Based Access Control

Access is enforced on both frontend and backend. Hiding a menu item is not enough — the API also rejects unauthorized requests with `403 Forbidden`.

| Role         | Portal Access                       |
|--------------|-------------------------------------|
| Borrower     | `/borrower/*` only                  |
| Sales        | `/dashboard/sales` only             |
| Sanction     | `/dashboard/sanction` only          |
| Disbursement | `/dashboard/disbursement` only      |
| Collection   | `/dashboard/collection` only        |
| Admin        | All dashboard modules               |

Backend: every protected route uses `authorize(...roles)` middleware.
Frontend: layout components check `user.role` and redirect if unauthorized.
