/* 頁尾的玻璃標誌（WebGL）。整個標誌是同一塊玻璃，由四段弧線的距離算出來，所以沒有接縫。
   光跟著游標或手指走，玻璃會被拖著彎一下再彈回來，點一下會起漣漪。
   沒有 WebGL 時留著 logo.js 畫的靜態版。 */
window.Glass = (() => {
const FS = `precision highp float;
uniform vec2 res, ptr, drag; uniform float time, reveal; uniform vec4 rip[3];
const vec3 INK = vec3(.247,.208,.125), CREAM = vec3(.984,.957,.945);
const float R = 118.945, W = 34.915, Q = 1.5707963;
float smax(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return max(a, b) + h * h * k * .25; }
float smin(float a, float b, float k){ return -smax(-a, -b, k); }
float band(vec2 p){ return abs(length(p) - R) - W; }
/* s：這一點在整筆畫上的位置，還沒畫到的地方切掉 */
float cut(float d, float s){ return smax(d, (s - reveal) * 747., 16.); }
float logo(vec2 p){
  vec2 a = p - vec2(187.85, 492.8), b = p - vec2(425.5, 492.8), c = p - vec2(425.5, 254.91), e = p - vec2(663.2, 254.91);
  float A = smax(smax(band(a), -a.x, 11.), 167. - length(b), 11.);
  A = max(A, a.y); A = cut(A, atan(a.x, -a.y) / Q * .25);
  float B = max(smax(band(b), b.y, 11.), b.x > 0. ? b.x : -1e3);
  B = cut(B, (1. + atan(-b.y, -b.x) / Q) * .25);
  float C = max(smax(band(c), -c.y, 11.), c.x < 0. ? -c.x : -1e3);
  C = cut(C, (2. + atan(c.x, c.y) / Q) * .25);
  float D = smax(max(smax(band(e), -e.y, 11.), -1e3), e.x, 11.);
  D = cut(D, (3. + atan(e.y, -e.x) / Q) * .25);
  if (a.y > 60. || a.x < -60.) A = 60.;
  return min(A, min(B, smin(C, D, 20.)));
}
/* 拖曳造成的彎曲與漣漪 */
vec2 bend(vec2 p){
  vec2 v = p - ptr; p -= drag * exp(-dot(v, v) / 15000.);
  for (int i = 0; i < 3; i++) { if (rip[i].w <= 0.) continue; vec2 q = p - rip[i].xy; float l = length(q) + .01, w = l - rip[i].z;
    p -= q / l * sin(w * .085) * exp(-w * w / 1500.) * 7. * rip[i].w; }
  return p;
}
float field(vec2 p){ return logo(bend(p)); }
float dome(float d){ float t = clamp(-d / 31., 0., 1.); t = 1. - t; return sqrt(max(1. - t * t, 0.)) * 26.; }
float glow(vec2 p, vec2 c, float r){ vec2 v = p - c; return exp(-dot(v, v) / (r * r)); }
float light(vec2 p){
  return .95 * glow(p, ptr, 92.)
    + .42 * glow(p, vec2(330. + 90. * sin(time * .31), 400. + 40. * cos(time * .43)), 95.)
    + .38 * glow(p, vec2(560. + 70. * cos(time * .27), 330. + 45. * sin(time * .37)), 85.);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  float px = 587. / res.x;
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) * px + vec2(132., 199.);
  float d = field(p), cov = clamp(.5 - d / px / 1.2, 0., 1.);
  float spill = exp(-max(d, 0.) / 20.) * light(p) * .13 * (1. - cov) * smoothstep(48., 8., d) * min(reveal * 1.2, 1.);
  if (cov <= 0.) { gl_FragColor = vec4(CREAM * spill, spill); return; }
  const float E = 1.6;
  float h = dome(d);
  vec2 g = vec2(dome(field(p + vec2(E, 0.))) - dome(field(p - vec2(E, 0.))), dome(field(p + vec2(0., E))) - dome(field(p - vec2(0., E)))) / (2. * E);
  vec3 n = normalize(vec3(-g, 1.));
  float grain = hash(gl_FragCoord.xy) - .5;
  /* 光穿過玻璃：邊緣折得多，中間霧霧的散開 */
  float inside = light(p - n.xy * 74. + grain * 7.);
  vec3 L = normalize(vec3(ptr - p, 78.)), H = normalize(L + vec3(0., 0., 1.));
  float near = glow(p, ptr, 210.);
  float spec = pow(max(dot(n, H), 0.), 70.) * near;
  float edge = pow(1. - n.z, 1.7), face = dot(normalize(n.xy + 1e-4), normalize(ptr - p + 1e-3)) * .5 + .5;
  float top = max(dot(n, normalize(vec3(-.35, -.75, .55))), 0.);
  float v = .085 + .40 * inside + edge * (.10 + .62 * face * face * near) + .30 * spec + .16 * pow(top, 5.);
  v += grain * .012;
  vec3 col = mix(INK, CREAM, clamp(v, 0., .94));
  gl_FragColor = vec4(col * cov + CREAM * spill, cov + spill);
}`;

function mount(box, area) {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; }
    gl.attachShader(pr, o);
  }
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), u = { res: U('res'), ptr: U('ptr'), drag: U('drag'), time: U('time'), reveal: U('reveal'), rip: U('rip') };
  box.replaceChildren(cv);
  cv.addEventListener('webglcontextlost', () => { stop(); box.innerHTML = Logo.glass(); });

  /* pos 是光的位置，soft 是慢半拍跟上的玻璃，兩者的差就是拉扯的量 */
  const pos = [470, 330], vel = [0, 0], soft = [470, 330], sv = [0, 0], want = [470, 330], rips = [];
  let last = 0, t = 0, seen = -1e9, raf = 0, reveal = 0, start = 0;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 587 + 132, (e.clientY - r.top) / r.height * 350 + 199]; };
  const move = e => { [want[0], want[1]] = at(e); seen = performance.now(); };
  area.addEventListener('pointermove', move, { passive: true });
  area.addEventListener('pointerdown', e => { move(e); const p = at(e); if (e.target.closest('a')) return; rips.unshift({ p, t: 0 }); rips.length = Math.min(rips.length, 3); }, { passive: true });
  area.addEventListener('pointerleave', () => { seen = -1e9; });

  function size() {
    const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  }
  function paint() {
    size();
    gl.uniform2f(u.res, cv.width, cv.height); gl.uniform2f(u.ptr, pos[0], pos[1]);
    let dx = (pos[0] - soft[0]) * .55, dy = (pos[1] - soft[1]) * .55; const l = Math.hypot(dx, dy), m = l > 1 ? 34 * Math.tanh(l / 34) / l : 1;
    gl.uniform2f(u.drag, dx * m, dy * m); gl.uniform1f(u.time, t); gl.uniform1f(u.reveal, reveal);
    const a = new Float32Array(12); rips.forEach((r, i) => a.set([r.p[0], r.p[1], r.t * 330, Math.exp(-r.t * 1.9) * Math.min(1, r.t * 9)], i * 4));
    gl.uniform4fv(u.rip, a);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; t += dt;
    if (now - seen > 2600) { want[0] = 425 + 215 * Math.sin(t * .42); want[1] = 372 + 70 * Math.sin(t * .71); }
    for (let k = 0; k < 2; k++) for (const i of [0, 1]) {
      const h = dt / 2, slow = now - seen > 2600 ? 9 : 90;
      vel[i] += ((want[i] - pos[i]) * slow - vel[i] * 2 * Math.sqrt(slow)) * h; pos[i] += vel[i] * h;
      sv[i] += ((pos[i] - soft[i]) * 95 - sv[i] * 7.5) * h; soft[i] += sv[i] * h;
    }
    rips.forEach(r => { r.t += dt; }); while (rips.length && rips.at(-1).t > 3) rips.pop();
    if (reveal < 1.1) { const q = Math.min(1, (now - start) / 2300); reveal = 1.1 * (q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2); }
    paint();
    raf = requestAnimationFrame(frame);
  }
  const go = () => { if (raf) return; last = performance.now(); start ||= last + 120; raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const still = () => { reveal = 1.1; paint(); new ResizeObserver(paint).observe(cv); };
  return { go, stop, still };
}
return { mount };
})();
