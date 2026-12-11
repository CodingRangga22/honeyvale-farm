// A tiny WebGL2 engine written for this game: matrix math, a few low-poly meshes (box, cylinder,
// cone, sphere, roof prism), one lit shader with faceted shading and distance haze, a sky
// gradient pass, and a camera that can project world points to the screen and screen points
// back onto the ground. World units equal the 2D layout's pixels; Y is up, Z points at the viewer.

const GL3D = { ok: false, gl: null, prog: null, sky: null, meshes: {}, vp: null, inv: null, eye: [0, 0, 0], colors: {} };

// ---------- matrices (column-major, like WebGL) ----------
function m4mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return o;
}

function m4persp(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

function v3sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function v3norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function v3cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

function m4lookAt(eye, target, up) {
  const z = v3norm(v3sub(eye, target));
  const x = v3norm(v3cross(up, z));
  const y = v3cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
    -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]),
    -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]),
    -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]), 1,
  ]);
}

function m4invert(m) {
  const inv = new Float32Array(16);
  inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
  inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
  inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
  inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
  inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
  inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
  inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
  inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
  inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
  inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
  inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
  inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
  inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
  inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
  inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
  inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
  const det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
  for (let i = 0; i < 16; i++) inv[i] /= det || 1;
  return inv;
}

// Model matrix: translate, then rotate about Y, X and Z, then scale.
function M(tx, ty, tz, sx, sy, sz, ry, rx, rz) {
  const cy = Math.cos(ry || 0), syn = Math.sin(ry || 0);
  const cx = Math.cos(rx || 0), sxn = Math.sin(rx || 0);
  const cz = Math.cos(rz || 0), szn = Math.sin(rz || 0);
  // R = Ry * Rx * Rz
  const r00 = cy * cz + syn * sxn * szn, r01 = -cy * szn + syn * sxn * cz, r02 = syn * cx;
  const r10 = cx * szn, r11 = cx * cz, r12 = -sxn;
  const r20 = -syn * cz + cy * sxn * szn, r21 = syn * szn + cy * sxn * cz, r22 = cy * cx;
  return new Float32Array([
    r00 * sx, r10 * sx, r20 * sx, 0,
    r01 * sy, r11 * sy, r21 * sy, 0,
    r02 * sz, r12 * sz, r22 * sz, 0,
    tx, ty, tz, 1,
  ]);
}

// ---------- meshes (positions only: the shader shades each facet flat) ----------
function meshBox() {
  const p = [];
  const v = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 1, -0.5], [-0.5, 1, -0.5], [-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5]];
  const faces = [[4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3], [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4]];
  for (const f of faces) for (const i of [f[0], f[1], f[2], f[0], f[2], f[3]]) p.push(v[i][0], v[i][1], v[i][2]);
  return p;
}

function meshCylinder(n, top) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
    const x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
    p.push(x0, 0, z0, x1, 0, z1, x1 * top, 1, z1 * top);
    if (top > 0) p.push(x0, 0, z0, x1 * top, 1, z1 * top, x0 * top, 1, z0 * top);
    p.push(0, 0, 0, x1, 0, z1, x0, 0, z0);
    if (top > 0) p.push(0, 1, 0, x0 * top, 1, z0 * top, x1 * top, 1, z1 * top);
  }
  return p;
}

