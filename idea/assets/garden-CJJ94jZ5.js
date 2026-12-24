import{C as e,J as t,P as n,j,p,q as b,w,y}from"./index-Bq--jcjO.js";import{n as f,t as m}from"./scene-C66uYe7r.js";import{a,c,d,i,l,n as h,o,r,s,t as v,u}from"./flowers-Iym--nbT.js";var x=`
attribute vec4 aS; attribute vec3 aC;
uniform vec3 uCen, uBox3, uDrift; uniform vec4 uAP; uniform float uFT; // uAP: количество 0…1, размер, скорость падения, доля времени на воде
varying vec2 vPuv; varying vec3 vPt; varying vec3 vLoc; varying vec4 vOrg; varying vec4 vC0; varying vec4 vC1; varying vec4 vC2; varying vec4 vC3;
vec3 h3(float n){ return fract(sin(vec3(n,n+17.3,n+41.7)*vec3(127.1,269.5,419.2))*43758.5453); }
mat3 rX(float a){ float s=sin(a),c=cos(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 rY(float a){ float s=sin(a),c=cos(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rZ(float a){ float s=sin(a),c=cos(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
mat3 aR; vec3 aP; float aSc;
void air(){
  float sp = uAP.z*(.75+.5*aS.z), tf = uBox3.y/sp, per = tf*(1.+uAP.w), k = uFT/per + aS.x, n = floor(k), t = (k-n)*per;
  vec3 h = h3(aS.y*91.7 + n*3.37 + aS.w*13.1); float y0 = uBox3.y*(.35+.65*h.y), tl = min(t, y0/sp), land = smoothstep(y0/sp-.55, y0/sp+.15, t), lt = max(0., t - y0/sp);
  float w = 1.7+1.5*aS.w, ph = aS.y*40., A = .10+.16*aS.z, air1 = 1.-land;
  vec3 c = vec3(h.x-.5,0.,h.z-.5)*uBox3; c += uDrift*(tl*(.7+.6*aS.z) + lt*.16);
  float q = w*tl+ph; c.x += sin(q)*A; c.z += sin(q*.73+aS.x*9.)*A*.8; c.y = y0 - sp*tl - (.5+.5*cos(2.*q))*A*.35*air1;
  c.x += sin(lt*.21+ph)*.05; c.z += cos(lt*.17+ph)*.05;
  c.xz += uCen.xz; c.xz = mod(c.xz - uCen.xz + uBox3.xz*.5, uBox3.xz) - uBox3.xz*.5; float ed = max(abs(c.x)/uBox3.x, abs(c.z)/uBox3.z)*2.; c.xz += uCen.xz;
  c.y = max(c.y, .0) + uCen.y;
  float tum = step(.62, aS.w), roll = tum*(tl*(2.2+3.*aS.z)+ph);
  float flat0 = land; 
  aR = rY(ph + tl*(.5*aS.x-.25)*2. + lt*.05*(aS.z-.5)) * rX((cos(q)*.85 + .35*sin(q*.5))*(1.-flat0)) * rZ((sin(q*.73+aS.x*9.)*.55 + roll)*(1.-flat0) );
  aSc = uAP.y*(.72+.55*aS.z)*step(aS.x*.999, uAP.x)*smoothstep(0.,.35,t)*(1.-smoothstep(per-1.2,per,t))*(1.-smoothstep(.86,1.,ed));
  aP = c;
}
`,S=`
  air(); float cv = .7+.9*aS.w; vec2 pq = position.xy;
  vec3 lp = vec3(pq.x, pq.x*pq.x*cv*.9 + pow(pq.y-.42,2.)*cv*.75 + sin(pq.x*5.+aS.y*30.)*pq.y*.03, pq.y-.5);
  vec3 dx = vec3(1., 2.*pq.x*cv*.9 + cos(pq.x*5.+aS.y*30.)*pq.y*.15, 0.), dy = vec3(0., 1.5*(pq.y-.42)*cv + sin(pq.x*5.+aS.y*30.)*.03, 1.);
  vec3 objectNormal = aR*normalize(cross(dy,dx)); vPt = normalMatrix*(aR*normalize(dx));
  vPuv = uv; vLoc = vec3(0.,9.,9.); vOrg = vec4(aS.w,0.,0.,1.); vC0 = vec4(aC*vec3(.80,.62,.62),0.); vC1 = vec4(aC,.55); vC2 = vec4(mix(aC,vec3(.93,.90,.90),.22),1.); vC3 = vec4(1.,1.,1.,0.);
`,C=class f{static async create(e,t={}){return new f(e,await h(e),t)}constructor(f,m,{count:h=80,colors:v=[`#f6b7c2`,`#fbdde0`,`#f3939f`],box:C=[5,3,5],size:g=.045,speed:T=.32,drift:E=[.1,0,.04],rest:D=1.2,shape:O=`peony`,seed:k=3}={}){let A=i(k*77+1),_=r[O],M=[],N=[],P=[];for(let e=0;e<=8;e++)for(let t=0;t<=6;t++){let n=1-(1-e/8)**1.6,j=t/6*2-1;M.push(j*_.w(n)*.42,n,0),N.push(j,n)}for(let e=0;e<8;e++)for(let t=0;t<6;t++){let n=e*7+t,j=n+6+1;P.push(n,j,n+1,n+1,j,j+1)}let F=new w;F.setAttribute(`position`,new y(M,3)),F.setAttribute(`normal`,new y(new Float32Array(M.length),3)),F.setAttribute(`uv`,new y(N,2)),F.setIndex(P),F.instanceCount=h;let I=this.s=new Float32Array(h*4),L=new Float32Array(h*3),R=v.map(e=>new p(e)),z=new p;for(let e=0;e<h;e++)I.set([(e+A())/h,A(),A(),A()],e*4),z.copy(R[A()*R.length|0]).offsetHSL(A.r(-.01,.01),A.r(-.05,.05),A.r(-.04,.04)),L.set([z.r,z.g,z.b],e*3);for(let e=h-1;e>0;e--){let t=A()*(e+1)|0,n=I[e*4];I[e*4]=I[t*4],I[t*4]=n}F.setAttribute(`aS`,new e(I,4)),F.setAttribute(`aC`,new e(L,3));let B=f?.eng?.U;this.box=new b(...C),this.center=new b,this.p=new t(1,g,T,D),this.time=B?.uTime||{value:0},this.count=h,this.drift=new b(...E);let V={uCen:{value:this.center},uBox3:{value:this.box},uDrift:{value:this.drift},uAP:{value:this.p},uFT:this.time,uDet:{value:m},uMat:{value:new t(1,.35,.5,.5)},uBox:{value:new t(1,1,0,0)},uGlowCol:{value:new p(0,0,0)}},H=new n({side:2,roughness:.5});H.onBeforeCompile=e=>{Object.assign(e.uniforms,V),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
`+x).replace(`#include <beginnormal_vertex>`,S).replace(`#include <begin_vertex>`,`vec3 transformed = aR*(lp*aSc) + aP;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
`+l).replace(`#include <lights_physical_pars_fragment>`,`#include <lights_physical_pars_fragment>
`+u).replace(`#include <color_fragment>`,o).replace(`#include <roughnessmap_fragment>`,d).replace(`#include <normal_fragment_maps>`,c+a).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
`+s)},H.customProgramCacheKey=()=>`flora-air`,this.mesh=new j(F,H),this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!0,this.mesh.name=`air-petals`,this._t=null}set amount(e){this.p.x=e}get amount(){return this.p.x}landed(e,t){let n=this._t;if(this._t=e,n===null||e<=n||e-n>.5)return;let j=e=>e-Math.floor(e),p=(e,t)=>j(Math.sin(e*t)*43758.5453),b=this.box,w=this.center,y=(e,t)=>(e%t+t)%t;for(let j=0;j<this.count;j++){let f=this.s[j*4],m=this.s[j*4+1],a=this.s[j*4+2],c=this.s[j*4+3];if(f>this.p.x)continue;let d=this.p.z*(.75+.5*a),i=b.y/d*(1+this.p.w),l=Math.floor(e/i+f),h=(e/i+f-l)*i,o=m*91.7+l*3.37+c*13.1,r=b.y*(.35+.65*p(o+17.3,269.5))/d;if(h<r||h-(e-n)>=r)continue;let s=(1.7+1.5*c)*r+m*40,v=.1+.16*a,u=(p(o,127.1)-.5)*b.x+this.drift.x*r*(.7+.6*a)+Math.sin(s)*v,x=(p(o+41.7,419.2)-.5)*b.z+this.drift.z*r*(.7+.6*a)+Math.sin(s*.73+f*9)*v*.8;t(y(u+b.x/2,b.x)-b.x/2+w.x,y(x+b.z/2,b.z)-b.z/2+w.z,this.p.y)}}},g=class extends m{constructor(...e){super(...e),f(this,`dur`,34),f(this,`tod`,[[0,1.3],[34,1.7]]),f(this,`cam`,[{t:0,p:[0,.5,1.6],l:[0,.2,0],fov:36,a:.5},{t:34,p:[0,.5,1.6],l:[0,.2,0],fov:36,a:.5}]),f(this,`shadow`,{c:[0,.2,0],r:1})}async load(){let e=(...e)=>new b(...e);this.f={};let t=async(t,n)=>{let j=await v.create(this.ctx,{kind:t,lod:0,count:n.length,stem:t===`lily`?0:2});return n.forEach(([t,n,p,b],w)=>{j.set(w,{p:e(...t),n:e(...b||[0,1,.3]),s:n,spin:w}),j.open(w,p)}),this.add(j.mesh),j};await t(`lotus`,[[[-.05,.32,0],.24,1],[[-.32,.22,-.25],.2,.12],[[.38,.3,-.4],.22,.45]]),await t(`peony`,[[[.3,.2,.15],.18,1]]),await t(`rose`,[[[-.33,.16,.2],.15,1]]),await t(`lily`,[[[.08,.01,.42],.15,1,[0,1,.1]],[[-.55,.01,-.1],.14,.8,[0,1,.1]]]);let n=await C.create(this.ctx,{count:60,box:[3,1.5,3],size:.03});this.add(n.mesh)}update(){}};export{g as default};