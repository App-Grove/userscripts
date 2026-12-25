// ==UserScript==
// @name         Gemini Notebook Code Block Copy Button
// @namespace    net.appgrove.userscripts
// @version      1.0.0
// @description  Adds a copy button to code blocks in Gemini Notebook (AI responses and user messages).
// @author       appgrove
// @license      Apache-2.0
// @homepageURL  https://github.com/App-Grove/AppGrove-s-UserScripts
// @supportURL   https://github.com/App-Grove/AppGrove-s-UserScripts/issues
// @match        https://notebook.google.com/*
// @run-at       document-idle
// @grant        none
// @noframes
// @updateURL    https://raw.githubusercontent.com/App-Grove/AppGrove-s-UserScripts/main/scripts/gemini-notebook-code-copy.user.js
// ==/UserScript==

(() => {
  'use strict';

  const STYLE_ID = 'ag-nb-code-copy-style';
  const HOST_ATTR = 'data-ag-nb-copy-host';
  const READY_ATTR = 'data-ag-nb-copy-ready';
  const BTN_CLASS = 'ag-nb-copy-btn';
  const WRAP_CLASS = 'ag-nb-copy-wrap';
  const FEEDBACK_MS = 1800;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const LABELS = {
    idle: 'コードをコピー',
    copied: 'コピーしました',
    error: 'コピーに失敗しました',
  };

  const CSS = `
    :root {
      --ag-nb-copy-fallback-bg: #ffffff;
      --ag-nb-copy-fallback-fg: #1f1f1f;
      --ag-nb-copy-fallback-muted: rgba(0, 0, 0, 0.55);
      --ag-nb-copy-fallback-border: rgba(0, 0, 0, 0.12);
      --ag-nb-copy-fallback-hover: rgba(0, 0, 0, 0.08);
      --ag-nb-copy-fallback-success: #0aac6e;
      --ag-nb-copy-error: #d93025;
    }

    body.dark-theme,
    .luminous-ui.dark-theme {
      --ag-nb-copy-fallback-bg: #1f1f1f;
      --ag-nb-copy-fallback-fg: #e6e6e6;
      --ag-nb-copy-fallback-muted: rgba(255, 255, 255, 0.65);
      --ag-nb-copy-fallback-border: rgba(255, 255, 255, 0.16);
      --ag-nb-copy-fallback-hover: rgba(230, 230, 230, 0.12);
      --ag-nb-copy-fallback-success: #3fdda0;
      --ag-nb-copy-error: #f28b82;
    }

    [${HOST_ATTR}="view"] {
      position: relative;
    }

    [${HOST_ATTR}="view"] > pre {
      padding-inline-end: 3rem !important;
    }

    .${WRAP_CLASS} {
      position: relative;
      display: block;
      max-inline-size: 100%;
      min-inline-size: 0;
    }

    .${WRAP_CLASS} > pre {
      box-sizing: border-box;
      margin-block: 0 !important;
      max-inline-size: 100%;
      min-inline-size: 0;
      overflow-inline: auto;
      padding-inline-end: 2.75rem;
    }

    .${BTN_CLASS} {
      position: absolute;
      inset-block-start: 0.5rem;
      inset-inline-end: 0.5rem;
      z-index: 2;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 1.875rem;
      block-size: 1.875rem;
      margin: 0;
      padding: 0;
      border: 1px solid var(--nlm-stroke-default, var(--nb-sys-color--on-surface-low, var(--ag-nb-copy-fallback-border)));
      border-radius: var(--nb-sys-shape--corner-small, 8px);
      background-color: color-mix(in srgb, var(--nb-sys-color--surface-bright, var(--ag-nb-copy-fallback-bg)) 90%, transparent);
      color: var(--nb-sys-color--on-surface-variant, var(--ag-nb-copy-fallback-muted));
      cursor: pointer;
      opacity: 0.72;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      transition: opacity 0.15s ease, background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
    }

    [${HOST_ATTR}="wrap"] > .${BTN_CLASS} {
      inset-block-start: 0.125rem;
      inset-inline-end: 0.125rem;
    }

    [${HOST_ATTR}]:hover > .${BTN_CLASS},
    .${BTN_CLASS}:hover,
    .${BTN_CLASS}:focus-visible,
    .${BTN_CLASS}[data-state="copied"],
    .${BTN_CLASS}[data-state="error"] {
      opacity: 1;
    }

    .${BTN_CLASS}:hover {
      background-color: color-mix(in srgb, var(--nb-sys-color--surface-bright, var(--ag-nb-copy-fallback-bg)) 88%, var(--nb-sys-color--on-surface, var(--ag-nb-copy-fallback-fg)));
      color: var(--nb-sys-color--on-surface, var(--ag-nb-copy-fallback-fg));
    }

    .${BTN_CLASS}:active {
      transform: scale(0.95);
    }

    .${BTN_CLASS}:focus-visible {
      outline: 2px solid var(--nb-sys-color--on-surface, var(--ag-nb-copy-fallback-fg));
      outline-offset: 2px;
    }

    .${BTN_CLASS}[data-state="copied"] {
      color: var(--nb-sys-color--studio-accent-green, var(--ag-nb-copy-fallback-success));
      border-color: var(--nb-sys-color--studio-accent-green, var(--ag-nb-copy-fallback-success));
    }

    .${BTN_CLASS}[data-state="error"] {
      color: var(--ag-nb-copy-error);
      border-color: var(--ag-nb-copy-error);
    }

    .${BTN_CLASS} svg {
      inline-size: 1rem;
      block-size: 1rem;
      display: block;
      pointer-events: none;
    }
  `;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function createSvgElement(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, value);
    }
    return el;
  }

  function buildIcon(state) {
    const svg = createSvgElement('svg', {
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    });

    if (state === 'copied') {
      svg.appendChild(createSvgElement('polyline', { points: '20 6 9 17 4 12' }));
    } else if (state === 'error') {
      svg.appendChild(createSvgElement('circle', { cx: '12', cy: '12', r: '9' }));
      svg.appendChild(createSvgElement('line', { x1: '12', y1: '8', x2: '12', y2: '12' }));
      svg.appendChild(createSvgElement('line', { x1: '12', y1: '16', x2: '12.01', y2: '16' }));
    } else {
      svg.appendChild(
        createSvgElement('rect', { x: '9', y: '9', width: '11', height: '11', rx: '2', ry: '2' }),
      );
      svg.appendChild(
        createSvgElement('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }),
      );
    }

    return svg;
  }

  function setButtonState(button, state) {
    const label = LABELS[state] || LABELS.idle;
    button.dataset.state = state;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.replaceChildren(buildIcon(state));
  }

  function getCodeText(pre) {
    const codes = pre.querySelectorAll('code');
    const raw = (codes.length === 1 ? codes[0].textContent : pre.textContent) ?? '';
    return raw.replace(/\r?\n$/, '');
  }

  function fallbackCopy(text) {
    const selection = window.getSelection();
    const savedRanges = [];
    if (selection) {
      for (let i = 0; i < selection.rangeCount; i++) {
        savedRanges.push(selection.getRangeAt(i).cloneRange());
      }
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.insetBlockStart = '-9999px';
    textarea.style.insetInlineStart = '-9999px';
    textarea.style.opacity = '0';

    let copied = false;
    try {
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      textarea.remove();
      if (selection) {
        selection.removeAllRanges();
        for (const range of savedRanges) {
          try {
            selection.addRange(range);
          } catch {
            // Range may no longer be valid
          }
        }
      }
    }

    return copied;
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below when Clipboard API is blocked or unavailable
      }
    }
    return fallbackCopy(text);
  }

  function createCopyButton(getPre) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = BTN_CLASS;
    setButtonState(button, 'idle');

    let resetTimer = null;

    button.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();

      const pre = getPre();
      if (!pre) return;

      const text = getCodeText(pre);
      if (!text) return;

      const ok = await copyText(text);
      if (resetTimer !== null) {
        clearTimeout(resetTimer);
      }

      setButtonState(button, ok ? 'copied' : 'error');
      resetTimer = setTimeout(() => {
        setButtonState(button, 'idle');
        resetTimer = null;
      }, FEEDBACK_MS);
    });

    return button;
  }

  function shouldSkipPre(pre) {
    if (!(pre instanceof HTMLPreElement)) return true;
    if (pre.closest('[contenteditable="true"]')) return true;
    if (pre.getAttribute(READY_ATTR) === '1') return true;
    return false;
  }

  function attachToCodeBlockView(view, pre) {
    view.setAttribute(HOST_ATTR, 'view');
    if (view.querySelector(`:scope > .${BTN_CLASS}`)) {
      pre.setAttribute(READY_ATTR, '1');
      return;
    }
    view.appendChild(createCopyButton(() => view.querySelector('pre')));
    pre.setAttribute(READY_ATTR, '1');
  }

  function attachWithWrapper(pre) {
    const parent = pre.parentNode;
    if (!parent) return;

    if (parent instanceof HTMLElement && parent.classList.contains(WRAP_CLASS)) {
      if (!parent.querySelector(`:scope > .${BTN_CLASS}`)) {
        parent.appendChild(createCopyButton(() => parent.querySelector('pre')));
      }
      pre.setAttribute(READY_ATTR, '1');
      return;
    }

    const computed = window.getComputedStyle(pre);
    const wrap = document.createElement('div');
    wrap.className = WRAP_CLASS;
    wrap.setAttribute(HOST_ATTR, 'wrap');
    wrap.style.marginBlockStart = computed.marginBlockStart || computed.marginTop;
    wrap.style.marginBlockEnd = computed.marginBlockEnd || computed.marginBottom;

    parent.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    wrap.appendChild(createCopyButton(() => wrap.querySelector('pre')));
    pre.setAttribute(READY_ATTR, '1');
  }

  function processPre(pre) {
    if (shouldSkipPre(pre)) return;

    const codeBlockView = pre.closest('code-block-element-view');
    if (codeBlockView) {
      attachToCodeBlockView(codeBlockView, pre);
      return;
    }

    attachWithWrapper(pre);
  }

  let isScanning = false;
  let rafId = null;

  function scanAll() {
    rafId = null;
    if (isScanning) return;
    isScanning = true;
    try {
      injectStyle();
      const pres = document.querySelectorAll('pre');
      for (const pre of pres) {
        processPre(pre);
      }
    } finally {
      isScanning = false;
    }
  }

  function scheduleScan() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(scanAll);
  }

  function hasRelevantNode(mutations) {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.classList.contains(BTN_CLASS) || node.classList.contains(WRAP_CLASS)) continue;
        if (node.tagName === 'PRE' || node.tagName === 'CODE-BLOCK-ELEMENT-VIEW') {
          return true;
        }
        if (node.querySelector('pre, code-block-element-view')) {
          return true;
        }
      }
    }
    return false;
  }

  injectStyle();
  scanAll();

  const observer = new MutationObserver((mutations) => {
    if (isScanning) return;
    if (hasRelevantNode(mutations)) {
      scheduleScan();
    }
  });

  const root = document.body || document.documentElement;
  if (root) {
    observer.observe(root, { childList: true, subtree: true });
  }
})();
