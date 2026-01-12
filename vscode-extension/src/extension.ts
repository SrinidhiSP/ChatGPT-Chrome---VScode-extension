import * as vscode from 'vscode';
import * as http from 'http';

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand('bridge.ask', async () => {
        const prompt = await vscode.window.showInputBox({ 
            placeHolder: "Enter your question for ChatGPT...",
            prompt: "The request will be bridged through your logged-in browser session."
        });
        
        if (!prompt) return;

        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Bridging request to ChatGPT Web Client...",
            cancellable: false
        }, async () => {
            return new Promise((resolve) => {
                const options: http.RequestOptions = {
                    hostname: 'localhost',
                    port: 3000,
                    path: '/v1/chat/completions',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                };

                const req = http.request(options, (res: http.IncomingMessage) => {
                    let body = '';
                    res.on('data', (chunk: any) => {
                        body += chunk;
                    });
                    res.on('end', () => {
                        try {
                            const data = JSON.parse(body);
                            const answer = data.choices[0].message.content;
                            vscode.window.showInformationMessage(answer, { modal: true });
                        } catch (e) {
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

export function deactivate() {}