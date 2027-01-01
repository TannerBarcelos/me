import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { THREE, RoundedBoxGeometry };

declare global {
    interface Window {
        __test?: boolean;
        __dpr?: number;
        __sim?: (seconds: number) => number;
        __ready?: boolean;
        __door?: (door: DoorName, on: boolean, clicked?: boolean) => void;
        __book?: string;
        __bookIndex?: number;
        __mountTwoThemesLanding?: () => void;
    }
}

export type DoorName = 'work' | 'life';
export type Vec3Tuple = [number, number, number];
export type Vec2Tuple = [number, number];

export type CodeTokenKind = 'k' | 's' | 'f' | 'p' | 'c' | 'n' | 'v';
export type CodeToken = readonly [CodeTokenKind, string];
export type CodeLine = readonly CodeToken[];

export interface CodeTheme {
    off?: string;
    bg: string;
    bg2?: string;
    ln: string;
    dots: readonly [string, string, string];
    k: string;
    s: string;
    f: string;
    p: string;
    c: string;
    n: string;
    v: string;
    cur: string;
}

/* ---------- maths ---------- */
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const seg = (t: number, a: number, b: number): number => clamp((t - a) / (b - a));
export const smooth = (x: number): number => x * x * (3 - 2 * x);
export const outCubic = (x: number): number => 1 - Math.pow(1 - x, 3);
export const outQuint = (x: number): number => 1 - Math.pow(1 - x, 5);
export const inCubic = (x: number): number => x * x * x;
export const inOut = (x: number): number => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const outBack = (x: number, s = 1.4): number => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
export const damp = (a: number, b: number, k: number, dt: number): number => lerp(a, b, 1 - Math.exp(-k * dt));
export const fall = (x: number): number => (x < 0.72 ? Math.pow(x / 0.72, 2) : 1 - 0.045 * Math.sin(((x - 0.72) / 0.28) * Math.PI));

export class Spring {
    x: number;
    v = 0;
    to: number;
    k: number;
    c: number;

    constructor(x = 0, k = 120, c = 16) {
        this.x = x;
        this.to = x;
        this.k = k;
        this.c = c;
    }

    step(dt: number): number {
        if (dt <= 0) return this.x;
        const n = Math.max(1, Math.ceil(dt / 0.008));
        const h = dt / n;
        for (let i = 0; i < n; i++) {
            this.v += (this.k * (this.to - this.x) - this.c * this.v) * h;
            this.x += this.v * h;
        }
        return this.x;
    }
}

/* ---------- boot ---------- */
export interface MakeRendererOptions {
    alpha?: boolean;
    shadows?: boolean;
    tone?: THREE.ToneMapping;
    exposure?: number;
    pcf?: boolean;
}

export function makeRenderer(
    canvas: HTMLCanvasElement,
    { alpha = true, shadows = true, tone = THREE.NeutralToneMapping, exposure = 1, pcf = false }: MakeRendererOptions = {}
): THREE.WebGLRenderer {
    const r = new THREE.WebGLRenderer({
        canvas,
        alpha,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: Boolean(window.__test)
    });
    r.toneMapping = tone;
    r.toneMappingExposure = exposure;
    r.localClippingEnabled = true;
    r.shadowMap.enabled = shadows;
    r.shadowMap.type = pcf ? THREE.PCFShadowMap : THREE.VSMShadowMap;
    r.setClearColor(0, 0);
    return r;
}

export interface BootOptions {
    frame: HTMLElement;
    renderer: THREE.WebGLRenderer;
    resize: (w: number, h: number) => void;
    update: (dt: number, t: number) => void;
    render: () => void;
    settle?: number;
}

export interface BootHandle {
    now: () => number;
    redraw: () => void;
    pause: () => void;
    dispose: () => void;
}

export function boot({ frame, renderer, resize, update, render, settle = 14 }: BootOptions): BootHandle {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const manual = Boolean(window.__test);
    let T = 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    let disposed = false;
    let settled = !reduced || manual;

    const step = (dt: number) => {
        if (disposed) return;
        T += dt;
        update(dt, T);
    };

    const size = () => {
        if (disposed) return;
        const w = frame.clientWidth;
        const h = frame.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(window.__dpr || window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        resize(w, h);
        if (settled && (manual || reduced)) {
            update(0, T);
            render();
        }
    };

    const tick = (now: number) => {
        if (disposed) {
            raf = 0;
            return;
        }
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        step(dt);
        render();
    };

    const play = (on: boolean) => {
        if (disposed || manual || reduced) return;
        if (on && !raf) {
            last = performance.now();
            raf = requestAnimationFrame(tick);
        }
        if (!on && raf) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
    };

    const ro = new ResizeObserver(size);
    ro.observe(frame);
    size();

    if (reduced && !manual) {
        for (let i = 0; i < settle * 60; i++) step(1 / 60);
        settled = true;
        render();
    }

    const io = new IntersectionObserver(
        (entries) => {
            if (disposed || entries.length === 0) return;
            visible = entries[entries.length - 1].isIntersecting;
            play(visible && !document.hidden);
        },
        { threshold: 0.15 }
    );
    io.observe(frame);

    const onVisibility = () => play(visible && !document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    window.__sim = (s: number) => {
        if (disposed) return T;
        const n = Math.round(s * 60);
        for (let i = 0; i < n; i++) step(1 / 60);
        render();
        return T;
    };
    window.__ready = true;

    return {
        now: () => T,
        redraw: () => {
            if (disposed) return;
            if (reduced) {
                for (let i = 0; i < 240; i++) step(1 / 60);
                render();
            }
        },
        pause: () => {
            if (raf) {
                cancelAnimationFrame(raf);
                raf = 0;
            }
        },
        dispose: () => {
            if (disposed) return;
            disposed = true;
            if (raf) {
                cancelAnimationFrame(raf);
                raf = 0;
            }
            ro.disconnect();
            io.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            delete window.__sim;
            delete window.__ready;
        }
    };
}

export interface PointerTracker {
    x: number;
    y: number;
    sx: number;
    sy: number;
    step: (dt: number) => void;
    dispose: () => void;
}

export function pointer(frame: HTMLElement): PointerTracker {
    const p: PointerTracker = {
        x: 0,
        y: 0,
        sx: 0,
        sy: 0,
        step(dt: number) {
            p.sx = damp(p.sx, p.x, 5, dt);
            p.sy = damp(p.sy, p.y, 5, dt);
        },
        dispose() {
            /* assigned below when listeners are bound */
        }
    };

    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
        const onMove = (e: PointerEvent) => {
            const r = frame.getBoundingClientRect();
            if (!r.width || !r.height) return;
            p.x = (2 * (e.clientX - r.left)) / r.width - 1;
            p.y = (2 * (e.clientY - r.top)) / r.height - 1;
        };
        const onLeave = () => {
            p.x = 0;
            p.y = 0;
        };
        frame.addEventListener('pointermove', onMove);
        frame.addEventListener('pointerleave', onLeave);
        p.dispose = () => {
            frame.removeEventListener('pointermove', onMove);
            frame.removeEventListener('pointerleave', onLeave);
        };
    }

    return p;
}

export function doors(frame: ParentNode, on: (door: DoorName, active: boolean, clicked?: boolean) => void): () => void {
    const cleanups: Array<() => void> = [];
    for (const el of frame.querySelectorAll<HTMLAnchorElement>('[data-door]')) {
        const raw = el.dataset.door;
        if (raw !== 'work' && raw !== 'life') continue;
        const s: DoorName = raw;
        const onEnter = (e: PointerEvent) => {
            if (e.pointerType !== 'touch') on(s, true);
        };
        const onLeave = (e: PointerEvent) => {
            if (e.pointerType !== 'touch') on(s, false);
        };
        const onFocus = () => {
            if (el.matches(':focus-visible')) on(s, true);
        };
        const onBlur = () => on(s, false);
        const onClick = (e: MouseEvent) => {
            if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                on(s, true, true);
            }
        };
        el.addEventListener('pointerenter', onEnter);
        el.addEventListener('pointerleave', onLeave);
        el.addEventListener('focus', onFocus);
        el.addEventListener('blur', onBlur);
        el.addEventListener('click', onClick);
        cleanups.push(() => {
            el.removeEventListener('pointerenter', onEnter);
            el.removeEventListener('pointerleave', onLeave);
            el.removeEventListener('focus', onFocus);
            el.removeEventListener('blur', onBlur);
            el.removeEventListener('click', onClick);
        });
    }
    return () => {
        for (const fn of cleanups) fn();
    };
}

