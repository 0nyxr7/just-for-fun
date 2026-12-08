# just-for-fun

Small personal scripts, mostly for keyboard control on websites. Browser extension: [Tampermonkey](https://www.tampermonkey.net/).

## Instagram scripts (`tampermonkey/instagram/`)

| Script | What it does |
|---|---|
| `focus-reels-only.user.js` | Hides everything except the reel video. Press `h` or `4` to toggle the UI. (`4` is handy on laptops where your hand rests on the volume keys.) |
| `instagram-home-keyboard-nav.user.js` | `1` Home, `2` Reels, `3` Search, `5` Messages, `n` Notifications, `p` Profile, `/` search box, `Enter` keyword reels, `Esc` leave search box |
| `instagram-reels-keyboard-controls.user.js` | `↑`/`↓` next/previous reel, `x` like, `c` comments, `;` comment box, `r` repost, `s` save toggle, `Esc` close |
| `instagram-space-play-pause.user.js` | `Space` play/pause, `m` mute toggle |

Keys are chosen so the scripts do not conflict with each other.

## Install

1. Install Tampermonkey in your browser.
2. Open each `.user.js` file in the browser (or copy the contents into a new Tampermonkey script).
