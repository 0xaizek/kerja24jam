// Panggung 3D (three.js): renderer, cahaya, garis tepi, bloom. SATUAN DUNIA = METER, lantai y = 0.
import * as T from 'three';
export { T };
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }, easeOut = u => 1 - Math.pow(1 - clamp(u), 3), easeIn = u => Math.pow(clamp(u), 2.4);
export const pegas = u => { u = clamp(u, 0, 4); return u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(11 * u); };
export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const gt = new T.DataTexture(new Uint8Array([112, 112, 112, 255, 196, 196, 196, 255, 255, 255, 255, 255]), 3, 1); gt.minFilter = gt.magFilter = T.NearestFilter; gt.needsUpdate = true;
export const toon = (color, o = {}) => new T.MeshToonMaterial({ color, gradientMap: gt, ...o }), flat = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });
const garis = new T.MeshBasicMaterial({ color: 0x17100f, side: T.BackSide });
garis.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;mat3 nm=mat3(modelMatrix);
#ifdef USE_INSTANCING
nm=nm*mat3(instanceMatrix);
#endif
vec3 wn=normalize(nm*normal);float d=distance(wp.xyz,cameraPosition);wp.xyz+=wn*clamp(d*.0075/projectionMatrix[1][1],.002,.05);vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`); };
// garis tepi kotak: normal diarahkan ke sudut supaya garis tidak putus di rusuk
const tepiKotak = g => { const q = g.clone(), p = q.attributes.position, n = q.attributes.normal, v = V(); for (let i = 0; i < p.count; i++) { v.set(Math.sign(p.getX(i)), Math.sign(p.getY(i)), Math.sign(p.getZ(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return q; };
export const mesh = (g, m, tepi = true) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (tepi) { const b = new T.Mesh(g.type === 'BoxGeometry' || g.type === 'ExtrudeGeometry' ? tepiKotak(g) : g, garis); b.isTepi = true; o.add(b); } return o; };
export const banyak = (g, m, n, tepi = true) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = true; o.frustumCulled = false; const G = new T.Group(); G.add(o); if (tepi) { const b = new T.InstancedMesh(g, garis, n); b.instanceMatrix = o.instanceMatrix; b.frustumCulled = false; G.add(b); } G.isi = o; return G; };
// Kotak dengan sudut agak tumpul; garis tepinya tidak pecah di sudut
export const kotak = (w, h, d, mat, x = 0, y = 0, z = 0, r = .012) => { const q = Math.min(r, w * .3, h * .3, d * .3), s = new T.Shape(), a = w / 2 - q, b = h / 2 - q; s.moveTo(-a, -b - 0); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.0005, d - 2 * q), bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -(d - 2 * q) / 2); const m = mesh(g, mat); m.position.set(x, y, z); return m; };
export const tabung = (r, h, mat, x = 0, y = 0, z = 0, r2 = r, n = 28) => { const m = mesh(new T.CylinderGeometry(r2, r, h, n), mat); m.position.set(x, y, z); return m; };
export function gambarTekstur(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; }
// Lembar bertulisan: muka depan menghadap +z lokal
export function lembar(w, h, fn, { tebal = .008, px = 900, sisi = 0xf4ead6, belakang = 0xf4ead6 } = {}) { const g = new T.Group(), k = px / Math.max(w, h); g.add(kotak(w, h, tebal, toon(belakang), 0, 0, 0, .003)); const m = new T.Mesh(new T.PlaneGeometry(w * .985, h * .985), toon(0xffffff, { map: gambarTekstur(Math.round(w * k), Math.round(h * k), fn) })); m.position.z = tebal / 2 + .0015; m.receiveShadow = true; g.add(m); g.w = w; g.h = h; return g; }
export const tulis = (g, s, x, y, px, warna = '#2a1408', maks = 1e9) => { g.font = `${px}px 'Lilita One'`; const m = g.measureText(s).width; if (m > maks) g.font = `${px * maks / m}px 'Lilita One'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = warna; g.fillText(s, x, y + px * .04); };

