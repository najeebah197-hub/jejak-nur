// WATAK: lukisan asal cikgu (depan, sisi, belakang) digerakkan pada sendi pinggul, lutut, bahu dan leher di dalam dunia 3D. Tiada muka atau baju yang dilukis semula.
// Setiap orang hanya satu lukisan (dan satu bayang), jadi jauh lebih ringan daripada badan 3D.
const TINGGI_W = 1.9; // semua watak sama tinggi
const SP = new T.Object3D(), sdt = a => Math.atan2(Math.sin(a), Math.cos(a));
// ---------- gambar: lukisan asal, atau lukisan yang sama dengan warna kain lain bagi orang ramai ----------
const HELAI = {}, IMG = {}, TOPENG = {}, muatI = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
const mukaSiap = Promise.all(Object.keys(LUKISAN).map(async k => { IMG[k] = await muatI(LUKISAN[k].src); if (LUKISAN[k].m) TOPENG[k] = await muatI(LUKISAN[k].m); }).concat(Object.keys(LANGKAH).filter(k => LANGKAH[k].a).map(async k => { HELAI[k] = [await muatI(LANGKAH[k].a), await muatI(LANGKAH[k].m)]; })));
const HT = 512, KAIN = {}, rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
// pakaian watak baharu. c: t songkok atau tudung, b baju, k kain bawah, l lace, s sampin, corak (1 bunga, 2 jalur), tali leher, kot, ap apron. Kiraan yang sama seperti KAINW dalam pelorek.
const RUJ = { 11: [.965, .965, .70, .68, .5], 12: [0, .965, .60, .33, .5], 13: [0, .965, .965, .4, .5] }, TGH = { 11: [.5, .455, .40], 12: [.5, .46, .38], 13: [.5, .455, .38] };
function warnaKain(x, c, W3) {
  if (!TOPENG[c.id] || !['t', 'b', 'k', 'l', 's', 'jubah'].some(k => c[k] != null)) return; const m = document.createElement('canvas'); m.width = W3; m.height = HT; const y = m.getContext('2d', { willReadFrequently: true }); y.drawImage(TOPENG[c.id], 0, 0, W3, HT); const M = y.getImageData(0, 0, W3, HT).data, D = x.getImageData(0, 0, W3, HT), d = D.data, w = W3 / 3, G_ = 0x2a2b34, C = [c.t, c.jubah ? G_ : c.b, c.jubah ? G_ : c.k, c.jubah ? G_ : c.l, c.jubah ? G_ : c.s].map(v => v == null ? null : rgb(v)), rj = RUJ[c.id], lel = c.id > 11, ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let i = 0; i < d.length; i += 4) { const R = M[i] / 255, H = M[i + 1] / 255, B = M[i + 2] / 255; if (R + H + B < .2) continue; const n = i / 4, X = n % W3, p = X / w | 0, v = 1 - (n / W3 | 0) / HT, u = X / w - p, rn = Math.min(R, H) * (1 - B), sp = Math.min(R, B) * (1 - H), lc = Math.min(H, B) * (1 - R), l = (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255;
    const F = [lel ? R - rn - sp : R - rn, H - rn - lc, B - sp - lc, rn, sp]; for (let q = 0; q < 5; q++) { let k = C[q]; const f = ss(.25, .7, F[q]); if (!k || f <= 0) continue; let s = q === 0 && lel ? .74 + Math.min(.26, l * 1.34) : Math.min(1.12, l / rj[q]); if (l < .14 && !(q === 0 && lel)) s = Math.min(s, .25); if (!c.jubah) k = hiasK(c, k, q, p, u, v); for (let z = 0; z < 3; z++) d[i + z] += (Math.min(255, k[z] * s) - d[i + z]) * f; }
    const k = lel ? C[1] : C[0] || (C[1] ? [241, 242, 250] : null), f = ss(.3, .7, lel ? lc : sp); if (k && f) for (let z = 0; z < 3; z++) d[i + z] += (k[z] * .985 - d[i + z]) * f; }
  x.putImageData(D, 0, 0); }
const pecah = v => v - Math.floor(v), bungaK = (u, v) => { u *= 15; v *= 27; if (Math.floor(v) % 2) u += .5; const a = pecah(u) - .5, b = pecah(v) - .5, r = Math.hypot(a, b), t = Math.atan2(b, a); return r < .1 ? 2 : r < .3 + .08 * Math.cos(t * 5) ? 1 : 0; };
function hiasK(c, k, q, p, u, v) { if (q > 2) return k; const cu = (a, f, e = [255, 255, 255]) => a.map((n, i) => n + (e[i] - n) * f); if (q === 1 || q === 2 && c.id === 11) { if (c.corak === 1) { const b = bungaK(u, v); if (b) k = b > 1 ? [250, 205, 90] : cu(k, .5); } if (c.corak === 2 && pecah(v * 22) < .22) k = cu(k, .55, [250, 215, 120]); }
  if (p === 2) return k; const t = u - TGH[c.id][p ? 2 : 0]; if (q === 1 && v > .37) { if (c.kot && Math.abs(t) < (v - .38) * .42) k = [246, 247, 251]; if (c.tali != null && Math.abs(t) < .013 + Math.max(0, .5 - v) * .09 && v > (c.kot ? .39 : .375) && v < .555) k = rgb(c.tali); }
  if (c.ap != null && q > 0 && v > .1 && v < .43) { const e = p ? .47 - u : .165 - Math.abs(t); if (e > 0) k = e < .008 || v > .422 ? cu(rgb(c.ap), .5, [40, 25, 20]) : rgb(c.ap); } return k; }
