# 🚀 JobPilot AI: Autonomous Job Application Copilot & Platform

<div align="center">

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Groq AI](https://img.shields.io/badge/Groq_LLM-Llama_3-F55036?style=for-the-badge&logo=meta&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-Automation-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)

**An enterprise-grade, startup-level AI Copilot designed to automate, personalize, and elevate the entire job application lifecycle.**  
Built with a decoupled **Chrome Extension Copilot ↔ FastAPI Cloud Backend** architecture featuring **Triple-Layer Persistent Memory** and real-time **AI Confidence Guardrails**.

</div>

---

## ✨ Why JobPilot AI?

Applying to hundreds of jobs across dozens of different applicant tracking systems (ATS) like Workday, Greenhouse, Lever, SmartRecruiters, Keka, and Infosys is repetitive and time-consuming. 

**JobPilot AI** transforms this process into a 1-click autonomous workflow. Unlike generic form fillers that blindly paste data, JobPilot combines DOM inspection, custom Angular/React combobox recognition, and LLM reasoning to fill applications with **100% precision**.

---

## 🌟 Key Standout Features

### 🧠 1. Triple-Layer Persistent Memory Architecture
Never lose your application history or custom answers—even if you close your browser or shut down your server:
* **Layer 1: Chrome Local Memory (`chrome.storage.local`)**: Retains all profile details, salary rules, skills, and user-taught Q&A directly in your browser for instantaneous offline auto-filling.
* **Layer 2: Local JSON Filesystem (`data/memory.json`)**: Permanently mirrors profile schemas and dynamic answers to disk.
* **Layer 3: SQLite Enterprise Database (`data/jobpilot.db`)**: Logs application analytics, timestamped submissions, and historical job descriptions.

### 🛡️ 2. Real-Time AI Confidence Meter (0% – 100%)
To prevent hallucinations or incorrect data submissions, JobPilot evaluates every form field with a real-time confidence score:
* **100% Confidence**: Deterministic execution for verified profile facts (Name, Email, Phone, DOB, Salary, Notice Period).
* **70% – 99% Confidence**: Auto-filled and highlighted for human review.
* **Below 70% Confidence (Unknown Fields)**: The AI pauses and prompts you inside the **Interactive Copilot Popup**, learning your answer and saving it to permanent memory for all future applications!

### ⚡ 3. Universal ATS & Custom Combobox Recognition
* **Shadow DOM & Web Component Piercing**: Recursively scans light and shadow DOMs to find hidden inputs on complex enterprise portals (SmartRecruiters, Workday).
* **Custom Angular/React Comboboxes**: Automatically handles custom UI country code dropdowns (`+91 India`), intl-tel-input flag containers, and search-filter select lists (Keka, Darwinbox, Naukri).
* **Smart Number & Salary Parsing**: Intelligent 2-part salary recognition (Lakhs vs. Thousands CTC splitting) and automatic phone dial code formatting.

### 🤖 4. Groq LLM Open-Ended Answer Generation
When confronted with unique screening questions (*"Why should we hire you?", "Describe your AI engineering experience"*), JobPilot connects to the **Groq API (Llama-3)** to synthesize customized, high-impact paragraphs in seconds based on your resume and project accomplishments.

---

## 🏗️ System Architecture & Workflow

```
+-----------------------------------------------------------------------+
|                       TARGET JOB APPLICATION BOARD                    |
|       (Workday, Keka, SmartRecruiters, Greenhouse, Infosys, etc.)    |
+-----------------------------------------------------------------------+
                                   ▲
                                   │  DOM Scanning & Input Setting
                                   ▼
+-----------------------------------------------------------------------+
|                    JOBPILOT CHROME EXTENSION (MV3)                    |
|  +------------------------+  +-------------------------------------+  |
|  |   content.js Engine    |  |  Interactive Popup (Fields Review)  |  |
|  +------------------------+  +-------------------------------------+  |
+-----------------------------------------------------------------------+
                                   ▲
                                   │  Async Background Messaging / CORS Bypass
                                   ▼
+-----------------------------------------------------------------------+
|                    FASTAPI CLOUD / LOCAL BACKEND                      |
|  +------------------------+  +-------------------------------------+  |
|  |  AI Reasoner (Groq API)|  | Triple-Layer Memory (SQLite + JSON) |  |
|  +------------------------+  +-------------------------------------+  |
+-----------------------------------------------------------------------+
```

---

## 🚀 Quick Start & Installation

### Option 1: Running Locally (3 Minutes Setup)

#### 1. Start the FastAPI Backend Server
Make sure you have [Python 3.11+](https://www.python.org/downloads/) installed. We recommend using `uv` or standard `pip`:

```bash
# Clone the repository
git clone https://github.com/SENTHIL-NETXYPER/auto_job_discription.git
cd auto_job_discription

# Start the server using uv (or python -m uvicorn backend.app:app --reload)
uv run uvicorn backend.app:app --host 0.0.0.0 --port 8000 --reload
```
*Your API and database are now active at `http://localhost:8000`.*

#### 2. Install the Chrome Extension
1. Open Google Chrome and navigate to **`chrome://extensions/`**.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** (top-left button).
4. Select the **`extension`** folder inside this project directory.
5. Pin the ⚡ **JobPilot AI Copilot** icon to your toolbar!

---

### Option 2: Hosting 24/7 in the Cloud (Render / Railway / Koyeb)

Want your AI backend running **24/7 without opening your terminal**? You can deploy the FastAPI server to any cloud provider for free!

1. **Deploy to Render**:
   - Create a New Web Service on [Render.com](https://render.com/) pointing to your GitHub repo.
   - Set the Build Command: `pip install -r pyproject.toml` (or use Docker).
   - Set the Start Command: `uvicorn backend.app:app --host 0.0.0.0 --port $PORT`.
2. **Link the Extension**:
   - In `extension/background.js` and `extension/popup.js`, replace `http://localhost:8000` with your live Render URL (e.g., `https://your-app.onrender.com`).
   - Reload the extension in Chrome—your AI Copilot is now 100% cloud-powered!

> **💡 Pro-Tip for Free Cloud Hosting**: Free servers on Render go to sleep after 15 minutes of inactivity. Use a free monitoring tool like [UptimeRobot](https://uptimerobot.com/) to ping your API URL every 10 minutes so your server never sleeps and auto-fills instantly!

---

## 📂 Project Structure

```bash
auto_job_discription/
├── backend/               # FastAPI Server, AI Engines & Memory APIs
│   ├── ai/                # Groq LLM Answer Generator & Reasoner
│   ├── api/               # REST API Endpoints & Router
│   ├── automation/        # Playwright Autonomous Browser Agent
│   ├── database/          # SQLite & Memory Schema Handlers
│   └── app.py             # Main Application Entrypoint
├── extension/             # Chrome Extension (Manifest V3)
│   ├── background.js      # Service Worker & CORS Proxy Handler
│   ├── content.js         # Core DOM Auto-Fill & ATS Recognition Engine
│   ├── popup.html         # Interactive UI for Teaching Unknown Fields
│   └── popup.js           # Memory Sync & UI Controller
├── frontend/              # Web Dashboard & Floating UI Components (React + Vite)
├── data/                  # SQLite Database (`jobpilot.db`) & Memory Backups
├── tests/                 # Automated Unit Tests & Mock ATS DOM HTML
├── ENGINEERING_PLAN.md    # Complete Master Engineering Specification
└── README.md              # Project Documentation
```

---

## 🎯 Usage Guide: How to Apply in 1 Second

1. Navigate to any career application page (e.g., Keka, Infosys, SmartRecruiters, Workday).
2. Click the ⚡ **JobPilot Copilot** icon in your Chrome toolbar.
3. Click the **`⚡ Start Auto-Fill`** button.
4. Watch as your First Name, Last Name, Email, DOB, Phone Code (`+91`), Salary (`3.00` Lakhs), Notice Period (`7` days), College, and Custom AI answers populate automatically!
5. If any brand new screening question appears, check the **`Fields (!)`** tab in the popup to answer it once—JobPilot will remember it forever!

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/SENTHIL-NETXYPER/auto_job_discription/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

Distributed under the MIT License. Built with ❤️ by **SENTHILKUMAR M** ([LinkedIn](https://www.linkedin.com/in/senthilkumar-m-253456388/) | [GitHub](https://github.com/SENTHIL-NETXYPER)).
