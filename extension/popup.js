// popup.js - Controls for JobPilot AI extension popup

document.addEventListener('DOMContentLoaded', () => {
    const btnStartFill = document.getElementById('btn-start-fill');
    const btnToggleWin = document.getElementById('btn-toggle-win');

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
