// The city, lit: a model of the real place under one sun, with everybody in it as a figure on the pavement. Drawn inside the map by WebGL.
import { WIDE } from './citywork.js';
import { toLL } from './geo.js';

const N = 2 ** 14, C = WIDE * N, MX0 = .4995, MY0 = .3325;                             // metres, from a corner of the world near here
export const merc = (lng, lat) => [(lng + 180) / 360, (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2];
export const pos = (x, y) => { const [a, b] = merc(...toLL(x, y)); return [(a - MX0) * C, (MY0 - b) * C]; };       // the game's metres to the model's
const mul = (a, b) => { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const shift = (x, y, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], norm = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
const invert = m => { const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m, A = a * f - b * e, B = a * g - c * e, D = a * h - d * e, E = b * g - c * f, F = b * h - d * f, G = c * h - d * g, H = i * o - j * n, I = i * p - k * n, J = i * q - l * n, K = j * p - k * o, L = j * q - l * o, M = k * q - l * p, t = 1 / (A * M - B * L + D * K + E * J - F * I + G * H);
  return [(f * M - g * L + h * K) * t, (c * L - b * M - d * K) * t, (o * G - p * F + q * E) * t, (k * F - j * G - l * E) * t, (g * J - e * M - h * I) * t, (a * M - c * J + d * I) * t, (p * D - n * G - q * B) * t, (i * G - k * D + l * B) * t, (e * L - f * J + h * H) * t, (b * J - a * L - d * H) * t, (n * F - o * D + q * A) * t, (j * D - i * F - l * A) * t, (f * I - e * K - g * H) * t, (a * K - b * I + c * H) * t, (o * B - n * E - p * A) * t, (i * E - j * B + k * A) * t]; };

/* The light, by the hour: which way it falls, how strong, and what colour the air is */
const DAY = [[0, [.13, .18, .33], [.12, .16, .27], [.045, .06, .10]], [4.6, [.13, .18, .33], [.13, .17, .28], [.06, .08, .13]], [6, [.86, .56, .42], [.36, .40, .52], [.55, .53, .58]], [8, [1.02, .84, .62], [.42, .47, .56], [.72, .73, .73]], [12, [.98, .92, .80], [.47, .52, .58], [.76, .78, .79]], [16.5, [1.06, .86, .60], [.43, .47, .54], [.78, .74, .67]], [19, [1.12, .58, .30], [.35, .36, .48], [.66, .48, .42]], [20.4, [.42, .28, .32], [.24, .27, .42], [.26, .24, .33]], [21.4, [.13, .18, .33], [.12, .16, .27], [.045, .06, .10]], [24, [.13, .18, .33], [.12, .16, .27], [.045, .06, .10]]];
export function sky(h, wet = 0) {
  let i = 0; while (i < DAY.length - 2 && h >= DAY[i + 1][0]) i++; const a = DAY[i], b = DAY[i + 1], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))), mix = k => a[k].map((v, j) => v + (b[k][j] - v) * t); let [sun, air, haze] = [mix(1), mix(2), mix(3)];
  const night = h < 4.6 || h > 21.4 ? 1 : h < 6 ? (6 - h) / 1.4 : h > 19.4 ? (h - 19.4) / 2 : 0, up = h > 5.3 && h < 20.7, q = up ? (h - 5.3) / 15.4 : .5, el = up ? Math.max(.26, Math.sin(q * Math.PI) * .92) : .85, az = up ? -1.35 + q * 2.9 : .7, dir = norm([Math.sin(az) * -Math.cos(el), Math.cos(az) * -Math.cos(el), Math.sin(el)]);
  if (wet) { const g = (sun[0] + sun[1] + sun[2]) / 3; sun = sun.map(v => (v * .3 + g * .7) * (1 - .55 * wet)); air = air.map((v, j) => v * [1, 1.03, 1.07][j]); haze = haze.map((v, j) => (v * .5 + (haze[0] + haze[1] + haze[2]) / 6) * [.94, .98, 1][j]); }
  return { sun, air, haze, night: Math.max(0, Math.min(1, night)), dir, wet };
}

const LIT = `
uniform vec3 u_sun, u_dir, u_air, u_haze; uniform float u_night, u_time, u_wet; uniform highp sampler2DShadow u_shade; uniform sampler2D u_known; uniform vec4 u_patch; uniform float u_veil; uniform vec4 u_lamp[14]; uniform vec3 u_glow[14]; uniform int u_lamps; uniform vec3 u_mid;
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
float shade(vec3 s){ if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.)))) return 1.; float e=.9/float(textureSize(u_shade,0).x), r=0.; r+=texture(u_shade,vec3(s.xy+vec2(-e,-e*.4),s.z)); r+=texture(u_shade,vec3(s.xy+vec2(e*.4,-e),s.z)); r+=texture(u_shade,vec3(s.xy+vec2(e,e*.4),s.z)); r+=texture(u_shade,vec3(s.xy+vec2(-e*.4,e),s.z)); vec2 k=abs(s.xy-.5)*2.; return mix(r*.25,1.,smoothstep(.86,1.,max(k.x,k.y))); }
vec3 lamps(vec3 p, vec3 n){ vec3 o=vec3(0.); if(u_night<.02) return o; for(int i=0;i<14;i++){ if(i>=u_lamps) break; vec3 d=u_lamp[i].xyz-p; float l=length(d)/u_lamp[i].w, f=clamp(1.-l*l,0.,1.); o+=u_glow[i]*f*f*(.35+.65*clamp(dot(n,normalize(d)),0.,1.)); } return o*u_night; }
float unknown(vec2 p){ if(u_veil<=0.) return 0.; vec2 q=(p-u_patch.xy)/u_patch.zw; float k=any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))?0.:texture(u_known,q).r; float w=n2(p*.021+u_time*.018)*.6+n2(p*.055-u_time*.03)*.4; return u_veil*smoothstep(.72,.30,k+(w-.5)*.34); }
vec3 mist(vec2 p){ float w=n2(p*.012+u_time*.012)*.55+n2(p*.034-u_time*.02)*.45; vec3 c=mix(u_haze*.72,u_haze*1.02+.015,w); float g=dot(c,vec3(.33)); return mix(c,vec3(g)*vec3(.94,.99,1.06),.45); }
vec3 grade(vec3 c){ c=c*1.06; c=mix(c,c*c*(3.-2.*c),.28); float g=dot(c,vec3(.3,.59,.11)); return mix(vec3(g),c,.84)*vec3(1.,.995,.985); }`;