function lukisKain(c) { // c: { id, t tudung/songkok, b baju, k kain bawah, jubah, helm }
  const L = LUKISAN[c.id], w = L.w, W3 = w * 3, kv = document.createElement('canvas'); kv.width = W3; kv.height = HT; const x = kv.getContext('2d', { willReadFrequently: true }); if (IMG[c.id]) x.drawImage(IMG[c.id], 0, 0); const lel = LELAKI.has(c.id);
  const warna = [c.t, c.jubah ? 0x2a2b34 : c.b, c.jubah ? 0x2a2b34 : c.k];
  if (LANGKAH[c.id]) warnaKain(x, c, W3);
  else if (TOPENG[c.id] && warna.some(v => v != null)) {
    const m = document.createElement('canvas'); m.width = W3; m.height = HT; const y = m.getContext('2d', { willReadFrequently: true }); y.drawImage(TOPENG[c.id], 0, 0, W3, HT); const M = y.getImageData(0, 0, W3, HT).data, D = x.getImageData(0, 0, W3, HT), d = D.data, C = warna.map(v => v == null ? null : rgb(v));
    // rujukan terang kain asal: putih, kelabu, atau hitam (songkok yang ditukar kepada kopiah putih)
    const rj = lel ? [0, c.id === 8 ? 150 : 246, c.id === 2 ? 170 : 172] : [246, 246, 178];
    for (let i = 0; i < d.length; i += 4) for (let q = 0; q < 3; q++) { const f = M[i + q] / 255; if (f < .1 || !C[q]) continue; const l = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; let s = q === 0 && lel ? .74 + Math.min(.26, l / 190) : c.id === 2 && q === 2 ? (c.petak ? l / 150 : .86) : Math.min(1.12, l / rj[q]); if (l < 34 && !(q === 0 && lel)) s = Math.min(s, .2); for (let z = 0; z < 3; z++) d[i + z] += (Math.min(255, C[q][z] * s) - d[i + z]) * f; break; }
    x.putImageData(D, 0, 0);
    if ((c.b != null || c.jubah) && L.lc) for (const [p, x0, y0, x1, y1] of L.lc) { const X0 = Math.round((p + x0 - .026) * w), Y0 = Math.round((y0 - .018) * HT), W_ = Math.round((x1 - x0 + .052) * w), H_ = Math.round((y1 - y0 + (lel ? .034 : .052)) * HT), a = x.getImageData(X0 - 3, Y0, 1, H_).data, b = x.getImageData(X0 + W_ + 2, Y0, 1, H_).data; for (let i = 0; i < H_; i++) { const g = x.createLinearGradient(X0, 0, X0 + W_, 0), j = i * 4; g.addColorStop(0, `rgb(${a[j]},${a[j + 1]},${a[j + 2]})`); g.addColorStop(1, `rgb(${b[j]},${b[j + 1]},${b[j + 2]})`); x.fillStyle = g; x.fillRect(X0 - 1, Y0 + i, W_ + 2, 1); } } } // lencana sekolah ditutup dengan warna kain di sebelahnya
  x.lineJoin = x.lineCap = 'round'; x.lineWidth = HT * .0075; x.strokeStyle = '#2b1a18';
  const S_ = SENDI[c.id];
  for (let p = 0; p < 3; p++) { const X = v => (p + v) * w, Y = v => (1 - v) * HT, sisi = p === 1, g = (a, isi, tutup = 1) => { x.beginPath(); a.forEach(([u, v], i) => i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v))); if (tutup) x.closePath(); if (isi) { x.fillStyle = isi; x.fill(); } x.stroke(); };
    if (c.jubah) { const s = S_[p], a = sisi ? [s[4] + .04, s[5] - .04] : [s[3] + .035, s[4] - .035], tg = (a[0] + a[1]) / 2, lb = (a[1] - a[0]) / 2;
      if (lel) { g([[tg - lb * .8, .36], [tg + lb * .8, .36], [tg + lb * 1.02, .085], [tg + lb * .5, .07], [tg - lb * .5, .07], [tg - lb * 1.02, .085]], '#25262f'); x.save(); x.fillStyle = '#25262f'; x.fillRect(X(tg - lb * .72), Y(.385), lb * 1.44 * w, HT * .04); x.lineWidth = 2; x.strokeStyle = '#3d3f4d'; for (const v of [-.45, 0, .45]) { x.beginPath(); x.moveTo(X(tg + lb * v * .8), Y(.27)); x.quadraticCurveTo(X(tg + lb * v), Y(.18), X(tg + lb * v * 1.15), Y(.1)); x.stroke(); } x.restore(); }
      if (p === 0) for (const q of [-1, 1]) g([[.5 + q * .02, lel ? .46 : .35], [.5 + q * .13, lel ? .455 : .37], [.5 + q * .15, .17], [.5 + q * .1, .145], [.5 + q * .05, .17]], '#e2ab2f'); if (p === 2) g([[.36, .455], [.64, .455], [.5, .33]], '#e2ab2f'); }
    if (c.jubah || c.helm != null) { const d = x.getImageData(p * w, 0, w, HT).data; let a = w, b = 0; for (let yy = Math.round(HT * .12); yy < HT * .2; yy += 6) for (let i = 0; i < w; i++) if (d[(yy * w + i) * 4 + 3] > 128) { a = Math.min(a, i); b = Math.max(b, i); } const m = (a + b) / 2 / w, r = (b - a) / 2 / w;
      if (c.helm != null) { const y0 = .775, col = '#' + c.helm.toString(16).padStart(6, '0'); x.save(); x.globalCompositeOperation = 'destination-out'; x.fillRect(p * w, 0, w, HT * (1 - .8)); x.restore(); x.beginPath(); x.moveTo(X(m - r * 1.02), Y(y0)); x.bezierCurveTo(X(m - r * 1.1), Y(1.03), X(m + r * 1.1), Y(1.03), X(m + r * 1.02), Y(y0)); x.quadraticCurveTo(X(m), Y(y0 - .02), X(m - r * 1.02), Y(y0)); x.fillStyle = col; x.fill(); x.save(); x.clip(); const gr = x.createLinearGradient(X(m - r), 0, X(m + r), 0); gr.addColorStop(.1, '#ffffff66'); gr.addColorStop(.35, '#ffffff00'); gr.addColorStop(1, '#00000040'); x.fillStyle = gr; x.fill(); x.fillStyle = '#26262c'; x.fillRect(p * w, Y(y0 + .02), w, HT * .06); x.restore(); x.stroke(); }
      else { const y0 = .925, R = Math.min(r * 1.16, .485); g([[m - R, y0], [m, y0 + .062], [m + R, y0], [m, y0 - .062]], '#2b2c36'); g([[m - R, y0], [m, y0 - .062], [m + R, y0], [m + R, y0 - .014], [m, y0 - .077], [m - R, y0 - .014]], '#17181d'); x.save(); x.strokeStyle = '#e2ab2f'; x.lineWidth = 5; const e = p === 2 ? -1 : 1; x.beginPath(); x.moveTo(X(m), Y(y0 + .004)); x.lineTo(X(m + e * R * .86), Y(y0 - .012)); x.lineTo(X(m + e * R * .86), Y(y0 - .11)); x.stroke(); x.lineWidth = 11; x.beginPath(); x.moveTo(X(m + e * R * .86), Y(y0 - .115)); x.lineTo(X(m + e * R * .86), Y(y0 - .15)); x.stroke(); x.restore(); } } }
  return kv;
}
const LELAKI = new Set([1, 2, 3, 5, 8, 9, 12, 13, 14, 15, 16]), SARUNG = new Set([1, 2, 5, 13]), LABUH = new Set([4, 6, 7, 11, 14, 15, 17, 18]);
const kainT = c => { const k = JSON.stringify(c); if (KAIN[k]) return KAIN[k]; const t = new T.Texture(); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.premultiplyAlpha = true; return KAIN[k] = { t, c, siap: 0 }; }, siapK = k => { if (k.siap || !IMG[k.c.id]) return; k.siap = 1; k.t.image = Object.keys(k.c).length > 1 ? lukisKain(k.c) : IMG[k.c.id]; k.t.needsUpdate = true; };
// ---------- bentuk: kepingan halus yang dibengkokkan oleh sendi. bahagian: 0 kaki kiri, 1 kaki kanan, 2 badan dan kepala, 3 lengan kiri, 4 lengan kanan ----------
const GEO_W = (() => { const p = [], b = [], ix = [], G_ = (n, nx, ny, top) => { const o = p.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { p.push(i / nx, j / ny * top, 0); b.push(n); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, c = a + nx + 1; ix.push(a, a + 1, c, c, a + 1, c + 1); } }; G_(0, 6, 14, .34); G_(1, 6, 14, .34); G_(2, 18, 30, 1); G_(3, 4, 6, 1); G_(4, 4, 6, 1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('bhg', new T.Float32BufferAttribute(b, 1)); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(0, TINGGI_W / 2, 0), 1.25); return g; })();
const VW = `attribute float bhg;varying vec2 v;varying float pt;uniform float vw,dir,kd,asp,wh,am,rn,ph,br,balik,tb,th,sudutQ,ddk,kyh,ang1,ang2,lmb,condong,tdk,cdg,hantu;uniform vec4 cut,arm;
uniform float gL[24],gR[24];float tepiL(float n,float y){float k=clamp((y-arm.z+.045)/(arm.w-arm.z+.045),0.,1.)*23.;int i=int(min(k,22.));float f=k-float(i);return n<3.5?mix(gL[i],gL[i+1],f):mix(gR[i],gR[i+1],f);}
float turn(float x,float y){float hw=smoothstep(.43,.55,y),a=mix(tb,th,hw),R=asp*mix(.3,.5,hw),t=clamp(x/R,-1.,1.);return x*mix(1.,cos(a),mix(.62,.34,hw))+R*mix(.42,.5,hw)*(1.-t*t-.42)*sin(a);} // gambar dibalut pada silinder: muka dan baju bergerak ke arah pusingan
vec2 rot(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return c+vec2(k*p.x-s*p.y,s*p.x+k*p.y);}
float dn(float a,float b,float x){return 1.-smoothstep(b,a,x);} // 1 di bawah b, 0 di atas a
vec2 duduk(vec2 p,float qy,float cx,float side,float n){ // pinggul dan lutut dibengkokkan
  const float hs=.25;float kr=kd>1.5?.22:1.;if(side>.5){cx-=dir*(kd>1.5?.055:.02);float tk=mix(kd>1.5?1.2:1.42,.95+.42*kr*sin(ph+n*3.14159),kyh)*ddk,kl=mix(kd>1.5?1.2:1.42,1.08+.5*kr*sin(ph+n*3.14159+.7),kyh)*ddk;p=rot(p,vec2(cx,hs*.5),-dir*kl*dn(hs*.5+.035,hs*.5-.035,qy));return rot(p,vec2(cx,hs),dir*tk*dn(hs+.03,hs-.03,qy));}
  float t=clamp((hs-qy)/hs,0.,1.);p.y+=ddk*hs*(t<.5?t*.62:.31)+ddk*kyh*.05*kr*sin(ph+n*3.14159)*t;p.x*=1.+.10*ddk*smoothstep(0.,.5,t);return p;}
vec2 pose(vec2 q){float side=vw>.5&&vw<1.5?1.:0.,sg=vw>1.5?-1.:1.;float A=kd>1.5?.32:.57;A*=1.+.3*rn;float hip=kd>1.5?.2:cut.x+(kd>.5?.07:.03),cx=side>.5?(mix(cut.z,cut.w,.5)-.5)*asp:0.;
  vec2 p=vec2((q.x-.5)*asp,q.y);float kn=bhg<.5?1.:0.,f=ph+kn*3.14159,S=sin(f),C=cos(f);
  float bob=-hip*(1.-cos(A*sin(ph)))*(side>.5?(kd>1.5?.45:.72):.3)*am+rn*am*.03*abs(cos(ph));
  if(bhg<1.5){
    if(side>.5){vec2 H=vec2(cx,hip);float th_=S*A*am,k=(.12+(kd>1.5?.35:1.05)*pow(max(C,0.),1.3)*(1.+.35*rn))*am*(1.-ddk),yk=hip*.5;if(kd<1.5)p=rot(p,vec2(H.x,yk),-dir*k*dn(yk+.035,yk-.035,q.y));else p.y+=.028*max(C,0.)*am;
      float w=kd<.5?dn(cut.x,cut.x-.09,q.y):1.;p=rot(p,H,dir*th_*w);
      float hentak=-dir*.42*max(-S,0.)*max(C,-.2)*am*(1.-ddk);p=rot(p,vec2(p.x-(q.x-.5)*asp+cx,.02),hentak*0.);}
    else{float w=kd<.5?dn(cut.x,0.,q.y):1.,lift=(.05+.02*rn)*max(C,0.)*am,near=S*sg*am;
      if(kd>1.5)p.y+=lift*.4+max(0.,-near)*.008;else{float yy=cut.x+.02;p.y+=(lift-near*.014)*w*clamp((yy-q.y)/yy+.15,0.,1.);}
      p.x+=(kn>.5?1.:-1.)*.006*am*w-near*.004;p.x=mix(p.x,p.x*(1.+near*.035),w);}
    if(ddk>.01)p=duduk(p,q.y,cx,side,kn);
  }else{
    float up=smoothstep(cut.x,cut.x+.16,q.y),hd=smoothstep(.45,.56,q.y),st=sin(ph),yr=dn(arm.w,arm.z+.02,q.y)*smoothstep(arm.z-.06,arm.z-.015,q.y)*smoothstep(cut.x,cut.x+.035,q.y);
    if(side>.5){float g=(q.x-arm.x)/.12,w=exp(-g*g)*yr;p.x+=-dir*st*w*(.043+.012*rn)*am+dir*w*.035*ddk;p.y+=abs(st)*w*.012*am;float an=max(ang1,ang2*.6),wg=w*smoothstep(arm.w,arm.z+.05,q.y);p.x+=dir*wg*min(an,1.)*.05;p.y+=wg*min(an,1.)*.035;
      p=rot(p,vec2(0.,cut.x),-dir*((.045+.11*rn)*am+cdg)*up);p=rot(p,vec2(0.,.5),dir*((.03+.07*rn+.022*sin(ph*2.+.9))*am+cdg*.7-tdk)*hd);
      if(kd>.5)p.x+=dir*st*.012*am*dn(cut.x+.17,cut.x,q.y)*(q.x-mix(cut.z,cut.w,.5)>0.?-1.:1.)*dir;}
    else{float L=smoothstep(arm.x+.022,arm.x-.03,q.x),R=smoothstep(arm.y-.022,arm.y+.03,q.x),sl=st*sg,sr=-st*sg;vec2 a=L*vec2(max(sl,0.)*.03-.006*max(-sl,0.),sl*-.018+.02*abs(sl))+R*vec2(-max(sr,0.)*.03+.006*max(-sr,0.),sr*-.018+.02*abs(sr));p+=a*yr*am*(1.+.5*rn);
      if(bhg>2.5){float an=bhg<3.5?ang1:ang2,s=bhg<3.5?-1.:1.;vec2 P=vec2((tepiL(bhg,arm.w)-.5)*asp+s*(arm.w<.45?.022:.034),arm.w-.018);float e=clamp((P.y-q.y)/.17,0.,1.);p=rot(p,P,s*an+(bhg<3.5?lmb:0.)*e);p+=vec2(s*sin(an),-cos(an))*e*.03*smoothstep(.3,1.5,an);p.x-=s*(arm.w<.45?.0:.05)*smoothstep(0.,1.4,an);}
      p.x+=.011*sin(ph)*up*am;p=rot(p,vec2(0.,cut.x),.022*sin(ph)*up*am);p=rot(p,vec2(0.,.5),-.036*sin(ph-.35)*hd*am);p.y-=hd*tdk*.03;
      if(kd>.5)p.x+=.012*sin(ph-.6)*am*dn(cut.x+.2,cut.x,q.y);}
    p.y+=.007*sin(ph*2.-.7)*hd*am;
    float id=1.-am;p.y+=id*.0055*sin(br)*smoothstep(.22,.5,q.y);p.x+=id*.006*sin(br*.37)*up*(1.-ddk);p=rot(p,vec2(0.,.5),id*.02*sin(br*.43+1.)*hd);
    if(side<.5){float L=smoothstep(arm.x+.022,arm.x-.03,q.x),R=smoothstep(arm.y-.022,arm.y+.03,q.x);p.x+=id*yr*(R-L)*.005*(1.+sin(br+.6));}
    if(ddk>.01&&bhg<2.5)p=duduk(p,q.y,cx,side,0.);
  }
  p.y+=bob;p.x=turn(p.x,q.y);return rot(p,vec2(0.),condong);}
void main(){vec2 q=position.xy;pt=bhg;if(bhg>2.5){q=mix(vec2(0.,arm.z-.045),vec2(1.,arm.w),position.xy);float x=tepiL(bhg,q.y);q.x=bhg<3.5?mix(0.,x+.02,position.x):mix(x-.02,1.,position.x);}v=q;vec2 p=pose(q);if(balik>.5)p.x=-p.x;p*=wh;
  mat4 mm=modelMatrix;
  #ifdef USE_INSTANCING
  mm=modelMatrix*instanceMatrix;
  #endif
  vec4 w=mm*vec4(0.,0.,0.,1.);w.xyz+=vec3(cos(sudutQ),0.,-sin(sudutQ))*p.x+normalize(mm[1].xyz)*p.y;vec4 mvPosition=viewMatrix*w;float ds=(bhg>2.5?(arm.w<.45?1.5:3.5):bhg)+(hantu>0.?6.:0.)+ddk*max(0.,.32-q.y)*4.;if(isOrthographic)mvPosition.z+=.003*ds;else mvPosition.xyz*=1.-.0011*ds;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;
const POTONG = `if(pt>2.5){if(vw>.5&&vw<1.5||(pt<3.5?ang1<.03:ang2<.03))discard;if(pt<3.5?v.x>tepiL(3.,v.y)+.008:v.x<tepiL(4.,v.y)-.008)discard;float zx=pt<3.5?-1.:1.;if(v.y<arm.w-.08&&abs(v.x-tepiL(pt,v.y))<.05*gs&&LA(v.x+zx*.045)<.3)discard;}else if(pt>1.5){if(v.y<cut.x)discard;if((vw<.5||vw>1.5)&&v.y>arm.z-.045&&(ang1>=.03&&v.y<arm.w-.03*(1.-smoothstep(.6,1.2,ang1))&&v.x<tepiL(3.,v.y)-.004||ang2>=.03&&v.y<arm.w-.03*(1.-smoothstep(.6,1.2,ang2))&&v.x>tepiL(4.,v.y)+.004))discard;if((vw<.5||vw>1.5)&&v.y<arm.w-.08&&v.y>arm.z-.06){float zx=v.x<.5?1.:-1.;if((zx>0.?ang1:ang2)>=.03&&abs(v.x-tepiL(3.5-zx*.5,v.y))<.06*gs&&LA(v.x+zx*.05)<.3)discard;}}else{if(v.y>cut.x+(kd<.5?.004:kd<1.5?.05:.006))discard;if(v.y>cut.x&&(v.x<cut.z+.015||v.x>cut.w-.015))discard;if(vw<.5||vw>1.5){if(v.y>arm.z-.045&&(ang1>=.03&&v.x<tepiL(3.,v.y)-.004||ang2>=.03&&v.x>tepiL(4.,v.y)+.004))discard;if(pt<.5?v.x>cut.y:v.x<=cut.y)discard;}}`;
const PW_ = 'varying vec2 v;varying float pt;uniform float vw,kd,ang1,ang2,sel,gs;uniform vec4 cut,arm;uniform sampler2D map;uniform float gL[24],gR[24];float tepiL(float n,float y){float k=clamp((y-arm.z+.045)/(arm.w-arm.z+.045),0.,1.)*23.;int i=int(min(k,22.));float f=k-float(i);return n<3.5?mix(gL[i],gL[i+1],f):mix(gR[i],gR[i+1],f);}float LA(float x){return texture2D(map,vec2((clamp(x,.004,.996)+sel)/3.,v.y)).a;}', AMBIL = 'vec4 c=texture2D(map,vec2((clamp(v.x,.004,.996)+sel)/3.,v.y));';
// nada: songsangan ACES (lihat grafik.js), supaya warna akhir di skrin sama dengan lukisan walaupun melalui gred warna
const FW = `#include <common>
#include <fog_pars_fragment>
${PW_}uniform float songsang,kelip,dedah,hantu;uniform vec4 mt1,mt2;uniform vec3 kulit,cahaya;
vec3 balikACES(vec3 y){y=mat3(.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118)*y;y=clamp(y,0.,.96);vec3 a=.983729*y-1.,b=.4329510*y-.0245786,c=.238081*y+.000090537;vec3 x=(-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a);return max(mat3(1.76474,-.147028,-.0363368,-.675778,1.160252,-.162437,-.0889640,-.0132240,1.198773)*x,0.);}
void kelopak(inout vec3 c,vec4 m){vec2 d=(v-m.xy)/(m.zw*vec2(1.28,1.2));float r=dot(d,d);if(r<1.){c=mix(c,kulit,smoothstep(1.,.86,r));vec2 e=(v-m.xy)/m.zw;float g=abs(e.y+.35-e.x*e.x*.42);c=mix(c,vec3(.17,.08,.07),smoothstep(.2,.1,g)*step(abs(e.x),1.));}}
void main(){${POTONG}${AMBIL}if(c.a<.3)discard;c.rgb/=max(c.a,.001);if(kelip>.5&&vw<.5){kelopak(c.rgb,mt1);kelopak(c.rgb,mt2);}
  vec3 k=pow(c.rgb,vec3(2.2))*cahaya;if(songsang>.5)k=balikACES(min(k*.96,vec3(.86)))/dedah*.6;gl_FragColor=vec4(k,smoothstep(.3,.8,c.a)*(hantu>0.?hantu:1.));
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
const FB = `#include <packing>
${PW_}void main(){${POTONG}${AMBIL}if(c.a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`;
const SQM = { value: 0 }, CAHAYA_W = { value: new T.Color(1, 1, 1) };
function bahanW(c, L) { const k = kainT(c), j = c.jubah, n = v => ({ value: v }), u = { ...T.UniformsUtils.clone(T.UniformsLib.fog), map: n(k.t), vw: n(0), sel: n(0), gs: n(LANGKAH[c.id] && !LANGKAH[c.id].a ? 0 : 1), dir: n(L.s), kd: n(j ? 2 : LABUH.has(c.id) ? 2 : SARUNG.has(c.id) ? 1 : 0), asp: n(L.w / HT), wh: n(TINGGI_W * (LANGKAH[c.id] ? 1.028 : 1)), cut: n(new T.Vector4()), arm: n(new T.Vector4()), gL: n(new Float32Array(24)), gR: n(new Float32Array(24)), mt1: n(new T.Vector4(...L.mata[0])), mt2: n(new T.Vector4(...L.mata[1])), kulit: n(new T.Vector3(...L.kulit.map(v => v / 255))), cahaya: CAHAYA_W, sudutQ: n(0), songsang: n(0), dedah: n(1) }; for (const q of ['am', 'rn', 'ph', 'br', 'balik', 'tb', 'th', 'ddk', 'kyh', 'ang1', 'ang2', 'lmb', 'condong', 'tdk', 'cdg', 'kelip', 'hantu']) u[q] = n(0);
  const m = new T.ShaderMaterial({ uniforms: u, vertexShader: '#include <common>\n#include <fog_pars_vertex>\n' + VW, fragmentShader: FW, transparent: true, side: T.DoubleSide, fog: true, toneMapped: false }), d = new T.ShaderMaterial({ uniforms: { ...u, sudutQ: SQM }, vertexShader: '#include <common>\n#include <fog_pars_vertex>\n' + VW, fragmentShader: FB, side: T.DoubleSide }); return { m, d, u, k }; }
function paparW(u, c, L, sel) { const S_ = SENDI[c.id], f = S_[sel === 2 ? 2 : 0], s = S_[1], kd = u.kd.value, bh = kd > 1 ? c.jubah ? .085 : f[0] : f[0]; u.vw.value = u.sel.value = sel; const g = LENGAN[c.id], bahu = g[0];
  if (sel === 1) { u.cut.value.set(kd ? bh : .165, .5, kd > 1 ? s[0] : s[2], kd > 1 ? s[1] : s[3]); u.arm.value.set((s[4] + s[5]) / 2 - L.s * .035, 0, f[2] - .01, .47); } else { u.cut.value.set(bh, f[1], f[5], f[6]); u.arm.value.set(f[3], f[4], f[2], bahu); u.gL.value.set(g[1 + sel]); u.gR.value.set(g[2 + sel]);
    if (c.jubah && LELAKI.has(c.id)) { const t = (f[3] + f[4]) / 2, l = (f[4] - f[3] - .07) / 2; for (let i = 0; i < 24; i++) { const y = f[2] - .045 + (bahu - f[2] + .045) * i / 23; if (y > .385) break; const z = l * (.8 + .22 * Math.min(1, (.37 - y) / .28)) + .024; u.gL.value[i] = Math.min(u.gL.value[i], t - z); u.gR.value[i] = Math.max(u.gR.value[i], t + z); } } } }
const BEDA = ['vw', 'sel', 'balik', 'cut', 'arm', 'gL', 'gR', 'tb', 'th', 'condong', 'sudutQ']; // nilai paparan lama yang dipudarkan perlahan supaya pusingan tidak melompat
// pilih paparan (depan, sisi, belakang) ikut arah badan dan kedudukan kamera, kemudian putar kepingan menghadap kamera
const vA = new T.Vector3();
function hadap(q, hd, cam) { const u = q.u, e = cam.matrixWorld.elements, or = cam.isOrthographicCamera; vA.set(e[12] - q.x, 0, e[14] - q.z); const ke = or ? Math.atan2(e[8], e[10]) : Math.atan2(vA.x, vA.z), K_ = or ? 'cb' : 'ca'; u.sudutQ.value = ke; const h = sdt(hd - ke); let a = q[K_] == null ? 9 : sdt(h - q[K_]);
  if (Math.abs(a) > .92) {
    if (Math.abs(a) < 1.35 && !or && q.h && q.pd <= 0 && !q.h.visible && (q.mahu = (q.mahu || 0) + 1) < 4) a = Math.max(-1.05, Math.min(1.05, a)); // tunggu satu bingkai supaya paparan lama sempat dipudarkan
    else { if (!or && q.h?.visible && q.pd <= 0) { for (const z of BEDA) { const v = u[z].value, w = q.hu[z]; v.isVector4 ? w.value.copy(v) : v.length ? w.value.set(v) : w.value = v; } q.pd = .1; } if (!or) q.mahu = 0; q[K_] = Math.round(h / (Math.PI / 2)) * Math.PI / 2; a = sdt(h - q[K_]); } }
  const n = Math.round(q[K_] / (Math.PI / 2)), sel = n === 0 ? 0 : Math.abs(n) === 2 ? 2 : 1; u.balik.value = sel === 1 && n !== q.L.s ? 1 : 0; paparW(u, q.c, q.L, sel);
  const cl = v => Math.max(-.95, Math.min(.95, v)), fs = u.balik.value ? -1 : 1; u.tb.value = cl(a) * fs; u.th.value = cl(a + (q.toleh || 0)) * fs; u.condong.value = (q.miring || 0) * fs * (sel === 2 ? -1 : 1); }
const sebelumW = q => (r, s, cam) => { siapK(q.k); const e = q.o.matrixWorld.elements; q.x = e[12]; q.z = e[14]; hadap(q, Math.atan2(e[8], e[10]), cam); const sr = r.getRenderTarget(); q.u.songsang.value = sr ? 1 : 0; q.u.dedah.value = r.toneMappingExposure; q.m.uniformsNeedUpdate = true; };
const bayangW = q => (r, ob, cam, sc, g, bd) => { siapK(q.k); const e = q.o.matrixWorld.elements; q.x = e[12]; q.z = e[14]; hadap(q, q.hd ?? Math.atan2(e[8], e[10]), sc); SQM.value = q.u.sudutQ.value; bd.uniformsNeedUpdate = true; };
// ---------- melangkah: 12 bingkai lukisan bagi setiap arah (45 darjah). Kepala diambil daripada satu lukisan, jadi muka tidak pernah berubah ketika berjalan ----------
const GEO_L = (() => { const g = new T.PlaneGeometry(1, 1, 12, 20); g.translate(.5, .5, 0); g.boundingSphere = new T.Sphere(new T.Vector3(0, TINGGI_W / 2, 0), 1.25); return g; })(), HX = [2000, 3008, 250, 448, 264];
const VL = `varying vec2 v;uniform float sudutQ,wh,asp,tb,th,condong,cdg,am,rn,ph,br,hdp;uniform vec4 sA;
float turn(float x,float y){float hw=smoothstep(.45,.58,y),a=mix(tb,th,hw),R=asp*mix(.26,.4,hw),t=clamp(x/R,-1.,1.);return x*mix(1.,cos(a),mix(.62,.34,hw))+R*mix(.42,.5,hw)*(1.-t*t-.42)*sin(a);}
vec2 rot(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return c+vec2(k*p.x-s*p.y,s*p.x+k*p.y);}
void main(){v=position.xy;vec2 p=vec2((v.x-.5)*asp,v.y);float hd=smoothstep(.48,.62,v.y),up=smoothstep(.2,.5,v.y),id=1.-am;
  p.y+=id*.0055*sin(br)*up;p.x+=id*.006*sin(br*.37)*up;p=rot(p,vec2(0.,.55),id*.018*sin(br*.43+1.)*hd+am*(1.-abs(hdp))*.022*sin(ph)*hd);
  p=rot(p,vec2(0.,.55),-hdp*(.025*sin(ph*2.+.6)*am+.05*rn)*hd);p=rot(p,vec2(0.),hdp*(.03+.13*rn)*am+condong);p.y+=rn*am*.03*abs(cos(ph))-(sA.w-.0155);p.x=turn(p.x,v.y);p*=wh;
  mat4 mm=modelMatrix;vec4 w=mm*vec4(0.,0.,0.,1.);w.xyz+=vec3(cos(sudutQ),0.,-sin(sudutQ))*p.x+normalize(mm[1].xyz)*p.y;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;
const PL = `varying vec2 v;uniform sampler2D map;uniform float yn;uniform vec4 sA;
vec2 sel(vec4 s,out float u){u=clamp(s.z>.5?1.-v.x:v.x,.006,.994);float y=clamp(v.y,.003,.997),j,t;if(s.y<0.||v.y>yn){j=s.x+(s.y<0.?5.:0.);t=2112.+(floor(j/8.)+1.)*448.;}else{j=s.x*12.+s.y;t=(floor(j/8.)+1.)*264.;}return vec2((mod(j,8.)+u)*250./2000.,1.-(t-y*448.)/3008.);}`;
const FL = `#include <common>
#include <fog_pars_fragment>
${PL}uniform sampler2D tpg;uniform float campur,songsang,kelip,dedah,pudar,lel,corak,kot;uniform vec4 sB,mt1,mt2,cT,cB,cK,cL,cS,cA,cI,ruj;uniform vec3 kulit,cahaya,tgh;
vec3 balikACES(vec3 y){y=mat3(.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118)*y;y=clamp(y,0.,.96);vec3 a=.983729*y-1.,b=.4329510*y-.0245786,c=.238081*y+.000090537;vec3 x=(-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a);return max(mat3(1.76474,-.147028,-.0363368,-.675778,1.160252,-.162437,-.0889640,-.0132240,1.198773)*x,0.);}
void kelopak(inout vec3 c,vec4 m,float u){if(m.z<=0.)return;vec2 q=vec2(u,v.y),d=(q-m.xy)/(m.zw*vec2(1.2,1.2));float r=dot(d,d);if(r<1.){c=mix(c,kulit,smoothstep(1.,.86,r));vec2 e=(q-m.xy)/m.zw;float g=abs(e.y+.35-e.x*e.x*.42);c=mix(c,vec3(.17,.08,.07),smoothstep(.2,.1,g)*step(abs(e.x),1.));}}
float bunga(vec2 p){p*=vec2(15.,27.);if(mod(floor(p.y),2.)>.5)p.x+=.5;p=fract(p)-.5;float r=length(p),t=atan(p.y,p.x+1e-5);return r<.1?2.:r<.3+.08*cos(t*5.)?1.:0.;}
vec3 hias(vec3 k,float q,float d,float u){float y=v.y;if(q<1.5||lel<.5){if(corak>.5&&corak<1.5){float b=bunga(vec2(u,y));if(b>1.5)k=vec3(.98,.8,.35);else if(b>.5)k=mix(k,vec3(1.),.5);}if(corak>1.5&&fract(y*22.)<.22)k=mix(k,vec3(.98,.84,.47),.55);}
  if(d>2.5)return k;float t=u-(d<.5?tgh.x:d<1.5?tgh.y:tgh.z);if(q<1.5&&y>.37){if(kot>.5&&abs(t)<(y-.38)*.42)k=vec3(.965,.97,.985);if(cI.a>.5&&abs(t)<.013+max(0.,.5-y)*.09&&y>(kot>.5?.39:.375)&&y<.555)k=cI.rgb;}
  if(cA.a>.5&&y>.1&&y<.43){float e=d>1.5?.47-u:.165-abs(t);if(e>0.)k=e<.008||y>.422?mix(cA.rgb,vec3(.16,.1,.08),.5):cA.rgb;}return k;}
vec2 gx,gy;vec4 satu(vec4 s){float u;vec2 q=sel(s,u);vec4 c=texture2DGradEXT(map,q,gx,gy);if(c.a<.02)return vec4(0.);vec3 a=c.rgb/c.a,m=texture2D(tpg,q).rgb;
  if(m.r+m.g+m.b>.2){float rn=min(m.r,m.g)*(1.-m.b),sp=min(m.r,m.b)*(1.-m.g),lc=min(m.g,m.b)*(1.-m.r),l=dot(a,vec3(.3,.59,.11)),g=l<.14?.25:9.;vec3 w=a;
    #define KN(cc,f,r) if(cc.a>.5)w=mix(w,min(r,vec3(1.)),smoothstep(.25,.7,f));
    KN(cT,m.r-rn-(lel>.5?sp:0.),cT.rgb*(lel>.5?.74+min(.26,l*1.34):min(min(1.12,l/.965),g)))
    KN(cB,m.g-rn-lc,hias(cB.rgb,1.,s.x,u)*min(min(1.12,l/.965),g))
    KN(cK,m.b-sp-lc,hias(cK.rgb,2.,s.x,u)*min(min(1.12,l/ruj.x),g))
    KN(cL,rn,cL.rgb*min(min(1.12,l/ruj.y),g))
    KN(cS,sp,cS.rgb*min(min(1.12,l/.5),g))
    vec4 z=lel>.5?cB:cT.a>.5?cT:vec4(.945,.95,.98,cB.a);if(z.a>.5)w=mix(w,z.rgb*.985,smoothstep(.3,.7,lel>.5?lc:sp));a=w;}
  if(kelip>.5){kelopak(a,mt1,u);kelopak(a,mt2,u);}return vec4(a*c.a,c.a);}
void main(){gx=dFdx(v)*vec2(.125,.14894);gy=dFdy(v)*vec2(.125,.14894);vec4 c=satu(sA);if(campur>.01)c=mix(c,satu(sB),campur);if(c.a<.3)discard;c.rgb/=c.a;vec3 k=pow(c.rgb,vec3(2.2))*cahaya;if(songsang>.5)k=balikACES(min(k*.96,vec3(.86)))/dedah*.6;gl_FragColor=vec4(k,smoothstep(.3,.8,c.a)*pudar);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
const FLB = `#include <packing>
${PL}void main(){float u;if(texture2D(map,sel(sA,u)).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`;
// satu helaian bagi setiap lukisan asas, dikongsi oleh semua orang; warna pakaian dikira dalam pelorek. Peranti kecil memakai helaian yang dikecilkan.
const HTX = {}, kecilH = (navigator.deviceMemory || 8) <= 4 ? .6 : 1;
function isiH(id) { if (!HELAI[id]) return; HTX[id].forEach((t, i) => { let g = HELAI[id][i]; if (!g) return; if (!i && kecilH < 1) { const c = document.createElement('canvas'); c.width = g.width * kecilH; c.height = g.height * kecilH; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, c.width, c.height); g = c; } t.image = g; t.needsUpdate = true; }); }
function helaiT(id) { if (!HTX[id]) { HTX[id] = [0, 1].map(i => { const t = new T.Texture(); t.colorSpace = T.NoColorSpace; t.premultiplyAlpha = !i; t.generateMipmaps = !i; t.minFilter = i ? T.LinearFilter : T.LinearMipmapLinearFilter; t.anisotropy = i ? 1 : 2; return t; }); isiH(id); } muatL(id); return HTX[id]; }
mukaSiap.then(() => { for (const k in HTX) isiH(k); });
// helaian guru berada dalam fail berasingan (js/watak-*.js) dan dimuatkan hanya apabila guru itu muncul. Sementara menunggu, lukisan bersendi dipaparkan.
const MUATL = {};
function muatL(id) { if (MUATL[id] || LANGKAH[id].a) return; MUATL[id] = 1; const s = document.createElement('script'); s.src = 'js/watak-' + id + '.js'; s.onerror = () => { s.remove(); setTimeout(() => { MUATL[id] = 0; }, 15000); }; document.head.appendChild(s); }
function langkahSiap(id, a) { muatI(a).then(i => { if (!i) return; HELAI[id] = [i, null]; if (HTX[id]) isiH(id); }); }
const w4 = v => { if (v == null) return new T.Vector4(0, 0, 0, 0); const c = rgb(v); return new T.Vector4(c[0] / 255, c[1] / 255, c[2] / 255, 1); };
function bahanL(c) { const K_ = LANGKAH[c.id], L = LUKISAN[c.id], h = helaiT(c.id), n = v => ({ value: v }), j = RUJ[c.id] || RUJ[11], V4 = () => new T.Vector4(0, 0, 0, 0), u = { ...T.UniformsUtils.clone(T.UniformsLib.fog), map: n(h[0]), tpg: n(h[1]), yn: n(K_.y), asp: n(HX[2] / HX[3]), wh: n(TINGGI_W * 1.028), sA: n(V4()), sB: n(V4()), mt1: n(V4()), mt2: n(V4()), cT: n(w4(c.t)), cB: n(w4(c.b)), cK: n(w4(c.k)), cL: n(w4(c.l)), cS: n(w4(c.s)), cA: n(w4(c.ap)), cI: n(w4(c.tali)), ruj: n(new T.Vector4(j[2], j[3], 0, 0)), kulit: n(new T.Vector3(...L.kulit.map(v => v / 255))), tgh: n(new T.Vector3(...(TGH[c.id] || TGH[11]))), cahaya: CAHAYA_W, lel: n(+(c.id > 11)), corak: n(c.corak || 0), kot: n(+!!c.kot), pudar: n(1), dedah: n(1) }; for (const q of ['sudutQ', 'tb', 'th', 'condong', 'cdg', 'am', 'rn', 'ph', 'br', 'hdp', 'campur', 'songsang', 'kelip']) u[q] = n(0);
  const vs = '#include <common>\n#include <fog_pars_vertex>\n' + VL, m = new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: FL, transparent: true, side: T.DoubleSide, fog: true, toneMapped: false }), ud = { ...u, sA: n(V4()), sudutQ: n(0), tb: n(0), th: n(0), hdp: n(0) }; return { m, u, ud, d: new T.ShaderMaterial({ uniforms: ud, vertexShader: vs, fragmentShader: FLB, side: T.DoubleSide }) }; }
