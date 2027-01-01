/* 小物頁的 3D 徽章：點「轉轉看」才下載模型，用 WebGL2 直接畫，沒有用函式庫。
   兩款都照實品照片在 Blender 做好再匯出（assets/pin-gold.bin、pin-black.bin），換款時才下載另一款。
   看不了 3D 的裝置會留在照片。 */
(() => {
const box = document.getElementById('v3'); if (!box) return;
const btn = box.querySelector('button'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const label = (icon, s) => { btn.innerHTML = IC(icon) + `<span>${s}</span>`; };
const VS = `#version 300 es
layout(location=0) in vec4 p; layout(location=1) in vec3 n;
uniform mat3 R; uniform vec2 F; out vec3 o,N,W; flat out int m;
void main(){ o=p.xyz/8000.; N=R*n; vec3 w=R*o; W=w-vec3(0,0,11); m=int(p.w+.5); gl_Position=vec4(w.x*F.x,(w.y)*F.y,(11.-w.z)*1.2-11.,11.-w.z); }`;
const FS = `#version 300 es
precision highp float; in vec3 o,N,W; flat in int m; out vec4 c;
uniform sampler2D ramp,ao; uniform vec2 rg[5]; uniform mat3 R; uniform vec3 mc; uniform float sand; uniform vec2 pc;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float bx(vec2 p,vec2 a,vec2 s,float b){ vec2 q=abs(p-a); vec2 k=1.-smoothstep(s-b,s+b,q); return k.x*k.y; }
/* 攝影棚：左上一扇四格窗、右邊一條長燈、暖色牆面 */
vec3 env(vec3 d,float r){
  float b=.05+r*1.5, u=d.y*.5+.5; vec3 e=mix(vec3(.50,.47,.44),vec3(.92,.90,.87),smoothstep(.05,.8,u));
  vec2 p=d.xy/max(abs(d.z),.12);
  e+=vec3(1.,.98,.95)*.22*exp(-dot(p,p)*1.6);
  if(d.z>0.){
    e+=vec3(1.,.97,.92)*.8*(bx(p,vec2(-.98,.95),vec2(.34,.34),b)+bx(p,vec2(-.2,.95),vec2(.34,.34),b)+bx(p,vec2(-.98,.17),vec2(.34,.34),b)+bx(p,vec2(-.2,.17),vec2(.34,.34),b)*.75);
    e+=vec3(.95,.97,1.)*.8*bx(p,vec2(1.25,.1),vec2(.16,1.5),b);
  } else e+=vec3(1.,.96,.9)*(.55*bx(p,vec2(-1.1,.6),vec2(.5,.9),b)+.5*bx(p,vec2(1.3,.4),vec2(.3,1.2),b));
  return e; }
vec3 lin(vec3 x){ return pow(x,vec3(2.2)); }
void main(){
  vec3 n=normalize(N),v=normalize(-W); int k=m==0?-1:m-1; vec3 col=mc;
  bool met=m==0||m==6; if(dot(n,v)<0.) n=-n; if(!met){ float t=clamp((o.x-rg[k].x)/(rg[k].y-rg[k].x),0.,1.); col=lin(texture(ramp,vec2(t*63./64.+.5/64.,(float(k)+.5)/5.)).rgb); }
  vec3 L=normalize(vec3(-.55,.7,.75)); float nl=max(dot(n,L),0.); vec3 x;
  float a=1.; vec2 q=vec2(o.x/4.1+.5,.5-o.y/2.05);
  if(!met){
    a=texture(ao,q).r; vec3 r=reflect(-v,n); float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);
    x=col*(.70+.10*n.y+.50*nl)*a+env(r,.012)*f*mix(.6,1.,a);
  } else {
    vec3 l=transpose(R)*n; float ro=.05;
    if(m==0){
      float sd=1.-smoothstep(.08,.35,abs(l.z)), bk=smoothstep(.85,.97,-l.z)*step(o.z,-.09), nr=1.-smoothstep(.5,1.6,fwidth(o.x+o.y)*40.);
      vec2 t=normalize(vec2(-l.y,l.x)+1e-4); float p=dot(o.xy,t); vec2 e=vec2(p*26.,o.z*2.);
      n+=R*vec3(t,0)*(ns(e)-.5)*.55*sd*nr;                       /* 側邊沖壓的直紋 */
      n+=R*vec3(ns(o.xy*24.)+.6*ns(o.xy*51.)-.8,ns(o.xy*24.+9.)+.6*ns(o.xy*51.+5.)-.8,0)*sand*bk*nr; /* 背面砂面 */
      n=normalize(n); ro=mix(ro,.12,bk);
    }
    vec3 r=reflect(-v,n); float f=pow(1.-max(dot(n,v),0.),5.);
    vec3 e=env(r,ro); e=mix(e,e*e*1.02,.9); x=e*mix(col,vec3(1),f*.6)*1.1; if(m==6&&(transpose(R)*v).z<0.&&length(o.xy-pc)<.6) x*=mix(1.,.38,smoothstep(-.66,-.5,o.z));
  }
  x=x/(1.+max(x-.8,0.)*.55); c=vec4(pow(clamp(x,0.,1.),vec3(1./2.2)),1.);
}`;
/* 金屬顏色、背面砂面的粗細 */
const PINS = { gold: ['橘底金邊', [.95, .66, .20], .42, [0, 0]], black: ['黑底銀邊', [.74, .735, .73], .04, [-.1, -.12]] }, files = {};
const get = k => files[k] ??= fetch(`assets/pin-${k}.bin?v=1`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete files[k]; throw e; });
let v = null, busy = false, kind = 'gold';
async function open() {
  if (busy) return; busy = true;
  if (v) { v.stop(); v = null; busy = false; return; }
  btn.disabled = true; label('3d_rotation', '載入中');
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) throw 0;
    const buf = await get(kind);
    if (!box.isConnected) return;
    v = view(cv, gl); v.load(buf, kind);
    label('photo_library', '看照片');
  } catch { label('info', '這台裝置看不了 3D'); busy = false; return; }
  btn.disabled = false; busy = false;
}
function view(cv, gl) {
  let ni = 0;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); throw 0; } gl.attachShader(pr, o); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 0;
  gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), vb = [gl.createBuffer(), gl.createBuffer()], ib = gl.createBuffer(), tx = [gl.createTexture(), gl.createTexture()];
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.uniform1i(U('ramp'), 0); gl.uniform1i(U('ao'), 1); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  function load(buf, k) {
    const [nv, n, aw, ah] = new Uint32Array(buf, 0, 4); let at = 16;
    const take = b => { const s = at; at += b; return s; };
    const rg = new Float32Array(buf, take(40), 10), rm = new Uint8Array(buf, take(1280), 1280), P = new Int16Array(buf, take(nv * 8), nv * 4), N = new Int8Array(buf, take(nv * 4), nv * 4), I = new Uint16Array(buf, take(n * 2), n);
    at = at + 3 & ~3; const A = new Uint8Array(buf, at, aw * ah);
    [[P, 4, gl.SHORT, false, 0], [N, 3, gl.BYTE, true, 4]].forEach(([d, c, t, norm, st], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, vb[i]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, norm, st, 0); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    [[gl.RGBA8, 64, 5, gl.RGBA, rm], [gl.R8, aw, ah, gl.RED, A]].forEach(([f, w, h, g, d], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, g, gl.UNSIGNED_BYTE, d); for (const [q, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, x); });
    gl.uniform2fv(U('rg'), rg); gl.uniform3fv(U('mc'), PINS[k][1]); gl.uniform1f(U('sand'), PINS[k][2]); gl.uniform2fv(U('pc'), PINS[k][3]); ni = n;
  }
  const uR = U('R'), uF = U('F');

  const st = document.createElement('div'); st.className = 'st3'; st.innerHTML = '<i></i>'; const sh = st.firstChild; st.append(cv);
  cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '可以轉動的金屬徽章，用方向鍵也能轉');
  const sw = document.createElement('div'); sw.className = 'sw3'; st.append(sw); box.append(st);
  App.seg(sw, Object.entries(PINS).map(([k, x]) => [k, x[0]]), kind, async k => {
    kind = k; try { const b = await get(k); if (dead || kind !== k) return;
      cv.classList.add('off'); await new Promise(r => setTimeout(r, calm ? 0 : 220)); if (dead || kind !== k) return;
      load(b, k); draw(); } catch { /* 網路斷了就留在原本那款 */ } cv.classList.remove('off'); });
  let yaw = -.12, pit = .2, vy = 0, vp = 0, auto = !calm, drag = null, raf = 0, last = 0, seen = true, dead = false;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(st.clientWidth * d), h = Math.round(st.clientHeight * d); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } gl.viewport(0, 0, cv.width, cv.height); const f = 11 / (st.clientWidth < 330 ? 3.3 : 3.05); gl.uniform2f(uF, f, f * cv.width / cv.height); };
  const draw = () => {
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pit), d = Math.sin(pit);
    gl.uniformMatrix3fv(uR, false, [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0);
    sh.style.transform = `translateX(-50%) scaleX(${(.22 + .78 * Math.abs(a)).toFixed(3)})`;
  };
  const step = t => {
    raf = 0; if (dead) return; if (!cv.isConnected) return stop();
    const dt = Math.min((t - last) / 1000 || .016, .05); last = t;
    if (!drag) {
      if (auto) yaw += dt * .16;
      yaw += vy * dt; pit = Math.max(-1.25, Math.min(1.25, pit + vp * dt));
      const k = Math.exp(-dt * 2.4); vy *= k; vp *= k; if (Math.abs(vy) + Math.abs(vp) < .01) vy = vp = 0;
    }
    draw(); if (seen && (auto || drag || vy || vp)) go();
  };
  const go = () => { if (!raf && !dead) raf = requestAnimationFrame(step); };
  /* 手機：左右拖曳轉徽章，上下仍然是捲動頁面（touch-action:pan-y） */
  cv.addEventListener('pointerdown', e => { if (e.button) return; auto = false; vy = vp = 0; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; cv.setPointerCapture(e.pointerId); st.classList.add('hold'); go(); });
  cv.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const n = performance.now(), dt = Math.max((n - drag.t) / 1000, .004), s = 4.4 / Math.max(st.clientWidth, 200), dx = (e.clientX - drag.x) * s, dy = (e.clientY - drag.y) * s * .8;
    yaw += dx; pit = Math.max(-1.25, Math.min(1.25, pit + dy)); vy = vy * .6 + dx / dt * .4; vp = vp * .6 + dy / dt * .4;
    drag.x = e.clientX; drag.y = e.clientY; drag.t = n; go();
  });
  const up = e => { if (drag?.id !== e.pointerId) return; if (performance.now() - drag.t > 90 || calm) vy = vp = 0; vy = Math.max(-6, Math.min(6, vy)); vp = Math.max(-5, Math.min(5, vp)); drag = null; st.classList.remove('hold'); go(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); auto = false; if (calm) { yaw += k[0] * .2; pit = Math.max(-1.25, Math.min(1.25, pit + k[1] * .15)); } else { vy += k[0] * .9; vp += k[1] * .7; } go(); });
  const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) { last = 0; go(); } }); io.observe(st);
  const ro = new ResizeObserver(() => { if (dead) return; size(); draw(); }); ro.observe(st);
  function stop() {
    if (dead) return; dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
    box.classList.remove('on'); label('3d_rotation', '轉轉看');
    setTimeout(() => { st.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }, 700);
  }
  cv.addEventListener('webglcontextlost', () => { if (!dead) { stop(); v = null; } });
  size(); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on')));
  return { stop, load: (b, k) => { load(b, k); draw(); } };
}
btn.hidden = !window.WebGL2RenderingContext;
btn.addEventListener('click', open);
})();
