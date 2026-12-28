// GRAFIK. Dimuatkan sebelum dunia.js. Semua bahan Lambert dalam game menerima kesan ini secara automatik.
// Dalam bahan: bunyi prosedur, timbul (bump), peta kekasaran, AO, serakan bawah permukaan, rim Fresnel. Dalam kabus: jarak + cahaya matahari.
// Selepas lukisan (mutu Tinggi sahaja): AO skrin, cahaya berpendar (bloom), pemetaan nada ACES. Mutu lain menggunakan ACES terus dalam bahan.
const GRF = { T: THREE, bahan: new Set(), dedah: 1.12, u: { gBatu: { value: null }, gRumput: { value: null } } };
{
  const T = THREE, muatT = u => { const t = new T.Texture(), i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; }; i.src = u; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  GRF.u.gBatu.value = muatT(ASET.batu); GRF.u.gRumput.value = muatT(ASET.rumput);
  // ---------- kabus jarak: lembut, dan lebih keemasan ke arah matahari ----------
  const K = T.ShaderChunk;
  K.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif'; K.fog_vertex = '#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
  K.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFogV;uniform float fogNear;uniform float fogFar;\n#endif';
  K.fog_fragment = `#ifdef USE_FOG
  { float gd=length(vFogV);vec3 gw=normalize((vec4(vFogV,0.)*viewMatrix).xyz);float gs=pow(max(dot(gw,vec3(-.711,.149,-.688)),0.),5.);
  vec3 gc=mix(fogColor,vec3(1.1,.52,.18),gs*.5);float gf=max(smoothstep(fogNear,fogFar,gd),1.-exp(-max(gd-12.,0.)*.0011));gl_FragColor.rgb=mix(gl_FragColor.rgb,gc,gf); }
  #endif`;
  { const a = 'vec3 ACESFilmicToneMapping( vec3 color ) {'; if (!K.tonemapping_pars_fragment.includes(a)) throw Error('grafik: ACES'); K.tonemapping_pars_fragment = K.tonemapping_pars_fragment.replace(a, a + '\n color = max( mix( vec3( dot( color, vec3( .2126, .7152, .0722 ) ) ), color, 1.12 ), 0. );'); } // ACES memudarkan warna; tepu dipulihkan dahulu
  // ---------- kesan dalam bahan ----------
  const VP = 'varying vec3 vGW;varying vec3 vGN;\n', FP = `varying vec3 vGW;varying vec3 vGN;uniform sampler2D gBatu;uniform sampler2D gRumput;
  float gH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1.,0.)),f.x),mix(gH(i+vec2(0.,1.)),gH(i+1.),f.x),f.y);}
  float gF(vec2 p){return gN(p)*.55+gN(p*2.3+7.)*.3+gN(p*5.1+3.)*.15;}
  float gAO=1.,gK=.9,gHj=0.;\n`;
  const PERMUKAAN = `
  { vec3 a=abs(vGN);vec2 q=a.y>.6?vGW.xz:a.x>a.z?vGW.zy:vGW.xy;float jr=length(vViewPosition),pd=1.-smoothstep(22.,65.,jr);
  gHj=smoothstep(.03,.1,diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*step(.6,a.y)*step(vGW.y,2.);
  float n=gF(q*mix(.35,.22,gHj)+a.xz*5.);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.88,.86,.86),vec3(1.09,1.08,1.05),n),mix(.7,1.4,gHj));
  if(pd>.01){ vec2 u=q*mix(.25,.5,gHj),dx=dFdx(u),dy=dFdy(u);vec3 d,dX,dY;
    if(gHj>.5){d=texture2D(gRumput,u).rgb;dX=texture2D(gRumput,u+dx).rgb;dY=texture2D(gRumput,u+dy).rgb;}else{d=texture2D(gBatu,u).rgb;dX=texture2D(gBatu,u+dx).rgb;dY=texture2D(gBatu,u+dy).rgb;}
    gAO=mix(1.,d.b,pd*mix(.4,.55,gHj));gK=mix(.85,d.g,pd);diffuseColor.rgb*=mix(1.,.88+.24*d.r,pd*mix(.4,.85,gHj));
    float amp=pd*mix(.015,.034,gHj);vec2 dh=vec2(dX.r-d.r,dY.r-d.r)*amp;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);
    normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)); } }`;
  const CAHAYA = `
  #if NUM_DIR_LIGHTS > 0
  { vec3 gl=directionalLights[0].direction,gc=directionalLights[0].color*RECIPROCAL_PI;float nv=dot(normal,geometryViewDir),nl=dot(normal,gl),muka=step(.0,nv);
    float penuh=dot(diffuseColor.rgb*gc*max(nl,.0001),vec3(1.)),by=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/max(penuh,.0001),0.,1.);reflectedLight.indirectDiffuse*=gAO;
    float rim=pow(1.-clamp(nv,0.,1.),3.)*muka;
    #ifdef GWATAK
      float kl=smoothstep(.2,.55,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.05))*smoothstep(.25,.5,diffuseColor.r);
      reflectedLight.directDiffuse+=gc*diffuseColor.rgb*vec3(1.,.36,.22)*(clamp((nl+.5)/1.5,0.,1.)-max(nl,0.))*.75*kl*muka;
      reflectedLight.indirectDiffuse+=gc*mix(diffuseColor.rgb,vec3(1.,.8,.6),.35)*rim*.55*(.45+.55*clamp(vGN.y+.4,0.,1.));
    #else
      vec3 h=normalize(gl+geometryViewDir);float lc=1.-gK;reflectedLight.directDiffuse+=gc*pow(max(dot(normal,h),0.),mix(10.,90.,lc))*lc*.55*by*step(0.,nl);
      reflectedLight.indirectDiffuse+=gc*diffuseColor.rgb*rim*.16*(1.-gHj);
      float dn=smoothstep(.0,.05,diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*(1.-gHj);reflectedLight.directDiffuse+=gc*diffuseColor.rgb*vec3(1.5,1.5,.35)*(pow(max(dot(geometryViewDir,-gl),0.),3.)*.9+max(-nl,0.)*.18)*dn;
    #endif
  }
  #endif`;
  const jenis = m => m.userData.watak ? 'w' : !m.map && !m.transparent && MUTU.t >= 2 ? 'd' : 'r', P = T.MeshLambertMaterial.prototype;
  P.customProgramCacheKey = function () { return 'grf-' + jenis(this); };
  P.onBeforeCompile = function (s) {
    GRF.bahan.add(this); const j = jenis(this); if (j === 'r') return; Object.assign(s.uniforms, GRF.u); const tukar = (a, b) => { if (!a.includes(b[0])) throw Error('grafik: ' + b[0]); return a.replace(b[0], b[1]); };
    s.vertexShader = VP + tukar(s.vertexShader, ['#include <project_vertex>', `#include <project_vertex>
      { vec4 gw=vec4(transformed,1.);vec3 gn=objectNormal;
      #ifdef USE_INSTANCING
      gw=instanceMatrix*gw;gn=mat3(instanceMatrix)*gn;
      #endif
      gw=modelMatrix*gw;vGW=vec3(gw.x-1000.*floor((cameraPosition.x+500.)/1000.),gw.yz);vGN=normalize(mat3(modelMatrix)*gn); }`]);
    let f = (j === 'w' ? '#define GWATAK\n' : '') + FP + s.fragmentShader; if (j === 'd') f = tukar(f, ['#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + PERMUKAAN]); s.fragmentShader = tukar(f, ['#include <lights_fragment_end>', '#include <lights_fragment_end>' + CAHAYA]);
  };
  // ---------- model Blender ----------
  const buka64 = (s, J) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return new J(u.buffer); };
  GRF.model = n => { const a = ASET[n], p = buka64(a.p, Int16Array), q = buka64(a.n, Int8Array), o = buka64(a.a, Uint8Array), g = new T.BufferGeometry(), k = p.length / 3; g.setAttribute('position', new T.BufferAttribute(Float32Array.from(p, v => v / 32767 * a.k), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(q, v => v / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(k * 2), 2)); g.setAttribute('ao', new T.BufferAttribute(Float32Array.from(o, v => { const m = { daun: .8, tiang: .6 }[n] ?? .42; return m + (1 - m) * v / 255 * (n === 'daun' ? 1.6 : 1); }), 1)); g.setIndex(new T.BufferAttribute(buka64(a.i, Uint16Array), 1)); return g; };
}
// ---------- pantulan satah pada air dan lukisan akhir ----------
function siapGrafik(R, S, air) {
  const T = THREE, V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', kamP = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sk = new T.Scene(), segi = new T.Mesh(new T.PlaneGeometry(2, 2)); segi.frustumCulled = false; sk.add(segi);
  const B = (f, u) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
  const sasaran = (o = {}) => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, depthBuffer: false, ...o }), utama = sasaran({ depthBuffer: true, samples: 4 }); utama.depthTexture = new T.DepthTexture(2, 2, T.UnsignedIntType);
  const ao1 = sasaran({ type: T.UnsignedByteType }), ao2 = sasaran({ type: T.UnsignedByteType }), b1 = sasaran(), b2 = sasaran(), c1 = sasaran(), c2 = sasaran(), pant = sasaran({ depthBuffer: true, samples: 2 });
  const mAO = B(`uniform highp sampler2D d;uniform mat4 pi;uniform vec2 px;uniform float sk;
    vec3 ps(vec2 q){vec4 a=pi*vec4(vec3(q,texture2D(d,q).r)*2.-1.,1.);return a.xyz/a.w;}
    void main(){float z=texture2D(d,u).r;if(z>.99999){gl_FragColor=vec4(1.);return;}vec3 p=ps(u);if(-p.z>70.){gl_FragColor=vec4(1.);return;}
      vec3 l=ps(u-vec2(px.x,0.)),r=ps(u+vec2(px.x,0.)),b=ps(u-vec2(0.,px.y)),t=ps(u+vec2(0.,px.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p,n=normalize(cross(dx,dy));
      float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,j=0.,rd=min(sk/-p.z,.12);
      for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,g=a+float(i)*2.39996;vec3 v=ps(u+vec2(cos(g),sin(g)*px.y/px.x)*rd*sqrt(f))-p;float e=length(v);j+=max(dot(v/max(e,.0001),n)-.12,0.)*smoothstep(1.1,.25,e);}
      gl_FragColor=vec4(vec3(clamp(1.-j*.26,0.,1.)),1.);}`, { d: utama.depthTexture, pi: new T.Matrix4(), px: new T.Vector2(), sk: 1 });
  const mKabur = B('uniform sampler2D m;uniform vec2 h;void main(){gl_FragColor=texture2D(m,u)*.227+(texture2D(m,u+h*1.385)+texture2D(m,u-h*1.385))*.316+(texture2D(m,u+h*3.231)+texture2D(m,u-h*3.231))*.0703;}', { m: null, h: new T.Vector2() });
  const mTerang = B('uniform sampler2D m;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 q=min(texture2D(m,u+px*(vec2(mod(float(i),2.),floor(float(i)*.5))*2.-1.)).rgb,vec3(12.));float l=max(q.r,max(q.g,q.b));c+=q*max(l-1.7,0.)/max(l,.001);}gl_FragColor=vec4(c*.25,1.);}', { m: utama.texture, px: new T.Vector2() });
  const mAkhir = B(`uniform sampler2D m,a,b,c;void main(){vec3 k=texture2D(m,u).rgb*texture2D(a,u).r+texture2D(b,u).rgb*.42+texture2D(c,u).rgb*.55;
    gl_FragColor=vec4(k,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}`, { m: utama.texture, a: ao2.texture, b: b2.texture, c: c2.texture }); mAkhir.toneMapped = true;
  const boleh = R.capabilities.isWebGL2 && (R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float')); // peranti lama: guna lukisan biasa
  const lukisP = (m, t) => { segi.material = m; R.setRenderTarget(t); R.render(sk, kamP); }, kabur = (a, b, dari = a) => { mKabur.uniforms.m.value = dari.texture; mKabur.uniforms.h.value.set(1 / dari.width, 0); lukisP(mKabur, b); };
  const lebar = (dari, ke, x) => { mKabur.uniforms.m.value = dari.texture; mKabur.uniforms.h.value.set(x ? 1 / ke.width : 0, x ? 0 : 1 / ke.height); lukisP(mKabur, ke); };
  const sz = new T.Vector2(), kc = new T.PerspectiveCamera(), q = new T.Vector4(), pl = new T.Plane(), nn = new T.Vector3(), tt = new T.Vector3();
  function ukur() { R.getDrawingBufferSize(sz); const [w, h] = [sz.x, sz.y]; if (utama.width === w && utama.height === h) return; const s = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); s(utama, 1); s(ao1, 2); s(ao2, 2); s(b1, 4); s(b2, 4); s(c1, 14); s(c2, 14); s(pant, 2); }
  function pantul(cam) { // kamera dicerminkan pada aras air y = 0, dengan satah dekat condong supaya benda di bawah air tidak dilukis
    kc.fov = cam.fov; kc.aspect = cam.aspect; kc.near = cam.near; kc.far = cam.far; cam.updateMatrixWorld(); kc.position.set(cam.position.x, -cam.position.y, cam.position.z); cam.getWorldDirection(nn); nn.y = -nn.y; tt.set(0, 1, 0).applyQuaternion(cam.quaternion); tt.y = -tt.y; kc.up.copy(tt).negate(); kc.lookAt(nn.add(kc.position)); kc.updateMatrixWorld(); kc.updateProjectionMatrix();
    air.material.uniforms.mP.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(kc.projectionMatrix).multiply(kc.matrixWorldInverse);
    pl.set(nn.set(0, 1, 0), .02).applyMatrix4(kc.matrixWorldInverse); q.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = kc.projectionMatrix.elements, x = (Math.sign(q.x) + e[8]) / e[0], y = (Math.sign(q.y) + e[9]) / e[5], w = (1 + e[10]) / e[14]; q.multiplyScalar(2 / (q.x * x + q.y * y - q.z + q.w * w)); e[2] = q.x; e[6] = q.y; e[10] = q.z + 1; e[14] = q.w; kc.projectionMatrixInverse.copy(kc.projectionMatrix).invert();
    air.visible = false; R.setRenderTarget(pant); R.clear(); R.render(S, kc); air.visible = true;
  }
  GRF.lukis = cam => {
    const u = air.material.uniforms, penuh = MUTU.t >= 3 && boleh; u.adaP.value = penuh ? 1 : 0; if (!penuh) { R.setRenderTarget(null); return R.render(S, cam); }
    ukur(); u.tP.value = null; if (air.visible) { pantul(cam); u.tP.value = pant.texture; } R.setRenderTarget(utama); R.clear(); R.render(S, cam);
    mAO.uniforms.pi.value.copy(cam.projectionMatrixInverse); mAO.uniforms.px.value.set(1 / utama.width, 1 / utama.height); mAO.uniforms.sk.value = .55 * cam.projectionMatrix.elements[0]; lukisP(mAO, ao1); lebar(ao1, ao2, 1); lebar(ao2, ao1, 0); mAkhir.uniforms.a.value = ao1.texture;
    mTerang.uniforms.px.value.set(1 / utama.width, 1 / utama.height); lukisP(mTerang, b1); lebar(b1, b2, 1); lebar(b2, b1, 0); lebar(b1, b2, 1); lebar(b2, c1, 0); lebar(c1, c2, 1); lebar(c2, c1, 0); lebar(c1, c2, 1); mAkhir.uniforms.b.value = b1.texture; lukisP(mAkhir, null); u.adaP.value = 0;
  };
  GRF.lepas = () => { if (MUTU.t < 3) [utama, ao1, ao2, b1, b2, c1, c2, pant].forEach(t => t.setSize(2, 2)); };
}