/* ---------- cleanup ---------- */
const TEXTURE_MATERIAL_KEYS = [
    'map',
    'alphaMap',
    'aoMap',
    'bumpMap',
    'clearcoatMap',
    'clearcoatNormalMap',
    'clearcoatRoughnessMap',
    'displacementMap',
    'emissiveMap',
    'envMap',
    'lightMap',
    'metalnessMap',
    'normalMap',
    'roughnessMap',
    'sheenColorMap',
    'sheenRoughnessMap',
    'specularColorMap',
    'specularIntensityMap',
    'thicknessMap',
    'transmissionMap'
] as const;

export function disposeObjectTree(root: THREE.Object3D): void {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    const collectMaterial = (mat: THREE.Material) => {
        if (materials.has(mat)) return;
        materials.add(mat);
        const record = mat as unknown as Record<string, unknown>;
        for (const key of TEXTURE_MATERIAL_KEYS) {
            const val = record[key];
            if (val instanceof THREE.Texture) textures.add(val);
        }
        if (mat instanceof THREE.ShaderMaterial && mat.uniforms) {
            for (const uniform of Object.values(mat.uniforms)) {
                if (uniform && uniform.value instanceof THREE.Texture) {
                    textures.add(uniform.value);
                }
            }
        }
    };

    root.traverse((obj) => {
        const meshLike = obj as THREE.Mesh;
        if (meshLike.geometry instanceof THREE.BufferGeometry) {
            geometries.add(meshLike.geometry);
        }
        if (meshLike.material) {
            if (Array.isArray(meshLike.material)) {
                for (const mat of meshLike.material) collectMaterial(mat);
            } else {
                collectMaterial(meshLike.material);
            }
        }
    });

    for (const tex of textures) tex.dispose();
    for (const mat of materials) mat.dispose();
    for (const geo of geometries) geo.dispose();
}

/* ---------- light ---------- */
export interface EnvBox {
    at: Vec3Tuple;
    w: number;
    h: number;
    i: number;
    color?: string;
}

export interface MakeEnvOptions {
    top?: string;
    mid?: string;
    bottom?: string;
    gain?: number;
    boxes?: EnvBox[];
}

export interface EnvMap {
    texture: THREE.Texture;
    dispose: () => void;
}

export function makeEnv(
    renderer: THREE.WebGLRenderer,
    { top = '#ffffff', mid = '#bbbbbb', bottom = '#555555', gain = 1, boxes = [] }: MakeEnvOptions = {}
): EnvMap {
    const s = new THREE.Scene();
    const c = (k: string) => new THREE.Color(k);
    s.add(
        new THREE.Mesh(
            new THREE.SphereGeometry(20, 48, 32),
            new THREE.ShaderMaterial({
                side: THREE.BackSide,
                uniforms: {
                    a: { value: c(top) },
                    b: { value: c(mid) },
                    d: { value: c(bottom) },
                    g: { value: gain }
                },
                vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
                fragmentShader:
                    'varying vec3 p;uniform vec3 a,b,d;uniform float g;void main(){float y=p.y;vec3 c=y>0.?mix(b,a,smoothstep(0.,.9,y)):mix(b,d,smoothstep(0.,.7,-y));gl_FragColor=vec4(c*g,1.);}'
            })
        )
    );
    for (const b of boxes) {
        const m = new THREE.Mesh(
            new THREE.PlaneGeometry(b.w, b.h),
            new THREE.MeshBasicMaterial({ color: c(b.color || '#fff').multiplyScalar(b.i), side: THREE.DoubleSide })
        );
        m.position.set(...b.at);
        m.lookAt(0, 0, 0);
        s.add(m);
    }
    const pm = new THREE.PMREMGenerator(renderer);
    const t = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;
    const rt = pm.fromScene(s, 0.012);
    renderer.toneMapping = t;
    pm.dispose();
    disposeObjectTree(s);
    return {
        texture: rt.texture,
        dispose: () => rt.dispose()
    };
}

export interface SunOptions {
    color?: string;
    i?: number;
    at?: Vec3Tuple;
    size?: number;
    radius?: number;
    map?: number;
    bias?: number;
    target?: Vec3Tuple;
}

export function sun(
    scene: THREE.Scene,
    { color = '#fff', i = 3, at = [-3, 6, 4], size = 4, radius = 5, map = 1024, bias = -0.0006, target = [0, 0, 0] }: SunOptions = {}
): THREE.DirectionalLight {
    const l = new THREE.DirectionalLight(color, i);
    l.position.set(...at);
    l.target.position.set(...target);
    l.castShadow = true;
    l.shadow.mapSize.set(map, map);
    l.shadow.radius = radius;
    l.shadow.blurSamples = 20;
    l.shadow.bias = bias;
    l.shadow.normalBias = 0.02;
    Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 24 });
    scene.add(l, l.target);
    return l;
}

export function shadowFloor(scene: THREE.Scene, color: THREE.ColorRepresentation, opacity: number, size = 30): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ color, opacity }));
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    scene.add(m);
    return m;
}

/* soft contact blob so objects sit rather than float */
function makeBlobTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.45, 'rgba(255,255,255,.62)');
    r.addColorStop(0.75, 'rgba(255,255,255,.16)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
}

export function contact(color: THREE.ColorRepresentation, w: number, d: number, opacity = 0.5): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
    const blobTex = makeBlobTexture();
    const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({
            color,
            alphaMap: null,
            map: blobTex,
            transparent: true,
            opacity,
            depthWrite: false,
            toneMapped: false
        })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.004;
    m.renderOrder = -1;
    return m;
}

/* ---------- materials ---------- */
export const paint = (color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.18, ...o });

export const ceramic = (color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, ...o });

export const metal = (color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial =>
    new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.32, ...o });

export interface GlassOptions {
    tint?: string;
    base?: number;
    edge?: number;
    power?: number;
    env?: number;
}

export function glass({ tint = '#ffffff', base = 0.06, edge = 0.8, power = 2.4, env = 1.6 }: GlassOptions = {}): THREE.MeshPhysicalMaterial {
    const m = new THREE.MeshPhysicalMaterial({
        color: tint,
        roughness: 0.03,
        transparent: true,
        side: THREE.DoubleSide,
        envMapIntensity: env,
        depthWrite: false
    });
    m.forceSinglePass = false;
    m.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
      float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),${power.toFixed(2)});
      float sp=max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b));
      diffuseColor.a=clamp(mix(${base.toFixed(3)},${edge.toFixed(3)},fr)+sp*.85,0.,1.);
      #include <opaque_fragment>`
        );
    };
    return m;
}

export function mesh<G extends THREE.BufferGeometry, M extends THREE.Material>(g: G, m: M, cast = true, recv = true): THREE.Mesh<G, M> {
    const o = new THREE.Mesh(g, m);
    o.castShadow = cast;
    o.receiveShadow = recv;
    return o;
}

/* ---------- lathe profiles ---------- */
function curve(pts: readonly Vec2Tuple[], n: number): THREE.Vector2[] {
    return new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(p[0], p[1]))).getPoints(n);
}

function radiusOf(points: readonly THREE.Vector2[]): (y: number) => number {
    return (y: number) => {
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1];
            const b = points[i];
            if (y >= a.y && y <= b.y) return lerp(a.x, b.x, (y - a.y) / (b.y - a.y || 1));
        }
        return y < points[0].y ? points[0].x : points[points.length - 1].x;
    };
}

export interface TubeOptions {
    seg?: number;
    round?: number;
    taper?: ((u: number) => number) | null;
}

