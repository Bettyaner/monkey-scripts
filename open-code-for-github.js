// ==UserScript==
// @name         GitHub Extra Open Button
// @namespace    http://tampermonkey.net/
// @version      0.5
// @description  Open Code
// @author       You
// @match        https://github.com/*/*
// @grant        none
// ==/UserScript==

(function () {
    "use strict";

    function isRepoPage() {
        return /^https:\/\/github\.com\/[^/]+\/[^/]+(\/)?$/.test(location.href);
    }

    function findCodeButton() {
        const candidates = document.querySelectorAll('button[data-variant="primary"]');
        for (const btn of candidates) {
            if (btn.textContent.trim().startsWith("Code")) {
                btn.removeAttribute("data-variant");
                return btn;
            }
        }
        const addFileBtn = document.querySelector("button[aria-label='Add file']");
        if (addFileBtn) {
            addFileBtn.parentNode.style.display = "flex";
            addFileBtn.parentNode.style.gap = "10px";
        }
        return addFileBtn ?? null;
    }

    function addButton() {
        // if (!isRepoPage()) return;

        const codeButton = findCodeButton();
        if (!codeButton) return;

        if (document.querySelector("#extra-open-btn")) return;

        const cloneBtn = codeButton.cloneNode(true);
        cloneBtn.setAttribute("data-variant", "primary");
        cloneBtn.id = "extra-open-btn";
        const label = cloneBtn.querySelector('[data-component="text"]');
        if (label) label.textContent = "Open";

        const menu = document.createElement("div");
        menu.style.position = "absolute";
        menu.style.background = "white";
        menu.style.border = "1px solid #ddd";
        menu.style.boxShadow = "0 2px 8px rgba(0,0,0,0.15)";
        menu.style.padding = "5px 0";
        menu.style.borderRadius = "6px";
        menu.style.zIndex = 1000;
        menu.style.display = "none";

        function addMenuItem(text, url) {
            const item = document.createElement("div");
            item.innerText = text;
            item.style.padding = "6px 16px";
            item.style.cursor = "pointer";
            item.onmouseenter = () => (item.style.background = "#f6f8fa");
            item.onmouseleave = () => (item.style.background = "transparent");
            item.onclick = () => {
                window.open(url, "_blank");
                menu.style.display = "none";
            };
            menu.appendChild(item);
        }

        const repoPath = location.pathname;
        addMenuItem("Open in Github1s", `https://github1s.com${repoPath}`);
        addMenuItem("Open in Stackblitz", `https://github.stackblitz.com${repoPath}`);
        addMenuItem("Open in Gitpod", `https://gitpod.io/#${location.href}`);

        document.body.appendChild(menu);

        cloneBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const rect = cloneBtn.getBoundingClientRect();
            menu.style.right = (document.documentElement.clientWidth - rect.right) + "px";
            menu.style.top = rect.bottom + 5 + "px";
            menu.style.display = menu.style.display === "none" ? "block" : "none";
        });
        document.addEventListener("click", (e) => {
            if (!cloneBtn.contains(e.target) && !menu.contains(e.target)) {
                menu.style.display = "none";
            }
        });

        codeButton.parentNode.insertBefore(cloneBtn, codeButton.nextSibling);
    }

    function initObserver() {
        const observer = new MutationObserver(() => addButton());
        observer.observe(document.body, { childList: true, subtree: true });
    }

    addButton();
    initObserver();
})();
