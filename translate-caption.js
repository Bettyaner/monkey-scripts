// ==UserScript==
// @name         Translate-Caption
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Display live translated subtitles in a sidebar layout
// @match        *://hyatt.yapmo.com/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const CAPTION_SELECTOR = '.jw-text-track-cue';
    const SIDE_CAPTION_CONTAINER_ID = "side-cation-container";
    const BOTTOM_CAPTION_CONTAINER_ID = "bottom-cation-container";
    const MAIN_CONTAINER_ID = "main-content";
    let lastText = '';

    const UpdateLayout = () => {

        Object.assign(document.body.style, {
            display: 'flex',
            flexDirection: 'row',
            margin: '0',
            padding: '0',
            overflow: 'hidden',
            backgroundColor: "#000"
        });

        const main = document.createElement('div');
        main.id = MAIN_CONTAINER_ID;
        while (document.body.firstChild && document.body.firstChild !== main) {
            main.appendChild(document.body.firstChild);
        }
        Object.assign(main.style, {
            flex: '1',
            overflowY: 'auto',
            height: '100vh',
            padding: '20px',
            boxSizing: 'border-box',
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
        });
        document.body.appendChild(main);
    }

    const useSideCaption = () => {
        const createCaptionSidebar = () => {
            const sidebar = document.createElement('div');
            sidebar.innerHTML = `
                <div id="caption-header">🎬 实时字幕</div>
                <div id="${SIDE_CAPTION_CONTAINER_ID}"></div>
            `;

            Object.assign(sidebar.style, {
                width: '400px',
                height: '100vh',
                backgroundColor: '#111',
                color: 'white',
                padding: '10px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                fontFamily: 'Segoe UI, sans-serif',
                boxShadow: '0 0 10px rgba(0,0,0,0.5)',
                boxSizing: "border-box"
            });

            const header = sidebar.querySelector('#caption-header');
            Object.assign(header.style, {
                fontSize: '18px',
                fontWeight: 'bold',
                marginBottom: '10px',
                borderBottom: '1px solid #444',
                paddingBottom: '5px',
            });

            const content = sidebar.querySelector(`#${SIDE_CAPTION_CONTAINER_ID}`);
            Object.assign(content.style, {
                flexGrow: '1',
                overflowY: 'auto',
                fontSize: '15px',
                lineHeight: '1.6',
            });

            document.body.appendChild(sidebar);
        };

        const addCaption = (en, zh, time) => {
            const container = document.getElementById(SIDE_CAPTION_CONTAINER_ID);
            if (!container) return;

            const para = document.createElement('div');
            para.innerHTML = `
                <div style="color:#ccc;">[${time}]${en}</div>
                <div style="color:#66ff99;">[${time}]${zh}</div>
            `;
            para.style.marginBottom = '10px';

            container.appendChild(para);
            container.scrollTop = container.scrollHeight;
        };
        createCaptionSidebar();
        return {
            addCaption
        }
    }
    const useBottomCaption = () => {
        const createCaptionSidebar = () => {
            const style = document.createElement("style");
            style.innerText = `${CAPTION_SELECTOR} {opacity: 0}`;
            document.head.appendChild(style);

            const container = document.createElement("div");
            container.id = BOTTOM_CAPTION_CONTAINER_ID;
            Object.assign(container.style, {
                fontSize: "28px",
                textAlign: "center",
                fontWeight: "600",
                marginTop: "20px",
                height: "100px",
                justifySelf: "flex-end"
            })
            document.getElementById(MAIN_CONTAINER_ID).appendChild(container);
        };

        const addCaption = (en, zh) => {
            const container = document.getElementById(BOTTOM_CAPTION_CONTAINER_ID);
            if (!container) return;

            container.innerHTML = `
                <div style="color:#ddd;">${en}</div>
                <div style="color:#fff;">${zh}</div>
            `;
        };
        createCaptionSidebar();
        return {
            addCaption
        }
    }


    const translateText = async (text) => {
        const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`);
        const data = await response.json();
        return data[0].map(item => item[0]).join('');
    };

    const formatTime = (currentTime) => {
        const minutes = Math.floor(currentTime / 60);
        const seconds = Math.floor(currentTime % 60);
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    const init = () => {
        UpdateLayout();
        const { addCaption: addCaptionToSideBar } = useSideCaption();
        const { addCaption: addCaptionToBottom } = useBottomCaption();
        setInterval(async () => {
            const captionEl = document.querySelector(CAPTION_SELECTOR);
            if (!captionEl) return;

            const current = captionEl.innerText.trim();
            if (current && current !== lastText) {
                lastText = current;
                const video = document.querySelector("video");
                const currentTime = video.currentTime
                const translated = await translateText(current);
                addCaptionToSideBar(current, translated, formatTime(currentTime));
                addCaptionToBottom(current, translated);
            }
        }, 50);
    };

    window.addEventListener('load', init);
})();
