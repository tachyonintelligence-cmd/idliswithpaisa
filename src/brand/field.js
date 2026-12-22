// Hero visual: a human face made of points, speaking. What it says leaves the lips as loose, noisy
// strands and settles into ordered lines. Plain WebGL, one draw call, all motion on the GPU.
import { runWhileVisible, reducedMotion } from './hooks.js';
import { asset } from '../config/site.js';

const VERT = `
attribute vec3 p, n, m; attribute vec4 r; attribute float k;
uniform float t, intro, leave, aspect, px, scale, yaw, floorY; uniform vec2 at, ptr;
varying float a;
mat2 rot(float x){ float s=sin(x), c=cos(x); return mat2(c,-s,s,c); }
float voice(float t){ // syllables inside phrases, with pauses between them
  float phrase = smoothstep(-0.25, 0.35, sin(t*0.62) + 0.35*sin(t*0.23));
  return phrase*(0.35 + 0.65*abs(sin(t*4.3)*sin(t*2.6 + 1.0)));
}
vec3 turn(vec3 q){
  q.xz = rot(yaw + 0.05*sin(t*0.27) + ptr.x*0.12)*q.xz;
  q.xy = rot(0.03*sin(t*0.41) + ptr.y*0.05 - 0.34)*q.xy;
  return q;
}
void main(){
  vec3 q; float size = 1.0; a = 0.0;
  if (k < 0.5) {
    vec3 h = turn(p + m*voice(t)*0.32), f = turn(n);
    float facing = f.z;
    float key = max(dot(f, normalize(vec3(0.90, 0.30, 0.32))), 0.0), rim = pow(1.0 - abs(facing), 3.0);
    float front = smoothstep(-0.28, 0.24, p.z);
    a = 0.05 + 0.20*front + 0.85*pow(key, 3.0) + rim*(0.10 + 1.1*step(0.0, f.x)*front);
    a += step(0.985, r.x*r.z + r.w*0.03)*0.7; // a few bright specks
    a *= 1.0 - 0.92*smoothstep(0.17, 0.09, distance(p.yz, vec2(0.03, -0.09)))*smoothstep(0.24, 0.29, abs(p.x)); // no ear, as a clean silhouette
    a *= smoothstep(-0.25, 0.12, facing)*(0.5 + 0.5*r.y);
    // the back of the head and the neck are unfinished: points slip away from them
    float edge = smoothstep(0.05, -0.45, p.z)*0.8 + smoothstep(-0.40, -0.56, p.y - p.z*0.25)*1.4;
    float slip = step(1.0 - 0.75*min(edge, 1.0), r.x), life = fract(r.w + t*0.045*(0.5 + r.z));
    h += slip*life*vec3(-0.55, 0.16*sin(r.y*20.0 + t*0.3) + 0.06, 0.0)*(0.3 + r.z);
    a *= mix(1.0, (1.0 - life)*0.75, slip);
    h.xy += 0.0035*vec2(sin(t*1.3 + r.x*40.0), cos(t*1.1 + r.y*40.0));
    size = 0.75 + 0.6*r.z + key*0.25;
    a *= smoothstep(floorY - 0.22, floorY, h.y*scale + at.y); // keeps the text below the face clear
    float g = pow(1.0 - clamp(intro*1.35 - r.x*0.35, 0.0, 1.0), 3.0);
    q = h*scale; q.xy += at;
    q += (r.xyz*2.0 - 1.0)*vec3(aspect*1.3, 1.3, 0.8)*g;
    a *= 1.0 - g*0.7;
  } else if (k < 1.5) {
    vec3 lip = turn(vec3(0.0, -0.212, 0.385))*scale; lip.xy += at;
    float s = fract(r.x + t*0.05*(0.75 + 0.5*r.y)), lane = floor(r.z*19.0) - 9.0;
    // leaves the lips and throat close to the skin, then sweeps up and settles into lines
    float x1 = aspect*1.22, order = smoothstep(0.5, 1.0, s), open = smoothstep(0.0, 0.3, s);
    q = lip; q.x = mix(lip.x - 0.05 - 0.03*r.z, x1, s);
    float u = q.x*2.6 - t*0.7 + lane*0.16;
    float wave = (sin(u)*0.085 + sin(u*2.1 + lane*0.8)*0.035 + sin(u*5.3 - t)*0.012)*open;
    wave += (r.w - 0.5)*0.10*open*r.y;
    float rise = (0.40*smoothstep(0.02, 0.7, s) + 0.06*s)*min(1.0, (x1 - lip.x)/1.3);
    q.y = lip.y - 0.10*(1.0 - open)*r.z*r.z + rise + mix(wave + lane*0.013*open, lane*0.024, order*0.8);
    q.z = 0.25*sin(u*0.7 + lane*0.4)*open*(1.0 - order);
    float said = 0.35 + 0.65*voice(t - s*5.0);
    a = smoothstep(0.0, 0.14, s)*(0.22 + 0.78*r.w*r.w)*said*smoothstep(1.0, 0.8, s)*smoothstep(0.55, 1.0, intro);
    size = 0.7 + 0.7*r.w;
  } else {
    q = vec3((r.x*2.0 - 1.0)*aspect*1.1, fract(r.y + t*0.006*(r.z + 0.3))*2.2 - 1.1, r.z - 0.5);
    a = 0.05 + 0.3*pow(r.w, 6.0); a *= intro; size = 0.8;
  }
  // leaving: the camera flies into the face, which comes apart around it
  float fly = leave*leave; vec2 eye = at + vec2(0.16, 0.06)*scale;
  q.xy = (q.xy - eye)*(1.0 + fly*(5.0 + r.z*4.0)) + eye*(1.0 - leave);
  q.xy += (r.xy - 0.5)*fly*1.6; size *= 1.0 + fly*1.6; a *= 1.0 - smoothstep(0.8, 1.0, leave);
  float z = 1.0/(1.0 - q.z*0.22);
  gl_Position = vec4(q.x*z/aspect, q.y*z, 0.0, 1.0);
  gl_PointSize = px*size*z;
}`;

