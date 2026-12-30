// GRAFIK. Dimuatkan sebelum dunia.js. Semua bahan Lambert dalam game menerima kesan ini secara automatik.
// Semua mutu : ACES + gred warna, kabus jarak dan kabus rendah, langit atmosfera, serakan bawah permukaan, rim, bayang sentuh lembut, pokok fraktal, topeng alfa, zarah.
// Sederhana + : tekstur PBR, normal map, bayang matahari, rumput, air dengan flow map dan anjakan ombak, sinar tingkap.
// Tinggi +    : pantulan air sebenar, AO skrin, bloom, pancaran matahari.
// Ultra +     : bayang separa (PCSS), bayang sentuh skrin, pantulan ruang skrin (SSR), cahaya isi padu, parallax.
const GRF = { anis: matchMedia('(pointer:coarse)').matches ? 1 : 4, T: THREE, bahan: new Set(), dedah: 1.12, w2: true, u: {}, MATA: new THREE.Vector3(-.62, .13, -.6).normalize() };
{
  const T = THREE, K = T.ShaderChunk, ganti = (s, a, b) => { if (!s.includes(a)) throw Error('grafik: ' + a.slice(0, 60)); return s.replace(a, () => b); };
  const muatT = (u, warna) => { const t = new T.Texture(), i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; }; i.src = u; t.wrapS = t.wrapT = warna ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.anisotropy = warna ? 1 : GRF.anis; if (warna) t.colorSpace = T.SRGBColorSpace; return t; };
  for (const [n, a, b] of [['Batu', 'batu', 'batuN'], ['Rumput', 'rumput', 'rumputN'], ['Kayu', 'kayu', 'kayuN']]) { GRF.u['g' + n] = { value: muatT(ASET[a]) }; GRF.u['g' + n + 'N'] = { value: muatT(ASET[b]) }; }
  GRF.u.gT = { value: 0 }; GRF.ombak = muatT(ASET.ombak); GRF.alir = muatT(ASET.alir); GRF.tDaun = muatT(ASET.tDaun, 1); GRF.tRumput = muatT(ASET.tRumput, 1); // kelopak jakaranda: tekstur daun yang sama, diwarnakan ungu
  GRF.tKelopak = (() => { const t = new T.Texture(), i = new Image(); t.colorSpace = T.SRGBColorSpace; i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d'); k.drawImage(i, 0, 0); const d = k.getImageData(0, 0, 256, 256), a = d.data; for (let q = 0; q < a.length; q += 4) { const l = a[q + 1]; a[q] = Math.min(255, l * 1.12); a[q + 1] = l * .72; a[q + 2] = Math.min(255, l * 1.5); } k.putImageData(d, 0, 0); t.image = c; t.needsUpdate = true; }; i.src = ASET.tDaun; return t; })();
  // ---------- kabus: jarak + lapisan kabus rendah berhampiran tanah, lebih keemasan ke arah matahari ----------
  K.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif'; K.fog_vertex = '#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
  K.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFogV;uniform float fogNear;uniform float fogFar;\n#endif';
  K.fog_fragment = `#ifdef USE_FOG
  { float gd=length(vFogV);vec3 gr=(vec4(vFogV,0.)*viewMatrix).xyz,gw=gr/max(gd,.001);float gs=pow(max(dot(gw,vec3(-.711,.149,-.688)),0.),5.);
  vec3 gc=mix(fogColor,vec3(1.1,.52,.18),gs*.5);float gf=max(smoothstep(fogNear,fogFar,gd),1.-exp(-max(gd-12.,0.)*.0011));
  float ya=cameraPosition.y,yb=ya+gr.y,yr=clamp(mix(ya,yb,.75),0.,60.),gm=exp(-yr*.2)*(1.-exp(-max(gd-24.,0.)*.010))*.30*step(cameraPosition.z,300.);
  gl_FragColor.rgb=mix(mix(gl_FragColor.rgb,mix(vec3(.80,.56,.50),gc,.55),gm),gc,gf); }
  #endif`;
  { const a = 'vec3 ACESFilmicToneMapping( vec3 color ) {'; let s = ganti(K.tonemapping_pars_fragment, a, a + '\n color = max( mix( vec3( dot( color, vec3( .2126, .7152, .0722 ) ) ), color, 1.12 ), 0. );'); const i = s.indexOf(a), r = 'return saturate( color );', j = s.indexOf(r, i); if (j < 0) throw Error('grafik: ACES'); // gred warna: kontras lembut, bayang sejuk, sorotan hangat
    K.tonemapping_pars_fragment = s.slice(0, j) + 'color=saturate(color);color=mix(color,color*color*(3.-2.*color),.10);color*=mix(vec3(.95,1.,1.06),vec3(1.025,1.,.965),smoothstep(.02,.5,dot(color,vec3(.3,.6,.1))));return saturate(color);' + s.slice(j + r.length); }
  // ---------- bayang lembut separa (PCSS): tajam di pangkal, kabur apabila jauh daripada objek ----------
  K.shadowmap_pars_fragment = ganti(K.shadowmap_pars_fragment, '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', `#elif defined( SHADOWMAP_TYPE_PCF_SOFT ) && defined( GLEMBUT )
      { vec2 tx=vec2(1.)/shadowMapSize;vec3 ax=dFdx(shadowCoord.xyz),ay=dFdy(shadowCoord.xyz);float dt=ax.x*ay.y-ax.y*ay.x;vec2 gz=abs(dt)<1e-12?vec2(0.):clamp(vec2(ay.y*ax.z-ax.y*ay.z,ax.x*ay.z-ay.x*ax.z)/dt,-1.6,1.6);
        float ro=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,jm=0.,bl=0.;
        for(int i=0;i<8;i++){float f=sqrt((float(i)+.5)/8.),g=ro+float(i)*2.39996;vec2 o=vec2(cos(g),sin(g))*f*9.*tx;float z=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+o));if(z<shadowCoord.z+dot(gz,o)-.0006){bl+=z;jm+=1.;}}
        if(jm<.5)shadow=1.;else{float pr=clamp((shadowCoord.z-bl/jm)*210.,.9,9.);shadow=0.;for(int i=0;i<12;i++){float f=sqrt((float(i)+.5)/12.),g=ro+float(i)*2.39996;vec2 o=vec2(cos(g),sin(g))*f*pr*tx;shadow+=step(shadowCoord.z+dot(gz,o)-.0004,unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+o)));}shadow/=12.;} }
    #elif defined( SHADOWMAP_TYPE_PCF_SOFT )`);
  // ---------- kesan dalam bahan ----------
  const VP = 'varying vec3 vGW;varying vec3 vGN;uniform float gT;\n', FP = `varying vec3 vGW;varying vec3 vGN;uniform sampler2D gBatu;uniform sampler2D gRumput;uniform sampler2D gKayu;uniform sampler2D gBatuN;uniform sampler2D gRumputN;uniform sampler2D gKayuN;
  float gH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1.,0.)),f.x),mix(gH(i+vec2(0.,1.)),gH(i+1.),f.x),f.y);}
  float gF(vec2 p){return gN(p)*.55+gN(p*2.3+7.)*.3+gN(p*5.1+3.)*.15;}
  float gAO=1.,gK=.9,gHj=0.,gPantul=0.;\n`;
  // bahan dipilih ikut warna asas: hijau pada tanah = rumput, perang = kayu, selainnya = batu/plaster. Setiap satu ada tinggi, kekasaran, AO, normal dan warna asas.
  const PERMUKAAN = `
  { vec3 a=abs(vGN),c0=diffuseColor.rgb;int pk=a.y>.6?0:a.x>a.z?1:2;vec2 q=pk==0?vGW.xz:pk==1?vGW.zy:vGW.xy;float jr=length(vViewPosition),pd=1.-smoothstep(24.,70.,jr);
  gHj=smoothstep(.03,.1,c0.g-max(c0.r,c0.b))*step(.6,a.y)*step(vGW.y,2.);float ky=step(2.8,c0.r/max(c0.b,.002))*step(.36,c0.g/max(c0.r,.002))*step(c0.g/max(c0.r,.002),.62)*step(c0.r,.52);
  float hi=max(c0.r,max(c0.g,c0.b)),ks=gHj>.5||ky>.5?1.:smoothstep(.86,.6,(hi-min(c0.r,min(c0.g,c0.b)))/max(hi,.01));
  #ifdef GTINGGI
  float n=gF(q*mix(.35,.22,gHj)+a.xz*5.);
  #else
  float n=texture2D(gBatuN,q*.021+a.xz*.3).b;
  #endif
  diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.88,.86,.86),vec3(1.09,1.08,1.05),n),mix(.7,1.4,gHj));
  if(pd>.01){ vec2 u=q*(gHj>.5?.5:ky>.5?.6:.25),dx=dFdx(u),dy=dFdy(u);
    #ifdef GULTRA
    { vec3 vw=(vec4(normalize(vViewPosition),0.)*viewMatrix).xyz;vec2 vt=pk==0?vw.xz/max(abs(vw.y),.35):pk==1?vw.zy/max(abs(vw.x),.35):vw.xy/max(abs(vw.z),.35);
      for(int i=0;i<2;i++){float h=gHj>.5?textureGrad(gRumput,u,dx,dy).r:ky>.5?textureGrad(gKayu,u,dx,dy).r:textureGrad(gBatu,u,dx,dy).r;u+=vt*(h-.5)*pd*(gHj>.5?.022:.007);} }
    #endif
    vec3 d,m;if(gHj>.5){d=textureGrad(gRumput,u,dx,dy).rgb;m=textureGrad(gRumputN,u,dx,dy).rgb;}else if(ky>.5){d=textureGrad(gKayu,u,dx,dy).rgb;m=textureGrad(gKayuN,u,dx,dy).rgb;}else{d=textureGrad(gBatu,u,dx,dy).rgb;m=textureGrad(gBatuN,u,dx,dy).rgb;}
    gAO=mix(1.,d.b,ks*pd*mix(.4,.55,gHj));gK=mix(.85,ky>.5?d.g*.75:d.g,pd);diffuseColor.rgb*=mix(1.,(ky>.5?.70:.84)+(ky>.5?.62:.32)*m.b,ks*pd*mix(a.y>.6?.6:.42,.9,gHj));
    vec2 t=(m.rg*2.-1.)*pd*(gHj>.5?.75:ky>.5?.32:a.y>.6?.24:.15)*ks;normal=normalize(normal+mat3(viewMatrix)*(pk==0?vec3(t.x,0.,t.y):pk==1?vec3(0.,t.y,t.x):vec3(t.x,t.y,0.)));
    #ifdef GULTRA
    gPantul=smoothstep(.9,.99,a.y)*(1.-gHj)*(ky>.5?.62:.40)*clamp(1.35-gK,0.,1.)*pd;
    #endif
  } }`;
  const CAHAYA = `
  #if NUM_DIR_LIGHTS > 0
  { vec3 gl=directionalLights[0].direction,gc=directionalLights[0].color*RECIPROCAL_PI;float nv=dot(normal,geometryViewDir),nl=dot(normal,gl),muka=step(.0,nv);
    float penuh=dot(diffuseColor.rgb*gc*max(nl,.0001),vec3(1.)),by=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/max(penuh,.0001),0.,1.);reflectedLight.indirectDiffuse*=gAO;
    float rim=pow(1.-clamp(nv,0.,1.),3.)*muka;
    #ifdef GWATAK
      float kl=smoothstep(.2,.55,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.05))*smoothstep(.25,.5,diffuseColor.r);
      reflectedLight.directDiffuse+=gc*diffuseColor.rgb*vec3(1.,.36,.22)*(clamp((nl+.5)/1.5,0.,1.)-max(nl,0.))*.38*kl*muka;
      { float lm=dot(gc,vec3(.34,.42,.24));vec3 tuju=diffuseColor.rgb*lm*max(nl,0.)*by;reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,tuju,.55);float li=dot(reflectedLight.indirectDiffuse,vec3(.3333))/max(dot(diffuseColor.rgb,vec3(.3333)),.02);reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*li*vec3(1.,.985,1.05),.6)+diffuseColor.rgb*lm*.13; } // warna watak kekal seperti lukisan asal
      reflectedLight.indirectDiffuse+=gc*mix(diffuseColor.rgb,vec3(1.,.8,.6),.35)*rim*(.5+.5*pow(max(dot(geometryViewDir,-gl),0.),2.))*(.45+.55*clamp(vGN.y+.4,0.,1.));
    #elif defined( GDAUN )
      float tb=pow(max(dot(geometryViewDir,-gl),0.),3.);reflectedLight.directDiffuse+=gc*diffuseColor.rgb*vec3(1.25,1.2,.45)*(tb*1.1+clamp((nl+.6)/1.6,0.,1.)*.45)*mix(.35,1.,by);
    #else
      #ifdef GPBR
      vec3 h=normalize(gl+geometryViewDir);float al=max(gK*gK,.02),a2=al*al,nh=max(dot(normal,h),0.),dn=nh*nh*(a2-1.)+1.,kk=al*.5+.0001,nV=max(nv,.05),nL=max(nl,0.),vh=max(dot(geometryViewDir,h),0.);
      float fs=.04+.96*pow(1.-vh,5.),sp=a2/(3.14159*dn*dn)*fs/(4.*mix(nL,1.,kk)*mix(nV,1.,kk));reflectedLight.directSpecular+=gc*3.14159*min(sp,6.)*nL*by*(1.-gHj*.75);
      vec3 rf=(vec4(reflect(-geometryViewDir,normal),0.)*viewMatrix).xyz;float fe=(.04+max(1.-gK-.04,0.)*pow(1.-nV,5.))*gAO*(1.-gHj*.8);reflectedLight.indirectSpecular+=mix(vec3(.30,.20,.14),mix(vec3(1.,.55,.32),vec3(.30,.30,.62),smoothstep(0.,.6,rf.y)),smoothstep(-.25,.1,rf.y))*fe*muka;
      #endif
      reflectedLight.indirectDiffuse+=gc*diffuseColor.rgb*rim*.16*(1.-gHj);
      float dd=smoothstep(.0,.05,diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*(1.-gHj);reflectedLight.directDiffuse+=gc*diffuseColor.rgb*vec3(1.5,1.5,.35)*(pow(max(dot(geometryViewDir,-gl),0.),3.)*.9+max(-nl,0.)*.18)*dd;
    #endif
  }
  #endif`;
  const jenis = m => { const d = m.userData, t = MUTU.t, u = t >= 4 ? 'U' : t === 3 ? 'T' : ''; return (d.watak ? 'w' : d.daun ? t < 2 ? 'l0' : 'l' : d.tumbuh ? 'g' : !m.map && !m.transparent && t >= 2 && GRF.w2 ? 'd' : 'r') + u; }, P = T.MeshLambertMaterial.prototype;
  P.customProgramCacheKey = function () { return 'grf-' + jenis(this); };
  P.onBeforeCompile = function (s) {
    GRF.bahan.add(this); const J = jenis(this), j = J[0]; Object.assign(s.uniforms, GRF.u);
    if (j === 'g') s.vertexShader = ganti(s.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>
      { vec3 ak=instanceMatrix[3].xyz;float jh=distance(ak.xz,cameraPosition.xz);transformed*=1.-smoothstep(.72,1.,jh/gJauh);float an=sin(gT*1.7+ak.x*.55+ak.z*.4)+.5*sin(gT*3.9+ak.x*1.7);transformed.x+=an*.05*position.y*position.y*5.;transformed.z+=an*.03*position.y*position.y*5.; }`);
    if (j === 'g') { s.uniforms.gJauh = GRF.jauhR; s.vertexShader = 'uniform float gJauh;\n' + s.vertexShader; }
    s.vertexShader = VP + ganti(s.vertexShader, '#include <project_vertex>', `#include <project_vertex>
      { vec4 gw=vec4(transformed,1.);vec3 gn=objectNormal;
      #ifdef USE_INSTANCING
      gw=instanceMatrix*gw;gn=mat3(instanceMatrix)*gn;
      #endif
      gw=modelMatrix*gw;vGW=vec3(gw.x-1000.*floor((cameraPosition.x+500.)/1000.),gw.yz);vGN=normalize(mat3(modelMatrix)*gn); }`);
    let f = (j === 'w' ? '#define GWATAK\n' : j === 'l' || j === 'g' ? '#define GDAUN\n' : '') + (J[1] > '9' ? '#define GTINGGI\n' : '') + (J[1] === 'U' ? '#define GLEMBUT\n#define GULTRA\n' : '') + (j === 'd' ? '#define GPBR\n' : '') + FP + s.fragmentShader;
    if (j === 'l' || j === 'g') f = ganti(f, '#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
    if (j === 'd') { f = ganti(f, '#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + PERMUKAAN); if (J[1] === 'U') f = ganti(f, '#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=1.-gPantul;'); }
    f = ganti(f, '#include <lights_fragment_end>', '#include <lights_fragment_end>' + (J === 'l0' ? '\nreflectedLight.directDiffuse*=1.35;' : CAHAYA)); // daun pada mutu rendah: tanpa kiraan tembus cahaya
    s.fragmentShader = ganti(f, 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;');
  };
  // ---------- model Blender ----------
  const buka64 = (s, J) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return new J(u.buffer); };
  GRF.model = n => { const a = ASET[n], p = buka64(a.p, Int16Array), q = buka64(a.n, Int8Array), o = buka64(a.a, Uint8Array), g = new T.BufferGeometry(), k = p.length / 3; g.setAttribute('position', new T.BufferAttribute(Float32Array.from(p, v => v / 32767 * a.k), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(q, v => v / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(a.u ? Float32Array.from(buka64(a.u, Uint8Array), v => v / 255) : new Float32Array(k * 2), 2));
    if (a.u) { const w = new Float32Array(k * 3); o.forEach((v, i) => { v /= 255; w[i * 3] = v * 1.02; w[i * 3 + 1] = v; w[i * 3 + 2] = v * .85; }); g.setAttribute('color', new T.BufferAttribute(w, 3)); return g; }
    const m = { daun: .8, tiang: .6 }[n] ?? .5; g.setAttribute('ao', new T.BufferAttribute(Float32Array.from(o, v => m + (1 - m) * v / 255 * (n === 'daun' ? 1.6 : 1)), 1)); g.setIndex(new T.BufferAttribute(buka64(a.i, Uint16Array), 1)); return g; };
  // silara: kad daun disusun pada permukaan bola, normal bulat supaya kelihatan gebu
  const SIL = [0, 1, 2].map(k => { const p = [], n = [], u = [], w = [], N = 17, O = new T.Object3D(), v = new T.Vector3(), h = new T.Vector3(); for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + k * 2.1; h.set(Math.cos(a) * r, y, Math.sin(a) * r); O.position.copy(h).multiplyScalar(.6); O.up.set(0, 1, 0); O.lookAt(h.x * 3, h.y * 3 + .3, h.z * 3); O.rotateZ(i * 1.9 + k); O.updateMatrix(); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(x * .66, z * .66, 0).applyMatrix4(O.matrix); p.push(v.x, v.y, v.z); v.normalize(); n.push(v.x, v.y, v.z); u.push((x + 1) / 2, (z + 1) / 2); const c = .55 + .45 * Math.max(0, v.y * .6 + .5); w.push(c, c, c * .9); } } const g = new T.BufferGeometry(); for (const [q, d, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', w, 3]]) g.setAttribute(q, new T.Float32BufferAttribute(d, s)); return g; }); let sk = 0;
  GRF.silara = () => SIL[sk++ % 3];
  // ---------- langit atmosfera: serakan Rayleigh (biru/jingga) dan Mie (cahaya sekitar matahari), awan prosedur ----------
  GRF.langit = () => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { gT: GRF.u.gT, awan: GRF.awan = { value: 1 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float gT;uniform float awan;
    float H(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+1.),f.x),f.y);}
    void main(){vec3 n=normalize(d);float h=abs(n.y);vec3 q=vec3(n.x,h,n.z),S=normalize(vec3(-.62,.13,-.6));float mu=dot(q,S),s=max(mu,0.);
      vec3 c=mix(vec3(.985,.66,.45),vec3(.86,.47,.50),smoothstep(0.,.16,h));c=mix(c,vec3(.36,.36,.62),smoothstep(.12,.42,h));c=mix(c,vec3(.11,.17,.40),smoothstep(.35,.95,h));c=pow(c,vec3(2.2));c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.2);
      vec3 bR=vec3(.046,.108,.265),bM=vec3(.05);float m=1./(h+.15*pow(max(93.885-degrees(acos(min(h,1.))),1.),-1.253)),pR=.75*(1.+mu*mu),pM=.17/pow(max(1.58-1.52*mu,.02),1.5);
      vec3 L=exp(-(bR*.55+bM*.4)*6.2),E=(bR*pR+bM*pM)/(bR+bM)*(1.-exp(-(bR+bM)*min(m,12.)))*L;c=c*.78+E*.42+vec3(4.,2.,.6)*pow(s,1400.)+vec3(1.,.42,.12)*pow(s,14.)*.16;
      if(awan>.5){vec2 p=q.xz/(h+.12)*vec2(1.1,1.9)+vec2(gT*.006,0.);float a=N(p)*.5+N(p*2.1+3.)*.26+N(p*4.3+9.)*.14+N(p*9.1)*.1,b=smoothstep(.50,.78,a)*smoothstep(.015,.12,h)*smoothstep(1.,.35,h);float t=N(p*2.1+3.+S.xz*.35);
        c=mix(c,mix(vec3(.40,.17,.26),vec3(1.05,.50,.30)+vec3(.8,.42,.16)*pow(s,6.),clamp(.75-t*.6+(a-.5)*.9,0.,1.)),b*.62);}
      else{float cl=sin(n.x*9.+sin(h*40.)*.6)*sin(n.z*7.+h*60.);c+=vec3(.30,.10,.05)*smoothstep(.35,1.,cl)*smoothstep(.02,.1,h)*smoothstep(.36,.14,h);}
      vec3 k=normalize(vec3(.3,.42,-.75));float a=length(q-k),b=length(q-normalize(k+vec3(.014,.009,0.)));c=mix(c,vec3(1.,.9,.64),smoothstep(.034,.031,a)*smoothstep(.029,.032,b));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  // ---------- air: flow map mengalirkan normal ombak, anjakan bucu, Fresnel, pantulan satah ----------
  GRF.air = () => { const r = new T.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), p = new T.PlaneGeometry(2, 2, 84, 84).rotateX(-Math.PI / 2), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const f = v => Math.sign(v) * Math.abs(v) ** 2.1 * 700; a.setXYZ(i, f(a.getX(i)), 0, f(a.getZ(i))); } p.computeBoundingSphere(); GRF.airG = [r, p];
    return new T.Mesh(r, new T.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, tP: { value: null }, mP: { value: new T.Matrix4() }, adaP: { value: 0 }, mut: { value: 0 }, om: { value: GRF.ombak }, al: { value: GRF.alir } },
      vertexShader: 'varying vec3 w;uniform float t;uniform float mut;uniform sampler2D om;void main(){w=(modelMatrix*vec4(position,1.)).xyz;if(mut>.5){float D=distance(w.xz,cameraPosition.xz);w.y+=((texture2D(om,w.xz*.031+vec2(t*.011,t*.007)).b-.5)*.34+(texture2D(om,w.xz*.09-vec2(t*.013,-t*.01)).b-.5)*.12)*exp(-D*.03);}gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec3 w;uniform float t;uniform float mut;uniform sampler2D tP;uniform sampler2D om;uniform sampler2D al;uniform mat4 mP;uniform float adaP;void main(){vec2 p=w.xz;float D=distance(w,cameraPosition),f=exp(-D*.012);vec2 g;
      if(mut>.5){vec2 A=(texture2D(al,p*.009).rg*2.-1.)*.55+vec2(.28,.12);float a=fract(t*.09),b=fract(t*.09+.5),k=abs(a-.5)*2.;vec2 q=p*.085,r=p*.23;
        vec2 x=texture2D(om,q-A*a*.8).rg+.6*texture2D(om,r-A*a*1.5+.3).rg,y=texture2D(om,q-A*b*.8+.37).rg+.6*texture2D(om,r-A*b*1.5+.7).rg;g=(mix(x,y,k)-.8)*vec2(3.2,3.6);}
      else g=vec2(cos(p.x*.9+p.y*.4+t*1.1)+.7*cos(p.x*2.3-p.y*1.1-t*1.7),1.4*cos(p.y*1.7+p.x*.3+t*1.4)+.8*cos(p.y*3.9-p.x*.8+t*2.1));
      vec3 n=normalize(vec3(g.x*.045*f,1.,g.y*.06*f)),v=normalize(cameraPosition-w);
      float fr=pow(1.-max(dot(n,v),0.),2.5);vec3 c=mix(vec3(.04,.27,.32),vec3(.80,.50,.42),fr*.75);float s=pow(max(dot(reflect(-v,n),normalize(vec3(-.62,.2,-.6))),0.),90.);c+=vec3(1.,.75,.4)*s;
      float cr=smoothstep(1.5,2.1,g.y+g.x*.3)*f;c+=cr*.13;float a=mix(.88,.42,fr)+s*.5+cr*.12;c=pow(c,vec3(2.2));
      if(adaP>.5){vec4 q=mP*vec4(w.x,0.,w.z,1.);vec3 r=texture2D(tP,clamp(q.xy/q.w+n.xz*vec2(.3,.5)*(.3+.7*f),.002,.998)).rgb;float F=.06+.94*pow(1.-max(v.y,0.),3.2);c=mix(vec3(.006,.06,.062)+vec3(.0,.025,.025)*max(g.y,0.)*f,r,clamp(F,0.,.92))+vec3(3.,1.7,.7)*s+cr*.05;a=.97;}
      gl_FragColor=vec4(c,min(a,1.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); };
  // ---------- sinar cahaya dari tingkap (isi padu ringkas) ----------
  GRF.bSinar = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { gT: GRF.u.gT }, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec2 u;varying vec3 w;uniform float gT;void main(){float e=smoothstep(0.,.32,u.y)*smoothstep(1.,.68,u.y)*pow(1.-u.x,1.3)*smoothstep(0.,.04,u.x);float n=.72+.28*sin(w.y*1.9+w.z*1.3+gT*.35)*sin(w.x*.9-gT*.22+w.z);gl_FragColor=vec4(vec3(1.,.66,.30)*e*n*.34,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  GRF.sinar = (L, w, h, len, s = 1) => { const p = [], uv = [], d = [s * .82 * len, -.5 * len, .2 * len]; for (const [x, y, z] of L) for (const v of [[0, h / 2, 0], [0, 0, w / 2], [0, h * .3, w * .4]]) for (const [a, b] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) { p.push(x + d[0] * a + v[0] * b, y + d[1] * a + v[1] * b, z + d[2] * a + v[2] * b); uv.push(a, (b + 1) / 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const m = new T.Mesh(g, GRF.bSinar); m.renderOrder = 5; return m; };
  // ---------- rumput bertopeng alfa: ditanam di sekeliling pemain sahaja, dielakkan daripada jalan, bangunan dan pokok ----------
  const PT = 8, PK = new Map(), kunci = (x, z) => Math.floor(x / PT) * 100003 + Math.floor(z / PT); GRF.jauhR = { value: 14 };
  GRF.daftar = (k, hijau) => { const G = 1.2, a = k.min, b = k.max; if (hijau && Math.abs(b.y - G) < .15) hijau = 1; else if (a.y < G + .6 && b.y > G - .05) hijau = 0; else return; const r = [a.x - .12, b.x + .12, a.z - .12, b.z + .12, hijau]; for (let x = Math.floor(r[0] / PT); x <= Math.floor(r[1] / PT); x++) for (let z = Math.floor(r[2] / PT); z <= Math.floor(r[3] / PT); z++) { const q = x * 100003 + z; if (!PK.has(q)) PK.set(q, []); PK.get(q).push(r); } };
  GRF.larang = []; // [x0, x1, z0, z1, (x, z) => 1 jika tempat itu berturap]
  let rmp, pst = [1e9, 0]; const hh = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  GRF.tanam = (S, cam, ada) => { const T_ = MUTU.t, had = [0, 0, 300, 1000, 1700][T_], R = [0, 0, 10, 17, 22][T_];
    if (!had || !ada) { if (rmp) rmp.visible = false; return; }
    if (!rmp || rmp.userData.had !== had) { if (rmp) { S.remove(rmp); rmp.dispose(); } const p = [], u = [], n = []; for (const a of [.3, 1.87]) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { p.push(Math.cos(a) * x * .38, y * .36, Math.sin(a) * x * .38); u.push((x + 1) / 2, y); n.push(0, 1, 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      rmp = new T.InstancedMesh(g, GRF.mRumput ??= new T.MeshLambertMaterial({ map: GRF.tRumput, alphaTest: .42, side: T.DoubleSide, color: 0xa9b87a, userData: { tumbuh: 1 } }), had); rmp.userData.had = had; rmp.frustumCulled = false; rmp.receiveShadow = true; S.add(rmp); pst = [1e9, 0]; GRF.jauhR.value = R; }
    rmp.visible = true; const e = cam.matrixWorld.elements, cx = cam.position.x - e[8] * R * .45, cz = cam.position.z - e[10] * R * .45; if (Math.hypot(cx - pst[0], cz - pst[1]) < 2) return; pst = [cx, cz];
    const jr = R * Math.sqrt(3.1416 / had) * .82, M4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), Y = new T.Vector3(0, 1, 0), c = new T.Color(); let k = 0;
    for (let i = Math.floor((cx - R) / jr); i <= (cx + R) / jr && k < had; i++) for (let j = Math.floor((cz - R) / jr); j <= (cz + R) / jr && k < had; j++) { const x = (i + hh(i, j)) * jr, z = (j + hh(j + 7, i)) * jr; if (Math.hypot(x - cx, z - cz) > R) continue; const L = PK.get(kunci(x, z)); if (!L) continue; let h = 0; for (const r of L) if (x > r[0] && x < r[1] && z > r[2] && z < r[3]) { if (!r[4]) { h = 0; break; } h = 1; } if (h) for (const r of GRF.larang) if (x > r[0] && x < r[1] && z > r[2] && z < r[3] && r[4](x, z)) { h = 0; break; } if (!h) continue;
      const a = hh(i + 3, j + 5), z1 = .65 + a * .7; M4.compose(v.set(x, 1.19, z), q.setFromAxisAngle(Y, a * 40), s.set(z1, z1 * (.8 + hh(j, i + 9) * .5), z1)); rmp.setMatrixAt(k, M4); rmp.setColorAt(k++, c.setScalar(.78 + hh(i + 1, j) * .4)); }
    rmp.count = k; rmp.instanceMatrix.needsUpdate = true; if (rmp.instanceColor) rmp.instanceColor.needsUpdate = true; };
  // ---------- zarah: debu cahaya, kelip-kelip dan daun gugur, dikira sepenuhnya oleh GPU ----------
  GRF.zarah = S => { const n = 420, a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('r', new T.BufferAttribute(a, 4));
    const m = GRF.titik = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { gT: GRF.u.gT, px: { value: 600 }, dl: { value: 0 } },
      vertexShader: `attribute vec4 r;uniform float gT;uniform float px;uniform float dl;varying float A;varying float D;varying float P;void main(){D=step(.86,r.w)*(1.-dl);vec3 k=mix(vec3(34.,11.,34.),vec3(20.,7.,20.),dl),g=D>.5?vec3(.7,-.75-r.x*.4,.3):vec3(.16,.05+r.z*.1,.1);
        vec3 p=r.xyz*k+g*gT+vec3(sin(gT*.6+r.w*40.),sin(gT*.8+r.x*40.)*.4,cos(gT*.5+r.y*40.))*(D>.5?.9:.45),o=vec3(cameraPosition.x,mix(6.,5.,dl),cameraPosition.z);p=mod(p-o+k*.5,k)-k*.5+o;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z,kr=.5+.5*sin(gT*(1.+r.x*2.)+r.y*60.);
        A=smoothstep(.8,2.5,d)*smoothstep(17.,11.,d)*(D>.5?1.:(.25+.75*kr*kr));P=gT*(1.+r.x*2.)+r.y*6.;gl_PointSize=clamp((D>.5?.2:.055+r.z*.05)*px/max(d,.3),1.,40.);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying float A;varying float D;varying float P;void main(){vec2 q=gl_PointCoord*2.-1.;if(D>.5){float c=cos(P),s=sin(P);q=mat2(c,-s,s,c)*q;q.x/=.35+.55*abs(sin(P*.7));float e=length(vec2(q.x,q.y*2.1+q.x*q.x*.5));if(e>.9||A<.05)discard;gl_FragColor=vec4(mix(vec3(.42,.16,.03),vec3(.5,.34,.05),fract(P))*A,A);}
        else{float e=max(1.-length(q),0.);gl_FragColor=vec4(vec3(1.9,1.15,.42)*e*e*A*.8,0.);}
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 6; S.add(m); };
}
// ---------- pantulan satah pada air dan lukisan akhir ----------
function siapGrafik(R, S, air, sun) {
  const T = THREE, V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', kamP = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sk = new T.Scene(), segi = new T.Mesh(new T.PlaneGeometry(2, 2)), diam = matchMedia('(prefers-reduced-motion:reduce)').matches; segi.frustumCulled = false; sk.add(segi); GRF.w2 = R.capabilities.isWebGL2; GRF.zarah(S);
  const B = (f, u) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
  const sasaran = (o = {}) => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, depthBuffer: false, ...o }), utama = sasaran({ depthBuffer: true, samples: 4 }); utama.depthTexture = new T.DepthTexture(2, 2, T.UnsignedIntType);
  const ao1 = sasaran({ type: T.UnsignedByteType }), ao2 = sasaran({ type: T.UnsignedByteType }), b1 = sasaran(), b2 = sasaran(), c1 = sasaran(), c2 = sasaran(), v1 = sasaran(), v2 = sasaran(), s1 = sasaran(), s2 = sasaran(), pant = sasaran({ depthBuffer: true, samples: 2 });
  const PS = 'uniform highp sampler2D d;uniform mat4 pi;vec3 ps(vec2 q){vec4 a=pi*vec4(vec3(q,texture2D(d,q).r)*2.-1.,1.);return a.xyz/a.w;}\nfloat dz(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}\n';
  // merah: AO skrin. hijau: bayang sentuh (sinar pendek ke arah matahari)
  const mAO = B(PS + `uniform vec2 px;uniform float sk;uniform mat4 pr;uniform vec3 sv;uniform float ul;
    void main(){float z=texture2D(d,u).r;if(z>.99999){gl_FragColor=vec4(1.);return;}vec3 p=ps(u);if(-p.z>70.){gl_FragColor=vec4(1.);return;}
      vec3 l=ps(u-vec2(px.x,0.)),r=ps(u+vec2(px.x,0.)),b=ps(u-vec2(0.,px.y)),t=ps(u+vec2(0.,px.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p,n=normalize(cross(dx,dy));
      float h=dz(),a=h*6.2831,j=0.,rd=min(sk/-p.z,.12);
      for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,g=a+float(i)*2.39996;vec3 v=ps(u+vec2(cos(g),sin(g)*px.y/px.x)*rd*sqrt(f))-p;float e=length(v);j+=max(dot(v/max(e,.0001),n)-.12,0.)*smoothstep(1.1,.25,e);}
      float k=1.;if(ul>.5&&-p.z<28.&&dot(n,sv)>.05){vec3 o=p+n*(.012-p.z*.0012);for(int i=0;i<9;i++){vec3 q=o+sv*(float(i)+h)*.055;vec4 c=pr*vec4(q,1.);float e=ps(c.xy/c.w*.5+.5).z-q.z;if(e>.012&&e<.30){k=float(i)/11.;break;}}k=mix(k,1.,smoothstep(16.,28.,-p.z));}
      gl_FragColor=vec4(clamp(1.-j*.26,0.,1.),k,1.,1.);}`, { d: utama.depthTexture, pi: new T.Matrix4(), pr: new T.Matrix4(), px: new T.Vector2(), sv: new T.Vector3(), sk: 1, ul: 0 });
  const mKabur = B('uniform sampler2D m;uniform vec2 h;void main(){gl_FragColor=texture2D(m,u)*.227+(texture2D(m,u+h*1.385)+texture2D(m,u-h*1.385))*.316+(texture2D(m,u+h*3.231)+texture2D(m,u-h*3.231))*.0703;}', { m: null, h: new T.Vector2() });
  const mTerang = B('uniform sampler2D m;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 q=min(texture2D(m,u+px*(vec2(mod(float(i),2.),floor(float(i)*.5))*2.-1.)).rgb,vec3(12.));float l=max(q.r,max(q.g,q.b));c+=q*max(l-1.7,0.)/max(l,.001);}gl_FragColor=vec4(c*.25,1.);}', { m: utama.texture, px: new T.Vector2() });
  // pancaran matahari (kabur jejari dari arah matahari) dan cahaya isi padu (sinar ditembusi peta bayang)
  const mSinar = B('#include <packing>\n' + PS + `uniform sampler2D m;uniform sampler2D sd;uniform mat4 iv;uniform mat4 sm;uniform vec3 kp;uniform vec3 mt;uniform vec3 sp;uniform float ul;uniform float t;
    float N(vec3 p){return .5+.25*sin(p.x*.9+t*.16+sin(p.z*.7))+.25*sin(p.z*.8-t*.11+sin(p.x*.6+p.y));}
    void main(){vec3 c=vec3(0.);float h=dz();
      if(sp.z>0.){float s=0.;vec2 a=(sp.xy-u)*.82/22.,q=u+a*h;for(int i=0;i<22;i++){float k=step(.99999,texture2D(d,q).r);if(k>.5){vec3 e=min(texture2D(m,q).rgb,vec3(3.));s+=smoothstep(.42,.0,distance(q,sp.xy))*dot(e,vec3(.4,.4,.2))*(1.-float(i)/30.);}q+=a;}c+=vec3(1.,.60,.27)*s/22.*sp.z*.17;}
      if(ul>.5){vec3 p=ps(u),r=normalize(mat3(iv)*p);float L=min(length(p),58.),j=0.;for(int i=0;i<14;i++){float e=(float(i)+h)/14.*L;vec3 w=kp+r*e;vec4 s=sm*vec4(w,1.);float k=1.;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.)k=step(s.z-.0015,unpackRGBAToDepth(texture2D(sd,s.xy)));j+=k*exp(-max(w.y-1.,0.)*.16)*N(w);}
        c+=vec3(1.,.60,.34)*j/14.*L*.0017*(.35+.85*pow(max(dot(r,mt),0.),5.));}
      gl_FragColor=vec4(c,1.);}`, { d: utama.depthTexture, pi: new T.Matrix4(), m: utama.texture, sd: null, iv: new T.Matrix4(), sm: new T.Matrix4(), kp: new T.Vector3(), mt: GRF.MATA, sp: new T.Vector3(), ul: 0, t: 0 });
  // pantulan ruang skrin: lantai licin (alfa sasaran = 1 - daya pantul)
  const mSSR = B(PS + `uniform sampler2D m;uniform mat4 pr;uniform vec3 at;void main(){float k=1.-texture2D(m,u).a;gl_FragColor=vec4(0.);if(k<.03||texture2D(d,u).r>.99999)return;vec3 p=ps(u),v=normalize(p),r=reflect(v,at);float h=dz(),e=.05+h*.12,l=0.;vec2 q=vec2(0.);bool ok=false;
      for(int i=0;i<26;i++){vec3 w=p+r*e;if(w.z>-.15)break;vec4 c=pr*vec4(w,1.);q=c.xy/c.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;float z=ps(q).z-w.z;if(z>0.&&z<.25+e*.22){ok=true;break;}l=e;e=e*1.17+.07;}
      if(!ok)return;for(int i=0;i<5;i++){float g=(l+e)*.5;vec3 w=p+r*g;vec4 c=pr*vec4(w,1.);q=c.xy/c.w*.5+.5;if(ps(q).z-w.z>0.)e=g;else l=g;}
      vec2 b=smoothstep(vec2(0.),vec2(.1),q)*smoothstep(vec2(1.),vec2(.9),q);float F=.18+.82*pow(1.-max(dot(-v,at),0.),2.5),w=k*F*b.x*b.y*smoothstep(16.,3.,e);gl_FragColor=vec4(min(texture2D(m,q).rgb,vec3(4.))*w,w);}`, { d: utama.depthTexture, pi: new T.Matrix4(), pr: new T.Matrix4(), m: utama.texture, at: new T.Vector3() });
  const mAkhir = B(`uniform sampler2D m,a,b,c,s,v;uniform float ul;void main(){vec2 o=texture2D(a,u).rg;vec4 r=texture2D(s,u);vec3 k=texture2D(m,u).rgb*o.r*mix(1.,o.g,.42*ul);k=k*(1.-r.a*ul)+r.rgb*ul;k+=texture2D(b,u).rgb*.42+texture2D(c,u).rgb*.55+texture2D(v,u).rgb;
    vec2 q=u-.5;k*=1.-dot(q,q)*.38;gl_FragColor=vec4(k,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}`, { m: utama.texture, a: ao1.texture, b: b1.texture, c: c2.texture, s: null, v: v1.texture, ul: 0 }); mAkhir.toneMapped = true;
  const boleh = R.capabilities.isWebGL2 && (R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float')); // peranti lama: guna lukisan biasa
  const lukisP = (m, t) => { segi.material = m; R.setRenderTarget(t); R.render(sk, kamP); }, lebar = (dari, ke, x) => { mKabur.uniforms.m.value = dari.texture; mKabur.uniforms.h.value.set(x ? 1 / ke.width : 0, x ? 0 : 1 / ke.height); lukisP(mKabur, ke); };
  const sz = new T.Vector2(), kc = new T.PerspectiveCamera(), q = new T.Vector4(), pl = new T.Plane(), nn = new T.Vector3(), tt = new T.Vector3(); let nilai = '';
  function ukur(ul) { R.getDrawingBufferSize(sz); const [w, h] = [sz.x, sz.y], n = w + ',' + h + ',' + ul; if (n === nilai) return; nilai = n; const s = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); s(utama, 1); s(ao1, 2); s(ao2, 2); s(b1, 4); s(b2, 4); s(c1, 14); s(c2, 14); s(v1, 4); s(v2, 4); s(pant, 2); s(s1, ul ? 2 : 1e5); s(s2, ul ? 2 : 1e5); }
  function pantul(cam) { // kamera dicerminkan pada aras air y = 0, dengan satah dekat condong supaya benda di bawah air tidak dilukis
    kc.fov = cam.fov; kc.aspect = cam.aspect; kc.near = cam.near; kc.far = cam.far; cam.updateMatrixWorld(); kc.position.set(cam.position.x, -cam.position.y, cam.position.z); cam.getWorldDirection(nn); nn.y = -nn.y; tt.set(0, 1, 0).applyQuaternion(cam.quaternion); tt.y = -tt.y; kc.up.copy(tt).negate(); kc.lookAt(nn.add(kc.position)); kc.updateMatrixWorld(); kc.updateProjectionMatrix();
    air.material.uniforms.mP.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(kc.projectionMatrix).multiply(kc.matrixWorldInverse);
    pl.set(nn.set(0, 1, 0), .02).applyMatrix4(kc.matrixWorldInverse); q.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = kc.projectionMatrix.elements, x = (Math.sign(q.x) + e[8]) / e[0], y = (Math.sign(q.y) + e[9]) / e[5], w = (1 + e[10]) / e[14]; q.multiplyScalar(2 / (q.x * x + q.y * y - q.z + q.w * w)); e[2] = q.x; e[6] = q.y; e[10] = q.z + 1; e[14] = q.w; kc.projectionMatrixInverse.copy(kc.projectionMatrix).invert();
    const z = GRF.titik.visible; air.visible = GRF.titik.visible = false; R.setRenderTarget(pant); R.clear(); R.render(S, kc); air.visible = true; GRF.titik.visible = z;
  }
  GRF.lukis = (cam, o = {}) => {
    const u = air.material.uniforms, penuh = MUTU.t >= 3 && boleh, ul = MUTU.t >= 4 && boleh, dl = o.dalam ? 1 : 0; u.adaP.value = penuh ? 1 : 0; GRF.u.gT.value = diam ? 0 : u.t.value; cam.updateMatrixWorld(); R.getDrawingBufferSize(sz);
    GRF.tanam(S, cam, !dl && !o.trip); GRF.titik.visible = !diam; GRF.titik.geometry.setDrawRange(0, [50, 90, 170, 280, 420][MUTU.t]); GRF.titik.material.uniforms.px.value = sz.y; GRF.titik.material.uniforms.dl.value = dl;
    if (MUTU.t >= 2) { air.position.x = Math.round(cam.position.x); air.position.z = Math.round(cam.position.z); } else air.position.z = 0;
    if (!penuh) { R.setRenderTarget(null); return R.render(S, cam); }
    ukur(ul); u.tP.value = null; if (air.visible) { pantul(cam); u.tP.value = pant.texture; } R.setRenderTarget(utama); R.clear(); R.render(S, cam);
    const a = mAO.uniforms, v = mSinar.uniforms; a.pi.value.copy(cam.projectionMatrixInverse); a.pr.value.copy(cam.projectionMatrix); a.px.value.set(1 / utama.width, 1 / utama.height); a.sk.value = .55 * cam.projectionMatrix.elements[0]; a.ul.value = ul && !dl ? 1 : 0; a.sv.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse); lukisP(mAO, ao1); lebar(ao1, ao2, 1); lebar(ao2, ao1, 0);
    if (ul) { const s = mSSR.uniforms; s.pi.value = a.pi.value; s.pr.value = a.pr.value; s.at.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); lukisP(mSSR, s1); lebar(s1, s2, 1); lebar(s2, s1, 0); } mAkhir.uniforms.s.value = ul ? s1.texture : null; mAkhir.uniforms.ul.value = ul ? 1 : 0;
    v.pi.value = a.pi.value; v.iv.value.copy(cam.matrixWorld); v.kp.value.copy(cam.position); v.t.value = GRF.u.gT.value; v.ul.value = ul && !dl && sun.shadow.map ? 1 : 0; v.sd.value = sun.shadow.map?.texture ?? null; v.sm.value.copy(sun.shadow.matrix);
    nn.copy(GRF.MATA).multiplyScalar(500).add(cam.position); tt.copy(nn).applyMatrix4(cam.matrixWorldInverse); const depan = -tt.z / 500; nn.project(cam); v.sp.value.set(nn.x * .5 + .5, nn.y * .5 + .5, dl || !air.visible ? 0 : Math.max(0, Math.min(1, (depan - .35) * 2.5))); lukisP(mSinar, v1); lebar(v1, v2, 1); lebar(v2, v1, 0);
    mTerang.uniforms.px.value.set(1 / utama.width, 1 / utama.height); lukisP(mTerang, b1); lebar(b1, b2, 1); lebar(b2, b1, 0); lebar(b1, b2, 1); lebar(b2, c1, 0); lebar(c1, c2, 1); lebar(c2, c1, 0); lebar(c1, c2, 1); lukisP(mAkhir, null); u.adaP.value = 0;
  };
  GRF.lepas = () => { const t = MUTU.t; nilai = ''; if (t < 3) [utama, ao1, ao2, b1, b2, c1, c2, v1, v2, pant].forEach(x => x.setSize(2, 2)); if (t < 4) [s1, s2].forEach(x => x.setSize(2, 2)); air.geometry = GRF.airG[t >= 2 ? 1 : 0]; air.material.uniforms.mut.value = t >= 2 ? 1 : 0; GRF.awan.value = t >= 2 ? 1 : 0; GRF.bSinar.visible = t >= 1; }; GRF.lepas();
}