const SHADER = {
  build: [`#version 300 es
precision highp float; layout(location=0) in vec4 a_pos; layout(location=1) in vec4 a_nor; layout(location=2) in vec4 a_col; layout(location=3) in vec2 a_uv;
uniform mat4 u_m, u_s; uniform vec2 u_at; uniform highp usampler2D u_state; uniform vec3 u_kind[24]; uniform float u_far; uniform vec3 u_dir;
out vec3 v_n, v_p, v_c, v_s, v_k; out vec2 v_uv; flat out float v_what, v_luck, v_state, v_kk;
void main(){ vec3 p=a_pos.xyz/16.; int id=int(a_pos.w); uvec4 st=texelFetch(u_state,ivec2(id&255,id>>8),0); v_state=float(st.r); v_kk=float(st.g); v_k=u_kind[min(int(st.g),23)]; v_n=a_nor.xyz/127.; v_what=floor(a_nor.w+.5); v_c=a_col.rgb; v_luck=a_col.a; v_uv=a_uv/64.; v_p=vec3(p.xy+u_at,p.z); vec4 s=u_s*vec4(v_p+v_n*.35,1.); v_s=s.xyz*.5+.5; v_s.z-=.0012; gl_Position=u_m*vec4(p,1.); }`,
  `#version 300 es
precision highp float; in vec3 v_n, v_p, v_c, v_s, v_k; in vec2 v_uv; flat in float v_what, v_luck, v_state, v_kk; out vec4 o; uniform float u_key, u_near; uniform vec2 u_home; ${LIT}
void main(){
  vec3 n=normalize(v_n), c=pow(v_c,vec3(2.0)); float win=0., lit=0., glass=0.; vec2 w=fwidth(v_uv);
  if(v_what<.5){ c*=.94+.12*n2(v_p.xy*.7+v_p.z*1.7); c*=mix(.70,1.,smoothstep(0.,5.5,v_p.z)); float bands=smoothstep(.06,.0,abs(fract(v_uv.y)-.02)); c*=1.-.10*bands*step(.9,v_uv.y)*u_near;
    if(v_uv.x>0.001||w.x>0.){ vec2 f=fract(v_uv); float a=max(w.x,w.y), sharp=1.-smoothstep(.16,.5,a); vec2 q=smoothstep(vec2(.27,.26)-w,vec2(.27,.26)+w,f)*(1.-smoothstep(vec2(.73,.80)-w,vec2(.73,.80)+w,f)); win=q.x*q.y*step(.001,abs(v_uv.y))*step(.02,w.x+w.y); win=mix(.21,win,sharp)*step(.5,ceil(v_uv.x)); vec2 cell=floor(v_uv); float h=fract(sin(dot(cell,vec2(12.98,78.23))+v_luck*41.)*43758.54); float bust=step(.93,h); vec3 pane=mix(vec3(.045,.06,.075),vec3(.012,.012,.012),bust); vec3 frame=mix(c*1.35,vec3(.62,.60,.55),.5); float fr=smoothstep(.0,.05,q.x*q.y)*(1.-win); c=mix(c,frame,fr*.5*sharp*u_near); c=mix(c,pane,win); glass=win*(1.-bust); lit=win*step(.38,h)*step(v_uv.y,999.); }
    if(v_kk>1.5&&v_kk<17.5&&v_kk!=12.&&v_kk!=13.&&v_kk!=10.&&v_kk!=11.&&v_kk!=14.&&v_kk!=15.){ float fas=smoothstep(2.55,2.75,v_p.z)*(1.-smoothstep(3.35,3.5,v_p.z)); c=mix(c,v_k*v_k*.85,fas); } }
  else if(v_what<1.5){ float t=v_uv.y/.32; float r=smoothstep(.0,.25,fract(t))*.16+.86; c*=mix(.93,r,u_near*(1.-smoothstep(.2,.6,fwidth(t))))*(.88+.24*n2(v_p.xy*.55)); c=mix(c,vec3(.10,.13,.05),.32*smoothstep(.62,.8,n2(v_p.xy*.21+v_luck*9.))); }
  else if(v_what<2.5){ c*=.80+.3*n2(v_p.xy*.16)+.10*n2(v_p.xy*1.1); c=mix(c,vec3(.10,.13,.06),.38*smoothstep(.6,.85,n2(v_p.xy*.09+v_luck*7.))); }
  else c*=.9+.2*n2(v_p.xy*2.);
  float s=shade(v_s), l=max(dot(n,u_dir),0.); float skyl=.62+.38*n.z; vec3 L=u_sun*l*s*1.75+u_air*skyl*1.18; L+=u_sun*.12*max(-n.z*.0+dot(n,-u_dir)*.5+.3,0.)*(1.-u_night); c*=L; c+=lamps(v_p,n)*(v_c*v_c+.04);
  vec3 refl=mix(u_haze,u_air*1.5,.4); c+=glass*refl*(.10+.34*pow(1.-abs(n.x*.6+n.y*.4),2.))*(1.-.75*u_night); c+=u_wet*refl*.05*n.z;
  bool mine=v_state>.5&&v_state<2.5; if(mine){ c+=lit*u_night*vec3(1.55,.86,.32)*(v_state<1.5?1.05*u_home.x:.62*u_home.y); if(v_what>.5&&v_what<2.5) c=mix(c,vec3(.72,.33,.06)*(L*.62+.06),v_state<1.5?.66:.42); }
  if(v_state>2.5&&v_state<3.5) c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.62,.64,.70),.62);
  if(v_state>3.5&&v_state<4.5){ if(v_what>.5&&v_what<2.5) c=mix(c,vec3(.44,.05,.035)*(L+.1),.55); c+=lit*vec3(.20,.008,.004)*u_night; }
  if(v_state>4.5&&v_state<5.5) c=mix(c,vec3(.95,.90,.78)*(L*.55+.25),.42);
  if(u_key>.5){ if(v_state>5.5) c=mix(c,v_k*v_k*(L*.8+.35),.8); else if(v_state<.5||v_state>2.5) c=mix(c,vec3(dot(c,vec3(.33)))*.85,.65); }
  c=pow(max(c,0.),vec3(.5)); c=grade(c); float d=length(v_p.xy-u_mid.xy)/u_mid.z; c=mix(c,u_haze,smoothstep(.55,1.9,d)*.62); float k=unknown(v_p.xy); c=mix(c,mist(v_p.xy),k); o=vec4(c,1.); }`],
  bits: [`#version 300 es
precision highp float; layout(location=0) in vec3 a_v; layout(location=1) in vec3 a_n; layout(location=2) in vec4 i_a; layout(location=3) in vec3 i_b; layout(location=4) in vec3 i_c; uniform mat4 u_m, u_s; uniform vec2 u_at; uniform float u_time; out vec3 v_n, v_p, v_c, v_s; out float v_hot;
void main(){ float c=cos(i_a.w), s=sin(i_a.w); vec3 q=a_v*i_b; float hot=i_c.x>250.&&i_c.z<60.?1.:0.; if(hot>.5){ float t=u_time*7.+i_a.x*5.+i_a.w*9., h=a_v.z; q.xy*=1.-.82*h; q.z*=.8+.2*sin(t)+.14*sin(t*2.7); q.xy+=vec2(sin(t*.9),cos(t*1.3))*.13*h; } v_hot=hot>.5?1.+a_v.z:0.; vec3 p=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z)+i_a.xyz; v_n=vec3(a_n.x*c-a_n.y*s,a_n.x*s+a_n.y*c,a_n.z); v_c=i_c/255.; v_p=vec3(p.xy+u_at,p.z); vec4 t=u_s*vec4(v_p+v_n*.25,1.); v_s=t.xyz*.5+.5; v_s.z-=.0012; gl_Position=u_m*vec4(p,1.); }`,
  `#version 300 es
precision highp float; in vec3 v_n, v_p, v_c, v_s; in float v_hot; out vec4 o; uniform float u_ghost; ${LIT}
void main(){ if(v_hot>.5){ vec3 f=mix(vec3(1.,.86,.42),vec3(1.,.36,.08),v_hot-1.); o=vec4(f,1.)*(u_ghost>.5?.6:1.); return; } if(u_ghost>.5){ o=vec4(mix(v_c,vec3(1.),.3)*.26,.26); return; } vec3 n=normalize(v_n), c=pow(v_c,vec3(2.0)); c*=.85+.3*n2(v_p.xy*2.3+v_p.z); vec3 L=u_sun*max(dot(n,u_dir),0.)*shade(v_s)*1.75+u_air*(.62+.38*n.z)*1.18; c*=L; c+=lamps(v_p,n)*(v_c*v_c+.04); c=grade(pow(max(c,0.),vec3(.5))); float d=length(v_p.xy-u_mid.xy)/u_mid.z; c=mix(c,u_haze,smoothstep(.55,1.9,d)*.62); c=mix(c,mist(v_p.xy),unknown(v_p.xy)); o=vec4(c,1.); }`],
  tree: [`#version 300 es
precision highp float; layout(location=0) in vec3 a_v; layout(location=1) in vec4 i_a; uniform mat4 u_m, u_s; uniform vec2 u_at; uniform float u_time; out vec3 v_n, v_p, v_s; flat out float v_r; out float v_h;
void main(){ float r=i_a.z, k=i_a.w; float trunk=step(9.,abs(a_v.z)); vec3 v=a_v; if(trunk>.5){ v.z-=10.; v=vec3(v.xy*.16*r,v.z*r*1.0); } else { float b=.82+.36*fract(sin(dot(floor(v*7.),vec3(12.9,78.2,37.7))+k*60.)*4375.5); v*=b; v=vec3(v.xy*r,v.z*r*(.95+k*.35)+r*1.75); v.xy+=vec2(sin(u_time*.7+i_a.x*.3),cos(u_time*.6+i_a.y*.3))*.05*r; } v_n=trunk>.5?vec3(normalize(a_v.xy+.001),0.):normalize(a_v+vec3(0,0,.25)); v_h=trunk>.5?-1.:a_v.z; vec3 p=vec3(i_a.xy,0.)+v; v_r=k; v_p=vec3(p.xy+u_at,p.z); vec4 t=u_s*vec4(v_p+v_n*.5,1.); v_s=t.xyz*.5+.5; v_s.z-=.002; gl_Position=u_m*vec4(p,1.); }`,
  `#version 300 es
precision highp float; in vec3 v_n, v_p, v_s; flat in float v_r; in float v_h; out vec4 o; ${LIT}
void main(){ vec3 n=normalize(v_n); vec3 c=v_h<-.99?vec3(.11,.085,.06):mix(mix(vec3(.105,.155,.05),vec3(.17,.17,.05),v_r),vec3(.27,.15,.035),step(.84,v_r)); c*=.7+.6*n2(v_p.xy*2.6+v_p.z*2.1); c*=.72+.34*clamp(v_h+.5,0.,1.); vec3 L=u_sun*max(dot(n,u_dir)*.75+.25,0.)*mix(.25,1.,shade(v_s))*1.7+u_air*(.62+.38*n.z)*1.1; c*=L; c+=lamps(v_p,n)*(c+.03); c=grade(pow(max(c,0.),vec3(.5))); float d=length(v_p.xy-u_mid.xy)/u_mid.z; c=mix(c,u_haze,smoothstep(.55,1.9,d)*.62); c=mix(c,mist(v_p.xy),unknown(v_p.xy)); o=vec4(c,1.); }`],
  // Folk: a small figure whose legs go. what: 0 theirs, 1 the dead. gait: 0 stands, 1 walks, 2 hammers or fights, 3 sits,
  // 4 lies, 5 creeps along, 6 crouches, 7 aims, 8 looks about, 9 carries something, 10 bends down to go through things, 11 runs, 12 hands up
  folk: [`#version 300 es
precision highp float; layout(location=0) in vec4 a_v; layout(location=1) in vec4 a_n; layout(location=2) in vec4 i_a; layout(location=3) in vec4 i_b; layout(location=4) in vec3 i_top; layout(location=5) in vec3 i_leg; layout(location=6) in vec3 i_skin; layout(location=7) in vec3 i_hair; uniform mat4 u_m, u_s; uniform vec2 u_at; uniform float u_time, u_big; out vec3 v_n, v_p, v_c, v_s;
void rot(inout vec3 v, inout vec3 n, float z, float a){ float c=cos(a), s=sin(a); v.z-=z; v=vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c); v.z+=z; n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c); }
void main(){ vec3 v=a_v.xyz, n=a_n.xyz; float bone=a_v.w, part=a_n.w, gait=i_b.x, dead=i_b.y, ph=i_b.z*6.283, sz=i_b.w*u_big, t=u_time*(dead>.5?2.1:6.4)+ph, w=gait==1.||gait==9.?sin(t):gait==5.?sin(t*.5):gait==11.?sin(t*1.7):0.; float swing=dead>.5?.42:gait==5.?.5:gait==11.?.85:.62;
  if(bone==1.) rot(v,n,.86,w*swing*(dead>.5?.45:1.)); if(bone==2.) rot(v,n,.86,-w*swing);
  if(bone==3.){ float a=dead>.5?-1.15+.12*sin(t*.7+1.):gait==2.?-1.9+1.05*abs(sin(u_time*5.+ph)):gait==5.?-.75:gait==6.?-.9:gait==7.?-1.5:gait==8.?-2.35:gait==9.?-1.2:gait==10.?-.9+.45*sin(u_time*3.4+ph):gait==12.?-2.9:-w*swing*.8; rot(v,n,1.36,a); } if(bone==4.) rot(v,n,1.36,dead>.5?-.75+.15*sin(t*.6):gait==2.?-.7:gait==5.?-.55:gait==6.?-.6:gait==7.?-1.35:gait==9.?-1.2:gait==10.?-.9-.45*sin(u_time*3.4+ph):gait==12.?-2.9:w*swing*.8);
  if(gait==3.&&(bone==1.||bone==2.)) rot(v,n,.86,-1.45); if(gait==3.) v.z-=.42; if(gait==2.) rot(v,n,.86,-.18);
  if(gait==6.){ if(bone==1.) rot(v,n,.86,-1.25); if(bone==2.) rot(v,n,.86,.95); } if(bone!=1.&&bone!=2.){ float lean=gait==5.?.5:gait==6.?.22:gait==7.?.08:gait==10.?1.05+.06*sin(u_time*1.7+ph):gait==11.?.26:0.; if(lean!=0.) rot(v,n,.86,lean); if(gait==8.||gait==6.){ float q=(gait==8.?.75:.35)*sin(u_time*.55+ph), cq=cos(q), sq=sin(q); v=vec3(v.x*cq-v.y*sq,v.x*sq+v.y*cq,v.z); n=vec3(n.x*cq-n.y*sq,n.x*sq+n.y*cq,n.z); } }
  if(gait==5.) v.z-=.05; if(gait==6.) v.z-=.42;
  if(dead>.5){ rot(v,n,.8,.16+.05*sin(t*.5)); v.y+=.05*sin(t*.5)*v.z; n=normalize(n); } else if(gait==1.||gait==9.) v.z+=.035*abs(cos(t)); else if(gait==11.) v.z+=.06*abs(cos(t*1.7));
  if(gait==4.){ v=vec3(v.z-.8,v.y,.22+v.x*.4); n=vec3(n.z,n.y,n.x); }
  v*=sz; float c=cos(i_a.w), s=sin(i_a.w); vec3 p=vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z)+i_a.xyz; v_n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z); v_c=(part<.5?i_top:part<1.5?i_leg:part<2.5?i_skin:part<3.5?i_hair:vec3(26.,24.,24.))/255.; v_p=vec3(p.xy+u_at,p.z); vec4 q=u_s*vec4(v_p+v_n*.2,1.); v_s=q.xyz*.5+.5; v_s.z-=.0016; gl_Position=u_m*vec4(p,1.); }`,
  `#version 300 es
precision highp float; in vec3 v_n, v_p, v_c, v_s; out vec4 o; uniform float u_ghost; ${LIT}
void main(){ vec3 n=normalize(v_n), c=pow(v_c,vec3(2.0)); if(u_ghost>.5){ o=vec4(mix(v_c,vec3(1.),.35)*.42,.42); return; } vec3 L=u_sun*max(dot(n,u_dir),0.)*mix(.35,1.,shade(v_s))*1.8+u_air*(.75+.25*n.z)*1.45+.05; c*=L; c+=lamps(v_p,n)*(v_c*v_c+.05); c=grade(pow(max(c,0.),vec3(.5)))*1.05; c=mix(c,mist(v_p.xy),unknown(v_p.xy)*.9); o=vec4(c,1.); }`],
  ground: [`#version 300 es
precision highp float; layout(location=0) in vec2 a_p; uniform mat4 u_m, u_s; uniform vec3 u_area; out vec3 v_p, v_s; void main(){ v_p=vec3(u_area.xy+a_p*u_area.z,0.); vec4 s=u_s*vec4(v_p,1.); v_s=s.xyz*.5+.5; v_s.z-=.0008; gl_Position=u_m*vec4(v_p,1.); }`,
  `#version 300 es
precision highp float; in vec3 v_p, v_s; out vec4 o; uniform float u_pass; ${LIT}
void main(){ vec3 n=vec3(0,0,1); if(u_pass<.5){ vec3 L=u_sun*u_dir.z*shade(v_s)*1.75+u_air*1.18; vec3 f=pow(L*.70,vec3(.5)); f*=.95+.09*n2(v_p.xy*.35)-.05*n2(v_p.xy*.06); float d=length(v_p.xy-u_mid.xy)/u_mid.z; o=vec4(min(f,1.),1.); return; }
  vec3 g=pow(max(lamps(v_p,n),0.)*.16,vec3(.6))*.75; float d=length(v_p.xy-u_mid.xy)/u_mid.z, h=smoothstep(.55,1.9,d)*.62; vec3 c=u_haze*h+g*(1.-h); float a=h; float k=unknown(v_p.xy); c=mix(c,mist(v_p.xy),k); a=mix(a,1.,k); o=vec4(c,a); }`],
  veil: [`#version 300 es
precision highp float; layout(location=0) in vec2 a_p; uniform mat4 u_m; uniform vec3 u_area; out vec3 v_p; void main(){ v_p=vec3(u_area.xy+a_p*u_area.z,0.); gl_Position=u_m*vec4(v_p,1.); }`,
  `#version 300 es
precision highp float; in vec3 v_p; out vec4 o; uniform vec2 u_to; ${LIT}
void main(){ float k=min(unknown(v_p.xy),unknown(v_p.xy+u_to)); k=smoothstep(.45,.95,k); o=vec4(mist(v_p.xy)*k,k); }`],
  dark: [`#version 300 es
precision highp float; layout(location=0) in vec4 a_pos; uniform mat4 u_m; void main(){ gl_Position=u_m*vec4(a_pos.xyz/16.,1.); }`, `#version 300 es
precision mediump float; void main(){}`],
};
SHADER.bitsDark = [SHADER.bits[0], SHADER.dark[1]]; SHADER.treeDark = [SHADER.tree[0], SHADER.dark[1]]; SHADER.folkDark = [SHADER.folk[0], SHADER.dark[1]];

