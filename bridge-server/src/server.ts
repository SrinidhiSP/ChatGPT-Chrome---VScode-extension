import express, { Request, Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { v4 as uuidv4 } from 'uuid';

const app = express();
app.use(express.json());

const wss = new WebSocketServer({ port: 8081 });
let extensionSocket: WebSocket | null = null;
const pendingRequests = new Map<string, (data: string) => void>();

const estimateTokens = (text: string) => Math.ceil(text.length / 4);

wss.on('connection', (ws: WebSocket) => {
    console.log('Chrome Extension Linked');
    extensionSocket = ws;
    
    ws.on('message', (data: string) => {
        const parsed = JSON.parse(data.toString());
        if (parsed.id && pendingRequests.has(parsed.id)) {
            pendingRequests.get(parsed.id)!(parsed.text);
            pendingRequests.delete(parsed.id); 
        }
    });

    ws.on('close', () => { extensionSocket = null; });
});

app.post('/v1/chat/completions', async (req: Request, res: Response) => {
    if (!extensionSocket) return res.status(503).json({ error: "Extension Offline" });

    const requestId = uuidv4();
    const messages = req.body.messages || [];
    const prompt = messages[messages.length - 1]?.content || "";

    extensionSocket.send(JSON.stringify({ id: requestId, prompt }));

    const responseText = await new Promise<string>((resolve) => {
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