// ==UserScript==
// @name         video-speed-controller
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  control video play speed
// @author       你
// @match        *://hyatt.yapmo.com/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // 样式注入
    const style = document.createElement('style');
    style.innerHTML = `
    .speed-dropdown {
        background-color: #ddd;
        color: #333;
        border-radius: 2px;
        padding: 2px;
        z-index: 9999;
        font-family: sans-serif;
        cursor: pointer;
        width: 32px;
        position: relative;
        font-size: 10px;
        text-align: center;
    }

    .speed-options {
        display: none;
        background-color: #ddd;
        border: 1px solid #444;
        border-radius: 4px;
        position: absolute;
        right: 0;
        bottom: 23px;
        text-align: left;
    }
    .speed-options div {
        padding: 6px;
        cursor: pointer;
    }
    .speed-options div:hover, .speed-dropdown:hover {
        background-color: #eee;
    }
    .speed-dropdown.open .speed-options {
        display: block;
    }
    `;
    document.head.appendChild(style);

    // HTML结构
    const container = document.createElement('div');
    container.className = 'speed-dropdown';
    container.innerHTML = `
        <div class="speed-selected">1x</div>
        <div class="speed-options">
            <div data-speed="0.25">0.25x</div>
            <div data-speed="0.5">0.5x</div>
            <div data-speed="0.75">0.75x</div>
            <div data-speed="1">1x</div>
            <div data-speed="1.25">1.25x</div>
            <div data-speed="1.5">1.5x</div>
            <div data-speed="2">2x</div>
        </div>
    `;

    const selected = container.querySelector('.speed-selected');
    const options = container.querySelector('.speed-options');

    // 点击切换下拉菜单显示
    selected.addEventListener('click', () => {
        container.classList.toggle('open');
    });

    // 点击选项设置播放速度
    options.querySelectorAll('div').forEach(option => {
        option.addEventListener('click', () => {
            const speed = parseFloat(option.dataset.speed);
            selected.textContent = `${speed}x`;
            document.querySelectorAll('video').forEach(video => {
                video.playbackRate = speed;
            });
            container.classList.remove('open');
        });
    });

    // 点击页面其他区域时关闭下拉菜单
    document.addEventListener('click', (e) => {
        if (!container.contains(e.target)) {
            container.classList.remove('open');
        }
    });

    const observer = new MutationObserver((mutationsList, observer) => {
        const buttonContainer = document.querySelector('.jw-button-container');
        if (buttonContainer && !buttonContainer.querySelector('.my-custom-button')) {
            buttonContainer.appendChild(container);
            observer.disconnect(); // 一次性监听到后就停止观察（可选）
        }
    });

    // 开始观察整个文档的子节点变化
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
})();
