import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, Color, DataTexture, DataUtils, DirectionalLight, DoubleSide, DynamicDrawUsage,
  HalfFloatType, HemisphereLight, InstancedMesh, LinearFilter, Mesh, MeshPhysicalMaterial, Object3D, PCFShadowMap, PerspectiveCamera, Plane, PlaneGeometry,
  Raycaster, RedFormat, RepeatWrapping, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from "three";

/* A stone pool seen from its edge: green Sukabumi tile under clear water, a real ripple simulation,
   refraction, caustics, and frangipani that float where the water takes them. */
const W = 12, D = 8, NX = 120, NZ = 80, MAX = 16;

const VERT = `varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `
precision highp float;varying vec3 wp;
uniform sampler2D field,sky,stone;uniform float t;uniform vec3 fl[${MAX}];uniform int nf;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ht(vec2 p){return texture2D(field,p/vec2(${W}.,${D}.)+.5).r;}
vec3 tile(vec2 p){return texture2D(stone,p/3.3).rgb;}
float caus(vec2 p){
  vec2 q=mod(p*1.9,6.2831853)-250.;vec2 i=q;float c=1.;float T=t*.42+23.;
  for(int n=0;n<4;n++){float k=T*(1.-3.5/float(n+1));
    i=q+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));
    c+=1./length(vec2(q.x/(sin(i.x+k)/.005),q.y/(cos(i.y+k)/.005)));}
  c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);
}
void main(){
  vec2 p=wp.xz;float e=.1;
  vec2 g=vec2(ht(p+vec2(e,0.))-ht(p-vec2(e,0.)),ht(p+vec2(0.,e))-ht(p-vec2(0.,e)))/(2.*e);
  g+=.030*vec2(cos(p.x*2.1+p.y*1.3+t*1.1),cos(p.y*2.6-p.x*.9+t*.9));
  g+=.018*vec2(cos(p.x*5.3-p.y*3.1-t*1.7),cos(p.y*6.1+p.x*2.2+t*1.4));
  vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-wp);
  vec3 rf=refract(-V,N,.752);float L=1.15/max(-rf.y,.25);vec2 fp=p+rf.xz*L;
  vec3 c=tile(fp);
  float cs=caus(fp+g*1.5);
  float sh=1.;
  for(int i=0;i<${MAX};i++){if(i>=nf)break;vec2 d=fp-fl[i].xy-vec2(.46,.3);sh*=1.-.62*smoothstep(fl[i].z*1.25,fl[i].z*.35,length(d));}
  float dap=smoothstep(.30,.68,ns(fp*.62+vec2(t*.05,t*.03)+4.)*.62+ns(fp*1.9-vec2(t*.07,0.))*.38);   // sunlight through palms
  c*=mix(.42,1.,sh)*mix(.50,1.22,dap);c*=.82+6.5*cs*sh*mix(.22,1.,dap)*vec3(1.,1.03,.86);
  c=mix(vec3(.004,.075,.080),c,exp(-L*vec3(.50,.17,.20)));
  for(int i=0;i<${MAX};i++){if(i>=nf)break;c*=1.-.28*smoothstep(fl[i].z*.95,fl[i].z*.5,length(p-fl[i].xy));}
  vec3 R=reflect(-V,N);
  vec3 S=texture2D(sky,vec2(.5+R.x*.52,clamp(.18-R.z*.62,0.,1.))).rgb;S=pow(S,vec3(2.4));
  float F=.025+.975*pow(1.-max(dot(N,V),0.),5.);
  c=mix(c,S*1.1,clamp(F*1.15,0.,.45));
  vec3 H=normalize(V+normalize(vec3(-.42,.86,-.30)));
  c+=vec3(1.,.93,.78)*pow(max(dot(N,H),0.),700.)*2.2;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function frangipani() {
  const U = 30, Vn = 14, pos: number[] = [], col: number[] = [], idx: number[] = [];
  const cream = new Color("#fffaf0"), gold = new Color("#e08a00"), soft = new Color("#f9cf55"), blush = new Color("#f3dccb"), c = new Color();
  const ramp = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + (k % 2 ? 0.05 : -0.04), ca = Math.cos(a), sa = Math.sin(a), base = pos.length / 3;
    const len = 1 + [0.03, -0.05, 0.02, 0.05, -0.02][k], lift = [0.02, 0.07, -0.02, 0.05, 0][k];
    for (let i = 0; i <= U; i++) for (let j = 0; j <= Vn; j++) {
      const u = 1 - Math.pow(1 - i / U, 1.7), v = (j / Vn) * 2 - 1; // dense toward the tip so it stays round
      // Broad obovate petal that overlaps its neighbour like a pinwheel
      const w = 0.09 + 0.4 * Math.pow(u, 0.85), tip = Math.sqrt(Math.max(0, 1 - Math.pow(u, 4.2)));
      const x = v * w * tip + 0.17 * u * u;
      const z = -0.02 + u * 0.96 * len;
      const cup = 0.27 * u - 0.2 * u * u + lift * u;             // rises from the throat, then relaxes outward
      const roll = Math.pow(Math.max(-v, 0), 2.2) * 0.085 * ramp(u, 0.1, 0.8); // one edge rolls up
      const tuck = -0.06 * ramp(v, -0.1, 1) * ramp(u, 0, 0.35);             // the other slips under
      const y = 0.02 + cup + roll + tuck + 0.012 * Math.sin(u * 9 + k) * v;
      pos.push(x * ca + z * sa, y, -x * sa + z * ca);
      const th = u + Math.abs(v) * 0.07 + 0.02 * Math.sin(v * 22);
      c.copy(gold).lerp(soft, ramp(th, 0.05, 0.27)).lerp(cream, ramp(th, 0.2, 0.52));
      c.lerp(blush, 0.28 * ramp(-v, 0.72, 1) * ramp(u, 0.3, 0.8));
      const shade = (0.62 + 0.38 * ramp(u, 0, 0.34)) * (1 - 0.3 * ramp(v, 0.25, 1) * (1 - ramp(u, 0.45, 0.95))) * (0.972 + 0.028 * Math.cos(v * 26));
      c.multiplyScalar(shade);
      col.push(c.r, c.g, c.b);
    }
    for (let i = 0; i < U; i++) for (let j = 0; j < Vn; j++) {
      const p = base + i * (Vn + 1) + j;
      idx.push(p, p + Vn + 1, p + 1, p + 1, p + Vn + 1, p + Vn + 2);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

type Flower = { x: number; z: number; vx: number; vz: number; a: number; va: number; s: number; y: number; vy: number; ph: number };
const flower = (x: number, z: number, s: number, y = 0): Flower => ({ x, z, vx: 0, vz: 0, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, s, y, vy: 0, ph: Math.random() * 6 });

export type PoolApi = { drop: () => void; tilt: (p: number) => void; destroy: () => void };

export function createPool(host: HTMLElement, ready: () => void): PoolApi {
  const r = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 800 ? 1.4 : 1.6));
  r.shadowMap.enabled = true;
  r.shadowMap.type = PCFShadowMap;
  r.toneMapping = ACESFilmicToneMapping;
  r.toneMappingExposure = 1.18;
  r.outputColorSpace = SRGBColorSpace;
  r.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(r.domElement);

  const scene = new Scene(), cam = new PerspectiveCamera(34, 1, 0.1, 60);
  const sun = new DirectionalLight("#ffedd0", 3.0);
  sun.position.set(-3, 6, -2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 4, bottom: -4, near: 1, far: 14 });
  sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun, new HemisphereLight("#cfe4ea", "#5d8f82", 1.15));

  // Two-buffer wave equation
  let a = new Float32Array(NX * NZ), b = new Float32Array(NX * NZ);
  const half = new Uint16Array(NX * NZ), field = new DataTexture(half, NX, NZ, RedFormat, HalfFloatType);
  field.minFilter = field.magFilter = LinearFilter;
  const poke = (x: number, z: number, s: number, rad = 2.4) => {
    const cx = (x / W + 0.5) * NX, cz = (z / D + 0.5) * NZ, R = Math.ceil(rad * 2);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const X = Math.round(cx) + i, Z = Math.round(cz) + j;
      if (X < 1 || Z < 1 || X >= NX - 1 || Z >= NZ - 1) continue;
      a[Z * NX + X] += s * Math.exp(-(i * i + j * j) / (rad * rad));
    }
  };
  const step = () => {
    for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const k = j * NX + i;
      b[k] = ((a[k - 1] + a[k + 1] + a[k - NX] + a[k + NX]) * 0.5 - b[k]) * 0.984;
    }
    [a, b] = [b, a];
  };
  const cell = (v: number, span: number, n: number) => Math.min(n - 2, Math.max(1, Math.round((v / span + 0.5) * n)));
  const at = (x: number, z: number) => a[cell(z, D, NZ) * NX + cell(x, W, NX)];

  const sky = new TextureLoader().load("/img/sky.webp"), stone = new TextureLoader().load("/img/pool-stone.webp");
  stone.wrapS = stone.wrapT = RepeatWrapping;
  stone.colorSpace = SRGBColorSpace;
  stone.anisotropy = 8;
  const fl = Array.from({ length: MAX }, () => new Vector3(99, 99, 0.1));
  const water = new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG,
    uniforms: { field: { value: field }, sky: { value: sky }, stone: { value: stone }, t: { value: 0 }, fl: { value: fl }, nf: { value: 0 } },
  });
  const plane = new Mesh(new PlaneGeometry(40, 30), water);
  plane.rotation.x = -Math.PI / 2;
  scene.add(plane);

  const petal = new MeshPhysicalMaterial({
    vertexColors: true, side: DoubleSide, roughness: 0.6, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new Color("#fff6da"), clearcoat: 0.18, clearcoatRoughness: 0.42,
  });
  const geo = frangipani(), mesh = new InstancedMesh(geo, petal, MAX);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);

  const F: Flower[] = [
    flower(-1.75, -0.5, 0.44), flower(-0.95, 0.2, 0.5), flower(1.1, -0.55, 0.47), flower(1.75, 0.65, 0.43),
    flower(0.3, -1.2, 0.38), flower(-1.1, 1.15, 0.41), flower(2.1, -1.3, 0.37), flower(0.55, 0.95, 0.4), flower(-2.2, -1.5, 0.36),
  ];

  const o = new Object3D(), ray = new Raycaster(), ground = new Plane(new Vector3(0, 1, 0), 0), hit = new Vector3(), ndc = new Vector2();
  let aspect = 1, tiltP = 0, tiltN = 0, raf = 0, vis = false, dead = false, t = 0, last = performance.now(), frames = 0, nextRain = 1.5, px = 0, pz = 0;

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h);
    aspect = cam.aspect = w / h;
  };
  const toWater = (e: MouseEvent) => {
    const q = host.getBoundingClientRect();
    ndc.set(((e.clientX - q.left) / q.width) * 2 - 1, 1 - ((e.clientY - q.top) / q.height) * 2);
    ray.setFromCamera(ndc, cam);
    return ray.ray.intersectPlane(ground, hit);
  };
  const add = (x: number, z: number) => { if (F.length >= MAX) F.shift(); F.push(flower(x, z, 0.37 + Math.random() * 0.12, 1.7)); };
  const move = (e: PointerEvent) => {
    if (!toWater(e)) return;
    const dx = hit.x - px, dz = hit.z - pz, v = Math.min(0.5, Math.hypot(dx, dz));
    px = hit.x; pz = hit.z;
    poke(hit.x, hit.z, -0.1 * v - 0.01, 2);
    if (v >= 0.5) return; // pointer just entered
    for (const f of F) {
      const d = Math.hypot(f.x - hit.x, f.z - hit.z);
      if (d < 1) { f.vx += dx * (1 - d) * 0.9; f.vz += dz * (1 - d) * 0.9; f.va += (Math.random() - 0.5) * v; }
    }
  };
  const click = (e: MouseEvent) => { if (toWater(e)) add(hit.x, hit.z); };
  r.domElement.addEventListener("pointermove", move, { passive: true });
  r.domElement.addEventListener("click", click);

  const loop = (nowMs: number) => {
    raf = 0;
    if (!vis || dead) return;
    const dt = Math.min(0.033, (nowMs - last) / 1000);
    last = nowMs; t += dt;
    step();
    if (t > nextRain) { poke((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 4, -0.12, 1.8); nextRain = t + 1.4 + Math.random() * 2; }
    for (let i = 0; i < half.length; i++) half[i] = DataUtils.toHalfFloat(a[i]);
    field.needsUpdate = true;

    // From overhead to eye level at the pool's edge as the section scrolls through
    tiltN += (tiltP - tiltN) * 0.07;
    const far = aspect < 1 ? 1.35 : 1;
    cam.position.set(Math.sin(t * 0.12) * 0.18, (6.1 - tiltN * 2.1) * far, (3.1 + tiltN * 2.5) * far);
    cam.lookAt(0, 0, 0.05);
    cam.updateProjectionMatrix();

    const bx = Math.min(4.6, 2.35 * aspect), bz = 1.75;
    F.forEach((f, i) => {
      if (f.y > 0) { f.vy -= 5.2 * dt; f.y += f.vy * dt; f.a += dt * 2; if (f.y <= 0) { f.y = 0; poke(f.x, f.z, -0.2, 2.6); } }
      const gx = at(f.x + 0.2, f.z) - at(f.x - 0.2, f.z), gz = at(f.x, f.z + 0.2) - at(f.x, f.z - 0.2);
      f.vx += (-gx * 1.6 + Math.sin(t * 0.21 + f.ph) * 0.025) * dt * 4;
      f.vz += (-gz * 1.6 + Math.cos(t * 0.17 + f.ph * 1.7) * 0.02) * dt * 4;
      for (let j = 0; j < i; j++) {
        const q = F[j], dx = f.x - q.x, dz = f.z - q.z, d = Math.hypot(dx, dz) || 1, m = (f.s + q.s) * 0.95;
        if (d < m) { const k = ((m - d) / d) * 0.9 * dt; f.vx += dx * k; f.vz += dz * k; q.vx -= dx * k; q.vz -= dz * k; }
      }
      if (Math.abs(f.x) > bx) f.vx -= Math.sign(f.x) * (Math.abs(f.x) - bx) * dt * 2;
      if (Math.abs(f.z) > bz) f.vz -= Math.sign(f.z) * (Math.abs(f.z) - bz) * dt * 2;
      const dm = Math.exp(-dt * 1.1);
      f.vx *= dm; f.vz *= dm; f.va = f.va * Math.exp(-dt * 0.5) + Math.sin(f.ph + t * 0.1) * 0.02 * dt;
      f.x += f.vx * dt; f.z += f.vz * dt; f.a += f.va * dt;
      const hy = Math.max(0, at(f.x, f.z) * 0.6) + 0.02 + Math.sin(t * 1.3 + f.ph) * 0.01;
      const lean = (v: number) => Math.max(-0.09, Math.min(0.09, v));
      o.position.set(f.x, f.y + hy, f.z);
      o.rotation.set(lean(gz * 0.9) + Math.sin(t + f.ph) * 0.035, f.a, lean(-gx * 0.9) + Math.cos(t * 0.9 + f.ph) * 0.035);
      o.scale.setScalar(f.s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      fl[i].set(f.x, f.z, f.s * (1 + f.y * 0.5));
    });
    mesh.count = F.length;
    mesh.instanceMatrix.needsUpdate = true;
    water.uniforms.nf.value = F.length;
    water.uniforms.t.value = t;
    r.render(scene, cam);
    if (++frames === 3) ready();
    raf = requestAnimationFrame(loop);
  };

  const ro = new ResizeObserver(size);
  ro.observe(host);
  size();
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });
  // Shaders compile off the main thread; scrolling never waits for them
  r.compileAsync(scene, cam).then(() => { if (!dead) io.observe(host); });

  return {
    drop: () => add((Math.random() - 0.5) * Math.min(5, 3 * aspect), (Math.random() - 0.5) * 2.2),
    tilt: (p) => { tiltP = p; },
    destroy: () => {
      dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      geo.dispose(); petal.dispose(); water.dispose(); field.dispose(); sky.dispose(); stone.dispose(); plane.geometry.dispose(); r.dispose(); r.domElement.remove();
    },
  };
}