export function tube(pts: readonly Vec3Tuple[], rx: number, ry: number, { seg: n = 48, round = 20, taper = null }: TubeOptions = {}): THREE.BufferGeometry {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const pos: number[] = [];
    const idx: number[] = [];
    const uv: number[] = [];
    for (let i = 0; i <= n; i++) {
        const u = i / n;
        const p = c.getPointAt(u);
        const t = c.getTangentAt(u);
        const nrm = new THREE.Vector3(-t.y, t.x, 0).normalize();
        const bi = new THREE.Vector3(0, 0, 1);
        const k = taper ? taper(u) : 1;
        for (let j = 0; j <= round; j++) {
            const a = (j / round) * Math.PI * 2;
            const v = p
                .clone()
                .addScaledVector(nrm, Math.cos(a) * rx * k)
                .addScaledVector(bi, Math.sin(a) * ry * k);
            pos.push(v.x, v.y, v.z);
            uv.push(u, j / round);
        }
    }
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < round; j++) {
            const a = i * (round + 1) + j;
            const b = a + round + 1;
            idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    // weld the seam normals
    const N = g.attributes.normal;
    for (let i = 0; i <= n; i++) {
        const a = i * (round + 1);
        const b = a + round;
        const x = N.getX(a) + N.getX(b);
        const y = N.getY(a) + N.getY(b);
        const z = N.getZ(a) + N.getZ(b);
        const l = Math.hypot(x, y, z) || 1;
        N.setXYZ(a, x / l, y / l, z / l);
        N.setXYZ(b, x / l, y / l, z / l);
    }
    return g;
}

/* ---------- coffee surface with ripples ---------- */
export interface CoffeeSurfaceUniforms {
    uT: { value: number };
    uHit: { value: THREE.Vector2 };
    uAmp: { value: number };
    uCrema: { value: THREE.Color };
}

export interface CoffeeSurfaceOptions {
    color?: string;
    crema?: string;
    rough?: number;
}

export function coffeeSurface({ color = '#2a0d04', crema = '#9a4d16', rough = 0.06 }: CoffeeSurfaceOptions = {}): THREE.Mesh<
    THREE.CircleGeometry,
    THREE.MeshPhysicalMaterial
> {
    const u: CoffeeSurfaceUniforms = {
        uT: { value: 0 },
        uHit: { value: new THREE.Vector2() },
        uAmp: { value: 0 },
        uCrema: { value: new THREE.Color(crema) }
    };
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.7, clearcoatRoughness: 0.03, envMapIntensity: 0.6 });
    m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vLp;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vLp;uniform float uT,uAmp;uniform vec2 uHit;uniform vec3 uCrema;uniform mat3 normalMatrix;')
            .replace(
                '#include <color_fragment>',
                `#include <color_fragment>
        float rr=length(vLp.xz);
        float sw=sin(atan(vLp.z,vLp.x)*3.+rr*9.-uT*1.4)*.5+.5;
        float cr=smoothstep(.74,1.,rr)*.85+uAmp*.55*smoothstep(.45,0.,length(vLp.xz-uHit))*(.6+.4*sw);
        diffuseColor.rgb=mix(diffuseColor.rgb,uCrema,clamp(cr,0.,1.));`
            )
            .replace(
                '#include <normal_fragment_maps>',
                `#include <normal_fragment_maps>
        vec2 dd=vLp.xz-uHit;float d=length(dd)+1e-4;
        float w=(uAmp*.42)*cos(d*26.-uT*17.)*exp(-d*1.5)+.018*cos(d*9.-uT*2.2);
        normal=normalize(normal-normalMatrix*vec3(dd.x/d,0.,dd.y/d)*w);`
            );
    };
    const o = mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), m, false, true);
    o.userData.u = u;
    return o;
}

/* ---------- mug ---------- */
export interface MakeMugOptions {
    glaze: THREE.Material;
    inside?: THREE.Material;
    stripe?: THREE.Material;
    stripeY?: readonly Vec2Tuple[];
    saucer?: THREE.Material;
    coffee?: CoffeeSurfaceOptions;
    shape?: 'diner' | 'round';
}

export interface MugApi {
    group: THREE.Group;
    H: number;
    surface: THREE.Mesh<THREE.CircleGeometry, THREE.MeshPhysicalMaterial>;
    u: CoffeeSurfaceUniforms;
    level: number;
    yAt: (l: number) => number;
    setLevel: (l: number) => void;
    topY: () => number;
}

export function makeMug({
    glaze,
    inside,
    stripe,
    stripeY = [
        [0.66, 0.7],
        [0.735, 0.755]
    ],
    saucer,
    coffee = {},
    shape = 'diner'
}: MakeMugOptions): MugApi {
    const g = new THREE.Group();
    const shapes: Record<'diner' | 'round', { out: Vec2Tuple[]; inn: Vec2Tuple[]; h: Vec2Tuple[]; hr: Vec2Tuple }> = {
        diner: {
            out: [
                [0, 0],
                [0.3, 0],
                [0.355, 0.012],
                [0.372, 0.05],
                [0.362, 0.14],
                [0.345, 0.32],
                [0.342, 0.5],
                [0.355, 0.68],
                [0.378, 0.82],
                [0.39, 0.9],
                [0.386, 0.935],
                [0.366, 0.95]
            ],
            inn: [
                [0.366, 0.95],
                [0.345, 0.935],
                [0.335, 0.88],
                [0.318, 0.74],
                [0.296, 0.5],
                [0.288, 0.3],
                [0.262, 0.16],
                [0.19, 0.1],
                [0, 0.095]
            ],
            h: [
                [0.335, 0.74],
                [0.46, 0.8],
                [0.59, 0.74],
                [0.625, 0.58],
                [0.58, 0.38],
                [0.46, 0.25],
                [0.3, 0.2]
            ],
            hr: [0.05, 0.072]
        },
        round: {
            out: [
                [0, 0],
                [0.2, 0],
                [0.25, 0.02],
                [0.27, 0.05],
                [0.36, 0.14],
                [0.45, 0.3],
                [0.49, 0.5],
                [0.5, 0.66],
                [0.498, 0.72],
                [0.482, 0.735]
            ],
            inn: [
                [0.482, 0.735],
                [0.464, 0.725],
                [0.458, 0.66],
                [0.44, 0.48],
                [0.4, 0.32],
                [0.31, 0.18],
                [0.2, 0.115],
                [0, 0.1]
            ],
            h: [
                [0.46, 0.62],
                [0.6, 0.69],
                [0.73, 0.62],
                [0.75, 0.46],
                [0.66, 0.3],
                [0.52, 0.22],
                [0.4, 0.2]
            ],
            hr: [0.042, 0.058]
        }
    };
    const spec = shapes[shape];
    const out = curve(spec.out, 64);
    const inn = curve(spec.inn, 48);
    const H = spec.inn[0][1];
    g.add(mesh(new THREE.LatheGeometry(out, 96), glaze));
    const im = (inside || glaze).clone();
    im.side = THREE.DoubleSide;
    g.add(mesh(new THREE.LatheGeometry(inn, 96), im, false));
    const handle = mesh(
        tube(
            spec.h.map((p): Vec3Tuple => [p[0], p[1], 0]),
            spec.hr[0],
            spec.hr[1],
            { taper: (u) => 1 + 0.28 * Math.pow(Math.abs(u * 2 - 1), 4) }
        ),
        glaze
    );
    g.add(handle);
    const ro = radiusOf(out.slice(6));
    if (stripe) {
        for (const [a, b] of stripeY) {
            const p: THREE.Vector2[] = [];
            for (let i = 0; i <= 8; i++) {
                const y = lerp(a, b, i / 8);
                p.push(new THREE.Vector2(ro(y) + 0.0025, y));
            }
            g.add(mesh(new THREE.LatheGeometry(p, 96), stripe, false));
        }
    }
    if (saucer) {
        const s = mesh(
            new THREE.LatheGeometry(
                curve(
                    [
                        [0, 0],
                        [0.34, 0],
                        [0.38, 0.02],
                        [0.6, 0.07],
                        [0.74, 0.115],
                        [0.765, 0.125],
                        [0.76, 0.142],
                        [0.6, 0.1],
                        [0.42, 0.055],
                        [0.36, 0.045],
                        [0, 0.045]
                    ],
                    64
                ),
                96
            ),
            saucer
        );
        s.position.y = -0.05;
        g.add(s);
        g.userData.saucer = s;
    }
    const inner = radiusOf([...inn].reverse());
    const cof = coffeeSurface(coffee);
    g.add(cof);
    const api: MugApi = {
        group: g,
        H,
        surface: cof,
        u: cof.userData.u as CoffeeSurfaceUniforms,
        level: 0,
        yAt: (l) => lerp(0.11, H - 0.045, l),
        setLevel(l) {
            api.level = l;
            const y = api.yAt(l);
            const r = inner(y);
            cof.position.y = y;
            cof.scale.set(r, 1, r);
            cof.visible = l > 0.002;
        },
        topY: () => api.yAt(api.level)
    };
    api.setLevel(0);
    return api;
}

