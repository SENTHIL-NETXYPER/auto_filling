// background.js - Service Worker for JobPilot-AI extension
console.log("JobPilot-AI background service worker initialized.");

chrome.runtime.onInstalled.addListener(() => {
  console.log("JobPilot-AI extension installed.");
});

// Handle toolbar icon clicks
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    console.log("Toolbar icon clicked for tab:", tab.id);
    chrome.tabs.sendMessage(tab.id, { type: "TOGGLE_COPILOT" }).catch((err) => {
      console.log("Content script not reachable or not loaded yet. Injecting now...");
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });
    });
  }
});

// Handle messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "PING") {
    sendResponse({ status: "OK", message: "PONG from background" });
    return true;
  }
  if (request.type === "GET_BACKEND_URL") {
    chrome.storage.local.get(['backendUrl'], (res) => {
      sendResponse({ url: res.backendUrl || "https://auto-filling.onrender.com" });
    });
    return true;
  }
  if (request.type === "FETCH_BACKEND") {
    chrome.storage.local.get(['backendUrl'], (res) => {
      const baseUrl = res.backendUrl || "https://auto-filling.onrender.com";
      const url = request.endpoint.startsWith("http") ? request.endpoint : `${baseUrl.replace(/\/$/, '')}${request.endpoint}`;
      const opts = {
        method: request.method || "GET",
        headers: { "Content-Type": "application/json" }
      };
      if (request.body) {
        opts.body = typeof request.body === "string" ? request.body : JSON.stringify(request.body);
      }
      fetch(url, opts)
        .then(r => r.json())
        .then(data => sendResponse({ success: true, data, baseUrl }))
        .catch(err => sendResponse({ success: false, error: err.toString(), baseUrl }));
    });
    return true;
  }
  return true;
});
