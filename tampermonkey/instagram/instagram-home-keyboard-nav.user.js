// ==UserScript==
// @name         Instagram Home Keyboard Nav
// @namespace    r3dhat1337
// @version      1.5
// @description  1 Home, 2 Reels, 3 Search, 5 Messages, n Notifications, p Profile, / search box, Enter = keyword reels, Esc bahar
// @match        https://www.instagram.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // Apna Instagram username yahan likho (profile link isi se banta hai)
  const MY_USERNAME = 'r3dhat1337';

  const SEARCH_INPUT_SEL =
    'input[placeholder="Search"], input[aria-label="Search input"], input[aria-label="Search"]';

  const COMMENT_INPUT_SEL =
    'textarea[aria-label^="Add a comment"], textarea[placeholder^="Add a comment"], div[contenteditable="true"][aria-label^="Add a comment"]';

  function isVisible(el) {
    return el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
  }

  function isTextField(el) {
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  }

  const isTyping = () => {
    const el = document.activeElement;
    return isTextField(el) && isVisible(el);
  };

  const isSearchInput = (el) => el && el.matches && el.matches(SEARCH_INPUT_SEL);

  function toast(msg) {
    let t = document.getElementById('ig-nav-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ig-nav-toast';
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

  function clickNav(labels, name) {
    for (const label of labels) {
      const icon = document.querySelector(`svg[aria-label="${label}"]`);
      if (icon) {
        const target = icon.closest('a, [role="link"], [role="button"], button') || icon;
        target.click();
        return true;
      }
    }
    toast(`${name} nahi mila`);
    return false;
  }

  function goProfile() {
    const link =
      document.querySelector(`a[href="/${MY_USERNAME}/"]`) ||
      (document.querySelector('svg[aria-label="Profile"]') || {}).closest?.('a, [role="link"]');
    if (!link) return toast('Profile nahi mila');
    link.click();
  }

  // "m" is kept for mute in the Space/Mute script, so messages use "5" here.
  const NAV = {
    '1': () => clickNav(['Home'], 'Home'),
    '2': () => clickNav(['Reels'], 'Reels'),
    '3': () => clickNav(['Search'], 'Search'),
    '5': () => clickNav(['Messenger', 'Messages'], 'Messages'),
    'n': () => clickNav(['Notifications'], 'Notifications'),
    'p': goProfile
  };

  function getSearchInput() {
    return [...document.querySelectorAll(SEARCH_INPUT_SEL)].find(isVisible) || null;
  }

  function focusSearch() {
    const inp = getSearchInput();
    if (inp) return inp.focus();
    clickNav(['Search'], 'Search');
    setTimeout(() => {
      const i = getSearchInput();
      if (i) i.focus();
    }, 500);
  }

  // Search box ka text keyword reels page par le jao
  function openKeywordReels(query) {
    const q = query.trim();
    if (!q) return toast('Pehle kuch likho');
    location.href = `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(q)}`;
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    // Search box mein Enter: keyword reels page par jao
    if (e.key === 'Enter' && isSearchInput(document.activeElement)) {
      e.preventDefault();
      e.stopPropagation();
      openKeywordReels(document.activeElement.value);
      return;
    }

    // Esc: search box se bahar
    if (e.key === 'Escape') {
      if (isSearchInput(document.activeElement)) {
        e.preventDefault();
        document.activeElement.blur();
      }
      return;
    }

    if (isTyping()) return;

    // "/" (e.code se, taake Shift ka asar na ho): search box mein jao
    // Comment box khula ho to ye kuch nahi karega, wo kaam reels script ka hai (";")
    if (e.code === 'Slash') {
      if (document.querySelector(COMMENT_INPUT_SEL)) return;
      e.preventDefault();
      focusSearch();
      return;
    }

    const action = NAV[e.key.toLowerCase()];
    if (!action) return;

    e.preventDefault();
    action();
  }, true);
})();