/* Shapes used over and over */
function cube() { const v = []; for (const [n, a, b] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, 1]], [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]]) for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) v.push(...[0, 1, 2].map(i => n[i] + a[i] * s + b[i] * t), ...n); return new Float32Array(v); }
function blob() { const t = (1 + Math.sqrt(5)) / 2, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm), F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], v = []; for (const f of F) { const [a, b, c] = f.map(i => P[i]), m = (p, q) => norm(p.map((e, i) => e + q[i])), ab = m(a, b), bc = m(b, c), ca = m(c, a); for (const g of [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]) for (const p of g) v.push(...p); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, b = (i + 1) / 5 * 6.283, p = [Math.cos(a), Math.sin(a)], q = [Math.cos(b), Math.sin(b)]; v.push(...p, 10, ...q, 10, ...q, 12, ...p, 10, ...q, 12, ...p, 12); } return new Float32Array(v); }
function figure() {                                                   // somebody, facing along x, about 1.75 m
  const v = [], ring = (parts, bone, part, n = 8) => { for (let k = 0; k < parts.length - 1; k++) { const [a, b] = [parts[k], parts[k + 1]]; for (let i = 0; i < n; i++) { const p = (q, j) => { const t = j / n * 6.283; return [q[0] + Math.cos(t) * q[3], q[1] + Math.sin(t) * q[4], q[2], Math.cos(t), Math.sin(t)]; }, [A, B, D, E] = [p(a, i), p(a, i + 1), p(b, i + 1), p(b, i)], up = (a[3] - b[3]) / Math.max(.05, Math.abs(b[2] - a[2])) * Math.sign(b[2] - a[2] || 1); for (const q of [A, B, D, A, D, E]) { const m = norm([q[3], q[4], up]); v.push(q[0], q[1], q[2], bone, ...m, part); } } } };
  const D = [0, 0]; ring([[0, 0, .82, .11, .16], [0, 0, .98, .13, .18], [.01, 0, 1.22, .145, .215], [.0, 0, 1.40, .125, .225], [0, 0, 1.47, .07, .09], [0, 0, 1.47, 0, 0]], 0, 0);
  ring([[.02, 0, 1.45, .055, .06], [.02, 0, 1.54, .055, .06]], 0, 2, 6); ring([[.03, 0, 1.51, .05, .045], [.03, 0, 1.56, .10, .085], [.03, 0, 1.65, .115, .095], [.02, 0, 1.73, .10, .085], [.02, 0, 1.775, .04, .04], [.02, 0, 1.78, 0, 0]], 0, 2);
  ring([[-.012, 0, 1.60, .112, .103], [-.015, 0, 1.70, .122, .108], [-.005, 0, 1.775, .092, .088], [0, 0, 1.815, .035, .035], [0, 0, 1.817, 0, 0]], 0, 3);
  for (const [s, leg, arm] of [[1, 1, 3], [-1, 2, 4]]) { ring([[0, .085 * s, .88, .085, .085], [.01, .09 * s, .5, .065, .065], [0, .09 * s, .10, .05, .05]], leg, 1, 7); ring([[-.04, .09 * s, 0, .08, .05], [.03, .09 * s, .02, .13, .055], [.02, .09 * s, .10, .07, .055], [0, .09 * s, .12, 0, 0]], leg, 4, 7); ring([[0, .235 * s, 1.41, .055, .05], [.0, .265 * s, 1.14, .05, .045], [.03, .27 * s, .92, .04, .04]], arm, 0, 6); ring([[.03, .27 * s, .93, .042, .04], [.04, .27 * s, .83, .045, .035], [.04, .27 * s, .80, 0, 0]], arm, 2, 6); }
  return new Float32Array(v);
}

