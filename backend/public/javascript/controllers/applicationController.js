//javascript/controllers/applicationController.js
export class ApplicationController {
    constructor(element) {
        this.element = element;
        this.targets = {};
        this.values = {};
    }

    getPageName() {
        const parts = window.location.pathname.split("/").filter(Boolean);

        if (parts.includes("edit")) return "edit";
        if (parts.includes("create") || parts.includes("new")) return "new";
        if (parts.length >= 2) return "show";

        return "index";
    }
}