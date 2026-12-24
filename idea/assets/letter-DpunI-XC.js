import{n as e,t}from"./scene-C66uYe7r.js";import{B as n,D as r,H as i,O as a,P as o,_ as s,a as c,h,i as u,j,k,o as m,p,q as l,s as g,u as _,x}from"./index-Bq--jcjO.js";function y(e){let t=new o({color:e.color??`#efe6d4`,roughness:e.rough??.9,metalness:0,normalMap:e.tile,side:e.side??0});t.normalScale.setScalar(e.bump??.85),t.envMapIntensity=e.env??1;let n=e.ink,r=t.userData.u={uTile:{value:e.uv??1},uTrC:{value:new p(e.tint??`#ffe2b8`)},uTrK:{value:e.k??1},uGlow:{value:new p(0,0,0)}};n&&Object.assign(r,{tInk:{value:n.map},uInkC:{value:new p(n.color??`#141b3d`)},uNow:n.now??{value:1e3}}),n?.time&&(r.tTime={value:n.time}),e.fold&&(r.uFold=e.fold),t.defines={...e.ao?{P_AO:1}:{},...n?{P_INK:1}:{},...n?.time?{P_TIME:1}:{},...n?.uv1?{P_UV1:1}:{},...e.fold?{P_FOLD:1}:{},...e.liner?{P_LINER:1}:{}},e.liner&&(r.tLine={value:e.liner.map},r.uLineC={value:new p(e.liner.color)},r.uGold={value:new p(e.liner.gold??`#d9a45a`)}),t.onBeforeCompile=t=>{Object.assign(t.uniforms,r),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
      uniform float uTile; varying vec2 vPu, vInk; varying float vAo;
      #ifdef P_AO
        attribute vec3 color;
      #endif
      #ifdef P_UV1
        attribute vec2 uv1;
      #endif
      #ifdef P_LINER
        varying float vSide;
      #endif`).replace(`#include <uv_vertex>`,`#include <uv_vertex>
      vPu=uv*uTile; vNormalMapUv=vPu; vInk=uv; vAo=1.;
      #ifdef P_UV1
        vInk=uv1;
      #endif
      #ifdef P_AO
        vAo=color.r;
      #endif
      #ifdef P_LINER
        vSide=normal.${e.liner?.axis??`y`};
      #endif`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
      uniform vec3 uTrC,uGlow; uniform float uTrK; varying vec2 vPu, vInk; varying float vAo; float pDens, pInk=0., pWet=0.;
      #ifdef P_INK
        uniform sampler2D tInk; uniform vec3 uInkC; uniform float uNow;
      #endif
      #ifdef P_TIME
        uniform sampler2D tTime;
      #endif
      #ifdef P_FOLD
        uniform vec4 uFold[4];
      #endif
      #ifdef P_LINER
        uniform sampler2D tLine; uniform vec3 uLineC,uGold; varying float vSide; float pGold=0.;
      #endif`).replace(`#include <map_fragment>`,`
      vec3 tl=texture2D(normalMap,vPu).rgb, t2=texture2D(normalMap,vPu*.37+.21).rgb; pDens=clamp((tl.b-.64)*1.15+(t2.b-.64)*.8,-.4,.4);
      diffuseColor.rgb*=.95+pDens*.34; diffuseColor.rgb*=mix(vec3(1.,.985,.955),vec3(1.),smoothstep(-.12,.1,pDens));
      #ifdef P_INK
        { float cov=texture2D(tInk,vInk).r;
        #ifdef P_TIME
          float tt=texture2D(tTime,vInk).r; float age=uNow-tt; cov*=smoothstep(0.,.035,age); pWet=cov*exp(-max(age,0.)*1.1);
        #endif
        pInk=cov; diffuseColor.rgb=mix(diffuseColor.rgb, uInkC*(1.+pDens*1.4)*mix(1.,.62,pWet), cov*(.90+pDens*.5)); }
      #endif
      #ifdef P_LINER
        { float s=smoothstep(.2,.6,-vSide); float g=texture2D(tLine,vPu*.5).r*s; pGold=g; diffuseColor.rgb=mix(diffuseColor.rgb,uLineC*(1.+pDens),s); diffuseColor.rgb=mix(diffuseColor.rgb,uGold,g); }
      #endif`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=roughness;
      #ifdef P_INK
        roughnessFactor=mix(roughnessFactor,.5,pInk*.4); roughnessFactor=mix(roughnessFactor,.16,pWet);
      #endif
      #ifdef P_LINER
        roughnessFactor=mix(roughnessFactor,.34,pGold);
      #endif`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor=metalness;
      #ifdef P_LINER
        metalnessFactor=pGold;
      #endif`).replace(`#include <normal_fragment_maps>`,`{ vec3 mapN; mapN.xy=(tl.xy*2.-1.)*normalScale; mapN.xy*=1.-pWet*.7;
      #ifdef P_FOLD
        for(int i=0;i<4;i++){ vec4 f=uFold[i]; float d=dot(vInk,f.xy)-f.z; mapN.xy+=normalize(f.xy)*clamp(d/.006,-1.,1.)*exp(-d*d/.00003)*f.w; }
      #endif
        mapN.z=sqrt(max(.02,1.-dot(mapN.xy,mapN.xy))); normal=normalize(tbn*mapN); }`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
      { vec3 trS=vec3(0.); float thin=exp(pDens*3.4)*(1.-pInk*.62);
      #if NUM_DIR_LIGHTS > 0
        for(int i=0;i<NUM_DIR_LIGHTS;i++){ float b=dot(-normal,directionalLights[i].direction); float v=pow(max(dot(normalize(vViewPosition),-directionalLights[i].direction),0.),3.); trS+=directionalLights[i].color*(smoothstep(-.25,1.,b)*.62+v*.55*step(0.,b)); }
      #endif
      #if NUM_POINT_LIGHTS > 0
        for(int i=0;i<NUM_POINT_LIGHTS;i++){ vec3 lv=pointLights[i].position+vViewPosition; float d=max(length(lv),.03); trS+=pointLights[i].color/(d*d)*smoothstep(-.2,1.,dot(-normal,lv/d))*.5; }
      #endif
      reflectedLight.directDiffuse+=trS*uTrC*uTrK*thin*.3183; reflectedLight.directDiffuse*=mix(.45,1.,vAo); reflectedLight.indirectDiffuse*=vAo; reflectedLight.indirectSpecular*=vAo; reflectedLight.directDiffuse+=uGlow*thin; }`)};let i=JSON.stringify(t.defines)+(e.liner?.axis??``);return t.customProgramCacheKey=()=>`paper`+i,t}var b,v=()=>b??(b=(async()=>{let e=new FontFace(`Bad Script`,`url(fonts/BadScript.woff2)`);await e.load(),document.fonts.add(e)})()),S=e=>`${e}px "Bad Script"`,C=(e,t)=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,[n,n.getContext(`2d`,{willReadFrequently:!0})]};function w(e,t,n,r,i,a,o,s=1){e.font=S(i),e.textBaseline=`alphabetic`,e.lineJoin=e.lineCap=`round`;let c=a.r(-.012,.012)*s,h=a.r(.8,1.2);for(let u=0;u<t.length;u++){let j=e.measureText(t.slice(0,u)).width;e.save(),e.translate(n+j,r+Math.sin(u*1.3+r)*i*.008*s+a.r(-.01,.01)*i*s),e.rotate(c+a.r(-.012,.012)*s);let k=1+a.r(-.022,.022)*s;e.scale(k,k*(1+a.r(-.02,.02)*s)),e.lineWidth=Math.max(.3,o*i*h*a.r(.85,1.15)),e.strokeText(t[u],0,0),e.fillText(t[u],0,0),e.restore()}}async function T(e,t,i){await v();let[,o]=C(e,t);o.fillStyle=o.strokeStyle=`#fff`;let s=m(5);i(o,e,t,(e,t,n,r,i=.022,a=1)=>w(o,e,t,n,r,s,i,a));let c=o.getImageData(0,0,e,t).data,u=new Uint8Array(e*t);for(let e=0;e<u.length;e++)u[e]=c[e*4+3];return function(e,t,i){let o=new h(e,t,i,n);return o.minFilter=a,o.magFilter=r,o.generateMipmaps=!0,o.anisotropy=8,o.flipY=!0,o.unpackAlignment=1,o.needsUpdate=!0,o}(u,e,t)}var E=(e,t)=>{let[,n]=C(4,4);return n.font=S(t),n.measureText(e).width},D=512,O=.047,f=.08;function A(e,t){let n=new Float32Array(D*D);for(let r=0;r<2;r++)for(let[r,i]of[[1,D],[D,1]]){for(let a=0;a<D;a++){let o=0;for(let n=-t;n<=t;n++)o+=e[a*i+Math.min(511,Math.max(0,n))*r];for(let s=0;s<D;s++)n[a*i+s*r]=o/(2*t+1),o+=e[a*i+Math.min(511,s+t+1)*r]-e[a*i+Math.max(0,s-t)*r]}e.set(n)}return e}var d=class{constructor(e,t,n=64){this.geo=e,this.L=t,this.n=n,this.R=e.attributes.position.array.slice(),this.Q=e.attributes.normal.array.slice(),this.cz=new Float32Array(n+1),this.cy=new Float32Array(n+1),this.cs=new Float32Array(n+1),this.cc=new Float32Array(n+1);for(let t of[`position`,`normal`])e.attributes[t].setUsage(s);e.boundingSphere=new i(new l,2)}bend(e,t=0,n=0,r=0,i=null){let{n:a,L:o,cz:s,cy:h,cs:j,cc:k,R:m,Q:p}=this,l=o/a,g=0,_=0;for(let t=0;t<=a;t++){let n=e(t*l);if(j[t]=Math.sin(n),k[t]=Math.cos(n),t){let n=e((t-.5)*l);g+=Math.cos(n)*l,_+=Math.sin(n)*l}s[t]=g,h[t]=_}let x=u(r/l,0,a-1e-4),y=x|0,b=x-y,v=t-c(s[y],s[y+1],b),S=n-c(h[y],h[y+1],b),C=this.geo.attributes.position.array,w=this.geo.attributes.normal.array;for(let e=0;e<C.length;e+=3){let t=m[e],n=m[e+1],r=m[e+2],g=u(r/l,0,a-1e-4),_=g|0,x=g-_,y=c(j[_],j[_+1],x),b=c(k[_],k[_+1],x),T=r<0?r:r>o?r-o:0,E=n+(i?i(t,r):0);C[e]=t,C[e+1]=S+c(h[_],h[_+1],x)+b*E+y*T,C[e+2]=v+c(s[_],s[_+1],x)-y*E+b*T;let D=p[e+1],O=p[e+2];w[e]=p[e],w[e+1]=b*D+y*O,w[e+2]=-y*D+b*O}this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=!0}point(e,t){let n=u(e/(this.L/this.n),0,this.n-1e-4),r=n|0,i=n-r;return t.z=c(this.cz[r],this.cz[r+1],i),t.y=c(this.cy[r],this.cy[r+1],i),t.a=Math.atan2(c(this.cs[r],this.cs[r+1],i),c(this.cc[r],this.cc[r+1],i)),t}},M=(e,t=2.2,n=.32)=>{if(e<=0)return 0;let r=6.2832*t,i=r*Math.sqrt(1-n*n);return 1-Math.exp(-n*r*e)*(Math.cos(i*e)+n/Math.sqrt(1-n*n)*Math.sin(i*e))},N=class extends t{constructor(...t){super(...t),e(this,`dur`,19),e(this,`tod`,[[0,2],[14,2.3],[19,2.45]]),e(this,`shadow`,{c:[0,.1,0],r:.8}),e(this,`cam`,[{t:0,p:[0,.42,.42],l:[0,.03,.02],fov:36},{t:19,p:[0,.42,.42],l:[0,.03,.02],fov:36}])}async load(){let{assets:e,content:t}=this.ctx,n=await e.tex(`tex/letter/paper.webp`,{repeat:1}),i=await e.glb(`models/letter/envelope.glb`),s=String(t.name),c=await T(1024,711,(e,t,n,r)=>{let i=250,a=E(s,i);a>t*.62&&(i*=t*.62/a);let o=(t-E(s,i))/2;r(s,o,n*.56,i,.012)}),u=this.env=new x;this.add(u);let g=(e,t,n=u)=>{let r=new j(function(e){e.updateWorldMatrix(!0,!1);let t=e.geometry.clone(),n=e.matrixWorld,r=new k().getNormalMatrix(n),i=new l,a=(e,n)=>{let r=t.attributes[e];if(!r)return;let i=new Float32Array(r.count*n);for(let e=0;e<r.count;e++)for(let t=0;t<n;t++)i[e*n+t]=r.getComponent(e,t);return i},o=a(`position`,3),s=a(`normal`,3);for(let e=0;e<o.length;e+=3)i.fromArray(o,e).applyMatrix4(n).toArray(o,e),i.fromArray(s,e).applyMatrix3(r).normalize().toArray(s,e);t.setAttribute(`position`,new _(o,3)),t.setAttribute(`normal`,new _(s,3));for(let e of[`uv`,`uv1`,`color`])if(t.attributes[e]){let n=e===`color`?3:2;t.setAttribute(e,new _(a(e,n),n))}return t.computeBoundingSphere(),t}(i.node(e)),t);return r.castShadow=r.receiveShadow=!0,n.add(r),r};this.pm=y({tile:n,ao:!0,ink:{map:c,uv1:!0},k:.9}),this.body=g(`body`,this.pm),this.fm=y({tile:n,ao:!0,k:1.2}),this.flap=g(`flap`,this.fm),this.flapS=new d(this.flap.geometry,.172,56);let b=this.wax=function(e,t){let n=new o({color:`#7d0f18`,roughness:.33,metalness:0,normalMap:e}),r=n.userData.u={tTile:{value:t},uSss:{value:new p(1,.1,.045)},uGold:{value:new p(`#e2a857`)},uCrack:{value:0}};return n.onBeforeCompile=e=>{Object.assign(e.uniforms,r),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 color; varying vec3 vW; varying vec2 vS; varying float vHt;`).replace(`#include <uv_vertex>`,`#include <uv_vertex>
vS=(uv-.5)*${f.toFixed(3)}; vNormalMapUv=vS/${O.toFixed(4)}+.5; vW=color; vHt=position.y;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D tTile; uniform vec3 uSss,uGold; varying vec3 vW; varying vec2 vS; varying float vHt; float sRel=0., sBrk=0., sGold=0.; vec3 sTl;`).replace(`#include <map_fragment>`,`vec4 rl=texture2D(normalMap,vNormalMapUv); float inS=smoothstep(.0222,.0216,length(vS)); sBrk=smoothstep(.4,.6,vW.b); inS*=1.-sBrk; sRel=rl.b*inS; sTl=texture2D(tTile,vS*30.).rgb;
        diffuseColor.rgb*=mix(1.,.62,inS*(1.-smoothstep(.05,.45,rl.b))); diffuseColor.rgb*=.92+(sTl.b-.64)*.7; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.085,.075)*(.8+(sTl.b-.64)*2.),sBrk);
        sGold=smoothstep(.46,.72,rl.b+(sTl.b-.64)*.8)*inS*.92; diffuseColor.rgb=mix(diffuseColor.rgb,uGold,sGold);`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=mix(roughness+(sTl.b-.64)*.35,.36,sGold); roughnessFactor=mix(roughnessFactor,.78,sBrk);`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor=sGold;`).replace(`#include <normal_fragment_maps>`,`{ vec3 q; q.xy=(rl.xy*2.-1.)*inS+(sTl.xy*2.-1.)*mix(.10,.9,sBrk); q.z=sqrt(max(.03,1.-dot(q.xy,q.xy))); normal=normalize(tbn*q); }`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
        { // мягкость воска: свет заходит за терминатор и просвечивает тонкие края
          float thin=(1.-smoothstep(.0012,.0066,vHt))*(1.-sBrk*.5); vec3 s=vec3(0.); vec3 V=normalize(vViewPosition);
          #if NUM_DIR_LIGHTS > 0
            for(int i=0;i<NUM_DIR_LIGHTS;i++){ vec3 L=directionalLights[i].direction; float w=dot(normal,L); s+=directionalLights[i].color*(max(0.,(w+.55)/1.55)*.10+thin*pow(max(dot(V,-L),0.)*.5+.5,3.)*.55); }
          #endif
          #if NUM_POINT_LIGHTS > 0
            for(int i=0;i<NUM_POINT_LIGHTS;i++){ vec3 lv=pointLights[i].position+vViewPosition; float d=max(length(lv),.03); s+=pointLights[i].color/(d*d)*(max(0.,(dot(normal,lv/d)+.55)/1.55)*.09+thin*.05); }
          #endif
          reflectedLight.directDiffuse+=s*uSss*(1.-sGold)*.3183*3.; reflectedLight.directDiffuse*=mix(.5,1.,vW.r); reflectedLight.indirectDiffuse*=vW.r; reflectedLight.indirectSpecular*=mix(1.,vW.r,.7); }`)},n.customProgramCacheKey=()=>`wax`,n}(function(e){let t=document.createElement(`canvas`);t.width=t.height=D;let n=t.getContext(`2d`,{willReadFrequently:!0}),i=D/2,o=.0222/O*D;n.fillStyle=n.strokeStyle=`#fff`,n.translate(i,i);let s=m(3);n.lineWidth=5,n.beginPath(),n.arc(0,0,o*.9,0,7),n.stroke();for(let e=0;e<64;e++){let t=e/64*Math.PI*2;n.beginPath(),n.arc(Math.cos(t)*o*.82,Math.sin(t)*o*.82,2.6,0,7),n.fill()}for(let e of[-1,1]){n.lineWidth=3.4,n.lineCap=`round`,n.beginPath();for(let t=0;t<=30;t++){let r=Math.PI/2+e*(.1+t/30*2.34),i=o*.655;n.lineTo(Math.cos(r)*i,Math.sin(r)*i)}n.stroke();for(let t=0;t<11;t++)for(let r of[-1,1]){let i=(t+.5+(r>0?.3:0))/11.6,a=Math.PI/2+e*(.16+i*2.3),s=o*.655,c=o*(.175-i*.055),h=a+e*Math.PI/2-e*r*.62;if(n.save(),n.translate(Math.cos(a)*s,Math.sin(a)*s),n.rotate(h),n.beginPath(),n.moveTo(0,0),n.bezierCurveTo(c*.3,-c*.34,c*.8,-c*.26,c,0),n.bezierCurveTo(c*.8,c*.26,c*.3,c*.34,0,0),n.fill(),n.restore(),t%3==1&&r>0){let t=a+e*.09,r=o*.735;n.beginPath(),n.arc(Math.cos(t)*r,Math.sin(t)*r,4.4,0,7),n.fill()}}}n.textAlign=`center`,n.textBaseline=`alphabetic`;let c=o*.8;n.font=`${c}px "Yeseva One"`;let u=n.measureText(e),j=u.actualBoundingBoxLeft+u.actualBoundingBoxRight,k=u.actualBoundingBoxAscent+u.actualBoundingBoxDescent;n.font=`${c*Math.min(o*.74/j,o*.66/k)}px "Yeseva One"`,u=n.measureText(e),n.fillText(e,(u.actualBoundingBoxLeft-u.actualBoundingBoxRight)/2,(u.actualBoundingBoxAscent-u.actualBoundingBoxDescent)/2);let p=n.getImageData(0,0,D,D).data,l=new Float32Array(D*D);for(let e=0;e<l.length;e++)l[e]=p[e*4+3]/255;let g=A(l.slice(),1),_=A(l.slice(),4),x=A(l.slice(),9),y=new Float32Array(D*D),b=new Float32Array(D*D);for(let e=0;e<b.length;e++)b[e]=s()-.5;b=A(b,5);for(let e=0;e<y.length;e++)y[e]=g[e]*.3+Math.min(1,_[e]*1.5)*.5+x[e]*.55+b[e]*.5;let v=new Uint8Array(D*D*4);for(let e=0;e<D;e++)for(let t=0;t<D;t++){let n=e*D+t,r=(y[e*D+Math.min(511,t+1)]-y[e*D+Math.max(0,t-1)])*5.2,a=(y[Math.min(511,e+1)*D+t]-y[Math.max(0,e-1)*D+t])*5.2,s=1/Math.hypot(r,a,1);v[n*4]=(-r*s*.5+.5)*255,v[n*4+1]=(a*s*.5+.5)*255,v[n*4+2]=Math.min(1,y[n]/1.25)*255;let c=Math.hypot(t-i,e-i)/o;v[n*4+3]=c<.98?255:0}let S=new h(v,D,D);return S.flipY=!0,S.generateMipmaps=!0,S.minFilter=a,S.magFilter=r,S.anisotropy=8,S.needsUpdate=!0,S}([...s][0].toUpperCase()),n);this.seal=[`top`,`chip`,`low`,`mid`,`left`].map(e=>{let t=g(`seal_`+e,b);return t.position.set(0,.0136,.022),t}),window.L=this}flapPose(e){let t=Math.PI*.0052,n=e=>{let t=1-(e/.125)**2;return .0066*Math.sqrt(Math.max(0,t))};this.flapS.bend(r=>{let i=2.05*M(e-r*.55,1.5,.3),a=u(r/t),o=Math.PI*(1-a),s=-.125+Math.max(0,r-t);return o+Math.atan((n(s+.004)-n(s-.004))/.008)*g(0,.02,r-t)*u(1-i*2)+i*g(0,1,a)},-.125,2e-4)}update(e,t,n){this.flapPose(e-8),this.env.position.set(0,.02,0),this.lamp(0,-.3,.5,.35,.25,`#ffb870`)}};export{N as default};