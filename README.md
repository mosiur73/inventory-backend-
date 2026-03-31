# 📦 Smart Inventory & Order Management System — Backend API

A production-ready RESTful API built with **Node.js**, **Express.js**, **MongoDB Atlas**, and **JWT Authentication** following a clean **Modular Pattern**.

---

## 🗂️ Project Structure

```
inventory-backend/
│
├── src/
│   ├── config/
│   │   └── db.js                        # MongoDB Atlas connection
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js            # JWT verify + Role-based access
│   │   └── error.middleware.js           # Global error handler
│   │
│   ├── utils/
│   │   ├── asyncHandler.js              # Async try/catch wrapper
│   │   ├── response.js                  # Standard API response helpers
│   │   └── seed.js                      # Demo data seeder
│   │
│   ├── modules/
│   │   ├── auth/                        # Signup, Login, JWT
│   │   ├── category/                    # Product categories CRUD
│   │   ├── product/                     # Products + stock management
│   │   ├── order/                       # Orders + conflict detection
│   │   ├── restock/                     # Low stock queue
│   │   ├── dashboard/                   # Aggregated stats & charts
│   │   └── activityLog/                 # System action tracking
│   │
│   └── app.js                           # Express app setup
│
├── server.js                            # Entry point
├── .env.example                         # Environment variable template
├── package.json
└── README.md
```

---

## ⚙️ Tech Stack

| Layer        | Technology              |
|--------------|-------------------------|
| Runtime      | Node.js                 |
| Framework    | Express.js              |
| Database     | MongoDB Atlas (Cloud)   |
| ODM          | Mongoose                |
| Auth         | JWT + bcryptjs          |
| Dev Tool     | Nodemon                 |

---

## 🚀 Local Setup Guide (Step by Step)

### Step 1 — Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org/) v18 or higher
- [Git](https://git-scm.com/)
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) account

---

### Step 2 — Clone the Repository

```bash
git clone https://github.com/your-username/inventory-backend.git
cd inventory-backend
```

---

### Step 3 — Install Dependencies

```bash
npm install
```

---

### Step 4 — MongoDB Atlas Setup

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free account (or log in)
3. Click **"Build a Database"** → Choose **Free (M0)** tier
4. Choose a cloud provider & region → Click **Create**
5. Set a **Username** and **Password** (save these!)
6. Under **"Network Access"** → Click **"Add IP Address"** → Select **"Allow Access from Anywhere"** (`0.0.0.0/0`)
7. Go to your cluster → Click **"Connect"** → **"Connect your application"**
8. Copy the connection string — it looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
9. Replace `<username>` and `<password>` with your credentials
10. Add your database name before `?`:
    ```
    mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/inventory_db?retryWrites=true&w=majority
    ```

---

### Step 5 — Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Open `.env` and update:

```env
PORT=5000
MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/inventory_db?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_min_32_characters_long
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> ⚠️ **JWT_SECRET** should be a long random string. You can generate one:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

---

### Step 6 — Seed Demo Data (Optional but Recommended)

This creates demo users, categories and products so you can test immediately:

```bash
npm run seed
```

You will see:
```
✅ MongoDB Connected: cluster0.xxxxx.mongodb.net
🗑️  Cleared existing data
👤 Demo users created
📂 Categories created
📦 Products created

✅ Database seeded successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Demo Login Credentials:
  Admin   → admin@inventory.com / demo123456
  Manager → demo@inventory.com  / demo123456
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

### Step 7 — Start the Server

**Development (auto-restart on file change):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

You will see:
```
✅ MongoDB Connected: cluster0.xxxxx.mongodb.net
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 Server running on port 5000
🌍 Environment : development
📡 API Base URL: http://localhost:5000/api
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 📡 API Endpoints

### 🔐 Auth
| Method | Endpoint            | Access  | Description         |
|--------|---------------------|---------|---------------------|
| POST   | `/api/auth/signup`  | Public  | Register new user   |
| POST   | `/api/auth/login`   | Public  | Login & get token   |
| GET    | `/api/auth/me`      | Private | Get own profile     |

**Signup body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "manager"
}
```

**Login body:**
```json
{
  "email": "demo@inventory.com",
  "password": "demo123456"
}
```

