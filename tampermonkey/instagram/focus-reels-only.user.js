// ==UserScript==
// @name         Focus Reels Only
// @namespace    local
// @version      1.1
// @description  Hides all UI except the reel video. Press H or 4 to toggle the UI back. (4 is handy on laptops where your hand rests on the volume keys.)
// @match        https://www.instagram.com/reels/*
// @match        https://www.instagram.com/reel/*
// @match        https://www.youtube.com/shorts/*
// @match        https://www.facebook.com/reel/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'focus-reels-style';

  // Hide everything, then make only the <video> and its children visible.
  // visibility:hidden elements can't be clicked, so the video still plays and
  // scrolling with the wheel or arrow keys still works.
  const CSS = `
    html, body {
      visibility: visible !important;
      background: #000 !important;
    }
    * {
      visibility: hidden !important;
      scrollbar-width: none !important;
    }
    *::-webkit-scrollbar {
      display: none !important;
    }
    video, video * {
      visibility: visible !important;
    }
  `;

  // H or 4 toggles the UI
  const TOGGLE_KEYS = ['h', '4'];

  let enabled = true;

  function apply() {
    let style = document.getElementById(STYLE_ID);
    if (enabled) {
      if (!style) {
        style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = CSS;
        (document.head || document.documentElement).appendChild(style);
      }
    } else if (style) {
      style.remove();
    }
  }

  // Toggle with H or 4 (ignored while typing in a text field)
  document.addEventListener('keydown', (e) => {
    if (!TOGGLE_KEYS.includes(e.key.toLowerCase()) || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    enabled = !enabled;
    apply();
  });

  // These sites are single-page apps, so re-check the style after navigation.
  // The style element is kept, so this is just a safety net.
  const observer = new MutationObserver(() => {
    if (enabled && !document.getElementById(STYLE_ID)) apply();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  apply();
})();