function meshSphere(lat, lon) {
  const p = [];
  const pt = function (i, j) {
    const th = i / lat * Math.PI, ph = j / lon * Math.PI * 2;
    return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
  };
  for (let i = 0; i < lat; i++) {
    for (let j = 0; j < lon; j++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
      p.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return p;
}

// Roof prism: triangle cross-section in the Z-Y plane, ridge along X at y = 1.
function meshPrism() {
  const p = [];
  const A = [-0.5, 0, -0.5], B = [-0.5, 0, 0.5], C = [-0.5, 1, 0];
  const D = [0.5, 0, -0.5], E = [0.5, 0, 0.5], F = [0.5, 1, 0];
  const tri = function (a, b, c) { p.push(...a, ...b, ...c); };
  tri(A, B, C); tri(D, F, E);
  tri(B, E, F); tri(B, F, C);
  tri(A, C, F); tri(A, F, D);
  tri(A, D, E); tri(A, E, B);
  return p;
}

// ---------- setup ----------
const VS_LIT = `#version 300 es
in vec3 aPos;
uniform mat4 uVP, uM;
uniform vec3 uBend;
out vec3 vW;
// The land beyond the farm curves gently away, like a small planet, so a high farm camera
// still sees the sky and the far hills above the buildings. uBend = (start z, k, length).
float bendDrop(float z) {
  float d = uBend.x - z;
  if (d <= 0.0) return 0.0;
  if (d < uBend.z) return uBend.y * d * d;
  return uBend.y * uBend.z * (2.0 * d - uBend.z);
}
void main() { vec4 w = uM * vec4(aPos, 1.0); vW = w.xyz; w.y -= bendDrop(w.z); gl_Position = uVP * w; }`;

const FS_LIT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vW;
uniform vec3 uColor, uSun, uEye, uFog, uAmb, uSunCol;
uniform float uAlpha, uFogNear, uFogFar, uGlow, uUseShadow, uRim;
uniform mat4 uLVP;
uniform sampler2DShadow uShadow;
out vec4 o;
float shadowAt(vec3 w) {
  vec4 ls = uLVP * vec4(w, 1.0);
  vec3 sc = ls.xyz / ls.w * 0.5 + 0.5;
  if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;
  float s = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    s += texture(uShadow, vec3(sc.xy + vec2(float(x), float(y)) / 2048.0, sc.z - 0.0025));
  }
  return s / 9.0;
}
void main() {
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
  if (dot(n, uEye - vW) < 0.0) n = -n;
  float sh = uUseShadow > 0.5 ? shadowAt(vW) : 1.0;
  float d = max(dot(n, uSun), 0.0) * sh;
  float hemi = n.y * 0.5 + 0.5;
  vec3 c = uColor * ((0.34 + 0.2 * hemi) * uAmb + 0.72 * d * uSunCol);
  c = mix(c, uColor, uGlow);
  float rim = 1.0 - abs(dot(n, normalize(uEye - vW)));
  c += vec3(1.0, 0.86, 0.55) * pow(rim, 1.6) * uRim;
  float f = clamp((length(vW - uEye) - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  c = mix(c, uFog, f * 0.85 * (1.0 - step(0.95, uGlow)));
  o = vec4(c, uAlpha);
}`;

const VS_DEPTH = `#version 300 es
in vec3 aPos;
uniform mat4 uVP, uM;
void main() { gl_Position = uVP * uM * vec4(aPos, 1.0); }`;

const FS_DEPTH = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(1.0); }`;

const SHADOW_SIZE = 2048;

function m4ortho(l, r, b, t, n, f) {
  return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]);
}

const VS_SKY = `#version 300 es
in vec2 aPos; out float vY;
void main() { vY = aPos.y * 0.5 + 0.5; gl_Position = vec4(aPos, 0.999, 1.0); }`;

const FS_SKY = `#version 300 es
precision highp float;
in float vY; uniform vec3 uTop, uMid, uLow; out vec4 o;
void main() {
  vec3 c = vY > 0.55 ? mix(uMid, uTop, (vY - 0.55) / 0.45) : mix(uLow, uMid, vY / 0.55);
  o = vec4(c, 1.0);
}`;

function glCompile(gl, vs, fs) {
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, 'aPos');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  return prog;
}

function glMesh(gl, data, size) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, size || 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return { vao: vao, count: data.length / (size || 3) };
}

function initGL3D(canvas) {
  let gl = null;
  try { gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true, alpha: false }); } catch (e) { gl = null; }
  if (!gl) return false;
  try {
    GL3D.gl = gl;
    GL3D.prog = glCompile(gl, VS_LIT, FS_LIT);
    GL3D.glows = [];
    GL3D.sky = glCompile(gl, VS_SKY, FS_SKY);
    GL3D.u = {};
    for (const n of ['uVP', 'uM', 'uColor', 'uSun', 'uEye', 'uFog', 'uAlpha', 'uFogNear', 'uFogFar', 'uGlow', 'uUseShadow', 'uLVP', 'uShadow', 'uAmb', 'uSunCol', 'uBend', 'uRim']) GL3D.u[n] = gl.getUniformLocation(GL3D.prog, n);
    // Sun shadow map: a depth texture rendered from the sun, sampled with hardware PCF.
    GL3D.depth = glCompile(gl, VS_DEPTH, FS_DEPTH);
    GL3D.du = { vp: gl.getUniformLocation(GL3D.depth, 'uVP'), m: gl.getUniformLocation(GL3D.depth, 'uM') };
    GL3D.shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, GL3D.shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    GL3D.shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, GL3D.shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, GL3D.shadowTex, 0);
    GL3D.shadowOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    GL3D.su = { top: gl.getUniformLocation(GL3D.sky, 'uTop'), mid: gl.getUniformLocation(GL3D.sky, 'uMid'), low: gl.getUniformLocation(GL3D.sky, 'uLow') };
    GL3D.meshes = {
      box: glMesh(gl, meshBox()),
      cyl: glMesh(gl, meshCylinder(14, 1)),
      cyl6: glMesh(gl, meshCylinder(6, 1)),
      cone: glMesh(gl, meshCylinder(14, 0)),
      frustum: glMesh(gl, meshCylinder(10, 0.62)),
      sphere: glMesh(gl, meshSphere(10, 14)),
      ball: glMesh(gl, meshSphere(6, 8)),
      prism: glMesh(gl, meshPrism()),
      sky: glMesh(gl, [-1, -1, 3, -1, -1, 3], 2),
    };
    initBatch3D();
    GL3D.ok = true;
  } catch (err) {
    console.warn('3D disabled: ' + err.message);
    GL3D.ok = false;
  }
  return GL3D.ok;
}