/* ---------- pot with a real, level liquid ---------- */
export interface MakePotOptions {
    glassMat: THREE.Material;
    collar?: THREE.Material;
    handle: THREE.Material;
    rimMat?: THREE.Material;
    coffeeCol?: string;
    coffeeTop?: string;
    kind?: 'decanter' | 'enamel';
    bodyMat?: THREE.Material;
}

export interface PotApi {
    group: THREE.Group;
    lip: THREE.Vector3;
    V: number;
    tilt: number;
    body: THREE.Mesh;
    parts: { col: THREE.Mesh; rim: THREE.Mesh; lf: THREE.Mesh; lb: THREE.Mesh };
    pourAngle: (V: number) => number;
    lipWorld: () => THREE.Vector3;
    update: () => void;
}

export function mulberry(a: number): () => number {
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function makePot({
    glassMat,
    collar,
    handle,
    rimMat,
    coffeeCol = '#2a0c03',
    coffeeTop = '#6b2c0b',
    kind = 'decanter',
    bodyMat
}: MakePotOptions): PotApi {
    const g = new THREE.Group();
    const en = kind === 'enamel';
    const prof = en
        ? curve(
              [
                  [0, 0],
                  [0.6, 0],
                  [0.69, 0.03],
                  [0.71, 0.1],
                  [0.69, 0.3],
                  [0.63, 0.6],
                  [0.56, 0.9],
                  [0.5, 1.12],
                  [0.475, 1.25],
                  [0.485, 1.35],
                  [0.5, 1.43]
              ],
              80
          )
        : curve(
              [
                  [0, 0],
                  [0.5, 0],
                  [0.63, 0.02],
                  [0.735, 0.1],
                  [0.79, 0.26],
                  [0.79, 0.42],
                  [0.735, 0.62],
                  [0.62, 0.82],
                  [0.49, 0.98],
                  [0.415, 1.1],
                  [0.4, 1.2],
                  [0.42, 1.32],
                  [0.475, 1.43]
              ],
              80
          );
    const rimY = 1.43;
    const spout = <G extends THREE.BufferGeometry>(geo: G, amt = 0.17): G => {
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i);
            const y = p.getY(i);
            const z = p.getZ(i);
            const r = Math.hypot(x, z);
            if (y < 1.14 || r < 0.2) continue;
            const a = Math.atan2(z, -x);
            const k = Math.exp(-a * a * 7) * smooth(seg(y, 1.14, 1.43));
            const nr = r + amt * k;
            p.setXYZ(i, (x / r) * nr, y + 0.03 * k, (z / r) * nr * (1 - 0.25 * k));
        }
        geo.computeVertexNormals();
        return geo;
    };

    const body = mesh(spout(new THREE.LatheGeometry(prof, 128)), bodyMat || glassMat, true, false);
    body.renderOrder = 4;
    g.add(body);

    const rim = mesh(
        spout(new THREE.TorusGeometry(0.475, 0.014, 10, 128).rotateX(Math.PI / 2).translate(0, rimY, 0)),
        rimMat || glassMat,
        false,
        false
    );
    rim.renderOrder = 5;
    g.add(rim);

    const col = mesh(
        new THREE.LatheGeometry(
            en
                ? curve(
                      [
                          [0.49, 1.42],
                          [0.46, 1.47],
                          [0.34, 1.56],
                          [0.18, 1.62],
                          [0.08, 1.64],
                          [0.06, 1.68],
                          [0.1, 1.72],
                          [0.105, 1.77],
                          [0.06, 1.815],
                          [0, 1.82]
                      ],
                      40
                  )
                : curve(
                      [
                          [0.44, 1.04],
                          [0.475, 1.05],
                          [0.478, 1.12],
                          [0.455, 1.2],
                          [0.43, 1.215],
                          [0.415, 1.2]
                      ],
                      30
                  ),
            96
        ),
        collar || handle
    );
    g.add(col);

    const handlePts: Vec3Tuple[] = en
        ? [
              [0.48, 1.2, 0],
              [0.66, 1.3, 0],
              [0.9, 1.26, 0],
              [1.06, 1.06, 0],
              [1.08, 0.78, 0],
              [0.98, 0.5, 0],
              [0.8, 0.34, 0],
              [0.62, 0.3, 0]
          ]
        : [
              [0.44, 1.13, 0],
              [0.6, 1.2, 0],
              [0.84, 1.235, 0],
              [1.0, 1.17, 0],
              [1.05, 1.0, 0],
              [1.045, 0.78, 0],
              [1.0, 0.5, 0],
              [0.965, 0.36, 0]
          ];
    const hg = tube(handlePts, 0.058, 0.1, {
        seg: 64,
        taper: (u) => (u > 0.97 ? Math.sqrt(1 - Math.pow((u - 0.97) / 0.03, 2) * 0.98) : 1 + 0.12 * Math.sin(u * 9) * (u > 0.5 ? 1 : 0))
    });
    g.add(mesh(hg, handle));

    const lp = en
        ? curve(
              [
                  [0, 0.03],
                  [0.58, 0.03],
                  [0.66, 0.08],
                  [0.66, 0.3],
                  [0.6, 0.6],
                  [0.53, 0.9],
                  [0.47, 1.12],
                  [0.445, 1.25],
                  [0.455, 1.35],
                  [0.47, 1.43]
              ],
              70
          )
        : curve(
              [
                  [0, 0.03],
                  [0.48, 0.03],
                  [0.6, 0.05],
                  [0.7, 0.12],
                  [0.755, 0.27],
                  [0.755, 0.42],
                  [0.702, 0.61],
                  [0.59, 0.805],
                  [0.462, 0.965],
                  [0.388, 1.09],
                  [0.374, 1.2],
                  [0.394, 1.32],
                  [0.445, 1.43]
              ],
              70
          );
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const lg = new THREE.LatheGeometry(lp, 96);
    const front = new THREE.MeshPhysicalMaterial({
        color: coffeeCol,
        roughness: 0.14,
        clearcoat: 0.6,
        clearcoatRoughness: 0.05,
        envMapIntensity: 0.55,
        clippingPlanes: [plane],
        alphaToCoverage: true,
        side: THREE.FrontSide
    });
    const back = new THREE.MeshBasicMaterial({
        color: coffeeTop,
        clippingPlanes: [plane],
        alphaToCoverage: true,
        side: THREE.BackSide
    });
    const lf = mesh(lg, front, false, false);
    const lb = mesh(lg, back, false, false);
    lb.renderOrder = 1;
    lf.renderOrder = 2;
    if (!en) g.add(lb, lf);

    const rad = radiusOf(lp.slice(3));
    const pts: Vec2Tuple[] = [];
    const rng = mulberry(7);
    while (pts.length < 900) {
        const y = 0.03 + rng() * 1.4;
        const x = (rng() * 2 - 1) * 0.76;
        const z = (rng() * 2 - 1) * 0.76;
        if (Math.hypot(x, z) < rad(y)) pts.push([x, y]);
    }
    const levelAt = (th: number, V: number): number => {
        const s = Math.sin(th);
        const c = Math.cos(th);
        const h = pts.map((p) => p[0] * s + p[1] * c).sort((a, b) => a - b);
        return h[clamp(Math.floor(V * h.length), 0, h.length - 1)];
    };
    const lip = new THREE.Vector3(-0.645, rimY + 0.03, 0);
    const lipH = (th: number): number => lip.x * Math.sin(th) + lip.y * Math.cos(th);
    const cache = new Map<number, number>();
    const pourAngle = (V: number): number => {
        const k = Math.round(V * 60);
        const cached = cache.get(k);
        if (cached !== undefined) return cached;
        let a = 0.2;
        let b = 1.75;
        for (let i = 0; i < 12; i++) {
            const m = (a + b) / 2;
            if (levelAt(m, k / 60) >= lipH(m) - 0.01) b = m;
            else a = m;
        }
        cache.set(k, b);
        return b;
    };

    const wp = new THREE.Vector3();
    let lastTilt = Number.NaN;
    let lastVol = Number.NaN;
    let lastLevel = 0;

    const api: PotApi = {
        group: g,
        lip,
        V: 0.62,
        tilt: 0,
        body,
        parts: { col, rim, lf, lb },
        pourAngle,
        lipWorld: () => g.localToWorld(wp.copy(lip)),
        update() {
            g.rotation.z = api.tilt;
            g.updateMatrixWorld(true);
            const sc = g.getWorldScale(wp).x;
            const y = g.getWorldPosition(wp).y;
            if (lastTilt !== api.tilt || lastVol !== api.V) {
                lastLevel = levelAt(api.tilt, api.V);
                lastTilt = api.tilt;
                lastVol = api.V;
            }
            plane.constant = y + sc * lastLevel;
        }
    };
    return api;
}

