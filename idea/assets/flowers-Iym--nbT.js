import{A as e,C as o,D,F as ee,H as i,J as a,L as t,M as s,O as c,P as l,R as u,T,_,b,c as m,d,f,h,l as v,p,q,y,z}from"./index-Bq--jcjO.js";var n=`
varying vec2 vPuv; varying vec3 vPt; varying vec3 vAx; varying vec3 vLoc; varying vec4 vOrg; varying vec4 vC0; varying vec4 vC1; varying vec4 vC2; varying vec4 vC3; varying vec4 vAo;
`,w=`
attribute vec4 iA;                 // раскрытие, зерно, сияние, увядание
attribute vec3 iT;                 // оттенок
uniform vec4 uAoR;                 // карта затенения: ширина, высота, начало x, начало y (в текселях)
${n}

uniform highp sampler2D uPar;
uniform float uFT;                 // время, с
uniform float uSway;
vec4 oA,oB,oC,oD,oE,oF,oG,oH; float bA,bK;
float fOver(float x){ return smoothstep(0.,.86,x) + .045*sin(3.14159*smoothstep(.52,1.,x)); }
vec4 par(int r){ return texelFetch(uPar, ivec2(int(position.z+.5), r), 0); }
void organ(){
  oA=par(0); oB=par(1); oC=par(2); oD=par(3); oE=par(4); oF=par(5); oG=par(6); oH=par(10);
  float x = clamp((iA.x-oF.x)/max(oF.y,.001),0.,1.);
  bA = fOver(x); bK = fOver(clamp(x*1.14-.14,0.,1.));
}
const vec4 GX = vec4(.0694318442,.3300094782,.6699905218,.9305681558);
const vec4 GW = vec4(.1739274226,.3260725774,.3260725774,.1739274226);
vec4 gA; // угол у основания, кривизна 1, кривизна 2, загиб кончика
float gL, gW, gR;
void curve0(){
  float ph = oA.w*6.283 + iA.y*17.;
  float fl = (sin(uFT*1.05+ph)*.6 + sin(uFT*2.13+ph*2.7)*.4)*uSway*oG.z;
  gA = vec4(mix(oB.x,oC.x,bA), mix(oB.y,oC.y,bK), mix(oB.z,oC.z,bK), oH.y*bK);
  gA.x += fl*bA + iA.w*.35*bA; gA.y += iA.w*(.5+oA.w);
  gL = oA.y*mix(oG.x,1.,bA); gW = oA.z*mix(oG.y,1.,bA); gR = oB.w;
}
float ang(float l){ float q = l*l; return gA.x + l*gA.y + q*gA.z + q*q*gA.w; }
vec2 mid(float l){
  vec4 x = GX*l, q = x*x, th = gA.x + x*gA.y + q*gA.z + q*q*gA.w;
  return vec2(gR, oC.w) + gL*l*vec2(dot(GW,sin(th)), dot(GW,cos(th)));
}
vec3 sheet(float u, float v, float s, float l, float w, vec2 c){
  float th = ang(l); vec2 T = vec2(sin(th),cos(th)), N = vec2(T.y,-T.x);
  float sw = s*gW, r = max(c.x,.012), hw = max(w*gW,.004), lim = 2.7/hw;
  float kr = min(1./r, lim), kc = oD.x*kr, ko = mix(oD.y/max(gW,.004)*mix(1.25,.72,l), kr, oH.x);
  float k = mix(kc,ko,bK), f = k*sw, x, d;
  if (abs(f) < .02) { x = sw; d = .5*k*sw*sw; } else { x = sin(f)/k; d = (1.-cos(f))/k; }
  vec2 D = normalize(mix(vec2(-1.,0.), -N, clamp(bA*1.4-.1,0.,1.)*(1.-oH.x)) + vec2(1e-4,0.));
  vec2 q = c + D*d + N*(mix(oD.z,oD.w,bA)*sw);
  float uu = u*u, v3 = v*v*v, rim = 1.-(1.-uu*uu)*(1.-v3*v), al = atan(s*1.3, v-.22), sd = oA.w*50.;
  float wv = sin(al*oE.w+sd) + .42*sin(al*oE.w*2.03+sd*1.7);
  float amp = gW*mix(.35,1.,bA);
  q += N*(oE.z*amp*rim*wv*smoothstep(.05,.45,v));                                   // волна по краю
  q += N*((sin(s*2.4+sd*3.1)*.05+sin(l*4.2+s*1.6+sd)*.05)*amp*min(l*2.,1.)*oH.z);   // мягкие вмятины
  q -= N*(oH.w*gW*w*(sqrt(s*s+.012)-.11));                                          // складка по средней жилке
  float cu = mix(oE.x,oE.y,bK), e = smoothstep(.12,1.,rim); 
  q += N*(cu*gW*e*e) - T*(cu*cu*gW*.30*e*e*v3); x *= 1.-abs(cu)*.24*e*uu;            // отворот края
  x += oG.w*l*l*gL + (sin(l*4.+sd)*.03)*gW;
  return vec3(x,q);
}
vec3 tube(float s, float l, float rad, vec2 c){
  float th = ang(l), f = s*3.14159265; vec2 N = vec2(cos(th),-sin(th));
  return vec3(sin(f)*rad + oG.w*l*l*gL, c + N*cos(f)*rad);
}
vec3 spinY(vec3 p, float a){ float s = sin(a), c = cos(a); return vec3(p.x*c + p.y*s, p.z, -p.x*s + p.y*c); }
vec3 pP, pN, pT;
void petal(bool nrm){
  organ(); curve0();
  float u = uv.x, v = uv.y, s = position.x, l = position.y, w = normal.x, e = .012;
  if (normal.z > 1.5) { l = v; s = u*w; }
  vec2 c = mid(l);
  if (normal.z < .5 || normal.z > 1.5) {
    vec3 p0 = sheet(u,v,s,l,w,c); pP = p0;
    if (nrm || normal.z > 1.5) {
      float ws = max(w,.06), dwv = normal.z > 1.5 ? 0. : normal.y, th = ang(l);
      vec3 pu = sheet(u+e,v,s+e*ws,l,w,c), pv = sheet(u,v+e,s+u*dwv*e,l+e,w+dwv*e,c+gL*e*vec2(sin(th),cos(th)));
      vec3 du = pu-p0, dv = pv-p0; pN = normalize(-cross(du,dv)+1e-9); pT = normalize(du+1e-9); // к серединке — лицевая сторона
      if (normal.z > 1.5) { // капля: приплюснутая полусфера на лицевой стороне
        vec3 B = cross(pN,pT); float R = normal.y, ph = position.x, z = position.y; vec2 k = vec2(cos(ph),sin(ph))*sqrt(max(0.,1.-z*z));
        pP = p0 + (pT*k.x + B*k.y*1.12)*R + pN*(z*R*.62 - R*.06); vec3 nn = normalize(pT*k.x + B*k.y + pN*(z*1.6+.02)); pT = pN; pN = nn; }
      pN = spinY(pN,oA.x); pT = spinY(pT,oA.x);
    }
    pP = spinY(pP,oA.x);
  } else {
    float rad = w*gW; pP = spinY(tube(s,l,rad,c),oA.x);
    if (nrm) {
      float th = ang(l), f = s*3.14159265; vec2 T = vec2(sin(th),cos(th)), N = vec2(T.y,-T.x);
      vec3 n = vec3(sin(f), N*cos(f)) - vec3(0.,T)*(normal.y*gW/max(gL,1e-4)); pN = spinY(normalize(n),oA.x); pT = spinY(vec3(cos(f),-N*sin(f)),oA.x);
    }
  }
}

`,g=`
  petal(true); vec3 objectNormal = pN;
  vPuv = uv; vLoc = pP; vOrg = vec4(oA.w, normal.z, oF.w, bA);
  vC0 = par(7); vC1 = par(8); vC2 = par(9); vC3 = vec4(iT, iA.z);
  vAo = vec4(vC0.a, oF.z, clamp(iA.x,0.,1.)*3., position.y); vC0.a = oF.z;
  if (normal.z > 1.5) vPuv = vec2(uv.x, uv.y);
  #ifdef USE_INSTANCING
    vPt = normalMatrix * (mat3(instanceMatrix) * pT); vAx = normalMatrix * (mat3(instanceMatrix) * vec3(0.,1.,0.));
  #else
    vPt = normalMatrix * pT; vAx = normalMatrix * vec3(0.,1.,0.);
  #endif
`,E=`
${n}
uniform sampler2D uDet;            // нормаль xy, жилки, волокно
uniform sampler2D uAoT; uniform vec4 uAoR;
uniform vec4 uMat;                 // просвечивание, бархат, жилки, сила рельефа
uniform vec3 uGlowCol; uniform vec4 uBox; // сияние изнутри; высота сердцевины, радиус
float pAO = 1., pTr = 0., pDrop = 0.; vec3 pBent = vec3(0.,1.,0.);
// затенение: плитка 8×10 на лепесток, лицевая и изнанка, четыре стадии раскрытия в каналах
float aoTile(float id, vec2 uv, float side, float st){
  vec2 p = vec2(uAoR.z + id*8. + .5 + uv.x*7., uAoR.w + side*10. + .5 + uv.y*9.)/uAoR.xy; vec4 a = texture2D(uAoT, p);
  return st < 1. ? mix(a.x,a.y,st) : st < 2. ? mix(a.y,a.z,st-1.) : mix(a.z,a.w,min(st-2.,1.));
}
`,C=`
  float pFront = gl_FrontFacing ? 1. : 0.; float pTube = step(.5,vOrg.y)*step(vOrg.y,1.5), pSd = vOrg.x; pDrop = step(1.5,vOrg.y);
  vec2 pUV = vec2(vPuv.x*.5+.5, vPuv.y);
  vec4 det = texture2D(uDet, vec2(clamp(pUV.x,.004,.996)*.5 + step(.5,vC0.a)*.5, pUV.y));
  float pv = vPuv.y, pu = vPuv.x, mott = det.a-.5;
  float gv = pv + mott*.12 + (det.b-.4)*.05 + (pSd-.5)*.10;
  vec3 pc = mix(vC0.rgb, vC1.rgb, smoothstep(.02,.55,gv)); pc = mix(pc, vC2.rgb, smoothstep(.52,1.04,gv + .16*pu*pu));
  pc *= mix(vec3(1.), vC3.rgb, smoothstep(.05,.4,pv)*(1.-pTube));
  vec3 pSat = pc/max(max(pc.r,pc.g),max(pc.b,.001));
  float vein = det.b*uMat.z*(1.-pTube)*vC2.a*(1.-pDrop);
  pc = mix(pc, pc*mix(vec3(1.),pSat,1.15)*.84, vein);
  pc *= 1. + mott*.16;
  { float edge = max(abs(pu), smoothstep(.0,1.,pv)*pv); float old = smoothstep(.80,.92,pSd)*smoothstep(.965,1.,edge+mott*.05)*(1.-pTube); pc = mix(pc, pc*vec3(.72,.52,.34), old*.7); } // подвядший край у некоторых
  pc = mix(pc*vec3(.95,.965,.985)+.008, pc, pFront);
  if (pDrop>.5) pc = pc*.94+.02;
  diffuseColor.rgb = pc;
`,O=`
  float roughnessFactor = pDrop > .5 ? .06 : clamp(vC1.a + (det.a-.5)*.14 - vein*.06, .12, 1.);
`,k=`
  { vec3 T = normalize(vPt - normal*dot(vPt,normal)), B = cross(normal,T)*faceDirection; vec2 nn = (det.xy*2.-1.)*uMat.w*(1.-pTube)*(1.-pDrop)*faceDirection;
    normal = normalize(normal + T*nn.x + B*nn.y); }
`,A=`
  {
    float hs = vAo.x;
    if (hs > .5) pAO = aoTile(hs-1., pUV, 1.-pFront, vAo.z);
    else { float h = clamp(vLoc.y/uBox.x,0.,1.), rr = clamp(length(vLoc.xz)/uBox.y,0.,1.); pAO = pTube > .5 ? mix(.30,1.,smoothstep(0.,1.,vPuv.y)) : mix(.35,1.,max(smoothstep(0.,.7,vPuv.y),1.-pFront))*mix(.6,1.,smoothstep(0.,.9,max(h,rr))); if (vOrg.y > .5 && vLoc.y < 0.) pAO = 1.; }
    vec3 ax = normalize(vAx); pBent = normalize(mix(pFront > .5 ? ax : normal*.6-ax*.4, normal, clamp(pAO*1.25,.25,1.)));
    pTr = uMat.x*mix(.25,1.,smoothstep(0.,.5,vPuv.y))*(1.-.5*vein)*(1.-pTube*.7);
    if (pDrop > .5) { pTr = 0.; pAO = min(1.,pAO*1.1); pBent = normalize(vPt); }
  }
`,j=`
void RE_Direct_Petal( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  float nl = dot(geometryNormal, directLight.direction);
  IncidentLight L2 = directLight; L2.color *= mix(.5,1.,smoothstep(0.,.6,pAO)); vec3 nD = geometryNormal; if (pDrop > .5) { nD = normalize(vPt); nl = dot(nD, directLight.direction); }
  if (pDrop < .5) RE_Direct_Physical( L2, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  vec3 alb = material.diffuseColor, tint = alb*(.5+.95*alb);
  float wrap = max(0.,(nl+.35)/1.35); wrap = max(0., wrap*wrap - max(nl,0.));
  float back = max(0.,-nl)*.8+.2*(1.-abs(nl));
  float fwd = pow(clamp(dot(geometryViewDir, -directLight.direction),0.,1.),5.);
  reflectedLight.directDiffuse += L2.color*RECIPROCAL_PI*(alb*wrap*.6 + tint*pTr*(back*(1.+1.8*fwd)));
  if (pDrop > .5) { // капля: сквозь неё виден лепесток, свет собирается на дальней от источника стороне, сверху острый блик
    float ns = max(dot(geometryNormal, directLight.direction),0.); vec3 H = normalize(directLight.direction+geometryViewDir); float sp = pow(max(dot(geometryNormal,H),0.),900.)*28.;
    float lens = pow(clamp(.5-.5*dot(geometryNormal, normalize(directLight.direction - nD*dot(nD,directLight.direction)+1e-5)),0.,1.),3.);
    reflectedLight.directDiffuse += directLight.color*RECIPROCAL_PI*alb*(max(nl,0.)+max(-nl,0.)*uMat.x*.7)*(.35+1.9*lens); reflectedLight.directSpecular += directLight.color*sp*step(0.,ns)*(.04+.5*pow(1.-max(dot(geometryNormal,geometryViewDir),0.),4.)); }
}
#undef RE_Direct
#define RE_Direct RE_Direct_Petal
`,M=`
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
  iblIrradiance += getIBLIrradiance( pBent );
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
#endif
`,N=`
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
    { vec3 thru = getIBLIrradiance(-geometryNormal); vec3 alb = material.diffuseColor; reflectedLight.indirectDiffuse += thru*RECIPROCAL_PI*alb*(.45+.85*alb)*pTr*.75; }
  #endif
  { // затенение с учётом цвета: в глубине лепестки светят друг на друга
    vec3 alb = material.diffuseColor, a = 2.0404*alb-.3324, b = -4.7951*alb+.6417, c = 2.7552*alb+.6903; float q = mix(uMat.x*.20, 1., pAO*pAO*.30+pAO*.70);
    vec3 mao = max(vec3(q), ((q*a+b)*q+c)*q); reflectedLight.indirectDiffuse *= mao;
    float nv = saturate(dot(geometryNormal,geometryViewDir)); reflectedLight.indirectSpecular *= saturate(pow(nv+pAO,1.2)-1.+pAO);
    float vel = pow(1.-nv,3.)*uMat.y*(1.-pTube)*(1.-pDrop); reflectedLight.indirectDiffuse += iblIrradiance*RECIPROCAL_PI*mix(alb,vec3(1.),.35)*vel*pAO;
  }
  { // тёплый свет изнутри раскрытого цветка
    float g = vC3.a; if (g > .001) { vec3 q = vLoc - vec3(0.,uBox.x*.35,0.); float d2 = dot(q,q); 
      totalEmissiveRadiance += uGlowCol*g*(material.diffuseColor*.9+.1)*exp(-d2*14.)*mix(.6,1.,pFront)*(.35+.65*pAO); } }
`;function P(e){let t=()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296};return t.r=(e,n)=>e+t()*(n-e),t}var F=Math.PI*2,I=2.399963,L=(e,t,n)=>e+(t-e)*n,R=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),S=(e,t,n)=>(n=R((n-e)/(t-e)))*n*(3-2*n);function B(e){let t=e.length,n=e.map((n,r)=>r===0?(e[1][1]-n[1])/(e[1][0]-n[0]):r===t-1?(n[1]-e[r-1][1])/(n[0]-e[r-1][0]):(e[r+1][1]-e[r-1][1])/(e[r+1][0]-e[r-1][0]));return r=>{let i=0;for(;i<t-2&&r>e[i+1][0];)i++;let[a,o]=e[i],[s,c]=e[i+1],l=s-a,u=R((r-a)/l),T=u*u*(2*u-3)+1;return Math.max(0,o*T+c*(1-T)+l*u*(u-1)*((u-1)*n[i]+u*n[i+1]))}}var r=(e,t,n)=>r=>{let i=e(r);if(r<=t)return i;let a=(r-t)/(1-t);return i*Math.max(0,1-a**+n)**(1/n)},te={peony:{w:r(B([[0,.17],[.1,.24],[.3,.56],[.5,.86],[.68,1],[.85,1.02],[1,.98]]),.6,2.15),tip:(e,t)=>.04*e*e+t.n*Math.exp(-((e-t.nu)**2)/.05)+.01*Math.sin(e*4+t.p)},rose:{w:r(B([[0,.3],[.1,.42],[.3,.76],[.52,.98],[.68,1.02],[1,.98]]),.54,2),tip:(e,t)=>.02*e*e+.006*Math.sin(e*4+t.p)},lotus:{w:B([[0,.26],[.12,.44],[.32,.82],[.5,1],[.66,.94],[.8,.7],[.91,.38],[.965,.17],[1,0]]),tip:()=>0},lily:{w:B([[0,.34],[.2,.64],[.45,1],[.6,.97],[.78,.69],[.92,.33],[1,0]]),tip:()=>0},sakura:{w:r(B([[0,.07],[.1,.15],[.28,.52],[.46,.88],[.62,1.02],[1,.98]]),.54,1.9),tip:(e,t)=>.17*Math.exp(-(e*e)/.018)+.02*e*e+.006*Math.sin(e*6+t.p)},daisy:{w:r(B([[0,.42],[.2,.74],[.5,1],[.8,1],[1,.95]]),.8,2.2),tip:e=>.018*Math.exp(-((Math.abs(e)-.3)**2)/.03)},sepal:{w:B([[0,.7],[.25,1],[.6,.8],[.85,.38],[1,0]]),tip:()=>0},leaf:{w:B([[0,.03],[.08,.34],[.3,.92],[.42,1],[.65,.76],[.86,.34],[1,0]]),tip:()=>0},round:{w:r(B([[0,.1],[.1,.55],[.3,.95],[.5,1.02],[1,.95]]),.42,2),tip:()=>0}},ne={stamen:[[0,.55],[.5,.5],[.66,.5],[.7,1.05],[.8,1.25],[.92,1],[.97,.7],[1,0]],stamenLow:[[0,.8],[.66,.8],[.78,1.6],[1,0]],lotusStamen:[[0,.5],[.45,.6],[.52,.95],[.82,.95],[.86,.55],[.93,.85],[1,0]],hair:[[0,.55],[.45,.42],[.86,.38],[.875,1.1],[.9,1.55],[.93,1.7],[.965,1.45],[.99,.8],[1,0]],hairLow:[[0,.5],[.86,.45],[.93,1.8],[1,0]],stem:[[0,1],[.2,.92],[.5,.96],[.8,1],[1,1.1]],dome:[[0,1],[.25,.985],[.5,.9],[.72,.72],[.88,.48],[.97,.22],[1,0]],bump:[[0,1],[.4,.95],[.75,.65],[1,0]],seed:[[0,1.25],[.12,1.3],[.22,1.05],[.5,.98],[.72,.8],[.86,.52],[.92,.3],[.95,.26],[1,.22],[1.02,0]]},V=e=>new p(e),re=[V(`#3c5a24`),V(`#4f7230`),V(`#5d7f38`)],H=[V(`#7d9a4c`),V(`#58803a`),V(`#7a6a48`)],ie=class{constructor(e){this.R=P(e),this.o=[]}add(e){let t=this.R;return this.o.push(Object.assign({type:0,az:0,L:.5,W:.2,seed:t(),c:[1.2,-2.2,0],op:[1.2,-.4,.2],rb:.03,yb:0,wrap:1,wrapO:0,cup:.5,skC:.12,skO:0,cuC:0,cuO:0,ruf:0,rf:3.2,tipC:0,dent:1,fold:0,dl:0,du:.6,ord:0,Lc:.7,Wc:.8,wind:1,side:0,col:null,rough:.55,vein:1,det:0,shape:`peony`,dew:0},e)),this}ring(e,t,n){let r=this.R,i=t+r.r(-.2,.2);for(let t=0;t<e;t++)this.add({az:i+(t+r.r(-.16,.16))/e*F,...n(t/e,r,t)});return this}spiral(e,t){for(let n=0;n<e;n++)this.add({az:n*I+this.R.r(-.1,.1),...t(n/Math.max(1,e-1),this.R,n)});return this}},U=(e,t,n,r,i)=>{let a=e.r(-1,1);return t.map(t=>{let o=t.clone();return o.offsetHSL(a*(n??.008),a*(r??.03),e.r(-1,1)*(i??.025)),o})},ae=(e,t,n={})=>{t>0&&e.add({type:1,shape:`stem`,L:t,W:n.r??.022,c:[Math.PI,0,0],op:[Math.PI-(n.lean??.1),n.bend??.12,0],az:n.az??1.1,rb:0,yb:-.005,dl:0,du:1,Lc:1,Wc:1,wind:0,col:n.col??re,rough:.62,vein:0})},W=(e,t,n={})=>e.ring(t,.3,(e,t)=>({shape:`sepal`,L:(n.L??.2)*t.r(.88,1.1),W:(n.W??.06)*t.r(.9,1.1),c:[1.25,-2,0],op:[n.a??1.75,n.k??.5,0],rb:.018,yb:-.012,cup:.5,skC:.05,dl:0,du:.45,ord:1.1,Lc:1,Wc:1,col:U(t,n.col??H),rough:.6,vein:.7,det:1,ruf:.03})),oe={peony:{box:[.4,.5],mat:[.85,.35,.55,.5],colors:[`#d9556f`,`#f29aab`,`#f9ced3`],stemR:.024,build(e,t,n){let r=[[7,.5,.262,1.42,-.8,.22,.52,0,0,.05],[8,.5,.232,1.24,-1.06,.2,.6,.15,.05,.06],[9,.475,.196,1.08,-1.28,.16,.66,.34,.1,.07],[10,.445,.158,.92,-1.36,.1,.7,.52,.15,.08],[10,.405,.126,.74,-1.28,.06,.8,.68,.2,.085],[8,.355,.098,.54,-1.12,.02,.9,.8,.25,.085],[5,.3,.078,.32,-.86,0,.9,.9,.28,.08]],i=[1,.62,.42,.5][t],a=t===0?[0,1,2,3,4,5,6]:t===1?[0,1,2,3,5]:t===2?[0,2,4]:[0,3];for(let o of a){let[a,s,c,l,u,T,_,b,m,d]=r[o],f=Math.max(t>1?4:5,Math.round(a*i));e.ring(f,o*1.3,(e,t)=>({shape:`peony`,L:s*t.r(.93,1.05),W:c*t.r(.92,1.1)*(1+(a/f-1)*.6),c:[1.32-o*.06,-2.45+o*.05,0],op:[l+t.r(-.07,.07),u+t.r(-.14,.14),T],rb:.045-o*.005,yb:.01*o,cup:_*t.r(.85,1.15),wrapO:b,skC:.1,skO:t.r(.02,.1),cuO:o<2?t.r(-.1,.14):t.r(-.16,.05),ruf:d*t.r(.7,1.3),rf:t.r(2.6,4.2),dent:1.1,dl:m+t.r(0,.03),du:.7,ord:1-o/6,Lc:.66+o*.02,Wc:.8,side:t.r(-.05,.05),col:U(t,n),rough:.56,dew:+(o<2)}))}t<2&&e.spiral(t?5:22,(e,n)=>({type:1,shape:t?`stamenLow`:`stamen`,L:n.r(.15,.21),W:.0062,c:[.1,0,0],op:[n.r(.05,.5),n.r(-.3,.3),0],rb:.012+.02*e,yb:.05,dl:.3,du:.5,col:[V(`#f3dfae`),V(`#f0b52c`),V(`#f7cf5a`)],rough:.7,wind:.6}))},calyx:e=>W(e,5,{L:.24,W:.085,a:1.62,k:-.2})},rose:{box:[.42,.46],mat:[.75,.55,.45,.45],colors:[`#eebd8e`,`#ec8a83`,`#f3aca8`],stemR:.02,build(e,t,n){let r=[40,23,11,6][t];e.spiral(r,(e,r)=>{let i=e**1.1,a=L(.085,.235,e**.75);return{shape:`rose`,L:L(.33,.475,e**.9)*r.r(.97,1.03),W:a*r.r(.95,1.06)*(t?1.14:1),c:[L(.62,1.35,i),L(-1.15,-2.45,i),0],op:[L(.16,1.44,e**1.05)+r.r(-.04,.04),L(-.36,-1.05,S(0,.55,e))+L(0,.28,S(.6,1,e)),0],tipC:L(.05,.62,S(.25,.95,e)),rb:L(.004,.035,e),yb:L(.045,0,e),wrap:1,wrapO:L(1,.06,S(.12,.85,e)),cup:L(1.2,.62,e),skC:.16,skO:L(.2,.06,e),cuO:L(.03,.24,S(.2,.85,e))*r.r(.7,1.25),cuC:.02,ruf:L(.01,.034,e),rf:2.6,dent:L(.3,1,e),dl:L(.3,0,e),du:.68,ord:e,Lc:L(.95,.76,e),Wc:.9,side:r.r(-.03,.03),col:U(r,n),rough:.5,dew:+(e>.6)}})},calyx:e=>W(e,5,{L:.24,W:.05,a:1.9,k:.5})},lotus:{box:[.44,.5],mat:[1,.35,.75,.42],colors:[`#f6e7bd`,`#f3b9c8`,`#df5583`],stemR:.021,build(e,t,n){(t>1?[[6,.53,.19,1.32,0],[5,.47,.17,.84,.12]]:t?[[6,.53,.175,1.38,0],[6,.52,.17,1.1,.06],[6,.46,.15,.8,.13]]:[[6,.53,.163,1.44,0],[6,.53,.163,1.24,.05],[6,.51,.156,1.03,.1],[6,.465,.138,.83,.16]]).forEach(([r,i,a,o,s],c)=>e.ring(t===3?4:r,c*.52,(e,t)=>({shape:`lotus`,L:i*t.r(.95,1.05),W:a*t.r(.94,1.08),c:[.72-c*.03,-1.55+c*.03,-.1],op:[o+t.r(-.07,.07),-.95+t.r(-.12,.12),.2+t.r(-.1,.1)],rb:.035,yb:.004*c,cup:.92*t.r(.85,1.15),skC:.12,skO:t.r(-.05,.05),cuO:t.r(-.05,.06),ruf:.016,rf:2.6,tipC:t.r(-.25,.15),dl:s+t.r(0,.04),du:.74,ord:1-c/5,Lc:.93,Wc:.92,side:t.r(-.035,.035),col:U(t,n,.006,.03,.02),rough:.48,det:1,dew:1})));let r=[V(`#7d9434`),V(`#b9bb45`),V(`#d8cb5c`)];t<3&&e.add({type:1,shape:`pod`,L:.115,W:.084,c:[0,0,0],op:[0,0,0],rb:0,yb:.01,dl:0,du:1,Lc:.92,Wc:.8,wind:0,col:r,rough:.55,vein:0}),t<1&&[[1,0],[6,.034],[11,.063]].forEach(([t,n],r)=>e.ring(t,r,(e,t)=>({type:1,shape:`seed`,L:.017,W:.0108,c:[0,0,0],op:[0,0,0],rb:n,yb:.123,dl:0,du:1,Lc:1,Wc:1,wind:0,col:[V(`#7f8d34`),V(`#c3bf55`),V(`#4e4418`)],rough:.4,vein:0})));let i=[110,30,0,0][t];i&&e.spiral(i,(e,n)=>({type:1,shape:t?`stamenLow`:`lotusStamen`,L:n.r(.15,.205),W:t?.0075:.0052,c:[.12,-.1,0],op:[L(.46,1.22,e)+n.r(-.12,.12),n.r(-.9,.2),0],rb:.036+.016*e,yb:.012,dl:.16+.1*(1-e),du:.6,col:[V(`#fff1c4`),V(`#f0ad22`),V(`#fff6d8`)],rough:.6,wind:.8}))}},lily:{box:[.36,.5],mat:[1,.3,.4,.38],colors:[`#eceacb`,`#f3f1ea`,`#f7f5f3`],stemR:.02,build(e,t,n){(t>1?[[6,.5,.155,1.32,0],[5,.42,.13,.82,.1]]:t?[[7,.5,.14,1.38,0],[7,.47,.13,1.06,.07],[6,.39,.11,.72,.14]]:[[4,.5,.125,1.52,0],[7,.5,.128,1.34,.02],[8,.475,.118,1.12,.07],[8,.425,.104,.92,.12],[7,.36,.086,.72,.17]]).forEach(([r,i,a,o,s],c)=>e.ring(t===3?4:r,c*.4,(e,r)=>({shape:`lily`,L:i*r.r(.95,1.05),W:a*r.r(.93,1.08),c:[.8-c*.03,-1.75+c*.03,-.05],op:[o+r.r(-.06,.06),-.62+r.r(-.15,.15),.12+r.r(-.1,.1)],rb:.045,yb:.004*c,cup:.72*r.r(.8,1.2),skC:.12,skO:r.r(-.06,.06),cuO:r.r(-.05,.1),ruf:.018,rf:2.6,tipC:r.r(-.3,.1),dl:s+r.r(0,.04),du:.72,ord:1-c/5,Lc:.88,Wc:.9,side:r.r(-.05,.05),col:c===0&&t===0?[V(`#b9c388`),V(`#dfe3c6`),V(`#e6d6cc`)]:U(r,n,.004,.02,.02),rough:.44,det:1,dew:1})));let r=[64,18,6,0][t];r&&e.spiral(r,(e,n)=>({shape:`daisy`,L:L(.11,.2,e)*n.r(.92,1.08),W:L(.007,.0155,e)*[1,1.6,3,1][t],c:[.05,-.2,0],op:[L(.18,.92,e)+n.r(-.07,.07),L(-1.1,-1,e)+n.r(-.2,.2),0],rb:.024+.03*e,yb:.02,cup:.5,wrap:.3,skC:0,dl:.14+.12*(1-e),du:.6,ord:.2,col:[V(`#f0a51c`),V(`#f3b124`),V(`#f8cf58`)],rough:.5,vein:0,wind:.5,dent:0})),t<2&&e.add({type:1,shape:`dome`,L:.035,W:.045,c:[0,0,0],op:[0,0,0],rb:0,yb:.01,dl:0,du:1,Lc:1,Wc:1,wind:0,col:[V(`#d8931a`),V(`#ecb02c`),V(`#f2c24c`)],rough:.5,vein:0})}},sakura:{box:[.26,.5],mat:[1.05,.35,.4,.32],colors:[`#d9708f`,`#f6ccd7`,`#fae6ea`],stemR:.011,build(e,t,n){e.ring(5,0,(e,t)=>({shape:`sakura`,L:.485*t.r(.95,1.04),W:.198*t.r(.94,1.06),c:[1.25,-2.35,0],op:[1.16+t.r(-.08,.08),.1+t.r(-.15,.15),.02],tipC:t.r(-.1,.35),rb:.03,yb:0,cup:.46*t.r(.7,1.25),skC:.16,skO:t.r(-.1,.1),cuO:t.r(-.08,.1),ruf:.034*t.r(.5,1.4),rf:t.r(2.4,3.8),dl:t.r(0,.06),du:.9,ord:.8,Lc:.66,Wc:.95,side:t.r(-.06,.06),col:U(t,n,.006,.03,.015),rough:.55,dew:1}));let r=[28,9,0,0][t];r&&e.spiral(r,(e,n)=>({type:1,shape:t?`hairLow`:`hair`,L:n.r(.17,.27),W:t?.0085:.005,c:[.1,-.1,0],op:[L(.1,.88,e)+n.r(-.12,.12),n.r(-.4,.25),0],rb:.012+.016*e,yb:.006,dl:.2,du:.7,col:[V(`#e58aa3`),V(`#fbe3e7`),V(`#dba02c`)],rough:.7,wind:.8})),t<3&&e.add({type:1,shape:`dome`,L:.03,W:.034,c:[0,0,0],op:[0,0,0],rb:0,yb:-.004,dl:0,du:1,Lc:1,Wc:1,wind:0,col:[V(`#94304a`),V(`#b8475f`),V(`#c98f43`)],rough:.6,vein:0})},calyx:e=>{W(e,5,{L:.15,W:.042,a:1.8,k:.3,col:[V(`#6d2a32`),V(`#7e343a`),V(`#944841`)]}),e.add({type:1,shape:`dome`,L:.1,W:.038,c:[Math.PI,0,0],op:[Math.PI,0,0],rb:0,yb:.002,du:1,Lc:1,Wc:1,wind:0,col:[V(`#743037`),V(`#713536`),V(`#624431`)],rough:.55,vein:0})}},daisy:{box:[.2,.5],mat:[.95,.3,.35,.32],colors:[`#ecead9`,`#f7f7f3`,`#faf9f7`],stemR:.02,build(e,t,n){if([[17,16],[14,10],[12,0],[8,0]][t].forEach((r,i)=>r&&e.ring(r,i*.19,(e,r)=>({shape:`daisy`,L:.375*r.r(.93,1.05),W:.052*r.r(.88,1.12)*[1,1.25,1.75,2.5][t],c:[.25,-.62,0],op:[1.36-i*.1+r.r(-.07,.07),.22+r.r(-.12,.12),r.r(-.1,.15)],rb:.112,yb:-.005+i*.006,cup:.38*r.r(.6,1.3),wrap:.6,skC:.05,skO:r.r(-.12,.12),ruf:.02,rf:2,dl:r.r(0,.12),du:.86,ord:.9-i*.2,Lc:.7,Wc:.9,side:r.r(-.05,.05),col:U(r,n,.003,.01,.015),rough:.55,det:1}))),e.add({type:1,shape:`dome`,L:.075,W:.135,c:[0,0,0],op:[0,0,0],rb:0,yb:-.01,dl:0,du:1,Lc:.9,Wc:.92,wind:0,col:[V(`#b97a10`),V(`#dd9a14`),V(`#d9ac28`)],rough:.7,vein:0}),t<1)for(let t=0;t<130;t++){let n=Math.sqrt((t+.5)/130),r=e.R;e.add({type:1,shape:`bump`,az:t*I,L:.021*r.r(.8,1.2)*L(.8,1.25,n),W:.0092,c:[n*.8,0,0],op:[n*.95,0,0],rb:n*.125,yb:-.012+.075*Math.sqrt(1-n*n*.92),dl:0,du:1,Lc:.8,Wc:.95,wind:0,col:U(r,[V(`#a96c0c`),V(`#e29a12`),V(n>.55?`#f3c439`:`#c9a922`)],.01,.05,.03),rough:.7,vein:0})}},calyx:e=>e.ring(12,0,(e,t)=>({shape:`sepal`,L:.15,W:.026,c:[1.4,-1.3,0],op:[1.5,-.6,0],rb:.02,yb:-.03,cup:.4,du:1,Lc:1,Wc:1,col:U(t,H),rough:.6,det:1}))},eucalyptus:{box:[.9,.4],mat:[.5,.25,.5,.4],colors:[`#5f7d68`,`#6f927c`,`#8fae9a`],sprig:!0,build(e,t,n){let r=[9,7,5,3][t],i=e.R;e.add({type:1,shape:`stem`,L:.92,W:.008,c:[.05,.25,0],op:[.08,.3,0],rb:0,yb:0,dl:0,du:1,Lc:.8,Wc:1,wind:.3,col:[V(`#5d4c39`),V(`#7a6b4f`),V(`#839473`)],rough:.6,vein:0});for(let a=0;a<r;a++){let o=(a+.6)/r,s=L(1,.42,o)*i.r(.88,1.1);for(let r of[0,1])e.add({shape:`round`,az:a*1.571+r*Math.PI+i.r(-.25,.25),L:.2*s,W:.098*s*[1,1,1.15,1.6][t],c:[.35,-.2,0],op:[L(1.35,.75,o)+i.r(-.15,.15),i.r(-.4,.5),0],rb:.012+.13*o*o,yb:o*.88,cup:.35,wrap:.4,skO:i.r(-.3,.3),ruf:.04,rf:2.5,fold:.12,dl:o*.4,du:.55,ord:.6,Lc:.5,Wc:.6,col:U(i,n,.012,.04,.04),rough:.58,det:1})}}},leaf:{box:[.5,.5],mat:[.55,.15,.8,.7],colors:[`#405e22`,`#2f5420`,`#3a5c26`],sprig:!0,build(e,t,n){e.ring(1,0,(e,t)=>({shape:`leaf`,L:.96,W:.26,c:[.25,.1,0],op:[.55,.55,.3],rb:0,yb:0,cup:.5,wrap:.3,ruf:.05,rf:4,fold:.5,du:1,ord:.7,Lc:.6,Wc:.3,col:U(t,n),rough:.42,det:1}))}}},se={petal:[[12,18],[4,5],[2,4],[2,2]],inner:[[10,15],[4,4],[2,3],[2,2]],small:[[4,10],[2,4],[2,2],[1,1]]},G=[8,10];function ce(e,{lod:t=1,seed:n=7,stem:r=0,sepals:a=t<2,colors:o,dew:s=0,probe:c=!1}={}){let l=oe[e];if(!l)throw Error(`нет такого цветка: `+e);let u=new ie(n*131+17),T=(o||l.colors).map(e=>new p(e));l.build(u,t,T);let _=u.o.length;a&&l.calyx&&l.calyx(u),r&&ae(u,r,{r:l.stemR});let m=u.o.length,f=new Float32Array(m*11*4),D=[],w=[],g=[],E=[],C=[],O=0,k=(e,t,n)=>f.set(n,(e*m+t)*4),A=(e,t)=>[e.r,e.g,e.b,t];u.o.forEach((n,r)=>{let i=n.W<.06,a=n.type===0&&n.W>=.045&&r<_?++O:0;k(0,r,[n.az,n.L,n.W,n.seed]),k(1,r,[...n.c,n.rb]),k(2,r,[...n.op,n.yb]),k(3,r,[n.wrap,n.cup,n.skC,n.skO]),k(4,r,[n.cuC,n.cuO,n.ruf,n.rf]),k(5,r,[n.dl,n.du,n.det,n.ord]),k(6,r,[n.Lc,n.Wc,n.wind,n.side]),k(7,r,A(n.col[0],a)),k(8,r,A(n.col[1],n.rough)),k(9,r,A(n.col[2],n.vein)),k(10,r,[n.wrapO,n.tipC,n.dent,n.fold]);let o=D.length/3;if(n.type===0){if(c&&!a)return;let l=te[n.shape],[u,T]=c?[G[0]-1,G[1]-1]:se[i?`small`:n.ord<.45&&e!==`lotus`&&e!==`lily`?`inner`:`petal`][t],_={p:n.seed*40,n:n.seed>.45?.03+.08*(n.seed*7%1):0,nu:n.seed*13%1*1.2-.6},b=(n.seed*29%1-.5)*.12,m=e=>l.w(e)*(1+.018*Math.sin(e*9+n.seed*60));for(let e=0;e<=T;e++)for(let n=0;n<=u;n++){let i=e/T,o=c?Math.min(.985,i):t>1?1-(1-i)**1.3:1-(1-i)**1.6,s=n/u*2-1,d=c?s*.96:u>4?s*.75+Math.sin(s*1.5708)*.25:s,f=m(o)*(1+d*b*Math.sin(o*3.14)),h=(m(Math.min(1,o+.01))-m(Math.max(0,o-.01)))/.02,v=o*(1-l.tip(d*f,_)*S(.35,1,o));D.push(d*f,v,r),w.push(f,R(h,-6,6),0),g.push(d,o),c&&C.push((a-1)*G[0]+n,e)}if(!c)for(let e=0;e<T;e++)for(let t=0;t<u;t++){let n=o+e*(u+1)+t,r=n+u+1;(e+t)%2?E.push(n,r,n+1,n+1,r,r+1):E.push(n,r,r+1,n,r+1,n+1)}if(s&&n.dew&&!c&&!t){let e=P(n.seed*1e6|0),t=Math.round(s*e.r(3,9));for(let n=0;n<t;n++){let t=e.r(.3,.93),n=e.r(-.8,.8),i=.0028+.0075*e()**2.6,a=D.length/3;for(let e=0;e<=4;e++)for(let a=0;a<=10;a++){let o=Math.sin(e/4*1.5708);D.push(a/10*F,o,r),w.push(m(t),i,2),g.push(n,t)}for(let e=0;e<4;e++)for(let t=0;t<10;t++){let n=a+e*11+t,r=n+10+1;E.push(n,n+1,r),e<3&&E.push(n+1,r+1,r)}}}}else if(!c){let e,i;if(n.shape===`pod`)e=t?[[0,.42],[.6,.86],[1,1],[1,1,1],[1,0,1]]:[[0,.4],[.2,.5],[.45,.74],[.7,.9],[.88,.985],[.97,1.01],[1,.98],[1,.96,1],[1,.5,1],[1,0,1]],i=t?8:24;else if(e=ne[n.shape],i=n.shape===`stem`?[10,5,3,3][t]:n.shape===`dome`?[20,9,6,5][t]:n.shape===`hair`||n.shape===`seed`?7:t?3:5,n.shape===`dome`&&t&&(e=e.filter((e,t)=>t%2==0)),n.shape===`stem`&&!t){let t=B(e);e=Array.from({length:25},(e,n)=>[n/24,t(n/24)])}e.forEach(([t,n,a],o)=>{let s=e[Math.max(0,o-1)],c=e[Math.min(e.length-1,o+1)],l=a?-60:R((c[1]-s[1])/Math.max(.02,c[0]-s[0]),-40,40);for(let e=0;e<=i;e++)D.push(e/i*2-1,t,r),w.push(n,l,1),g.push(e/i*2-1,t)});for(let t=0;t<e.length-1;t++)for(let n=0;n<i;n++){let r=o+t*(i+1)+n,a=r+i+1;e[t][1]>0&&E.push(r,r+1,a),e[t+1][1]>0&&E.push(r+1,a+1,a)}}});let j=new d;j.setAttribute(`position`,new y(D,3)),j.setAttribute(`normal`,new y(w,3)),j.setAttribute(`uv`,new y(g,2)),c?j.setAttribute(`aCell`,new y(C,2)):j.setIndex(E),j.boundingSphere=new i(new q(0,l.sprig?.45:.15-r/2,0),.72+r/2),j.boundingBox=new v().setFromCenterAndSize(j.boundingSphere.center,new q().setScalar(j.boundingSphere.radius*2));let M=new h(f,m,11,z,b);return M.minFilter=M.magFilter=ee,M.needsUpdate=!0,{geo:j,par:M,K:l,organs:m,tiles:O,tris:E.length/3}}var K={w:512,h:160,at:{peony0:[0,0],rose0:[0,20],lily0:[0,40],daisy0:[0,60],peony1:[272,40],lotus0:[320,20],daisy1:[264,60],rose1:[0,80],lily1:[184,80],lotus1:[344,80],eucalyptus0:[0,100],eucalyptus1:[144,100],peony2:[256,100],lily2:[352,100],daisy2:[0,120],rose2:[96,120],lotus2:[184,120],eucalyptus2:[272,120],peony3:[352,120],lotus3:[448,100],lily3:[424,120],daisy3:[0,140],rose3:[456,0],eucalyptus3:[456,60],sakura0:[64,140],sakura1:[104,140],sakura2:[144,140],sakura3:[184,140],leaf0:[504,0],leaf1:[488,40],leaf2:[496,40],leaf3:[504,40]}},x,J,Y=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=()=>n(Error(`нет `+e)),r.src=e}),X=e=>{let t=document.createElement(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`,{willReadFrequently:!0});return n.drawImage(e,0,0),n.getImageData(0,0,e.width,e.height).data};function le(){return x||(x=ue().catch(e=>{console.warn(`рисунок лепестков не загрузился, беру гладкий`,e);let t=new h(new Uint8Array([128,128,0,128]),1,1);return t.needsUpdate=!0,t}))}async function ue(){let e=await Y(`tex/flora/petal.webp`),t=e.width,n=e.height/2,r=X(e),i=new Uint8Array(t*n*4),a=(e,n)=>r[(n*t+e)*4],o=t/2;for(let e=0;e<n;e++)for(let r=0;r<t;r++){let s=r<o?0:o,c=Math.max(s,r-1),l=Math.min(s+o-1,r+1),u=Math.max(0,e-1),T=Math.min(n-1,e+1),_=((n-1-e)*t+r)*4,b=a(l,e)-a(c,e)+(a(l,e+n)-a(c,e+n))*.8,m=a(r,u)-a(r,T)+(a(r,u+n)-a(r,T+n))*.5;i[_]=128-Math.max(-127,Math.min(127,b*.9)),i[_+1]=128-Math.max(-127,Math.min(127,m*.9)),i[_+2]=a(r,e),i[_+3]=a(r,e+n)}let s=new h(i,t,n,z);return s.generateMipmaps=!0,s.minFilter=c,s.magFilter=D,s.anisotropy=4,s.wrapS=s.wrapT=f,s.needsUpdate=!0,s}var de={value:0},Z=new Map,Q=new q(0,1,0),et=new t,tt=new t,nt=new q,rt=new q,$=new e;function it(e,t,n){e.onBeforeCompile=e=>{Object.assign(e.uniforms,t);let r=e.vertexShader.replace(`#include <common>`,`#include <common>
`+w);n?e.vertexShader=r.replace(`#include <begin_vertex>`,`petal(false); vec3 transformed = pP;`):(e.vertexShader=r.replace(`#include <beginnormal_vertex>`,g).replace(`#include <begin_vertex>`,`vec3 transformed = pP;`),e.fragmentShader=function(e){let t=m.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*);/,`directLight.color *= mix( material.diffuseColor*uMat.x*.34, vec3( 1. ), ( $1 ) );`);return e.replace(`#include <lights_fragment_begin>`,t).replace(`#include <common>`,`#include <common>
`+E).replace(`#include <lights_physical_pars_fragment>`,`#include <lights_physical_pars_fragment>
`+j).replace(`#include <color_fragment>`,C).replace(`#include <roughnessmap_fragment>`,O).replace(`#include <normal_fragment_maps>`,k+A).replace(`#include <lights_fragment_maps>`,M).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
`+N)}(e.fragmentShader))},e.customProgramCacheKey=()=>`flora`+(n?`D`:``)}var at=class e{static async create(t,{kind:n=`peony`,count:r=1,lod:i=1,colors:o,stem:s=0,sepals:c,seed:l=7,dew:u=0,shadow:T=i<2}={}){let[_,b]=await Promise.all([le(t),J||(J=(async()=>{let e,t=1,n=1,r=()=>{let e=new h(new Uint8Array([90,130,170,190]),1,1);return e.needsUpdate=!0,e};try{if(!K.w)throw 0;let r=await Y(`tex/flora/ao.webp`),i=X(r);t=r.width,n=r.height/4;let a=new Uint8Array(t*n*4);for(let e=0;e<4;e++)for(let r=0;r<t*n;r++)a[r*4+e]=i[(e*t*n+r)*4];e=new h(a,t,n,1023),e.minFilter=e.magFilter=1006,e.needsUpdate=!0}catch(t){t&&console.warn(`карта затенения лепестков не загрузилась`,t),e=r()}return{tex:e,at:(e,r,i)=>{let o=K.at?.[e+r];return new a(t,n,o?o[0]:0,o?o[1]:0)}}})())]),m=[n,i,o,s,c,l,u].join(`|`),d=Z.get(m);return d||(d=ce(n,{lod:i,colors:o,stem:s,sepals:c,seed:l,dew:u}),d.ao=b.at(n,i,d.tiles),Z.set(m,d)),new e(t,d,_,b.tex,r,T)}constructor(e,t,n,r,i,c){let b=new d;for(let e in t.geo.attributes)b.setAttribute(e,t.geo.attributes[e]);b.setIndex(t.geo.index),b.boundingSphere=t.geo.boundingSphere,b.boundingBox=t.geo.boundingBox,this.a=new o(new Float32Array(i*4),4).setUsage(_),this.t=new o(new Float32Array(i*3).fill(1),3),b.setAttribute(`iA`,this.a),b.setAttribute(`iT`,this.t);let m=t.K,f=e?.eng?.U;this.u={uPar:{value:t.par},uDet:{value:n},uAoT:{value:r},uAoR:{value:t.ao},uFT:f?.uTime||de,uSway:{value:.035},uMat:{value:new a(...m.mat)},uBox:{value:new a(m.box[0],m.box[1],0,0)},uGlowCol:{value:new p(`#ffb45e`).multiplyScalar(3)}};let h=new l({side:2,roughness:.55,metalness:0});it(h,this.u);let v=this.mesh=new T(b,h,i);v.customDepthMaterial=new s({depthPacking:u,side:2}),it(v.customDepthMaterial,this.u,!0),v.castShadow=c,v.receiveShadow=c,v.name=`flowers`,this.count=i,this.tris=t.tris,this.organs=t.organs;for(let e=0;e<i;e++)this.a.array[e*4+1]=(e*.61803+.13)%1,$.makeScale(0,0,0),v.setMatrixAt(e,$)}set(e,{p:t,n=Q,s:r=.2,spin:i=0,tint:a}={}){return et.setFromUnitVectors(Q,nt.copy(n).normalize()).multiply(tt.setFromAxisAngle(Q,i)),$.compose(t,et,rt.setScalar(r)),this.mesh.setMatrixAt(e,$),this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.boundingSphere=null,a&&(this.t.setXYZ(e,a.r,a.g,a.b),this.t.needsUpdate=!0),this}matrix(e,t){return this.mesh.setMatrixAt(e,t),this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.boundingSphere=null,this}_a(e,t,n){let r=this.a.array,i=e*4+t;return r[i]!==n&&(r[i]=n,this.a.needsUpdate=!0),this}open(e,t){return this._a(e,0,t)}glow(e,t){return this._a(e,2,t)}wilt(e,t){return this._a(e,3,t)}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.mesh.customDepthMaterial.dispose()}};export{A as a,k as c,O as d,P as i,E as l,le as n,C as o,te as r,N as s,at as t,j as u};