**Login response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "name": "Demo Manager", "email": "...", "role": "manager" }
  }
}
```

---

### 📂 Categories
| Method | Endpoint               | Access       | Description          |
|--------|------------------------|--------------|----------------------|
| POST   | `/api/categories`      | Private      | Create category      |
| GET    | `/api/categories`      | Private      | Get all categories   |
| GET    | `/api/categories/:id`  | Private      | Get single category  |
| PUT    | `/api/categories/:id`  | Private      | Update category      |
| DELETE | `/api/categories/:id`  | Admin only   | Delete category      |

---

### 📦 Products
| Method | Endpoint                     | Access      | Description                  |
|--------|------------------------------|-------------|------------------------------|
| POST   | `/api/products`              | Private     | Create product               |
| GET    | `/api/products`              | Private     | Get all (search/filter/page) |
| GET    | `/api/products/:id`          | Private     | Get single product           |
| PUT    | `/api/products/:id`          | Private     | Update product               |
| DELETE | `/api/products/:id`          | Admin only  | Delete product               |
| PATCH  | `/api/products/:id/restock`  | Private     | Add stock manually           |

**Query params for GET /api/products:**
```
?search=iphone
?category=<categoryId>
?status=Active
?page=1&limit=10
```

---

### 🛒 Orders
| Method | Endpoint                      | Access  | Description           |
|--------|-------------------------------|---------|------------------------|
| POST   | `/api/orders`                 | Private | Create new order       |
| GET    | `/api/orders`                 | Private | Get all (filter/page)  |
| GET    | `/api/orders/:id`             | Private | Get single order       |
| PATCH  | `/api/orders/:id/status`      | Private | Update order status    |
| PATCH  | `/api/orders/:id/cancel`      | Private | Cancel order           |

**Create order body:**
```json
{
  "customerName": "Alice Rahman",
  "items": [
    { "product": "<productId>", "quantity": 2 },
    { "product": "<productId>", "quantity": 1 }
  ]
}
```

**Conflict detection responses:**
```json
{ "message": "This product is already added to the order." }
{ "message": "\"iPhone 13\" is currently unavailable." }
{ "message": "Only 3 item(s) available in stock for \"iPhone 13\"." }
```

**Query params for GET /api/orders:**
```
?status=Pending
?search=alice
?startDate=2024-01-01&endDate=2024-12-31
?page=1&limit=10
```

---

### 🔄 Restock Queue
| Method | Endpoint                      | Access  | Description                     |
|--------|-------------------------------|---------|----------------------------------|
| GET    | `/api/restock`                | Private | Get full queue (priority sorted) |
| PATCH  | `/api/restock/:id/restock`    | Private | Restock product from queue       |
| DELETE | `/api/restock/:id`            | Private | Remove item from queue           |

---

### 📊 Dashboard
| Method | Endpoint          | Access  | Description             |
|--------|-------------------|---------|-------------------------|
| GET    | `/api/dashboard`  | Private | All stats & chart data  |

**Response includes:**
```json
{
  "summary": {
    "totalOrdersToday": 5,
    "pendingOrders": 12,
    "completedOrders": 34,
    "lowStockItemsCount": 3,
    "revenueToday": 4599.50
  },
  "ordersByStatus": {
    "Pending": 12, "Confirmed": 5, "Shipped": 8,
    "Delivered": 34, "Cancelled": 2
  },
  "productSummary": [...],
  "last7DaysRevenue": [
    { "_id": "2024-06-01", "revenue": 1200, "orders": 3 }
  ]
}
```

---

### 📋 Activity Logs
| Method | Endpoint              | Access  | Description               |
|--------|-----------------------|---------|---------------------------|
| GET    | `/api/activity-logs`  | Private | Get logs (latest 10/page) |

---

## 🔑 How to Use JWT Token

After login, copy the `token` from the response. Add it to every protected request:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

In Postman: **Headers** tab → Key: `Authorization` → Value: `Bearer <your_token>`

---

## 🧠 Business Logic Summary

| Feature | Behaviour |
|---|---|
| **Stock deduction** | Auto-deducted when order is created |
| **Out of Stock** | Product status auto-updates when stock hits 0 |
| **Restock Queue** | Auto-added when stock < minStockThreshold |
| **Priority** | High (stock=0 or <50% threshold), Medium (<threshold), Low |
| **Duplicate detection** | Same product twice in one order → blocked |
| **Inactive product** | Cannot be ordered → blocked |
| **Cancel order** | Stock is automatically restored |
| **Activity log** | Every create/update/cancel/restock is logged |

---

## 🌐 Deployment Guide

### Deploy Backend on Railway (Free)

1. Go to [https://railway.app](https://railway.app) → Login with GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your repository
4. Railway auto-detects Node.js → Click **"Deploy"**
5. Go to **Variables** tab → Add your env variables:
   ```
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret
   NODE_ENV=production
   CLIENT_URL=https://your-frontend.vercel.app
   ```
6. Go to **Settings** → **Networking** → **Generate Domain**
7. Your API is live at: `https://your-app.railway.app`

### Deploy Backend on Render (Free Alternative)

1. Go to [https://render.com](https://render.com) → Login
2. Click **"New"** → **"Web Service"**
3. Connect your GitHub repo
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variables
6. Click **"Create Web Service"**

---

## 📝 GitHub Setup

```bash
# Initialize git
git init
git add .
git commit -m "Initial commit: Smart Inventory Backend"

# Push to GitHub
git remote add origin https://github.com/your-username/inventory-backend.git
git branch -M main
git push -u origin main
```

---

## ✅ Features Implemented

- [x] Custom JWT Authentication (Signup/Login/Role-based)
- [x] Product & Category CRUD
- [x] Order Management with status workflow
- [x] Auto stock deduction on order creation
- [x] Stock restore on order cancellation
- [x] Out of Stock auto-status update
- [x] Restock Queue with priority (High/Medium/Low)
- [x] Conflict detection (duplicate items, inactive products, insufficient stock)
- [x] Dashboard with aggregated stats
- [x] Last 7 days revenue chart data
- [x] Activity log tracking
- [x] Search & filter for products and orders
- [x] Pagination for all list endpoints
- [x] Role-based access (Admin / Manager)
- [x] Global error handling
- [x] Demo seed data

---

## 👨‍💻 Demo Credentials

| Role    | Email                    | Password     |
|---------|--------------------------|--------------|
| Admin   | admin@inventory.com      | demo123456   |
| Manager | demo@inventory.com       | demo123456   |
