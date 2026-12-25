/* scene3d.src.js: Three.js scenes. Built into scene3d.js by scripts/build_3d.sh.
 * Needs core.js and studio.css.
 *
 *   Studio.apply('#hero', 'hero-object', { shape: 'knot', material: 'metal', color: '#d8102a' })
 *   Studio.apply('#ring', 'circular-gallery')           uses the <img> children
 *   Studio.apply('#shoe', 'model-viewer', { src: 'shoe.glb' })
 *
 * The page's own content stays in the HTML for people who can't see or load the scene. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const S = window.Studio;
window.THREE = THREE;

/* one renderer per element: camera, lights, environment, resize, loop, clean-up */
function stage(el, o, off, conf = {}) {
  S.place(el);
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { el.classList.add('no-3d'); return null; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, o.dpr || 1.75));
  r.toneMapping = conf.flat ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = o.exposure || 1.1;
  const c = r.domElement; c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;z-index:0;border-radius:inherit;touch-action:pan-y;';
  el.prepend(c);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(conf.fov || 38, 1, .1, 200);
  cam.position.z = conf.z || 6;
  if (!conf.flat) {
    const pm = new THREE.PMREMGenerator(r), env = room(o); scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
  }
  const fit = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (conf.fit) conf.fit(cam, w, h); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(el);
  off(() => { ro.disconnect(); scene.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); }); r.dispose(); r.forceContextLoss(); c.remove(); });
  return { r, scene, cam, c, p: S.pointer(off, el), run(fn) { S.loop(off, el, (t, d) => { fn(t, d); r.render(scene, cam); }); } };
}
/* a studio of soft boxes: gives metal and glass something to reflect */
function room(o) {
  const s = new THREE.Scene(), box = (x, y, z, w, h, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(o.env || '#3a3f47');
  box(0, 7, 1, 9, 4, '#ffffff', 7); box(-7, 1, 2, 3, 8, '#ffffff', 4); box(7, 2, -1, 2, 7, o.rim || '#ffffff', 5); box(0, -7, 0, 12, 12, '#1c1f24', 1); box(2, 1, 8, 2, 4, '#ffffff', 3); box(-3, -1, -8, 5, 3, o.rim || '#cfd8ff', 3);
  return s;
}
const MAT = {
  metal: c => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: .16 }),
  matte: c => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: .78 }),
  gloss: c => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: .22, clearcoat: 1, clearcoatRoughness: .06 }),
  glass: c => new THREE.MeshPhysicalMaterial({ color: c, transmission: 1, thickness: 1.6, roughness: .03, ior: 1.42, dispersion: 4, metalness: 0 })
};
const SHAPE = {
  knot: () => new THREE.TorusKnotGeometry(1.05, .3, 260, 40, 2, 3), ring: () => new THREE.TorusGeometry(1.15, .46, 60, 140), ball: () => new THREE.SphereGeometry(1.4, 96, 64),
  box: () => new RoundedBoxGeometry(2, 2, 2, 8, .28), pill: () => new THREE.CapsuleGeometry(.72, 1.5, 24, 60), gem: () => new THREE.IcosahedronGeometry(1.5, 0),
  blob: () => new THREE.IcosahedronGeometry(1.35, 40),
  star: () => { const s = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.2832 - 1.571, r = i % 2 ? .68 : 1.5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 8 }).center(); },
  drop: () => new THREE.LatheGeometry([...Array(40)].map((_, i) => { const t = i / 39 * Math.PI; return new THREE.Vector2(1.15 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.6), -1.5 * Math.cos(t)); }), 90)
};
function wobble(m, amp) { m.onBeforeCompile = s => { s.uniforms.T = m.userData.T = { value: 0 }; s.uniforms.Z = m.userData.Z = { value: amp }; s.vertexShader = 'uniform float T,Z;float w3(vec3 p){return sin(p.x*2.1+T)*cos(p.y*1.9-T*.8)+sin(p.z*2.3+T*1.1+p.x)*.6;}\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 np=normalize(position);float e=.02;vec3 ta=normalize(cross(np,vec3(.3,1.,.2))),bi=cross(np,ta);vec3 a0=position+np*w3(np)*Z,a1=normalize(np+ta*e)*length(position),a2=normalize(np+bi*e)*length(position);a1+=normalize(a1)*w3(normalize(a1))*Z;a2+=normalize(a2)*w3(normalize(a2))*Z;vec3 objectNormal=normalize(cross(a1-a0,a2-a0));').replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(position)*w3(normalize(position))*Z;'); }; }

/* a single object that turns, answers the pointer and can follow the scroll */
S.reg('hero-object', (el, o, off) => {
  const s = stage(el, o, off, { z: o.distance || 6.4, fit: (c, w, h) => { c.position.z = (o.distance || 6.4) * Math.max(1, 1.02 / (w / h)); } }); if (!s) return;
  const mat = (MAT[o.material || 'gloss'] || MAT.gloss)(o.color || '#e4572e'), m = new THREE.Mesh((SHAPE[o.shape || 'knot'] || SHAPE.knot)(), mat); if ((o.shape || '') === 'blob') wobble(mat, .13); if (o.shape === 'gem') mat.flatShading = true; s.scene.add(m);
  let rx = 0, ry = 0, drag = 0, v = 0; S.drag(off, el, { axis: 'x', start: () => { drag = ry; v = 0; }, move: dx => { ry = drag + dx * .01; }, end: vx => { v = vx * .01; } });
  s.run((t, d) => { v *= .95; ry += v + (el.classList.contains('is-drag') ? 0 : d * (o.spin === undefined ? .3 : o.spin)); rx = S.lerp(rx, s.p.on ? (s.p.v - .5) * .7 : Math.sin(t * .5) * .16, .06); const sc = o.scroll ? S.progress(el) * Math.PI * 2 * o.scroll : 0; m.rotation.set(rx + (o.tilt || .25) + sc * .3, ry + sc, 0); m.position.y = Math.sin(t * .9) * .06; if (mat.userData.T) mat.userData.T.value = t; });
  return { mesh: m };
});
S.reg('fluid-glass', (el, o, off) => {
  const s = stage(el, o, off, { z: 6 }); if (!s) return; const mat = MAT.glass(o.color || '#ffffff'); wobble(mat, .11); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 40), mat); s.scene.add(m);
  const src = el.querySelector('img'), txt = el.dataset.word || o.word || (src ? '' : 'Glass'), pl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false, color: '#ffffff' })); pl.position.z = -2; s.scene.add(pl);
  const h = 2 * Math.tan(19 * Math.PI / 180) * 8; const size = () => pl.scale.set(h * s.cam.aspect, h, 1);
  S.ready(el).then(() => { const W = 1024, H = Math.round(W / (el.clientWidth / el.clientHeight)); let c; if (src) { c = S.cover(src, W, H); src.style.opacity = 0; off(() => { src.style.opacity = ''; }); } else { c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let bg = '', q = el; while (q && (!bg || /, 0\)$|transparent/.test(bg))) { bg = getComputedStyle(q).backgroundColor; q = q.parentElement; } x.fillStyle = o.paper || (/, 0\)$|transparent/.test(bg) ? '#fff' : bg); x.fillRect(0, 0, W, H); x.fillStyle = o.ink || getComputedStyle(el).color; x.font = '800 ' + Math.min(H * .5, W / txt.length * 1.5) + 'px ' + getComputedStyle(el).fontFamily; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; pl.material.map = t; pl.material.needsUpdate = true; });
  let x = 0, y = 0; s.run(t => { size(); const a = s.cam.aspect; x = S.lerp(x, s.p.on ? (s.p.u - .5) * 3.6 * a : Math.sin(t * .6) * a, .07); y = S.lerp(y, s.p.on ? (.5 - s.p.v) * 3.4 : Math.sin(t * .9) * .4, .07); m.position.set(x, y, 0); m.rotation.y = t * .3; if (mat.userData.T) mat.userData.T.value = t * 1.2; });
});
S.reg('crystal-ball', (el, o, off) => {
  const s = stage(el, o, off, { z: 6.4 }); if (!s) return; const col = new THREE.Color(o.color || '#7a5cff'), ball = new THREE.Mesh(new THREE.SphereGeometry(1.55, 80, 60), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: .2, roughness: .02, metalness: 0, clearcoat: 1, envMapIntensity: 1.6 })); s.scene.add(ball);
  const rim = new THREE.Mesh(new THREE.SphereGeometry(1.58, 80, 60), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { c: { value: col }, T: { value: 0 } }, vertexShader: 'varying vec3 n,v,q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);q=position;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float T;varying vec3 n,v,q;void main(){float f=pow(1.-max(0.,dot(n,v)),3.2);float e=pow(.5+.5*sin(q.y*9.+sin(q.x*6.+T*2.)*2.+T*3.),14.)*f;gl_FragColor=vec4(c*f*1.5+vec3(1.)*e*1.4,f);}' })); s.scene.add(rim);
  const N = o.count || 2600, P = new Float32Array(N * 3), A = new Float32Array(N * 3), R = S.rng(5); for (let i = 0; i < N; i++) { A[i * 3] = Math.pow(R(), .6) * 1.32; A[i * 3 + 1] = R() * 6.283; A[i * 3 + 2] = (R() - .5) * 2; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const dust = new THREE.Points(g, new THREE.PointsMaterial({ color: col.clone().lerp(new THREE.Color('#fff'), .5), size: .028, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); s.scene.add(dust);
  let e = 0; s.run((t, d) => { e = S.lerp(e, s.p.on ? 1 : .25, .05); for (let i = 0; i < N; i++) { const r = A[i * 3], a = A[i * 3 + 1] + t * (.35 + (1.4 - r) * .9), y = A[i * 3 + 2] * Math.sqrt(Math.max(0, 1.9 - r * r)) * (.4 + .3 * Math.sin(a * 2 + t)) + Math.sin(a * 3 + t * 1.3) * .12; P[i * 3] = Math.cos(a) * r; P[i * 3 + 1] = y; P[i * 3 + 2] = Math.sin(a) * r; } g.attributes.position.needsUpdate = true; rim.material.uniforms.T.value = t * (1 + e); rim.scale.setScalar(1 + e * .02); dust.rotation.z = Math.sin(t * .3) * .2; });
});
S.items['crystallized-ball'] = S.items['crystal-ball'];

/* galleries from the element's own pictures */
function pics(el, off) { const L = S.all('img', el); L.forEach(i => { i.style.opacity = 0; i.style.position = 'absolute'; i.style.pointerEvents = 'none'; i.style.inset = 'auto'; i.style.width = '1px'; }); off(() => L.forEach(i => i.removeAttribute('style'))); return L; }
function card(img, w, h, bend, seg) {
  const c = S.cover(img, 512, 512 * h / w | 0), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshBasicMaterial({ map: t, side: 2, toneMapped: false }); m.userData.B = { value: bend || 0 }; m.userData.K = { value: 0 };
  m.onBeforeCompile = s => { s.uniforms.B = m.userData.B; s.uniforms.K = m.userData.K; s.vertexShader = 'uniform float B,K;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z-=position.x*position.x*B;float kk=position.y*K;transformed.xz=mat2(cos(kk),-sin(kk),sin(kk),cos(kk))*transformed.xz;'); }; return new THREE.Mesh(new THREE.PlaneGeometry(w, h, seg || 24, seg || 24), m);
}
function gallery(name, conf) {
  S.reg(name, (el, o, off) => {
    const s = stage(el, o, off, { flat: true, z: conf.z, fov: conf.fov }); if (!s) return; const L = pics(el, off); if (!L.length) return; const G = new THREE.Group(), M = []; s.scene.add(G); let x = 0, y = 0, tx = 0, ty = 0, v = 0, sx, sy; el.style.cursor = 'grab';
    S.drag(off, el, { axis: conf.axis || 'x', start: () => { sx = tx; sy = ty; }, move: (dx, dy) => { tx = sx + dx * .005; ty = sy + dy * .005; }, end: (vx, vy) => { tx += vx * .05; ty += vy * .05; if (conf.snap) tx = conf.snap(tx, M.length); } }); if (!el.hasAttribute('tabindex')) el.tabIndex = 0; S.on(off, el, 'keydown', e => { const d = { ArrowRight: -1, ArrowLeft: 1 }[e.key]; if (d) { e.preventDefault(); tx += d * .5; } });
    S.ready(el).then(() => { conf.build(L, G, M, o); }); s.run((t, d) => { if (!s.p.down && conf.drift) tx -= d * conf.drift * (s.p.on ? .3 : 1); const px = x; x = S.lerp(x, tx, .09); y = S.lerp(y, ty, .09); v = S.lerp(v, d ? (x - px) / d : 0, .15); conf.step({ G, M, x, y, v, t, cam: s.cam, el, o, p: s.p }); });
  });
}
gallery('circular-gallery', { z: 7, fov: 40, drift: .12, build(L, G, M) { const n = Math.max(9, L.length); for (let i = 0; i < n; i++) { const m = card(L[i % L.length], 1.9, 2.5, .05); G.add(m); M.push(m); } }, step({ M, x, v }) { const n = M.length; M.forEach((m, i) => { let q = ((i + x * 1.1) % n + n) % n; if (q > n / 2) q -= n; m.position.set(q * 2.2, -q * q * .085, 0); m.rotation.z = -q * .075; m.material.userData.B.value = .04 + Math.min(.25, Math.abs(v) * .12); }); } });
gallery('infinite-spiral', { z: 8, fov: 42, drift: .32, build(L, G, M) { for (let i = 0; i < 24; i++) { const m = card(L[i % L.length], 1.25, 1.55, .22); G.add(m); M.push(m); } }, step({ M, x }) { const n = M.length; M.forEach((m, i) => { const q = ((i / n + x * .05) % 1 + 1) % 1, a = q * 6.2832 * 3.2; m.position.set(Math.sin(a) * 2.3, (q - .5) * 9.4, Math.cos(a) * 2.3); m.rotation.y = a; }); } });
gallery('dome-gallery', { z: .01, fov: 74, drift: .05, build(L, G, M) { let k = 0; for (let r = -2; r < 3; r++) { const n = [10, 14, 16, 14, 10][r + 2]; for (let i = 0; i < n; i++) { const m = card(L[k++ % L.length], 2, 2, -.06), a = i / n * 6.2832 + r * .2, b = r * .36; m.position.set(Math.sin(a) * Math.cos(b) * 6, Math.sin(b) * 6, -Math.cos(a) * Math.cos(b) * 6); m.lookAt(0, 0, 0); G.add(m); M.push(m); } } }, step({ G, x, y }) { G.rotation.y = x * .55; G.rotation.x = S.clamp(y * .4, -.6, .6); } });
gallery('infinite-menu', { z: 6.6, fov: 40, drift: .1, build(L, G, M) { const n = 26; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, m = card(L[i % L.length], .78, .78, .12, 10); m.position.set(Math.cos(a) * r * 2.1, y * 2.1, Math.sin(a) * r * 2.1); m.lookAt(m.position.clone().multiplyScalar(2)); G.add(m); M.push(m); } }, step({ G, M, x, y, cam }) { G.rotation.set(y * .9, x * .9, 0); const w = new THREE.Vector3(); M.forEach(m => { m.getWorldPosition(w); const f = S.clamp(w.z / 2.1, -1, 1); m.scale.setScalar(.62 + Math.pow(Math.max(0, f), 5) * 1.1); m.material.color.setScalar(.35 + .65 * (f * .5 + .5)); }); } });
gallery('flying-posters', { z: 6, fov: 40, axis: 'y', drift: 0, build(L, G, M) { for (let i = 0; i < Math.max(5, L.length); i++) { const m = card(L[i % L.length], 2.3, 3, 0, 30); G.add(m); M.push(m); } }, step({ M, y, t, el, o }) { const n = M.length, sc = (o.scroll === false ? 0 : scrollY / innerHeight) + t * .16 + y; M.forEach((m, i) => { let q = ((i - sc) % n + n) % n; if (q > n / 2) q -= n; const e = Math.sign(q) * Math.pow(Math.abs(q), 1.6); m.position.y = -q * 3.1; m.material.userData.K.value = S.clamp(-e * .75, -2.2, 2.2); m.rotation.x = -q * .16; }); } });

