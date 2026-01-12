"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const http = __importStar(require("http"));
function activate(context) {
    let disposable = vscode.commands.registerCommand('bridge.ask', async () => {
        const prompt = await vscode.window.showInputBox({
            placeHolder: "Enter your question for ChatGPT...",
            prompt: "The request will be bridged through your logged-in browser session."
        });
        if (!prompt)
            return;
        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Bridging request to ChatGPT Web Client...",
            cancellable: false
        }, async () => {
            return new Promise((resolve) => {
                const options = {
                    hostname: 'localhost',
                    port: 3000,
                    path: '/v1/chat/completions',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                };
                const req = http.request(options, (res) => {
                    let body = '';
                    res.on('data', (chunk) => {
                        body += chunk;
                    });
                    res.on('end', () => {
                        try {
                            const data = JSON.parse(body);
                            const answer = data.choices[0].message.content;
                            vscode.window.showInformationMessage(answer, { modal: true });
                        }
                        catch (e) {
                            vscode.window.showErrorMessage("Failed to parse bridge response.");
                        }
                        resolve(true);
                    });
                });
                req.on('error', (e) => {
                    vscode.window.showErrorMessage(`Bridge Server Error: ${e.message}`);
                    resolve(false);
                });
                req.write(JSON.stringify({
                    messages: [{ role: 'user', content: prompt }]
                }));
                req.end();
            });
        });
    });
    context.subscriptions.push(disposable);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map