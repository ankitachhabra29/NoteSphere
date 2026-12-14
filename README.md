

# 📝 MERN Notes App

A full-stack **MERN** (MongoDB, Express, React, Node.js) application built with **Vite**, **Tailwind CSS**, **DaisyUI**, **Axios**, and **React Router**, featuring full **CRUD** functionality, **rate-limiting**, and **deployment-ready** configuration.

---

## 🚀 Demo


👉 [Click here to view the deployed app](https://note-taking-web-app-ofwi.onrender.com/)


### 🧠 What This App Does

> **MERN Notes App** is a full-stack application where users can:

* ✍️ Create new notes
* 📄 View all saved notes
* 📝 Edit existing notes
* ❌ Delete notes
* ⚡ Enjoy real-time feedback with toast notifications
* 🔐 Be protected with API rate limiting
* 📱 Use it seamlessly across devices (responsive design)

---
## 📦 Tech Stack


### 🔧 Backend
- **Node.js** – JavaScript runtime
- **Express.js** – Web framework
- **MongoDB** – NoSQL database
- **Mongoose** – MongoDB ODM
- **CORS** – Cross-origin support
- **dotenv** – Environment variable management
- **Rate Limiting** – via Upstash Redis

### 🎨 Frontend
- **React (Vite)** – Frontend framework
- **Tailwind CSS 3.4.17** – Utility-first CSS
- **DaisyUI** – Tailwind component library
- **React Router DOM** – Routing
- **React Hot Toast** – Notifications
- **Axios** – API communication
- **Lucide React** – Icons

---

## 📁 Folder Structure

```
project/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── .env
|   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
|   |   ├── lib/
│   │   ├── main.jsx
|   |   └── App.jsx
│   ├── public/
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
|
├── .gitignore
├── package.json
└── README.md
```
## Features

- 🗃️ **Create, Read, Update, Delete (CRUD)** notes
- 🔒 **Rate limiting** to prevent abuse
- 🎨 **Responsive UI** using TailwindCSS and DaisyUI
- 🛎️ **Notifications** using `react-hot-toast`
- 📦 Axios instance for clean API communication
- 🌍 Environment-based dynamic API URL setup
- ⚙️ Ready for **Render deployment**


## Local Setup on Windows

Install Node.js LTS from https://nodejs.org/ if it is not already installed. From the repository root in the VS Code terminal, install the exact versions recorded in the three lockfiles:

```powershell
npm run setup
```

### MongoDB Atlas

1. Create a free cluster at https://www.mongodb.com/atlas and wait for it to finish provisioning.
2. In **Database Access**, create a database user and save its password privately.
3. In **Network Access**, add your current public IP address. Avoid `0.0.0.0/0` except as a temporary troubleshooting measure.
4. Select **Connect** > **Drivers**, copy the connection string, replace the password placeholder, and include a database name such as `notes_app` in the URI. URL-encode special characters in the password.
5. Put that URI in `backend/.env` as the value of `MONGO_URI`.

### Upstash Redis

The backend uses Upstash Redis for rate limiting when its credentials are configured. Create a database at https://console.upstash.com/, then copy its **REST URL** and **REST Token** into `backend/.env` as `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. In local development, if either value is missing, an in-memory limiter is used instead. Do not commit or share `backend/.env`.

`backend/.env.example` lists the variable names. `MONGO_URI` is required to connect to Atlas; Upstash credentials are optional for local development but required in production. `backend/.env` is ignored by Git and contains blank values until you fill in your own credentials.

### Password Reset Email

Password recovery uses SMTP. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `backend/.env`. Use `SMTP_SECURE=true` for implicit TLS (usually port 465); for STARTTLS (usually port 587), use `SMTP_SECURE=false`. Set `APP_URL` to the frontend origin (`http://localhost:5173` locally and your HTTPS app origin in production). Never commit or share these credentials. Reset links expire after 15 minutes and can only be used once.

### Google Sign-In

Create an OAuth 2.0 **Web application** client in Google Cloud Console and add your local and production frontend origins as authorized JavaScript origins. Put the same client ID in `frontend/.env` as `VITE_GOOGLE_CLIENT_ID` and in `backend/.env` as `GOOGLE_CLIENT_ID`. The client ID is not a client secret; do not put a client secret in the frontend. Restart both development servers after changing environment variables. Google sign-in creates an account on first use and links an existing account only when Google verifies the matching email address.

### Run and Build

After filling in `backend/.env`, run both development servers from the repository root:

```powershell
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173). The API listens on http://localhost:5000, and Vite proxies `/api` requests to it. To build the frontend, run `npm run build` from the root.

The backend uses MongoDB Atlas for persistent storage and Upstash for rate limiting. Keep those services' credentials private and never commit `.env` files.

## Rate Limiting

API requests are limited to 100 requests per 60 seconds. Local development uses Upstash Redis when configured, or an in-memory limiter otherwise. Production requires both Upstash variables; rate limiting is never disabled.
## Authors

Made with 💙 by **Vishal patel**

📧 Contact: [patelvishal14642@gmail.com](mailto:patelvishal14642@gmail.com)

---
✅ You can copy the full cleaned version above into your actual `README.md` file.  
Let me know if you want a downloadable `.md` file with images or a PDF version.

---