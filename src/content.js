document.addEventListener('mouseup', async (event) => {
    const selectedText = window.getSelection().toString().trim();
    if (selectedText.length > 0) {
        try {
            // modern clipboard API
            await navigator.clipboard.writeText(selectedText);
            chrome.runtime.sendMessage({action: "showSuccess"});
        } catch (err) {
            // Fallback to old method
            const textarea = document.createElement('textarea');
            textarea.value = selectedText;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            chrome.runtime.sendMessage({action: "showSuccess"});
        }
    }
});