"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ws_1 = require("ws");
const uuid_1 = require("uuid");
const app = (0, express_1.default)();
app.use(express_1.default.json());
const wss = new ws_1.WebSocketServer({ port: 8081 });
let extensionSocket = null;
const pendingRequests = new Map();
const estimateTokens = (text) => Math.ceil(text.length / 4);
wss.on('connection', (ws) => {
    console.log('Chrome Extension Linked');
    extensionSocket = ws;
    ws.on('message', (data) => {
        const parsed = JSON.parse(data.toString());
        if (parsed.id && pendingRequests.has(parsed.id)) {
            pendingRequests.get(parsed.id)(parsed.text);
            pendingRequests.delete(parsed.id);
        }
    });
    ws.on('close', () => { extensionSocket = null; });
});
app.post('/v1/chat/completions', async (req, res) => {
    if (!extensionSocket)
        return res.status(503).json({ error: "Extension Offline" });
    const requestId = (0, uuid_1.v4)();
    const messages = req.body.messages || [];
    const prompt = messages[messages.length - 1]?.content || "";
    extensionSocket.send(JSON.stringify({ id: requestId, prompt }));
    const responseText = await new Promise((resolve) => {
        const timeout = setTimeout(() => resolve("Bridge Error: Timeout"), 60000);
        pendingRequests.set(requestId, (data) => {
            clearTimeout(timeout);
            resolve(data);
        });
    });
    const pTokens = estimateTokens(prompt);
    const cTokens = estimateTokens(responseText);
    res.json({
        id: `chatcmpl-${requestId}`,
        object: "chat.completion",
        created: Math.floor(Date.now() / 1000),
        model: "gpt-4",
        choices: [{
                index: 0,
                message: { role: "assistant", content: responseText },
                finish_reason: "stop"
            }],
        usage: {
            prompt_tokens: pTokens,
            completion_tokens: cTokens,
            total_tokens: pTokens + cTokens
        }
    });
});
app.listen(3000, () => console.log('Final V1 API: http://localhost:3000'));
