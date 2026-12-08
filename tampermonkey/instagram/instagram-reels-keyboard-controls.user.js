// ==UserScript==
// @name         Instagram Reels Keyboard Controls
// @namespace    r3dhat1337
// @version      1.2
// @description  Reels: X like, C comment, ; comment box, Esc bahar/close, R repost, S save toggle, ↑↓ navigate
// @match        https://www.instagram.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // 0 = Save sheet mein pehla item. "All posts" skip karke pehli collection chahiye to 1 karo.
  const SAVE_COLLECTION_INDEX = 0;

  const LIKE_RE = /^(Like|Unlike)$/;
  const COMMENT_RE = /^Comment$/;
  const REPOST_RE = /^Repost$/i;
  const SAVE_RE = /^(Save|Remove|Unsave)$/;

  const COMMENT_INPUT_SEL =
    'textarea[aria-label^="Add a comment"], textarea[placeholder^="Add a comment"], div[contenteditable="true"][aria-label^="Add a comment"]';

  /* ---------- helpers ---------- */

  function isVisible(el) {
    return el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
  }

  function isTextField(el) {
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  }

  // Sirf wahi text box jo screen par dikh raha ho
  const isTyping = () => {
    const el = document.activeElement;
    return isTextField(el) && isVisible(el);
  };

  function findCommentInput() {
    return [...document.querySelectorAll(COMMENT_INPUT_SEL)].find(isVisible) || null;
  }

  // Viewport ke center se element kitna door hai (null = screen par nahi)
  function distanceFromCenter(el) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return null;
    const cy = r.top + r.height / 2;
    if (cy < 0 || cy > window.innerHeight) return null;
    return Math.abs(cy - window.innerHeight / 2);
  }

  // Jo button is waqt screen ke center wale reel ka hai, wohi return karo
  function findActiveButton(re) {
    let best = null, bestD = Infinity;
    for (const el of document.querySelectorAll('[aria-label]')) {
      if (!re.test(el.getAttribute('aria-label'))) continue;
      const btn = el.closest('button, [role="button"]') || el;
      const d = distanceFromCenter(btn);
      if (d !== null && d < bestD) { best = btn; bestD = d; }
    }
    return best;
  }

  function toast(msg) {
    let t = document.getElementById('ig-reel-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ig-reel-toast';
      Object.assign(t.style, {
        position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(0,0,0,0.8)', color: '#fff', padding: '8px 14px',
        borderRadius: '8px', fontSize: '14px', zIndex: 999999, pointerEvents: 'none',
        transition: 'opacity .3s'
      });
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._h);
    t._h = setTimeout(() => (t.style.opacity = '0'), 1200);
  }

  function getScrollParent(el) {
    let p = el.parentElement;
    while (p && p !== document.body) {
      const s = getComputedStyle(p);
      if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight) return p;
      p = p.parentElement;
    }
    return null;
  }

  /* ---------- actions ---------- */

  // Up/Down: agle ya pichle reel par jao
  function goReel(dir) {
    const videos = [...document.querySelectorAll('video')];
    if (!videos.length) return;

    let curIdx = 0, bestD = Infinity;
    videos.forEach((v, i) => {
      const d = distanceFromCenter(v);
      if (d !== null && d < bestD) { bestD = d; curIdx = i; }
    });

    const target = videos[curIdx + dir];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      const sp = getScrollParent(videos[curIdx]);
      (sp || window).scrollBy({ top: dir * window.innerHeight, behavior: 'smooth' });
    }
  }

  function toggleLike() {
    const btn = findActiveButton(LIKE_RE);
    if (!btn) return toast('Like button nahi mila');
    const wasLiked = btn.querySelector('[aria-label="Unlike"]') || btn.getAttribute('aria-label') === 'Unlike';
    btn.click();
    toast(wasLiked ? 'Unliked' : 'Liked ❤️');
  }

  function openComments() {
    const btn = findActiveButton(COMMENT_RE);
    if (!btn) return toast('Comment button nahi mila');
    btn.click();
  }

  function closeComments() {
    const closes = [...document.querySelectorAll('[aria-label="Close"]')]
      .map(el => el.closest('button, [role="button"]') || el)
      .filter(el => distanceFromCenter(el) !== null || el.offsetParent !== null);
    if (closes.length) {
      closes[closes.length - 1].click();
      return true;
    }
    return false;
  }

  function repost() {
    const btn = findActiveButton(REPOST_RE);
    if (!btn) return toast('Repost button nahi mila');
    btn.click();
    toast('Repost…');
  }

  function saveToList() {
    const btn = findActiveButton(SAVE_RE);
    if (!btn) return toast('Save button nahi mila');

    const label = btn.getAttribute('aria-label') ||
                  btn.querySelector('[aria-label]')?.getAttribute('aria-label') || '';
    const isSaved = /^(Remove|Unsave)$/i.test(label);

    // Pehle se saved hai to sirf unsave karo
    if (isSaved) {
      btn.click();
      toast('Unsaved ❌');
      return;
    }

    // Save sheet kholo, phir pehli list select karo
    btn.click();
    setTimeout(() => {
      const dialog = document.querySelector('[role="dialog"]');
      if (!dialog) return toast('Saved ✅');

      const items = [...dialog.querySelectorAll('button, [role="button"], [role="checkbox"], [role="menuitem"]')]
        .filter(el => el.textContent.trim() &&
          !/^(create|new collection|close|done|cancel)$/i.test(el.textContent.trim()));

      const item = items[SAVE_COLLECTION_INDEX];
      if (item) {
        item.click();
        toast('Saved ✅');
      } else {
        toast('List nahi mili');
      }
    }, 700);
  }

  /* ---------- key handling ---------- */

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    // Esc: text box mein ho to bahar, warna comments band
    if (e.key === 'Escape') {
      const el = document.activeElement;
      if (isTextField(el)) {
        e.preventDefault();
        el.blur();
        return;
      }
      if (closeComments()) e.preventDefault();
      return;
    }

    if (isTyping()) return;

    // ";" (Shift/Caps Lock se farq nahi): comment box mein jao
    if (e.code === 'Semicolon') {
      const inp = findCommentInput();
      if (inp) {
        e.preventDefault();
        inp.focus();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); goReel(1); break;
      case 'ArrowUp':   e.preventDefault(); goReel(-1); break;
      case 'x': case 'X': toggleLike(); break;
      case 'c': case 'C': openComments(); break;
      case 'r': case 'R': repost(); break;
      case 's': case 'S': saveToList(); break;
    }
  }, true);
})();
