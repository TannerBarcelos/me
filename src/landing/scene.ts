import {
    THREE,
    boot,
    makeRenderer,
    pointer,
    doors,
    makeEnv,
    sun,
    shadowFloor,
    contact,
    paint,
    glass,
    metal,
    makeMug,
    makePot,
    makeStream,
    makeSplash,
    makeSteam,
    makeScreen,
    makeLaptop,
    makeBook,
    pageTexture,
    coverArt,
    disposeObjectTree,
    CODE,
    Spring,
    clamp,
    lerp,
    seg,
    smooth,
    inOut,
    outBack,
    outQuint,
    damp,
    fonts,
    type CodeLine,
    type CodeTokenKind,
    type DoorName
} from './kit';
import { SITE, CODE_DARK, cloth, stone, daylight, makeWindow } from './room';

export interface LandingBook {
    slug: string;
    title: string;
    author: string;
    pub: string[];
    half: number;
    board: string;
    tone: 'light' | 'dark';
    accent: string;
    aspect: number;
    coverSrc: string | null;
}

const DEFAULT_BOOK: LandingBook = {
    slug: 'lonesome-dove',
    title: 'Lonesome Dove',
    author: 'Larry McMurtry',
    pub: ['SIMON &', 'SCHUSTER'],
    half: 0.185,
    board: '#ebe7da',
    tone: 'light',
    accent: '#b99335',
    aspect: 0.6562,
    coverSrc: null
};

const K: CodeTokenKind = 'k';
const S: CodeTokenKind = 's';
const F: CodeTokenKind = 'f';
const P: CodeTokenKind = 'p';
const N: CodeTokenKind = 'n';
const V: CodeTokenKind = 'v';

const CODE_HEAD: readonly CodeLine[] = CODE.slice(0, 10);
const CODE_TAILS: readonly (readonly CodeLine[])[] = [
    CODE.slice(10),
    [
        [
            [K, 'for '],
            [P, '('],
            [K, 'const '],
            [V, 'craft'],
            [K, ' of '],
            [V, 'tanner'],
            [P, '.'],
            [F, 'makes'],
            [P, ') {']
        ],
        [
            [K, '  await '],
            [F, 'polish'],
            [P, '('],
            [V, 'craft'],
            [P, ', { '],
            [F, 'fast'],
            [P, ': '],
            [N, 'true'],
            [P, ' });']
        ],
        [[P, '}']],
        [
            [K, 'export default '],
            [V, 'tanner'],
            [P, ';']
        ]
    ],
    [
        [
            [K, 'if '],
            [P, '('],
            [V, 'coffee'],
            [P, '.'],
            [F, 'hot'],
            [P, ' && '],
            [V, 'book'],
            [P, '.'],
            [F, 'open'],
            [P, ') {']
        ],
        [
            [K, '  await '],
            [V, 'tanner'],
            [P, '.'],
            [F, 'focus'],
            [P, '('],
            [S, '"deep-work"'],
            [P, ');']
        ],
        [[P, '}']],
        [
            [K, 'return '],
            [F, 'ship'],
            [P, '('],
            [V, 'tanner'],
            [P, ');']
        ]
    ]
];

const countChars = (lines: readonly CodeLine[]): number => lines.reduce((a, l) => a + l.reduce((b, tok) => b + tok[1].length, 0) + 1, 0);
const HEAD_LEN = countChars(CODE_HEAD);
const SNIPPETS = CODE_TAILS.map((tail) => {
    const lines = [...CODE_HEAD, ...tail];
    return { lines, len: countChars(lines) };
});

function readSerializedBooks(): LandingBook[] {
    const el = document.getElementById('landing-books');
    if (!el?.textContent) return [DEFAULT_BOOK];
    try {
        const parsed = JSON.parse(el.textContent) as unknown;
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed as LandingBook[];
        }
    } catch {
        /* fall back cleanly */
    }
    return [DEFAULT_BOOK];
}