/* ---------- stream: a falling ribbon with a head and a tail ---------- */
export interface MakeStreamOptions {
    r0?: number;
    rings?: number;
    round?: number;
    g?: number;
}

export interface StreamApi {
    mesh: THREE.Mesh;
    hit: THREE.Vector3;
    vel: { x: number; y: number; z: number };
    readonly landed: boolean;
    start: () => void;
    stop: () => void;
    fall: (y0: number, y1: number) => number;
    update: (dt: number, p: THREE.Vector3 | null, yHit: number, scale?: number) => void;
}

export function makeStream(mat: THREE.Material, { r0 = 0.062, rings = 36, round = 14, g = 9.8 }: MakeStreamOptions = {}): StreamApi {
    const geo = new THREE.BufferGeometry();
    const P = new Float32Array((rings + 1) * (round + 1) * 3);
    const idx: number[] = [];
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3));
    for (let i = 0; i < rings; i++) {
        for (let j = 0; j < round; j++) {
            const a = i * (round + 1) + j;
            const b = a + round + 1;
            idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    geo.setIndex(idx);
    const m = mesh(geo, mat, true, false);
    m.frustumCulled = false;
    m.visible = false;

    let on = -1;
    let off = -1;
    let t = 0;
    const from = new THREE.Vector3();
    let hitY = 0;
    const hit = new THREE.Vector3();
    let landed = false;
    const vx = { x: -0.34, z: 0, y: -0.35 };

    const api: StreamApi = {
        mesh: m,
        hit,
        vel: vx,
        get landed() {
            return landed;
        },
        start() {
            if (on < 0 || off >= 0) {
                on = t;
                off = -1;
            }
        },
        stop() {
            if (on >= 0 && off < 0) off = t;
        },
        fall(y0, y1) {
            const h = Math.max(0.001, y0 - y1);
            const v = -vx.y;
            return (-v + Math.sqrt(v * v + 2 * g * h)) / g;
        },
        update(dt, p, yHit, scale = 1) {
            t += dt;
            if (p) from.copy(p);
            hitY = yHit;
            landed = false;
            if (on < 0) {
                m.visible = false;
                return;
            }
            const tf = api.fall(from.y, hitY);
            hit.set(from.x + vx.x * tf, hitY, from.z + vx.z * tf);
            const head = Math.min(tf, t - on);
            const tail = off < 0 ? 0 : t - off;
            if (off >= 0 && tail >= tf) {
                on = -1;
                off = -1;
                m.visible = false;
                return;
            }
            landed = t - on >= tf;
            m.visible = head - tail > 0.002;
            if (!m.visible) return;
            for (let i = 0; i <= rings; i++) {
                const u = i / rings;
                const s = lerp(tail, head, u);
                const x = from.x + vx.x * s;
                const z = from.z + vx.z * s;
                const y = from.y - (-vx.y * s + 0.5 * g * s * s);
                let r =
                    r0 *
                    scale *
                    Math.pow(0.9 / (0.9 + g * s * 0.55), 0.5) *
                    (1 + 0.07 * Math.sin(s * 46 - t * 24) + 0.05 * Math.sin(s * 83 - t * 31));
                if (!landed) r *= Math.sqrt(clamp((1 - u) * 7));
                else r *= 1 + 0.5 * smooth(seg(u, 0.93, 1));
                if (off >= 0) r *= Math.sqrt(clamp(u * 7));
                const sway = 0.006 * Math.sin(s * 20 - t * 9) * scale;
                for (let j = 0; j <= round; j++) {
                    const a = (j / round) * Math.PI * 2;
                    const k = (i * (round + 1) + j) * 3;
                    P[k] = x + Math.cos(a) * r + sway;
                    P[k + 1] = y;
                    P[k + 2] = z + Math.sin(a) * r * 0.86;
                }
            }
            geo.attributes.position.needsUpdate = true;
            geo.computeVertexNormals();
        }
    };
    return api;
}

/* droplets thrown up where the stream lands */
interface Droplet {
    life: number;
    max: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    s: number;
    y0: number;
}

export interface SplashApi {
    mesh: THREE.InstancedMesh;
    update: (dt: number, at: THREE.Vector3, active: boolean, scale?: number) => void;
}

export function makeSplash(mat: THREE.Material, n = 14): SplashApi {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat, n);
    im.frustumCulled = false;
    im.castShadow = true;
    const rng = mulberry(3);
    const droplets: Droplet[] = Array.from({ length: n }, () => ({
        life: 9,
        max: 0,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        s: 0,
        y0: 0
    }));
    const M = new THREE.Matrix4();
    return {
        mesh: im,
        update(dt, at, active, scale = 1) {
            droplets.forEach((p, i) => {
                p.life += dt;
                if (p.life > p.max || p.life > 1) {
                    if (active && rng() < dt * 9) {
                        const a = rng() * 6.28;
                        const v = 0.25 + rng() * 0.55;
                        p.life = 0;
                        p.max = 0.42 + rng() * 0.1;
                        p.x = at.x;
                        p.y = at.y;
                        p.z = at.z;
                        p.vx = Math.cos(a) * v * scale;
                        p.vz = Math.sin(a) * v * scale;
                        p.vy = (1.1 + rng() * 0.9) * Math.sqrt(scale);
                        p.s = (0.007 + rng() * 0.011) * scale;
                        p.y0 = at.y;
                    } else {
                        M.makeScale(0, 0, 0);
                        im.setMatrixAt(i, M);
                        return;
                    }
                }
                p.vy -= 7.5 * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.z += p.vz * dt;
                const s = p.y < p.y0 - 0.01 ? 0 : p.s;
                M.makeScale(s, s, s).setPosition(p.x, p.y, p.z);
                im.setMatrixAt(i, M);
            });
            im.instanceMatrix.needsUpdate = true;
        }
    };
}

/* ---------- steam ---------- */
export interface MakeSteamOptions {
    color?: string;
    w?: number;
    h?: number;
    strength?: number;
}

export interface SteamApi {
    mesh: THREE.Mesh;
    u: { t: { value: number }; a: { value: number }; c: { value: THREE.Color } };
    update: (t: number, a: number, cam?: THREE.Camera) => void;
}

export function makeSteam({ color = '#ffffff', w = 0.9, h = 1.5, strength = 0.75 }: MakeSteamOptions = {}): SteamApi {
    const u = { t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color(color) } };
    const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0),
        new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            uniforms: u,
            vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader: `varying vec2 v;uniform float t,a;uniform vec3 c;
      float wisp(vec2 p,float s,float o){float y=p.y;float x=p.x-.5-o*(.6+y*.5)-.13*sin(y*6.2-t*2.05+s)*smoothstep(0.,.5,y)-.05*sin(y*13.-t*2.85+s*2.);
        float wd=mix(.024,.115,y)*(1.+.35*sin(y*8.-t*2.35+s*1.7));float e=abs(x)/wd;
        float body=exp(-e*e*1.1);float edge=exp(-pow((abs(x)-wd*.85)/(wd*.35),2.));
        return (body*.55+edge*.45)*smoothstep(.03,.24,y)*pow(1.-y,1.45);}
      void main(){float k=wisp(v,0.,-.1)+wisp(v,2.1,.11)*.82+wisp(v,4.4,.01)*.68;gl_FragColor=vec4(c,clamp(k*a*${strength.toFixed(2)},0.,1.));}`
        })
    );
    m.renderOrder = 9;
    const wp = new THREE.Vector3();
    return {
        mesh: m,
        u,
        update(t, a, cam) {
            u.t.value = t;
            u.a.value = a;
            m.visible = a > 0.01;
            if (cam) {
                m.getWorldPosition(wp);
                m.rotation.y = Math.atan2(cam.position.x - wp.x, cam.position.z - wp.z);
            }
        }
    };
}

/* ---------- code on a screen ---------- */
const K: CodeTokenKind = 'k';
const S: CodeTokenKind = 's';
const F: CodeTokenKind = 'f';
const P: CodeTokenKind = 'p';
const C: CodeTokenKind = 'c';
const N: CodeTokenKind = 'n';
const V: CodeTokenKind = 'v';

