# ChatGPT Web-to-API Bridge

A stateless, OpenAI v1-compliant API bridge that reverse-engineers the ChatGPT web client to bypass 403 protections by leveraging existing browser sessions.

## Architecture
This project uses a **Sidecar Architecture** consisting of three components:
1. **Bridge Server (Node.js)**: An Express server that provides an OpenAI-compatible `/v1/chat/completions` endpoint.
2. **Chrome Extension**: A background service worker that maintains a WebSocket link to the server and a content script that interacts with the ChatGPT UI.
3. **VS Code Extension**: A client tool that consumes the Bridge API for real-time AI assistance.

## Setup & Usage
1. **Bridge Server**: `cd bridge-server && npm install && npx tsc && node dist/server.js`
2. **Extension**: Load the `chrome-extension` folder as an "Unpacked Extension" in Chrome. Ensure a `chatgpt.com` tab is open and refreshed.
3. **VS Code**: Run the extension via `F5` and use the command `Ask ChatGPT via Bridge`.
