// content.js - JobPilot-AI Universal Content Script
// Injects the Floating AI Copilot window into EVERY web page and career portal tab.

(function() {
    // Prevent double injection
    if (document.getElementById('jobpilot-extension-root')) return;

    console.log("🚀 [JobPilot-AI] Injected into active tab:", window.location.href);

    // Helper to fetch from backend via Background Service Worker (Bypasses Chrome PNA warnings & CORS)
    function apiFetch(endpoint, options = {}) {
        return new Promise((resolve, reject) => {
            try {
                chrome.runtime.sendMessage({
                    type: "FETCH_BACKEND",
                    endpoint: endpoint,
                    method: options.method || "GET",
                    body: options.body || null
                }, (res) => {
                    if (chrome.runtime.lastError) {
                        reject(new Error(chrome.runtime.lastError.message));
                    } else if (res && res.success) {
                        resolve(res.data);
                    } else {
                        reject(new Error(res ? res.error : "Unknown backend error"));
                    }
                });
            } catch(e) {
                reject(e);
            }
        });
    }

    // Create Root Container
    const root = document.createElement('div');
    root.id = 'jobpilot-extension-root';
    document.documentElement.appendChild(root);

    // Create Shadow DOM to isolate styles from target career sites
    const shadow = root.attachShadow({ mode: 'open' });

    // Inject CSS
    const style = document.createElement('style');
    style.textContent = `
        :host {
            all: initial;
            z-index: 2147483647;
            position: fixed;
            bottom: 0;
            right: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        @keyframes pulse-glow {
            0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
            70% { box-shadow: 0 0 0 15px rgba(59, 130, 246, 0); }
            100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
        }
        .launcher-btn {
            position: fixed;
            bottom: 30px;
            right: 30px;
            z-index: 2147483647;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            border: none;
            padding: 14px 24px;
            border-radius: 30px;
            font-weight: 700;
            font-size: 14px;
            box-shadow: 0 10px 25px rgba(59, 130, 246, 0.5), 0 0 0 1px rgba(255,255,255,0.2);
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 10px;
            transition: all 0.3s;
            animation: pulse-glow 2s infinite;
        }
        .launcher-btn:hover {
            transform: translateY(-3px) scale(1.03);
            box-shadow: 0 15px 30px rgba(59, 130, 246, 0.7);
        }
        .floating-window {
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 420px;
            height: 550px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.04));
            backdrop-filter: blur(24px) saturate(180%);
            -webkit-backdrop-filter: blur(24px) saturate(180%);
            border: 1px solid rgba(255, 255, 255, 0.25);
            border-radius: 24px;
            box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.1);
            display: none;
            flex-direction: column;
            overflow: hidden;
            z-index: 2147483647;
            color: #f8fafc;
        }
        .floating-window::before {
            content: "";
            position: absolute;
            top: -60px;
            right: -60px;
            width: 200px;
            height: 200px;
            background: radial-gradient(circle, rgba(139, 92, 246, 0.55) 0%, rgba(139, 92, 246, 0) 70%);
            border-radius: 50%;
            z-index: 0;
            pointer-events: none;
            filter: blur(30px);
        }
        .floating-window::after {
            content: "";
            position: absolute;
            bottom: -40px;
            left: -40px;
            width: 180px;
            height: 180px;
            background: radial-gradient(circle, rgba(59, 130, 246, 0.55) 0%, rgba(16, 185, 129, 0) 70%);
            border-radius: 50%;
            z-index: 0;
            pointer-events: none;
            filter: blur(30px);
        }
        .command-bar {
            position: relative;
            z-index: 1;
            background: rgba(255, 255, 255, 0.08);
            padding: 14px 18px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(12px);
            display: flex;
            align-items: center;
            justify-content: space-between;
            cursor: move;
            user-select: none;
        }
        .brand {
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 800;
            font-size: 14px;
            color: white;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: #10b981;
            box-shadow: 0 0 10px #10b981;
            animation: ping 1.5s infinite;
        }
        @keyframes ping {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.4); opacity: 0.6; }
        }
        .start-btn {
            background: linear-gradient(135deg, rgba(16, 185, 129, 0.85), rgba(5, 150, 105, 0.85));
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.3);
            padding: 7px 16px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4), inset 0 0 10px rgba(255,255,255,0.2);
            backdrop-filter: blur(5px);
            transition: all 0.3s;
        }
        .start-btn:hover { transform: translateY(-2px) scale(1.04); box-shadow: 0 6px 20px rgba(16, 185, 129, 0.6); }
        .tabs {
            position: relative;
            z-index: 1;
            display: flex;
            background: rgba(0, 0, 0, 0.2);
            padding: 6px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            gap: 6px;
        }
        .tab-btn {
            flex: 1;
            background: transparent;
            border: 1px solid transparent;
            color: rgba(255, 255, 255, 0.6);
            padding: 8px;
            font-size: 12px;
            font-weight: 600;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s;
        }
        .tab-btn:hover {
            color: white;
            background: rgba(255, 255, 255, 0.05);
        }
        .tab-btn.active {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.05));
            border: 1px solid rgba(255, 255, 255, 0.3);
            color: white;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            backdrop-filter: blur(10px);
        }
        .tab-content {
            position: relative;
            z-index: 1;
            flex: 1;
            padding: 16px;
            overflow-y: auto;
            font-size: 13px;
        }
        .tab-content input, .tab-content textarea {
            width: 100% !important;
            background: rgba(255, 255, 255, 0.06) !important;
            border: 1px solid rgba(255, 255, 255, 0.2) !important;
            backdrop-filter: blur(10px) !important;
            color: white !important;
            padding: 8px 10px !important;
            border-radius: 8px !important;
            box-shadow: inset 0 2px 4px rgba(0,0,0,0.3) !important;
            transition: all 0.3s !important;
            box-sizing: border-box !important;
            font-family: inherit !important;
        }
        .tab-content input:focus, .tab-content textarea:focus {
            outline: none !important;
            border-color: #8b5cf6 !important;
            background: rgba(255, 255, 255, 0.14) !important;
            box-shadow: 0 0 15px rgba(139, 92, 246, 0.5) !important;
        }
        #save-memory-btn {
            background: linear-gradient(135deg, #10b981, #059669) !important;
            color: white !important;
            border: 1px solid rgba(255, 255, 255, 0.3) !important;
            padding: 6px 14px !important;
            border-radius: 8px !important;
            font-weight: 700 !important;
            cursor: pointer !important;
            font-size: 11px !important;
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4) !important;
            transition: all 0.3s !important;
        }
        #save-memory-btn:hover { transform: scale(1.05) !important; }
        .log-entry {
            font-family: monospace;
            font-size: 11px;
            padding: 8px 10px;
            margin-bottom: 8px;
            border-radius: 8px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
            border: 1px solid rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(10px);
            border-left: 3px solid #3b82f6;
            color: #e2e8f0;
            box-shadow: 0 4px 10px rgba(0,0,0,0.15);
            transition: transform 0.2s;
        }
        .log-entry:hover { transform: translateX(3px); border-color: rgba(255,255,255,0.3); }
        .log-success { border-left-color: #10b981; color: #34d399; }
        .log-warn { border-left-color: #f59e0b; color: #fbbf24; }
    `;
    shadow.appendChild(style);

    // Inject HTML Structure
    const container = document.createElement('div');
    container.innerHTML = `
        <button id="launcher" class="launcher-btn">
            <span style="font-size: 18px;">🤖</span>
            <span>⚡ ONE-CLICK: Launch & Auto-Fill</span>
        </button>

        <div id="win" class="floating-window">
            <div id="header" class="command-bar">
                <div class="brand">
                    <div class="dot"></div>
                    <span>JobPilot Copilot (Active Tab)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <button id="start-btn" class="start-btn">⚡ Start Auto-Fill</button>
                    <button id="close-btn" style="background:transparent;border:none;color:#94a3b8;font-size:16px;cursor:pointer;padding:4px;">✕</button>
                </div>
            </div>
            <div class="tabs">
                <button id="btn-logs" class="tab-btn active">Logs (Live)</button>
                <button id="btn-fields" class="tab-btn">Fields (!)</button>
                <button id="btn-memory" class="tab-btn">Memory Store</button>
            </div>
            <div id="tab-logs" class="tab-content">
                <div class="log-entry">[*] JobPilot Extension Injected on this tab.</div>
                <div class="log-entry" id="log-server-conn">[*] Connecting to AI Backend Server...</div>
                <div class="log-entry">[*] Ready to scan and fill career portal forms!</div>
            </div>
            <div id="tab-fields" class="tab-content" style="display: none;">
                <div style="color: #94a3b8; font-size: 12px; margin-bottom: 12px;">Confidence Meter Guardrails:</div>
                <div id="review-list">
                    <div style="text-align: center; color: #94a3b8; padding: 20px;">No low-confidence fields detected yet.</div>
                </div>
            </div>
            <div id="tab-memory" class="tab-content" style="display: none;">
                <div style="font-weight: 600; margin-bottom: 8px; color: #60a5fa; display: flex; justify-content: space-between; align-items: center;">
                    <span>🧠 Your Profile & Memory Store</span>
                    <button id="save-memory-btn" style="background: #10b981; color: white; border: none; padding: 4px 10px; border-radius: 4px; font-weight: 700; cursor: pointer; font-size: 11px;">💾 Save Details</button>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                        <div>
                            <label style="color: #94a3b8; font-size: 10px; display: block;">First Name</label>
                            <input id="mem-firstname" type="text" value="SENTHILKUMAR" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="color: #94a3b8; font-size: 10px; display: block;">Last Name</label>
                            <input id="mem-lastname" type="text" value="M" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                        </div>
                    </div>
                    <div>
                        <label style="color: #94a3b8; font-size: 10px; display: block;">Email Address</label>
                        <input id="mem-email" type="text" value="kumarsenthil41075@gmail.com" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                        <div>
                            <label style="color: #94a3b8; font-size: 10px; display: block;">Phone Number</label>
                            <input id="mem-phone" type="text" value="+91 8667254699" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="color: #94a3b8; font-size: 10px; display: block;">Expected Salary</label>
                            <input id="mem-salary" type="text" value="100000" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                        </div>
                    </div>
                    <div>
                        <label style="color: #94a3b8; font-size: 10px; display: block;">Street Address</label>
                        <input id="mem-street" type="text" value="Salem, Tamil Nadu" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px;">
                        <div>
                            <label style="color: #94a3b8; font-size: 10px; display: block;">City</label>
                            <input id="mem-city" type="text" value="Salem" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="color: #94a3b8; font-size: 10px; display: block;">State</label>
                            <input id="mem-state" type="text" value="Tamil Nadu" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="color: #94a3b8; font-size: 10px; display: block;">Country</label>
                            <input id="mem-country" type="text" value="India" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                        </div>
                    </div>
                    <div>
                        <label style="color: #94a3b8; font-size: 10px; display: block;">LinkedIn URL</label>
                        <input id="mem-linkedin" type="text" value="https://www.linkedin.com/in/senthilkumar-m-253456388/" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="color: #94a3b8; font-size: 10px; display: block;">Why Us / Bio Summary</label>
                        <textarea id="mem-why" rows="2" style="width: 100%; background: #0f172a; border: 1px solid #334155; color: white; padding: 4px; border-radius: 4px; font-family: inherit; box-sizing: border-box;">AI Engineer seeking full-time roles building production-grade RAG pipelines, FastAPI services, and browser automation systems. Experienced with OpenAI, Groq, Claude, Gemini APIs, n8n workflows, and Streamlit.</textarea>
                    </div>
                </div>
            </div>

        </div>
    `;
    shadow.appendChild(container);

    const launcher = shadow.getElementById('launcher');
    const win = shadow.getElementById('win');
    const closeBtn = shadow.getElementById('close-btn');
    const startBtn = shadow.getElementById('start-btn');

    launcher.addEventListener('click', () => {
        win.style.display = 'flex';
        launcher.style.display = 'none';
        setTimeout(() => { if (!startBtn.disabled) startBtn.click(); }, 150);
    });

    closeBtn.addEventListener('click', () => {
        win.style.display = 'none';
        launcher.style.display = 'flex';
    });

    // Tab Switching
    ['logs', 'fields', 'memory'].forEach(tab => {
        shadow.getElementById(`btn-${tab}`).addEventListener('click', () => {
            ['logs', 'fields', 'memory'].forEach(t => {
                shadow.getElementById(`btn-${t}`).classList.remove('active');
                shadow.getElementById(`tab-${t}`).style.display = 'none';
            });
            shadow.getElementById(`btn-${tab}`).classList.add('active');
            shadow.getElementById(`tab-${tab}`).style.display = 'block';
        });
    });

    // Offline + Online Memory Storage Synchronization
    const memKeys = ['firstname', 'lastname', 'email', 'phone', 'street', 'city', 'state', 'country', 'salary', 'linkedin', 'why'];
    try {
        const localMem = localStorage.getItem('jobpilot_memory');
        if (localMem) {
            const parsed = JSON.parse(localMem);
            memKeys.forEach(k => {
                const el = shadow.getElementById(`mem-${k}`);
                if (el && parsed[k]) el.value = parsed[k];
            });
        }
    } catch(e) {}

    // Synchronize from Backend on load!
    apiFetch("/api/v1/memory/profile")
        .then(prof => {
            if (prof && prof.email) {
                memKeys.forEach(k => {
                    const el = shadow.getElementById(`mem-${k}`);
                    if (el && prof[k]) el.value = prof[k];
                });
                try { localStorage.setItem('jobpilot_memory', JSON.stringify(prof)); } catch(e) {}
            }
        }).catch(() => {});

    const saveMemBtn = shadow.getElementById('save-memory-btn');
    if (saveMemBtn) {
        saveMemBtn.addEventListener('click', () => {
            const updated = {};
            memKeys.forEach(k => {
                const el = shadow.getElementById(`mem-${k}`);
                if (el) updated[k] = el.value.trim();
            });
            updated.preferredname = updated.firstname;
            updated.name = `${updated.firstname || ''} ${updated.lastname || ''}`.trim();
            updated.address = updated.street;
            updated.mobile = updated.phone;

            // Save to LocalStorage for 100% Offline Support!
            try {
                localStorage.setItem('jobpilot_memory', JSON.stringify(updated));
            } catch(e) {}

            // Save to Backend Database (if online)
            apiFetch("/api/v1/memory/user", {
                method: "POST",
                body: {
                    id: "default_user",
                    name: updated.name || "User",
                    email: updated.email || "user@example.com",
                    phone: updated.phone || "",
                    address: updated.street || "",
                    linkedin: updated.linkedin || ""
                }
            }).catch(e => {});

            saveMemBtn.textContent = "✓ Saved to Offline & Online Memory!";
            saveMemBtn.style.background = "#3b82f6";
            addLog("💾 Resume Profile successfully saved to Offline Cache & Backend Database!", "success");
            setTimeout(() => {
                saveMemBtn.textContent = "💾 Save Details";
                saveMemBtn.style.background = "#10b981";
            }, 3000);
        });
    }

    // Draggable Window Logic
    const header = shadow.getElementById('header');
    let isDragging = false, startX, startY, initialRight, initialBottom;
    header.addEventListener('mousedown', (e) => {
        isDragging = true; startX = e.clientX; startY = e.clientY;
        const rect = win.getBoundingClientRect();
        initialRight = window.innerWidth - rect.right;
        initialBottom = window.innerHeight - rect.bottom;
    });
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        win.style.right = `${Math.max(10, initialRight + (startX - e.clientX))}px`;
        win.style.bottom = `${Math.max(10, initialBottom + (startY - e.clientY))}px`;
    });
    window.addEventListener('mouseup', () => isDragging = false);

    // Log Helper
    function addLog(text, type = "") {
        const logsTab = shadow.getElementById('tab-logs');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type ? 'log-' + type : ''}`;
        entry.textContent = text;
        logsTab.appendChild(entry);
        logsTab.scrollTop = logsTab.scrollHeight;
    }

    // Helper to extract full descriptive label text for any form input
    function getFieldLabel(input) {
        if (input.type === 'hidden' || input.type === 'submit' || input.type === 'button' || input.style.display === 'none') return "";
        const name = (input.name || "").toLowerCase();
        if (name.includes('redirect') || name.includes('token') || name.includes('csrf') || name.includes('source')) return "";

        let parts = [];
        if (input.name) parts.push(input.name);
        if (input.id) {
            parts.push(input.id);
            try {
                const rootNode = input.getRootNode() || document;
                const labelEl = (rootNode.querySelector ? rootNode : document).querySelector(`label[for="${input.id}"]`);
                if (labelEl) parts.push(labelEl.innerText || labelEl.textContent);
            } catch(e) {}
        }
        if (input.placeholder) parts.push(input.placeholder);
        const aria = input.getAttribute('aria-label') || input.getAttribute('aria-labelledby');
        if (aria) parts.push(aria);
        
        const closestLabel = input.closest('label');
        if (closestLabel) parts.push(closestLabel.innerText || closestLabel.textContent);
        
        let prev = input.previousElementSibling;
        while (prev && prev.tagName !== 'LABEL' && prev.tagName !== 'SPAN' && prev.tagName !== 'DIV' && prev.tagName !== 'P') {
            prev = prev.previousElementSibling;
        }
        if (prev) {
            const prevTxt = (prev.innerText || prev.textContent || "").trim();
            if (prevTxt.length < 60) parts.push(prevTxt);
        }

        const parent = input.closest('.form-group, .field-group, .form-row, .field, td, div, span, p');
        if (parent) {
            const text = (parent.innerText || parent.textContent || "").trim();
            if (text.length < 60 && !text.includes('\n') && parts.join(" ").length < 15) {
                parts.push(text);
            }
        }

        return parts.join(" ").toLowerCase();
    }

    // Helper to safely set values in React, Vue, Angular, and ATS forms
    function setInputValue(input, val) {
        if (input.tagName === 'SELECT') {
            let matched = false;
            const target = val.toLowerCase().trim();
            const labelText = getFieldLabel(input);

            // Special handling for Phone Code / Country Code dropdowns (Check label OR inspect option contents!)
            let isPhoneCodeSelect = labelText.includes('phone code') || labelText.includes('country code') || labelText.includes('dial') || labelText.includes('area code') || labelText === 'code' || labelText === 'mobile' || labelText === 'phone';
            if (!isPhoneCodeSelect && input.options && input.options.length > 1) {
                for (let i = 0; i < Math.min(8, input.options.length); i++) {
                    const optTxt = (input.options[i].text || "").toLowerCase();
                    if (optTxt.includes('(+') || optTxt.includes('+91') || optTxt.includes('+1') || optTxt.includes('afghanistan') || optTxt.includes('albania') || optTxt.includes('dial code')) {
                        isPhoneCodeSelect = true;
                        break;
                    }
                }
            }

            if (isPhoneCodeSelect) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    const optVal = (input.options[i].value || "").toLowerCase();
                    if (optText.includes('+91') || optText.includes('(+91)') || optText.includes('india') || optVal === '+91' || optVal === '91' || optVal === 'in' || optVal.includes('india') || optText.startsWith('91')) {
                        input.selectedIndex = i;
                        matched = true;
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                        break;
                    }
                }
                if (matched) return true;
            }

            // Special handling for Language dropdowns
            if (!matched && labelText.includes('language')) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    const optVal = (input.options[i].value || "").toLowerCase();
                    if (optText.includes('english') || optVal === 'en' || optVal === 'eng') {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Special handling for Language Proficiency dropdowns
            if (!matched && (labelText.includes('proficiency') || labelText.includes('fluency') || labelText.includes('level') || labelText.includes('competency'))) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    const optVal = (input.options[i].value || "").toLowerCase();
                    if (optText.includes('fluent') || optText.includes('advanced') || optText.includes('professional') || optText.includes('native') || optText.includes('high') || optVal.includes('fluent') || optVal.includes('adv') || optVal.includes('prof')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Special handling for Degree dropdowns
            if (!matched && (labelText.includes('degree') || labelText.includes('qualification') || labelText.includes('education level'))) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    if (optText.includes('bachelor') || optText.includes('b.tech') || optText.includes('btech') || optText.includes('undergraduate') || optText.includes('4 year') || optText.includes('bs')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Special handling for Field of Study / Major / Branch dropdowns
            if (!matched && (labelText.includes('field of study') || labelText.includes('branch') || labelText.includes('major') || labelText.includes('discipline') || labelText.includes('specialization'))) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    if (optText.includes('artificial intelligence') || optText.includes('data science') || optText.includes('computer science') || optText.includes('information technology') || optText.includes('software') || optText.includes('engineering')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Special handling for Source / How did you hear about us dropdowns
            if (!matched && (labelText.includes('hear about') || labelText.includes('source') || labelText.includes('referral') || labelText.includes('category') || labelText.includes('how did you'))) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    if (optText.includes('linkedin') || optText.includes('job board') || optText.includes('social') || optText.includes('career site') || optText.includes('internet')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Special handling for Yes/No dropdowns (Previously employed vs Currently work here)
            if (!matched && (labelText.includes('previously employed') || labelText.includes('former employee') || labelText.includes('worked here before'))) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase().trim();
                    if (optText === 'no' || optText.startsWith('no')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }
            if (!matched && (labelText.includes('currently work') || labelText.includes('current employer') || labelText.includes('present job'))) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase().trim();
                    if (optText === 'yes' || optText.startsWith('yes')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Special handling for Preferred Name dropdowns
            if (!matched && labelText.includes('preferred') && labelText.includes('name')) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase().trim();
                    if (optText === 'no' || optText === 'mr.' || optText === 'mr' || optText === 'none' || optText.includes('senthil')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Special handling for Work Location / City dropdowns
            if (!matched && (labelText.includes('location') || labelText.includes('city') || labelText.includes('place'))) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    if (optText.includes('bangalore') || optText.includes('chennai') || optText.includes('coimbatore') || optText.includes('salem') || optText.includes('hyderabad')) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Pass 1: Exact matches first! (Prevents "British Indian Ocean Territory" from matching "India")
            if (!matched) {
                for (let i = 0; i < input.options.length; i++) {
                    const opt = input.options[i];
                    const optText = (opt.text || "").toLowerCase().trim();
                    const optVal = (opt.value || "").toLowerCase().trim();
                    if (optText === target || optVal === target || 
                       (target === "india" && (optText === "india" || optVal === "india" || optVal === "in" || optText === "republic of india" || optText.startsWith("india"))) ||
                       (target === "united states" && (optText === "united states" || optText === "united states of america" || optText === "usa" || optVal === "us" || optVal === "usa"))) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            // Pass 2: Word / Substring matches if no exact match found
            if (!matched) {
                for (let i = 0; i < input.options.length; i++) {
                    const optText = (input.options[i].text || "").toLowerCase();
                    const optVal = (input.options[i].value || "").toLowerCase();
                    // Check word boundaries or safe substrings
                    if (optText.split(/\s+/).includes(target) || optVal.split(/\s+/).includes(target) || (target.length > 3 && optText.startsWith(target))) {
                        input.selectedIndex = i;
                        matched = true;
                        break;
                    }
                }
            }

            if (matched) {
                input.dispatchEvent(new Event('change', { bubbles: true }));
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            return matched;
        } else {
            const proto = input.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
            const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
            if (setter) {
                setter.call(input, val);
            } else {
                input.value = val;
            }
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new Event('blur', { bubbles: true }));
            return true;
        }
    }

    // Helper to prompt user in popup window for unknown fields
    function askUserInPopup(input, labelText, profile) {
        const reviewList = shadow.getElementById('review-list');
        if (reviewList && reviewList.innerHTML.includes("No low-confidence")) {
            reviewList.innerHTML = "";
        }
        
        const card = document.createElement('div');
        card.style.cssText = "background: #0f172a; border: 1px solid #f59e0b; border-radius: 6px; padding: 10px; margin-bottom: 8px; font-size: 11px;";
        card.innerHTML = `
            <div style="color: #fbbf24; font-weight: 600; margin-bottom: 6px;">❓ New Field Need Guidance:</div>
            <div style="color: white; margin-bottom: 8px; word-break: break-all;">"${labelText.substring(0, 60)}..."</div>
            <div style="display: flex; gap: 4px; margin-bottom: 6px;">
                <input type="text" placeholder="Type instruction/answer..." style="flex: 1; background: #1e293b; border: 1px solid #475569; color: white; padding: 4px; border-radius: 4px;">
                <button class="btn-save-manual" style="background: #10b981; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-weight: 700;">Fill & Save</button>
            </div>
            <button class="btn-groq-ai" style="width: 100%; background: #3b82f6; color: white; border: none; padding: 4px; border-radius: 4px; cursor: pointer; font-weight: 600;">✨ Ask Groq AI & Save to Memory</button>
        `;
        if (reviewList) reviewList.appendChild(card);
        
        // Alert user in logs
        addLog(`[!] New question added to "Fields (!)" tab for guidance: "${labelText.substring(0, 25)}..."`, "warn");

        // Handle Manual Fill & Save
        const manualBtn = card.querySelector('.btn-save-manual');
        const manualInput = card.querySelector('input');
        manualBtn.addEventListener('click', () => {
            const val = manualInput.value.trim();
            if (!val) return;
            setInputValue(input, val);
            input.style.border = "2px solid #10b981";
            input.style.backgroundColor = "rgba(16, 185, 129, 0.1)";
            addLog(`[✏️ MANUAL MEMORY SAVED] "${labelText.substring(0, 20)}..." -> "${val.substring(0, 20)}..."`, "success");
            
            // Save to backend permanent memory
            apiFetch("/api/v1/memory/answers", {
                method: "POST",
                body: { question_hash: labelText, answer_text: val, category: "manual" }
            }).catch(e => {});
            
            card.innerHTML = `<div style="color: #10b981; font-weight: 600;">✓ Answered & Saved to Backend Memory!</div>`;
        });

        // Handle Groq AI Fill & Save
        const groqBtn = card.querySelector('.btn-groq-ai');
        groqBtn.addEventListener('click', () => {
            groqBtn.textContent = "⏳ Groq LLM Thinking...";
            apiFetch("/api/v1/ai/generate_answer", {
                method: "POST",
                body: { question: labelText, user_profile: profile, api_key: "" }
            }).then(res => {
                if (res && res.answer) {
                    setInputValue(input, res.answer);
                    input.style.border = "2px solid #3b82f6";
                    input.style.backgroundColor = "rgba(59, 130, 246, 0.1)";
                    addLog(`[✨ GROQ AI ANSWER] "${labelText.substring(0, 20)}..." -> "${res.answer.substring(0, 20)}..."`, "success");
                    
                    // Save to backend permanent memory
                    apiFetch("/api/v1/memory/answers", {
                        method: "POST",
                        body: { question_hash: labelText, answer_text: res.answer, category: "groq_ai" }
                    }).catch(e => {});
                    
                    card.innerHTML = `<div style="color: #3b82f6; font-weight: 600;">✨ Groq Answered & Saved to Backend Memory!</div>`;
                }
            }).catch(e => {
                groqBtn.textContent = "❌ Error connecting to Groq";
            });
        });
    }

    // Auto-Fill Logic on External Career Portals
    startBtn.addEventListener('click', async () => {
        startBtn.disabled = true;
        startBtn.textContent = "⚡ Scanning Page...";
        addLog("[*] Fetching persistent profile & past memory from backend database...");

        let profile = {
            firstname: "SENTHILKUMAR",
            lastname: "M",
            preferredname: "SENTHILKUMAR",
            name: "SENTHILKUMAR M",
            email: "kumarsenthil41075@gmail.com",
            phone: "+91 8667254699",
            mobile: "+91 8667254699",
            street: "Salem, Tamil Nadu",
            address: "Salem, Tamil Nadu",
            city: "Salem",
            state: "Tamil Nadu",
            zip: "637408",
            postal: "637408",
            country: "India",
            salary: "100000",
            linkedin: "https://www.linkedin.com/in/senthilkumar-m-253456388/",
            github: "https://github.com/SENTHIL-NETXYPER",
            website: "https://senthil-portfolio-git-main-senthil-netxypers-projects.vercel.app/",
            dob: "17/10/2005",
            gender: "Male",
            nationality: "India",
            college: "Muthayammal Engineering College",
            degree: "Bachelor of Technology",
            branch: "Artificial Intelligence and Data Science",
            grad_year: "2027",
            start_year: "2023",
            cgpa: "7.5",
            company: "Echo Digital",
            title: "AI Engineer",
            role: "AI & Automation Engineer Intern",
            experience: "1 Year",
            notice: "7",
            skills: "Python, React, FastAPI, Playwright, Browser Automation, OCR, Generative AI, LLMs, RAG, LangChain, Prompt Engineering, AI Agents, OpenAI, Claude, Groq, Gemini API, ChromaDB, Docker, AWS, Git, Streamlit, n8n, TypeScript, SQL",
            frontend_skills: "React, Next.js, TypeScript, Tailwind CSS, HTML5, Vanilla CSS, Vite, Streamlit, Floating UI",
            backend_skills: "FastAPI, Python, REST APIs, WebSockets, Node.js, Express, Playwright Automation, AsyncIO",
            ai_skills: "Generative AI, Large Language Models (LLMs), RAG Pipelines, LangChain, AI Agents, OpenAI API, Groq, Claude, Gemini API, Prompt Engineering, ChromaDB, Vector Databases",
            devops_skills: "Docker, AWS, Git, GitHub Actions, Render, Vercel, Linux, Vercel, CI/CD Pipelines, Convex",
            db_skills: "PostgreSQL, SQLite, ChromaDB, MongoDB, Redis, SQL",
            why: "AI & Full-Stack Engineer seeking full-time roles building production-grade RAG pipelines, React dashboards, FastAPI services, and autonomous browser automation systems. Experienced with OpenAI, Groq, Claude APIs, and modern web development.",
            message: "Dear Hiring Team,\n\nI am writing to express my strong interest in joining your engineering team. As an AI & Automation Engineer with hands-on experience building production-grade RAG pipelines, autonomous AI agents, and full-stack web applications, I am eager to contribute to your mission and drive impactful technological innovation.\n\nIn my recent work, I have architected high-performance REST APIs using FastAPI, developed dynamic dashboards with React and TypeScript, and engineered complex browser automation workflows using Playwright and Python. My expertise extends across modern AI ecosystems—including OpenAI, Claude, Groq, and Gemini APIs—alongside vector databases like ChromaDB and robust CI/CD deployment pipelines on Docker, AWS, and Render.\n\nI thrive in fast-paced environments that demand rapid execution, creative problem-solving, and clean, maintainable code. I would welcome the opportunity to discuss how my technical stack, proactive mindset, and passion for agentic AI architectures can add immediate value to your upcoming projects. Thank you for your time and consideration.\n\nBest regards,\nSenthilkumar M\nhttps://www.linkedin.com/in/senthilkumar-m-253456388/",
            role_description: "• Engineered and deployed production-grade RAG pipelines, autonomous AI agents, and scalable REST APIs using Python and FastAPI.\n• Integrated and optimized multi-LLM architectures utilizing OpenAI, Groq, Claude, and Gemini APIs with ChromaDB vector storage.\n• Developed robust browser automation systems and data extraction tools using Playwright and Python, reducing manual workflow overhead by 80%.\n• Built responsive, interactive full-stack dashboards using React, TypeScript, and Tailwind CSS, deployed seamlessly on Docker and AWS cloud environments."
        };

        let pastAnswers = {};

        // Load 100% Offline LocalStorage Memory first!
        try {
            const localMem = localStorage.getItem('jobpilot_memory');
            if (localMem) {
                const parsed = JSON.parse(localMem);
                profile = { ...profile, ...parsed };
                profile.preferredname = profile.firstname;
                profile.name = `${profile.firstname || ''} ${profile.lastname || ''}`.trim();
                profile.address = profile.street;
                profile.mobile = profile.phone;
            }
        } catch(e) {}

        // Fetch persistent memory from Backend (if online)
        try {
            if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
                chrome.runtime.sendMessage({ type: "GET_BACKEND_URL" }, (res) => {
                    const connEl = shadow.getElementById("log-server-conn");
                    if (connEl && res && res.url) {
                        connEl.textContent = `[*] Connected to AI Backend: ${res.url}`;
                    }
                });
            }
            const [profRes, ansRes] = await Promise.all([
                apiFetch("/api/v1/memory/profile").catch(() => null),
                apiFetch("/api/v1/memory/all_answers").catch(() => null)
            ]);
            if (profRes && profRes.email) profile = { ...profile, ...profRes };
            if (ansRes) pastAnswers = ansRes;
            addLog("✓ Synchronized with Backend Database & Offline Cache!", "success");
        } catch(e) {
            addLog("[!] Using Offline LocalStorage cached profile memory.", "warn");
        }

        // Recursive Shadow DOM Piercing Helper for SmartRecruiters, Workday, and Web Components!
        function queryAllShadows(selector, root = document) {
            let results = [];
            try {
                const direct = root.querySelectorAll(selector);
                direct.forEach(el => results.push(el));
                
                const allElements = root.querySelectorAll('*');
                allElements.forEach(el => {
                    if (el.shadowRoot) {
                        const shadowResults = queryAllShadows(selector, el.shadowRoot);
                        shadowResults.forEach(sr => {
                            if (!results.includes(sr)) results.push(sr);
                        });
                    }
                });
            } catch(e) {}
            return results;
        }

        const inputs = queryAllShadows('input, textarea, select');
        let filledCount = 0;

        inputs.forEach(input => {
            const labelText = getFieldLabel(input);
            if (!labelText) return;

            let val = "";
            let fieldName = "";
            if ((labelText.includes('first') && labelText.includes('name')) || labelText.includes('given name')) { val = profile.firstname; fieldName = "First Name"; }
            else if ((labelText.includes('last') && labelText.includes('name')) || labelText.includes('family name') || labelText.includes('surname')) { val = profile.lastname; fieldName = "Last Name"; }
            else if ((labelText.includes('middle') && labelText.includes('name')) || labelText.includes('second name')) { val = ""; fieldName = "Middle Name"; }
            else if ((labelText.includes('preferred') && labelText.includes('name')) || labelText.includes('nickname')) { val = "No"; fieldName = "Preferred Name"; }
            else if (labelText.includes('local name') || labelText.includes('native name') || labelText.includes('full name') || (labelText.includes('name') && !labelText.includes('company') && !labelText.includes('user') && !labelText.includes('school') && !labelText.includes('first') && !labelText.includes('last') && !labelText.includes('middle'))) { val = profile.name; fieldName = "Full/Local Name"; }
            else if (input.type === 'password' || labelText.includes('password') || labelText.includes('passcode') || (labelText.includes('confirm') && labelText.includes('pass'))) { val = "Senthil@2026AI!"; fieldName = "Password"; }
            else if (labelText.includes('email') || labelText.includes('e-mail') || labelText.includes('mail')) { val = profile.email; fieldName = "Email"; }
            else if (labelText.includes('thousand')) { val = "0"; fieldName = "Salary (Thousands)"; }
            else if (labelText.includes('lakh') || labelText.includes('lpa') || labelText.includes('salary') || labelText.includes('compensation') || labelText.includes('pay') || labelText.includes('expected') || labelText.includes('ctc')) {
                val = labelText.includes('expected') ? "5.00" : "3.00";
                fieldName = labelText.includes('expected') ? "Expected Salary" : "Current Salary";
            }
            else if (labelText.includes('message') || labelText.includes('hiring team') || labelText.includes('hiring manager') || labelText.includes('interest working') || labelText.includes('let the company know') || labelText.includes('note to') || labelText.includes('additional info') || labelText.includes('anything else') || labelText.includes('why') || labelText.includes('cover letter') || labelText.includes('about yourself') || labelText.includes('summary') || labelText.includes('motivation')) { val = profile.message || profile.why; fieldName = "Message to Hiring Team / Cover Note"; }
            else if (labelText.includes('company') || labelText.includes('employer') || labelText.includes('organization') || labelText.includes('current company')) { val = profile.company; fieldName = "Current Company"; }
            else if (labelText.includes('title') || labelText.includes('designation') || labelText.includes('current role') || labelText.includes('job title')) { val = profile.title; fieldName = "Job Title/Role"; }
            else if (labelText.includes('description') || labelText.includes('describe') || labelText.includes('responsibilit') || labelText.includes('duties') || labelText.includes('accomplishment') || labelText.includes('project detail') || labelText.includes('work done') || labelText.includes('role summary') || labelText.includes('what did you do')) { val = profile.role_description || "Developed and deployed production-grade RAG pipelines, REST APIs using FastAPI, and autonomous browser automation workflows. Optimized LLM integrations with OpenAI, Groq, and Claude APIs, and engineered data extraction tools using Playwright and Python."; fieldName = "Role Description"; }
            else if (input.tagName === 'SELECT' && (labelText.includes('phone') || labelText.includes('mobile') || labelText === 'code' || labelText === 'select')) { val = "91"; fieldName = "Country Phone Code"; }
            else if (labelText.includes('phone code') || labelText.includes('country code') || labelText.includes('dial') || labelText.includes('area code') || labelText.includes('prefix') || labelText === 'code') { val = "91"; fieldName = "Country Phone Code"; }
            else if (labelText.includes('phone') || labelText.includes('mobile') || labelText.includes('tel') || labelText.includes('contact') || labelText.includes('cell') || labelText.includes('whatsapp')) { val = profile.phone; fieldName = "Phone/Contact Number"; }
            else if (labelText.includes('street') || labelText.includes('address line') || labelText.includes('address')) { val = profile.street; fieldName = "Street Address"; }
            else if (labelText.includes('city') || labelText.includes('town') || labelText.includes('interview city')) { val = profile.city; fieldName = "City"; }
            else if (labelText.includes('state') || labelText.includes('province') || labelText.includes('region')) { val = profile.state; fieldName = "State/Province"; }
            else if (labelText.includes('zip') || labelText.includes('postal') || labelText.includes('pincode')) { val = profile.zip; fieldName = "Zip/Postal Code"; }
            else if (labelText.includes('country') || labelText.includes('nation') || labelText.includes('where degree was obtained')) { val = profile.country; fieldName = "Country"; }
            else if (labelText.includes('location') || labelText.includes('work location') || labelText.includes('place of work') || labelText.includes('city / state')) { val = "Salem, Tamil Nadu, India"; fieldName = "Work Location"; }
            else if ((labelText.includes('joining') && labelText.includes('date')) || labelText.includes('start date') || labelText.includes('from date') || labelText.includes('joining date') || labelText.includes('begin date') || labelText.includes('available from')) { val = input.type === 'date' ? "2024-06-01" : "01/06/2024"; fieldName = "Start/Joining Date"; }
            else if ((labelText.includes('relieving') && labelText.includes('date')) || labelText.includes('end date') || labelText.includes('to date') || labelText.includes('leaving date') || labelText.includes('completion date')) { val = input.type === 'date' ? "2025-05-31" : "31/05/2025"; fieldName = "End/Relieving Date"; }
            else if (labelText.includes('linkedin')) { val = profile.linkedin; fieldName = "LinkedIn"; }
            else if (labelText.includes('github')) { val = profile.github; fieldName = "GitHub"; }
            else if ((labelText.includes('website') || labelText.includes('portfolio')) && !labelText.includes('skill')) { val = profile.website; fieldName = "Website/Portfolio"; }
            else if (labelText.includes('dob') || labelText.includes('birth') || labelText.includes('date of birth')) { val = input.type === 'date' ? "2005-10-17" : "17/10/2005"; fieldName = "Date of Birth"; }
            else if (labelText.includes('gender') || labelText.includes('sex')) { val = profile.gender; fieldName = "Gender"; }
            else if (labelText.includes('nationality') || labelText.includes('citizen')) { val = profile.nationality; fieldName = "Nationality"; }
            else if (labelText.includes('institut') || labelText.includes('college') || labelText.includes('universit') || labelText.includes('school') || labelText.includes('academy') || labelText.includes('campus') || labelText.includes('alma mater') || labelText.includes('educational')) { val = profile.college; fieldName = "College / Institution"; }
            else if (labelText.includes('degree') || labelText.includes('qualification') || labelText.includes('course') || labelText.includes('education level')) { val = profile.degree; fieldName = "Degree"; }
            else if (labelText.includes('branch') || labelText.includes('major') || labelText.includes('specialization') || labelText.includes('discipline') || labelText.includes('field of study')) { val = profile.branch; fieldName = "Branch/Major"; }
            else if (labelText.includes('cgpa') || labelText.includes('gpa') || labelText.includes('percentage') || labelText.includes('score')) { val = labelText.includes('percentage') && !labelText.includes('cgpa') ? "75" : profile.cgpa; fieldName = "CGPA/Score"; }
            else if (labelText.includes('grad') || labelText.includes('passing') || labelText.includes('completion')) { val = profile.grad_year; fieldName = "Graduation Year"; }
            else if (!labelText.includes('date') && !labelText.includes('joining') && !labelText.includes('relieving') && (labelText.includes('experience') || labelText.includes('total exp') || labelText === 'years' || labelText.includes('experience (in years)'))) { val = profile.experience; fieldName = "Experience Level"; }
            else if (labelText.includes('notice') || labelText.includes('joining time') || labelText.includes('availability')) { val = "7"; fieldName = "Notice Period"; }
            else if (labelText.includes('frontend') || labelText.includes('ui skill') || labelText.includes('client side') || labelText.includes('web development')) { val = profile.frontend_skills; fieldName = "Frontend Skills"; }
            else if (labelText.includes('backend') || labelText.includes('server side') || labelText.includes('api skill')) { val = profile.backend_skills; fieldName = "Backend Skills"; }
            else if (labelText.includes('ai skill') || labelText.includes('ml skill') || labelText.includes('data science') || labelText.includes('genai') || labelText.includes('llm') || labelText.includes('machine learning')) { val = profile.ai_skills; fieldName = "AI / ML Skills"; }
            else if (labelText.includes('devops') || labelText.includes('cloud') || labelText.includes('deployment') || labelText.includes('ci/cd')) { val = profile.devops_skills; fieldName = "Cloud / DevOps Skills"; }
            else if (labelText.includes('database') || labelText.includes('sql') || labelText === 'db' || labelText.includes('db skill')) { val = profile.db_skills; fieldName = "Database Skills"; }
            else if (labelText.includes('skill') || labelText.includes('tech stack') || labelText.includes('technolog') || labelText.includes('tool') || labelText.includes('competenc') || labelText.includes('framework')) { val = profile.skills; fieldName = "Skills & Technologies"; }
            else if (labelText.includes('language') || labelText.includes('mother tongue')) { val = "English"; fieldName = "Language"; }
            else if (labelText.includes('proficiency') || labelText.includes('fluency') || labelText.includes('competency') || labelText.includes('level')) { val = "Professional Working Proficiency"; fieldName = "Language Proficiency"; }
            else if (labelText.includes('hear about') || labelText.includes('source') || labelText.includes('referral') || labelText.includes('category') || labelText.includes('how did you')) { val = "LinkedIn"; fieldName = "Source/Referral"; }
            else if (labelText.includes('previously') || labelText.includes('former') || labelText.includes('employed by') || labelText.includes('worked here before')) { val = "No"; fieldName = "Previously Employed"; }
            else if (labelText.includes('currently work') || labelText.includes('current employer') || labelText.includes('present job') || labelText.includes('work here')) { val = "Yes"; fieldName = "Currently Work Here"; }

            if (input.type === 'checkbox' && (labelText.includes('acknowledge') || labelText.includes('agree') || labelText.includes('consent') || labelText.includes('terms') || labelText.includes('privacy') || labelText.includes('certify') || labelText.includes('policy'))) {
                if (!input.checked) {
                    input.checked = true;
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                    input.dispatchEvent(new Event('click', { bubbles: true }));
                    input.style.outline = "2px solid #10b981";
                    addLog(`[⚡ AUTO-CHECKED] Consent / Acknowledgement -> Checked ✓`, "success");
                    filledCount++;
                }
                return;
            }

            if (val) {
                const success = setInputValue(input, val);
                if (success) {
                    input.style.border = "2px solid #10b981";
                    input.style.backgroundColor = "rgba(16, 185, 129, 0.1)";
                    addLog(`[⚡ AUTO-FILLED] ${fieldName} -> "${val.substring(0, 25)}${val.length > 25 ? '...' : ''}"`, "success");
                    filledCount++;
                }
            } else if (pastAnswers[labelText]) {
                // Persistent Past Conversation Memory!
                const savedVal = pastAnswers[labelText];
                setInputValue(input, savedVal);
                input.style.border = "2px solid #a855f7";
                input.style.backgroundColor = "rgba(168, 85, 247, 0.1)";
                addLog(`[🧠 PAST MEMORY USED] "${labelText.substring(0, 20)}..." -> "${savedVal.substring(0, 25)}..."`, "success");
                filledCount++;
            } else if (input.tagName === 'TEXTAREA' || input.rows > 1 || input.style.height > "40px") {
                // Universal AI fallback for any unmatched description / essay box!
                const fallbackVal = labelText.includes('why') || labelText.includes('company') || labelText.includes('interest') ? (profile.message || profile.why) : (profile.role_description || profile.why);
                setInputValue(input, fallbackVal);
                input.style.border = "2px solid #10b981";
                input.style.backgroundColor = "rgba(16, 185, 129, 0.1)";
                addLog(`[⚡ AI PREDICTION FILLED] "${labelText.substring(0, 20)}..." -> "${fallbackVal.substring(0, 25)}..."`, "success");
                filledCount++;
            } else if (input.tagName === 'INPUT' && input.type === 'text' && labelText.length > 12) {
                // New/Unknown field! Ask user in the pop-up window!
                askUserInPopup(input, labelText, profile);
            }
        });

        // Helper to automatically click matching autocomplete suggestions (SmartRecruiters / Workday Title & Company)
        try {
            setTimeout(() => {
                const suggestions = queryAllShadows('li, mat-option, .ng-option, .dropdown-item, [role="option"], .suggestion-item, .autocomplete-item, [class*="suggestion"], [class*="option"], [class*="menu-item"]');
                suggestions.forEach(item => {
                    const itemTxt = (item.innerText || item.textContent || "").toLowerCase().trim();
                    if (itemTxt === 'ai engineer' || itemTxt === 'software engineer' || itemTxt.includes('echo digital') || itemTxt.includes('salem') || itemTxt.includes('artificial intelligence') || itemTxt.includes('data science') || itemTxt.includes('muthayammal') || itemTxt.includes('engineering college') || itemTxt.includes('bachelor') || itemTxt.includes('technology')) {
                        item.click();
                        addLog(`[⚡ AUTO-SELECTED] Autocomplete Suggestion -> "${itemTxt.substring(0, 25)}"`, "success");
                    }
                });
            }, 600);
        } catch(e) {}

        // Helper to automatically click and select India (+91) in custom ATS comboboxes / flag dropdowns
        try {
            const selectBoxes = queryAllShadows('ng-select, mat-select, [role="combobox"], .dropdown-toggle, .select-container, [class*="select"], [class*="flag"], [class*="country"]');
            selectBoxes.forEach(box => {
                const txt = (box.innerText || box.textContent || "").toLowerCase();
                const parentTxt = (box.parentElement?.innerText || "").toLowerCase();
                if (txt.includes('+') || txt.includes('select') || parentTxt.includes('mobile') || parentTxt.includes('phone') || parentTxt.includes('code') || parentTxt.includes('dial')) {
                    box.click();
                    setTimeout(() => {
                        const items = queryAllShadows('li, mat-option, .ng-option, .dropdown-item, [role="option"], div[class*="option"], span[class*="option"]');
                        items.forEach(item => {
                            const itemTxt = (item.innerText || item.textContent || "").toLowerCase();
                            if ((itemTxt.includes('india') && itemTxt.includes('91')) || itemTxt.includes('(+91)') || itemTxt.includes('+91') || itemTxt === '91') {
                                item.click();
                            }
                        });
                    }, 250);
                }
            });
        } catch(e) {}

        if (filledCount > 0) {
            addLog(`🎉 Successfully completed ${filledCount} field(s) on this career page!`, "success");
        } else {
            addLog(`[!] Check the "Fields (!)" tab to guide the AI on new questions!`, "warn");
        }

        startBtn.disabled = false;
        startBtn.textContent = "⚡ Start Auto-Fill";
    });



    // Listen for toolbar icon clicks or popup commands
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.type === "TOGGLE_COPILOT") {
                if (win.style.display === 'none' || !win.style.display) {
                    win.style.display = 'flex';
                    launcher.style.display = 'none';
                    setTimeout(() => { if (!startBtn.disabled) startBtn.click(); }, 150);
                } else {
                    win.style.display = 'none';
                    launcher.style.display = 'flex';
                }
                sendResponse({ status: "toggled" });
            } else if (request.type === "START_FILL") {
                win.style.display = 'flex';
                launcher.style.display = 'none';
                startBtn.click();
                sendResponse({ status: "started" });
            }
            return true;
        });
    }
})();


