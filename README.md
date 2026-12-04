# FrequentCRM — Neo-Brutalist MERN Stack CRM

A full-stack Customer Relationship Management (CRM) platform built on the **MERN stack** (MongoDB, Express.js, React, Node.js) featuring a high-contrast **Neo-Brutalist UI**, granular Role-Based Access Control (RBAC), a drag-and-drop sales pipeline, and a universal soft-delete Archive & Restore system.

## Key Features

* **Role Hierarchy & Access Control:** Four-tier priority access (`Super Admin: 100`, `Admin: 80`, `Manager: 50`, `Sales Rep: 10`) with dynamic role creation, status toggles, and authority-level protection.
* **Drag-and-Drop Sales Pipeline:** Interactive Kanban pipeline (`Lead`, `Proposal`, `Negotiation`, `Closed`) with real-time dashboard revenue synchronization and deal creator attribution (`Added by`).
* **Universal Soft-Delete & Archive:** Deleted **Customers**, **Deals**, **Products**, and **Tasks** safely move to the **System Archive** tab (`deleted_at` tracking) for 1-click restoration by Admins and Super Admins.
* **Customer 360° & Lead Scoring:** Dedicated customer detail view with automated lead scoring, linked deals, notes timeline, CSV export, and embeddable Web-to-Lead HTML forms.
* **Task Calendar & Global Search:** Monthly calendar view of scheduled tasks and instant cross-entity search across `Customers`, `Deals`, `Tasks`, and `Products`.
* **User Config & Security:** Profile avatar upload/removal, duplicate email protection, password updates, and floating Neo-Toast alerts.

## Tech Stack

* **Frontend:** React (Vite), React Router, Chart.js (`react-chartjs-2`), Axios, Bootstrap 5, Bootstrap Icons, Custom Neo-Brutalist CSS (`Space Mono` & `Inter`)
* **Backend:** Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (`JWT`), `bcryptjs`, `multer`

## Project Structure

```text
Frequent-CRM/
├── backend/
│   ├── middleware/       # JWT authentication & role protection
│   ├── models/           # Mongoose schemas (User, Role, Customer, Deal, Product, Task, Note, AuditLog)
│   ├── routes/           # REST API endpoints (auth, customers, deals, products, tasks, extra, upload)
│   ├── uploads/          # User avatar storage
│   ├── utils/            # Lead scoring & automated assignment engine
│   └── server.js         # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios instance with JWT interceptor
│   │   ├── components/   # ProtectedRoute, Navbar, Sidebar
│   │   └── pages/        # LandingPage, Login, Dashboard, CustomerDetails, Profile
│   └── vite.config.js
└── .gitignore
```

## Local Setup & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Abhibaldha2007/Frequent-CRM.git
cd Frequent-CRM
```

### 2. Configure & Start Backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
```

Start the backend server:

```bash
npm run dev
```

### 3. Configure & Start Frontend

Open a new terminal in the root directory:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser to access the application.