// bingkai ikut rentak langkah: lukisan asal memegang masa paling lama, bingkai perantaraan melicinkannya
const bingkaiL = f => { const s = (f / 6.28318 % 1 + 1) % 1 * 4, i = Math.floor(s), t = s - i; return (i * 3 + (t < .14 ? 0 : t < .5 ? 1 : t < .86 ? 2 : 3)) % 12; };
function arahL(u, q, n, bk, a) { const d = Math.abs(n), o = LANGKAH[q.c.id].o; u.sA.value.set(d, bk, n > 0 ? 1 : 0, bk < 0 ? .0155 : o[d][bk]); u.hdp.value = [0, .7, 1, .7, 0][d] * (n > 0 ? -1 : 1); u.tb.value = a; u.th.value = Math.max(-.8, Math.min(.8, a + (q.toleh || 0))); }
function hadapL(q, hd, cam) { const l = q.l, u = l.u, e = cam.matrixWorld.elements, ke = cam.isOrthographicCamera ? Math.atan2(e[8], e[10]) : Math.atan2(e[12] - q.x, e[14] - q.z); u.sudutQ.value = ke; const h = sdt(hd - ke); let a = l.n == null ? 9 : sdt(h - l.n * Math.PI / 4), bk = l.jalan ? bingkaiL(u.ph.value) : -1;
  if (Math.abs(a) > .47 || l.bk < 0 !== bk < 0) { if (l.n != null && l.lama) { u.sB.value.copy(l.lama); l.pd = .045; } if (Math.abs(a) > .47) { l.n = Math.round(h / (Math.PI / 4)); if (l.n === -4) l.n = 4; a = sdt(h - l.n * Math.PI / 4); } }
  l.bk = bk; u.campur.value = Math.max(0, l.pd / .045); arahL(u, q, l.n, bk, a); if (Math.abs(l.n) === 4) u.sA.value.z = 0; l.lama = (l.lama || new T.Vector4()).copy(u.sA.value); u.condong.value = q.miring || 0; const m = LANGKAH[q.c.id].mt[Math.abs(l.n)]; m ? u.mt1.value.set(...m[0]) : u.mt1.value.set(0, 0, 0, 0); m?.[1] ? u.mt2.value.set(...m[1]) : u.mt2.value.set(0, 0, 0, 0); }