function hexColor(h) {
  let c = GL3D.colors[h];
  if (!c) {
    if (h.charAt(0) === '#') {
      const n = parseInt(h.slice(1), 16);
      c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
    } else {
      c = h.replace(/[^0-9,]/g, '').split(',').slice(0, 3).map(function (v) { return Number(v) / 255; });
    }
    GL3D.colors[h] = c;
  }
  return c;
}

// The camera looks over the farm from the south, tilted down at the field.
const CAMERA = { eye: [640, 380, 1100], target: [640, 0, 300], fov: 0.85 };

let SUN_DIR = v3norm([-0.7, 0.55, 0.22]);
// Light set by the renderer for the time of day: ambient tint, sun tint, sun direction.
const LIGHT = { amb: [1, 1, 1], sun: [1, 1, 1] };
function setLight(amb, sun, dir) { LIGHT.amb = amb; LIGHT.sun = sun; SUN_DIR = v3norm(dir); }

// Pass 1: depth from the sun over the farm. Every opaque mesh drawn until beginFrame3D lands
// in the shadow map.
function beginShadowPass() {
  const gl = GL3D.gl;
  GL3D.pass = GL3D.shadowOk ? 'shadow' : 'off';
  if (!GL3D.shadowOk) return;
  const c = [640, 0, 300];
  const eye = [c[0] + SUN_DIR[0] * 2400, c[1] + SUN_DIR[1] * 2400, c[2] + SUN_DIR[2] * 2400];
  GL3D.lvp = m4mul(m4ortho(-1150, 1150, -1000, 1000, 200, 5200), m4lookAt(eye, c, [0, 1, 0]));
  gl.bindFramebuffer(gl.FRAMEBUFFER, GL3D.shadowFbo);
  gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.useProgram(GL3D.depth);
  gl.uniformMatrix4fv(GL3D.du.vp, false, GL3D.lvp);
}

// Pass 2: the sky gradient, then lit colour with the shadow map bound.
function beginFrame3D(skyTop, skyMid, skyLow, fog) {
  const gl = GL3D.gl;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  GL3D.pass = 'color';
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(GL3D.sky);
  gl.uniform3fv(GL3D.su.top, hexColor(skyTop));
  gl.uniform3fv(GL3D.su.mid, hexColor(skyMid));
  gl.uniform3fv(GL3D.su.low, hexColor(skyLow));
  gl.bindVertexArray(GL3D.meshes.sky.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const view = m4lookAt(CAMERA.eye, CAMERA.target, [0, 1, 0]);
  const proj = m4persp(CAMERA.fov, SCREEN_W / SCREEN_H, 20, 12000);
  // Lens shift, like an architecture camera: the image moves up without tilting the camera,
  // so tall buildings stay upright and the sky stays in frame above the field.
  proj[9] = -(CAMERA.shift || 0);
  GL3D.vp = m4mul(proj, view);
  GL3D.inv = m4invert(GL3D.vp);
  GL3D.eye = CAMERA.eye;
  gl.useProgram(GL3D.prog);
  gl.uniformMatrix4fv(GL3D.u.uVP, false, GL3D.vp);
  gl.uniform3fv(GL3D.u.uSun, SUN_DIR);
  gl.uniform3fv(GL3D.u.uAmb, LIGHT.amb);
  gl.uniform3fv(GL3D.u.uSunCol, LIGHT.sun);
  gl.uniform1f(GL3D.u.uUseShadow, GL3D.shadowOk ? 1 : 0);
  if (GL3D.shadowOk) {
    gl.uniformMatrix4fv(GL3D.u.uLVP, false, GL3D.lvp);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, GL3D.shadowTex);
    gl.uniform1i(GL3D.u.uShadow, 0);
  }
  gl.uniform3fv(GL3D.u.uEye, CAMERA.eye);
  setBend3D(true);
  // Haze: distance fades toward the horizon colour, so hills and mountains turn blue and soft.
  GL3D.fogColor = hexColor(fog);
  GL3D.fogNear = 1500;
  GL3D.fogFar = 6200;
  GL3D.glows = [];
  gl.uniform3fv(GL3D.u.uFog, GL3D.fogColor);
  gl.uniform1f(GL3D.u.uFogNear, GL3D.fogNear);
  gl.uniform1f(GL3D.u.uFogFar, GL3D.fogFar);
  gl.uniform1f(GL3D.u.uAlpha, 1);
  gl.uniform1f(GL3D.u.uGlow, 0);
  gl.uniform1f(GL3D.u.uRim, 0);
}

