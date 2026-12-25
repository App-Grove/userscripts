// ==UserScript==
// @name         Telegram Discord-like UI
// @namespace    net.appgrove.userscripts
// @version      3.0.0
// @description  Transforms Telegram Web A into a clean Discord-like UI
// @author       appgrove
// @match        https://web.telegram.org/a/*
// @grant        GM_addStyle
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'tg-discord-v2-style';

  const CSS = `
/* ========================================================================
    1. Discord Design Tokens (Light / Dark) & Telegram Web A Overrides
    ======================================================================== */
:root {
    --dc-accent: #5865f2;
    --dc-accent-hover: #4752c4;

    /* Flatten Telegram Web A floating glass/island layout */
    --border-radius-pane: 0px !important;
    --border-radius-island: 0px !important;
    --middle-panel-inline-padding: 0px !important;
    --messages-container-width: 100% !important;
    --glass-tint: 100% !important;
    --glass-filter: none !important;
    --shadow-glass-light: none !important;
    --border-radius-default: 8px !important;
    --border-radius-messages: 4px !important;
    --border-radius-messages-small: 4px !important;
    --border-radius-list-item: 6px !important;
    --border-radius-menu: 6px !important;
    --border-radius-button: 6px !important;

    --font-family: "gg sans", "Noto Sans JP", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
    font-family: var(--font-family) !important;
}

/* Light Mode Tokens (Telegram Web A: html without .theme-dark) */
html:not(.theme-dark) {
    color-scheme: light;
    --dc-bg-primary: #ffffff;
    --dc-bg-secondary: #f2f3f5;
    --dc-bg-tertiary: #e3e5e8;
    --dc-bg-input: #ebedef;
    --dc-bg-embed: #f2f3f5;
    --dc-bg-floating: #ffffff;
    --dc-bg-hover: rgba(0, 0, 0, 0.04);
    --dc-bg-selected: #d4d7dc;
    --dc-bg-own-selected: rgba(88, 101, 242, 0.12);
    --dc-bg-chat-selected: rgba(88, 101, 242, 0.10);
    --dc-text-normal: #313338;
    --dc-text-header: #060607;
    --dc-text-muted: #5c5e66;
    --dc-link: #006ce7;
    --dc-border: rgba(0, 0, 0, 0.08);
    --dc-muted-badge-bg: #d4d7dc;
    --dc-muted-badge-text: #313338;
    --dc-avatar-fallback-bg: #6d727c;
    --dc-reaction-chosen-bg: rgba(88, 101, 242, 0.12);
    --dc-reaction-chosen-text: #4752c4;
    --dc-scrollbar-thumb: #c4c9ce;
    --dc-shadow-menu: 0 8px 16px rgba(0, 0, 0, 0.12);
}

/* Dark Mode Tokens (Discord Darker/Onyx; Telegram Web A: html.theme-dark) */
html.theme-dark {
    color-scheme: dark;
    --dc-bg-primary: #1a1a1e;
    --dc-bg-secondary: #121214;
    --dc-bg-tertiary: #0e0e10;
    --dc-bg-input: #222327;
    --dc-bg-embed: #202125;
    --dc-bg-floating: #111214;
    --dc-bg-hover: rgba(255, 255, 255, 0.04);
    --dc-bg-selected: #2c2d32;
    --dc-bg-own-selected: rgba(88, 101, 242, 0.16);
    --dc-bg-chat-selected: rgba(88, 101, 242, 0.14);
    --dc-text-normal: #dbdee1;
    --dc-text-header: #f2f3f5;
    --dc-text-muted: #949ba4;
    --dc-link: #00a8fc;
    --dc-border: rgba(255, 255, 255, 0.07);
    --dc-muted-badge-bg: #3a3c42;
    --dc-muted-badge-text: #dbdee1;
    --dc-avatar-fallback-bg: #3a3c42;
    --dc-reaction-chosen-bg: rgba(88, 101, 242, 0.2);
    --dc-reaction-chosen-text: #dee0fc;
    --dc-scrollbar-thumb: #2c2d32;
    --dc-shadow-menu: 0 8px 16px rgba(0, 0, 0, 0.35);
}

/* Telegram Web A theme variables */
:root,
body#root {
    --theme-background-color: var(--dc-bg-primary) !important;
    --color-background: var(--dc-bg-primary) !important;
    --color-background-secondary: var(--dc-bg-secondary) !important;
    --color-background-secondary-accent: var(--dc-bg-tertiary) !important;
    --color-background-sidebar: var(--dc-bg-secondary) !important;
    --color-background-own: transparent !important;
    --color-background-own-selected: var(--dc-bg-own-selected) !important;
    --color-background-selected: var(--dc-bg-chat-selected) !important;
    --color-background-compact-menu: var(--dc-bg-floating) !important;
    --color-background-compact-menu-hover: var(--dc-accent) !important;
    --color-background-menu-separator: var(--dc-border) !important;
    --color-text: var(--dc-text-normal) !important;
    --color-text-secondary: var(--dc-text-muted) !important;
    --color-text-meta: var(--dc-text-muted) !important;
    --color-links: var(--dc-link) !important;
    --color-primary: var(--dc-accent) !important;
    --color-primary-shade: var(--dc-accent-hover) !important;
    --color-accent-own: var(--dc-accent) !important;
    --color-active: var(--dc-accent) !important;
    --color-borders: var(--dc-border) !important;
    --color-borders-input: var(--dc-border) !important;
    --color-chat-hover: var(--dc-bg-hover) !important;
    --color-chat-active: var(--dc-bg-selected) !important;
    --color-item-hover: var(--dc-bg-hover) !important;
    --color-item-active: var(--dc-bg-selected) !important;
    --color-interactive-element-hover: var(--dc-bg-hover) !important;
    --color-composer-button: var(--dc-text-muted) !important;
    --color-icon-secondary: var(--dc-text-muted) !important;
    --color-scrollbar: var(--dc-scrollbar-thumb) !important;
}

body#root,
#Main {
    background-color: var(--dc-bg-primary) !important;
    background-image: none !important;
    color: var(--dc-text-normal) !important;
}

/* Hide Telegram wallpaper canvas/pattern */
#Main > canvas,
#MiddleColumn::before,
#MiddleColumn .middle-column-bg,
.MessageList::before {
    display: none !important;
    background-image: none !important;
}

/* ========================================================================
    2. Left Column (Flush Discord DM/Channel Sidebar)
    ======================================================================== */
.initial-folders-sidebar,
.FoldersSidebar,
.left-column-folders {
    background-color: var(--dc-bg-tertiary) !important;
    border-right: 1px solid var(--dc-border) !important;
    border-radius: 0 !important;
    margin: 0 !important;
}

#LeftColumn {
    background-color: var(--dc-bg-secondary) !important;
    border-right: 1px solid var(--dc-border) !important;
    border-radius: 0 !important;
    corner-shape: initial !important;
    box-shadow: none !important;
    margin: 0 !important;
    top: 0 !important;
    bottom: 0 !important;
    left: 0 !important;
    height: 100% !important;
}

#LeftColumn-main,
.initial-left-column {
    background-color: var(--dc-bg-secondary) !important;
    border-radius: 0 !important;
}

.LeftMainHeader,
#LeftMainHeader {
    background-color: var(--dc-bg-secondary) !important;
    border-bottom: 1px solid var(--dc-border) !important;
    box-shadow: none !important;
    min-height: 48px !important;
    padding: 0 10px !important;
}

#LeftMainHeader .SearchInput {
    background-color: var(--dc-bg-input) !important;
    border: 1px solid var(--dc-border) !important;
    border-radius: 6px !important;
    height: 30px !important;
}

#LeftMainHeader .SearchInput input#telegram-search-input {
    background-color: transparent !important;
    color: var(--dc-text-normal) !important;
    font-size: 13.5px !important;
}

#LeftMainHeader .SearchInput input#telegram-search-input::placeholder {
    color: var(--dc-text-muted) !important;
}

.Chat.ListItem {
    padding: 1px 8px !important;
}

.Chat.ListItem .ListItem-button {
    border-radius: 6px !important;
    padding: 6px 8px !important;
    transition: background-color 0.1s ease !important;
}

.Chat.ListItem:hover .ListItem-button {
    background-color: var(--dc-bg-hover) !important;
}

.Chat.ListItem.selected .ListItem-button,
.Chat.ListItem.selected:hover .ListItem-button {
    background-color: var(--dc-bg-selected) !important;
    color: var(--dc-text-header) !important;
}

.Chat.ListItem .fullName {
    color: var(--dc-text-header) !important;
    font-weight: 500 !important;
    font-size: 14.5px !important;
}

.Chat.ListItem .last-message,
.Chat.ListItem .LastMessageMeta {
    color: var(--dc-text-muted) !important;
    font-size: 12.5px !important;
}

.Chat.ListItem .Badge.unread:not(.muted) {
    background-color: var(--dc-accent) !important;
    color: #ffffff !important;
    font-weight: 600 !important;
}

.Chat.ListItem .Badge.unread.muted {
    background-color: var(--dc-muted-badge-bg) !important;
    color: var(--dc-muted-badge-text) !important;
}

/* ========================================================================
    3. Middle Column (Flush Top Header)
    ======================================================================== */
#MiddleColumn {
    background-color: var(--dc-bg-primary) !important;
    --message-incoming-background: transparent !important;
    --message-incoming-text: var(--dc-text-normal) !important;
    --message-incoming-secondary: var(--dc-text-muted) !important;
    --message-incoming-meta: var(--dc-text-muted) !important;
    --message-incoming-accent: var(--dc-accent) !important;
    --message-incoming-links: var(--dc-link) !important;
    --message-outgoing-background: transparent !important;
    --message-outgoing-text: var(--dc-text-normal) !important;
    --message-outgoing-secondary: var(--dc-text-muted) !important;
    --message-outgoing-meta: var(--dc-text-muted) !important;
    --message-outgoing-accent: var(--dc-accent) !important;
    --message-outgoing-links: var(--dc-link) !important;
}

.MiddleHeader {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    border-radius: 0 !important;
    background-color: var(--dc-bg-primary) !important;
    border-bottom: 1px solid var(--dc-border) !important;
    box-shadow: none !important;
    min-height: 48px !important;
    padding: 4px 16px !important;
}

.MiddleHeader::before {
    background-color: var(--dc-bg-primary) !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
}

.MiddleHeader .ChatInfo .fullName {
    color: var(--dc-text-header) !important;
    font-weight: 600 !important;
    font-size: 15.5px !important;
}

.MiddleHeader .ChatInfo .status,
.MiddleHeader .ChatInfo .user-status {
    color: var(--dc-text-muted) !important;
    font-size: 12px !important;
}

/* ========================================================================
    4. Discord-Style Messages with Per-Speaker Avatar + Name + Timestamp
    ======================================================================== */
.MessageList {
    background-color: var(--dc-bg-primary) !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
}

.MessageList .messages-container {
    max-width: 100% !important;
    width: 100% !important;
    padding: 60px 16px 88px 16px !important;
}

.Message {
    position: relative !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: flex-start !important;
    justify-content: flex-start !important;
    max-width: 100% !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 2px 16px 2px 68px !important;
    border-radius: 4px !important;
    transition: background-color 0.08s ease !important;
}

.Message.first-in-group {
    margin-top: 16px !important;
    padding-top: 4px !important;
}

.Message.own {
    flex-direction: row !important;
    justify-content: flex-start !important;
    border-left: none !important;
}

.Message:hover {
    background-color: var(--dc-bg-hover) !important;
}

/* Hide Telegram's native small avatar if present so we don't duplicate */
.Message > .Avatar {
    display: none !important;
}

/* Injected Discord 40px circular avatar */
.dc-msg-avatar {
    position: absolute;
    left: 16px;
    top: 4px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    overflow: hidden;
    background-color: var(--dc-accent);
    color: #ffffff;
    font-weight: 700;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    flex-shrink: 0;
}

.dc-msg-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

/* Injected Discord sender name + inline timestamp header */
.dc-msg-header {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 2px;
    line-height: 1.3;
}

.dc-msg-author {
    color: var(--dc-text-header);
    font-weight: 600;
    font-size: 15px;
}

.dc-msg-time {
    color: var(--dc-text-muted);
    font-size: 11.5px;
    font-weight: 400;
}

.Message .message-content-wrapper {
    max-width: 100% !important;
    width: 100% !important;
}

.Message .message-content {
    background: transparent !important;
    background-color: transparent !important;
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    max-width: 100% !important;
    width: 100% !important;
    color: var(--dc-text-normal) !important;
    font-size: 15px !important;
    line-height: 1.4 !important;
}

.Message .svg-appendix,
.Message .message-title {
    display: none !important;
}

/* Hide Telegram's bottom-right inline timestamp on first-in-group (shown in header instead) */
.Message.first-in-group .MessageMeta {
    display: none !important;
}

/* For continuation messages, keep timestamp subtle on hover */
.Message:not(.first-in-group) .MessageMeta {
    position: absolute !important;
    left: 14px !important;
    top: 5px !important;
    right: auto !important;
    bottom: auto !important;
    color: var(--dc-text-muted) !important;
    font-size: 10.5px !important;
    opacity: 0 !important;
    pointer-events: none !important;
}

.Message:not(.first-in-group):hover .MessageMeta {
    opacity: 0.75 !important;
}

.Message a.text-entity-link {
    color: var(--dc-link) !important;
}

.Message a.text-entity-link:hover {
    text-decoration: underline !important;
}

/* Inline code & code blocks */
.Message .text-entity-code,
.Message code {
    background-color: var(--dc-bg-embed) !important;
    border: 1px solid var(--dc-border) !important;
    border-radius: 4px !important;
    padding: 0.1em 0.35em !important;
    font-family: "gg mono", "JetBrains Mono", Consolas, monospace !important;
    font-size: 88% !important;
}

.Message pre.text-entity-pre {
    background-color: var(--dc-bg-embed) !important;
    border: 1px solid var(--dc-border) !important;
    border-radius: 6px !important;
    padding: 10px 12px !important;
    margin: 6px 0 !important;
}

/* Discord-style WebPage Embeds */
.Message .WebPage {
    background-color: var(--dc-bg-embed) !important;
    border: 1px solid var(--dc-border) !important;
    border-left: 4px solid var(--dc-accent) !important;
    border-radius: 6px !important;
    padding: 10px 14px !important;
    margin-top: 6px !important;
    max-width: 520px !important;
}

.Message .WebPage .site-name {
    color: var(--dc-text-muted) !important;
    font-size: 12px !important;
}

.Message .WebPage .site-title {
    color: var(--dc-link) !important;
    font-weight: 600 !important;
}

/* Reactions (Discord pill style) */
.Message .Reactions {
    margin-top: 4px !important;
}

.Message .Reactions .message-reaction {
    background-color: var(--dc-bg-input) !important;
    border: 1px solid var(--dc-border) !important;
    border-radius: 8px !important;
    padding: 2px 8px !important;
}

.Message .Reactions .message-reaction.chosen {
    background-color: var(--dc-reaction-chosen-bg) !important;
    border-color: var(--dc-accent) !important;
    color: var(--dc-reaction-chosen-text) !important;
}

/* Discord-style Date Divider with horizontal hairline */
.MessageList .sticky-date {
    position: relative !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    background: transparent !important;
    margin: 18px 0 8px 0 !important;
}

.MessageList .sticky-date::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 1px;
    background-color: var(--dc-border);
    z-index: 0;
}

.MessageList .sticky-date span {
    position: relative;
    z-index: 1;
    background-color: var(--dc-bg-primary) !important;
    color: var(--dc-text-muted) !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    padding: 0 10px !important;
    box-shadow: none !important;
}

/* ========================================================================
    5. Full-Width Inline Discord Composer
    ======================================================================== */
.middle-column-footer {
    max-width: 100% !important;
    width: 100% !important;
    padding: 0 16px 16px 16px !important;
    margin: 0 !important;
    background: var(--dc-bg-primary) !important;
    box-shadow: none !important;
    border-radius: 0 !important;
}

.middle-column-footer::before,
.middle-column-footer::after,
.Composer::before,
.Composer::after {
    display: none !important;
    content: none !important;
    background: transparent !important;
    box-shadow: none !important;
}

.Composer {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: flex-end !important;
    gap: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    padding: 8px 0 0 0 !important;
    background: transparent !important;
    box-shadow: none !important;
    border-radius: 0 !important;
}

.Composer .composer-wrapper {
    flex: 1 1 auto !important;
    width: auto !important;
    max-width: none !important;
    min-width: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
    border-radius: 0 !important;
}

.Composer .message-input-wrapper {
    background-color: var(--dc-bg-input) !important;
    border: 1px solid var(--dc-border) !important;
    border-radius: 8px !important;
    box-shadow: none !important;
    min-height: 44px !important;
    padding: 0 8px !important;
}

.Composer .message-input-wrapper::before,
.Composer .message-input-wrapper::after,
.Composer .message-input-wrapper .svg-appendix {
    display: none !important;
}

/* Flatten the purple circular bot-commands button into a clean Discord icon button */
.Composer .bot-commands {
    background-color: transparent !important;
    color: var(--dc-text-muted) !important;
    border-radius: 6px !important;
    box-shadow: none !important;
}

.Composer .bot-commands:hover {
    background-color: var(--dc-bg-hover) !important;
    color: var(--dc-text-header) !important;
}

.Composer > .Button.main-button {
    flex: 0 0 auto !important;
    background-color: var(--dc-bg-input) !important;
    border: 1px solid var(--dc-border) !important;
    color: var(--dc-text-muted) !important;
    border-radius: 8px !important;
    box-shadow: none !important;
    height: 44px !important;
    width: 44px !important;
    margin-left: 8px !important;
}

.Composer > .Button.send.main-button {
    background-color: var(--dc-accent) !important;
    border-color: var(--dc-accent) !important;
    color: #ffffff !important;
}

/* ========================================================================
    6. Right Column, Menus & Scrollbars
    ======================================================================== */
#RightColumn,
.initial-right-column {
    background-color: var(--dc-bg-secondary) !important;
    border-left: 1px solid var(--dc-border) !important;
    border-radius: 0 !important;
}

.Menu .bubble.menu-container {
    background-color: var(--dc-bg-floating) !important;
    border: 1px solid var(--dc-border) !important;
    border-radius: 6px !important;
    box-shadow: var(--dc-shadow-menu) !important;
    padding: 6px !important;
    backdrop-filter: none !important;
}

.Menu .MenuItem:hover:not(.disabled) {
    background-color: var(--dc-accent) !important;
    color: #ffffff !important;
}

.custom-scroll::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
}
.custom-scroll::-webkit-scrollbar-track {
    background-color: var(--dc-bg-secondary) !important;
}
.custom-scroll::-webkit-scrollbar-thumb {
    background-color: var(--dc-scrollbar-thumb) !important;
    border-radius: 4px !important;
}
`;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    if (typeof GM_addStyle === 'function') {
      GM_addStyle(CSS);
    } else {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS;
      document.head.appendChild(style);
    }
  }

  function getSelfIdentity() {
    const item = document.querySelector('.account-menu-item');
    const name = item?.querySelector('.title')?.textContent?.trim() || 'You';
    const img = item?.querySelector('img.avatar-media')?.getAttribute('src') || null;
    return { name, img };
  }

  function getPeerIdentity() {
    const header = document.querySelector('.MiddleHeader .ChatInfo');
    const name = header?.querySelector('.fullName')?.textContent?.trim() || 'User';
    const img = header?.querySelector('img.avatar-media')?.getAttribute('src') || null;
    return { name, img };
  }

  function decorateMessages() {
    const selfInfo = getSelfIdentity();
    const peerInfo = getPeerIdentity();

    const firstMessages = document.querySelectorAll('.Message.first-in-group');
    firstMessages.forEach((msg) => {
      if (msg.dataset.dcDecorated === '1') return;

      const isOwn = msg.classList.contains('own');
      const nativeTitle = msg
        .querySelector('.message-title-name, .message-title')
        ?.textContent?.trim();
      const nativeAvatarImg = msg
        .querySelector(':scope > .Avatar img.avatar-media')
        ?.getAttribute('src');

      const authorName = isOwn ? selfInfo.name : nativeTitle || peerInfo.name;
      const avatarSrc = isOwn ? selfInfo.img : nativeAvatarImg || peerInfo.img;
      const timeText = msg.querySelector('.MessageMeta .message-time')?.textContent?.trim() || '';

      // 1. Inject 40px circular avatar
      const avatarEl = document.createElement('div');
      avatarEl.className = 'dc-msg-avatar';
      if (avatarSrc) {
        const img = document.createElement('img');
        img.src = avatarSrc;
        img.alt = authorName;
        avatarEl.appendChild(img);
      } else {
        avatarEl.textContent = (authorName.charAt(0) || '?').toUpperCase();
        if (!isOwn) avatarEl.style.backgroundColor = 'var(--dc-avatar-fallback-bg)';
      }
      msg.prepend(avatarEl);

      // 2. Inject inline "Author  Time" header above message text
      const contentInner =
        msg.querySelector('.message-content .content-inner') ||
        msg.querySelector('.message-content');
      if (contentInner) {
        const headerEl = document.createElement('div');
        headerEl.className = 'dc-msg-header';

        const authorSpan = document.createElement('span');
        authorSpan.className = 'dc-msg-author';
        authorSpan.textContent = authorName;

        const timeSpan = document.createElement('span');
        timeSpan.className = 'dc-msg-time';
        timeSpan.textContent = timeText;

        headerEl.appendChild(authorSpan);
        if (timeText) headerEl.appendChild(timeSpan);
        contentInner.prepend(headerEl);
      }

      msg.dataset.dcDecorated = '1';
    });
  }

  let scheduled = false;
  function scheduleDecorate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      decorateMessages();
    });
  }

  function init() {
    injectStyles();
    decorateMessages();

    const observer = new MutationObserver(scheduleDecorate);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
