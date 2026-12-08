// ==UserScript==
// @name         Instagram: Space = play/pause, M = mute toggle
// @namespace    https://tampermonkey.net/
// @version      1.2
// @description  Space pauses/plays the most visible video, M toggles mute. Works on feed, reels, profiles, explore.
// @match        https://www.instagram.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    // Don't hijack keys while the user is typing (comments, search, DMs)
    function isTyping() {
        const el = document.activeElement;
        if (!el) return false;
        const tag = el.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    }

    // Find the video with the largest visible area in the viewport
    function getActiveVideo() {
        const vh = window.innerHeight;
        const vw = window.innerWidth;
        let best = null;
        let bestArea = 0;

        for (const v of document.querySelectorAll('video')) {
            const r = v.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;

            const visH = Math.min(r.bottom, vh) - Math.max(r.top, 0);
            const visW = Math.min(r.right, vw) - Math.max(r.left, 0);
            if (visH <= 0 || visW <= 0) continue;

            const area = visH * visW;
            if (area > bestArea) {
                bestArea = area;
                best = v;
            }
        }
        return best;
    }

    let swallowSpaceKeyup = false;

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (isTyping()) return;

        if (e.code === 'Space' || e.key === ' ') {
            const v = getActiveVideo();
            if (!v) return; // no video on screen: let Space behave normally
            e.preventDefault();
            e.stopPropagation();
            swallowSpaceKeyup = true; // stops a focused button from also being "clicked"
            if (v.paused) v.play().catch(() => {});
            else v.pause();
        } else if (e.key === 'm' || e.key === 'M') {
            const v = getActiveVideo();
            if (!v) return;
            e.preventDefault();
            e.stopPropagation();
            v.muted = !v.muted;
        }
    }, true);

    document.addEventListener('keyup', (e) => {
        if (swallowSpaceKeyup && (e.code === 'Space' || e.key === ' ')) {
            e.preventDefault();
            e.stopPropagation();
            swallowSpaceKeyup = false;
        }
    }, true);
})();