export const CODE: readonly CodeLine[] = [
    [[C, '// tanner.ts']],
    [
        [K, 'import '],
        [P, '{ '],
        [F, 'build'],
        [P, ', '],
        [F, 'ship'],
        [P, ' } '],
        [K, 'from '],
        [S, '"./ai-studio"'],
        [P, ';']
    ],
    [
        [K, 'import '],
        [P, '{ '],
        [F, 'coffee'],
        [P, ' } '],
        [K, 'from '],
        [S, '"../life"'],
        [P, ';']
    ],
    [],
    [
        [K, 'const '],
        [V, 'tanner'],
        [P, ' = {']
    ],
    [
        [P, '  role: '],
        [S, '"Senior Software Engineer"'],
        [P, ',']
    ],
    [
        [P, '  based: '],
        [S, '"San Jose, CA"'],
        [P, ',']
    ],
    [
        [P, '  makes: ['],
        [S, '"AI products"'],
        [P, ', '],
        [S, '"web apps"'],
        [P, ', '],
        [S, '"Apple apps"'],
        [P, '],']
    ],
    [[P, '};']],
    [],
    [
        [K, 'while '],
        [P, '('],
        [V, 'coffee'],
        [P, '.'],
        [F, 'left'],
        [P, ' > '],
        [N, '0'],
        [P, ') {']
    ],
    [
        [K, '  await '],
        [F, 'ship'],
        [P, '('],
        [F, 'build'],
        [P, '('],
        [V, 'tanner'],
        [P, '));']
    ],
    [[P, '}']],
    [
        [V, 'coffee'],
        [P, '.'],
        [F, 'refill'],
        [P, '();']
    ]
];

export const CODE_LEN = CODE.reduce((a, l) => a + l.reduce((b, k) => b + k[1].length, 0) + 1, 0);

export interface MakeScreenOptions {
    w?: number;
    h?: number;
    theme: CodeTheme;
    size?: number;
    lead?: number;
    pad?: number;
    top?: number;
    chrome?: boolean;
    family?: string;
}

export interface ScreenApi {
    canvas: HTMLCanvasElement;
    tex: THREE.CanvasTexture;
    n: number;
    draw: (n: number, blink: boolean, power?: number, lines?: readonly CodeLine[], tag?: string) => void;
}

export function makeScreen({
    w = 1320,
    h = 840,
    theme,
    size = 36,
    lead = 49,
    pad = 62,
    top = 78,
    chrome = true,
    family = '"Site Mono"'
}: MakeScreenOptions): ScreenApi {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d')!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;

    let key = '';
    const api: ScreenApi = {
        canvas: c,
        tex,
        n: 0,
        draw(n, blink, power = 1, lines = CODE, tag = '') {
            n = Math.floor(n);
            const k = `${n}|${blink}|${power.toFixed(2)}|${tag}`;
            if (k === key) return;
            key = k;
            x.globalAlpha = 1;
            x.fillStyle = theme.off || '#050308';
            x.fillRect(0, 0, w, h);
            if (power <= 0) {
                tex.needsUpdate = true;
                return;
            }
            x.globalAlpha = power;
            if (theme.bg2) {
                const g = x.createLinearGradient(0, 0, w, h);
                g.addColorStop(0, theme.bg);
                g.addColorStop(1, theme.bg2);
                x.fillStyle = g;
            } else {
                x.fillStyle = theme.bg;
            }
            x.fillRect(0, 0, w, h);
            let y0 = top;
            if (chrome) {
                [0, 1, 2].forEach((i) => {
                    x.fillStyle = theme.dots[i];
                    x.beginPath();
                    x.arc(pad + 10 + i * 38, 46, 11, 0, 7);
                    x.fill();
                });
                y0 += 48;
            }
            x.font = `400 ${size}px ${family}, monospace`;
            x.textBaseline = 'middle';
            const cw = x.measureText('m').width;
            let left = n;
            let cx = pad;
            let cy = y0;
            let done = false;
            lines.forEach((line, li) => {
                if (done) return;
                const y = y0 + li * lead;
                let px = pad;
                x.fillStyle = theme.ln;
                x.fillText(String(li + 1).padStart(2, ' '), px, y);
                px += cw * 3.6;
                cx = px;
                cy = y;
                for (const [t, s] of line) {
                    const str = s.slice(0, left);
                    x.fillStyle = theme[t];
                    x.fillText(str, px, y);
                    px += str.length * cw;
                    left -= str.length;
                    cx = px;
                    if (left <= 0) {
                        done = true;
                        return;
                    }
                }
                left -= 1;
                if (left <= 0) done = true;
            });
            if (blink) {
                x.fillStyle = theme.cur;
                x.fillRect(cx + 3, cy - size * 0.56, cw * 0.95, size * 1.1);
            }
            x.globalAlpha = 1;
            tex.needsUpdate = true;
        }
    };
    api.draw(0, false, 0);
    return api;
}

/* ---------- laptop ---------- */
export function slab(w: number, d: number, t: number, r: number, bevel = 0.018): THREE.ExtrudeGeometry {
    const s = new THREE.Shape();
    const x = w / 2 - bevel;
    const y = d / 2 - bevel;
    r -= bevel;
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x, y - r);
    s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
    s.lineTo(-x + r, y);
    s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-x, -y + r);
    s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(s, {
        depth: t - bevel * 2,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 5,
        curveSegments: 14
    });
    g.rotateX(-Math.PI / 2).translate(0, bevel, 0);
    return g;
}

export function roundRect(w: number, h: number, r: number): THREE.ShapeGeometry {
    const s = new THREE.Shape();
    const x = w / 2;
    const y = h / 2;
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x, y - r);
    s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
    s.lineTo(-x + r, y);
    s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-x, -y + r);
    s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ShapeGeometry(s, 12);
    const p = g.attributes.position;
    const u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return g;
}

export interface MakeLaptopOptions {
    body: THREE.MeshPhysicalMaterial;
    deck: THREE.Material;
    keyMat: THREE.Material;
    bezel?: string;
    screen: ScreenApi;
    mark?: boolean;
    markCol?: string;
    glow?: string;
    screenGain?: number;
    shell?: THREE.Material;
    W?: number;
    D?: number;
    T?: number;
    LT?: number;
    r?: number;
    bev?: number;
    inset?: readonly [number, number, number];
    sr?: number;
}

export interface LaptopApi {
    group: THREE.Group;
    hinge: THREE.Group;
    lamp: THREE.PointLight;
    W: number;
    D: number;
    km: THREE.InstancedMesh;
    well: THREE.Mesh;
    tp: THREE.Mesh;
    tpo: THREE.Mesh;
    lid: THREE.Mesh;
    bz: THREE.Mesh;
    bar: THREE.Mesh;
    screenMesh: THREE.Mesh;
    setKeys: (press?: ((index: number) => boolean) | null) => void;
    max: number;
    open: number;
    power: number;
    setOpen: (o: number) => void;
}

