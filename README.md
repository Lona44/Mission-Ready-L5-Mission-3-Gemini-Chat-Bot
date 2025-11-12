# Turners Mission 3 - AI Mock Interview Application

AI-powered mock interview application for Turners Car Insurance Project. This application helps employees practice job interviews using Google Gemini AI.

## Project Structure

```
turners-mission3-ai/
├── backend/          # Express API service with Gemini AI integration
├── frontend/         # React + Vite user interface
└── README.md
```

## Technology Stack

### Backend
- Node.js + Express 5.1.0
- Google Gemini API (gemini-2.5-flash)
- Axios 1.13.2
- CORS 2.8.5
- dotenv 17.2.3

### Frontend
- React 19.1.1
- Vite 7.1.14
- Axios 1.13.2

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/Mission-Ready/turners-mission3-ai.git
cd turners-mission3-ai
```

### 2. Install dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 3. Configure environment variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Add your Google Gemini API key to the `.env` file:
```
PORT=4000
GEMINI_API_KEY=your_actual_api_key_here
```

Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 4. Run the application

**Start the backend server:**
```bash
cd backend
npm start
```

The server will run on http://localhost:4000

**Start the frontend development server:**
```bash
cd frontend
npm run dev
```

The application will be available at http://localhost:5173

## API Endpoints

### Health Check
- **GET** `/` - Check server status

### Interview Management
- **POST** `/api/interview/start` - Start a new interview session
- **POST** `/api/interview/message` - Send a message and receive AI response
- **GET** `/api/interview/session/:sessionId` - Get session information

## Features

- Dynamic AI-powered interview questions
- Session-based conversation management
- Job title customization
- Constructive feedback at interview completion
- Minimum 6 questions per interview session

## Development

**Backend development with auto-reload:**
```bash
cd backend
npm run dev
```

**Frontend development:**
```bash
cd frontend
npm run dev
```

## License

Mission Ready - Turners Car Insurance Project
