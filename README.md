# Turners Mission 3 - AI Mock Interview App (Team 2 Template)

This repository provides a **starter template** for Mission 3 (Turners Car Insurance Project).

It includes a ready-to-run **React frontend** and **Node.js + Express backend**, connected via Axios, preconfigured for the **Google Gemini API**.

---

## 🧩 Project Structure
turners-mission3-ai/
├── backend/ # Express API service (Gemini connection later)
├── frontend/ # React + Vite interface
└── README.md # Setup & team guide


---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repo
```bash
git clone https://github.com/Mission-Ready/turners-mission3-ai.git
cd turners-mission3-ai

### 2️⃣ Install dependencies
cd backend && npm install
cd ../frontend && npm install
### 3️⃣ Run servers
cd backend
npm run start

cd ../frontend
npm run dev

| Layer    | Key Packages                          |
| -------- | ------------------------------------- |
| Backend  | express, axios, cors, dotenv, nodemon |
| Frontend | react, react-dom, vite, axios         |
