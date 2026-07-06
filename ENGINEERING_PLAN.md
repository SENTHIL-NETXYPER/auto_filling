# JobPilot-AI: Master Engineering Plan & Technical Specification

This document provides the definitive, production-grade engineering blueprint for building **JobPilot-AI**, transitioning from architectural specification to concrete implementation.

---

## 📑 Table of Contents
1. [Database Schema & ORM Architecture](#1-database-schema--orm-architecture)
2. [REST & WebSocket API Design](#2-rest--websocket-api-design)
3. [Chrome Extension Architecture (Manifest V3)](#3-chrome-extension-architecture-manifest-v3)
4. [Playwright Executor & State Machine](#4-playwright-executor--state-machine)
5. [Memory Engine & Semantic Retrieval](#5-memory-engine--semantic-retrieval)
6. [AI Planner & Confidence Scoring Engine](#6-ai-planner--confidence-scoring-engine)
7. [UI Wireframes & Component Architecture](#7-ui-wireframes--component-architecture)
8. [Development Milestones & Sprint Plan](#8-development-milestones--sprint-plan)

---

## 1. Database Schema & ORM Architecture

JobPilot AI utilizes a **hybrid database architecture**: **SQLite** (via SQLAlchemy / SQLModel) for structured relational data and **ChromaDB / SQLite-VSS** for semantic vector embeddings.

### Relational Entity-Relationship Diagram (ERD)
```
[users] 1 -- * [education]
[users] 1 -- * [experience]
[users] 1 -- * [projects]
[users] 1 -- * [skills]
[users] 1 -- 1 [preferences]
[users] 1 -- * [answers]
[users] 1 -- * [applications]
```

### SQL Table Definitions
```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    address TEXT,
    linkedin TEXT,
    github TEXT,
    portfolio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE skills (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    skill_name TEXT NOT NULL,
    years REAL NOT NULL,
    proficiency_level TEXT CHECK(proficiency_level IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
    projects_used TEXT, -- JSON Array
    certificates TEXT   -- JSON Array
);

CREATE TABLE answers (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    category TEXT NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    approved BOOLEAN DEFAULT TRUE,
    confidence REAL DEFAULT 100.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP
);

CREATE TABLE applications (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    company TEXT NOT NULL,
    job_title TEXT NOT NULL,
    job_url TEXT NOT NULL,
    status TEXT CHECK(status IN ('Scanned', 'Filling', 'Review_Required', 'Submitted', 'Interview', 'Rejected')),
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    answers_used TEXT -- JSON Object mapping field selector to value used
);
```

---

## 2. REST & WebSocket API Design

The backend is exposed via **FastAPI**, running on `http://localhost:8000` (development) / cloud domain (production).

### Core REST Endpoints

#### `POST /api/v1/resumes/upload`
* **Description**: Upload PDF/DOCX resume, extract text, parse into structured memory, and generate vector embeddings.
* **Request**: `multipart/form-data` file upload with `resume_type` (`AI`, `Backend`, `Fullstack`, `Data`).
* **Response**:
  ```json
  {
    "status": "success",
    "resume_id": "res_89102",
    "parsed_skills_count": 14,
    "vector_tokens_indexed": 312
  }
  ```

#### `POST /api/v1/automation/start`
* **Description**: Trigger the autonomous Planner → Executor workflow on a target job URL.
* **Request**:
  ```json
  {
    "url": "https://www.linkedin.com/jobs/view/40182910",
    "resume_type": "AI",
    "headless": false
  }
  ```
* **Response**:
  ```json
  {
    "job_id": "app_9910",
    "status": "IN_PROGRESS",
    "websocket_channel": "/ws/automation/app_9910"
  }
  ```

#### `POST /api/v1/memory/answers`
* **Description**: Save a user-approved screening question answer into relational tables and semantic embeddings.
* **Request**:
  ```json
  {
    "question": "Do you require visa sponsorship?",
    "answer": "No, I am a US citizen and do not require sponsorship.",
    "category": "Legal/Visa",
    "approved": true
  }
  ```

### WebSocket Protocol (`/ws/automation/{job_id}`)
Real-time bidirectional streaming between Backend, Chrome Extension, and Floating UI.
* **Server ➔ Client Events**:
  * `LOG_EMIT`: `{ "timestamp": "10:42:01", "level": "INFO", "message": "Analyzed 12 form fields." }`
  * `REVIEW_REQUIRED`: `{ "fields": [ { "id": "f1", "label": "Expected Salary", "predicted": "$160k", "confidence": 45 } ] }`
  * `STATUS_CHANGE`: `{ "status": "SUBMISSION_READY", "filled_count": 14 }`
* **Client ➔ Server Commands**:
  * `CONFIRM_FIELD`: `{ "field_id": "f1", "approved_value": "$165,000", "save_to_memory": true }`
  * `APPROVE_SUBMISSION`: `{ "job_id": "app_9910", "action": "SUBMIT" }`

---

## 3. Chrome Extension Architecture (Manifest V3)

```
[Job Board DOM (LinkedIn/Indeed)]
        │
        ▼ (DOM Mutation & Input Events)
[content.js & injected.js] ──(postMessage)──> [Floating UI (React Portal/Shadow DOM)]
        │                                             │
   (chrome.runtime.sendMessage)                       │ (WebSocket / REST)
        │                                             ▼
        ▼                                    [FastAPI Backend Server]
[background.js (Service Worker)] ──(fetch/WS)─────────┘
```

### Communication Lifecycle
1. **Injection**: `content.js` injects the React Floating UI inside an isolated Shadow DOM (`#jobpilot-ai-root`) so host page CSS cannot bleed into or break our assistant UI.
2. **Scraping**: Upon clicking "Start", `injected.js` traverses all DOM `<form>`, `<input>`, `<select>`, `<textarea>`, and ARIA role elements, stripping visual noise and transmitting a clean JSON schema to `background.js`.
3. **Execution Sync**: As Playwright executes actions in the background, `background.js` broadcasts state updates to `content.js` to highlight target input elements with a glowing blue/amber border!

---

## 4. Playwright Executor & State Machine

The **Playwright Executor** acts as a deterministic state machine equipped with automatic error recovery and retry heuristics.

### State Transition Diagram
```
[IDLE] ──(Click Start)──> [CAPTURING_DOM]
                                │
                                ▼
                       [PLANNING_ACTIONS]
                                │
                                ▼
                      [EXECUTING_SAFE_STEPS] (100% & 70-99% confidence)
                                │
                      ┌─────────┴─────────┐
                      ▼                   ▼
           [REVIEW_REQUIRED] <─── (Low Confidence / Error)
                      │
            (User Approves in UI)
                      │
                      ▼
             [READY_TO_SUBMIT] ──(User Clicks Submit)──> [SUBMITTED]
```

### Self-Healing Error Recovery Heuristics
1. **Stale Element / Detached DOM**: If an element detaches during animation, re-query the selector up to 3 times with exponential backoff (`100ms`, `500ms`, `1500ms`).
2. **Intercepting Modals**: If a click fails due to an overlay (e.g., cookie banner or chat popup), automatically execute an escape keypress or click common close selectors (`.close-modal`, `[aria-label='Dismiss']`).
3. **Dropdown Type Mismatch**: If a standard `<select>` fails, switch to typing into ARIA comboboxes and pressing `Enter` or `Tab`.

---

## 5. Memory Engine & Semantic Retrieval

The Memory Engine merges **Exact Keyword Matching (SQL)** with **Semantic Vector Search (Embeddings)**.

### Hybrid Retrieval Pipeline
```
[New Form Question: "Briefly explain your background with distributed systems"]
                                │
        ┌───────────────────────┴───────────────────────┐
        ▼                                               ▼
[SQL Keyword Search]                         [Vector Embedding Query]
WHERE question LIKE '%distributed%'          Cosine Similarity (top_k=3)
        │                                               │
        └───────────────────────┬───────────────────────┘
                                ▼
               [Reciprocal Rank Fusion (RRF)]
                                │
                                ▼
          [Best Matching Answer: "In my previous role at..."]
```

---

## 6. AI Planner & Confidence Scoring Engine

The AI Planner generates the Action Plan by scoring each field against our strict 3-tier safety threshold.

### Confidence Scoring Algorithm
$$\text{Confidence} = w_1 \cdot S_{\text{exact}} + w_2 \cdot S_{\text{semantic}} + w_3 \cdot S_{\text{type\_match}}$$
* **100% (`FILL_IMMEDIATELY`)**: Exact database key match (e.g., `email == user.email`).
* **70% – 99% (`FILL_AND_HIGHLIGHT`)**: Semantic vector match or LLM generated response with high log-probability.
* **0% – 69% (`ASK_BEFORE_FILLING`)**: Unknown custom question, ambiguous salary expectation, or legal/sponsorship checkbox.

---

## 7. UI Wireframes & Component Architecture

### Floating Draggable Assistant (React Portal + Shadow DOM)
```
┌────────────────────────────────────────────────────────┐
│ 🟢 JobPilot AI Assistant                  [Chat|Logs|!] │ ◄ CommandBar.tsx
├────────────────────────────────────────────────────────┤
│  ⚠️ Confidence Meter Review (1 Action Required)        │ ◄ UnknownFields.tsx
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Expected Salary per Year                         │  │
│  │ 45% (AI Guess)  [⚠️ Ask before filling]         │  │
│  │                                                  │  │
│  │ Suggestion: $160,000                             │  │
│  │ [Confirm & Save to Memory]                       │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Why join our team?                               │  │
│  │ 85% (Generated) [ℹ️ Filled & Highlighted]        │  │
│  │                                                  │  │
│  │ "I am passionate about autonomous AI agents..."  │  │
│  │ [✓ Verified & Saved]                             │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

---

## 8. Development Milestones & Sprint Plan

### 🏃 Sprint 1: Scaffolding & Core Database (Weeks 1–2)
* [x] Initialize repository and directory architecture.
* [ ] Implement SQLAlchemy ORM models and SQLite connection sessions (`sqlite.py`, `memory_schema.py`).
* [ ] Integrate local ChromaDB / vector store client for embeddings (`vector_db.py`).
* [ ] Build initial FastAPI CRUD endpoints for Resumes and Memory answers.

### 🏃 Sprint 2: Playwright Engine & Decoupled Planner (Weeks 3–4)
* [ ] Implement `PageParser` to extract clean JSON DOM schemas from target forms.
* [ ] Build `AIPlanner` equipped with the Confidence Meter scoring thresholds.
* [ ] Construct deterministic `ActionExecutor` supporting `find`, `fill`, `upload`, and `click`.
* [ ] Verify self-healing retry heuristics against mock HTML forms.

### 🏃 Sprint 3: Chrome Extension & Shadow DOM Floating UI (Weeks 5–6)
* [ ] Configure Manifest V3 background service worker and content script injection.
* [ ] Build React Floating UI inside Shadow DOM (`CommandBar`, `Chat`, `Logs`, `UnknownFields`).
* [ ] Implement WebSocket real-time log streaming and review notifications.

### 🏃 Sprint 4: MVP Integration & End-to-End Loop (Weeks 7–8)
* [ ] Connect Chrome Extension "Start" trigger to FastAPI backend.
* [ ] Verify end-to-end flow on LinkedIn Easy Apply and Indeed jobs.
* [ ] Implement final submission approval gating (ensuring AI never submits without explicit click).

### 🏃 Sprint 5: Dashboard & Analytics Platform (Weeks 9–10)
* [ ] Build React main dashboard pages (`Home`, `Memory`, `Resumes`, `Applications`, `Analytics`).
* [ ] Add drag-and-drop resume PDF upload and automated parsing.
* [ ] Implement application tracking tables and conversion rate graphs.

### 🏃 Sprint 6: Hardening, Security & Production Release (Weeks 11–12)
* [ ] Add E2E test suites using pytest and Playwright test assertions.
* [ ] Optimize vector search latency and SQLite indexing.
* [ ] Containerize full application suite with Docker Compose (`docker/`).