function pickReadingBook(books: LandingBook[]): LandingBook {
    const q = new URLSearchParams(window.location.search).get('book')?.trim();
    if (q) {
        if (/^\d+$/.test(q)) {
            const byIdx = books[Number(q)];
            if (byIdx) return byIdx;
        }
        const bySlug = books.find((b) => b.slug === q);
        if (bySlug) return bySlug;
    }
    if (window.__bookIndex != null && books[window.__bookIndex]) {
        return books[window.__bookIndex];
    }
    let pool = books;
    try {
        const prev = sessionStorage.getItem('tb-last-book');
        if (prev && books.length > 1) {
            const filtered = books.filter((b) => b.slug !== prev);
            if (filtered.length > 0) pool = filtered;
        }
    } catch {
        /* ignore storage restrictions */
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? DEFAULT_BOOK;
    try {
        sessionStorage.setItem('tb-last-book', chosen.slug);
    } catch {
        /* ignore storage restrictions */
    }
    return chosen;
}

function loadImg(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error(`Failed to load ${src}`));
        im.src = src;
    });
}

function makeBookTextures(bookMeta: LandingBook, img: HTMLImageElement | null): { coverTex: THREE.CanvasTexture; spineTex: THREE.CanvasTexture } {
    const isLight = bookMeta.tone === 'light';

    // 1) Front cover: real photo + paperback hinge crease, or crisp generated clothbound fallback
    let coverTex: THREE.CanvasTexture;
    if (img) {
        const cw = 500;
        const ch = Math.round(cw / bookMeta.aspect);
        const fc = document.createElement('canvas');
        fc.width = cw;
        fc.height = ch;
        const fx = fc.getContext('2d')!;
        fx.drawImage(img, 0, 0, cw, ch);
        const g1 = fx.createLinearGradient(0, 0, 28, 0);
        g1.addColorStop(0, 'rgba(15,13,10,0.20)');
        g1.addColorStop(0.42, 'rgba(15,13,10,0.04)');
        g1.addColorStop(0.62, 'rgba(15,13,10,0.16)');
        g1.addColorStop(0.75, 'rgba(255,255,255,0.15)');
        g1.addColorStop(1, 'rgba(255,255,255,0)');
        fx.fillStyle = g1;
        fx.fillRect(0, 0, 28, ch);
        const g2 = fx.createLinearGradient(cw - 12, 0, cw, 0);
        g2.addColorStop(0, 'rgba(0,0,0,0)');
        g2.addColorStop(1, 'rgba(20,16,12,0.12)');
        fx.fillStyle = g2;
        fx.fillRect(cw - 12, 0, 12, ch);
        coverTex = new THREE.CanvasTexture(fc);
        coverTex.colorSpace = THREE.SRGBColorSpace;
        coverTex.anisotropy = 8;
    } else {
        coverTex = coverArt({
            bg: bookMeta.board,
            ink: isLight ? '#1a1915' : '#f2efe6',
            accent: bookMeta.accent,
            title: bookMeta.title,
            author: bookMeta.author,
            aspect: bookMeta.aspect,
            art: (fx, cw, ch) => {
                // Subtle clothbound hinge groove & blind-stamped rule
                const g1 = fx.createLinearGradient(0, 0, 34, 0);
                g1.addColorStop(0, 'rgba(10,9,7,0.22)');
                g1.addColorStop(0.48, 'rgba(10,9,7,0.05)');
                g1.addColorStop(0.66, 'rgba(10,9,7,0.18)');
                g1.addColorStop(0.78, 'rgba(255,255,255,0.12)');
                g1.addColorStop(1, 'rgba(255,255,255,0)');
                fx.fillStyle = g1;
                fx.fillRect(0, 0, 34, ch);

                fx.strokeStyle = isLight ? 'rgba(26,25,21,0.18)' : 'rgba(242,239,230,0.18)';
                fx.lineWidth = 2;
                fx.strokeRect(36, 36, cw - 72, ch - 72);

                fx.save();
                fx.translate(cw - 86, 86);
                fx.rotate(Math.PI / 4);
                fx.fillStyle = bookMeta.accent;
                fx.fillRect(-7, -7, 14, 14);
                fx.restore();
            }
        });
    }

    // 2) Dynamic spine wrapped seamlessly from cover's left edge (or cloth board) + measured collision-free typography
    const sw = 1024;
    const sh = 256;
    const sc = document.createElement('canvas');
    sc.width = sw;
    sc.height = sh;
    const sx = sc.getContext('2d')!;

    if (img) {
        sx.save();
        sx.translate(0, sh);
        sx.rotate(-Math.PI / 2);
        sx.drawImage(img, 0, 0, Math.min(16, img.naturalWidth || 16), img.naturalHeight, 0, 0, sh, sw);
        sx.restore();

        const bgBlend = sx.createLinearGradient(0, 0, sw, 0);
        if (isLight) {
            bgBlend.addColorStop(0, 'rgba(245,243,228,0.82)');
            bgBlend.addColorStop(0.68, 'rgba(244,242,226,0.78)');
            bgBlend.addColorStop(0.8, 'rgba(186,186,174,0.45)');
            bgBlend.addColorStop(1, 'rgba(42,40,36,0.34)');
        } else {
            bgBlend.addColorStop(0, 'rgba(10,12,18,0.44)');
            bgBlend.addColorStop(0.75, 'rgba(10,12,18,0.38)');
            bgBlend.addColorStop(1, 'rgba(8,10,16,0.52)');
        }
        sx.fillStyle = bgBlend;
        sx.fillRect(0, 0, sw, sh);
    } else {
        sx.fillStyle = bookMeta.board;
        sx.fillRect(0, 0, sw, sh);
        const subtleTone = sx.createLinearGradient(0, 0, sw, 0);
        subtleTone.addColorStop(0, 'rgba(0,0,0,0.06)');
        subtleTone.addColorStop(0.5, 'rgba(255,255,255,0.03)');
        subtleTone.addColorStop(1, 'rgba(0,0,0,0.10)');
        sx.fillStyle = subtleTone;
        sx.fillRect(0, 0, sw, sh);
    }

    // Subtle curved spine shading along top/bottom thickness
    const curveShade = sx.createLinearGradient(0, 0, 0, sh);
    curveShade.addColorStop(0, 'rgba(0,0,0,0.24)');
    curveShade.addColorStop(0.12, 'rgba(255,255,255,0.10)');
    curveShade.addColorStop(0.5, 'rgba(255,255,255,0.02)');
    curveShade.addColorStop(0.88, 'rgba(0,0,0,0.08)');
    curveShade.addColorStop(1, 'rgba(0,0,0,0.28)');
    sx.fillStyle = curveShade;
    sx.fillRect(0, 0, sw, sh);

    // Fine accent rule near spine head
    sx.fillStyle = bookMeta.accent;
    sx.fillRect(34, 48, 3, sh - 96);

    const measureTracked = (text: string, track: number): number => {
        let w = 0;
        for (const ch of text) w += sx.measureText(ch).width + track;
        return w;
    };
    const drawTracked = (text: string, x0: number, y0: number, track: number): number => {
        let px = x0;
        for (const ch of text) {
            sx.fillText(ch, px, y0);
            px += sx.measureText(ch).width + track;
        }
        return px;
    };

    sx.textBaseline = 'middle';
    sx.textAlign = 'left';

    const authorUp = bookMeta.author.toUpperCase();
    const titleUp = bookMeta.title.toUpperCase();

    // Auto-fit author + separator + title cleanly within x=58..885 (zero collisions for any book length)
    let authorSize = 31;
    let titleSize = 42;
    let aTrack = 2.4;
    let tTrack = 3.2;
    const maxSpan = 824;
    for (let tries = 0; tries < 8; tries++) {
        sx.font = `500 ${authorSize}px "Site Serif", Georgia, serif`;
        const aw = measureTracked(authorUp, aTrack);
        sx.font = `500 ${titleSize}px "Site Serif", Georgia, serif`;
        const tw = measureTracked(titleUp, tTrack);
        if (aw + 56 + tw <= maxSpan) break;
        authorSize = Math.max(22, authorSize - 2);
        titleSize = Math.max(28, titleSize - 3);
        aTrack = Math.max(1.2, aTrack - 0.25);
        tTrack = Math.max(1.6, tTrack - 0.35);
    }

    sx.fillStyle = isLight ? '#1b1a16' : '#f2efe6';
    sx.font = `500 ${authorSize}px "Site Serif", Georgia, serif`;
    const endAuthor = drawTracked(authorUp, 58, sh * 0.515, aTrack);

    const sepX = endAuthor + 24;
    sx.save();
    sx.translate(sepX, sh * 0.51);
    sx.rotate(Math.PI / 4);
    sx.fillStyle = bookMeta.accent;
    sx.fillRect(-4.5, -4.5, 9, 9);
    sx.restore();

    sx.fillStyle = isLight ? '#12110e' : bookMeta.slug === 'the-three-body-problem' ? '#d4ef5e' : '#ffffff';
    sx.font = `500 ${titleSize}px "Site Serif", Georgia, serif`;
    drawTracked(titleUp, sepX + 26, sh * 0.515, tTrack);

    // Publisher colophon at foot of spine
    const pub = bookMeta.pub.length > 0 ? bookMeta.pub : ['PRESS'];
    sx.save();
    sx.translate(954, sh * 0.5);
    sx.rotate(Math.PI / 2);
    sx.textAlign = 'center';
    sx.fillStyle = img || !isLight ? 'rgba(244,242,232,0.92)' : 'rgba(27,26,22,0.82)';
    sx.font = '500 19px "Site Serif", Georgia, serif';
    if (pub.length === 1) {
        sx.fillText(pub[0], 0, 2);
    } else {
        sx.fillText(pub[0], 0, -10);
        sx.fillText(pub[1], 0, 12);
    }
    sx.restore();

    const spineTex = new THREE.CanvasTexture(sc);
    spineTex.colorSpace = THREE.SRGBColorSpace;
    spineTex.anisotropy = 8;
    return { coverTex, spineTex };
}