S.reg('model-viewer', (el, o, off) => {
  const s = stage(el, o, off, { z: 6, fov: 34 }); if (!s) return; const G = new THREE.Group(); s.scene.add(G); let ry = o.angle || .5, rx = .12, sr, sx, v = 0, z = 1; el.style.cursor = 'grab';
  const sh = document.createElement('canvas'); sh.width = sh.height = 128; const c = sh.getContext('2d'), gr = c.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.4; s.scene.add(fl);
  const show = m => { const b = new THREE.Box3().setFromObject(m), k = b.getSize(new THREE.Vector3()), q = b.getCenter(new THREE.Vector3()), f = 2.5 / Math.max(k.x, k.y, k.z); m.position.sub(q); const w = new THREE.Group(); w.add(m); w.scale.setScalar(f); w.position.y = -1.35 + k.y * f / 2; G.add(w); };
  if (o.src) new GLTFLoader().load(o.src, g => show(g.scene), undefined, () => { el.classList.add('no-3d'); console.warn('model-viewer: could not load ' + o.src); }); else show(mug(o));
  S.drag(off, el, { axis: 'x', start: () => { sr = ry; sx = rx; v = 0; }, move: (dx, dy) => { ry = sr + dx * .01; rx = S.clamp(sx + dy * .006, -.3, .8); }, end: vx => { v = vx * .01; } }); if (!el.hasAttribute('tabindex')) el.tabIndex = 0; el.setAttribute('role', 'img'); if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', o.label || '3D model. Arrow keys turn it.'); S.on(off, el, 'keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); v = d * .09; } if (e.key === '+' || e.key === '-') z = S.clamp(z * (e.key === '+' ? .9 : 1.1), .6, 1.4); });
  s.run((t, d) => { v *= .94; ry += v + (o.spin === false || el.classList.contains('is-drag') ? 0 : d * .25); G.rotation.y = ry; s.cam.position.set(0, Math.sin(rx) * 6 * z, Math.cos(rx) * 6 * z * Math.max(1, 1 / s.cam.aspect)); s.cam.lookAt(0, -.15, 0); });
  /* turn(radians) from scroll, tip(radians), color('#hex') for every part named body, or the first material */
  return { group: G, turn: a => { ry = a; }, tip: b => { rx = b; }, color: q => { const c = new THREE.Color(q); G.traverse(m => { if (m.isMesh && (m.name === 'body' || !o.src && m.material.side === 2)) m.material.color.lerp(c, 1); }); } };
});
function mug(o) { const g = new THREE.Group(), m = MAT.gloss(o.color || '#e4572e'), P = [[0, -1], [.86, -1], [.94, -.9], [.96, .95], [1, 1], [.92, 1.02], [.86, .94], [.84, -.8], [0, -.84]].map(a => new THREE.Vector2(a[0], a[1])); m.side = 2; g.add(new THREE.Mesh(new THREE.LatheGeometry(P, 90), m)); const h = new THREE.Mesh(new THREE.TorusGeometry(.5, .115, 24, 60, Math.PI * 1.26), m); h.position.set(.9, .02, 0); h.rotation.z = -Math.PI * .63; g.add(h); const cf = new THREE.Mesh(new THREE.CircleGeometry(.86, 60), MAT.gloss('#2a150c')); cf.rotation.x = -Math.PI / 2; cf.position.y = .72; g.add(cf); return g; }

