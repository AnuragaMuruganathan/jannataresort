/* Makes the pool in the hero photograph move. Plain WebGL: one quad, one photo, one mask of the water.
   No 3D library is loaded for this, so it costs nothing at first paint. */
const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;
uniform sampler2D img,mask;uniform vec2 res;uniform float t,asp,fy;uniform vec3 drops[8];
void main(){
  vec2 s=gl_FragCoord.xy/res;s.y=1.-s.y;
  float ra=res.x/res.y;vec2 k=ra>asp?vec2(1.,asp/ra):vec2(ra/asp,1.);
  vec2 uv=s*k+(1.-k)*vec2(.5,fy);
  float m=texture2D(mask,uv).r;
  if(m<.01){gl_FragColor=texture2D(img,uv);return;}
  float depth=clamp((uv.y-.68)/.28,0.,1.);          // far edge to near edge
  float z=mix(3.4,1.,depth);
  vec2 w=vec2((uv.x-.46)*z*3.2,z*5.);
  vec2 g=vec2(0.);
  g+=vec2(.6,1.)*cos(dot(w,vec2(7.,15.))+t*1.5);
  g+=vec2(-.7,.8)*cos(dot(w,vec2(-11.,13.))+t*1.15)*.8;
  g+=vec2(1.,.4)*cos(dot(w,vec2(21.,8.))-t*1.9)*.5;
  g+=vec2(.2,1.)*cos(dot(w,vec2(4.,31.))+t*2.3)*.45;
  g*=.0011*mix(.45,1.,depth);
  float glint=0.;
  for(int i=0;i<8;i++){
    float age=t-drops[i].z;if(age<0.||age>3.5)continue;
    vec2 d=(uv-drops[i].xy)*vec2(asp,2.5);float r=length(d);
    float a=sin(r*95.-age*9.)*exp(-pow((r-age*.1)*15.,2.))*exp(-age*1.15);
    g+=normalize(d+1e-5)*a*.0075;glint+=max(a,0.)*.14;
  }
  vec3 c=texture2D(img,uv+g*m).rgb;
  c+=m*(glint+max(g.y,0.)*14.*c);
  gl_FragColor=vec4(c,1.);
}`;

export function startWater(cv: HTMLCanvasElement, box: HTMLElement, ready: () => void) {
  const gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return () => {};
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return () => {};
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const uRes = U("res"), uT = U("t"), uD = U("drops"), ASP = 16 / 9;
  const fy = () => parseFloat(getComputedStyle(box).getPropertyValue("--fy") || "85") / 100;
  gl.uniform1f(U("asp"), ASP); gl.uniform1i(U("img"), 0); gl.uniform1i(U("mask"), 1);

  const drops = new Float32Array(24).fill(-99); let di = 0, raf = 0, vis = true, dead = false, last = 0, n = 0, auto = 2;
  const t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
  const tex = (unit: number, src: string) => new Promise<void>((ok) => {
    const im = new Image(); im.src = src;
    im.onload = () => {
      if (dead) return;
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      ok();
    };
  });
  const size = () => {
    const d = Math.min(devicePixelRatio, 1.5);
    cv.width = Math.round(box.clientWidth * d); cv.height = Math.round(box.clientHeight * d);
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(U("fy"), fy());
  };
  const drop = (u: number, v: number) => { drops.set([u, v, now()], di * 3); di = (di + 1) % 8; };
  const move = (e: PointerEvent) => {
    if (now() - last < 0.16) return; last = now();
    const r = box.getBoundingClientRect(), ra = r.width / r.height;
    const kx = ra > ASP ? 1 : ra / ASP, ky = ra > ASP ? ASP / ra : 1;
    drop(((e.clientX - r.left) / r.width) * kx + (1 - kx) / 2, ((e.clientY - r.top) / r.height) * ky + (1 - ky) * fy());
  };
  const frame = () => {
    raf = 0; if (!vis || dead) return;
    const t = now();
    if (t > auto) { drop(0.28 + Math.random() * 0.36, 0.8 + Math.random() * 0.13); auto = t + 1.8 + Math.random() * 2; }
    gl.uniform1f(uT, t); gl.uniform3fv(uD, drops); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (++n === 2) ready();
    raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(frame); });
  const ro = new ResizeObserver(size);
  const small = box.clientWidth * Math.min(devicePixelRatio, 1.5) <= 900;
  Promise.all([tex(0, small ? "/img/hero-m.webp" : "/img/hero.webp"), tex(1, "/img/pool-mask.webp")]).then(() => {
    if (dead) return; size(); ro.observe(box); io.observe(box); box.addEventListener("pointermove", move, { passive: true });
  });
  return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); box.removeEventListener("pointermove", move); };
}
