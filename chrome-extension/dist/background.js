"use strict";
let socket = null;
function connect() {
    socket = new WebSocket('ws://localhost:8081');
    socket.onopen = () => {
        console.log("Linked to Bridge Server");
        chrome.alarms.create('keepAlive', { periodInMinutes: 0.5 });
    };
    socket.onmessage = async (event) => {
        const data = JSON.parse(event.data);
        const { id, prompt } = data;
        const tabs = await chrome.tabs.query({ url: "https://chatgpt.com/*" });
        const tab = tabs[0];
        if (!tab || !tab.id) {
            socket?.send(JSON.stringify({ id, text: "Error: Open chatgpt.com" }));
            return;
        }
        chrome.tabs.sendMessage(tab.id, { type: "SEND_PROMPT", prompt }, (response) => {
            if (chrome.runtime.lastError) {
                socket?.send(JSON.stringify({ id, text: "Error: Refresh ChatGPT tab" }));
            }
            else {
                socket?.send(JSON.stringify({ id, text: response.text }));
            }
        });
    };
    socket.onclose = () => {
        console.log("Connection lost. Reconnecting...");
        setTimeout(connect, 3000);
    };
}
chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'keepAlive') {
        console.log('Heartbeat: Worker Active');
    }
});
connect();
