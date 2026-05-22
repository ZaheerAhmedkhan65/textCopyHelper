chrome.runtime.onMessage.addListener((request, sender) => {
    if (request.action === "showSuccess") {
        chrome.action.setBadgeText({text: "✓", tabId: sender.tab.id});
        setTimeout(() => {
            chrome.action.setBadgeText({text: "", tabId: sender.tab.id});
        }, 2000);
    }
    return true;
});