const sebelumL = q => (r, s, cam) => { const e = q.o.matrixWorld.elements, u = q.l.u; q.x = e[12]; q.z = e[14]; hadapL(q, Math.atan2(e[8], e[10]), cam); u.songsang.value = r.getRenderTarget() ? 1 : 0; u.dedah.value = r.toneMappingExposure; q.l.m.uniformsNeedUpdate = true; };
const bayangL = q => (r, ob, cam, sc, g, bd) => { const e = q.o.matrixWorld.elements, c = sc.matrixWorld.elements, u = q.l.ud, ke = Math.atan2(c[8], c[10]), h = sdt(Math.atan2(e[8], e[10]) - ke); let n = Math.round(h / (Math.PI / 4)); u.sudutQ.value = ke; arahL(u, q, n, q.l.jalan ? bingkaiL(u.ph.value) : -1, sdt(h - n * Math.PI / 4)); bd.uniformsNeedUpdate = true; };
// pakaian lama (warna baju, tudung, kot) dipadankan dengan lukisan yang paling hampir
const gelapW = (h, f = .55) => rgb(h).reduce((a, v) => a << 8 | Math.round(v * f), 0), CRK = { 7: 1, 2: 2 };
// guru kekal memakai lukisan guru asal (1-9), bukan lukisan pelajar
function padanGuru(c, h) { if (c.w) return { id: [6, 7, 4][+c.muka.slice(-1) % 3], ...h }; if (h.jubah) return { id: 2, b: c.baju, ...h }; if (c.gaya === 'kot') return { id: 8, b: c.baju, k: c.baju, ...h }; return c.sinjang ? { id: 2, b: c.baju, ...(c.sinjang === 8 ? {} : { k: { 4: 0x5f86c9, 5: 0xb5423f, 6: 0x3f8f5f }[c.sinjang], petak: 1 }), ...h } : { id: 5, ...h }; }
function padan(c) { if (c.id) return c; const h = c.jubah ? { jubah: 1 } : {}; if (c.guru) return padanGuru(c, h); const tdk = c.topi === 'kopiah' ? { t: 0xf6f7fb } : typeof c.topi === 'number' ? { t: c.topi } : {}, x = { ...(c.corakB ? { corak: CRK[c.corakB] || 1 } : {}), ...(c.ap != null ? { ap: c.ap } : {}), ...h };
  if (c.w) return { id: 11, t: c.tudung, b: c.baju, k: c.kain ?? c.bawah ?? c.baju, l: c.lace ?? gelapW(c.baju, .7), ...x };
  if (c.gaya === 'kot') return { id: 12, b: c.baju, k: c.bawah ?? c.baju, l: c.baju, kot: 1, tali: c.tali ?? 0x23407c, ...tdk, ...x };
  if (c.gaya === 'kemeja') return { id: 12, b: c.baju, k: c.bawah ?? 0x55585c, l: gelapW(c.baju, .8), ...(c.tali != null ? { tali: c.tali } : {}), ...tdk, ...x };
  if (c.sinjang) return { id: 13, b: c.baju, k: c.bawah ?? c.baju, ...(c.sinjang === 8 ? {} : { s: { 4: 0x4f78c4, 5: 0xb5423f, 6: 0x3f8f5f }[c.sinjang] }), ...tdk, ...x };
  return { id: 12, b: c.baju, k: c.bawah ?? c.baju, l: gelapW(c.baju, .78), ...tdk, ...x }; }
