const SELECTOR = '.page-prose pre';
const timers = new WeakMap<HTMLButtonElement, number>();

type TextRoot = {
    querySelector: (selector: string) => { textContent: string | null } | null;
    textContent: string | null;
};

/** Code text from a `<pre>`, without a trailing newline. */
export function extractCodeText(pre: TextRoot): string {
    const raw = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
    return raw.replace(/\r\n/g, '\n').replace(/\n+$/, '');
}

/** Accessible name such as "Copy code: bun install". */
export function buildCopyLabel(code: string, maxLength = 42): string {
    const line = code
        .split('\n')
        .map((part) => part.trim())
        .find(Boolean);
    if (!line) return 'Copy code';
    if (line.length <= maxLength) return `Copy code: ${line}`;
    const slice = line.slice(0, maxLength);
    const space = slice.lastIndexOf(' ');
    const preview = (space >= maxLength / 2 ? slice.slice(0, space) : slice).trimEnd();
    return `Copy code: ${preview}…`;
}

function liveRegion(doc: Document): HTMLElement {
    const existing = doc.querySelector<HTMLElement>('[data-code-copy-status]');
    if (existing) return existing;
    const region = doc.createElement('span');
    region.className = 'sr-only';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.dataset.codeCopyStatus = '';
    doc.body.appendChild(region);
    return region;
}

function announce(doc: Document, message: string): void {
    const region = liveRegion(doc);
    region.textContent = '';
    requestAnimationFrame(() => {
        region.textContent = message;
    });
}

function selectCode(pre: Element, doc: Document): void {
    const selection = doc.defaultView?.getSelection();
    if (!selection) return;
    const range = doc.createRange();
    range.selectNodeContents(pre.querySelector('code') ?? pre);
    selection.removeAllRanges();
    selection.addRange(range);
}

function setFeedback(button: HTMLButtonElement, doc: Document, state: 'copied' | 'error', label: string, ms: number): void {
    const prev = timers.get(button);
    if (prev !== undefined) clearTimeout(prev);
    button.textContent = label;
    button.dataset.state = state;
    announce(doc, label);
    timers.set(
        button,
        window.setTimeout(() => {
            button.textContent = 'Copy';
            delete button.dataset.state;
            timers.delete(button);
        }, ms)
    );
}

async function copyFrom(button: HTMLButtonElement, doc: Document): Promise<void> {
    const pre = button.closest('.code-block')?.querySelector('pre');
    if (!pre) return;
    const text = extractCodeText(pre);
    let copied = false;
    try {
        await navigator.clipboard.writeText(text);
        copied = true;
    } catch {
        copied = false;
    }
    if (copied) setFeedback(button, doc, 'copied', 'Copied', 2000);
    else {
        selectCode(pre, doc);
        setFeedback(button, doc, 'error', "Couldn't copy", 3000);
    }
}

/** Adds one copy button above each project `<pre>`, once per block. */
export function enhanceCodeBlocks(doc: Document): void {
    const blocks = doc.querySelectorAll<HTMLElement>(SELECTOR);
    if (!blocks.length) return;

    for (const pre of blocks) {
        if (pre.closest('.code-block')) continue;
        if (!pre.hasAttribute('tabindex')) pre.tabIndex = 0;

        const wrap = doc.createElement('div');
        wrap.className = 'code-block';
        const bar = doc.createElement('div');
        bar.className = 'code-block-bar';
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'code-copy';
        button.setAttribute('aria-label', buildCopyLabel(extractCodeText(pre)));
        button.textContent = 'Copy';
        bar.appendChild(button);
        pre.replaceWith(wrap);
        wrap.append(bar, pre);
    }

    liveRegion(doc);
}

/** Wires copy buttons for project pages, including ClientRouter navigations. */
export function initCodeCopy(): void {
    const win = window as Window & { __codeCopyInit?: boolean };
    if (win.__codeCopyInit) {
        enhanceCodeBlocks(document);
        return;
    }
    win.__codeCopyInit = true;

    document.addEventListener('click', (event) => {
        const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button.code-copy') : null;
        if (button) void copyFrom(button, document);
    });
    document.addEventListener('astro:before-swap', (event) => enhanceCodeBlocks(event.newDocument));
    document.addEventListener('astro:page-load', () => enhanceCodeBlocks(document));
    enhanceCodeBlocks(document);
}
