# 🚀 JobPilot AI: Render Production Deployment Guide

Your FastAPI backend is now **100% Production-Ready** to be hosted on [Render.com](https://render.com) for free!

---

## ⚡ Option 1: One-Click Blueprint Deployment (Recommended)

Since we have created the `render.yaml` blueprint file in your repository root, deploying to Render takes just 3 clicks:

1. Push your latest code to your **GitHub** or **GitLab** repository:
   ```bash
   git add .
   git commit -m "Make FastAPI backend production ready for Render"
   git push origin main
   ```
2. Log into your [Render Dashboard](https://dashboard.render.com/).
3. Click the **`New +`** button at the top right and select **`Blueprint`**.
4. Connect your GitHub repository (`auto_job_discription`).
5. Render will automatically detect `render.yaml`, configure the build commands, install `requirements.txt`, initialize the SQLite database, and launch your Uvicorn production web service!

---

## 🛠️ Option 2: Manual Web Service Setup on Render

If you prefer setting up the Web Service manually:

1. Click **`New +`** -> **`Web Service`** in Render.
2. Connect your Git repository.
3. Use the following build settings:
   * **Name**: `jobpilot-ai-backend`
   * **Language / Environment**: `Python 3`
   * **Region**: Choose the closest region (e.g., *Oregon*, *Frankfurt*, *Singapore*)
   * **Build Command**:
     ```bash
     pip install -r requirements.txt && python -c "from backend.database.sqlite import init_db; init_db()"
     ```
   * **Start Command**:
     ```bash
     uvicorn backend.app:app --host 0.0.0.0 --port $PORT
     ```
4. **Environment Variables**:
   Add the following environment variables under the **Environment** tab:
   * `PYTHON_VERSION` = `3.11.8`
   * `DATABASE_DIR` = `/opt/render/project/src/data`
   * `GROQ_API_KEY` = `your_groq_api_key_here` (optional, overrides default key)

---

## 🌐 After Deployment

Once deployed, Render will give you a live production HTTPS URL such as:
`https://jobpilot-ai-backend.onrender.com`

* **Interactive Playground / Dashboard**: Visit `https://your-app-name.onrender.com/`
* **API Status & Diagnostics**: Visit `https://your-app-name.onrender.com/api/status`
* **Swagger API Docs**: Visit `https://your-app-name.onrender.com/docs`
* **Chrome Extension & Bookmarklet Script**: Served globally at `https://your-app-name.onrender.com/extension/content.js`

---

## 🔒 Production Architecture Highlights
* **Dynamic Port Binding**: Automatically binds to Render's dynamic `$PORT` variable via Uvicorn.
* **Absolute Path Resolution**: The SQLite engine (`backend/database/sqlite.py`) and file upload handlers (`backend/automation/executor.py`) automatically detect cloud root environments (`/opt/render/project/src/data`).
* **Universal CORS Enabled**: Configured to securely accept requests from your Chrome Extension, bookmarklets, and external job portal scripts across any origin!