export function makeCity(map, { kinds, onready }) {
  let gl = null, P = {}, V = {}, B = {}, on = true, cam = null, back = null, secs = 0, shadeKey = '', knownDirty = true, sees = null, frame = 0, light = sky(18.4), hour = 18.4, slow = 0, res = 2048, lamplit = [0, 0];
  const tiles = new Map(), want = new Map(), state = new Map(), work = new Worker(new URL('./citywork.js', import.meta.url), { type: 'module' }); let asked = 0; const waiting = new Map();
  work.onmessage = e => { const { n, r, bad } = e.data, w = waiting.get(n); waiting.delete(n); if (bad) { console.warn('A piece of the city didn’t come:', bad); want.delete(w); setTimeout(() => map.triggerRepaint(), 4000); return; } want.set(w, r ? 'here' : 'none'); if (r) { tiles.set(w, { ...r, fresh: true, used: frame }); map.triggerRepaint(); onready?.(); } };
  let last = 0, late = 0, ease = 0; const pace = () => { const n = performance.now(), d = n - last; last = n; if (d > 250) return; late = d > 46 ? late + 1 : Math.max(0, late - 2); if (late > 45 && ease < 2) { late = 0; ease++; setTimeout(soften); } };
  // Less sharp, on a phone that's struggling. Changing it stops the map dead, so it waits until nobody's touching it and nothing's on the move
  let down = 0; for (const t of ['touchstart', 'touchend', 'touchcancel']) document.addEventListener(t, e => { down = e.touches.length; }, { passive: true, capture: true });
  const soften = () => { if (down || map.isMoving()) return void setTimeout(soften, 400); map.setPixelRatio(Math.min(devicePixelRatio || 1, ease > 1 ? 1 : 1.5)); shadeKey = ''; };
  const palette = new Float32Array(72); kinds.forEach((h, i) => { for (let j = 0; j < 3; j++) palette[i * 3 + j] = parseInt(h.slice(1 + j * 2, 3 + j * 2), 16) / 255; });
  const SQ = 512, known = document.createElement('canvas');      // eight kilometres each way, in squares of about thirty metres
  known.width = known.height = SQ; const KM = 16000; let patch = [0, 0, 1, 1], veil = 0; const kg = known.getContext('2d', { willReadFrequently: true });
  let keyed = false, folk = new Float32Array(0), folks = 0, bits = new Float32Array(0), bitn = 0, lampA = new Float32Array(56), lampB = new Float32Array(42), lampN = 0, moving = false, SX = null;

  const compile = ([vs, fs]) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('The city’s light wouldn’t start: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('The city’s light wouldn’t start: ' + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const buffer = (data, use = gl.STATIC_DRAW, to = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(to, b); gl.bufferData(to, data, use); return b; };
  const attr = (i, n, type, norm, stride, at, div = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, at); gl.vertexAttribDivisor(i, div); };
  function start(g) {
    gl = g; for (const k in SHADER) P[k] = compile(SHADER[k]); B.cube = buffer(cube()); B.blob = buffer(blob()); B.man = buffer(figure()); B.manN = figure().length / 8; B.blobN = blob().length / 3; B.quad = buffer(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]));
    V.quad = gl.createVertexArray(); gl.bindVertexArray(V.quad); gl.bindBuffer(gl.ARRAY_BUFFER, B.quad); attr(0, 2, gl.FLOAT, false, 0, 0);
    const inst = (name, stride, fill) => { V[name] = gl.createVertexArray(); gl.bindVertexArray(V[name]); fill(); B[name + 'I'] = gl.createBuffer(); };
    V.folk = gl.createVertexArray(); gl.bindVertexArray(V.folk); gl.bindBuffer(gl.ARRAY_BUFFER, B.man); attr(0, 4, gl.FLOAT, false, 32, 0); attr(1, 4, gl.FLOAT, false, 32, 16); B.folk = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B.folk); attr(2, 4, gl.FLOAT, false, 80, 0, 1); attr(3, 4, gl.FLOAT, false, 80, 16, 1); for (let i = 0; i < 4; i++) attr(4 + i, 3, gl.FLOAT, false, 80, 32 + i * 12, 1);
    V.bits = boxes(B.bits = gl.createBuffer()); gl.bindVertexArray(null);
    B.shade = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, B.shade); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, res, res); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    B.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, B.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, B.shade, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    B.known = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, B.known); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); knownDirty = true; shadeKey = '';
  }
  const boxes = b => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, B.cube); attr(0, 3, gl.FLOAT, false, 24, 0); attr(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ARRAY_BUFFER, b); attr(2, 4, gl.FLOAT, false, 40, 0, 1); attr(3, 3, gl.FLOAT, false, 40, 16, 1); attr(4, 3, gl.FLOAT, false, 40, 28, 1); return v; };
  function settle(t) {                                                // onto the graphics chip
    t.fresh = false; t.at = [(t.tx / N - MX0) * C, (MY0 - (t.ty + 1) / N) * C]; t.vao = gl.createVertexArray(); gl.bindVertexArray(t.vao); t.vb = buffer(t.v); attr(0, 4, gl.SHORT, false, 20, 0); attr(1, 4, gl.BYTE, false, 20, 8); attr(2, 4, gl.UNSIGNED_BYTE, true, 20, 12); attr(3, 2, gl.SHORT, false, 20, 16); t.ib = buffer(t.x, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); t.v = t.x = null;
    t.bb = buffer(t.boxes); t.bv = boxes(t.bb); t.bn = t.boxes.length / 10; t.tb = buffer(t.trees); t.tv = gl.createVertexArray(); gl.bindVertexArray(t.tv); gl.bindBuffer(gl.ARRAY_BUFFER, B.blob); attr(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, t.tb); attr(1, 4, gl.FLOAT, false, 0, 0, 1); t.tn = t.trees.length / 4; gl.bindVertexArray(null); t.boxes = t.trees = null;
    t.rows = Math.max(1, Math.ceil(t.ids.length / 256)); t.st = new Uint8Array(t.rows * 512); t.sx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.sx); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); t.dirty = true;
    t.where = new Map(); t.ids.forEach((id, i) => t.where.set(id, i)); t.grid = new Map(); for (let i = 0; i < t.ids.length; i++) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let k = t.from[i]; k < t.from[i + 1]; k++) { x0 = Math.min(x0, t.shapes[k * 2]); x1 = Math.max(x1, t.shapes[k * 2]); y0 = Math.min(y0, t.shapes[k * 2 + 1]); y1 = Math.max(y1, t.shapes[k * 2 + 1]); } for (let a = Math.floor(x0 / 40); a <= x1 / 40; a++) for (let b = Math.floor(y0 / 40); b <= y1 / 40; b++) { const k = a * 1000 + b; t.grid.get(k)?.push(i) || t.grid.set(k, [i]); } } shadeKey = '';
  }
  function drop(k, t) { if (!t.fresh) { for (const b of [t.vb, t.ib, t.bb, t.tb]) gl.deleteBuffer(b); for (const v of [t.vao, t.bv, t.tv]) gl.deleteVertexArray(v); gl.deleteTexture(t.sx); } tiles.delete(k); want.delete(k); }
  function paint(t) { t.dirty = false; for (let i = 0; i < t.ids.length; i++) { t.st[i * 2] = (state.get(t.ids[i]) || 0) || (keyed && keyed.has(t.kinds[i]) ? 6 : 0); t.st[i * 2 + 1] = t.kinds[i]; } gl.bindTexture(gl.TEXTURE_2D, t.sx); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8UI, 256, t.rows, 0, gl.RG_INTEGER, gl.UNSIGNED_BYTE, t.st); }

  const close = () => map.getZoom() >= 14.75, FROM = 14.75;
  function need() {                                                   // which pieces are on screen, or nearly
    const b = map.getBounds(), n = [], [x0, y0] = merc(b.getWest(), b.getNorth()), [x1, y1] = merc(b.getEast(), b.getSouth()), m = merc(...map.getCenter().toArray()); for (let x = Math.floor(x0 * N); x <= Math.floor(x1 * N); x++) for (let y = Math.floor(y0 * N); y <= Math.floor(y1 * N); y++) { if (veil && !touches(x, y)) continue; n.push([Math.hypot(x + .5 - m[0] * N, y + .5 - m[1] * N), x, y]); } n.sort((a, b) => a[0] - b[0]); return n.slice(0, 6);
  }
  const touches = (x, y) => { const ax = (x / N - MX0) * C, ay = (MY0 - (y + 1) / N) * C; if (ax > patch[0] + patch[2] || ay > patch[1] + patch[3] || ax + WIDE < patch[0] || ay + WIDE < patch[1]) return false; if (!sees) return true; const k = SQ / KM, i0 = Math.max(0, Math.floor((ax - patch[0]) * k)), i1 = Math.min(SQ - 1, (ax + WIDE - patch[0]) * k), j0 = Math.max(0, Math.floor((ay - patch[1]) * k)), j1 = Math.min(SQ - 1, (ay + WIDE - patch[1]) * k); for (let j = j0; j <= j1; j += 4) for (let i = i0; i <= i1; i += 4) if (sees[(j * SQ + i) * 4] > 30) return true; return false; };
  const inKnown = (x, y, w) => { if (!veil || !sees) return true; const k = SQ / KM; for (let a = 0; a <= 1; a += .25) for (let b = 0; b <= 1; b += .25) { const i = Math.floor((x + w * a - patch[0]) * k), j = Math.floor((y + w * b - patch[1]) * k); if (i >= 0 && j >= 0 && i < SQ && j < SQ && sees[(j * SQ + i) * 4] > 20) return true; } return false; };
  const seen = (m, x, y, w, h) => { let l = 1, r = 1, u = 1, d = 1, n = 1; for (let i = 0; i < 8; i++) { const X = x + (i & 1 ? w : 0), Y = y + (i & 2 ? w : 0), Z = i & 4 ? h : 0, a = m[0] * X + m[4] * Y + m[8] * Z + m[12], b = m[1] * X + m[5] * Y + m[9] * Z + m[13], c = m[3] * X + m[7] * Y + m[11] * Z + m[15]; if (a > -c) l = 0; if (a < c) r = 0; if (b > -c) d = 0; if (b < c) u = 0; if (c > 0) n = 0; } return !(l || r || u || d || n); };
  function lightbox() {                                               // the square of ground the sun's worked out for, held still so shadows don't crawl
    const [mx, my] = merc(...map.getCenter().toArray()), z = map.getZoom(), R = Math.min(900, Math.max(260, 560 * 2 ** (16 - z))), d = light.dir, up = Math.abs(d[2]) > .99 ? [0, 1, 0] : [0, 0, 1], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], x = norm(cr(up, d)), y = cr(d, x), q = R / 5, cx = Math.round((mx - MX0) * C / q) * q, cy = Math.round((MY0 - my) * C / q) * q, D = 1400, dot = v => v[0] * cx + v[1] * cy;
    const m = [x[0] / R, y[0] / R, -d[0] / D, 0, x[1] / R, y[1] / R, -d[1] / D, 0, x[2] / R, y[2] / R, -d[2] / D, 0, -dot(x) / R, -dot(y) / R, dot(d) / D, 1]; return { m, key: [Math.round(R), cx, cy, d.map(v => v.toFixed(2)), [...tiles.keys()].join('+'), veil ? knownN : 0].join(), R };
  }
  let knownN = 0;
  const common = p => { const u = p.u, f = (k, ...v) => u[k] !== undefined && gl[`uniform${v.length}f`](u[k], ...v); f('u_sun', ...light.sun); f('u_air', ...light.air); f('u_haze', ...light.haze); f('u_dir', ...light.dir); f('u_night', light.night); f('u_wet', light.wet || 0); f('u_time', secs); f('u_home', ...lamplit); f('u_veil', veil); f('u_patch', ...patch); f('u_mid', ...cam.mid); if (u.u_shade !== undefined) gl.uniform1i(u.u_shade, 1); if (u.u_known !== undefined) gl.uniform1i(u.u_known, 2); if (u.u_lamps !== undefined) { gl.uniform1i(u.u_lamps, lampN); gl.uniform4fv(u.u_lamp, lampA); gl.uniform3fv(u.u_glow, lampB); } };
  const use = (p, m, at) => { gl.useProgram(P[p].p); if (m) gl.uniformMatrix4fv(P[p].u.u_m, false, m); if (at && P[p].u.u_at !== undefined) gl.uniform2f(P[p].u.u_at, ...at); if (P[p].u.u_s !== undefined && SX) gl.uniformMatrix4fv(P[p].u.u_s, false, SX); return P[p]; };
  const big = () => Math.max(1.9, Math.min(7.5, 2.1 * 2 ** ((17.6 - map.getZoom()) * .86)));        // figures keep a readable size however far out you are

  const layer = {
    id: 'city', type: 'custom', renderingMode: '3d',
    onAdd(m, g) { try { start(g); } catch (e) { on = false; console.warn(e.message); } },
    onRemove() { for (const [k, t] of tiles) drop(k, t); },
    prerender() {
      if (!on || !close()) return; frame++;
      for (const [, x, y] of need()) { const k = x + '/' + y; if (!want.has(k)) { want.set(k, 'asked'); waiting.set(++asked, k); work.postMessage({ n: asked, tx: x, ty: y }); } const t = tiles.get(k); if (t) t.used = frame; }
      let done = false; for (const [k, t] of tiles) if (t.fresh && !done) { settle(t); done = true; if ([...tiles.values()].some(q => q.fresh)) map.triggerRepaint(); } for (const t of tiles.values()) if (t.dirty && !t.fresh) paint(t);
      if (tiles.size > 9) for (const [k, t] of [...tiles].sort((a, b) => a[1].used - b[1].used).slice(0, tiles.size - 9)) if (t.used < frame - 30) drop(k, t);
      if (knownDirty) { knownDirty = false; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B.known); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); const a = new Uint8Array(SQ * SQ); if (sees) for (let i = 0; i < SQ * SQ; i++) a[i] = sees[i * 4]; gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, SQ, SQ, 0, gl.RED, gl.UNSIGNED_BYTE, a); }
      const L = lightbox(), key = L.key + bitn + '|' + bitsN; if (key === shadeKey) return; shadeKey = key; SX = new Float32Array(L.m);
      gl.bindFramebuffer(gl.FRAMEBUFFER, B.fbo); gl.viewport(0, 0, res, res); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.depthRange(0, 1); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 2);
      for (const t of tiles.values()) { if (t.fresh) continue; const M = mul(L.m, shift(...t.at)), f = new Float32Array(M); use('dark', f); gl.bindVertexArray(t.vao); for (const [x, y, w, h, at, n] of t.pieces) if (n && seen(M, x, y, w, h) && inKnown(x + t.at[0], y + t.at[1], w)) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, at * 4); if (t.tn && L.R < 800 && ease < 2) { use('treeDark', f, t.at); gl.bindVertexArray(t.tv); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.blobN, t.tn); } if (t.bn && L.R < 600 && !ease) { use('bitsDark', f, t.at); gl.bindVertexArray(t.bv); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, t.bn); } }
      if (bitn) { use('bitsDark', SX, [0, 0]); gl.bindVertexArray(V.bits); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, bitn); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    render(g, args) {
      if (!on) return; pace(); const main = args.defaultProjectionData?.mainMatrix || args.modelViewProjectionMatrix, k = 1 / C, M = mul(main, [k, 0, 0, 0, 0, -k, 0, 0, 0, 0, k, 0, MX0, MY0, 0, 1]), [mx, my] = merc(...map.getCenter().toArray()), z = map.getZoom(); cam = { m: M, mid: [(mx - MX0) * C, (MY0 - my) * C, 560 * 2 ** (16 - z)] }; back = null; if (!SX) SX = new Float32Array(shift(0, 0, 0));
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.shade); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, B.known); gl.activeTexture(gl.TEXTURE0);
      // The ground: what the map drew, with the light on it
      const R = 9000 * 2 ** Math.max(0, 14 - z); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); let p = use('ground', new Float32Array(M)); common(p); gl.uniform3f(p.u.u_area, cam.mid[0], cam.mid[1], R); gl.bindVertexArray(V.quad); gl.uniform1f(p.u.u_pass, 0); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.uniform1f(p.u.u_pass, 1); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
      if (close()) {
        const near = Math.min(1, Math.max(0, (z - 15.8) / .9)); p = use('build'); common(p); gl.uniform1i(p.u.u_state, 0); gl.uniform3fv(p.u.u_kind, palette); gl.uniform1f(p.u.u_key, keyed ? 1 : 0); gl.uniform1f(p.u.u_near, near); const live = []; for (const t of tiles.values()) { if (t.fresh || frame - t.used > 2 && !seen(mul(M, shift(...t.at)), 0, 0, WIDE, 60)) continue; const m = mul(M, shift(...t.at)); live.push([t, m, new Float32Array(m)]); }
        for (const [t, m, f] of live) { gl.uniformMatrix4fv(p.u.u_m, false, f); gl.uniform2f(p.u.u_at, ...t.at); gl.bindTexture(gl.TEXTURE_2D, t.sx); gl.bindVertexArray(t.vao); for (const [x, y, w, h, at, n] of t.pieces) if (n && seen(m, x, y, w, h) && inKnown(x + t.at[0], y + t.at[1], w)) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, at * 4); }
        if (z > (ease > 1 ? 16.2 : 15.2)) { p = use('tree'); common(p); for (const [t, , f] of live) if (t.tn) { gl.uniformMatrix4fv(p.u.u_m, false, f); gl.uniform2f(p.u.u_at, ...t.at); gl.bindVertexArray(t.tv); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.blobN, t.tn); } }
        p = use('bits'); common(p); if (z > 15.7) for (const [t, , f] of live) if (t.bn) { gl.uniformMatrix4fv(p.u.u_m, false, f); gl.uniform2f(p.u.u_at, ...t.at); gl.bindVertexArray(t.bv); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, t.bn); } if (bitn) { gl.uniformMatrix4fv(p.u.u_m, false, new Float32Array(M)); gl.uniform2f(p.u.u_at, 0, 0); gl.bindVertexArray(V.bits); gl.uniform1f(p.u.u_ghost, 1); gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, bitn); gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.uniform1f(p.u.u_ghost, 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, bitn); }
        if (folks) { p = use('folk', new Float32Array(M), [0, 0]); common(p); gl.uniform1f(p.u.u_big, big()); gl.bindVertexArray(V.folk); gl.bindBuffer(gl.ARRAY_BUFFER, B.folk); if (folkNew) { folkNew = false; gl.bufferData(gl.ARRAY_BUFFER, folk.subarray(0, folks * 20), gl.DYNAMIC_DRAW); } gl.uniform1f(p.u.u_ghost, 1); gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.manN, folks); gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.uniform1f(p.u.u_ghost, 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, B.manN, folks); }
      }
      gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
    }
  };
  // A last breath of fog, over the names and markers of places nobody's seen
  const veiled = { id: 'veil', type: 'custom', renderingMode: '2d', render(g) { if (!on || !veil || !cam) return; const z = map.getZoom(), a = map.getBearing() * Math.PI / 180, d = 16 * Math.sin(map.getPitch() * Math.PI / 180); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.shade); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, B.known); gl.activeTexture(gl.TEXTURE0); const p = use('veil', new Float32Array(cam.m)); common(p); gl.uniform3f(p.u.u_area, cam.mid[0], cam.mid[1], 9000 * 2 ** Math.max(0, 14 - z)); gl.uniform2f(p.u.u_to, -Math.sin(a) * d, -Math.cos(a) * d); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); } };
  let folkNew = false, bitsN = 0;
  const redo = () => { for (const t of tiles.values()) t.dirty = true; map.triggerRepaint(); };
  return {
    layer, veiled, get on() { return on; }, get tiles() { return tiles; }, get light() { return light; }, big, get touched() { return !!down; },
    time(h, wet = 0) { if (Math.abs(h - hour) < .02 && wet === (light.wet || 0)) return; hour = h; light = sky(h, wet); map.triggerRepaint(); },
    // which are whose: base 1, held 2, done with 3, full of the dead 4, chosen 5
    marks(all) { state.clear(); for (const [id, s] of all) state.set(id, s); redo(); },
    kinds(list) { keyed = list ? new Set(list) : false; redo(); },
    // what's been seen of the place: circles, [x, y, how far], in the game's metres. null: all of it
    know(at, circles) { if (!circles) { if (veil) { veil = 0; sees = null; map.triggerRepaint(); } return; } const [cx, cy] = pos(...at); patch = [cx - KM / 2, cy - KM / 2, KM, KM]; kg.globalCompositeOperation = 'source-over'; kg.fillStyle = '#000'; kg.fillRect(0, 0, SQ, SQ); kg.globalCompositeOperation = 'lighten'; const k = SQ / KM; for (const [x, y, r] of circles) { const [a, b] = pos(x, y), i = (a - patch[0]) * k, j = (b - patch[1]) * k, R = (r + 70) * k, gr = kg.createRadialGradient(i, j, Math.max(0, (r - 60) * k), i, j, R); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); kg.fillStyle = gr; kg.beginPath(); kg.arc(i, j, R, 0, 7); kg.fill(); } sees = kg.getImageData(0, 0, SQ, SQ).data; veil = 1; knownDirty = true; knownN++; map.triggerRepaint(); },
    clear(x, y) { if (!veil || !sees) return true; const [a, b] = pos(x, y), i = Math.floor((a - patch[0]) / KM * SQ), j = Math.floor((b - patch[1]) / KM * SQ); return i >= 0 && j >= 0 && i < SQ && j < SQ && sees[(j * SQ + i) * 4] > 120; },
    // What legs, flames, smoke and mist go by. It only moves on while the game does, or scrolling about while it's paused sets everybody walking on the spot
    run(dt) { secs = (secs + dt) % 10000; },
    windows(home, rest) { if (lamplit[0] === home && lamplit[1] === rest) return; lamplit = [home, rest]; map.triggerRepaint(); },      // whether there's a light on at home, and in the other places you've got
    // people and the dead. Each: x, y, which way (radians from east), gait, dead, luck, size, top, legs, skin, hair
    folk(list) { if (folk.length < list.length * 20) folk = new Float32Array(Math.ceil(list.length * 1.5) * 20); let i = 0; for (const f of list) { const [x, y] = pos(f.x, f.y); folk.set([x, y, f.z || 0, f.yaw || 0, f.gait || 0, f.dead ? 1 : 0, f.luck || 0, f.size || 1, ...f.top, ...f.legs, ...f.skin, ...f.hair], i); i += 20; } folks = list.length; folkNew = true; if (gl && folks && B.folk) map.triggerRepaint(); },
    // barricades, tents, anything made of boxes. Each: x, y, z, yaw, half-sizes ×3, colour ×3
    bits(list) { bits = new Float32Array(list.length * 10); list.forEach((b, i) => { const [x, y] = pos(b[0], b[1]); bits.set([x, y, ...b.slice(2)], i * 10); }); bitn = list.length; bitsN++; if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, B.bits); gl.bufferData(gl.ARRAY_BUFFER, bits, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, null); } map.triggerRepaint(); },
    lamps(list) { lampN = Math.min(14, list.length); list.slice(0, 14).forEach((l, i) => { const [x, y] = pos(l[0], l[1]); lampA.set([x, y, l[2], l[3]], i * 4); lampB.set(l[4], i * 3); }); map.triggerRepaint(); },
    // whatever's under a finger: the nearest wall or roof along the line of sight
    pick(px, py) {
      if (!cam || !close()) return null; const w = map.getContainer().clientWidth, h = map.getContainer().clientHeight; back ||= invert(cam.m); const at = d => { const a = px / w * 2 - 1, b = 1 - py / h * 2, q = [0, 1, 2, 3].map(i => back[i] * a + back[4 + i] * b + back[8 + i] * d + back[12 + i]); return [q[0] / q[3], q[1] / q[3], q[2] / q[3]]; }, A = at(-.5), D = at(.5), go = z => { const t = (z - A[2]) / (D[2] - A[2]); return [A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t]; };
      for (let z = 90; z >= 0; z -= z > 30 ? 2 : .75) { const [x, y] = go(z), id = this.over(x, y, z); if (id) return id; } return null;
    },
    over(x, y, z = 0) { for (const t of tiles.values()) { if (t.fresh) continue; const a = x - t.at[0], b = y - t.at[1]; if (a < -60 || b < -60 || a > WIDE + 60 || b > WIDE + 60) continue; for (const i of t.grid.get(Math.floor(a / 40) * 1000 + Math.floor(b / 40)) || []) { if (t.tops[i] < z) continue; let c = false; for (let k = t.from[i], j = t.from[i + 1] - 1; k < t.from[i + 1]; j = k++) { const X = t.shapes[k * 2], Y = t.shapes[k * 2 + 1], U = t.shapes[j * 2], W = t.shapes[j * 2 + 1]; if (Y > b !== W > b && a < (U - X) * (b - Y) / (W - Y) + X) c = !c; } if (c) return t.ids[i]; } } return null; },
    top(id) { for (const t of tiles.values()) { const i = t.where?.get(id); if (i !== undefined) return t.tops[i]; } return 6; },
    // where something this high up lands on the screen
    spot(x, y, z = 0) { if (!cam) return null; const [a, b] = pos(x, y), m = cam.m, w = m[3] * a + m[7] * b + m[11] * z + m[15]; return { x: ((m[0] * a + m[4] * b + m[8] * z + m[12]) / w + 1) / 2 * map.getContainer().clientWidth, y: (1 - (m[1] * a + m[5] * b + m[9] * z + m[13]) / w) / 2 * map.getContainer().clientHeight }; }
  };
}
