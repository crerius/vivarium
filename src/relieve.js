// Terreno en WebGL: relieve iluminado, agua animada, bosques, dunas, nieve y lava dibujados por la GPU.
import { MW, MH } from './mundo.js';
import { fbm } from './azar.js';

const B = 4, AN = MW + B * 2, NC = MW * MH, CH = 12, LN = 512;
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
uniform sampler2D A,B,C,N,M;uniform vec2 cam,res;uniform float cpp,t,cen,lej,cer,noc,oca;
vec2 uv(vec2 p){return vec2((mod(p.x,${MW}.)+${B}.)/${AN}.,clamp(p.y,.5,${MH}.-.5)/${MH}.);}
float ha(vec2 p){vec4 s=texture2D(A,uv(p));return (s.r+s.g/255.)*2.8-1.2;}
// Interpolación bicúbica con cuatro lecturas: quita los escalones de la cuadrícula
float H(vec2 p){vec2 q=p-.5,i=floor(q),f=q-i,f2=f*f,f3=f2*f;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.,g0=w0+w1,g1=w2+w3,a=i-.5+w1/g0,b=i+1.5+w3/g1;
 return g0.y*(g0.x*ha(a)+g1.x*ha(vec2(b.x,a.y)))+g1.y*(g0.x*ha(vec2(a.x,b.y))+g1.x*ha(b));}