const FRAG = `
precision mediump float; varying float a;
void main(){ float d = 1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5)); gl_FragColor = vec4(1.0)*a*d; }`;

const STRIDE = 14;

// Scatters points over the head mesh, more densely over the face, then adds the voice and a little dust.
function build(buffer, heads, voices, dust) {
  const [nv, nt] = new Uint32Array(buffer, 0, 2);
  const unpack = (off) => Float32Array.from(new Int16Array(buffer, off, nv * 3), (x) => x / 20000);
  const v = unpack(8), mouth = unpack(8 + nv * 6), tri = new Uint16Array(buffer, 8 + nv * 12, nt * 3);
  const normal = new Float32Array(nv * 3), sum = new Float32Array(nt);
  let total = 0;
  for (let i = 0; i < nt; i++) {
    const [a, b, c] = [tri[i * 3] * 3, tri[i * 3 + 1] * 3, tri[i * 3 + 2] * 3];
    const e = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], f = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]];
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const p of [a, b, c]) for (let k = 0; k < 3; k++) normal[p + k] += n[k];
    total += Math.hypot(...n) * (v[a + 2] > 0.02 && v[a + 1] > -0.42 ? 2.4 : 1);
    sum[i] = total;
  }
  for (let i = 0; i < nv * 3; i += 3) {
    const l = Math.hypot(normal[i], normal[i + 1], normal[i + 2]) || 1;
    normal[i] /= l; normal[i + 1] /= l; normal[i + 2] /= l;
  }
  const count = heads + voices + dust, out = new Float32Array(count * STRIDE), R = Math.random;
  for (let i = 0, j = 0; i < count; i++) {
    const o = i * STRIDE;
    if (i < heads) {
      const goal = ((i + R()) / heads) * total;
      while (j < nt - 1 && sum[j] < goal) j++;
      let s = R(), t = R();
      if (s + t > 1) { s = 1 - s; t = 1 - t; }
      const w = [1 - s - t, s, t];
      for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) {
        const p = tri[j * 3 + c] * 3 + k;
        out[o + k] += v[p] * w[c]; out[o + 3 + k] += normal[p] * w[c]; out[o + 6 + k] += mouth[p] * w[c];
      }
    }
    for (let k = 9; k < 13; k++) out[o + k] = R();
    out[o + 13] = i < heads ? 0 : i < heads + voices ? 1 : 2;
  }
  return out;
}

export function startField(canvas, state) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const small = innerWidth < 760, parts = small ? [42000, 6500, 400] : [130000, 17000, 1100], count = parts[0] + parts[1] + parts[2];
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return () => {}; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  const u = Object.fromEntries(['t', 'intro', 'leave', 'aspect', 'px', 'scale', 'yaw', 'floorY', 'at', 'ptr'].map((x) => [x, gl.getUniformLocation(prog, x)]));

  let aspect = 1, dpr = 1, ready = false, stop = () => {}, ended = false, begin = 0;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75);
    canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
    aspect = canvas.width / canvas.height;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  size();

  const still = reducedMotion(), ptr = [0, 0], aim = [0, 0];
  const draw = (now) => {
    const x = Math.min(1, Math.max(0, (now - begin) / 2.4)), tall = aspect < 0.9;
    ptr[0] += (aim[0] - ptr[0]) * 0.05; ptr[1] += (aim[1] - ptr[1]) * 0.05;
    gl.uniform1f(u.t, still ? 2.2 : now); gl.uniform1f(u.intro, still ? 1 : x); gl.uniform1f(u.leave, state.leave);
    gl.uniform1f(u.aspect, aspect); gl.uniform1f(u.px, dpr * (small ? 1.3 : 1.45)); gl.uniform1f(u.yaw, 1.12);
    gl.uniform1f(u.scale, tall ? Math.min(1.05, aspect * 2.1) : 1.42);
    gl.uniform2f(u.at, tall ? -0.12 : -0.1, tall ? 0.33 : 0.13);
    gl.uniform1f(u.floorY, small ? -0.12 : -0.55);
    gl.uniform2f(u.ptr, ptr[0], ptr[1]);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, count);
  };

  fetch(asset('face.bin')).then((r) => { if (!r.ok) throw new Error(`face.bin ${r.status}`); return r.arrayBuffer(); }).then((face) => {
    if (ended) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, build(face, ...parts), gl.STATIC_DRAW);
    let off = 0;
    for (const [name, n] of [['p', 3], ['n', 3], ['m', 3], ['r', 4], ['k', 1]]) {
      const l = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, STRIDE * 4, off); off += n * 4;
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    begin = performance.now() / 1000 + (document.documentElement.classList.contains('seen') ? 0 : 1.1); // starts as the loader opens
    ready = true;
    stop = runWhileVisible(canvas, draw);
  }).catch((e) => console.warn('Hero visual not loaded:', e.message));

  const resize = () => { size(); if (still && ready) draw(0); };
  const move = (e) => { if (e.pointerType === 'mouse') { aim[0] = (e.clientX / innerWidth) * 2 - 1; aim[1] = 1 - (e.clientY / innerHeight) * 2; } };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas); addEventListener('pointermove', move, { passive: true });
  return () => { ended = true; stop(); ro.disconnect(); removeEventListener('pointermove', move); };
}
