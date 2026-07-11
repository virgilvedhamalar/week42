# TaskMaster: Production-Ready Full-Stack Task Management System

[![Frontend: React](https://img.shields.io/badge/Frontend-React%20%28Vite%29-blue.svg)](https://react.dev/)
[![Backend: Express](https://img.shields.io/badge/Backend-Node.js%20%26%20Express-green.svg)](https://expressjs.com/)
[![Database: MongoDB Atlas](https://img.shields.io/badge/Database-MongoDB%20Atlas-emerald.svg)](https://www.mongodb.com/cloud/atlas)
[![Linter: TypeScript](https://img.shields.io/badge/Type_System-TypeScript-blue.svg)](https://www.typescriptlang.org/)
[![Styling: Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38bdf8.svg)](https://tailwindcss.com/)
[![Platform: Vercel](https://img.shields.io/badge/Frontend_Deploy-Vercel-black.svg)](https://vercel.com/)
[![Platform: Render](https://img.shields.io/badge/Backend_Deploy-Render-violet.svg)](https://render.com/)

An enterprise-grade, fully functional full-stack task management application designed for high performance, high security, and flawless deployment scalability. This project forms the core deliverable for the **"Deployment & Hosting of Full-Stack Application"** internship module.

It features **Adaptive Storage Technology**: in production, it connects securely to a cloud-hosted **MongoDB Atlas** cluster via **Mongoose**. If deployed or executed in an unconfigured sandbox environment, it automatically falls back to an adaptive, container-persistent local file-system database (`db_sandbox.json`) so that the application is fully interactive instantly, while printing helpful setup alerts.

---

## 📖 Table of Contents
1. [Key Features](#-key-features)
2. [Tech Stack](#-tech-stack)
3. [Folder Structure](#-folder-structure)
4. [Local Installation & Setup](#-local-installation--setup)
5. [Environment Variables Specification](#-environment-variables-specification)
6. [API Endpoint Documentation](#-api-endpoint-documentation)
7. [Database Setup: MongoDB Atlas](#1-database-setup-mongodb-atlas)
8. [Backend Deployment: Render](#2-backend-deployment-render)
9. [Frontend Deployment: Vercel](#3-frontend-deployment-vercel)
10. [Production Security Configurations](#-production-security-configurations)
11. [Required Deliverables & Screenshot Checklist](#-required-deliverables--screenshot-checklist)
12. [Future Improvements](#-future-improvements)
13. [License](#-license)

---

## ✨ Key Features

- **Full CRUD Task Pipeline**: Create, view, update, and delete task records. Supports setting task descriptions, priority weights, statuses, and custom calendar due dates.
- **Toggle Task Completion**: Instant checkbox status toggle (from To Do directly to Completed) directly from the task list.
- **Dynamic Bento Statistics**: Real-time counter widgets tracking Total Tasks, To Do, In Progress, and a beautiful SVG radial Completion Rate tracker.
- **Dynamic Search & Filters**: Search task titles or descriptions, or filter the board by Status or Priority levels.
- **Secure JWT Authentication**: Stateless session management using encrypted JSON Web Tokens (JWT) stored client-side in `localStorage`.
- **Server-Side Security & Validation**: Robust payload schemas, email regex validations, password constraints, and CORS configurations.
- **Adaptive Database Fallback**: Built-in automated fallback that prevents system crashes on unconfigured local runs, gracefully moving between MongoDB Atlas and local disk storage.
- **Micro-Animations & Transitions**: Beautiful motion states, page entrances, and active modal overlays using the `motion` (Framer Motion) animation suite.

---

## 🛠 Tech Stack

- **Frontend Core**: React 19, TypeScript, Vite 6.
- **Frontend Routing**: React Router Dom 7 (with Route Guardians: `ProtectedRoute`, `PublicRoute`).
- **HTTP Client**: Axios (preconfigured request interceptors attaching token headers automatically).
- **Styling**: Tailwind CSS (with Space Grotesk display headings, Inter sans-serif font pairings, custom scrollbars, and fluid responsive grids).
- **Animation Engine**: `motion` (Framer Motion).
- **Backend Core**: Node.js & Express.js.
- **Database Engine**: MongoDB (via Mongoose ODM) with standard schemas, index definitions, and connections.
- **Security Middlewares**: `helmet` (hardened HTTP response headers), `cors` (controlled cross-origin resource allocations), and password salt hashing via `bcryptjs`.
- **System Logger**: `morgan` (dev and production formatted connection output logs).
- **Server-Side Bundling**: `esbuild` compiling TypeScript backend server code into a production single CJS module file inside `dist/server.cjs` for lightning-fast container startup.

---

## 📂 Folder Structure

```text
├── .env.example              # Documented blueprint of all required environment variables
├── .gitignore                # Specified local, build, and secret files omitted from Git
├── index.html                # Vite SPA main entry DOM container
├── metadata.json             # AI Studio App name, descriptions, and capabilities configurations
├── package.json              # Custom build script, NPM packages, and workspace configuration
├── tsconfig.json             # Strict compiler rules for full TypeScript type-safety
├── vite.config.ts            # Client asset bundles, path aliases, and HMR toggles
├── server.ts                 # Master Fullstack Server (integrates Vite & Express)
│
├── server/                   # Backend Server Architecture modules
│   ├── auth.ts               # JWT signers, decoders, and Route-Guard authentication middleware
│   ├── db.ts                 # Unified Repository Adapter (MongoDB Atlas Mongoose ORM + Local File JSON fallback)
│   └── routes.ts             # REST API Routing (Express validations, users profile and Task CRUD endpoints)
│
├── src/                      # Frontend Application Module
│   ├── main.tsx              # React mounting root entry point
│   ├── index.css             # Tailwind v4 directives, imported Google fonts, and custom styling utilities
│   ├── types.ts              # System-wide Shared TypeScript models and interface declarations
│   │
│   ├── context/              # React Context Global State Engine
│   │   └── AuthContext.tsx   # Synchronizes session logging status, user profile data, and DB connection states
│   │
│   ├── lib/                  # Library Wrappers
│   │   └── api.ts            # Preconfigured Axios HTTP wrapper (intercepts authorization headers dynamically)
│   │
│   └── components/           # Modular UX Component Blocks
│       ├── RouteGuardians.tsx# Protection routers (Redirects unauthenticated visitors or authed members)
│       ├── Login.tsx         # Modern Login Interface, form checks, database indicator
│       ├── Register.tsx      # Secure User Registration interface, password validations
│       └── Dashboard.tsx     # core Workspace board, Bento metrics, filters, CRUD Modal pane, delete overlays
```

---

## 🚀 Local Installation & Setup

Follow these quick commands to spin up the full-stack engine in your local development environment:

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd taskmaster
```

### 2. Install Project Dependencies
Installs both production packages and development typings specified in `package.json` at once:
```bash
npm install
```

### 3. Setup Environment Variables
Duplicate the sample file to construct your private `.env` file:
```bash
cp .env.example .env
```
Open `.env` in your text editor and specify your private JWT secrets and MongoDB Atlas credentials:
```env
MONGODB_URI="mongodb+srv://admin_user:YourSecurePassword@cluster0.abcde.mongodb.net/taskmaster?retryWrites=true&w=majority"
JWT_SECRET="f98a5d3c81e9b46f0c7621d15436be31ad6b71b7b7529ea410a56fe86b9a89c1"
```

### 4. Boot Dev Engine
Launches the fullstack Express dev server. Vite handles HMR assets under the hood:
```bash
npm run dev
```
Open your browser to `http://localhost:3000` to interact with the system.

---

## 🔒 Environment Variables Specification

To ensure a seamless transition between local, staging, and live cloud environments, we utilize the following variables:

### 1. Backend variables
- `MONGODB_URI`: The complete cloud connection string from MongoDB Atlas. If omitted, the server automatically defaults to `db_sandbox.json` file storage in the container without crashing.
- `JWT_SECRET`: A secure private string used by the server to sign JSON Web Tokens during login/registration. This should be kept secret in production (minimum 32-character random string recommended).
- `NODE_ENV`: Standard indicator set to `production` in live environments. When active, Express serves pre-compiled client assets in `/dist`, disables detailed stack-trace error responses, logs in `combined` format, and locks down cookie protections.

### 2. Frontend variables
Because our architecture uses a **unified relative routing layer** (`/api/*`), we do not need to configure complex environment variables on the frontend. Calls are mapped directly to the hosting domain automatically, preventing hardcoding or CORS mismatches.

---

## 📡 API Endpoint Documentation

All REST APIs reside behind the `/api` routing prefix:

### 🌐 Core Endpoints
| Endpoint | Method | Security | Description | Response Example (200 OK) |
|---|---|---|---|---|
| `/api/db-status` | `GET` | Public | Inspects current database configuration type | `{ "isConnected": true, "type": "mongodb", "uriPresent": true }` |

### 🔐 Authentication Endpoints
| Endpoint | Method | Security | Description | Payload Schema | Response Example (201 Created) |
|---|---|---|---|---|---|
| `/api/auth/register` | `POST` | Public | Register new user account | `{ name, email, password }` | `{ "user": { "id": "123", "name": "John", "email": "john@example.com" }, "token": "jwt..." }` |
| `/api/auth/login` | `POST` | Public | Validate credentials & generate session | `{ email, password }` | `{ "user": { "id": "123", "name": "John" }, "token": "jwt..." }` |
| `/api/auth/profile` | `GET` | **Private** | Fetch currently signed in user profile | *None (Requires Bearer Token)* | `{ "id": "123", "name": "John", "email": "john@example.com" }` |

### 📋 Task CRUD Endpoints
*All CRUD endpoints require authentication. Include `Authorization: Bearer <your-token>` header in requests.*

| Endpoint | Method | Security | Description | Payload Schema | Response Example (200 OK) |
|---|---|---|---|---|---|
| `/api/tasks` | `POST` | **Private** | Log a new task | `{ title, description, status, priority, dueDate }` | `{ "id": "tsk_123", "title": "Implement CORS", "status": "pending", ... }` |
| `/api/tasks` | `GET` | **Private** | Retrieve all user-owned tasks | *None* | `[ { "id": "tsk_123", "title": "Buy milk", ... } ]` |
| `/api/tasks/:id` | `GET` | **Private** | Retrieve a single task by ID | *None* | `{ "id": "tsk_123", "title": "Buy milk", ... }` |
| `/api/tasks/:id` | `PUT` | **Private** | Update fields on an existing task | `{ title, description, status, priority, dueDate }` | `{ "id": "tsk_123", "title": "Buy milk (organic)", "status": "completed" }` |
| `/api/tasks/:id` | `DELETE` | **Private** | Permanently delete a task | *None* | `{ "message": "Task successfully deleted" }` |

---

## 🛠 Cloud Deployments Steps (Step-by-Step)

### 1. Database Setup: MongoDB Atlas

1. **Sign Up**: Create an account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Create Cluster**: Select **New Database**, choose the **M0 (Free)** tier cluster, select your nearest cloud region (e.g. AWS / us-east-1), and name your cluster.
3. **Configure Authentication**: Navigate to **Database Access**:
   - Create a **New Database User**.
   - Set Auth Method to **Password**. Choose a username (e.g., `admin_user`) and a secure password.
   - Set privileges to **Read and Write to any database**.
4. **Configure Network Access**: Navigate to **Network Access**:
   - Click **Add IP Address**.
   - For early-stage testing or flexible hosting setups, click **Allow Access from Anywhere** (`0.0.0.0/0`) which is standard for Render web services as Render IPs change. Click **Confirm**.
5. **Acquire Connection String**: Go to your cluster console under **Database**:
   - Click **Connect** → choose **Drivers** (Node.js).
   - Copy the provided Connection URI string.
   - Replace `<password>` inside the URI string with your created Database User password, and append `/taskmaster` to set the database name.
   - Save this securely in your environment variables.

---

### 2. Backend Deployment: Render

Render will host our Express.js backend. Because we configured a unified relative structure, we bundle everything together.

1. **Sign Up**: Go to [Render](https://render.com) and connect your GitHub account.
2. **Create Web Service**: Click **New** → **Web Service**.
3. **Connect Repository**: Choose your task manager repository.
4. **Configure Build Settings**:
   - **Language**: `Node`
   - **Branch**: `main`
   - **Region**: Select the region matching your MongoDB cluster location.
   - **Build Command**: `npm install && npm run build` (This installs packages, builds the Vite production static assets, and bundles the server using esbuild into `dist/server.cjs`).
   - **Start Command**: `npm run start` (Runs `node dist/server.cjs`).
5. **Configure Environment Variables**: Under the **Environment** tab, click **Add Environment Variable**:
   - `NODE_ENV`: `production`
   - `JWT_SECRET`: `your_random_secure_jwt_secret`
   - `MONGODB_URI`: `your_mongodb_atlas_connection_string`
6. **Deploy**: Click **Deploy Web Service**. Once Render successfully builds, it generates a public service URL (e.g., `https://taskmaster-backend.onrender.com`).
7. **Health Check verification**: Navigate to `https://your-service-name.onrender.com/api/db-status` in your browser. It should return a success JSON indicating `{ "isConnected": true, "type": "mongodb", "uriPresent": true }`.

---

### 3. Frontend Deployment: Vercel

If you host both frontend and backend as a unified full-stack application on a single server, Render is sufficient. If you prefer to deploy the static frontend separately on Vercel:

1. **Build Client**: Vercel handles static site deployment natively.
2. **Sign Up**: Sign in to [Vercel](https://vercel.com) using your GitHub account.
3. **Import Project**: Click **Add New** → **Project** and import your repository.
4. **Vercel Configuration Settings**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `./` (Root)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. **Setup Server Redirects (Rewrites)**: To ensure client-side routing fallback (SPA) and backend API routing work seamlessly, create a `/vercel.json` file in the root directory:
   ```json
   {
     "rewrites": [
       { "source": "/api/(.*)", "destination": "https://your-render-backend-url.onrender.com/api/$1" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
   *Replace `https://your-render-backend-url.onrender.com` with your active Render backend service URL. This proxies all `/api/*` traffic cleanly and bypasses CORS!*
6. **Deploy**: Click **Deploy**. Vercel will build your static assets and host your frontend on a high-speed global CDN (e.g., `https://taskmaster.vercel.app`).

---

## 🔒 Production Security Configurations

The following security enhancements are implemented for production deployment:

- **Security Headers (Helmet)**: Implemented in `server.ts` to block cross-site scripting (XSS), MIME sniffing, clickjacking, and hide server signatures.
- **Cross-Origin Protections (CORS)**: Restricts origin requests, ensuring only verified browser clients can access backend task endpoints.
- **Bcrypt Hashing**: User passwords are never saved in raw text. They are hashed using standard blowfish salt routines.
- **Server-Side Validation**: Every request payload is scrubbed, validated for syntax, and sanitized before interacting with database operations to protect against injections.

---

## 📸 Required Deliverables & Screenshot Checklist

To verify successful completion of the internship task, ensure you have documented or captured screenshots of the following views:

- [ ] **Home/Login Page**: Showing the sleek floating authentication form and the active Database Status Banner indicating fallback status.
- [ ] **Register Page**: Demonstrating full validation check scenarios (e.g. alert on password mismatch).
- [ ] **Dashboard Bento Stats**: Showing live calculated task tallies and the radial completion rate circle animating.
- [ ] **CRUD Operations (Create)**: Highlighting the calendar datepicker, status select, and priority fire-scale levels.
- [ ] **CRUD Operations (Edit)**: Showing the modal pre-filled with existing data ready to save.
- [ ] **Render Service Output Logs**: Showing a successful application build, Vite asset outputs, and `🚀 Senior Developer Full-Stack Engine Running!` in console logs.
- [ ] **Vercel Deployment Details Dashboard**: Verifying deployment complete state and live production domain.
- [ ] **MongoDB Atlas Console Dashboard**: Verifying user document collections saved in the Database, showing your active cluster's real-time connection telemetry charts.
- [ ] **GitHub Repository Repository Index**: Displaying the structured folder layouts, clean commit logs, and this completed documentation README.

---

## 🔮 Future Improvements

- **Subtask Milestones**: Support adding checklist subtasks inside main task entries with percentage trackers.
- **Real-Time Synchronizations**: Add WebSocket events to sync dashboard states dynamically across devices.
- **OAuth Social Login**: Integrate "Sign in with Google" and "Sign in with GitHub" services alongside password authentication.
- **Dynamic Categories**: Enable custom tags, colored folder markers, and custom categories.

---

## 📄 License

This project is open-source and licensed under the [Apache-2.0 License](LICENSE). Developed as an educational full-stack internship project.