float relieve(vec2 p){float h=H(p),d=texture2D(N,p/32.).r-.5,e=texture2D(N,p/9.).r-.5;return h+d*.17+e*(.045+.13*smoothstep(.3,.9,h));}
void main(){
 vec2 g=gl_FragCoord.xy-res*.5;vec2 p=cam+vec2(g.x,-g.y)*cpp;
 vec4 n1=texture2D(N,p/32.),n2=texture2D(N,p/9.),n3=texture2D(N,p/3.);
 vec2 q=p+(vec2(n1.r,n1.a)-.5)*3.2+(vec2(n2.r,n2.a)-.5)*1.1;
 float ep=max(.22,cpp*1.2),h=relieve(p);vec2 dh=vec2(relieve(p+vec2(ep,0.))-h,relieve(p+vec2(0.,ep))-h)/ep;
 vec4 col4=texture2D(B,uv(q)),w=texture2D(C,uv(q));float bio=texture2D(A,uv(q)).a;
 vec3 sol=normalize(vec3(-.55,-.62,.72)),col;float hielo=smoothstep(.42,.56,w.b+(n1.a-.5)*.7+(n2.a-.5)*.25),calor=smoothstep(.3,.65,w.a+(n1.r-.5)*.6);
 float veta=abs(texture2D(N,p/16.).a-.5)*2.,grieta=smoothstep(.15,.02,veta)*(.6+.4*sin(t*1.3+n1.r*20.));
 if(h<0.&&hielo<.5){
  float d=-h;col=mix(vec3(.36,.76,.72),vec3(.13,.52,.62),smoothstep(0.,.13,d));col=mix(col,vec3(.055,.31,.49),smoothstep(.1,.38,d));col=mix(col,vec3(.028,.145,.30),smoothstep(.34,.78,d));
  col=mix(col,vec3(.12,.47,.36),bio*.34*(1.-smoothstep(.3,.8,d)*.6));
  float fo=exp(-d*7.);vec3 nf=normalize(vec3(-dh*4.,1.));col*=1.+(dot(nf,sol)-.72)*(.35+.55*fo);col+=(n3.r-.5)*.09*fo+(n2.r-.5)*.05;
  vec4 a=texture2D(N,p/8.+vec2(t*.011,t*.006)),b=texture2D(N,p/6.-vec2(t*.008,-t*.012));
  float ca=smoothstep(.09,0.,abs(a.r-b.r));col+=vec3(.20,.25,.20)*ca*exp(-d*11.)*(1.-lej*.6);
  vec2 on=(a.gb+b.gb-1.);vec3 no=normalize(vec3(on*1.5,1.));float es=pow(max(dot(no,normalize(sol+vec3(0.,0.,1.))),0.),46.);col+=vec3(.75,.9,.92)*es*.13*(1.-lej*.5);col*=1.+on.x*.16;
  float ho=smoothstep(.45,.75,calor)*smoothstep(.05,.2,d);col=mix(col,vec3(.13,.08,.12)*(.7+n2.r),ho*.8);col+=vec3(1.,.38,.12)*grieta*ho*(.75+noc*1.6);
  float ol=sin(d*105.-t*1.1+n1.r*16.+n2.r*5.)*.5+.5,es2=smoothstep(.085,.0,d)*smoothstep(.72,.98,ol)*.55+smoothstep(.02,.004,d+(n3.r-.5)*.012)*.75;col=mix(col,vec3(.93,.98,.96),es2*(.5+.5*n2.r+.2));
  if(cer>0.){vec4 pi=texture2D(M,p/8.+.2);float st=smoothstep(.55,.63,pi.r)*step(.6,pi.a)*exp(-d*9.)*cer;col*=1.+st*(.35*(pi.b-pi.g)-.12);}
 }else{
  float e=max(h,0.);col=col4.rgb;vec2 nd=-dh*(4.2+1.2*smoothstep(.4,.9,e))*(.55+.45*lej);
  col*=.84+.32*n2.r;col+=(n3.r-.5)*.09;
  float playa=smoothstep(.055,.012,e+(n2.r-.5)*.03);col=mix(col,vec3(.90,.82,.62)*(.92+.16*n3.r),playa*(1.-calor));
  float ar=smoothstep(.35,.7,w.g)*(1.-playa);float du=sin((p.x*.55+p.y*1.25)*3.1416*1.3+n1.r*17.+n2.r*3.);nd+=vec2(.11,.26)*cos((p.x*.55+p.y*1.25)*3.1416*1.3+n1.r*17.+n2.r*3.)*ar*(1.-lej*.7);col*=1.+du*.05*ar;
  float ro=smoothstep(.40,.70,e+(n1.r-.5)*.30+(n2.r-.5)*.16);vec3 roc=mix(vec3(.44,.38,.36),vec3(.62,.56,.51),n2.a)*(.72+.55*n3.r);col=mix(col,roc,ro*.85*(1.-calor));
  float bo=smoothstep(.22,.55,w.r+(n1.a-.5)*.75+(n2.r-.5)*.3)*(1.-ro)*(1.-playa);vec4 m=texture2D(M,p/18.),m2=texture2D(M,p/12.+.37);if(m2.r*.92>m.r)m=m2;
  vec3 cop=col*mix(vec3(.62,.72,.60),vec3(1.12,1.16,.94),m.r)*(.86+.3*m.a);col=mix(col*(1.-.0*bo),cop,bo);nd=mix(nd,nd*.6-(m.gb-.5)*3.4,bo*(1.-lej*.55));
  float pa=col4.a*(1.-playa),po=smoothstep(.50,.42,n1.a*.55+n2.r*.45+(1.-pa)*.35);
  float ni=max(smoothstep(.80,.90,e+(n1.a-.5)*.16+(n2.r-.5)*.07),hielo);vec3 nie=mix(vec3(.80,.89,.95),vec3(.97,.99,1.),n2.r*.7+.3);float gr=smoothstep(.10,.0,veta)*hielo*(1.-smoothstep(.0,.3,h));nie=mix(nie,vec3(.45,.70,.82),gr*.6);
  col=mix(col,vec3(.17,.13,.14)*(.65+.8*n3.r),calor*(1.-ni));col=mix(col,nie,ni);nd*=1.-ni*.55;
  if(cer>0.){ // De cerca: hierba que se mece, flores, piedras y nieve que brilla
   float vd=smoothstep(.0,.09,col4.g-col4.r)*(1.-playa)*(1.-ni)*(1.-ro*.8)*(1.-calor)*cer,vi=sin(t*1.4+p.x*.7+n1.r*9.)*.035;
   float he=texture2D(N,vec2(p.x/1.15+vi+n3.a*.05,p.y/5.5)).r,h2=texture2D(N,vec2(p.x/.8-vi+.4,p.y/3.6+.3)).a;he=smoothstep(.40,.66,max(he,h2*.96));
   col*=1.+vd*(he*.62-.30);col.g+=vd*he*.035;
   vec4 fl=texture2D(M,p/5.5+.11);float ff=smoothstep(.72,.80,fl.r)*step(.90,fl.a)*vd*(1.-bo)*step(.48,n1.a);col=mix(col,fl.a>.97?vec3(.98,.95,.86):fl.a>.935?vec3(.98,.80,.25):vec3(.86,.45,.72),ff);
   vec4 pi=texture2D(M,p/7.+.53);float su=(1.-ni)*(1.-min(1.,vd*1.3))*(1.-playa*.6)*cer,st=smoothstep(.56,.62,pi.r)*step(.66+.2*n1.r,pi.a)*su;
   col=mix(col,mix(col,vec3(.52,.47,.43),.45)*(.72+.5*pi.r),st);nd=mix(nd,-(pi.gb-.5)*3.6,st);
   vec4 k1=texture2D(N,p/1.7);nd+=(k1.gb-.5)*.42*cer*(su*.8+ni*.5);
   float br=texture2D(N,p*1.9).a*texture2D(N,p*2.7+.3).r;col+=ni*cer*smoothstep(.50,.62,br)*(.5+.5*sin(t*2.3+n3.r*40.))*.35;
  }
  vec3 no=normalize(vec3(nd,1.));float lu=dot(no,sol);col*=mix(vec3(.52,.58,.74),vec3(1.16,1.12,1.03),clamp(lu*1.12,0.,1.15));
  if(po>0.){vec3 ag=mix(vec3(.10,.27,.25),vec3(.22,.42,.36),n3.r);float br=pow(max(texture2D(N,p/6.+t*.006).r,0.),6.);col=mix(col,ag+br*.7,po*.85);}
  col+=vec3(1.,.40,.10)*grieta*calor*(1.-ni)*(1.05+noc*2.2);
 }
 col=mix(col,vec3(.17,.14,.14)+dot(col,vec3(.3,.5,.2))*.42,cen*.6);
 col*=mix(vec3(1.),vec3(1.13,.90,.74),oca);col*=mix(vec3(1.),vec3(.27,.36,.60),noc);
 float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.10);gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;

