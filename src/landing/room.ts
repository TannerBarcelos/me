import { THREE, mulberry, makeEnv, type CodeTheme, type EnvMap, type MakeEnvOptions, type Vec2Tuple } from './kit';

/* the site's own tokens */
export const SITE = {
    paper: '#f6f5f0',
    paper2: '#ecebe4',
    line: '#d0cdc2',
    ink: '#1a1915',
    muted: '#5d5a52',
    accent: '#8e4914',
    night: '#0d0d0b',
    night2: '#1d1d19',
    nightLine: '#3d3c35',
    cream: '#e6e3d8',
    amber: '#efb369'
} as const;

export const CODE_DARK: CodeTheme = {
    off: '#0a0a08',
    bg: '#131310',
    bg2: '#1b1a15',
    ln: '#57554a',
    dots: ['#8e4914', '#efb369', '#aeaa9e'],
    k: '#efb369',
    s: '#a9bd8b',
    f: '#e9c9a0',
    p: '#c9c5b6',
    c: '#7d7a6c',
    n: '#e08a52',
    v: '#f6f5f0',
    cur: '#efb369'
};

/* value noise table */
const grid = (() => {
    const r = mulberry(5);
    const a = new Float32Array(65536);
    for (let i = 0; i < a.length; i++) a[i] = r();
    return a;
})();

export function weave(rx = 26, ry = 38): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const x = c.getContext('2d')!;
    const im = x.createImageData(64, 64);
    for (let j = 0; j < 64; j++) {
        for (let i = 0; i < 64; i++) {
            const a = (Math.floor(i / 8) + Math.floor(j / 8)) % 2;
            const u = (i % 8) / 8;
            const v = (j % 8) / 8;
            const k = a ? Math.sin(u * 3.14) : Math.sin(v * 3.14);
            const g = 90 + 130 * k + (grid[j * 64 + i] - 0.5) * 50;
            const q = (j * 64 + i) * 4;
            im.data[q] = g;
            im.data[q + 1] = g;
            im.data[q + 2] = g;
            im.data[q + 3] = 255;
        }
    }
    x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
}

export const cloth = (color: THREE.ColorRepresentation, o: { rx?: number; ry?: number } = {}): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.92, bumpMap: weave(o.rx, o.ry), bumpScale: 0.7 });

export const stone = (color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, ...o });

export function daylight(renderer: THREE.WebGLRenderer, o: MakeEnvOptions = {}): EnvMap {
    return makeEnv(renderer, {
        top: '#fffdf8',
        mid: '#ece6da',
        bottom: '#8a7460',
        gain: 0.8,
        boxes: [
            { at: [-8, 6, 3], w: 5, h: 7, i: 6, color: '#fff7ea' },
            { at: [7, 4, 6], w: 2, h: 7, i: 2.4, color: '#fff1de' },
            { at: [0, 9, -4], w: 8, h: 2, i: 2.5 }
        ],
        ...o
    });
}

export interface MakeWindowOptions {
    dist?: number;
    w?: number;
    h?: number;
    cols?: number;
    rows?: number;
    bar?: number;
    rot?: number;
    off?: Vec2Tuple;
    leaves?: boolean;
    pane?: boolean;
}

export interface WindowApi {
    group: THREE.Group;
    sway: (t: number) => void;
}

/* window: a wall with a hole and glazing bars, standing between the sun and the room */
export function makeWindow(
    scene: THREE.Scene,
    light: THREE.DirectionalLight,
    { dist = 0.55, w = 7, h = 7, cols = 3, rows = 3, bar = 0.16, rot = 0, off = [0, 0], leaves = true, pane = true }: MakeWindowOptions = {}
): WindowApi {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const add = (bw: number, bh: number, x: number, y: number) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.05), m);
        b.position.set(x + off[0], y + off[1], 0);
        b.castShadow = true;
        g.add(b);
    };
    const X = 30;
    if (pane) {
        add(X, X, 0, h / 2 + X / 2);
        add(X, X, 0, -h / 2 - X / 2);
        add(X, h, -w / 2 - X / 2, 0);
        add(X, h, w / 2 + X / 2, 0);
        for (let i = 1; i < cols; i++) add(bar, h, -w / 2 + (w * i) / cols, 0);
        for (let j = 1; j < rows; j++) add(w, bar, 0, -h / 2 + (h * j) / rows);
    }
    const lv: THREE.Group[] = [];
    if (leaves) {
        const r = mulberry(21);
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.quadraticCurveTo(0.2, 0.22, 0, 0.78);
        s.quadraticCurveTo(-0.2, 0.22, 0, 0);
        const lg = new THREE.ShapeGeometry(s, 8);
        const dm = m.clone();
        dm.side = THREE.DoubleSide;
        for (let b = 0; b < 4; b++) {
            const br = new THREE.Group();
            br.position.set(w * (0.16 + b * 0.12) + off[0], h * (0.5 - 0.02 * b) + off[1], 0.3);
            br.rotation.z = 2.7 + b * 0.34;
            for (let i = 0; i < 9; i++) {
                const q = new THREE.Mesh(lg, dm);
                q.castShadow = true;
                q.position.set(i % 2 ? 0.06 : -0.06, 0.25 + i * 0.24, 0);
                q.rotation.z = (i % 2 ? -1 : 1) * (0.7 + r() * 0.3);
                q.scale.setScalar(0.9 - i * 0.05);
                br.add(q);
            }
            const st = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 2.5).translate(0, 1.2, 0), dm);
            st.castShadow = true;
            br.add(st);
            g.add(br);
            lv.push(br);
        }
    }
    const p = light.position;
    const t = light.target.position;
    g.position.lerpVectors(t, p, dist);
    g.lookAt(p);
    g.rotateZ(rot);
    scene.add(g);
    g.traverse((o) => {
        o.frustumCulled = false;
    });
    return {
        group: g,
        sway(T: number) {
            lv.forEach((b, i) => {
                b.rotation.z = 2.7 + i * 0.34 + Math.sin(T * 0.7 + i) * 0.035;
            });
        }
    };
}