function outBounceSoft(x: number): number {
    return x < 0.72 ? Math.pow(x / 0.72, 2) : 1 - 0.045 * Math.sin(((x - 0.72) / 0.28) * Math.PI);
}

let activeToken = 0;
let activeCleanup: (() => void) | null = null;

export function unmountTwoThemesLanding(): void {
    activeToken += 1;
    const cleanup = activeCleanup;
    activeCleanup = null;
    if (cleanup) cleanup();
}

export function mountTwoThemesLanding(): void {
    unmountTwoThemesLanding();

    if (!document.querySelector('[data-two-themes-landing]')) return;
    const frame = document.querySelector<HTMLElement>('.tt');
    const main = frame?.querySelector<HTMLElement>('main');
    const canvas = main?.querySelector<HTMLCanvasElement>('canvas');
    if (!frame || !main || !canvas) return;

    const token = ++activeToken;
    const onBeforeSwap = () => {
        if (token === activeToken) {
            unmountTwoThemesLanding();
        }
    };
    document.addEventListener('astro:before-swap', onBeforeSwap, { once: true });

    const setFallbackCleanup = () => {
        let hot: DoorName | null = null;
        const setHot = (d: DoorName, on: boolean) => {
            if (on) hot = d;
            else if (hot === d) hot = null;
            main.querySelectorAll<HTMLAnchorElement>('a[data-door]').forEach((a) => a.classList.toggle('on', a.dataset.door === hot));
        };
        const disposeDoors = doors(main, setHot);
        canvas.hidden = true;
        window.__door = setHot;
        activeCleanup = () => {
            document.removeEventListener('astro:before-swap', onBeforeSwap);
            disposeDoors();
            delete window.__door;
            delete window.__book;
        };
    };

    activeCleanup = () => {
        document.removeEventListener('astro:before-swap', onBeforeSwap);
    };

    void (async () => {
        const books = readSerializedBooks();
        const chosenBook = pickReadingBook(books);

        const [, coverImg] = await Promise.all([
            fonts(),
            chosenBook.coverSrc ? loadImg(chosenBook.coverSrc).catch(() => null) : Promise.resolve(null)
        ]);

        if (token !== activeToken || !frame.isConnected || !main.isConnected || !canvas.isConnected) return;

        let R: THREE.WebGLRenderer;
        try {
            R = makeRenderer(canvas, { exposure: 1.06 });
        } catch {
            setFallbackCleanup();
            return;
        }

        try {
            const { coverTex, spineTex } = makeBookTextures(chosenBook, coverImg);
            R.autoClear = false;

            const env = daylight(R);
            const dim = makeEnv(R, {
                top: '#353430',
                mid: '#272622',
                bottom: '#1e1d19',
                gain: 1.05,
                boxes: [
                    { at: [-6, 7, -3], w: 7, h: 2, i: 9, color: '#fff3e2' },
                    { at: [7, 3, 2], w: 1.2, h: 8, i: 5, color: '#ffe6c8' },
                    { at: [-8, 2, 5], w: 1, h: 7, i: 2.2, color: '#dfe6f5' }
                ]
            });

            /* work */
            const A = new THREE.Scene();
            A.environment = dim.texture;
            A.environmentIntensity = 1.95;
            sun(A, { at: [-4.2, 6.5, 2.4], i: 2.35, radius: 6, color: '#fff4e6' });
            shadowFloor(A, '#000000', 0.48);
            const screen = makeScreen({ theme: { ...CODE_DARK, bg: '#161511', bg2: '#201d16' } });
            const lap = makeLaptop({
                body: metal('#989690', { roughness: 0.38, metalness: 0.78 }),
                deck: paint('#11100d', { roughness: 0.8, clearcoat: 0 }),
                keyMat: paint('#2d2b26', { roughness: 0.55, clearcoat: 0.2 }),
                screen,
                markCol: '#efb369',
                glow: '#ffe3c0',
                screenGain: 1.25
            });
            lap.tpo.material = paint('#302e28', { clearcoat: 0 });
            const LG = new THREE.Group();
            LG.add(lap.group);
            A.add(LG);
            const lc = contact('#000000', 4.5, 3.3, 0.72);
            A.add(lc);
            const pool = contact('#efb369', 8.5, 5.6, 0);
            pool.position.set(0.5, 0.002, 1.1);
            A.add(pool);

            /* life */
            const B = new THREE.Scene();
            B.environment = env.texture;
            B.environmentIntensity = 0.75;
            const day = sun(B, { at: [4.6, 7.5, 3.4], i: 2.5, radius: 5, color: '#fff4e2', size: 7, map: 2048 });
            day.shadow.camera.far = 30;
            shadowFloor(B, '#3a2413', 0.2);
            B.add(new THREE.HemisphereLight('#fff', '#e9dfcd', 0.8));
            const win = makeWindow(B, day, { pane: false, dist: 0.5, w: 9, h: 9, off: [-2.2, 0.2] });

            const white = stone('#fbf8ef');
            const red = stone(SITE.accent);
            const mug = makeMug({ glaze: white, stripe: red, inside: white, coffee: { color: '#22100a', crema: '#8e4914' } });
            mug.setLevel(0.6);
            const MG = new THREE.Group();
            MG.add(mug.group);
            mug.group.scale.setScalar(1.48);
            B.add(MG);

            const pot = makePot({
                glassMat: glass({ tint: '#d9d2c2', base: 0.06, edge: 0.6 }),
                handle: paint('#1d1a15', { roughness: 0.45, clearcoat: 0.3 }),
                collar: metal('#c79a5b', { roughness: 0.3 }),
                coffeeTop: '#341708',
                coffeeCol: '#1a0a04'
            });
            const PS = 1.06;
            pot.group.scale.setScalar(PS);
            B.add(pot.group);
            const pc = contact('#3a2413', 2.5, 2.3, 0.4);
            B.add(pc);

            const brew = new THREE.MeshPhysicalMaterial({
                color: '#4a1706',
                roughness: 0.08,
                clearcoat: 1,
                emissive: '#3a1404',
                emissiveIntensity: 0.4
            });
            const stream = makeStream(brew, { r0: 0.075 });
            B.add(stream.mesh);
            const splash = makeSplash(brew);
            B.add(splash.mesh);
            const steam = makeSteam({ w: 1.48, h: 2.1, strength: 0.56, color: '#bcb2a3' });
            B.add(steam.mesh);

            const bookW = 1.7;
            const bookH = Number((bookW / chosenBook.aspect).toFixed(3));
            const bookCoverMat = coverImg
                ? new THREE.MeshStandardMaterial({ color: chosenBook.board, roughness: 0.78, metalness: 0 })
                : cloth(chosenBook.board);
            const book = makeBook({
                cover: bookCoverMat,
                coverTex,
                spineTex,
                paperback: Boolean(coverImg),
                pages: '#f7f2e4',
                edge: '#ddd4bf',
                left: pageTexture({ side: 1, seed: 2 }),
                right: pageTexture({ seed: 3 }),
                w: bookW,
                h: bookH,
                half: chosenBook.half,
                board: coverImg ? 0.018 : 0.026,
                leaves: 0
            });
            const BG = new THREE.Group();
            BG.add(book.group);
            book.group.position.set(-bookW / 2, book.T, 0);
            B.add(BG);
            const bookTop = book.T * 2;
            const bc = contact('#3a2413', 2.7, 3.6, 0.42);
            B.add(bc);

            const camA = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
            const camB = camA.clone();
            let W = 1;
            let H = 1;
            let tall = false;
            const ptr = pointer(frame);
            const S = new Spring(50, 90, 15);
            const lid = new Spring(0, 46, 9.5);
            let hot: DoorName | null = null;
            let act = -1;
            let auto = false;
            let idle = 0;

            let tailIdx = 0;
            let typed = 0;
            let codePhase: 'type' | 'hold' | 'erase' | 'gap' = 'type';
            let codeHold = 0;

            let T0 = 0;
            let rise = 0;
            const rest = new THREE.Vector3(1.18, 0, -1.04);
            const target = new THREE.Vector3();
            const tmp = new THREE.Vector3();
            const held = new THREE.Vector3();
            const mugAt = new THREE.Vector3(-0.54, 0, -0.37);

            const update = (dt: number, T: number) => {
                T0 = T;
                ptr.step(dt);
                win.sway(T);
                pool.material.opacity = 0.14 * clamp((lid.x - 0.1) * 1.6);
                S.to = tall ? 50 : 50 + (hot === 'work' ? 5.5 : hot === 'life' ? -5.5 : 0);
                main.style.setProperty('--s', `${S.step(dt).toFixed(3)}%`);

                const drop = seg(T, 0.15, 0.75);
                LG.position.y = (1 - outBounceSoft(drop)) * 5;
                LG.visible = T > 0.12 || T === 0;
                lid.to = T < 0.95 ? 0 : !tall && hot === 'life' ? 0.1 : 1;
                lap.setOpen(Math.max(0, lid.step(dt)));

                const snip = SNIPPETS[tailIdx];
                let typingNow = false;
                if (lid.x < 0.25) {
                    typed = 0;
                    tailIdx = 0;
                    codePhase = 'type';
                    codeHold = 0;
                } else if (lid.x > 0.62) {
                    const cadence = 1 + 0.24 * Math.sin(T * 7.3) + 0.12 * Math.sin(T * 17.1);
                    if (codePhase === 'type') {
                        const rate = (typed < HEAD_LEN ? 78 : 42) * cadence;
                        typed = Math.min(snip.len, typed + dt * rate);
                        typingNow = true;
                        if (typed >= snip.len) {
                            codePhase = 'hold';
                            codeHold = 0;
                        }
                    } else if (codePhase === 'hold') {
                        codeHold += dt;
                        if (codeHold >= 1.9) {
                            codePhase = 'erase';
                            codeHold = 0;
                        }
                    } else if (codePhase === 'erase') {
                        typed = Math.max(HEAD_LEN, typed - dt * 88);
                        typingNow = true;
                        if (typed <= HEAD_LEN) {
                            codePhase = 'gap';
                            codeHold = 0;
                        }
                    } else if (codePhase === 'gap') {
                        codeHold += dt;
                        if (codeHold >= 0.32) {
                            tailIdx = (tailIdx + 1) % SNIPPETS.length;
                            codePhase = 'type';
                            codeHold = 0;
                        }
                    }
                }

                const pw = clamp((lid.x - 0.12) * 2.4);
                lap.power = pw * 0.9;
                screen.draw(typed, pw > 0 && (typingNow || (T * 1.9) % 1 < 0.55), pw, snip.lines, `t${tailIdx}`);
                lap.setKeys(typingNow ? (i) => Math.sin(i * 12.9 + Math.floor(T * 14) * 78.2) > 0.962 : null);
                LG.rotation.y = 0.42 - 0.12 * lid.x + ptr.sx * 0.1;
                lc.material.opacity = 0.5 * smooth(drop);
                lc.rotation.z = LG.rotation.y;

                const bk = outQuint(seg(T, 0.55, 1.35));
                BG.position.set(lerp(5.5, -0.37, bk), 0, 0.38);
                BG.rotation.y = lerp(-2.6, 0.38, bk);
                bc.position.set(BG.position.x, 0.004, 0.38);
                bc.rotation.z = BG.rotation.y;
                bc.material.opacity = 0.4 * bk;

                const md = seg(T, 1.0, 1.5);
                const my = bookTop + (1 - outBounceSoft(md)) * 5;
                const sq = T > 1.5 ? Math.exp(-(T - 1.5) * 9) * Math.sin((T - 1.5) * 30) * 0.07 : 0;
                MG.position.set(mugAt.x, my, mugAt.z);
                MG.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
                MG.rotation.y = -0.5;
                MG.visible = T > 0.95;

                const pe = outBack(seg(T, 1.2, 1.95), 0.9);
                if (act < 0 && !auto && T > 2.15) {
                    auto = true;
                    act = 0;
                }
                let lift = 0;
                let tilt = 0;
                let aim = 0;
                if (act >= 0) {
                    act += dt;
                    lift = inOut(seg(act, 0, 0.95)) * (1 - inOut(seg(act, 3.35, 4.35)));
                    const pa = pot.pourAngle(pot.V);
                    tilt = pa * smooth(seg(act, 0.35, 1.2)) * (1 - smooth(seg(act, 2.95, 3.75)));
                    aim = lerp(tilt, pa, 0.8);
                    if (act > 1.16 && act < 1.3) stream.start();
                    if (act > 2.98) stream.stop();
                    if (act > 1.2 && act < 3) pot.V = Math.max(0.42, pot.V - dt * 0.05);
                    if (act > 4.4) {
                        act = -1;
                        idle = 0;
                    }
                } else {
                    idle += dt;
                    pot.V = damp(pot.V, 0.62, 0.8, dt);
                    if (idle > 2.5 && hot !== 'life') mug.setLevel(damp(mug.level, 0.6, 0.25, dt));
                }
                rise = lift;

                const mugTop = MG.position.y + mug.H * 1.48;
                target.set(mugAt.x + 0.2, mugTop + 0.5, mugAt.z);
                const c = Math.cos(aim);
                const s = Math.sin(aim);
                const l = pot.lip;
                tmp.set(target.x - (l.x * c - l.y * s) * PS, target.y - (l.x * s + l.y * c) * PS, target.z);
                const across = lift * lift * lift;
                const up = 1 - Math.pow(1 - lift, 2.4);
                pot.group.position.set(lerp(rest.x, tmp.x, across), lerp(rest.y + (1 - pe) * 5, tmp.y, up), lerp(rest.z, tmp.z, across));
                pot.group.visible = T > 1.15;
                pot.tilt = tilt + Math.sin(T * 9) * 0.004 * lift;
                pot.group.rotation.y = 0;
                pot.update();
                pc.position.set(pot.group.position.x + 0.1, 0.004, pot.group.position.z);
                pc.material.opacity = 0.4 * pe * (1 - lift);

                const sy = MG.position.y + mug.topY() * 1.48;
                if (act < 0 || act < 2.96) held.copy(pot.lipWorld());
                stream.update(dt, held, sy);
                if (stream.landed) mug.setLevel(Math.min(0.96, mug.level + dt * (mug.level < 0.7 ? 0.85 : 0.3)));
                mug.u.uT.value = T;
                mug.u.uAmp.value = damp(mug.u.uAmp.value, stream.landed ? 1 : 0, stream.landed ? 10 : 2.2, dt);
                if (stream.landed) {
                    const q = MG.worldToLocal(tmp.copy(stream.hit)).divideScalar(1.48);
                    const r = mug.surface.scale.x;
                    mug.u.uHit.value.set(q.x / r, q.z / r);
                }
                splash.update(dt, stream.hit, stream.landed, 1.48);

                const steamTarget = T < 1.35 ? 0 : stream.landed ? 0.58 : 1;
                steam.mesh.position.set(mugAt.x, sy + 0.04, mugAt.z);
                steam.update(T, damp(steam.u.a.value, steamTarget, 2.0, dt), camB);
            };

            const place = (cam: THREE.PerspectiveCamera, cx: number, cy: number, pw: number, need: number, pitch: number, yaw: number, look: number, min = 0) => {
                const aspect = W / H;
                cam.aspect = aspect;
                const vis = Math.max(min, need / (pw / H));
                const d = vis / (2 * Math.tan((cam.fov * Math.PI) / 360));
                cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, look + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
                cam.lookAt(0, look, 0);
                cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
            };

            const render = () => {
                const s = S.x / 100;
                R.clear();
                const px = ptr.sx * 0.07;
                const py = ptr.sy * 0.04;
                if (!tall) {
                    place(camA, W * s * 0.5, H * 0.605, W * 0.5, 4.55, 0.42 - py, px, 0.6, 5.75);
                    place(
                        camB,
                        W * (1 + s) * 0.512,
                        H * (0.585 + 0.02 * rise),
                        W * 0.5,
                        5.45 * Math.pow(0.5 / (1 - s), 0.9) * (1 + 0.1 * rise),
                        0.51 - py,
                        px,
                        0.78,
                        lerp(6.95, 7.55, rise)
                    );
                } else {
                    place(camA, W * 0.5, H * 0.245, W, 6.2, 0.42 - py, px, 0.6, 13.0);
                    place(camB, W * 0.5, H * lerp(0.726, 0.756, rise), W, lerp(7.7, 8.7, rise), 0.48 - py, px, 0.78, lerp(15.8, 17.8, rise));
                }
                const q = Math.round((tall ? H : W) * s);
                R.setScissorTest(true);
                if (tall) R.setScissor(0, H - q, W, q);
                else R.setScissor(0, 0, q, H);
                R.render(A, camA);
                if (tall) R.setScissor(0, 0, W, H - q);
                else R.setScissor(q, 0, W - q, H);
                R.clearDepth();
                R.render(B, camB);
                R.setScissorTest(false);
            };

            const api = boot({
                frame,
                renderer: R,
                resize(w, h) {
                    W = w;
                    H = h;
                    tall = w / h < 1;
                },
                update,
                render
            });

            const setHot = (d: DoorName, on: boolean) => {
                if (on) {
                    if (hot !== d) {
                        hot = d;
                        if (d === 'work' && lid.x > 0.8 && codePhase === 'hold') {
                            codePhase = 'erase';
                            codeHold = 0;
                        }
                        if (d === 'life' && act < 0 && T0 > 3) act = 0;
                    }
                } else if (hot === d) {
                    hot = null;
                }
                main.querySelectorAll<HTMLAnchorElement>('a[data-door]').forEach((a) => a.classList.toggle('on', a.dataset.door === hot));
                api.redraw();
            };

            const disposeDoors = doors(main, setHot);

            const onPointerDown = (e: PointerEvent) => {
                if (!tall || (e.target instanceof Element && e.target.closest('a'))) return;
                const r = main.getBoundingClientRect();
                if (e.clientY - r.top > r.height * 0.5 && act < 0 && T0 > 2.5) act = 0;
            };
            main.addEventListener('pointerdown', onPointerDown);

            const onContextLost = (e: Event) => {
                e.preventDefault();
                api.pause();
            };
            canvas.addEventListener('webglcontextlost', onContextLost);

            window.__door = setHot;
            window.__book = chosenBook.slug;
            main.classList.add('ready');

            activeCleanup = () => {
                document.removeEventListener('astro:before-swap', onBeforeSwap);
                canvas.removeEventListener('webglcontextlost', onContextLost);
                main.removeEventListener('pointerdown', onPointerDown);
                disposeDoors();
                ptr.dispose();
                api.dispose();
                disposeObjectTree(A);
                disposeObjectTree(B);
                env.dispose();
                dim.dispose();
                coverTex.dispose();
                spineTex.dispose();
                screen.tex.dispose();
                R.renderLists.dispose();
                R.dispose();
                delete window.__door;
                delete window.__book;
            };
        } catch {
            try {
                R.dispose();
            } catch {
                /* ignore */
            }
            setFallbackCleanup();
        }
    })();
}
