import * as THREE from 'three';
import { TOD } from './tod.js';
import { HASH } from './glsl.js';

// Дальние берега: настоящий рельеф с эрозией и полмиллиона деревьев, сведённые в одну панораму 164°.
// В картинке не цвет, а данные (свет неба, свет сзади, расстояние, покрытие), поэтому один файл живёт во всех временах суток:
// дымка считается по расстоянию каждого пикселя, её цвет берётся с неба ровно за ним. Собирается tools/blender/shore_*.py.
const HC = 2, EL0 = -.6, EL1 = 13.4, D0 = 300, LD = Math.log(16000 / 300), R0 = 350, R1 = 1400, A = 57, B = 25, RAD = Math.PI / 180, BINS = 48;
//            закат  сумерки  ночь   Млечный  рассвет
const BETA = [1 / 5600, 1 / 6200, 1 / 9000, 1 / 9500, 1 / 5000], MIST = [1 / 2500, 1 / 1900, 1 / 1500, 1 / 1900, 1 / 1000], BACK = [.55, .5, 1.5, 1.2, .55], WIN = [0, .55, 1, .9, 0];
// линия камней на снимке Млечного Пути (азимут, высота): их закрывает ночная дымка у горизонта
const ROCK = [[-60, 1.2], [-46, 1.6], [-40, 4.8], [-37, 6.8], [-31, 7.8], [-24, 4.8], [-11, 4.6], [-6, 6.2], [0, 8.5], [8, 9], [14, 11], [20, 12.6], [30, 15.2], [48, 15.8], [54, 18.7], [60, 20]];
// окна домиков: азимут°, расстояние м, высота м (выгружает shore_pano.py)
const WINDOWS = [[-61.341, 605, 8.83], [-61.114, 605, 8.83], [-60.754, 605, 8.83], [-53.639, 617, 6.89], [-53.37, 617, 6.89], [-53.5, 617, 8.99], [-51.739, 564, 4.99], [-34.851, 588, 8.22], [-34.617, 588, 8.22], [-34.247, 588, 8.22], [-25.597, 888, 5.3], [-25.41, 888, 5.3], [-25.5, 888, 7.4], [-11.315, 748, 6.17], [-11.093, 748, 6.17], [-11.2, 748, 8.27], [-9.356, 783, 6.69], [13.537, 1359, 3.45], [13.659, 1359, 3.45], [13.6, 1359, 5.55], [14.836, 1258, 4.44], [14.945, 1258, 4.44], [15.118, 1258, 4.44], [24.561, 564, 4.54], [31.173, 630, 12.49], [31.391, 630, 12.49], [31.736, 630, 12.49], [33.061, 620, 11.86], [33.329, 620, 11.86], [33.2, 620, 13.96], [48.898, 841, 5.6], [49.095, 841, 5.6], [49, 841, 7.7], [57.755, 843, 7.06], [57.918, 843, 7.06], [58.177, 843, 7.06], [59.543, 799, 6.92]];
const line = (k, x) => { if (x > 60) x = 120 - x; if (x < -60) x = -120 - x; for (let i = 1; i < k.length; i++) if (x <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (x - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k.at(-1)[1]; };
const mixArr = (a, s) => a[s.a] + (a[s.b] - a[s.a]) * s.k;

export class Shore {
  constructor(eng) {
    this.eng = eng; this.group = new THREE.Group(); this.group.matrixAutoUpdate = true; this.sky = [];
    this.hz = new THREE.DataTexture(new Uint16Array(BINS * 2 * 4), BINS, 2, THREE.RGBAFormat, THREE.HalfFloatType); this.hz.minFilter = this.hz.magFilter = THREE.LinearFilter; this.hzv = -9;
    this.U = { tP: { value: null }, tH: { value: this.hz }, uTime: eng.U.uTime, uAmb: { value: new THREE.Color() }, uSunCol: eng.U.uSunCol, uSunAz: { value: 0 }, uB: { value: new THREE.Vector3() }, uVeil: { value: 0 }, uWin: { value: 0 }, uMist: { value: 1 } };
  }
  async load(assets) {
    const t = await assets.tex('tex/shore/pano.webp'); t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 2; t.needsUpdate = true; this.U.tP.value = t;
    const common = `uniform float uTime; uniform vec3 uB,uSunCol,uAmb; uniform sampler2D tH;
      ${HASH}
      float prof(float y,float h){ float q=max(y,.05)/h; return (1.-exp(-q))/q; }`;
    const strip = (nx, ny, f) => { const p = [], uv = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const s = i / nx * 2 - 1; p.push(...f(s, j / ny)); uv.push(i / nx, j / ny); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; ix.push(a, b, d, a, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; };
    const mat = (o, defs = '') => new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, ...o }), add = (g, m, order) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; this.group.add(o); return o; };

    // 1. горы, лес, мысы и острова
    this.pano = add(strip(180, 20, (s, v) => [s, v, 0]), mat({
      vertexShader: `uniform sampler2D tP,tH; varying vec2 vU; varying vec3 vA; varying vec3 vL,vH; void main(){ float s=position.x, v=position.y; vU=uv; float az=radians(${A.toFixed(1)}*s+${B.toFixed(1)}*s*s*s), el=radians(mix(${EL0},${EL1},v));
        float D=textureLod(tP,vec2(uv.x,(2.+clamp(v,.004,.99))*.25),4.).r; float r=mix(${R0}.,${R1}.,D); float te=tan(el); vA=vec3(az,te,r); float h=az/2.8623+.5; vL=textureLod(tH,vec2(h,.25),0.).rgb; vH=textureLod(tH,vec2(h,.75),0.).rgb;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(sin(az)*r, ${HC}.+te*r, -cos(az)*r, 1.); }`,
      fragmentShader: `uniform sampler2D tP; uniform float uSunAz; varying vec2 vU; varying vec3 vA; varying vec3 vL,vH; ${common}
        float band(float b){ return texture2D(tP,vec2(vU.x,(b+clamp(vU.y,.0025,.9975))*.25)).r; }
        void main(){ float c=band(3.); if(c<.012) discard; float mag=clamp(1.-fwidth(vU.y)*512.,0.,1.); c=mix(c,smoothstep(.2,.8,c),mag*.8);
          float a=band(0.), b=band(1.), D=band(2.); a*=a*.70; b*=b*.25; float r=${D0}.*exp(D*${LD.toFixed(5)}), y=max(${HC}.+vA.y*r,.05), az=vA.x;
          // дымка: общая (тает с высотой) и низкий туман, который медленно ползёт между мысами
          float n=vnoise(vec2(az*r*.0075+uTime*.016, y*.022+r*.0011))*.62+vnoise(vec2(az*r*.021-uTime*.011, y*.05-r*.002))*.38; float m=smoothstep(.22,.78,n);
          float tau=uB.x*r*prof(y,620.)+uB.y*r*m*2.*prof(y*(1.7-m),19.); float f=1.-exp(-tau);
          float el=clamp(vA.y*57.3/11.,0.,1.); vec3 hz=mix(vL,vH,el*el); float da=(az-uSunAz)*57.3; float fw=exp(-da*da/900.);
          vec3 col=a*uAmb*1.15+b*uSunCol*uB.z*(.35+1.5*fw); col=mix(col,hz,f);
          gl_FragColor=vec4(col,c); #include <colorspace_fragment>
        }`.replace('#include <colorspace_fragment>', '') }), -90);

    // 2. вуаль у горизонта в ночь Млечного Пути (под ней камни пустыни на снимке неба)
    this.veil = add(strip(60, 10, (s, v) => { const a = s * 95, az = a * RAD, e = -1 + v * (line(ROCK, a) + 8), r = 1395; return [Math.sin(az) * r, Math.tan(e * RAD) * r + HC, -Math.cos(az) * r]; }), mat({
      vertexShader: 'uniform sampler2D tH; varying vec2 vU; varying vec3 vL,vH; void main(){ vU=uv; float h=(uv.x*2.-1.)*95./164.+.5; vL=textureLod(tH,vec2(h,.25),0.).rgb; vH=textureLod(tH,vec2(h,.75),0.).rgb; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float uVeil; varying vec2 vU; varying vec3 vL,vH; ${HASH} void main(){ float a=(1.-smoothstep(.66,.99,vU.y))*uVeil; vec3 c=mix(vL,vH,smoothstep(0.,.8,vU.y)); gl_FragColor=vec4(c+(h12(gl_FragCoord.xy)-.5)*.0012,a); }` }), -91);

    // 3. клочья тумана над самой водой, два слоя с разной скоростью
    const g3 = [strip(70, 3, (s, v) => { const az = s * 84 * RAD, r = 330; return [Math.sin(az) * r, -.3 + v * 11, -Math.cos(az) * r]; }), strip(70, 3, (s, v) => { const az = s * 84 * RAD, r = 215; return [Math.sin(az) * r, -.2 + v * 5, -Math.cos(az) * r]; })];
    this.mist = g3.map((g, i) => add(g, mat({ uniforms: { ...this.U, uL: { value: new THREE.Vector4(i ? 26 : 34, i ? .021 : .013, i ? 1.1 : 2.6, i ? .30 : .55) } },
      vertexShader: 'uniform sampler2D tH; varying vec3 vP; varying vec3 vC; void main(){ vP=vec3(atan(position.x,-position.z),position.y,0.); vC=textureLod(tH,vec2(vP.x/2.8623+.5,.25),0.).rgb; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform vec4 uL; uniform float uMist; varying vec3 vP; varying vec3 vC; ${common} void main(){ float x=vP.x*uL.x, n=vnoise(vec2(x+uTime*uL.y, vP.y*.10+uTime*.004))*.6+vnoise(vec2(x*2.7-uTime*uL.y*1.3+7., vP.y*.32))*.4; float m=smoothstep(.36,.80,n); float a=m*uL.w*uMist*exp(-max(vP.y,0.)/uL.z*(1.5-m)); gl_FragColor=vec4(vC*1.02,a*smoothstep(-.3,.1,vP.y)); }` }), -88 + i));

    // 4. тёплые окна домиков у воды
    const W = WINDOWS, n = W.length, q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); const P = new Float32Array(n * 4);
    W.forEach(([a, r, y], i) => { const rg = R0 + (R1 - R0) * Math.log(r / D0) / LD - 2, az = a * RAD; P.set([Math.sin(az) * rg, HC + (y - HC) * rg / r, -Math.cos(az) * rg, (i * .618034) % 1], i * 4); }); q.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 4)); q.instanceCount = n;
    this.win = add(q, mat({ blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 aP; uniform float uWin,uTime; varying vec2 vQ; varying vec3 vC; void main(){ vQ=position.xy; float on=smoothstep(aP.w*.75,aP.w*.75+.22,uWin); float fl=.93+.07*sin(uTime*(1.3+aP.w*2.)+aP.w*40.); vC=mix(vec3(1.,.50,.17),vec3(1.,.66,.34),fract(aP.w*7.3))*on*fl; vec4 v=modelViewMatrix*vec4(aP.xyz,1.); v.xy+=position.xy*vec2(1.5,1.6); gl_Position=projectionMatrix*v; }',
      fragmentShader: 'varying vec2 vQ; varying vec3 vC; void main(){ vec2 d=abs(vQ); float r=dot(vQ,vQ); float w=(1.-smoothstep(.30,.46,d.x))*(1.-smoothstep(.36,.52,d.y)); gl_FragColor=vec4(vC*(w*5.5+exp(-r*3.4)*.5*smoothstep(1.,.5,r)),1.); }' }), -86);
  }
  // цвет дымки: полоса настоящего неба у горизонта за каждым участком берега (один раз на время суток)
  sample(i) {
    const im = this.eng.sky?.tex?.[i]?.image; if (this.sky[i] || !im?.width) return this.sky[i]; const w = 256, cv = document.createElement('canvas'); cv.width = w; cv.height = 40; const c = cv.getContext('2d', { willReadFrequently: true }), IW = im.width, IH = im.height; c.drawImage(im, 0, 0, IW, IH, 0, 0, w, 39); const d = c.getImageData(0, 0, w, 39).data, g = TOD[i].sky, lin = v => { v /= 255; return v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, inv = y => { y = Math.min(y, .975); const a = 2.51 - 2.43 * y, b = .03 - .59 * y; return (-b + Math.sqrt(Math.max(b * b + .56 * a * y, 0))) / (2 * a); };
    const at = (az, e0, e1) => { let r = 0, gg = 0, b = 0, n = 0; if (az > 60) az = 120 - az; if (az < -60) az = -120 - az; const x0 = Math.round((az / 120 + .5) * w); for (let e = e0; e <= e1; e += 1) { const y = Math.max(0, Math.min(38, Math.round(39 - (e + 2) / 2 - .5))); for (let x = x0 - 5; x <= x0 + 5; x++) { const k = (y * w + Math.max(0, Math.min(w - 1, x))) * 4; r += inv(lin(d[k])); gg += inv(lin(d[k + 1])); b += inv(lin(d[k + 2])); n++; } } return [r / n * g, gg / n * g, b / n * g]; };
    const lo = [], hi = []; for (let q = 0; q < BINS; q++) { const az = ((q + .5) / BINS - .5) * 164; if (i === 3) { const e = line(ROCK, az) + 6, h = at(az, e, e + 4); hi.push(h); lo.push(h.map((v, k) => v * [.60, .66, .80][k])); } else { lo.push(at(az, 0, 4)); hi.push(at(az, 8, 14)); } }
    let am = [0, 0, 0]; for (let a = -55; a <= 55; a += 11) at(a, 18, 60).forEach((v, k) => { am[k] += v / 11; }); return this.sky[i] = { lo, hi, am };
  }
  update(tod, dt, T) {
    const e = this.eng, s = e.s, U = this.U, c = e.cam.position; this.group.position.set(c.x, 0, c.z); if (!this.pano) return;
    const a = this.sample(s.a), b = this.sample(s.b), key = s.v + (a ? 0 : 100) + (b ? 0 : 200);
    if ((a || b) && Math.abs(key - this.hzv) > 1e-4) { this.hzv = key; const X = a || b, Y = b || a, k = s.k, h = THREE.DataUtils.toHalfFloat, d = this.hz.image.data; for (let q = 0; q < BINS; q++) for (let j = 0; j < 3; j++) { d[q * 4 + j] = h(X.lo[q][j] * (1 - k) + Y.lo[q][j] * k); d[(BINS + q) * 4 + j] = h(X.hi[q][j] * (1 - k) + Y.hi[q][j] * k); } this.hz.needsUpdate = true; U.uAmb.value.setRGB(X.am[0] * (1 - k) + Y.am[0] * k, X.am[1] * (1 - k) + Y.am[1] * k, X.am[2] * (1 - k) + Y.am[2] * k); }
    U.uB.value.set(mixArr(BETA, s), mixArr(MIST, s), mixArr(BACK, s) / Math.PI); U.uSunAz.value = s.az * RAD; U.uMist.value = [.5, .75, 1, .8, 1.15][s.a] * (1 - s.k) + [.5, .75, 1, .8, 1.15][s.b] * s.k;
    U.uVeil.value = s.a === 2 ? Math.min(1, s.k * 1.6) : s.a === 3 ? Math.min(1, (1 - s.k) * 1.6) : 0; this.veil.visible = U.uVeil.value > .003; U.uWin.value = mixArr(WIN, s) * 1.0; this.win.visible = U.uWin.value > .01;
  }
}