/* a badge on a strap: rope of linked points, pulled by gravity and by the pointer */
S.reg('lanyard', (el, o, off) => {
  const s = stage(el, o, off, { z: 9, fov: 36 }); if (!s) return; const n = 9, L = .34, P = [...Array(n)].map((_, i) => ({ p: new THREE.Vector3(i * .12, 2.9 - i * L * .8, 0), q: new THREE.Vector3(i * .12, 2.9 - i * L * .8, 0) })), cardM = new THREE.Group(); s.scene.add(cardM);
  const tex = document.createElement('canvas'); tex.width = 512; tex.height = 720; const T = new THREE.CanvasTexture(tex); T.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 2.66), new THREE.MeshStandardMaterial({ map: T, roughness: .4 })); face.position.z = .051; const body = new THREE.Mesh(new RoundedBoxGeometry(2, 2.8, .1, 4, .05), MAT.gloss(o.edge || '#f4f4f1')); cardM.add(body, face); const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -.051; cardM.add(back); const clip = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 14, 30), MAT.metal('#c9ced4')); clip.position.y = 1.52; cardM.add(clip);
  S.ready(el).then(() => { const x = tex.getContext('2d'), im = el.querySelector('img'), col = o.color || '#e4572e'; x.fillStyle = col; x.fillRect(0, 0, 512, 720); if (im) { x.drawImage(S.cover(im, 512, 470), 0, 0); im.style.opacity = 0; off(() => { im.style.opacity = ''; }); } x.fillStyle = o.ink || '#fff'; x.font = '700 58px ' + getComputedStyle(el).fontFamily; x.fillText(o.name || 'Your name', 34, 570, 444); x.font = '400 36px ' + getComputedStyle(el).fontFamily; x.fillText(o.role || 'Your role', 34, 626, 444); T.needsUpdate = true; });
  const strap = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: o.strap || '#101418', roughness: .8, side: 2 })); s.scene.add(strap); let rot = 0, w = 0, last = 0; const ray = new THREE.Vector3();
  const at = () => { ray.set(s.p.u * 2 - 1, 1 - s.p.v * 2, .5).unproject(s.cam).sub(s.cam.position); return s.cam.position.clone().add(ray.multiplyScalar(-s.cam.position.z / ray.z)); }; let held = null; S.on(off, el, 'pointerdown', () => { const a = at(); if (a.distanceTo(cardM.position) < 1.9) held = a.sub(cardM.position); }); S.on(off, window, 'pointerup', () => { held = null; }); el.style.cursor = 'grab'; el.style.touchAction = 'none';
  s.run((t, d) => { const dt = Math.min(d, .02) * 60; P.forEach((k, i) => { if (!i) { k.p.set(0, 3.1, 0); return; } const v = k.p.clone().sub(k.q).multiplyScalar(.985); k.q.copy(k.p); k.p.add(v); k.p.y -= .011 * dt; if (!s.p.on && i === n - 1) k.p.x += Math.sin(t * 1.1) * .0012 * dt; }); const e = P[n - 1]; if (held && s.p.on) { const a = at().sub(held); e.p.lerp(a.add(new THREE.Vector3(0, 1.62, 0)), .35); } for (let k = 0; k < 14; k++) for (let i = 1; i < n; i++) { const a = P[i - 1].p, b = P[i].p, q = b.clone().sub(a), f = (q.length() - L) / (q.length() || 1); if (i === 1) b.sub(q.multiplyScalar(f)); else { q.multiplyScalar(f * .5); a.add(q); b.sub(q); } }
    const a = P[n - 2].p, ang = Math.atan2(e.p.x - a.x, a.y - e.p.y); rot = S.lerp(rot, ang * 1.1, .12); w = S.lerp(w, (e.p.x - last) * 9, .06); last = e.p.x; cardM.position.set(e.p.x + Math.sin(rot) * 1.62, e.p.y - Math.cos(rot) * 1.62, 0); cardM.rotation.set(0, w + Math.sin(t * .8) * .22, rot);
    const cv = new THREE.CatmullRomCurve3(P.map(k => k.p)), pt = cv.getPoints(40), V = [], I = []; pt.forEach((q, i) => { V.push(q.x - .11, q.y, 0, q.x + .11, q.y, 0); if (i) { const b = i * 2; I.push(b - 2, b - 1, b, b - 1, b + 1, b); } }); strap.geometry.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); strap.geometry.setIndex(I); strap.geometry.computeVertexNormals(); strap.geometry.computeBoundingSphere(); });
});
/* solid lettering */
S.reg('text-3d', (el, o, off) => {
  const s = stage(el, o, off, { z: 7 }); if (!s) return; const G = new THREE.Group(); s.scene.add(G); el.style.color = 'transparent'; off(() => { el.style.color = ''; });
  S.ready(el).then(() => { const cs = getComputedStyle(el), t = el.textContent.trim(), c = document.createElement('canvas'), W = 2048, H = 700; c.width = W; c.height = H; const x = c.getContext('2d'); x.font = cs.fontWeight + ' 200px ' + cs.fontFamily; const px = Math.min(H * .74, 200 * (W - 120) / x.measureText(t).width); x.font = cs.fontWeight + ' ' + px + 'px ' + cs.fontFamily; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(t, W / 2, H / 2); const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; const n = o.layers || 34, front = new THREE.Color(o.color || '#e4572e'), side = front.clone().multiplyScalar(.45), g = new THREE.PlaneGeometry(6.4, 6.4 * H / W); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i === n - 1 ? front : side.clone().lerp(front, i / n * .35), alphaMap: tx, alphaTest: .5, alphaToCoverage: true, side: 2, toneMapped: false })); m.position.z = (i / n - 1) * (o.depth || .7); G.add(m); } });
  let a = 0, b = 0; s.run(t => { a = S.lerp(a, s.p.on ? (s.p.u - .5) * 1.1 : Math.sin(t * .6) * .45, .07); b = S.lerp(b, s.p.on ? (s.p.v - .5) * .7 : Math.sin(t * .8) * .16, .07); G.rotation.set(b, a, 0); s.cam.position.z = 7 * Math.max(1, 1.5 / s.cam.aspect); });
});
S.scenes = ['hero-object', 'text-3d', 'model-viewer', 'fluid-glass', 'crystallized-ball', 'lanyard', 'circular-gallery', 'infinite-spiral', 'dome-gallery', 'infinite-menu', 'flying-posters'];