export function makeLaptop({
    body,
    deck,
    keyMat,
    bezel = '#08060c',
    screen,
    mark = true,
    markCol = '#ffffff',
    glow = '#ffffff',
    screenGain = 1.15,
    shell,
    W = 3.1,
    D = 2.16,
    T = 0.085,
    LT = 0.05,
    r = 0.15,
    bev = 0.018,
    inset = [0.05, 0.2, 0.25],
    sr = 0.05
}: MakeLaptopOptions): LaptopApi {
    const g = new THREE.Group();
    g.add(mesh(slab(W, D, T, r, bev), body));

    const well = mesh(roundRect(2.66, 1.06, 0.05).rotateX(-Math.PI / 2), deck, false);
    well.position.set(0, T + 0.0015, -0.36);
    g.add(well);

    const rows = [14, 14, 13, 12, 9];
    const kg = new RoundedBoxGeometry(1, 0.03, 0.168, 2, 0.012);
    const keys: Vec3Tuple[] = [];
    rows.forEach((n, rowIdx) => {
        const z = -0.79 + rowIdx * 0.2;
        if (rowIdx < 4) {
            const gap = 0.02;
            const w = (2.6 - gap * (n - 1)) / n;
            for (let i = 0; i < n; i++) keys.push([-1.3 + w / 2 + i * (w + gap), z, w]);
        } else {
            let x = -1.3;
            for (const w of [0.17, 0.17, 0.17, 0.2, 1.14, 0.2, 0.17, 0.17, 0.05]) {
                if (w > 0.1) keys.push([x + w / 2, z, w]);
                x += w + 0.02;
            }
        }
    });

    const km = new THREE.InstancedMesh(kg, keyMat, keys.length);
    km.castShadow = false;
    km.receiveShadow = true;
    const M = new THREE.Matrix4();
    const setKeys = (press?: ((index: number) => boolean) | null) => {
        keys.forEach(([x, z, w], i) => {
            M.makeScale(w, 1, 1).setPosition(x, T + 0.014 - (press && press(i) ? 0.012 : 0), z);
            km.setMatrixAt(i, M);
        });
        km.instanceMatrix.needsUpdate = true;
    };
    setKeys();
    g.add(km);

    const padM = body.clone();
    padM.roughness = Math.min(1, (body.roughness || 0.4) + 0.12);
    const tp = mesh(roundRect(1.06, 0.62, 0.045).rotateX(-Math.PI / 2), padM, false);
    tp.position.set(0, T + 0.002, 0.6);
    g.add(tp);

    const tpo = mesh(roundRect(1.08, 0.64, 0.052).rotateX(-Math.PI / 2), deck, false);
    tpo.position.set(0, T + 0.001, 0.6);
    g.add(tpo);

    const hinge = new THREE.Group();
    hinge.position.set(0, T + 0.006, -D / 2 + 0.035);
    g.add(hinge);

    const lid = mesh(slab(W, D - 0.02, LT, r, bev), shell || body);
    lid.position.z = D / 2 - 0.035;
    hinge.add(lid);

    const bz = mesh(
        roundRect(W - inset[0], D - inset[0] - 0.02, Math.max(0.05, r - inset[0] / 2)).rotateX(Math.PI / 2),
        new THREE.MeshPhysicalMaterial({ color: bezel, roughness: 0.18, clearcoat: 1 }),
        false
    );
    bz.position.set(0, -0.0015, D / 2 - 0.035);
    hinge.add(bz);

    const sm = new THREE.MeshBasicMaterial({ map: screen.tex, toneMapped: false });
    sm.color.setScalar(screenGain);
    const sc = new THREE.Mesh(roundRect(W - inset[1], D - inset[2], sr).rotateX(Math.PI / 2), sm);
    sc.position.set(0, -0.003, D / 2 - 0.03);
    hinge.add(sc);

    const bar = mesh(new THREE.CylinderGeometry(0.035, 0.035, W * 0.8, 20).rotateZ(Math.PI / 2), deck, false);
    bar.position.set(0, T, -D / 2 + 0.03);
    g.add(bar);

    if (mark) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const x = c.getContext('2d')!;
        x.fillStyle = '#fff';
        x.font = '500 190px "Site Serif", serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.letterSpacing = '-12px';
        x.fillText('tb', 122, 122);
        const t = new THREE.CanvasTexture(c);
        t.anisotropy = 8;
        const mk = new THREE.Mesh(
            new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2),
            new THREE.MeshStandardMaterial({
                color: markCol,
                alphaMap: t,
                transparent: true,
                roughness: 0.3,
                polygonOffset: true,
                polygonOffsetFactor: -2
            })
        );
        mk.position.set(0, LT + 0.002, D / 2 - 0.035);
        hinge.add(mk);
    }

    const lamp = new THREE.PointLight(glow, 0, 4, 1.6);
    lamp.position.set(0, 1.1, -0.5);
    g.add(lamp);

    const api: LaptopApi = {
        group: g,
        hinge,
        lamp,
        W,
        D,
        km,
        well,
        tp,
        tpo,
        lid,
        bz,
        bar,
        screenMesh: sc,
        setKeys,
        max: 1.96,
        open: 0,
        power: 0,
        setOpen(o) {
            api.open = o;
            hinge.rotation.x = -api.max * o;
            lamp.intensity = Math.max(0, o - 0.05) * (api.power || 0) * 1.1;
        }
    };
    api.setOpen(0);
    return api;
}

/* ---------- book ---------- */
export interface PageTextureOptions {
    paper?: string;
    ink?: string;
    side?: number;
    ring?: boolean;
    seed?: number;
    title?: string;
}

