chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
    if (request.type === "SEND_PROMPT") {

        
        const textarea = document.querySelector('#prompt-textarea') as HTMLDivElement;
        if (!textarea) {
            sendResponse({ text: "Error: Input not found. Are you logged in?" });
            return;
        }

        textarea.focus();
        textarea.innerText = request.prompt;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));

        setTimeout(() => {
            const sendBtn = document.querySelector('button[data-testid="send-button"]') as HTMLButtonElement;
            sendBtn?.click();
        }, 500);

        const checkInterval = setInterval(() => {
            const isBusy = !!document.querySelector('button[data-testid="stop-button"]');
            if (!isBusy) {
                clearInterval(checkInterval);
                const results = document.querySelectorAll('.markdown');
                const lastResult = results[results.length - 1];
                sendResponse({ text: lastResult ? lastResult.textContent || "" : "No response content." });
            }
        }, 1000);
        return true;
    }
});