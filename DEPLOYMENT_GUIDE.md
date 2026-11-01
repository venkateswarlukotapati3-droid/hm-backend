# 🚀 Complete Deployment Guide: Hospital Management System

This guide walks you through deploying the **MySQL Database**, the **Node.js Express Backend**, and the **React Vite Frontend**.

---

## 📌 Deployment Overview

| Component | Recommended Free Platform | Alternative Options |
| :--- | :--- | :--- |
| **1. Database (MySQL)** | **TiDB Cloud (Serverless)** or **Aiven MySQL** | Railway MySQL, Clever Cloud |
| **2. Backend (Node.js/Express)** | **Render** (Web Service) | Railway, Fly.io, Heroku |
| **3. Frontend (React Vite SPA)** | **Vercel** | Netlify, Render Static Site |

---

## 🛠️ Pre-deployment Setup Completed in Codebase

The following production configurations have already been prepared for you:
1. ✅ **Database Connection Pooling & Cloud SSL**: [db.js](file:///c:/Users/chint/OneDrive/Documents/hm%20backend/hospital-management-backend/config/db.js) now supports cloud `DATABASE_URL`, connection pooling (prevents idle timeouts), and SSL encryption.
2. ✅ **Production SQL DDL + Seed Data**: [hospital.sql](file:///c:/Users/chint/OneDrive/Documents/hm%20backend/hospital-management-backend/database/hospital.sql) contains all 6 tables, foreign keys, and default admin/doctor/receptionist accounts.
3. ✅ **Configurable API Endpoint**: [api.js](file:///c:/Users/chint/OneDrive/Documents/hm%20backend/hospital-management-frontend/react-app/src/api.js) automatically reads `import.meta.env.VITE_API_BASE_URL`.
4. ✅ **SPA Routing Fallbacks**: Added [vercel.json](file:///c:/Users/chint/OneDrive/Documents/hm%20backend/hospital-management-frontend/react-app/vercel.json) and `_redirects` so refreshing pages like `/patients` never throws a 404.
5. ✅ **Containerization**: [docker-compose.yml](file:///c:/Users/chint/OneDrive/Documents/hm%20backend/docker-compose.yml) and Dockerfiles for one-click deployment on VPS or local machines.

---

## 1️⃣ Step 1: Deploy the Cloud MySQL Database (Free)

### Recommended: **TiDB Cloud (Free Serverless Tier)**
1. Go to [https://tidbcloud.com](https://tidbcloud.com) and create a free account.
2. Click **Create Cluster** ➔ Select **Serverless (Free)**.
3. Once created, click **Connect**:
   - Choose **Node.js / General Connection**.
   - Note down: `Host`, `Port` (4000), `User`, `Password`, and `Database` name (`test` or create `hospital_db`).
4. Click **SQL Editor** or **Web Console** inside TiDB Cloud:
   - Open and copy the contents of [hospital.sql](file:///c:/Users/chint/OneDrive/Documents/hm%20backend/hospital-management-backend/database/hospital.sql).
   - Paste it into the SQL console and click **Run**.
   - This creates all 6 tables and inserts sample login accounts!

*(Alternative: You can also use **Aiven.io** or **Railway** for free MySQL).*

---

## 2️⃣ Step 2: Push Your Project to GitHub

In your project root terminal, initialize git and push to your GitHub:

```bash
git init
git add .
git commit -m "Initial commit with deployment configs"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO-NAME>.git
git push -u origin main
```

*(Note: Sensitive files like `node_modules` and local `.env` are automatically ignored by `.gitignore`).*

---

## 3️⃣ Step 3: Deploy the Backend to Render (Free)

1. Log in to [https://render.com](https://render.com).
2. Click **New +** ➔ **Web Service**.
3. Connect your GitHub repository.
4. Configure the Web Service settings:
   - **Name**: `hospital-management-backend`
   - **Root Directory**: `hospital-management-backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: `Free`
5. Click **Environment Variables** and add:
   - `PORT`: `5000`
   - `JWT_SECRET`: `your_random_secret_token_here_12345`
   - `DB_HOST`: `<your_cloud_mysql_host>`
   - `DB_PORT`: `4000` (or `3306`)
   - `DB_USER`: `<your_cloud_mysql_user>`
   - `DB_PASSWORD`: `<your_cloud_mysql_password>`
   - `DB_NAME`: `hospital_db`
   - `DB_SSL`: `true`
   *(Or if using Railway/TiDB connection string, just set `DATABASE_URL`)*
6. Click **Deploy Web Service**.
7. Once deployed, test your backend by opening:
   `https://hospital-management-backend.onrender.com/`
   You should see: `{"status":"ok","message":"Hospital Management System Backend API is active and running"}`.

---

## 4️⃣ Step 4: Deploy the Frontend to Vercel (Free)

1. Log in to [https://vercel.com](https://vercel.com).
2. Click **Add New...** ➔ **Project**.
3. Import your GitHub repository.
4. In the configuration screen:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click *Edit* and select: `hospital-management-frontend/react-app`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Expand **Environment Variables** and add:
   - **Key**: `VITE_API_BASE_URL`
   - **Value**: `https://hospital-management-backend.onrender.com` *(your live Render backend URL from Step 3 without trailing slash)*
6. Click **Deploy**.
7. In ~30 seconds, Vercel will give you a live HTTPS URL (e.g., `https://hospital-management.vercel.app`).

---

## 5️⃣ Step 5: Test the Live Application

Open your live Vercel URL in your browser and sign in using the pre-seeded credentials from `hospital.sql`:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@hospital.com` | `admin123` |
| **Doctor** | `doctor@hospital.com` | `doctor123` |
| **Receptionist** | `receptionist@hospital.com` | `recep123` |

---

## 🐳 Optional Alternative: Deploy with Docker Compose (Local / VPS)

If you have a Linux VPS (AWS EC2, DigitalOcean Droplet, Linode) or want to test everything in containers locally:

```bash
docker compose up --build -d
```
- **Frontend**: `http://localhost:3000`
- **Backend**: `http://localhost:5000`
- **MySQL**: `localhost:3306`
