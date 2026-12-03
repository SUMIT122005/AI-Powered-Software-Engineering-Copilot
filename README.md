# AI-Powered Software Engineering Copilot 🚀

An AI-powered software engineering platform designed to assist developers with code analysis, bug detection, security analysis, test generation, and repository understanding.

## 📌 Project Overview

The AI-Powered Software Engineering Copilot is a web-based application that provides developers with multiple tools to improve code quality, identify potential issues, and simplify software development workflows.

The platform combines a React-based frontend with a Python FastAPI backend to provide an interactive developer dashboard.

## 📸 Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Code Analysis
![Code Analysis](screenshots/code-analysis.png)

### Security Analysis
![Security Analysis](screenshots/security-analysis.png)


## ✨ Key Features

- **Code Analysis:** Analyze source code and identify potential improvements.
- **Security Analysis:** Help identify potential security vulnerabilities.
- **Bug Detection:** Detect potential coding errors and issues.
- **Test Generation:** Provide functionality for generating test cases.
- **Repository Intelligence:** Understand and explore project repositories.
- **Documentation:** Provide a dedicated module for software documentation.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- REST APIs

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Node.js

## 📂 Project Structure

```text
AI-Powered-Software-Engineering-Copilot/
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Dashboard/
│   │   ├── Sidebar/
│   │   ├── pages/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── pages/
│   └── Dashboard/
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/SUMIT122005/AI-Powered-Software-Engineering-Copilot.git
```

### 2. Navigate to the Project

```bash
cd AI-Powered-Software-Engineering-Copilot
```

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Setup Backend

Open another terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend API documentation (when the server is running):

```text
http://127.0.0.1:8000/docs
```

*Note: The backend startup command assumes the FastAPI application instance in main.py is named `app`.*

## 🏗️ Architecture

The application follows a frontend-backend architecture:

1. React.js provides the interactive user interface.
2. FastAPI handles backend API requests.
3. The frontend communicates with the backend through REST APIs.
4. The backend processes requests and returns JSON responses.

## 🎯 Project Objectives

- Improve developer productivity.
- Simplify code analysis and debugging.
- Support security analysis.
- Assist in software testing.
- Provide an integrated software engineering dashboard.

## 🚀 Future Enhancements

- Advanced AI-powered code recommendations.
- User authentication and authorization.
- Database integration.
- GitHub repository integration.
- Automated code review and reporting.
- Improved test generation capabilities.

## 👨‍💻 Developer

**Sumit Kank**

BE Computer Engineering Student

GitHub: [SUMIT122005](https://github.com/SUMIT122005)

## 📜 License

This project is developed for educational and learning purposes.

---

⭐ If you find this project interesting, consider giving the repository a star!