function insan(c0) {
  const c = padan(c0), L = LUKISAN[c.id], o = new T.Group(), b = bahanW(c, L), m = new T.Mesh(GEO_W, b.m); m.customDepthMaterial = b.d; m.castShadow = true; m.renderOrder = 1; o.add(m);
  { const s = new T.Mesh(bayangG, BYG); s.position.y = .035; o.add(s); }
  const j = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; }, bd = j(o, 0, .5, 0), tg = j(o, -.42, 1.3, .12);
  const q = { ...b, o, c, L, ca: null, x: 0, z: 0 }; if (LANGKAH[c.id]) { const l = q.l = { ...bahanL(c), n: null, pd: 0, bk: -1 }; l.o = new T.Mesh(GEO_L, l.m); l.o.customDepthMaterial = l.d; l.o.castShadow = true; l.o.renderOrder = 1; l.o.onBeforeRender = sebelumL(q); l.o.onBeforeShadow = bayangL(q); o.add(l.o); pilihL(q, !c.jubah && !!HELAI[c.id]); } m.onBeforeRender = sebelumW(q); m.onBeforeShadow = bayangW(q); paparW(b.u, c, L, 0);
  { const hu = { ...b.u, hantu: { value: 1 } }; for (const z of BEDA) { const v = b.u[z].value; hu[z] = { value: v.isVector4 ? v.clone() : v.length ? v.slice() : v }; } const h = new T.Mesh(GEO_W, new T.ShaderMaterial({ uniforms: hu, vertexShader: b.m.vertexShader, fragmentShader: b.m.fragmentShader, transparent: true, depthWrite: false, side: T.DoubleSide, fog: true, toneMapped: false })); h.renderOrder = 2; h.visible = false; h.onBeforeRender = () => { h.material.uniformsNeedUpdate = true; }; o.add(h); q.h = h; q.hu = hu; q.pd = 0; }
  o.userData = { q, c: c0, bd, siku: [tg], w: !LELAKI.has(c.id), mesh: m, f: Math.random() * 6, k: 1 + Math.random() * 4, t: Math.random() * 9, v: 0, av: 0, am: 0, lt: 0, lk: 0, tl: 0, l1: 0, l2: 0, dd: 0 }; return o;
}
// lukisan melangkah untuk berdiri dan berjalan; lukisan bersendi hanya apabila duduk, mengangkat tangan, berjubah atau bertopi keledar
function pilihL(q, y) { if (q.pakaiL === y) return; q.pakaiL = y; q.l.o.visible = y; q.l.pd = 0; q.l.n = null; q.o.children[0].visible = !y; if (!y) { q.ca = null; q.pd = 0; q.mahu = 0; if (q.h) q.h.visible = false; } }
// tukar pakaian seketika (topi keledar)
const tukarKain = (o, x) => { const q = o.userData.q, k = kainT({ ...q.c, ...x }); q.k = k; q.u.map.value = k.t; };
// putar(kadar, beza sudut, dt): kadar pusingan yang memecut dan membrek dengan lembut
const putar = (w, d, dt, maks = 8) => w + (Math.max(-maks, Math.min(maks, d * 7.5)) - w) * Math.min(1, dt * 13);
// gerak(o, dt, laju, aksi): berdiri bernafas, berjalan, berlari, 'tabik' melambai, 'terima' berjabat, 'julang' angkat trofi, 'duduk', 'kayuh', 'baca', 'hafal', 'cakap'
function gerak(o, dt, v = 0, aksi) {
  const u = o.userData, q = u.q, U = q.u, had = (a, b) => Math.max(-b, Math.min(b, a)), L1 = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), dd = aksi === 'duduk' || aksi === 'baca' || aksi === 'hafal', ky = aksi === 'kayuh', ry = o.rotation.y; dt = Math.max(0, dt); u.t += dt;
  let d = ry - (u.ry ?? ry); d = sdt(d); u.ry = ry; if (Math.abs(d) > 1.2 || !dt) d = 0; u.av = L1(u.av, had(dt ? d / dt : 0, 9), 10); u.v = L1(u.v, v, 10); v = u.v; const av = dd || ky ? 0 : u.av, pusing = v < 1.2 ? Math.min(1, Math.abs(av) / 3) * .45 : 0;
  u.am = L1(u.am, dd || ky ? 0 : Math.max(Math.min(1, v * .36), pusing), 11); u.f = (u.f + (ky ? 5.2 + v : v * (v > 7 ? 2.05 : v < 3 ? 3.3 : 2.75) + pusing * 14) * dt) % 6.28318;
  U.am.value = u.am; U.rn.value = Math.max(0, Math.min(1, (v - 5.8) / 3.4)); U.ph.value = u.f; U.br.value = u.t * 2.1; u.dd = L1(u.dd, dd || ky ? 1 : 0, u.dd0 ? 9 : 1e4); u.dd0 = 1; U.ddk.value = u.dd; U.kyh.value = ky ? 1 : 0;
  u.lt -= dt; if (u.lt < 0) { u.lt = 1.6 + Math.random() * 3.4; u.lk = aksi || Math.random() < .35 ? 0 : (Math.random() - .5) * .7; } // sesekali memandang ke tempat lain
  u.tl = L1(u.tl, had(av * .11, .5) + (v < .4 && !aksi ? u.lk : 0), 7); q.toleh = u.tl; q.miring = had(av * v * .006, .1);
  const a1 = { tabik: 2.05, julang: 2.1, terima: 1, cakap: .45 + Math.sin(u.t * 2.3) * .2 }[q.c.id === 15 ? '' : aksi] || 0, a2 = { julang: 2.15 + Math.sin(u.t * 5) * .12, cakap: .35 + Math.sin(u.t * 1.9 + 2) * .2 }[q.c.id === 15 ? '' : aksi] || 0; u.l1 = L1(u.l1, a1, 9); u.l2 = L1(u.l2, a2, 9); U.ang1.value = u.l1; U.ang2.value = u.l2; U.lmb.value = aksi === 'tabik' ? Math.sin(u.t * 8.5) * .3 : 0;
  U.tdk.value = L1(U.tdk.value, aksi === 'baca' ? .16 : aksi === 'hafal' ? .05 + Math.sin(u.t * 2.1) * .06 : aksi === 'tabik' ? .06 : 0, 8); U.cdg.value = L1(U.cdg.value, ky ? .2 : 0, 8);
  if (q.l) { const l = q.l, w = l.u; pilihL(q, !(!HELAI[q.c.id] || q.c.jubah || q.k.c.helm != null || dd || ky || u.dd > .03 || a1 || a2 || u.l1 > .04 || u.l2 > .04)); l.jalan = l.jalan ? u.am > .16 : u.am > .24; w.am.value = u.am; w.rn.value = U.rn.value; w.ph.value = u.f; w.br.value = U.br.value; if (l.pd > 0) l.pd -= dt; if (q.pakaiL) q.pd = 0; }
  if (q.pakaiL) q.h.visible = false; else if (q.pd > 0) { q.hu.hantu.value = Math.max(.001, q.pd / .1); q.pd -= dt; q.h.visible = true; } else q.h.visible = q.mahu > 0;
  u.k -= dt; if (u.k < 0) u.k = 2 + Math.random() * 4; U.kelip.value = u.k < .13 ? 1 : 0; if (q.l) q.l.u.kelip.value = U.kelip.value;
}
// lace pelajar: ungu, biru, kelabu, perang. Hanya warna lace yang berbeza; l4 dan l5 berbaju cara Melayu putih dan biru.
const LACE = [0x9b7fd0, 0x3f7fca, 0x8d939c, 0x7d4a34], WATAK = {}; LACE.forEach((l, i) => { WATAK['l' + i] = i === 3 ? { id: 12 } : { id: 12, l }; WATAK['p' + i] = i ? { id: 11, l } : { id: 11 }; if (i === 1) WATAK.l4 = { id: 13 }; if (i === 3) WATAK.l5 = { id: 13, b: 0x7cc0ee, k: 0x7cc0ee }; });
const SONGKET = { biru: 4, merah: 5, hijau: 6, petak: 8 };
const guruL = (i, baju, sinjang) => ({ muka: 'm' + i, baju, bawah: baju, sinjang: SONGKET[sinjang], guru: 1 }), guruP = (i, baju, tudung, x = {}) => ({ w: 1, guru: 1, muka: 'w' + i, baju, bawah: baju, tudung, ...x });
const lelaki = (i, baju, x = {}) => ({ muka: 'm' + i, baju, bawah: 0x55585c, ...x }), wanita = (i, baju, tudung, x = {}) => ({ w: 1, muka: 'w' + i, baju, bawah: baju, tudung, ...x });
const GURU = { biru: { id: 1 }, putih: { id: 2 }, kotHitam: { id: 9 }, kotPetak: { id: 8 }, merah: { id: 4, w: 1 }, hijau: { id: 3 }, krim: { id: 6, w: 1 }, kurta: { id: 5 }, batik: { id: 7, w: 1 } }; // guru daripada lukisan asal
for (const k in GURU) GURU[k].muka = (GURU[k].w ? 'w' : 'm') + { biru: 0, putih: 0, kotHitam: 1, kotPetak: 4, merah: 2, hijau: 2, krim: 0, kurta: 3, batik: 1 }[k];
// ---------- hadirin konvokesyen: guru-guru yang sama, duduk, satu lukisan bagi setiap rupa ----------
const TETAMU = [[GURU.biru, GURU.hijau, GURU.kurta, GURU.kotHitam], [GURU.krim, GURU.merah, GURU.batik, guruP(2, 0x7d62b0, 0xe9e0f7)]];
const KERUSI = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) for (const s of [-1, 1]) KERUSI.push([s * (3.4 + k * 1.7), -20 + r * 3.4, s > 0 ? 1 : 0, (k + r * 3) % 4, r * 1.7 + k * 2.3 + s]); // [x, z, sisi lelaki atau perempuan, rupa, rentak]
function hadirin() {
  const g = new T.Group(); g.userData.im = []; TETAMU.forEach((b, s) => b.forEach((c0, i) => { const c = padan(c0), L = LUKISAN[c.id], d = KERUSI.filter(k => k[2] === s && k[3] === i), w = bahanW(c, L), m = new T.InstancedMesh(GEO_W, w.m, d.length); m.customDepthMaterial = w.d; m.castShadow = MUTU.t > 2; m.frustumCulled = false; m.renderOrder = 1; w.u.ddk.value = 1; const q = { ...w, o: g, c, L, hd: Math.PI, ca: null }; m.onBeforeShadow = bayangW(q); paparW(w.u, c, L, 0);
    m.onBeforeRender = (r, sc, cam) => { siapK(q.k); const e = g.matrixWorld.elements; q.x = e[12] + (s ? 6 : -6); q.z = e[14] - 15; hadap(q, Math.PI, cam); q.u.songsang.value = r.getRenderTarget() ? 1 : 0; q.u.dedah.value = r.toneMappingExposure; q.m.uniformsNeedUpdate = true; }; g.add(m); g.userData.im.push([m, d, w.u, i]); })); sorakH(g, 0, false); return g;
}
function sorakH(g, t, sorak) { for (const [m, d, u, n] of g.userData.im) { d.forEach(([x, z, , , f], i) => { SP.position.set(x, G - .02 + (sorak ? Math.max(0, Math.sin(t * 7 + f)) * .07 : 0), z + .02); SP.rotation.set(0, 0, 0); SP.scale.setScalar(1); SP.updateMatrix(); m.setMatrixAt(i, SP.matrix); }); m.instanceMatrix.needsUpdate = true; u.br.value = t * 2 + n; u.ang1.value = u.ang2.value = sorak ? 2.2 + Math.sin(t * 6 + n) * .2 : 0; } }
