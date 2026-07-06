// popup.js - Controls for JobPilot AI extension popup with dynamic cloud server switching

document.addEventListener('DOMContentLoaded', () => {
    const btnStartFill = document.getElementById('btn-start-fill');
    const btnToggleWin = document.getElementById('btn-toggle-win');
    const serverUrlInput = document.getElementById('server-url-input');
    const btnSaveUrl = document.getElementById('btn-save-url');
    const saveStatus = document.getElementById('save-status');
    const linkDashboard = document.getElementById('link-dashboard');

    // Load saved server URL
    chrome.storage.local.get(['backendUrl'], (res) => {
        const currentUrl = res.backendUrl || "https://auto-filling.onrender.com";
        serverUrlInput.value = currentUrl;
        linkDashboard.href = currentUrl.endsWith('/') ? currentUrl : currentUrl + '/';
        linkDashboard.textContent = `📊 Open Dashboard (${currentUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}) ↗`;
    });

    // Save server URL on button click
    btnSaveUrl.addEventListener('click', () => {
        let url = serverUrlInput.value.trim();
        if (!url) url = "https://auto-filling.onrender.com";
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            url = "https://" + url;
        }
        url = url.replace(/\/$/, '');
        serverUrlInput.value = url;

        chrome.storage.local.set({ backendUrl: url }, () => {
            linkDashboard.href = url + '/';
            linkDashboard.textContent = `📊 Open Dashboard (${url.replace(/^https?:\/\//, '').replace(/\/$/, '')}) ↗`;
            saveStatus.style.display = 'inline';
            setTimeout(() => {
                saveStatus.style.display = 'none';
            }, 2000);
        });
    });

    // Helper to send message to active tab
    function sendToActiveTab(message, callback) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs && tabs[0] && tabs[0].id) {
                chrome.tabs.sendMessage(tabs[0].id, message, (response) => {
                    if (chrome.runtime.lastError) {
                        console.log("Injecting content script first...");
                        chrome.scripting.executeScript({
                            target: { tabId: tabs[0].id },
                            files: ["content.js"]
                        }, () => {
                            setTimeout(() => {
                                chrome.tabs.sendMessage(tabs[0].id, message, callback);
                            }, 100);
                        });
                    } else if (callback) {
                        callback(response);
                    }
                });
            }
        });
    }

    btnStartFill.addEventListener('click', () => {
        btnStartFill.textContent = "⚡ Filling Blanks Now...";
        btnStartFill.style.background = "#059669";
        sendToActiveTab({ type: "START_FILL" }, () => {
            setTimeout(() => {
                window.close();
            }, 500);
        });
    });

    btnToggleWin.addEventListener('click', () => {
        sendToActiveTab({ type: "TOGGLE_COPILOT" }, () => {
            window.close();
        });
    });
});