// Draw one mesh with a model matrix and a "#rrggbb" colour; alpha and glow are optional.
function drawMesh(name, m, color, alpha, glow) {
  const gl = GL3D.gl, mesh = GL3D.meshes[name];
  if (GL3D.pass === 'off') return;
  if (GL3D.pass === 'shadow') {
    // Glowing things (sky, clouds, sun, lamps) and see-through things cast no shadow.
    if ((alpha !== undefined && alpha < 1) || (glow !== undefined && glow > 0.5)) return;
    gl.uniformMatrix4fv(GL3D.du.m, false, m);
    gl.bindVertexArray(mesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    return;
  }
  gl.uniformMatrix4fv(GL3D.u.uM, false, m);
  gl.uniform3fv(GL3D.u.uColor, hexColor(color));
  // Bright lamps, windows and bulbs are remembered for the bloom pass drawn over the frame.
  if (glow !== undefined && glow >= 0.9 && !GL3D.noBloom && GL3D.glows.length < 200) GL3D.glows.push({ x: m[12], y: m[13] + (GL3D.noBend ? bendDropRaw(m[14]) : 0), z: m[14], r: Math.hypot(m[0], m[1], m[2]), color: color });
  if (alpha !== undefined) gl.uniform1f(GL3D.u.uAlpha, alpha);
  if (glow !== undefined) gl.uniform1f(GL3D.u.uGlow, glow);
  gl.bindVertexArray(mesh.vao);
  gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  if (alpha !== undefined) gl.uniform1f(GL3D.u.uAlpha, 1);
  if (glow !== undefined) gl.uniform1f(GL3D.u.uGlow, 0);
}

// A warm rim light on facets seen edge-on (used on the farmer so she stands out).
function setRim3D(k) {
  if (GL3D.pass === 'color') GL3D.gl.uniform1f(GL3D.u.uRim, k);
}

// A soft contact shadow: a flat dark disc just above the ground.
function drawShadow(x, z, rx, rz) {
  const gl = GL3D.gl;
  if (GL3D.pass !== 'color') return;
  gl.depthMask(false);
  drawMesh('cyl', M(x, 0.7, z, rx, 0.2, rz), '#14200c', GL3D.shadowOk ? 0.2 : 0.28);
  gl.depthMask(true);
}

// World point to canvas pixels (1280x800 space); null when behind the camera.
// The same far-land curve as the vertex shaders, so labels and picking line up with it.
function bendDrop3D(z) { return GL3D.noBend ? 0 : bendDropRaw(z); }

function bendDropRaw(z) {
  const b = CAMERA.bend;
  if (!b) return 0;
  const d = b[0] - z;
  if (d <= 0) return 0;
  if (d < b[2]) return b[1] * d * d;
  return b[1] * b[2] * (2 * d - b[2]);
}

// Sky objects (sun, moon, clouds, birds) are not part of the land, so they skip the curve.
function setBend3D(on) {
  GL3D.noBend = !on;
  const b = on && CAMERA.bend ? CAMERA.bend : [0, 0, 1];
  GL3D.gl.uniform3fv(GL3D.u.uBend, b);
}

function project3D(x, y, z) {
  const m = GL3D.vp;
  y -= bendDrop3D(z);
  const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw <= 0) return null;
  return { x: (cx / cw + 1) / 2 * SCREEN_W, y: (1 - cy / cw) / 2 * SCREEN_H };
}

// Canvas pixels to the ground plane (y = 0), in the 2D layout's x/y coordinates.
function screenToGround(sx, sy) {
  const m = GL3D.inv;
  const nx = sx / SCREEN_W * 2 - 1, ny = 1 - sy / SCREEN_H * 2;
  const un = function (z) {
    const x = m[0] * nx + m[4] * ny + m[8] * z + m[12];
    const y = m[1] * nx + m[5] * ny + m[9] * z + m[13];
    const zz = m[2] * nx + m[6] * ny + m[10] * z + m[14];
    const w = m[3] * nx + m[7] * ny + m[11] * z + m[15];
    return [x / w, y / w, zz / w];
  };
  const a = un(-1), b = un(1);
  const t = a[1] / (a[1] - b[1]);
  return { x: a[0] + (b[0] - a[0]) * t, y: a[2] + (b[2] - a[2]) * t };
}