export class Relieve {
  constructor(cv) {
    this.cv = cv; const op = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }, g = cv.getContext('webgl', op); if (!g) throw new Error('sin WebGL'); this.g = g;
    if (g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT).precision < 20) throw new Error('sin precisión');
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('no enlaza'); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['cam', 'res', 'cpp', 't', 'cen', 'lej', 'cer', 'noc', 'oca']) this.u[n] = g.getUniformLocation(p, n); ['A', 'B', 'C', 'N', 'M'].forEach((n, i) => g.uniform1i(g.getUniformLocation(p, n), i));
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1); this.tx = [0, 1, 2].map((i) => this.#tex(i, false)); this.buf = [0, 1, 2].map(() => new Uint8Array(AN * MH * 4)); this.meta = new Float32Array(NC * CH); this.act = new Float32Array(NC * CH); this.k = 1; this.tS = 0; this.lleno = false;
    this.#tex(3, true); this.#sube(3, LN, LN, ruidoTex(), true); this.#tex(4, true); this.#sube(4, LN, LN, copasTex(), true); this.esc = 1; this.ms = 16; this.tA = 0;
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.roto = true; });
  }
  #tex(i, rep) { const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); const w = rep ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, rep ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); return t; }
  #sube(i, w, h, d, mip) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, d); if (mip) g.generateMipmap(g.TEXTURE_2D); }
  medir(w, h, d) { this.w = w; this.h = h; this.d = d; this.#lado(); }
  #lado() { const e = (this.fija || Math.min(this.d, 1.75)) * this.esc; this.cv.width = Math.round(this.w * e); this.cv.height = Math.round(this.h * e); this.e = e; this.g.viewport(0, 0, this.cv.width, this.cv.height); }
  // Recibe el nuevo estado del planeta; el paisaje se transforma poco a poco hacia él
  datos(mundo, verde, plancton) { mundo.campos(this.meta, verde, plancton); if (!this.lleno) { this.act.set(this.meta); this.lleno = true; } this.k = 0; this.tS = 0; }
  #avanza(dt) {
    if (this.k >= 1) return; this.tS -= dt; if (this.tS > 0) return; this.tS = 0.05; this.k = Math.min(1, this.k + 0.09); const { act, meta, buf } = this, f = this.k >= 1 ? 1 : 0.24, [a, b, c] = buf;
    for (let i = 0; i < act.length; i++) act[i] += (meta[i] - act[i]) * f;
    for (let y = 0; y < MH; y++) for (let x = -B; x < MW + B; x++) { let i = (y * MW + ((x + MW) % MW)) * CH, o = (y * AN + x + B) * 4; const h = act[i] * 255, hi = h | 0; a[o] = hi; a[o + 1] = (h - hi) * 255; a[o + 2] = act[i + 1]; a[o + 3] = act[i + 2]; b[o] = act[i + 3]; b[o + 1] = act[i + 4]; b[o + 2] = act[i + 5]; b[o + 3] = act[i + 6]; c[o] = act[i + 7]; c[o + 1] = act[i + 8]; c[o + 2] = act[i + 9]; c[o + 3] = act[i + 10]; }
    for (let i = 0; i < 3; i++) this.#sube(i, AN, MH, buf[i], false);
  }
  pintar(cam, t, dt, ceniza, sx, sy, luz) {
    // Si el teléfono va justo, baja la nitidez del terreno en vez de trabarse
    if (dt > 0 && dt < 0.2 && !this.fija) { this.ms += (dt * 1000 - this.ms) * 0.03; this.tA += dt; if (this.tA > 3) { this.tA = 0; if (this.ms > 25 && this.esc > 0.5) { this.esc *= 0.8; this.#lado(); } } }
    this.#avanza(dt); const { g, u } = this; g.uniform2f(u.cam, cam.x - sx / cam.z, cam.y - sy / cam.z); g.uniform2f(u.res, this.cv.width, this.cv.height); g.uniform1f(u.cpp, 1 / (cam.z * this.e)); g.uniform1f(u.t, t % 9000); g.uniform1f(u.cen, ceniza); g.uniform1f(u.lej, Math.max(0, Math.min(1, 1.35 - cam.z / 9))); g.uniform1f(u.cer, this.esc > 0.6 || this.fija ? Math.max(0, Math.min(1, (cam.z - 9) / 8)) : 0); g.uniform1f(u.noc, luz.noche); g.uniform1f(u.oca, luz.ocaso); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
const mayor = (v) => Math.max(0, Math.min(255, v));
// Ruido repetible: valor, pendiente en x e y, y un segundo ruido independiente
function ruidoTex() {
  const n = LN, a = new Float32Array(n * n), b = new Float32Array(n * n), d = new Uint8Array(n * n * 4); const f = (o, s) => { let mi = 9, ma = -9; const G = [[8, 0.5], [16, 0.27], [32, 0.14], [64, 0.07], [128, 0.04]]; G.forEach(([p, k], j) => { const r = red(p, s + j), e = p / n; for (let y = 0; y < n; y++) { const v = y * e, yi = v | 0, fy = suave(v - yi), r0 = yi * p, r1 = ((yi + 1) % p) * p; for (let x = 0; x < n; x++) { const u = x * e, xi = u | 0, fx = suave(u - xi), x1 = (xi + 1) % p; o[y * n + x] += k * ((r[r0 + xi] * (1 - fx) + r[r0 + x1] * fx) * (1 - fy) + (r[r1 + xi] * (1 - fx) + r[r1 + x1] * fx) * fy); } } }); for (const v of o) { mi = Math.min(mi, v); ma = Math.max(ma, v); } for (let i = 0; i < o.length; i++) o[i] = (o[i] - mi) / (ma - mi); };
  f(a, 11); f(b, 77); for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const q = i * 4; d[q] = a[i] * 255; d[q + 1] = mayor(127.5 + (a[i] - a[y * n + ((x + 1) % n)]) * 2600); d[q + 2] = mayor(127.5 + (a[i] - a[((y + 1) % n) * n + x]) * 2600); d[q + 3] = b[i] * 255; } return d;
}
const suave = (f) => f * f * f * (f * (f * 6 - 15) + 10), red = (p, s) => { const r = new Float32Array(p * p); let h = (s * 2654435761) >>> 0; for (let i = 0; i < r.length; i++) { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0; r[i] = ((h ^ (h >>> 13)) >>> 0) / 4294967296; } return r; };
// Copas de árboles vistas desde arriba: altura, pendiente y tono de cada copa
function copasTex() {
  const n = LN, h = new Float32Array(n * n), to = new Uint8Array(n * n), d = new Uint8Array(n * n * 4), r = red(80, 5); let k = 0; const R = () => r[k++ % 6400];
  for (let i = 0; i < 1500; i++) { const cx = R() * n, cy = R() * n, ra = 6 + R() * R() * 13, al = 0.45 + 0.55 * R(), t = R() * 255, lo = 3 + ((R() * 4) | 0), fa = R() * 6; for (let y = -ra | 0; y <= ra; y++) for (let x = -ra | 0; x <= ra; x++) { const an = Math.atan2(y, x), rr = ra * (0.86 + 0.14 * Math.sin(an * lo + fa)), q = Math.hypot(x, y) / rr; if (q >= 1) continue; const v = al * (0.35 + 0.65 * Math.sqrt(1 - q * q)), j = (((cy + y + n) | 0) % n) * n + (((cx + x + n) | 0) % n); if (v > h[j]) { h[j] = v; to[j] = t; } } }
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const q = i * 4; d[q] = h[i] * 255; d[q + 1] = mayor(127.5 + (h[y * n + ((x + 1) % n)] - h[i]) * 620); d[q + 2] = mayor(127.5 + (h[((y + 1) % n) * n + x] - h[i]) * 620); d[q + 3] = to[i]; } return d;
}
