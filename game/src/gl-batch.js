// Static batches: thousands of small pieces (grass blades, clover, pebbles, fallen leaves,
// wildflowers, reeds) merged into one vertex buffer with a colour and a wind weight per vertex,
// drawn in a single call. The vertex shader sways every vertex by its wind weight, so grass
// bends in the breeze and hard in a storm without any work on the CPU.

const VS_BATCH = `#version 300 es
in vec3 aPos;
in vec3 aCol;
in float aWind;
uniform mat4 uVP;
uniform float uTime, uWindAmp;
uniform vec3 uBend;
out vec3 vW;
out vec3 vC;
// The land beyond the farm curves gently away, like a small planet, so a high farm camera
// still sees the sky and the far hills above the buildings. uBend = (start z, k, length).
float bendDrop(float z) {
  float d = uBend.x - z;
  if (d <= 0.0) return 0.0;
  if (d < uBend.z) return uBend.y * d * d;
  return uBend.y * uBend.z * (2.0 * d - uBend.z);
}
void main() {
  vec3 p = aPos;
  float ph = uTime * 2.2 + p.x * 0.021 + p.z * 0.033;
  p.x += (sin(ph) * 0.6 + 0.5) * aWind * uWindAmp;
  p.z += cos(ph * 0.7) * aWind * uWindAmp * 0.35;
  p.y -= aWind * uWindAmp * 0.12;
  vW = p; vC = aCol;
  gl_Position = uVP * vec4(p.x, p.y - bendDrop(p.z), p.z, 1.0);
}`;

const FS_BATCH = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vW;
in vec3 vC;
uniform vec3 uSun, uEye, uFog, uAmb, uSunCol;
uniform float uFogNear, uFogFar, uUseShadow;
uniform mat4 uLVP;
uniform sampler2DShadow uShadow;
out vec4 o;
void main() {
  float sh = 1.0;
  if (uUseShadow > 0.5) {
    vec4 ls = uLVP * vec4(vW, 1.0);
    vec3 sc = ls.xyz / ls.w * 0.5 + 0.5;
    if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0) {
      sh = 0.0;
      for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++)
        sh += texture(uShadow, vec3(sc.xy + vec2(float(x), float(y)) / 2048.0, sc.z - 0.003));
      sh /= 9.0;
    }
  }
  // Thin blades light like the ground they grow from: mostly from above.
  float d = max(uSun.y, 0.0) * 0.9 * sh;
  vec3 c = vC * (0.46 * uAmb + 0.7 * d * uSunCol);
  float f = clamp((length(vW - uEye) - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  c = mix(c, uFog, f * 0.85);
  o = vec4(c, 1.0);
}`;

const BATCH = { prog: null, u: null, cache: {} };

function initBatch3D() {
  const gl = GL3D.gl;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS_BATCH], [gl.FRAGMENT_SHADER, FS_BATCH]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, 'aPos');
  gl.bindAttribLocation(prog, 1, 'aCol');
  gl.bindAttribLocation(prog, 2, 'aWind');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  BATCH.prog = prog;
  BATCH.u = {};
  for (const n of ['uVP', 'uTime', 'uWindAmp', 'uSun', 'uEye', 'uFog', 'uAmb', 'uSunCol', 'uFogNear', 'uFogFar', 'uUseShadow', 'uLVP', 'uShadow', 'uBend']) BATCH.u[n] = gl.getUniformLocation(prog, n);
}

// A builder collects triangles; upload() turns them into one interleaved buffer.
function newBatch() {
  return { v: [], tri: function (a, b, c, col, wa, wb, wc) {
    this.v.push(a[0], a[1], a[2], col[0], col[1], col[2], wa || 0,
      b[0], b[1], b[2], col[0], col[1], col[2], wb || 0,
      c[0], c[1], c[2], col[0], col[1], col[2], wc || 0);
  } };
}

function uploadBatch(b) {
  const gl = GL3D.gl;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.v), gl.STATIC_DRAW);
  const stride = 7 * 4;
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 24);
  gl.bindVertexArray(null);
  return { vao: vao, count: b.v.length / 7 };
}

// Draw a cached batch in the colour pass (batches cast no shadow, they only receive it).
function drawBatch(key, build, time, windAmp) {
  if (GL3D.pass !== 'color' || !BATCH.prog) return;
  const gl = GL3D.gl;
  let mesh = BATCH.cache[key];
  if (!mesh) { mesh = uploadBatch(build()); BATCH.cache[key] = mesh; }
  gl.useProgram(BATCH.prog);
  const u = BATCH.u;
  gl.uniformMatrix4fv(u.uVP, false, GL3D.vp);
  gl.uniform1f(u.uTime, time);
  gl.uniform1f(u.uWindAmp, windAmp);
  gl.uniform3fv(u.uBend, CAMERA.bend || [0, 0, 1]);
  gl.uniform3fv(u.uSun, SUN_DIR);
  gl.uniform3fv(u.uEye, CAMERA.eye);
  gl.uniform3fv(u.uFog, GL3D.fogColor);
  gl.uniform3fv(u.uAmb, LIGHT.amb);
  gl.uniform3fv(u.uSunCol, LIGHT.sun);
  gl.uniform1f(u.uFogNear, GL3D.fogNear);
  gl.uniform1f(u.uFogFar, GL3D.fogFar);
  gl.uniform1f(u.uUseShadow, GL3D.shadowOk ? 1 : 0);
  if (GL3D.shadowOk) {
    gl.uniformMatrix4fv(u.uLVP, false, GL3D.lvp);
    gl.uniform1i(u.uShadow, 0);
  }
  gl.bindVertexArray(mesh.vao);
  gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  gl.useProgram(GL3D.prog);
}

// Seeded random numbers, so every batch (and every screenshot) is the same each run.
function seededRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