export const R = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping; R.setPixelRatio(1);
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 9 / 16, .05, 200);
export const surya = new T.DirectionalLight(0xffffff, 2.4), langit = new T.HemisphereLight(0xffffff, 0x886644, 1.2); surya.castShadow = true; surya.shadow.mapSize.set(4096, 4096); surya.shadow.bias = -.0004; surya.shadow.normalBias = .012; surya.shadow.radius = 3; scene.add(surya, surya.target, langit);
let A, B1, B2, kk = 1; const ps = new T.Scene(), pc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pq = new T.Mesh(new T.PlaneGeometry(2, 2)); ps.add(pq);
export function ukuran(k) { kk = k; const w = Math.round(W * k), h = Math.round(H * k), rt = (w, h, s) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: s }); R.setSize(w, h, false); A = rt(w, h, 4); B1 = rt(w >> 2, h >> 2, 0); B2 = rt(w >> 2, h >> 2, 0); }
const pm = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false });
const blur = pm({ t: { value: null }, d: { value: new T.Vector2() }, th: { value: 0 } }, `uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/32.);vec3 s=min(texture2D(t,v+d*float(i)).rgb,vec3(4.));c+=k*max(s-th,0.);w+=k;}gl_FragColor=vec4(c/w,1.);}`);
const akhir = pm({ t: { value: null }, b: { value: null }, vg: { value: .5 }, sat: { value: 1.14 }, tint: { value: new T.Color(1, 1, 1) }, ex: { value: 1 }, sd: { value: 0 } }, `uniform sampler2D t,b;uniform float vg,sat,ex,sd;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+sd)*43758.5453);}
void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.5;c*=ex*tint;float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);c=c*(1.+c*.12)/(1.+c*.32);vec2 q=(v-.5)*vec2(.85,1.);c*=1.-vg*smoothstep(.3,.9,length(q)*1.25);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(v*913.)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
export const LAMPU = { // satu setelan per lokasi
  kantor: { s: 0xffe0b0, si: 2.7, a: 0xdfe6ff, b: 0x9a6a48, hi: 1.55, dari: [-.32, .95, .95], bg: 0xe9c9a0, tint: [1.02, 1, .97] },
  kaca: { s: 0xfff0d8, si: 1.75, a: 0xf2f4ff, b: 0xb8a890, hi: 1.75, dari: [-.45, 1, .8], bg: 0xe9dcc0, tint: [1.01, 1, .98] },
  biru: { s: 0xfff4e6, si: 1.9, a: 0xe8e8ff, b: 0x6a66c8, hi: 1.6, dari: [-.5, 1, .8], bg: 0x1a1766, tint: [1, 1, 1] },
  laut: { s: 0xfff2d8, si: 2.0, a: 0xf0f8ff, b: 0x5aa0d0, hi: 1.7, dari: [-.5, 1, .6], bg: 0x9ddcf4, tint: [1, 1, 1] },
  studio: { s: 0xfff0d8, si: 2.5, a: 0xe6ecff, b: 0x7a6a9a, hi: 1.5, dari: [-.5, 1, .8], bg: 0x3d5a80, tint: [1, 1, 1] },
};
export function render(t, o) {
  const L = LAMPU[o.lampu || 'kantor'], at = o.at, r = o.sr || 3.2; surya.color.set(L.s); surya.intensity = L.si * (o.redup ?? 1); langit.color.set(L.a); langit.groundColor.set(L.b); langit.intensity = L.hi * (o.redup ?? 1); scene.background = new T.Color(o.bg ?? L.bg);
  const c = V(...(o.fokus || at)); surya.target.position.copy(c); surya.position.copy(c).add(V(...(o.dari || L.dari)).normalize().multiplyScalar(14)); const s = surya.shadow.camera; s.left = s.bottom = -r; s.right = s.top = r; s.near = .5; s.far = 40; s.updateProjectionMatrix();
  cam.fov = o.fov || 36; cam.up.set(0, 1, 0); cam.position.set(...o.cam); const g = o.guncang || 0; cam.position.x += g * Math.sin(t * 57) * .02; cam.position.y += g * Math.sin(t * 71 + 1) * .02; cam.lookAt(...at); if (o.miring) cam.rotateZ(o.miring); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  R.setRenderTarget(A); R.render(scene, cam); const w = Math.round(W * kk), h = Math.round(H * kk);
  pq.material = blur; blur.uniforms.t.value = A.texture; blur.uniforms.th.value = 1.0; blur.uniforms.d.value.set(4 / w, 0); R.setRenderTarget(B1); R.render(ps, pc); blur.uniforms.t.value = B1.texture; blur.uniforms.th.value = 0; blur.uniforms.d.value.set(0, 4 / h); R.setRenderTarget(B2); R.render(ps, pc);
  pq.material = akhir; akhir.uniforms.t.value = A.texture; akhir.uniforms.b.value = B2.texture; akhir.uniforms.tint.value.setRGB(...L.tint); akhir.uniforms.vg.value = o.vinyet ?? .45; akhir.uniforms.sd.value = Math.floor(t * 15) % 97; R.setRenderTarget(null); R.render(ps, pc);
}
// titik dunia -> piksel 1080x1920 (setelah render)
export const layar = (x, y, z) => { const p = V(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
