// Небо й море для програми дня (WebGL). Усе малюється формулами, без фото й бібліотек.
// Кольори — з палітри сайту: шавлія, пісок, льон, золото, море з першого екрана; ніч — глибока синя.
// uT: 0 — день, 1 — золота година, 2 — захід, 3 — ніч. uParty — світло вечірки.
const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uT, uParty;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }

vec3 ramp(vec3 a, vec3 b, vec3 c, vec3 d){
  return mix(mix(mix(a, b, smoothstep(0., 1., uT)), c, smoothstep(1., 2., uT)), d, smoothstep(2.15, 2.9, uT));
}
float HOR = .34;  // висота обрію; на телефоні нижче, щоб сонце й місяць було видно під розкладом
float DISC = 1.;  // розмір сонця й місяця

vec2 sunPos(float asp){
  float k = clamp(uT / 2.35, 0., 1.);
  return vec2(asp * mix(.2, asp < 1. ? .62 : .77, k), mix(.93, HOR - .07, k * k * .55 + k * .45));
}
vec2 moonPos(float asp){ return vec2(asp * (asp < .8 ? .68 : .76), mix(HOR + .03, asp < .8 ? HOR + .052 : .6, smoothstep(2.6, 3.4, uT))); }

vec3 sky(vec2 p, float asp){
  float h = clamp((p.y - HOR) / (1. - HOR), 0., 1.);
  vec3 zen = ramp(vec3(0.725,0.792,0.792), vec3(0.773,0.808,0.761), vec3(0.455,0.514,0.435), vec3(0.071,0.110,0.188));
  vec3 mid = ramp(vec3(0.863,0.898,0.882), vec3(0.910,0.871,0.784), vec3(0.804,0.710,0.588), vec3(0.145,0.204,0.302));
  vec3 low = ramp(vec3(0.965,0.957,0.925), vec3(0.949,0.867,0.690), vec3(0.902,0.745,0.502), vec3(0.353,0.412,0.502));
  vec3 c = mix(low, mid, smoothstep(0., .38, h));
  c = mix(c, zen, smoothstep(.25, .95, h));
  float night = smoothstep(2.3, 2.95, uT);
  vec2 s = sunPos(asp); float d = length(p - s);
  vec3 sc = ramp(vec3(1.,.97,.88), vec3(1.,.90,.68), vec3(1.,.70,.47), vec3(0.));
  float up = 1. - night;
  // «екран», а не додавання: сяйво не вибілюється в зеленувато-жовте
  c = 1. - (1. - c) * (1. - sc * (.34 * exp(-d * 4.5) + .42 * exp(-d * 13.)) * up);
  // хмари, підсвічені знизу сонцем
  float cl = fbm(vec2(p.x * 2.1 + uTime * .012, p.y * 6.5) + 3.);
  cl = smoothstep(.5, .82, cl) * smoothstep(.02, .2, h) * (1. - smoothstep(.6, 1., h));
  vec3 cc = ramp(vec3(1.000,1.000,1.000), vec3(1.000,0.965,0.894), vec3(0.922,0.796,0.627), vec3(0.208,0.267,0.369));
  c = mix(c, cc + sc * .3 * exp(-d * 3.) * up, cl * mix(.75, .5, night));
  c = mix(c, ramp(vec3(1.5,1.5,1.4), vec3(1.05,1.,.90), vec3(1.04,.91,.74), vec3(1.6,1.,.5)), smoothstep(.056 * DISC, .05 * DISC, d) * up);
  // зорі, місяць, падаюча зірка
  if (night > 0.) {
    vec2 g = p * 62.; vec2 id = floor(g); float r = hash(id);
    vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) * .7 + .15;
    float st = smoothstep(.11, 0., length(fract(g) - o)) * step(.93, r);
    c += st * night * (.55 + .45 * sin(uTime * (1. + r * 3.) + r * 60.)) * smoothstep(.04, .3, h) * (1. - cl);
    vec2 m = moonPos(asp); float md = length(p - m);
    c += vec3(.95,.88,.68) * (.26 * exp(-md * 7.)) * night;
    float tex = .9 + .1 * noise(p * 40.);
    c = mix(c, vec3(1.,.96,.84) * tex, smoothstep(.043 * DISC, .039 * DISC, md) * night);
    float q = fract(uTime / 7.), len = .16;
    vec2 a = vec2(asp * (.15 + .5 * hash(vec2(floor(uTime / 7.), 2.))), .97), dir = normalize(vec2(1., -.42));
    vec2 v = p - (a + dir * q * 4.); float al = dot(v, -dir), pe = length(v + dir * al);
    c += vec3(1.,.97,.88) * step(0., al) * smoothstep(len, 0., al) * smoothstep(.0035, 0., pe) * night * step(q, .3);
  }
  // промені вечірки з павільйону
  if (uParty > 0.) {
    for (int i = 0; i < 5; i++) {
      float f = float(i); vec2 b = p - vec2(-.05, HOR - .06);
      float an = atan(b.x, b.y), t = sin(uTime * (.55 + f * .13) + f * 1.9) * .5 + .72;
      vec3 bc = mix(vec3(.96,.80,.48), vec3(.66,.76,.90), .5 + .5 * sin(f * 2.4 + uTime * .4)); // золото й місячне срібло
      c += bc * smoothstep(.045, 0., abs(an - t)) * exp(-length(b) * 1.5) * .55 * uParty * step(HOR, p.y);
    }
  }
  return c;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; if (asp < .8) { HOR = .26; DISC = .62; } vec2 p = vec2(uv.x * asp, uv.y);
  float night = smoothstep(2.3, 2.95, uT);
  vec3 c;
  if (p.y > HOR) c = sky(p, asp);
  else {
    float d = HOR - p.y, z = .06 / (d + .006);
    vec2 w = vec2((p.x - asp * .5) * z * 9., z * 17.);
    float n1 = fbm(w + vec2(uTime * .12, uTime * .55)), n2 = fbm(w * 2.3 - vec2(uTime * .2, -uTime * .75));
    float n = n1 * .65 + n2 * .35 - .49;
    float amp = smoothstep(0., .22, d);
    vec2 r = vec2(p.x + n * (.05 + .3 * amp), HOR + d * (.75 + n * 1.6) + .01);
    vec3 refl = sky(r, asp);
    vec3 deep = ramp(vec3(0.498,0.612,0.620), vec3(0.545,0.612,0.565), vec3(0.369,0.431,0.384), vec3(0.059,0.094,0.157));
    c = mix(deep, refl, clamp(.78 - amp * .42 + n * .9, .12, .95));
    // доріжка світла
    vec2 s = mix(sunPos(asp), moonPos(asp), step(.5, night));
    float gl = exp(-pow(abs(p.x - s.x) / (.035 + d * .42), 2.));
    float sp = smoothstep(.03, .2, n) * 1.2 + smoothstep(.17, .28, n2 - .45) * .9;
    vec3 gc = mix(ramp(vec3(1.,.98,.9), vec3(1.,.9,.62), vec3(1.,.62,.3), vec3(1.)), vec3(1.,.95,.78), night);
    float vis = mix(smoothstep(HOR - .09, HOR + .02, s.y), .75, step(.5, night)) * (1. - smoothstep(0., .5, night) * step(night, .5));
    c += gc * gl * (sp * .85 + .07) * vis;
    // берег: піна, що набігає, і мокрий пісок
    float shore = .115 + .012 * sin(uTime * .55) + .02 * (fbm(vec2(p.x * 4., uTime * .13)) - .5) + .012 * sin(p.x * 5. + 1.);
    float below = shore - p.y;
    vec3 sand = ramp(vec3(0.902,0.847,0.761), vec3(0.878,0.796,0.667), vec3(0.659,0.569,0.478), vec3(0.169,0.176,0.208));
    sand *= .93 + .14 * noise(p * 210.);
    vec3 wet = mix(sand * .72, sky(vec2(p.x, HOR + .3 + d * .3), asp), .34);
    vec3 beach = mix(wet, sand, smoothstep(.015, .06, below));
    vec3 foam = ramp(vec3(1.000,1.000,1.000), vec3(1.000,0.973,0.918), vec3(0.965,0.890,0.784), vec3(0.639,0.682,0.749));
    c = mix(c, beach, smoothstep(-.002, .003, below));
    float lace = fbm(vec2(p.x * 26., p.y * 60. - uTime * .5));
    c = mix(c, foam, smoothstep(.013, 0., abs(below + .006)) * smoothstep(.3, .55, lace + .12) * .95);
    float sh2 = shore + .055 + .012 * sin(p.x * 7. - uTime * .3);
    c = mix(c, foam, smoothstep(.008, 0., abs(p.y - sh2)) * smoothstep(.42, .66, lace) * .7);
  }
  c += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 90.; // зерно: без смуг на градієнтах
  gl_FragColor = vec4(c, 1.);
}`;

// Повертає { draw(time, T, party), resize(), dispose() } або null, якщо WebGL недоступний
export function createFilm(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (console.warn(gl.getShaderInfoLog(s)), null);
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["uRes", "uTime", "uT", "uParty"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  return {
    resize(quality) {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * quality));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * quality));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(time, T, party) {
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uT, T);
      gl.uniform1f(u.uParty, party);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(prog); // контекст лишаємо: той самий canvas потрібен після зміни мови
    },
  };
}