export function pageTexture({ paper = '#fff8ea', ink = '#5b4a40', side = 0, ring = false, seed = 1, title }: PageTextureOptions = {}): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 560;
    c.height = 800;
    const x = c.getContext('2d')!;
    const rng = mulberry(seed);
    x.fillStyle = paper;
    x.fillRect(0, 0, 560, 800);
    const g = x.createLinearGradient(side ? 560 : 0, 0, side ? 360 : 200, 0);
    g.addColorStop(0, 'rgba(70,35,10,.34)');
    g.addColorStop(1, 'rgba(70,35,10,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 560, 800);
    let y = 110;
    if (title) {
        x.fillStyle = ink;
        x.font = '500 62px "Site Serif", serif';
        x.textAlign = 'center';
        title.split('|').forEach((l) => {
            x.fillText(l, 280, y + 40);
            y += 66;
        });
        y += 70;
        x.textAlign = 'left';
    }
    x.fillStyle = ink;
    x.globalAlpha = 0.62;
    while (y < 710) {
        const end = rng() < 0.16;
        let px = 76 + (rng() < 0.1 ? 26 : 0);
        const lim = end ? 220 + rng() * 160 : 486;
        while (px < lim) {
            const w = 14 + rng() * 46;
            x.fillRect(px, y, Math.min(w, lim - px), 7);
            px += w + 9;
        }
        y += 25;
    }
    x.globalAlpha = 1;
    if (ring) {
        x.strokeStyle = 'rgba(140,72,20,.33)';
        x.lineWidth = 11;
        x.beginPath();
        x.arc(360, 560, 104, 0.3, 6.1);
        x.stroke();
        x.lineWidth = 3;
        x.beginPath();
        x.arc(364, 556, 113, 2, 5);
        x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
}

export interface MakeBookOptions {
    cover: THREE.MeshStandardMaterial;
    coverTex?: THREE.Texture;
    spineTex?: THREE.Texture;
    pages?: string;
    edge?: string;
    w?: number;
    h?: number;
    half?: number;
    board?: number;
    leaves?: number;
    leafTex?: THREE.Texture;
    left: THREE.Texture;
    right: THREE.Texture;
    flat?: boolean;
    leafBack?: THREE.Texture;
    paperback?: boolean;
}

export interface BookApi {
    group: THREE.Group;
    T: number;
    w: number;
    h: number;
    leaves: Array<{ m: THREE.Mesh; q: number; i: number }>;
    left: THREE.Group;
    leftFace: THREE.Material;
    rightFace: THREE.Material;
    open: number;
    setOpen: (o: number) => void;
    flip: (i: number, q: number, show?: boolean) => void;
}

export function makeBook({
    cover,
    coverTex,
    spineTex,
    pages = '#fff4df',
    edge = '#ecdcbd',
    w = 1.45,
    h = 2.1,
    half = 0.11,
    board = 0.035,
    leaves = 5,
    leafTex,
    left,
    right,
    flat = false,
    leafBack,
    paperback = false
}: MakeBookOptions): BookApi {
    const g = new THREE.Group();
    const T = half + board;
    const edgeTex = (() => {
        const c = document.createElement('canvas');
        c.width = 8;
        c.height = 96;
        const x = c.getContext('2d')!;
        x.fillStyle = pages;
        x.fillRect(0, 0, 8, 96);
        x.fillStyle = edge;
        const step = paperback ? 3 : 4;
        for (let i = 0; i < 96; i += step) x.fillRect(0, i, 8, paperback ? 1.1 : 1.6);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        return t;
    })();

    const mkHalf = (s: number, tex: THREE.Texture): THREE.Group => {
        const o = new THREE.Group();
        const n = 26;
        const pos: number[] = [];
        const uv: number[] = [];
        const idx: number[] = [];
        const pw = w - (paperback ? 0.02 : 0.07);
        const ph = h - (paperback ? 0.025 : 0.11);
        const top = (u: number) =>
            flat ? -0.05 * Math.pow(1 - u, 12) : -0.05 * Math.pow(1 - u, 6) + 0.028 * Math.sin(Math.min(1, u * 1.25) * Math.PI) - 0.02 * u;
        for (let i = 0; i <= n; i++) {
            const u = i / n;
            for (const z of [-1, 1]) {
                pos.push(s * u * pw, top(u), (z * ph) / 2);
                uv.push(s > 0 ? u : 1 - u, z < 0 ? 1 : 0);
            }
        }
        for (let i = 0; i < n; i++) {
            const a = i * 2;
            if (s > 0) idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
            else idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
        }
        const fg = new THREE.BufferGeometry();
        fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        fg.setIndex(idx);
        fg.computeVertexNormals();
        o.add(mesh(fg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })));

        const ep: number[] = [];
        const eu: number[] = [];
        const ei: number[] = [];
        type WallEdge = [number, number, number, number];
        const wall = (A: WallEdge, B: WallEdge) => {
            const k = ep.length / 3;
            for (const [wx, wz, ut, uu] of [A, B]) {
                ep.push(wx, top(ut), wz, wx, -half, wz);
                eu.push(uu, top(ut) * 9, uu, -half * 9);
            }
            ei.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
        };
        for (const z of [-1, 1]) {
            for (let i = 0; i < n; i++) {
                wall([(s * i * pw) / n, (z * ph) / 2, i / n, i], [(s * (i + 1) * pw) / n, (z * ph) / 2, (i + 1) / n, i + 1]);
            }
        }
        wall([s * pw, -ph / 2, 1, 0], [s * pw, ph / 2, 1, 1]);
        const eg = new THREE.BufferGeometry();
        eg.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3));
        eg.setAttribute('uv', new THREE.Float32BufferAttribute(eu, 2));
        eg.setIndex(ei);
        eg.computeVertexNormals();
        o.add(mesh(eg, new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.95, side: THREE.DoubleSide })));

        const b = mesh(new RoundedBoxGeometry(w, board, h, 3, paperback ? 0.007 : 0.014), cover);
        b.position.set((s * w) / 2, -half - board / 2, 0);
        o.add(b);
        return o;
    };

    const R = mkHalf(1, right);
    const L = mkHalf(-1, left);
    g.add(R);
    const LP = new THREE.Group();
    LP.add(L);
    g.add(LP);
    g.userData.L = LP;

    if (coverTex) {
        const m = cover.clone();
        m.color.set('#fff');
        m.map = coverTex;
        const pad = paperback ? 0.004 : 0.02;
        const rad = paperback ? 0.006 : 0.02;
        const c = mesh(roundRect(w - pad, h - pad, rad).rotateX(Math.PI / 2).rotateY(Math.PI), m, false);
        c.position.set(-w / 2, -half - board - 0.0015, 0);
        L.add(c);
    }

    const spine = mesh(new RoundedBoxGeometry(board, 1, h, 2, paperback ? 0.006 : 0.012), cover);
    g.add(spine);
    if (spineTex) {
        const sm = cover.clone();
        sm.color.set('#fff');
        sm.map = spineTex;
        sm.polygonOffset = true;
        sm.polygonOffsetFactor = -2;
        const sp = mesh(new THREE.PlaneGeometry(h - 0.012, 0.985).rotateY(-Math.PI / 2), sm, false);
        sp.position.set(-board / 2 - 0.0015, 0, 0);
        spine.add(sp);
    }

    const lvs: Array<{ m: THREE.Mesh; q: number; i: number }> = [];
    for (let i = 0; i < leaves; i++) {
        const geo = new THREE.PlaneGeometry(1, 1, 16, 1);
        const a = mesh(
            geo,
            new THREE.MeshStandardMaterial({ map: leafTex || right, roughness: 0.9, side: leafBack ? THREE.FrontSide : THREE.DoubleSide })
        );
        a.visible = false;
        g.add(a);
        if (leafBack) {
            const b = mesh(geo, new THREE.MeshStandardMaterial({ map: leafBack, roughness: 0.9, side: THREE.BackSide }), false);
            a.add(b);
            a.userData.back = b;
        }
        lvs.push({ m: a, q: 0, i });
    }

    const pw = w - 0.09;
    const ph = h - 0.12;
    const bend = (l: { m: THREE.Mesh; q: number; i: number }, q: number) => {
        const p = l.m.geometry.attributes.position;
        const n = 16;
        let bx = 0;
        let by = 0;
        for (let i = 0; i <= n; i++) {
            const s = i / n;
            const lag = Math.sin(q * Math.PI) * 0.95 * (s - 0.35);
            const th = clamp(q * Math.PI - lag, 0, Math.PI);
            if (i) {
                bx += (Math.cos(th) * pw) / n;
                by += (Math.sin(th) * pw) / n;
            }
            const ly = by + 0.003 + 0.0006 * (q < 0.5 ? 9 - l.i : l.i);
            p.setXYZ(i, bx, ly, -ph / 2);
            p.setXYZ(i + n + 1, bx, ly, ph / 2);
        }
        p.needsUpdate = true;
        l.m.geometry.computeVertexNormals();
    };

    const leftFaceMesh = L.children[0] as THREE.Mesh;
    const rightFaceMesh = R.children[0] as THREE.Mesh;

    const api: BookApi = {
        group: g,
        T,
        w,
        h,
        leaves: lvs,
        left: LP,
        leftFace: leftFaceMesh.material as THREE.Material,
        rightFace: rightFaceMesh.material as THREE.Material,
        open: 0,
        setOpen(o) {
            api.open = o;
            const a = -(1 - o) * Math.PI * 0.9995;
            LP.rotation.z = a;
            LP.position.y = 0;
            const lx = Math.sin(a) * (half + board / 2);
            const ly = -Math.cos(a) * (half + board / 2);
            const rx = 0;
            const ry = -(half + board / 2);
            const dx = lx - rx;
            const dy = ly - ry;
            const d = Math.hypot(dx, dy);
            spine.position.set((lx + rx) / 2 - 0.012, (ly + ry) / 2, 0);
            spine.scale.y = Math.max(0.02, d + board);
            spine.rotation.z = Math.atan2(-dx, dy);
            spine.visible = true;
        },
        flip(i, q, show) {
            const l = lvs[i];
            l.m.visible = show ?? (q > 0.001 && q < 0.999);
            if (l.m.visible) bend(l, q);
        }
    };
    api.setOpen(0);
    return api;
}

export interface CoverArtOptions {
    bg: string;
    ink: string;
    accent?: string;
    title: string;
    author: string;
    aspect?: number;
    art?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

function wrapCoverLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
    if (text.includes('|')) return text.split('|');
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
        const next = current ? `${current} ${word}` : word;
        if (current && ctx.measureText(next).width > maxW) {
            lines.push(current);
            current = word;
        } else {
            current = next;
        }
    }
    if (current) lines.push(current);
    return lines;
}

export function coverArt({ bg, ink, accent, title, author, aspect = 580 / 840, art }: CoverArtOptions): THREE.CanvasTexture {
    const w = 580;
    const h = Math.round(w / aspect);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d')!;
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
    if (art) art(x, w, h);

    const marginX = 52;
    const maxW = w - marginX * 2;
    let fontSize = 86;
    let lines: string[] = [title];
    for (let tries = 0; tries < 6; tries++) {
        x.font = `500 ${fontSize}px "Site Serif", Georgia, serif`;
        x.letterSpacing = `${Math.round(-fontSize * 0.035)}px`;
        lines = wrapCoverLines(x, title, maxW);
        const widest = Math.max(...lines.map((l) => x.measureText(l).width));
        if (lines.length <= 4 && widest <= maxW) break;
        fontSize = Math.max(48, fontSize - 8);
    }

    const lineH = Math.round(fontSize * 0.96);
    x.fillStyle = ink;
    x.textBaseline = 'alphabetic';
    lines.forEach((line, i) => {
        x.fillText(line, marginX, h - 72 - (lines.length - 1 - i) * lineH);
    });

    x.letterSpacing = '1.5px';
    x.font = '500 32px "Site Serif", Georgia, serif';
    x.fillText(author.toUpperCase(), marginX, 94);
    x.letterSpacing = '0px';

    if (accent) {
        x.fillStyle = accent;
        x.fillRect(marginX, 118, 48, 3);
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
}

export async function fonts(): Promise<void> {
    if (typeof document === 'undefined' || !document.fonts) return;
    await Promise.allSettled([
        document.fonts.load('500 80px "Site Serif"', 'Tanner'),
        document.fonts.load('400 40px "Site Mono"', 'const'),
        document.fonts.load('600 40px "Site Sans"', 'View')
    ]);
}
