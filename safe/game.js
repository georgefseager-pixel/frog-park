var Bu=0,dh=1,zu=2;var as=1,Hu=2,Ks=3,Ti=0,qe=1,ci=2,os=0,kn=1,zi=2,uh=3,fh=4,Vu=5;var ls=100,Gu=101,Wu=102,qu=103,Xu=104,$u=200,Yu=201,Zu=202,Qu=203,ph=204,mh=205,Ju=206,Ku=207,ju=208,tf=209,ef=210,nf=211,sf=212,rf=213,af=214,co=0,ho=1,uo=2,Os=3,fo=4,po=5,Bs=6,mo=7,gh=0,of=1,lf=2,en=0,xh=1,_h=2,vh=3,yh=4,Mh=5,Sh=6,aa=7,Jc="attached",cf="detached",bh=300,vn=301,On=302,oa=303,la=304,go=1e3,Yi=1001,xo=1002,Re=1003,Qo=1004;var wh=1005;var Oe=1006,hf=1007;var cs=1008;var fi=1009,Eh=1010,Th=1011,js=1012,Jo=1013,Hi=1014,pi=1015,Vi=1016,Ko=1017,jo=1018,hs=1020,Ah=35902,Rh=35899,Ch=1021,Ih=1022,mi=1023,Qi=1026,nn=1027,tr=1028,tl=1029,Bn=1030,el=1031;var il=1033,ca=33776,ha=33777,da=33778,ua=33779,nl=35840,sl=35841,rl=35842,al=35843,ol=36196,ll=37492,cl=37496,hl=37488,dl=37489,fa=37490,ul=37491,fl=37808,pl=37809,ml=37810,gl=37811,xl=37812,_l=37813,vl=37814,yl=37815,Ml=37816,Sl=37817,bl=37818,wl=37819,El=37820,Tl=37821,Al=36492,Rl=36494,Cl=36495,Il=36283,Ll=36284,pa=36285,Pl=36286;var Er=2300,_o=2301,oo=2302,Kc=2303,jc=2400,th=2401,eh=2402;var df=3200;var Dl=0,uf=1,yn="",Ve="srgb",Tr="srgb-linear",Ar="linear",ve="srgb";var lo=7680;var ff=519,pf=512,mf=513,gf=514,Lh=515,xf=516,_f=517,Ph=518,Dh=519,vf=35044;var Nh="300 es",Ei=2e3,zs=2001;function o0(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var l0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(l0.Float16Array=Float16Array);function c0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Rr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function yf(){let s=Rr("canvas");return s.style.display="block",s}var Yd={},Hs=null;function Uh(...s){let t="THREE."+s.shift();Hs?Hs("log",t,...s):console.log(t,...s)}function Mf(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Dt(...s){s=Mf(s);let t="THREE."+s.shift();if(Hs)Hs("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function zt(...s){s=Mf(s);let t="THREE."+s.shift();if(Hs)Hs("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Zi(...s){let t=s.join(" ");t in Yd||(Yd[t]=!0,Dt(...s))}function Sf(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var bf={[co]:co,[uo]:Bs,[fo]:fo,[Os]:po,[ho]:ho,[Bs]:uo,[mo]:mo,[po]:Os},Ji=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}},ti=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Mc=Math.PI/180,vo=180/Math.PI;function ds(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ti[s&255]+ti[s>>8&255]+ti[s>>16&255]+ti[s>>24&255]+"-"+ti[t&255]+ti[t>>8&255]+"-"+ti[t>>16&15|64]+ti[t>>24&255]+"-"+ti[e&63|128]+ti[e>>8&255]+"-"+ti[e>>16&255]+ti[e>>24&255]+ti[i&255]+ti[i>>8&255]+ti[i>>16&255]+ti[i>>24&255]).toLowerCase()}function re(s,t,e){return Math.max(t,Math.min(e,s))}function h0(s,t){return(s%t+t)%t}function Sc(s,t,e){return(1-e)*s+e*t}function Nl(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Fh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function d0(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Fh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function u0(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Fh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var Vh=class Vh{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(re(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(re(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Vh.prototype.isVector2=!0;var rt=Vh,We=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],d=r[a+0],f=r[a+1],g=r[a+2],x=r[a+3];if(u!==x||l!==d||c!==f||h!==g){let m=l*d+c*f+h*g+u*x;m<0&&(d=-d,f=-f,g=-g,x=-x,m=-m);let p=1-o;if(m<.9995){let v=Math.acos(m),M=Math.sin(v);p=Math.sin(p*v)/M,o=Math.sin(o*v)/M,l=l*p+d*o,c=c*p+f*o,h=h*p+g*o,u=u*p+x*o}else{l=l*p+d*o,c=c*p+f*o,h=h*p+g*o,u=u*p+x*o;let v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(r/2),d=l(i/2),f=l(n/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:Dt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-n)*f}else if(i>o&&i>u){let f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(n+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-i-u);this._w=(r-c)/f,this._x=(n+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-o);this._w=(a-n)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(re(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Gh=class Gh{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Zd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Zd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-r*n),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=n+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(re(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return bc.copy(this).projectOnVector(t),this.sub(bc)}reflect(t){return this.sub(bc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(re(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Gh.prototype.isVector3=!0;var L=Gh,bc=new L,Zd=new We,Wh=class Wh{constructor(t,e,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c)}set(t,e,i,n,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],g=i[8],x=n[0],m=n[3],p=n[6],v=n[1],M=n[4],y=n[7],T=n[2],b=n[5],_=n[8];return r[0]=a*x+o*v+l*T,r[3]=a*m+o*M+l*b,r[6]=a*p+o*y+l*_,r[1]=c*x+h*v+u*T,r[4]=c*m+h*M+u*b,r[7]=c*p+h*y+u*_,r[2]=d*x+f*v+g*T,r[5]=d*m+f*M+g*b,r[8]=d*p+f*y+g*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=e*u+i*d+n*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=u*x,t[1]=(n*c-h*i)*x,t[2]=(o*i-n*a)*x,t[3]=d*x,t[4]=(h*e-n*l)*x,t[5]=(n*r-o*e)*x,t[6]=f*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Zi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(wc.makeScale(t,e)),this}rotate(t){return Zi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(wc.makeRotation(-t)),this}translate(t,e){return Zi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(wc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Wh.prototype.isMatrix3=!0;var qt=Wh,wc=new qt,Qd=new qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Jd=new qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function f0(){let s={enabled:!0,workingColorSpace:Tr,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ve&&(n.r=pn(n.r),n.g=pn(n.g),n.b=pn(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ve&&(n.r=ks(n.r),n.g=ks(n.g),n.b=ks(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===yn?Ar:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Tr]:{primaries:t,whitePoint:i,transfer:Ar,toXYZ:Qd,fromXYZ:Jd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ve},outputColorSpaceConfig:{drawingBufferColorSpace:Ve}},[Ve]:{primaries:t,whitePoint:i,transfer:ve,toXYZ:Qd,fromXYZ:Jd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ve}}}),s}var le=f0();function pn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ks(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var bs,yo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{bs===void 0&&(bs=Rr("canvas")),bs.width=t.width,bs.height=t.height;let n=bs.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=bs}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Rr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=pn(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(pn(e[i]/255)*255):e[i]=pn(e[i]);return{data:e,width:t.width,height:t.height}}else return Dt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},p0=0,Vs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:p0++}),this.uuid=ds(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(Ec(n[a].image)):r.push(Ec(n[a]))}else r=Ec(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function Ec(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?yo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Dt("Texture: Unable to serialize Texture."),{})}var m0=0,Tc=new L,li=class s extends Ji{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=Yi,n=Yi,r=Oe,a=cs,o=mi,l=fi,c=s.DEFAULT_ANISOTROPY,h=yn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:m0++}),this.uuid=ds(),this.name="",this.source=new Vs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Tc).x}get height(){return this.source.getSize(Tc).y}get depth(){return this.source.getSize(Tc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Dt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Dt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==bh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case go:t.x=t.x-Math.floor(t.x);break;case Yi:t.x=t.x<0?0:1;break;case xo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case go:t.y=t.y-Math.floor(t.y);break;case Yi:t.y=t.y<0?0:1;break;case xo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};li.DEFAULT_IMAGE=null;li.DEFAULT_MAPPING=bh;li.DEFAULT_ANISOTROPY=1;var qh=class qh{constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=re(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,y=(f+1)/2,T=(p+1)/2,b=(h+d)/4,_=(u+x)/4,w=(g+m)/4;return M>y&&M>T?M<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(M),n=b/i,r=_/i):y>T?y<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(y),i=b/n,r=w/n):T<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(T),i=_/r,n=w/r),this.set(i,n,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-x)/v,this.z=(d-h)/v,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this.w=re(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this.w=re(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(re(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};qh.prototype.isVector4=!0;var de=qh,Mo=class extends Ji{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Oe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new de(0,0,t,e),this.scissorTest=!1,this.viewport=new de(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new li({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Oe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let n=this._depthTexture;this.textures.length===0&&n!==null&&n.renderTarget===this&&(n.image.width=t,n.image.height=e,n.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new Vs(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},_i=class extends Mo{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Cr=class extends li{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Re,this.minFilter=Re,this.wrapR=Yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var So=class extends li{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Re,this.minFilter=Re,this.wrapR=Yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Zo=class Zo{constructor(t,e,i,n,r,a,o,l,c,h,u,d,f,g,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c,h,u,d,f,g,x,m)}set(t,e,i,n,r,a,o,l,c,h,u,d,f,g,x,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=n,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Zo().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/ws.setFromMatrixColumn(t,0).length(),r=1/ws.setFromMatrixColumn(t,1).length(),a=1/ws.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d+x*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,g=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-x*u}else if(t.order==="XZY"){let d=a*l,f=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(g0,t,x0)}lookAt(t,e,i){let n=this.elements;return gi.subVectors(t,e),gi.lengthSq()===0&&(gi.z=1),gi.normalize(),An.crossVectors(i,gi),An.lengthSq()===0&&(Math.abs(i.z)===1?gi.x+=1e-4:gi.z+=1e-4,gi.normalize(),An.crossVectors(i,gi)),An.normalize(),Ia.crossVectors(gi,An),n[0]=An.x,n[4]=Ia.x,n[8]=gi.x,n[1]=An.y,n[5]=Ia.y,n[9]=gi.y,n[2]=An.z,n[6]=Ia.z,n[10]=gi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],g=i[2],x=i[6],m=i[10],p=i[14],v=i[3],M=i[7],y=i[11],T=i[15],b=n[0],_=n[4],w=n[8],C=n[12],A=n[1],D=n[5],B=n[9],N=n[13],z=n[2],W=n[6],O=n[10],U=n[14],X=n[3],q=n[7],Y=n[11],st=n[15];return r[0]=a*b+o*A+l*z+c*X,r[4]=a*_+o*D+l*W+c*q,r[8]=a*w+o*B+l*O+c*Y,r[12]=a*C+o*N+l*U+c*st,r[1]=h*b+u*A+d*z+f*X,r[5]=h*_+u*D+d*W+f*q,r[9]=h*w+u*B+d*O+f*Y,r[13]=h*C+u*N+d*U+f*st,r[2]=g*b+x*A+m*z+p*X,r[6]=g*_+x*D+m*W+p*q,r[10]=g*w+x*B+m*O+p*Y,r[14]=g*C+x*N+m*U+p*st,r[3]=v*b+M*A+y*z+T*X,r[7]=v*_+M*D+y*W+T*q,r[11]=v*w+M*B+y*O+T*Y,r[15]=v*C+M*N+y*U+T*st,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],x=t[7],m=t[11],p=t[15],v=l*f-c*d,M=o*f-c*u,y=o*d-l*u,T=a*f-c*h,b=a*d-l*h,_=a*u-o*h;return e*(x*v-m*M+p*y)-i*(g*v-m*T+p*b)+n*(g*M-x*T+p*_)-r*(g*y-x*b+m*_)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],x=t[13],m=t[14],p=t[15],v=e*o-i*a,M=e*l-n*a,y=e*c-r*a,T=i*l-n*o,b=i*c-r*o,_=n*c-r*l,w=h*x-u*g,C=h*m-d*g,A=h*p-f*g,D=u*m-d*x,B=u*p-f*x,N=d*p-f*m,z=v*N-M*B+y*D+T*A-b*C+_*w;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let W=1/z;return t[0]=(o*N-l*B+c*D)*W,t[1]=(n*B-i*N-r*D)*W,t[2]=(x*_-m*b+p*T)*W,t[3]=(d*b-u*_-f*T)*W,t[4]=(l*A-a*N-c*C)*W,t[5]=(e*N-n*A+r*C)*W,t[6]=(m*y-g*_-p*M)*W,t[7]=(h*_-d*y+f*M)*W,t[8]=(a*B-o*A+c*w)*W,t[9]=(i*A-e*B-r*w)*W,t[10]=(g*b-x*y+p*v)*W,t[11]=(u*y-h*b-f*v)*W,t[12]=(o*C-a*D-l*w)*W,t[13]=(e*D-i*C+n*w)*W,t[14]=(x*M-g*T-m*v)*W,t[15]=(h*T-u*M+d*v)*W,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,x=a*h,m=a*u,p=o*u,v=l*c,M=l*h,y=l*u,T=i.x,b=i.y,_=i.z;return n[0]=(1-(x+p))*T,n[1]=(f+y)*T,n[2]=(g-M)*T,n[3]=0,n[4]=(f-y)*b,n[5]=(1-(d+p))*b,n[6]=(m+v)*b,n[7]=0,n[8]=(g+M)*_,n[9]=(m-v)*_,n[10]=(1-(d+x))*_,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=ws.set(n[0],n[1],n[2]).length(),o=ws.set(n[4],n[5],n[6]).length(),l=ws.set(n[8],n[9],n[10]).length();r<0&&(a=-a),Di.copy(this);let c=1/a,h=1/o,u=1/l;return Di.elements[0]*=c,Di.elements[1]*=c,Di.elements[2]*=c,Di.elements[4]*=h,Di.elements[5]*=h,Di.elements[6]*=h,Di.elements[8]*=u,Di.elements[9]*=u,Di.elements[10]*=u,e.setFromRotationMatrix(Di),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,r,a,o=Ei,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(i-n),d=(e+t)/(e-t),f=(i+n)/(i-n),g,x;if(l)g=r/(a-r),x=a*r/(a-r);else if(o===Ei)g=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===zs)g=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=Ei,l=!1){let c=this.elements,h=2/(e-t),u=2/(i-n),d=-(e+t)/(e-t),f=-(i+n)/(i-n),g,x;if(l)g=1/(a-r),x=a/(a-r);else if(o===Ei)g=-2/(a-r),x=-(a+r)/(a-r);else if(o===zs)g=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};Zo.prototype.isMatrix4=!0;var Ht=Zo,ws=new L,Di=new Ht,g0=new L(0,0,0),x0=new L(1,1,1),An=new L,Ia=new L,gi=new L,Kd=new Ht,jd=new We,Ki=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],f=n[10];switch(e){case"XYZ":this._y=Math.asin(re(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-re(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(re(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-re(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(re(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Dt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Kd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Kd,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return jd.setFromEuler(this),this.setFromQuaternion(jd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ki.DEFAULT_ORDER="XYZ";var Gs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},_0=0,tu=new L,Es=new We,cn=new Ht,La=new L,fr=new L,v0=new L,y0=new We,eu=new L(1,0,0),iu=new L(0,1,0),nu=new L(0,0,1),su={type:"added"},M0={type:"removed"},Ts={type:"childadded",child:null},Ac={type:"childremoved",child:null},Rc=!0,Cc=!0,ni=class s extends Ji{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_0++}),this.uuid=ds(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new L,e=new Ki,i=new We,n=new L(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Ht},normalMatrix:{value:new qt}}),this.matrix=new Ht,this.matrixWorld=new Ht,this.matrixAutoUpdate=Rc,this.matrixWorldAutoUpdate=Cc,this.matrixWorldNeedsUpdate=!1,this.layers=new Gs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.multiply(Es),this}rotateOnWorldAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.premultiply(Es),this}rotateX(t){return this.rotateOnAxis(eu,t)}rotateY(t){return this.rotateOnAxis(iu,t)}rotateZ(t){return this.rotateOnAxis(nu,t)}translateOnAxis(t,e){return tu.copy(t).applyQuaternion(this.quaternion),this.position.add(tu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(eu,t)}translateY(t){return this.translateOnAxis(iu,t)}translateZ(t){return this.translateOnAxis(nu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(cn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?La.copy(t):La.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?cn.lookAt(fr,La,this.up):cn.lookAt(La,fr,this.up),this.quaternion.setFromRotationMatrix(cn),n&&(cn.extractRotation(n.matrixWorld),Es.setFromRotationMatrix(cn),this.quaternion.premultiply(Es.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(zt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(su),Ts.child=t,this.dispatchEvent(Ts),Ts.child=null):zt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(M0),Ac.child=t,this.dispatchEvent(Ac),Ac.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),cn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),cn.multiply(t.parent.matrixWorld)),t.applyMatrix4(cn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(su),Ts.child=t,this.dispatchEvent(Ts),Ts.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,t,v0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,y0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,n.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(n.count=this.count),this.isInstancedMesh&&(n.type="InstancedMesh",n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(n.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Zi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Rc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Zi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Rc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Zi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Cc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Zi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Cc=t}};ni.DEFAULT_UP=new L(0,1,0);var pe=class extends ni{constructor(){super(),this.isGroup=!0,this.type="Group"}},S0={type:"move"},Ws=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new pe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new pe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new pe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,i),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(S0)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new pe;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},wf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ni={h:0,s:0,l:0},Yn={h:0,s:0,l:0};function Ic(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var kt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ve){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,le.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=le.workingColorSpace){return this.r=t,this.g=e,this.b=i,le.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=le.workingColorSpace){if(t=h0(t,1),e=re(e,0,1),i=re(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Ic(a,r,t+1/3),this.g=Ic(a,r,t),this.b=Ic(a,r,t-1/3)}return le.colorSpaceToWorking(this,n),this}setStyle(t,e=Ve){function i(r){r!==void 0&&parseFloat(r)<1&&Dt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Dt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Dt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ve){let i=wf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Dt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=pn(t.r),this.g=pn(t.g),this.b=pn(t.b),this}copyLinearToSRGB(t){return this.r=ks(t.r),this.g=ks(t.g),this.b=ks(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ve){return le.workingToColorSpace(ei.copy(this),t),Math.round(re(ei.r*255,0,255))*65536+Math.round(re(ei.g*255,0,255))*256+Math.round(re(ei.b*255,0,255))}getHexString(t=Ve){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=le.workingColorSpace){le.workingToColorSpace(ei.copy(this),e);let i=ei.r,n=ei.g,r=ei.b,a=Math.max(i,n,r),o=Math.min(i,n,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=le.workingColorSpace){return le.workingToColorSpace(ei.copy(this),e),t.r=ei.r,t.g=ei.g,t.b=ei.b,t}getStyle(t=Ve){le.workingToColorSpace(ei.copy(this),t);let e=ei.r,i=ei.g,n=ei.b;return t!==Ve?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Ni),this.setHSL(Ni.h+t,Ni.s+e,Ni.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ni),t.getHSL(Yn),Ni.s===0&&(Ni.h=Yn.h),Yn.s===0&&(Yn.h=Ni.h);let i=Sc(Ni.h,Yn.h,e),n=Sc(Ni.s,Yn.s,e),r=Sc(Ni.l,Yn.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ei=new kt;kt.NAMES=wf;var Ir=class s{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new kt(t),this.near=e,this.far=i}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Lr=class extends ni{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ki,this.environmentIntensity=1,this.environmentRotation=new Ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ui=new L,hn=new L,Lc=new L,dn=new L,As=new L,Rs=new L,ru=new L,Pc=new L,Dc=new L,Nc=new L,Uc=new de,Fc=new de,kc=new de,Pr=class s{constructor(t=new L,e=new L,i=new L){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Ui.subVectors(t,e),n.cross(Ui);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Ui.subVectors(n,e),hn.subVectors(i,e),Lc.subVectors(t,e);let a=Ui.dot(Ui),o=Ui.dot(hn),l=Ui.dot(Lc),c=hn.dot(hn),h=hn.dot(Lc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,dn)===null?!1:dn.x>=0&&dn.y>=0&&dn.x+dn.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,dn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,dn.x),l.addScaledVector(a,dn.y),l.addScaledVector(o,dn.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return Uc.setScalar(0),Fc.setScalar(0),kc.setScalar(0),Uc.fromBufferAttribute(t,e),Fc.fromBufferAttribute(t,i),kc.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(Uc,r.x),a.addScaledVector(Fc,r.y),a.addScaledVector(kc,r.z),a}static isFrontFacing(t,e,i,n){return Ui.subVectors(i,e),hn.subVectors(t,e),Ui.cross(hn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ui.subVectors(this.c,this.b),hn.subVectors(this.a,this.b),Ui.cross(hn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,a,o;As.subVectors(n,i),Rs.subVectors(r,i),Pc.subVectors(t,i);let l=As.dot(Pc),c=Rs.dot(Pc);if(l<=0&&c<=0)return e.copy(i);Dc.subVectors(t,n);let h=As.dot(Dc),u=Rs.dot(Dc);if(h>=0&&u<=h)return e.copy(n);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(As,a);Nc.subVectors(t,r);let f=As.dot(Nc),g=Rs.dot(Nc);if(g>=0&&f<=g)return e.copy(r);let x=f*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(Rs,o);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return ru.subVectors(r,n),o=(u-h)/(u-h+(f-g)),e.copy(n).addScaledVector(ru,o);let p=1/(m+x+d);return a=x*p,o=d*p,e.copy(i).addScaledVector(As,a).addScaledVector(Rs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Oi=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Fi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Fi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Fi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Fi):Fi.fromBufferAttribute(r,a),Fi.applyMatrix4(t.matrixWorld),this.expandByPoint(Fi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Pa.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Pa.copy(i.boundingBox)),Pa.applyMatrix4(t.matrixWorld),this.union(Pa)}let n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Fi),Fi.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(pr),Da.subVectors(this.max,pr),Cs.subVectors(t.a,pr),Is.subVectors(t.b,pr),Ls.subVectors(t.c,pr),!Oc(b0,Cs,Is,Ls,Da)))return!1;Rn.subVectors(Is,Cs),Cn.subVectors(Ls,Is),Zn.subVectors(Cs,Ls);let e=[0,-Rn.z,Rn.y,0,-Cn.z,Cn.y,0,-Zn.z,Zn.y,Rn.z,0,-Rn.x,Cn.z,0,-Cn.x,Zn.z,0,-Zn.x,-Rn.y,Rn.x,0,-Cn.y,Cn.x,0,-Zn.y,Zn.x,0];return Oc(e,Cs,Is,Ls,Da)?(Na.crossVectors(Rn,Cn),e=[Na.x,Na.y,Na.z],Oc(e,Cs,Is,Ls,Da)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Fi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Fi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(un[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),un[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),un[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),un[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),un[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),un[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),un[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),un[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(un),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},un=[new L,new L,new L,new L,new L,new L,new L,new L],Fi=new L,Pa=new Oi,Cs=new L,Is=new L,Ls=new L,Rn=new L,Cn=new L,Zn=new L,pr=new L,Da=new L,Na=new L,Qn=new L,b0=[1,0,0,0,1,0,0,0,1];function Oc(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){Qn.fromArray(s,r);let o=n.x*Math.abs(Qn.x)+n.y*Math.abs(Qn.y)+n.z*Math.abs(Qn.z),l=t.dot(Qn),c=e.dot(Qn),h=i.dot(Qn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ke=new L,Ua=new rt,w0=0,Ge=class extends Ji{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:w0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=vf,this.updateRanges=[],this.gpuType=pi,this.version=0,this._normalizationScale=t!==void 0?Fh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Ua.fromBufferAttribute(this,e),Ua.applyMatrix3(t),this.setXY(e,Ua.x,Ua.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix3(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix4(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.applyNormalMatrix(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ke.fromBufferAttribute(this,e),ke.transformDirection(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):d0(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):u0(t,this.array)}};var Dr=class extends Ge{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Nr=class extends Ge{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Vt=class extends Ge{constructor(t,e,i){super(new Float32Array(t),e,i)}},E0=new Oi,mr=new L,Bc=new L,vi=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):E0.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;mr.subVectors(t,this.center);let e=mr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(mr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Bc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(mr.copy(t.center).add(Bc)),this.expandByPoint(mr.copy(t.center).sub(Bc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},T0=0,wi=new Ht,zc=new ni,Ps=new L,xi=new Oi,gr=new Oi,Xi=new L,Fa=new L,ka=new L,we=class s extends Ji{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:T0++}),this.uuid=ds(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(o0(t)?Nr:Dr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new qt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return wi.makeRotationFromQuaternion(t),this.applyMatrix4(wi),this}rotateX(t){return wi.makeRotationX(t),this.applyMatrix4(wi),this}rotateY(t){return wi.makeRotationY(t),this.applyMatrix4(wi),this}rotateZ(t){return wi.makeRotationZ(t),this.applyMatrix4(wi),this}translate(t,e,i){return wi.makeTranslation(t,e,i),this.applyMatrix4(wi),this}scale(t,e,i){return wi.makeScale(t,e,i),this.applyMatrix4(wi),this}lookAt(t){return zc.lookAt(t),zc.updateMatrix(),this.applyMatrix4(zc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ps).negate(),this.translate(Ps.x,Ps.y,Ps.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Vt(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Dt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Oi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];xi.setFromBufferAttribute(r),this.morphTargetsRelative?(Fa.addVectors(this.boundingBox.min,xi.min),ka.addVectors(this.boundingBox.max,xi.max),this.boundingBox.expandByPoint(Fa),this.boundingBox.expandByPoint(ka)):(this.boundingBox.expandByPoint(xi.min),this.boundingBox.expandByPoint(xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let i=this.boundingSphere.center;if(xi.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];gr.setFromBufferAttribute(o),this.morphTargetsRelative?(Fa.addVectors(xi.min,gr.min),ka.addVectors(xi.max,gr.max),xi.expandByPoint(Fa),xi.expandByPoint(ka)):(xi.expandByPoint(gr.min),xi.expandByPoint(gr.max))}xi.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)Xi.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Xi));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Xi.fromBufferAttribute(o,c),l&&(Ps.fromBufferAttribute(t,c),Xi.add(Ps)),n=Math.max(n,i.distanceToSquared(Xi))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ge(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let C=0;C<i.count;C++)o[C]=new L,l[C]=new L;let h=new L,u=new L,d=new L,f=new rt,g=new rt,x=new rt,m=new L,p=new L;function v(C,A,D){c[C]=c[A]=c[D]=1,h.fromBufferAttribute(i,C),u.fromBufferAttribute(i,A),d.fromBufferAttribute(i,D),f.fromBufferAttribute(r,C),g.fromBufferAttribute(r,A),x.fromBufferAttribute(r,D),u.sub(h),d.sub(h),g.sub(f),x.sub(f);let B=1/(g.x*x.y-x.x*g.y);isFinite(B)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(d,-g.y).multiplyScalar(B),p.copy(d).multiplyScalar(g.x).addScaledVector(u,-x.x).multiplyScalar(B),o[C].add(m),o[A].add(m),o[D].add(m),l[C].add(p),l[A].add(p),l[D].add(p))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let C=0,A=M.length;C<A;++C){let D=M[C],B=D.start,N=D.count;for(let z=B,W=Math.min(t.count,B+N);z<W;z+=3)v(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let y=new L,T=new L,b=new L,_=new L;function w(C){b.fromBufferAttribute(n,C),_.copy(b);let A=o[C];y.copy(A),y.sub(b.multiplyScalar(b.dot(A))).normalize(),y.lengthSq()===0&&(Math.abs(_.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(_,y).normalize()),T.crossVectors(_,A);let B=T.dot(l[C])<0?-1:1;a.setXYZW(C,y.x,y.y,y.z,B)}for(let C=0,A=i.count;C<A;++C)c[C]&&w(C);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Ge(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let n=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){let g=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);n.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)n.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Xi.fromBufferAttribute(t,e),Xi.normalize(),t.setXYZ(e,Xi.x,Xi.y,Xi.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new Ge(d,h,u)}if(this.index===null)return Dt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,i);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Hc=new L,A0=new L,R0=new qt,ki=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=Hc.subVectors(i,e).cross(A0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(Hc),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||R0.getNormalMatrix(t),n=this.coplanarPoint(Hc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},C0=0,mn=class extends Ji{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:C0++}),this.uuid=ds(),this.name="",this.type="Material",this.blending=kn,this.side=Ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ph,this.blendDst=mh,this.blendEquation=ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new kt(0,0,0),this.blendAlpha=0,this.depthFunc=Os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ff,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lo,this.stencilZFail=lo,this.stencilZPass=lo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Dt(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Dt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new kt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ki().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new rt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new rt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var fn=new L,Vc=new L,Oa=new L,Ba=new L,ts=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,fn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=fn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(fn.copy(this.origin).addScaledVector(this.direction,e),fn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Vc.copy(t).add(e).multiplyScalar(.5),Oa.copy(e).sub(t).normalize(),Ba.copy(this.origin).sub(Vc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Oa),o=Ba.dot(this.direction),l=-Ba.dot(Oa),c=Ba.lengthSq(),h=Math.abs(1-a*a),u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(Vc).addScaledVector(Oa,d),f}intersectSphere(t,e){if(t.radius<0)return null;fn.subVectors(t.center,this.origin);let i=fn.dot(this.direction),n=fn.dot(fn)-i*i,r=t.radius*t.radius;if(n>r)return null;let a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,fn)!==null}intersectTriangle(t,e,i,n,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,g=e.x-a.x,x=e.y-a.y,m=e.z-a.z,p=i.x-a.x,v=i.y-a.y,M=i.z-a.z,y=Math.abs(l),T=Math.abs(c),b=Math.abs(h),_,w,C,A,D,B,N,z,W,O,U,X;if(y>=T&&y>=b?(C=l,B=u,W=g,X=p,l>=0?(_=c,w=h,A=d,D=f,N=x,z=m,O=v,U=M):(_=h,w=c,A=f,D=d,N=m,z=x,O=M,U=v)):T>=b?(C=c,B=d,W=x,X=v,c>=0?(_=h,w=l,A=f,D=u,N=m,z=g,O=M,U=p):(_=l,w=h,A=u,D=f,N=g,z=m,O=p,U=M)):(C=h,B=f,W=m,X=M,h>=0?(_=l,w=c,A=u,D=d,N=g,z=x,O=p,U=v):(_=c,w=l,A=d,D=u,N=x,z=g,O=v,U=p)),C===0)return null;let q=_/C,Y=w/C,st=1/C,Mt=A-q*B,Nt=D-Y*B,Q=N-q*W,mt=z-Y*W,Et=O-q*X,Ut=U-Y*X,_t=Et*mt-Ut*Q,Ft=Mt*Ut-Nt*Et,Ee=Q*Nt-mt*Mt;if(n){if(_t<0||Ft<0||Ee<0)return null}else if((_t<0||Ft<0||Ee<0)&&(_t>0||Ft>0||Ee>0))return null;let Ot=_t+Ft+Ee;if(Ot===0)return null;let te=st*(_t*B+Ft*W+Ee*X);return(Ot>0?te<0:te>0)?null:this.at(te/Ot,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},di=class extends mn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ki,this.combine=gh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},au=new Ht,Jn=new ts,za=new vi,ou=new L,Ha=new L,Va=new L,Ga=new L,lu=new L,cu=new L,hu=new L,Wa=new rt,qa=new rt,Xa=new rt,Gc=new de,$a=new de,du=new L,Ya=new L,Yt=class extends ni{constructor(t=new we,e=new di){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let n=this.geometry,r=n.attributes[t],a=n.morphAttributes[t],o=n.morphTargetsRelative;i.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){$a.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Gc.fromBufferAttribute(a[c],e),o?$a.addScaledVector(Gc,u):$a.addScaledVector(Gc.sub(i),u))}i.add($a)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),za.copy(i.boundingSphere),za.applyMatrix4(r),Jn.copy(t.ray).recast(t.near),!(za.containsPoint(Jn.origin)===!1&&(Jn.intersectSphere(za,ou)===null||Jn.origin.distanceToSquared(ou)>(t.far-t.near)**2))&&(au.copy(r).invert(),Jn.copy(t.ray).applyMatrix4(au),!(i.boundingBox!==null&&Jn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Jn)))}_computeIntersections(t,e,i){let n,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],p=a[m.materialIndex],v=Math.max(m.start,f.start),M=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let y=v,T=M;y<T;y+=3){let b=o.getX(y),_=o.getX(y+1),w=o.getX(y+2);n=Za(this,p,t,i,c,h,u,b,_,w),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let g=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){let v=o.getX(m),M=o.getX(m+1),y=o.getX(m+2);n=Za(this,a,t,i,c,h,u,v,M,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],p=a[m.materialIndex],v=Math.max(m.start,f.start),M=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let y=v,T=M;y<T;y+=3){let b=y,_=y+1,w=y+2;n=Za(this,p,t,i,c,h,u,b,_,w),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let g=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){let v=m,M=m+1,y=m+2;n=Za(this,a,t,i,c,h,u,v,M,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}};function I0(s,t,e,i,n,r,a,o){let l;if(t.side===qe?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===Ti,o),l===null)return null;Ya.copy(o),Ya.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Ya);return c<e.near||c>e.far?null:{distance:c,point:Ya.clone(),object:s}}function Za(s,t,e,i,n,r,a,o,l,c){s.getVertexAttribute("position",o,Ha),s.getVertexAttribute("position",l,Va),s.getVertexAttribute("position",c,Ga);let h=I0(s,t,e,i,Ha,Va,Ga,du);if(h){let u=new L;Pr.getBarycoord(du,Ha,Va,Ga,u),n&&(s.getVertexAttribute("uv",o,Wa),s.getVertexAttribute("uv",l,qa),s.getVertexAttribute("uv",c,Xa),h.uv=new rt().addScaledVector(Wa,u.x).addScaledVector(qa,u.y).addScaledVector(Xa,u.z)),r&&(s.getVertexAttribute("uv1",o,Wa),s.getVertexAttribute("uv1",l,qa),s.getVertexAttribute("uv1",c,Xa),h.uv1=new rt().addScaledVector(Wa,u.x).addScaledVector(qa,u.y).addScaledVector(Xa,u.z)),a&&(s.getVertexAttribute("normal",o,lu),s.getVertexAttribute("normal",l,cu),s.getVertexAttribute("normal",c,hu),h.normal=new L().addScaledVector(lu,u.x).addScaledVector(cu,u.y).addScaledVector(hu,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new L,materialIndex:0};Pr.getNormal(Ha,Va,Ga,d.normal),h.face=d,h.barycoord=u}return h}var xr=new de,uu=new de,fu=new de,pu=new de,_r=new de,Qa=new L,Wc=new vi,mu=new Ht,qc=new ts,es=class extends Yt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Jc,this.bindMatrix=new Ht,this.bindMatrixInverse=new Ht,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Oi),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Qa),this.boundingBox.expandByPoint(Qa)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new vi),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Qa),this.boundingSphere.expandByPoint(Qa)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Wc.copy(this.boundingSphere),Wc.applyMatrix4(n),t.ray.intersectsSphere(Wc)!==!1&&(mu.copy(n).invert(),qc.copy(t.ray).applyMatrix4(mu),!(this.boundingBox!==null&&qc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,qc)))}getVertexAttribute(t,e,i){return super.getVertexAttribute(t,e,i),t==="position"?this.applyBoneTransform(e,i):(t==="normal"||t==="tangent")&&(_r.set(i.x,i.y,i.z,0),this.applyBoneTransform(e,_r),i.x=_r.x,i.y=_r.y,i.z=_r.z),i}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new de,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Jc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===cf?this.bindMatrixInverse.copy(this.bindMatrix).invert():Dt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;uu.fromBufferAttribute(n.attributes.skinIndex,t),fu.fromBufferAttribute(n.attributes.skinWeight,t),e.isVector4?(xr.copy(e),e.set(0,0,0,0)):(xr.set(e.x,e.y,e.z,1),e.set(0,0,0)),xr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=fu.getComponent(r);if(a!==0){let o=uu.getComponent(r);pu.copy(xr).applyMatrix4(i.boneInverses[o]).applyMatrix4(i.bones[o].matrixWorld),e.addScaledVector(pu,a)}}return e.isVector4&&(e.w=xr.w),e.applyMatrix4(this.bindMatrixInverse)}},Ln=class extends ni{constructor(){super(),this.isBone=!0,this.type="Bone"}},ji=class extends li{constructor(t=null,e=1,i=1,n,r,a,o,l,c=Re,h=Re,u,d){super(null,a,o,l,c,h,n,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},gu=new Ht,L0=new Ht,is=class s{constructor(t=[],e=[]){this.uuid=ds(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Dt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Ht)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new Ht;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:L0;gu.multiplyMatrices(o,e[r]),gu.toArray(i,r*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new ji(e,t,t,mi,pi);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let r=t.bones[i],a=e[r];a===void 0&&(Dt("Skeleton: No bone found with UUID:",r),a=new Ln),this.bones.push(a),this.boneInverses.push(new Ht().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,r=e.length;n<r;n++){let a=e[n];t.bones.push(a.uuid);let o=i[n];t.boneInverses.push(o.toArray())}return t}},Ur=class extends Ge{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ds=new Ht,xu=new Ht,Ja=[],_u=new Oi,P0=new Ht,vr=new Yt,yr=new vi,Fr=class extends Yt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ur(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,P0)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Oi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ds),_u.copy(t.boundingBox).applyMatrix4(Ds),this.boundingBox.union(_u)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new vi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ds),yr.copy(t.boundingSphere).applyMatrix4(Ds),this.boundingSphere.union(yr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(vr.geometry=this.geometry,vr.material=this.material,vr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yr.copy(this.boundingSphere),yr.applyMatrix4(i),t.ray.intersectsSphere(yr)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,Ds),xu.multiplyMatrices(i,Ds),vr.matrixWorld=xu,vr.raycast(t,Ja);for(let a=0,o=Ja.length;a<o;a++){let l=Ja[a];l.instanceId=r,l.object=this,e.push(l)}Ja.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ur(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new ji(new Float32Array(n*this.count),n,this.count,tr,pi));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*t;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Kn=new vi,D0=new rt(.5,.5),Ka=new L,Pn=class{constructor(t=new ki,e=new ki,i=new ki,n=new ki,r=new ki,a=new ki){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ei,i=!1){let n=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],g=r[8],x=r[9],m=r[10],p=r[11],v=r[12],M=r[13],y=r[14],T=r[15];if(n[0].setComponents(c-a,f-h,p-g,T-v).normalize(),n[1].setComponents(c+a,f+h,p+g,T+v).normalize(),n[2].setComponents(c+o,f+u,p+x,T+M).normalize(),n[3].setComponents(c-o,f-u,p-x,T-M).normalize(),i)n[4].setComponents(l,d,m,y).normalize(),n[5].setComponents(c-l,f-d,p-m,T-y).normalize();else if(n[4].setComponents(c-l,f-d,p-m,T-y).normalize(),e===Ei)n[5].setComponents(c+l,f+d,p+m,T+y).normalize();else if(e===zs)n[5].setComponents(l,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Kn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Kn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Kn)}intersectsSprite(t){Kn.center.set(0,0,0);let e=D0.distanceTo(t.center);return Kn.radius=.7071067811865476+e,Kn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Kn)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Ka.x=n.normal.x>0?t.max.x:t.min.x,Ka.y=n.normal.y>0?t.max.y:t.min.y,Ka.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Ka)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},vu=new Ht,bo=class s{constructor(){this.coordinateSystem=Ei,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];vu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new Pn),i[n].setFromProjectionMatrix(vu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new Pn),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var wo=class extends mn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new kt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Eo=new L,To=new L,yu=new Ht,Mr=new ts,ja=new vi,Xc=new L,Mu=new L,Ao=class extends ni{constructor(t=new we,e=new wo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let n=1,r=e.count;n<r;n++)Eo.fromBufferAttribute(e,n-1),To.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=Eo.distanceTo(To);t.setAttribute("lineDistance",new Vt(i,1))}else Dt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ja.copy(i.boundingSphere),ja.applyMatrix4(n),ja.radius+=r,t.ray.intersectsSphere(ja)===!1)return;yu.copy(n).invert(),Mr.copy(t.ray).applyMatrix4(yu);let o=r/n.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let x=f,m=g-1;x<m;x+=c){let p=h.getX(x),v=h.getX(x+1),M=to(this,t,Mr,l,p,v,x);M&&e.push(M)}if(this.isLineLoop){let x=h.getX(g-1),m=h.getX(f),p=to(this,t,Mr,l,x,m,g-1);p&&e.push(p)}}else{let f=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let x=f,m=g-1;x<m;x+=c){let p=to(this,t,Mr,l,x,x+1,x);p&&e.push(p)}if(this.isLineLoop){let x=to(this,t,Mr,l,g-1,f,g-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function to(s,t,e,i,n,r,a){let o=s.geometry.attributes.position;if(Eo.fromBufferAttribute(o,n),To.fromBufferAttribute(o,r),e.distanceSqToSegment(Eo,To,Xc,Mu)>i)return;Xc.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Xc);if(!(c<t.near||c>t.far))return{distance:c,point:Mu.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Su=new L,bu=new L,kr=class extends Ao{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let n=0,r=e.count;n<r;n+=2)Su.fromBufferAttribute(e,n),bu.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+Su.distanceTo(bu);t.setAttribute("lineDistance",new Vt(i,1))}else Dt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Or=class extends li{constructor(t=[],e=vn,i,n,r,a,o,l,c,h){super(t,e,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Bi=class extends li{constructor(t,e,i,n,r,a,o,l,c){super(t,e,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var gn=class extends li{constructor(t,e,i=Hi,n,r,a,o=Re,l=Re,c,h=Qi,u=1){if(h!==Qi&&h!==nn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Vs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Br=class extends gn{constructor(t,e=Hi,i=vn,n,r,a=Re,o=Re,l,c=Qi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},zr=class extends li{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},xn=class s extends we{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};let o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,n,a,2),g("x","z","y",1,-1,t,i,-e,n,a,3),g("x","y","z",1,-1,t,e,i,n,r,4),g("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new Vt(c,3)),this.setAttribute("normal",new Vt(h,3)),this.setAttribute("uv",new Vt(u,2));function g(x,m,p,v,M,y,T,b,_,w,C){let A=y/_,D=T/w,B=y/2,N=T/2,z=b/2,W=_+1,O=w+1,U=0,X=0,q=new L;for(let Y=0;Y<O;Y++){let st=Y*D-N;for(let Mt=0;Mt<W;Mt++){let Nt=Mt*A-B;q[x]=Nt*v,q[m]=st*M,q[p]=z,c.push(q.x,q.y,q.z),q[x]=0,q[m]=0,q[p]=b>0?1:-1,h.push(q.x,q.y,q.z),u.push(Mt/_),u.push(1-Y/w),U+=1}}for(let Y=0;Y<w;Y++)for(let st=0;st<_;st++){let Mt=d+st+W*Y,Nt=d+st+W*(Y+1),Q=d+(st+1)+W*(Y+1),mt=d+(st+1)+W*Y;l.push(Mt,Nt,mt),l.push(Nt,Q,mt),X+=6}o.addGroup(f,X,C),f+=X,d+=U}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Hr=class s extends we{constructor(t=1,e=1,i=4,n=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:i,radialSegments:n,heightSegments:r},e=Math.max(0,e),i=Math.max(1,Math.floor(i)),n=Math.max(3,Math.floor(n)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,g=i*2+r,x=n+1,m=new L,p=new L;for(let v=0;v<=g;v++){let M=0,y=0,T=0,b=0;if(v<=i){let C=v/i,A=C*Math.PI/2;y=-h-t*Math.cos(A),T=t*Math.sin(A),b=-t*Math.cos(A),M=C*u}else if(v<=i+r){let C=(v-i)/r;y=-h+C*e,T=t,b=0,M=u+C*d}else{let C=(v-i-r)/i,A=C*Math.PI/2;y=h+t*Math.sin(A),T=t*Math.cos(A),b=t*Math.sin(A),M=u+d+C*u}let _=Math.max(0,Math.min(1,M/f)),w=0;v===0?w=-.5/n:v===g&&(w=.5/n);for(let C=0;C<=n;C++){let A=C/n,D=A*Math.PI*2,B=Math.sin(D),N=Math.cos(D);p.x=-T*N,p.y=y,p.z=T*B,o.push(p.x,p.y,p.z),m.set(-T*N,b,T*B),m.normalize(),l.push(m.x,m.y,m.z),c.push(A+w,_)}if(v>0){let C=(v-1)*x;for(let A=0;A<n;A++){let D=C+A,B=C+A+1,N=v*x+A,z=v*x+A+1;a.push(D,B,N),a.push(B,z,N)}}}this.setIndex(a),this.setAttribute("position",new Vt(o,3)),this.setAttribute("normal",new Vt(l,3)),this.setAttribute("uv",new Vt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Dn=class s extends we{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new L,h=new rt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=i+u/e*n;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Vt(a,3)),this.setAttribute("normal",new Vt(o,3)),this.setAttribute("uv",new Vt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},qs=class s extends we{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),r=Math.floor(r);let h=[],u=[],d=[],f=[],g=0,x=[],m=i/2,p=0;v(),a===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Vt(u,3)),this.setAttribute("normal",new Vt(d,3)),this.setAttribute("uv",new Vt(f,2));function v(){let y=new L,T=new L,b=0,_=(e-t)/i;for(let w=0;w<=r;w++){let C=[],A=w/r,D=A*(e-t)+t;for(let B=0;B<=n;B++){let N=B/n,z=N*l+o,W=Math.sin(z),O=Math.cos(z);T.x=D*W,T.y=-A*i+m,T.z=D*O,u.push(T.x,T.y,T.z),y.set(W,_,O).normalize(),d.push(y.x,y.y,y.z),f.push(N,1-A),C.push(g++)}x.push(C)}for(let w=0;w<n;w++)for(let C=0;C<r;C++){let A=x[C][w],D=x[C+1][w],B=x[C+1][w+1],N=x[C][w+1];(t>0||C!==0)&&(h.push(A,D,N),b+=3),(e>0||C!==r-1)&&(h.push(D,B,N),b+=3)}c.addGroup(p,b,0),p+=b}function M(y){let T=g,b=new rt,_=new L,w=0,C=y===!0?t:e,A=y===!0?1:-1;for(let B=1;B<=n;B++)u.push(0,m*A,0),d.push(0,A,0),f.push(.5,.5),g++;let D=g;for(let B=0;B<=n;B++){let z=B/n*l+o,W=Math.cos(z),O=Math.sin(z);_.x=C*O,_.y=m*A,_.z=C*W,u.push(_.x,_.y,_.z),d.push(0,A,0),b.x=W*.5+.5,b.y=O*.5*A+.5,f.push(b.x,b.y),g++}for(let B=0;B<n;B++){let N=T+B,z=D+B;y===!0?h.push(z,z+1,N):h.push(z+1,z,N),w+=3}c.addGroup(p,w,y===!0?1:2),p+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Vr=class s extends qs{constructor(t=1,e=1,i=32,n=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,n,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ro=class s extends we{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let r=[],a=[];o(n),c(i),h(),this.setAttribute("position",new Vt(r,3)),this.setAttribute("normal",new Vt(r.slice(),3)),this.setAttribute("uv",new Vt(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let M=new L,y=new L,T=new L;for(let b=0;b<e.length;b+=3)f(e[b+0],M),f(e[b+1],y),f(e[b+2],T),l(M,y,T,v)}function l(v,M,y,T){let b=T+1,_=[];for(let w=0;w<=b;w++){_[w]=[];let C=v.clone().lerp(y,w/b),A=M.clone().lerp(y,w/b),D=b-w;for(let B=0;B<=D;B++)B===0&&w===b?_[w][B]=C:_[w][B]=C.clone().lerp(A,B/D)}for(let w=0;w<b;w++)for(let C=0;C<2*(b-w)-1;C++){let A=Math.floor(C/2);C%2===0?(d(_[w][A+1]),d(_[w+1][A]),d(_[w][A])):(d(_[w][A+1]),d(_[w+1][A+1]),d(_[w+1][A]))}}function c(v){let M=new L;for(let y=0;y<r.length;y+=3)M.x=r[y+0],M.y=r[y+1],M.z=r[y+2],M.normalize().multiplyScalar(v),r[y+0]=M.x,r[y+1]=M.y,r[y+2]=M.z}function h(){let v=new L;for(let M=0;M<r.length;M+=3){v.x=r[M+0],v.y=r[M+1],v.z=r[M+2];let y=m(v)/2/Math.PI+.5,T=p(v)/Math.PI+.5;a.push(y,1-T)}g(),u()}function u(){for(let v=0;v<a.length;v+=6){let M=a[v+0],y=a[v+2],T=a[v+4],b=Math.max(M,y,T),_=Math.min(M,y,T);b>.9&&_<.1&&(M<.2&&(a[v+0]+=1),y<.2&&(a[v+2]+=1),T<.2&&(a[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function f(v,M){let y=v*3;M.x=t[y+0],M.y=t[y+1],M.z=t[y+2]}function g(){let v=new L,M=new L,y=new L,T=new L,b=new rt,_=new rt,w=new rt;for(let C=0,A=0;C<r.length;C+=9,A+=6){v.set(r[C+0],r[C+1],r[C+2]),M.set(r[C+3],r[C+4],r[C+5]),y.set(r[C+6],r[C+7],r[C+8]),b.set(a[A+0],a[A+1]),_.set(a[A+2],a[A+3]),w.set(a[A+4],a[A+5]),T.copy(v).add(M).add(y).divideScalar(3);let D=m(T);x(b,A+0,v,D),x(_,A+2,M,D),x(w,A+4,y,D)}}function x(v,M,y,T){T<0&&v.x===1&&(a[M]=v.x-1),y.x===0&&y.z===0&&(a[M]=T/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}};var yi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Dt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);let h=i[n],d=i[n+1]-h,f=(a-h)/d;return(n+f)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new rt:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new L,n=[],r=[],a=[],o=new L,l=new Ht;for(let f=0;f<=t;f++){let g=f/t;n[f]=this.getTangentAt(g,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),d=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(n[f-1],n[f]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(re(n[f-1].dot(n[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(n[f],r[f])}if(e===!0){let f=Math.acos(re(r[0].dot(r[t]),-1,1));f/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(n[g],f*g)),a[g].crossVectors(n[g],r[g])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Xs=class extends yi{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new rt){let i=e,n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Co=class extends Xs{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function kh(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,n(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+i*o}}}var wu=new L,Eu=new L,$c=new kh,Yc=new kh,Zc=new kh,Io=class extends yi{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new L){let i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(Eu.subVectors(n[0],n[1]).add(n[0]),c=Eu);let u=n[o%r],d=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(wu.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=wu),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),$c.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,x,m),Yc.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,x,m),Zc.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&($c.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Yc.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Zc.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set($c.calc(l),Yc.calc(l),Zc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new L().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Tu(s,t,e,i,n){let r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function N0(s,t){let e=1-s;return e*e*t}function U0(s,t){return 2*(1-s)*s*t}function F0(s,t){return s*s*t}function br(s,t,e,i){return N0(s,t)+U0(s,e)+F0(s,i)}function k0(s,t){let e=1-s;return e*e*e*t}function O0(s,t){let e=1-s;return 3*e*e*s*t}function B0(s,t){return 3*(1-s)*s*s*t}function z0(s,t){return s*s*s*t}function wr(s,t,e,i,n){return k0(s,t)+O0(s,e)+B0(s,i)+z0(s,n)}var Gr=class extends yi{constructor(t=new rt,e=new rt,i=new rt,n=new rt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new rt){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(wr(t,n.x,r.x,a.x,o.x),wr(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Lo=class extends yi{constructor(t=new L,e=new L,i=new L,n=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new L){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(wr(t,n.x,r.x,a.x,o.x),wr(t,n.y,r.y,a.y,o.y),wr(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Wr=class extends yi{constructor(t=new rt,e=new rt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new rt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new rt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Po=class extends yi{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},qr=class extends yi{constructor(t=new rt,e=new rt,i=new rt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new rt){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(br(t,n.x,r.x,a.x),br(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Do=class extends yi{constructor(t=new L,e=new L,i=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new L){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(br(t,n.x,r.x,a.x),br(t,n.y,r.y,a.y),br(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Xr=class extends yi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new rt){let i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(Tu(o,l.x,c.x,h.x,u.x),Tu(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new rt().fromArray(n))}return this}},ih=Object.freeze({__proto__:null,ArcCurve:Co,CatmullRomCurve3:Io,CubicBezierCurve:Gr,CubicBezierCurve3:Lo,EllipseCurve:Xs,LineCurve:Wr,LineCurve3:Po,QuadraticBezierCurve:qr,QuadraticBezierCurve3:Do,SplineCurve:Xr}),No=class extends yi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ih[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),n=this.getCurveLengths(),r=0;for(;r<n.length;){if(n[r]>=i){let a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let n=0,r=this.curves;n<r.length;n++){let a=r[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(new ih[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},$r=class extends No{constructor(t){super(),this.type="Path",this.currentPoint=new rt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new Wr(this.currentPoint.clone(),new rt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){let r=new qr(this.currentPoint.clone(),new rt(t,e),new rt(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,r,a){let o=new Gr(this.currentPoint.clone(),new rt(t,e),new rt(i,n),new rt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new Xr(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,r,a),this}absarc(t,e,i,n,r,a){return this.absellipse(t,e,i,i,n,r,a),this}ellipse(t,e,i,n,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,r,a,o,l),this}absellipse(t,e,i,n,r,a,o,l){let c=new Xs(t,e,i,n,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},$s=class extends $r{constructor(t){super(t),this.uuid=ds(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(new $r().fromJSON(n))}return this}};function H0(s,t,e=2){let i=t&&t.length,n=i?t[0]*e:s.length,r=Ef(s,0,n,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=X0(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<n;d+=e){let f=s[d],g=s[d+1];f<o&&(o=f),g<l&&(l=g),f>h&&(h=f),g>u&&(u=g)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Yr(r,a,e,o,l,c,0),a}function Ef(s,t,e,i,n){let r;if(n===nm(s,t,e,i)>0)for(let a=t;a<e;a+=i)r=Au(a/i|0,s[a],s[a+1],r);else for(let a=e-i;a>=t;a-=i)r=Au(a/i|0,s[a],s[a+1],r);return r&&Ys(r,r.next)&&(Qr(r),r=r.next),r}function ns(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(Ys(e,e.next)||Ce(e.prev,e,e.next)===0)){if(Qr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Yr(s,t,e,i,n,r,a){if(!s)return;!a&&r&&J0(s,i,n,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?G0(s,i,n,r):V0(s)){t.push(l.i,s.i,c.i),Qr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=W0(ns(s),t),Yr(s,t,e,i,n,r,2)):a===2&&q0(s,t,e,i,n,r):Yr(ns(s),t,e,i,n,r,1);break}}}function V0(s){let t=s.prev,e=s,i=s.next;if(Ce(t,e,i)>=0)return!1;let n=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,r,a),u=Math.min(o,l,c),d=Math.max(n,r,a),f=Math.max(o,l,c),g=i.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&Sr(n,o,r,l,a,c,g.x,g.y)&&Ce(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function G0(s,t,e,i){let n=s.prev,r=s,a=s.next;if(Ce(n,r,a)>=0)return!1;let o=n.x,l=r.x,c=a.x,h=n.y,u=r.y,d=a.y,f=Math.min(o,l,c),g=Math.min(h,u,d),x=Math.max(o,l,c),m=Math.max(h,u,d),p=nh(f,g,t,e,i),v=nh(x,m,t,e,i),M=s.prevZ,y=s.nextZ;for(;M&&M.z>=p&&y&&y.z<=v;){if(M.x>=f&&M.x<=x&&M.y>=g&&M.y<=m&&M!==n&&M!==a&&Sr(o,h,l,u,c,d,M.x,M.y)&&Ce(M.prev,M,M.next)>=0||(M=M.prevZ,y.x>=f&&y.x<=x&&y.y>=g&&y.y<=m&&y!==n&&y!==a&&Sr(o,h,l,u,c,d,y.x,y.y)&&Ce(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;M&&M.z>=p;){if(M.x>=f&&M.x<=x&&M.y>=g&&M.y<=m&&M!==n&&M!==a&&Sr(o,h,l,u,c,d,M.x,M.y)&&Ce(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;y&&y.z<=v;){if(y.x>=f&&y.x<=x&&y.y>=g&&y.y<=m&&y!==n&&y!==a&&Sr(o,h,l,u,c,d,y.x,y.y)&&Ce(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function W0(s,t){let e=s;do{let i=e.prev,n=e.next.next;!Ys(i,n)&&Af(i,e,e.next,n)&&Zr(i,n)&&Zr(n,i)&&(t.push(i.i,e.i,n.i),Qr(e),Qr(e.next),e=s=n),e=e.next}while(e!==s);return ns(e)}function q0(s,t,e,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&tm(a,o)){let l=Rf(a,o);a=ns(a,a.next),l=ns(l,l.next),Yr(a,t,e,i,n,r,0),Yr(l,t,e,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function X0(s,t,e,i){let n=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*i,l=r<a-1?t[r+1]*i:s.length,c=Ef(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(j0(c))}n.sort($0);for(let r=0;r<n.length;r++)e=Y0(n[r],e);return e}function $0(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function Y0(s,t){let e=Z0(s,t);if(!e)return t;let i=Rf(e,s);return ns(i,i.next),ns(e,e.next)}function Z0(s,t){let e=t,i=s.x,n=s.y,r=-1/0,a;if(Ys(s,e))return e;do{if(Ys(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){let u=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&Tf(n<c?i:r,n,l,c,n<c?r:i,n,e.x,e.y)){let u=Math.abs(n-e.y)/(i-e.x);Zr(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&Q0(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function Q0(s,t){return Ce(s.prev,s,t.prev)<0&&Ce(t.next,s,s.next)<0}function J0(s,t,e,i){let n=s;do n.z===0&&(n.z=nh(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,K0(n)}function K0(s){let t,e=1;do{let i=s,n;s=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,e*=2}while(t>1);return s}function nh(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function j0(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Tf(s,t,e,i,n,r,a,o){return(n-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(n-a)*(i-o)}function Sr(s,t,e,i,n,r,a,o){return!(s===a&&t===o)&&Tf(s,t,e,i,n,r,a,o)}function tm(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!em(s,t)&&(Zr(s,t)&&Zr(t,s)&&im(s,t)&&(Ce(s.prev,s,t.prev)||Ce(s,t.prev,t))||Ys(s,t)&&Ce(s.prev,s,s.next)>0&&Ce(t.prev,t,t.next)>0)}function Ce(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Ys(s,t){return s.x===t.x&&s.y===t.y}function Af(s,t,e,i){let n=io(Ce(s,t,e)),r=io(Ce(s,t,i)),a=io(Ce(e,i,s)),o=io(Ce(e,i,t));return!!(n!==r&&a!==o||n===0&&eo(s,e,t)||r===0&&eo(s,i,t)||a===0&&eo(e,s,i)||o===0&&eo(e,t,i))}function eo(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function io(s){return s>0?1:s<0?-1:0}function em(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Af(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Zr(s,t){return Ce(s.prev,s,s.next)<0?Ce(s,t,s.next)>=0&&Ce(s,s.prev,t)>=0:Ce(s,t,s.prev)<0||Ce(s,s.next,t)<0}function im(s,t){let e=s,i=!1,n=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&n<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function Rf(s,t){let e=sh(s.i,s.x,s.y),i=sh(t.i,t.x,t.y),n=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function Au(s,t,e,i){let n=sh(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Qr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function sh(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function nm(s,t,e,i){let n=0;for(let r=t,a=e-i;r<e;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}var rh=class{static triangulate(t,e,i=2){return H0(t,e,i)}},jn=class s{static area(t){let e=t.length,i=0;for(let n=e-1,r=0;r<e;n=r++)i+=t[n].x*t[r].y-t[r].x*t[n].y;return i*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let i=[],n=[],r=[];Ru(t),Cu(i,t);let a=t.length;e.forEach(Ru);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,Cu(i,e[l]);let o=rh.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Ru(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Cu(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var Jr=class s extends we{constructor(t=new $s([new rt(.5,.5),new rt(-.5,.5),new rt(-.5,-.5),new rt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,n=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new Vt(n,3)),this.setAttribute("uv",new Vt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,p=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:sm,M,y=!1,T,b,_,w;if(p){M=p.getSpacedPoints(h),y=!0,d=!1;let tt=p.isCatmullRomCurve3?p.closed:!1;T=p.computeFrenetFrames(h,tt),b=new L,_=new L,w=new L}d||(m=0,f=0,g=0,x=0);let C=o.extractPoints(c),A=C.shape,D=C.holes;!jn.isClockWise(A)&&(A=A.reverse());for(let tt=0,ht=D.length;tt<ht;tt++){let ot=D[tt];jn.isClockWise(ot)&&(D[tt]=ot.reverse())}function N(tt){let ot=10000000000000001e-36,wt=tt[0];for(let gt=1;gt<=tt.length;gt++){let $t=gt%tt.length,Lt=tt[$t],ie=Lt.x-wt.x,ae=Lt.y-wt.y,xe=ie*ie+ae*ae,k=Math.max(Math.abs(Lt.x),Math.abs(Lt.y),Math.abs(wt.x),Math.abs(wt.y)),Ue=ot*k*k;if(xe<=Ue){tt.splice($t,1),gt--;continue}wt=Lt}}N(A),D.forEach(N);let z=D.length,W=A;for(let tt=0;tt<z;tt++){let ht=D[tt];A=A.concat(ht)}function O(tt,ht,ot){return ht||zt("ExtrudeGeometry: vec does not exist"),tt.clone().addScaledVector(ht,ot)}let U=A.length;function X(tt,ht,ot){let wt,gt,$t,Lt=tt.x-ht.x,ie=tt.y-ht.y,ae=ot.x-tt.x,xe=ot.y-tt.y,k=Lt*Lt+ie*ie,Ue=Lt*xe-ie*ae;if(Math.abs(Ue)>Number.EPSILON){let ne=Math.sqrt(k),Me=Math.sqrt(ae*ae+xe*xe),lt=ht.x-ie/ne,Pe=ht.y+Lt/ne,Bt=ot.x-xe/Me,Xt=ot.y+ae/Me,R=((Bt-lt)*xe-(Xt-Pe)*ae)/(Lt*xe-ie*ae);wt=lt+Lt*R-tt.x,gt=Pe+ie*R-tt.y;let S=wt*wt+gt*gt;if(S<=2)return new rt(wt,gt);$t=Math.sqrt(S/2)}else{let ne=!1;Lt>Number.EPSILON?ae>Number.EPSILON&&(ne=!0):Lt<-Number.EPSILON?ae<-Number.EPSILON&&(ne=!0):Math.sign(ie)===Math.sign(xe)&&(ne=!0),ne?(wt=-ie,gt=Lt,$t=Math.sqrt(k)):(wt=Lt,gt=ie,$t=Math.sqrt(k/2))}return new rt(wt/$t,gt/$t)}let q=[];for(let tt=0,ht=W.length,ot=ht-1,wt=tt+1;tt<ht;tt++,ot++,wt++)ot===ht&&(ot=0),wt===ht&&(wt=0),q[tt]=X(W[tt],W[ot],W[wt]);let Y=[],st,Mt=q.concat();for(let tt=0,ht=z;tt<ht;tt++){let ot=D[tt];st=[];for(let wt=0,gt=ot.length,$t=gt-1,Lt=wt+1;wt<gt;wt++,$t++,Lt++)$t===gt&&($t=0),Lt===gt&&(Lt=0),st[wt]=X(ot[wt],ot[$t],ot[Lt]);Y.push(st),Mt=Mt.concat(st)}let Nt;if(m===0)Nt=jn.triangulateShape(W,D);else{let tt=[],ht=[];for(let ot=0;ot<m;ot++){let wt=ot/m,gt=f*Math.cos(wt*Math.PI/2),$t=g*Math.sin(wt*Math.PI/2)+x;for(let Lt=0,ie=W.length;Lt<ie;Lt++){let ae=O(W[Lt],q[Lt],$t);Ft(ae.x,ae.y,-gt),wt===0&&tt.push(ae)}for(let Lt=0,ie=z;Lt<ie;Lt++){let ae=D[Lt];st=Y[Lt];let xe=[];for(let k=0,Ue=ae.length;k<Ue;k++){let ne=O(ae[k],st[k],$t);Ft(ne.x,ne.y,-gt),wt===0&&xe.push(ne)}wt===0&&ht.push(xe)}}Nt=jn.triangulateShape(tt,ht)}let Q=Nt.length,mt=g+x;for(let tt=0;tt<U;tt++){let ht=d?O(A[tt],Mt[tt],mt):A[tt];y?(_.copy(T.normals[0]).multiplyScalar(ht.x),b.copy(T.binormals[0]).multiplyScalar(ht.y),w.copy(M[0]).add(_).add(b),Ft(w.x,w.y,w.z)):Ft(ht.x,ht.y,0)}for(let tt=1;tt<=h;tt++)for(let ht=0;ht<U;ht++){let ot=d?O(A[ht],Mt[ht],mt):A[ht];y?(_.copy(T.normals[tt]).multiplyScalar(ot.x),b.copy(T.binormals[tt]).multiplyScalar(ot.y),w.copy(M[tt]).add(_).add(b),Ft(w.x,w.y,w.z)):Ft(ot.x,ot.y,u/h*tt)}for(let tt=m-1;tt>=0;tt--){let ht=tt/m,ot=f*Math.cos(ht*Math.PI/2),wt=g*Math.sin(ht*Math.PI/2)+x;for(let gt=0,$t=W.length;gt<$t;gt++){let Lt=O(W[gt],q[gt],wt);Ft(Lt.x,Lt.y,u+ot)}for(let gt=0,$t=D.length;gt<$t;gt++){let Lt=D[gt];st=Y[gt];for(let ie=0,ae=Lt.length;ie<ae;ie++){let xe=O(Lt[ie],st[ie],wt);y?Ft(xe.x,xe.y+M[h-1].y,M[h-1].x+ot):Ft(xe.x,xe.y,u+ot)}}}Et(),Ut();function Et(){let tt=n.length/3;if(d){let ht=0,ot=U*ht;for(let wt=0;wt<Q;wt++){let gt=Nt[wt];Ee(gt[2]+ot,gt[1]+ot,gt[0]+ot)}ht=h+m*2,ot=U*ht;for(let wt=0;wt<Q;wt++){let gt=Nt[wt];Ee(gt[0]+ot,gt[1]+ot,gt[2]+ot)}}else{for(let ht=0;ht<Q;ht++){let ot=Nt[ht];Ee(ot[2],ot[1],ot[0])}for(let ht=0;ht<Q;ht++){let ot=Nt[ht];Ee(ot[0]+U*h,ot[1]+U*h,ot[2]+U*h)}}i.addGroup(tt,n.length/3-tt,0)}function Ut(){let tt=n.length/3,ht=0;_t(W,ht),ht+=W.length;for(let ot=0,wt=D.length;ot<wt;ot++){let gt=D[ot];_t(gt,ht),ht+=gt.length}i.addGroup(tt,n.length/3-tt,1)}function _t(tt,ht){let ot=tt.length;for(;--ot>=0;){let wt=ot,gt=ot-1;gt<0&&(gt=tt.length-1);for(let $t=0,Lt=h+m*2;$t<Lt;$t++){let ie=U*$t,ae=U*($t+1),xe=ht+wt+ie,k=ht+gt+ie,Ue=ht+gt+ae,ne=ht+wt+ae;Ot(xe,k,Ue,ne)}}}function Ft(tt,ht,ot){l.push(tt),l.push(ht),l.push(ot)}function Ee(tt,ht,ot){te(tt),te(ht),te(ot);let wt=n.length/3,gt=v.generateTopUV(i,n,wt-3,wt-2,wt-1);he(gt[0]),he(gt[1]),he(gt[2])}function Ot(tt,ht,ot,wt){te(tt),te(ht),te(wt),te(ht),te(ot),te(wt);let gt=n.length/3,$t=v.generateSideWallUV(i,n,gt-6,gt-3,gt-2,gt-1);he($t[0]),he($t[1]),he($t[3]),he($t[1]),he($t[2]),he($t[3])}function te(tt){n.push(l[tt*3+0]),n.push(l[tt*3+1]),n.push(l[tt*3+2])}function he(tt){r.push(tt.x),r.push(tt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return rm(e,i,t)}static fromJSON(t,e){let i=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];i.push(o)}let n=t.options.extrudePath;return n!==void 0&&(t.options.extrudePath=new ih[n.type]().fromJSON(n)),new s(i,t.options)}},sm={generateTopUV:function(s,t,e,i,n){let r=t[e*3],a=t[e*3+1],o=t[i*3],l=t[i*3+1],c=t[n*3],h=t[n*3+1];return[new rt(r,a),new rt(o,l),new rt(c,h)]},generateSideWallUV:function(s,t,e,i,n,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[i*3],h=t[i*3+1],u=t[i*3+2],d=t[n*3],f=t[n*3+1],g=t[n*3+2],x=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new rt(a,1-l),new rt(c,1-u),new rt(d,1-g),new rt(x,1-p)]:[new rt(o,1-l),new rt(h,1-u),new rt(f,1-g),new rt(m,1-p)]}};function rm(s,t,e){if(e.shapes=[],Array.isArray(s))for(let i=0,n=s.length;i<n;i++){let r=s[i];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var ss=class s extends Ro{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}};var ui=class s extends we{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],x=[],m=[];for(let p=0;p<h;p++){let v=p*d-a;for(let M=0;M<c;M++){let y=M*u-r;g.push(y,-v,0),x.push(0,0,1),m.push(M/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<o;v++){let M=v+c*p,y=v+c*(p+1),T=v+1+c*(p+1),b=v+1+c*p;f.push(M,y,b),f.push(y,T,b)}this.setIndex(f),this.setAttribute("position",new Vt(g,3)),this.setAttribute("normal",new Vt(x,3)),this.setAttribute("uv",new Vt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},_n=class s extends we{constructor(t=.5,e=1,i=32,n=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:n,thetaStart:r,thetaLength:a},i=Math.max(3,i),n=Math.max(1,n);let o=[],l=[],c=[],h=[],u=t,d=(e-t)/n,f=new L,g=new rt;for(let x=0;x<=n;x++){for(let m=0;m<=i;m++){let p=r+m/i*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let x=0;x<n;x++){let m=x*(i+1);for(let p=0;p<i;p++){let v=p+m,M=v,y=v+i+1,T=v+i+2,b=v+1;o.push(M,y,b),o.push(y,T,b)}}this.setIndex(o),this.setAttribute("position",new Vt(l,3)),this.setAttribute("normal",new Vt(c,3)),this.setAttribute("uv",new Vt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var tn=class s extends we{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new L,d=new L,f=[],g=[],x=[],m=[];for(let p=0;p<=i;p++){let v=[],M=p/i,y=a+M*o,T=t*Math.cos(y),b=Math.sqrt(t*t-T*T),_=0;p===0&&a===0?_=.5/e:p===i&&l===Math.PI&&(_=-.5/e);for(let w=0;w<=e;w++){let C=w/e,A=n+C*r;u.x=-b*Math.cos(A),u.y=T,u.z=b*Math.sin(A),g.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),m.push(C+_,1-M),v.push(c++)}h.push(v)}for(let p=0;p<i;p++)for(let v=0;v<e;v++){let M=h[p][v+1],y=h[p][v],T=h[p+1][v],b=h[p+1][v+1];(p!==0||a>0)&&f.push(M,y,b),(p!==i-1||l<Math.PI)&&f.push(y,T,b)}this.setIndex(f),this.setAttribute("position",new Vt(g,3)),this.setAttribute("normal",new Vt(x,3)),this.setAttribute("uv",new Vt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Kr=class s extends we{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);let l=[],c=[],h=[],u=[],d=new L,f=new L,g=new L;for(let x=0;x<=i;x++){let m=a+x/i*o;for(let p=0;p<=n;p++){let v=p/n*r;f.x=(t+e*Math.cos(m))*Math.cos(v),f.y=(t+e*Math.cos(m))*Math.sin(v),f.z=e*Math.sin(m),c.push(f.x,f.y,f.z),d.x=t*Math.cos(v),d.y=t*Math.sin(v),g.subVectors(f,d).normalize(),h.push(g.x,g.y,g.z),u.push(p/n),u.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=n;m++){let p=(n+1)*x+m-1,v=(n+1)*(x-1)+m-1,M=(n+1)*(x-1)+m,y=(n+1)*x+m;l.push(p,v,y),l.push(v,M,y)}this.setIndex(l),this.setAttribute("position",new Vt(c,3)),this.setAttribute("normal",new Vt(h,3)),this.setAttribute("uv",new Vt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function us(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(Iu(n))n.isRenderTargetTexture?(Dt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Iu(n[0])){let r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function si(s){let t={};for(let e=0;e<s.length;e++){let i=us(s[e]);for(let n in i)t[n]=i[n]}return t}function Iu(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function am(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Oh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:le.workingColorSpace}var Cf={clone:us,merge:si},om=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,lm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Be=class extends mn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=om,this.fragmentShader=lm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=us(t.uniforms),this.uniformsGroups=am(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new kt().setHex(n.value);break;case"v2":this.uniforms[i].value=new rt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new L().fromArray(n.value);break;case"v4":this.uniforms[i].value=new de().fromArray(n.value);break;case"m3":this.uniforms[i].value=new qt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Ht().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Uo=class extends Be{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var jr=class extends mn{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new kt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dl,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Fo=class extends mn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=df,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ko=class extends mn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ns(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function no(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Nn=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];i:{t:{let a;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=n,n=e[++i],t<n)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let a=0;a!==n;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Oo=class extends Nn{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:jc,endingEnd:jc}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,a=t+1,o=n[r],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case th:r=t,o=2*e-i;break;case eh:r=n.length-2,o=e+n[r]-n[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case th:a=t,l=2*i-e;break;case eh:a=1,l=i+n[1]-n[0];break;default:a=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(i-e)/(n-e),x=g*g,m=x*g,p=-d*m+2*d*x-d*g,v=(1+d)*m+(-1.5-2*d)*x+(-.5+d)*g+1,M=(-1-f)*m+(1.5+f)*x+.5*g,y=f*m-f*x;for(let T=0;T!==o;++T)r[T]=p*a[h+T]+v*a[c+T]+M*a[l+T]+y*a[u+T];return r}},Bo=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(n-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},zo=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Ho=class extends Nn{interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let g=(i-e)/(n-e),x=1-g;for(let m=0;m!==o;++m)r[m]=a[c+m]*x+a[l+m]*g;return r}let d=o*2,f=t-1;for(let g=0;g!==o;++g){let x=a[c+g],m=a[l+g],p=f*d+g*2,v=u[p],M=u[p+1],y=t*d+g*2,T=h[y],b=h[y+1],_=hm(i,e,v,T,n);r[g]=If(_,x,M,b,m)}return r}};function If(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function cm(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function hm(s,t,e,i,n){let r=(s-t)/(n-t);for(let a=0;a<8;a++){let o=If(r,t,e,i,n)-s;if(Math.abs(o)<1e-10)break;let l=cm(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Mi=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ns(e,this.TimeBufferType),this.values=Ns(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Ns(t.times,Array),values:Ns(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),no(t.settings)&&(i.settings={inTangents:Ns(t.settings.inTangents,Array),outTangents:Ns(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new zo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Bo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Oo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Ho(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Er:e=this.InterpolantFactoryMethodDiscrete;break;case _o:e=this.InterpolantFactoryMethodLinear;break;case oo:e=this.InterpolantFactoryMethodSmooth;break;case Kc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Dt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Er;case this.InterpolantFactoryMethodLinear:return _o;case this.InterpolantFactoryMethodSmooth:return oo;case this.InterpolantFactoryMethodBezier:return Kc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;no(this.settings)&&(Lu(this.settings.inTangents,t),Lu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;no(this.settings)&&(Pu(this.settings.inTangents,t),Pu(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,a=n-1;for(;r!==n&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==n){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(zt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(zt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){zt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){zt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(n!==void 0&&c0(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){zt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===oo,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(n)l=!0;else{let u=o*i,d=u-i,f=u+i;for(let g=0;g!==i;++g){let x=e[u+g];if(x!==e[d+g]||x!==e[f+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*i,d=a*i;for(let f=0;f!==i;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,no(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Lu(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function Pu(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}Mi.prototype.ValueTypeName="";Mi.prototype.TimeBufferType=Float32Array;Mi.prototype.ValueBufferType=Float32Array;Mi.prototype.DefaultInterpolation=_o;var Un=class extends Mi{constructor(t,e,i){super(t,e,i)}};Un.prototype.ValueTypeName="bool";Un.prototype.ValueBufferType=Array;Un.prototype.DefaultInterpolation=Er;Un.prototype.InterpolantFactoryMethodLinear=void 0;Un.prototype.InterpolantFactoryMethodSmooth=void 0;var Vo=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}};Vo.prototype.ValueTypeName="color";var Go=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}};Go.prototype.ValueTypeName="number";var Wo=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(n-e),c=t*o;for(let h=c+o;c!==h;c+=4)We.slerpFlat(r,0,a,c-o,a,c,l);return r}},ta=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Wo(this.times,this.values,this.getValueSize(),t)}};ta.prototype.ValueTypeName="quaternion";ta.prototype.InterpolantFactoryMethodSmooth=void 0;var Fn=class extends Mi{constructor(t,e,i){super(t,e,i)}};Fn.prototype.ValueTypeName="string";Fn.prototype.ValueBufferType=Array;Fn.prototype.DefaultInterpolation=Er;Fn.prototype.InterpolantFactoryMethodLinear=void 0;Fn.prototype.InterpolantFactoryMethodSmooth=void 0;var qo=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}};qo.prototype.ValueTypeName="vector";var Xo=class{constructor(t,e,i){let n=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&n.onStart!==void 0&&n.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Lf=new Xo,$o=class{constructor(t){this.manager=t!==void 0?t:Lf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};$o.DEFAULT_MATERIAL_NAME="__DEFAULT";var Zs=class extends ni{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new kt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},ea=class extends Zs{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ni.DEFAULT_UP),this.updateMatrix(),this.groundColor=new kt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Qc=new Ht,Du=new L,Nu=new L,ia=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new rt(512,512),this.mapType=fi,this.map=null,this.mapPass=null,this.matrix=new Ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Pn,this._frameExtents=new rt(1,1),this._viewportCount=1,this._viewports=[new de(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Du.setFromMatrixPosition(t.matrixWorld),e.position.copy(Du),Nu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Nu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,n){Qc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Qc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=n?n.z/r.x:1,o=n?n.w/r.y:1,l=n?n.x/r.x:0,c=n?n.y/r.y:0;t.coordinateSystem===zs||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Qc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},so=new L,ro=new We,$i=new L,na=class extends ni{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ht,this.projectionMatrix=new Ht,this.projectionMatrixInverse=new Ht,this.coordinateSystem=Ei,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(so,ro,$i),$i.x===1&&$i.y===1&&$i.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(so,ro,$i.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let n=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(so,ro,$i),$i.x===1&&$i.y===1&&$i.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(so,ro,$i.set(1,1,1)).invert(),n}clone(){return new this.constructor().copy(this)}},In=new L,Uu=new rt,Fu=new rt,ii=class extends na{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=vo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Mc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return vo*2*Math.atan(Math.tan(Mc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){In.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(In.x,In.y).multiplyScalar(-t/In.z),In.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(In.x,In.y).multiplyScalar(-t/In.z)}getViewSize(t,e){return this.getViewBounds(t,Uu,Fu),e.subVectors(Fu,Uu)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Mc*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var ah=class extends ia{constructor(){super(new ii(90,1,.5,500)),this.isPointLightShadow=!0}},Qs=class extends Zs{constructor(t,e,i=0,n=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new ah}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},sa=class extends na{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},oh=class extends ia{constructor(){super(new sa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ra=class extends Zs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ni.DEFAULT_UP),this.updateMatrix(),this.target=new ni,this.shadow=new oh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Us=-90,Fs=1,Js=class extends ni{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new ii(Us,Fs,t,e);n.layers=this.layers,this.add(n);let r=new ii(Us,Fs,t,e);r.layers=this.layers,this.add(r);let a=new ii(Us,Fs,t,e);a.layers=this.layers,this.add(a);let o=new ii(Us,Fs,t,e);o.layers=this.layers,this.add(o);let l=new ii(Us,Fs,t,e);l.layers=this.layers,this.add(l);let c=new ii(Us,Fs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Ei)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===zs)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Yo=class extends ii{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Bh="\\[\\]\\.:\\/",dm=new RegExp("["+Bh+"]","g"),zh="[^"+Bh+"]",um="[^"+Bh.replace("\\.","")+"]",fm=/((?:WC+[\/:])*)/.source.replace("WC",zh),pm=/(WCOD+)?/.source.replace("WCOD",um),mm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",zh),gm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",zh),xm=new RegExp("^"+fm+pm+mm+gm+"$"),_m=["material","materials","bones","map"],ao=["__proto__","constructor","prototype"],lh=class{constructor(t,e,i){let n=i||Ae.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ae=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(dm,"")}static parseTrackName(t){let e=xm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);_m.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Dt("PropertyBinding: No target node found for track: "+this.path+".");return}if(ao.includes(i)||ao.includes(e.objectIndex)||ao.includes(n)||ao.includes(r)){zt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){zt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){zt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){zt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){zt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){zt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[n];if(a===void 0){let c=e.nodeName;zt("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){zt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ae.Composite=lh;Ae.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ae.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ae.prototype.GetterByBindingType=[Ae.prototype._getValue_direct,Ae.prototype._getValue_array,Ae.prototype._getValue_arrayElement,Ae.prototype._getValue_toArray];Ae.prototype.SetterByBindingTypeAndVersioning=[[Ae.prototype._setValue_direct,Ae.prototype._setValue_direct_setNeedsUpdate,Ae.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ae.prototype._setValue_array,Ae.prototype._setValue_array_setNeedsUpdate,Ae.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ae.prototype._setValue_arrayElement,Ae.prototype._setValue_arrayElement_setNeedsUpdate,Ae.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ae.prototype._setValue_fromArray,Ae.prototype._setValue_fromArray_setNeedsUpdate,Ae.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var py=new Float32Array(1);var ku=new Ht,rs=class{constructor(t,e,i=0,n=1/0){this.ray=new ts(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Gs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):zt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ku.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ku),this}intersectObject(t,e=!0,i=[]){return ch(t,this,i,e),i.sort(Ou),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)ch(t[n],this,i,e);return i.sort(Ou),i}};function Ou(s,t){return s.distance-t.distance}function ch(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){let r=s.children;for(let a=0,o=r.length;a<o;a++)ch(r[a],t,e,!0)}}var Xh=class Xh{constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};Xh.prototype.isMatrix2=!0;var hh=Xh;function Hh(s,t,e,i){let n=vm(i);switch(e){case Ch:return s*t;case tr:return s*t/n.components*n.byteLength;case tl:return s*t/n.components*n.byteLength;case Bn:return s*t*2/n.components*n.byteLength;case el:return s*t*2/n.components*n.byteLength;case Ih:return s*t*3/n.components*n.byteLength;case mi:return s*t*4/n.components*n.byteLength;case il:return s*t*4/n.components*n.byteLength;case ca:case ha:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case da:case ua:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case sl:case al:return Math.max(s,16)*Math.max(t,8)/4;case nl:case rl:return Math.max(s,8)*Math.max(t,8)/2;case ol:case ll:case hl:case dl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case cl:case fa:case ul:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case fl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case pl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case ml:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case gl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case xl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case _l:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case vl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case yl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Ml:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Sl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case bl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case wl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case El:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Tl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Al:case Rl:case Cl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Il:case Ll:return Math.ceil(s/4)*Math.ceil(t/4)*8;case pa:case Pl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function vm(s){switch(s){case fi:case Eh:return{byteLength:1,components:1};case js:case Th:case Vi:return{byteLength:2,components:1};case Ko:case jo:return{byteLength:2,components:4};case Hi:case Jo:case pi:return{byteLength:4,components:1};case Ah:case Rh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Dt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function jf(){let s=null,t=!1,e=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Sm(s){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,h,u),l.onUploadCallback();let g;if(h instanceof Float32Array)g=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=s.HALF_FLOAT;else if(h instanceof Uint16Array)g=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=s.SHORT;else if(h instanceof Uint32Array)g=s.UNSIGNED_INT;else if(h instanceof Int32Array)g=s.INT;else if(h instanceof Int8Array)g=s.BYTE;else if(h instanceof Uint8Array)g=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let u=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,u);else{d.sort(n);let f=0;for(let g=1;g<d.length;g++){let x=d[f],m=d[g];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++f,d[f]=m)}d.length=f+1;for(let g=0,x=d.length;g<x;g++){let m=d[g];s.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function n(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(s.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var bm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,wm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Em=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Am=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Rm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Cm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Im=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Lm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Pm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Dm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Nm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Um=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Fm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,km=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Om=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Bm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,zm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Hm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Gm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Wm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,qm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Xm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,$m=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Ym=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Zm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Km="gl_FragColor = linearToOutputTexel( gl_FragColor );",jm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,tg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,eg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ig=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ng=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,sg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,rg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ag=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,og=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,lg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,cg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,hg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,dg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ug=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,fg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,pg=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,mg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,gg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,xg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_g=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,yg=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Mg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Sg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,bg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,wg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Eg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Tg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ag=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Cg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ig=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Lg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Pg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Dg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ng=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ug=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Fg=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,kg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Og=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Bg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,zg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Hg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Vg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Wg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,qg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Xg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$g=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Yg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Zg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Jg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Kg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,jg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,t1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,e1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,i1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,n1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,s1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,r1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,a1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,o1=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,l1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,c1=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,h1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,d1=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,u1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,f1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,p1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,m1=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,g1=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,x1=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,_1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,v1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,y1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,M1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,S1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,b1=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,w1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,E1=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,T1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,A1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,C1=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,I1=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,L1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,P1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,D1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,N1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,U1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,F1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,k1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,O1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,B1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,z1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,H1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,V1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,G1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,W1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,q1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,X1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,$1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Y1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Z1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Q1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,J1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,K1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,j1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,tx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ex=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Jt={alphahash_fragment:bm,alphahash_pars_fragment:wm,alphamap_fragment:Em,alphamap_pars_fragment:Tm,alphatest_fragment:Am,alphatest_pars_fragment:Rm,aomap_fragment:Cm,aomap_pars_fragment:Im,batching_pars_vertex:Lm,batching_vertex:Pm,begin_vertex:Dm,beginnormal_vertex:Nm,bsdfs:Um,iridescence_fragment:Fm,bumpmap_pars_fragment:km,clipping_planes_fragment:Om,clipping_planes_pars_fragment:Bm,clipping_planes_pars_vertex:zm,clipping_planes_vertex:Hm,color_fragment:Vm,color_pars_fragment:Gm,color_pars_vertex:Wm,color_vertex:qm,common:Xm,defaultnormal_vertex:$m,displacementmap_pars_vertex:Ym,displacementmap_vertex:Zm,emissivemap_fragment:Qm,emissivemap_pars_fragment:Jm,colorspace_fragment:Km,colorspace_pars_fragment:jm,envmap_fragment:tg,envmap_common_pars_fragment:eg,envmap_pars_fragment:ig,envmap_pars_vertex:ng,envmap_physical_pars_fragment:pg,envmap_vertex:sg,fog_vertex:rg,fog_pars_vertex:ag,fog_fragment:og,fog_pars_fragment:lg,gradientmap_pars_fragment:cg,lightmap_pars_fragment:hg,lights_lambert_fragment:dg,lights_lambert_pars_fragment:ug,lights_pars_begin:fg,lights_toon_fragment:mg,lights_toon_pars_fragment:gg,lights_phong_fragment:xg,lights_phong_pars_fragment:_g,lights_physical_fragment:vg,lights_physical_pars_fragment:yg,lights_fragment_begin:Mg,lights_fragment_maps:Sg,lights_fragment_end:bg,lightprobes_pars_fragment:wg,logdepthbuf_fragment:Eg,logdepthbuf_pars_fragment:Tg,logdepthbuf_pars_vertex:Ag,logdepthbuf_vertex:Rg,map_fragment:Cg,map_pars_fragment:Ig,map_particle_fragment:Lg,map_particle_pars_fragment:Pg,metalnessmap_fragment:Dg,metalnessmap_pars_fragment:Ng,morphinstance_vertex:Ug,morphcolor_vertex:Fg,morphnormal_vertex:kg,morphtarget_pars_vertex:Og,morphtarget_vertex:Bg,normal_fragment_begin:zg,normal_fragment_maps:Hg,normal_pars_fragment:Vg,normal_pars_vertex:Gg,normal_vertex:Wg,normalmap_pars_fragment:qg,clearcoat_normal_fragment_begin:Xg,clearcoat_normal_fragment_maps:$g,clearcoat_pars_fragment:Yg,iridescence_pars_fragment:Zg,opaque_fragment:Qg,packing:Jg,premultiplied_alpha_fragment:Kg,project_vertex:jg,dithering_fragment:t1,dithering_pars_fragment:e1,roughnessmap_fragment:i1,roughnessmap_pars_fragment:n1,shadowmap_pars_fragment:s1,shadowmap_pars_vertex:r1,shadowmap_vertex:a1,shadowmask_pars_fragment:o1,skinbase_vertex:l1,skinning_pars_vertex:c1,skinning_vertex:h1,skinnormal_vertex:d1,specularmap_fragment:u1,specularmap_pars_fragment:f1,tonemapping_fragment:p1,tonemapping_pars_fragment:m1,transmission_fragment:g1,transmission_pars_fragment:x1,uv_pars_fragment:_1,uv_pars_vertex:v1,uv_vertex:y1,worldpos_vertex:M1,background_vert:S1,background_frag:b1,backgroundCube_vert:w1,backgroundCube_frag:E1,cube_vert:T1,cube_frag:A1,depth_vert:R1,depth_frag:C1,distance_vert:I1,distance_frag:L1,equirect_vert:P1,equirect_frag:D1,linedashed_vert:N1,linedashed_frag:U1,meshbasic_vert:F1,meshbasic_frag:k1,meshlambert_vert:O1,meshlambert_frag:B1,meshmatcap_vert:z1,meshmatcap_frag:H1,meshnormal_vert:V1,meshnormal_frag:G1,meshphong_vert:W1,meshphong_frag:q1,meshphysical_vert:X1,meshphysical_frag:$1,meshtoon_vert:Y1,meshtoon_frag:Z1,points_vert:Q1,points_frag:J1,shadow_vert:K1,shadow_frag:j1,sprite_vert:tx,sprite_frag:ex},xa=class extends _i{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Or(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new xn(5,5,5),r=new Be({name:"CubemapFromEquirect",uniforms:us(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:qe,blending:os});r.uniforms.tEquirect.value=e;let a=new Yt(n,r),o=e.minFilter;return e.minFilter===cs&&(e.minFilter=Oe),new Js(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}},kl=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Js(1,10,null),this._boxMesh=new Yt(new xn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===vn||t.mapping===On?(this._cubemapMaterial===null&&(this._cubemapMaterial=Df(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Pf(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Df(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Pf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Ol(s,t,e){return new xa(s,{minFilter:cs,generateMipmaps:t,type:Vi,colorSpace:Tr,depthBuffer:e})}function ir(s,t,e){return new Be({name:s,uniforms:t,vertexShader:Jt.cube_vert,fragmentShader:e,side:qe,blending:os,depthTest:!1,depthWrite:!1})}function Pf(s){return ir(s+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Df(s){return ir(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var ix=256,Nf=256,nx=512,Zh=class{constructor(t){this._cubeMapGenerator=new kl(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let n=e*9-1,r=(n<0?Math.max(n+1,0):Math.pow(2,n))/64,a=Math.min(Math.max(Nl(6/r),16),ix),o=Math.min(2*a,Nf),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Ol(a,!1,!1),i.texture.minFilter=Oe);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=sx());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,n=t.mapping===vn||t.mapping===On?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Nl(n),Nf),nx);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Ol(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function sx(){return ir("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var St={common:{diffuse:{value:new kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qt}},envmap:{envMap:{value:null},envMapRotation:{value:new qt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qt},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new kt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0},uvTransform:{value:new qt}},sprite:{diffuse:{value:new kt(16777215)},opacity:{value:1},center:{value:new rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}}},rn={basic:{uniforms:si([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:si([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new kt(0)},envMapIntensity:{value:1}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:si([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new kt(0)},specular:{value:new kt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:si([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:si([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new kt(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:si([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:si([St.points,St.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:si([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:si([St.common,St.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:si([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:si([St.sprite,St.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qt}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distance:{uniforms:si([St.common,St.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distance_vert,fragmentShader:Jt.distance_frag},shadow:{uniforms:si([St.lights,St.fog,{color:{value:new kt(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};rn.physical={uniforms:si([rn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qt},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new qt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qt},sheen:{value:0},sheenColor:{value:new kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qt},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qt},attenuationDistance:{value:0},attenuationColor:{value:new kt(0)},specularColor:{value:new kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qt},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qt}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};var Ul={r:0,b:0,g:0},rx=new Ht,tp=new qt;tp.set(-1,0,0,0,1,0,0,0,1);function ax(s,t,e,i,n,r){let a=new kt(0),o=n===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,g=null;function x(T){let b=T.isScene===!0?T.background:null;if(b&&b.isTexture){let _=b.mapping;(_===vn||_===On||_===oa||_===la)&&T.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(T):b=t.get(b)}return b}function m(T){let b=T.background,_=f.get(T);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},f.set(T,_));let w=T.backgroundBlurriness;if(_.texture!==b||_.version!==b.pmremVersion||_.blurriness!==w){let C=b.image;if(!(C&&(b.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;g===null&&(g=new Zh(s)),_.renderTarget=g.fromTexture(b,w,_.renderTarget),_.texture!==b&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),b.addEventListener("dispose",_.onTextureDispose),_.texture=b),_.version=b.pmremVersion,_.blurriness=w}return _.renderTarget.texture}function p(T){let b=!1,_=x(T);_===null?M(a,o):_&&_.isColor&&(M(_,1),b=!0);let w=s.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function v(T,b){let _=x(b);_&&_.isCubeTexture?(c===void 0&&(c=new Yt(new xn(1,1,1),new Be({name:"BackgroundCubeMaterial",uniforms:us(rn.backgroundCube.uniforms),vertexShader:rn.backgroundCube.vertexShader,fragmentShader:rn.backgroundCube.fragmentShader,side:qe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,C,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(rx.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(tp),c.material.toneMapped=le.getTransfer(_.colorSpace)!==ve,(h!==_||u!==_.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Yt(new ui(2,2),new Be({name:"BackgroundMaterial",uniforms:us(rn.background.uniforms),vertexShader:rn.background.vertexShader,fragmentShader:rn.background.fragmentShader,side:Ti,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=le.getTransfer(_.colorSpace)!==ve,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function M(T,b){T.getRGB(Ul,Oh(s)),e.buffers.color.setClear(Ul.r,Ul.g,Ul.b,b,r)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(T,b=1){a.set(T),o=b,M(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,M(a,o)},render:p,addToRenderList:v,dispose:y}}function ox(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null),r=n,a=!1;function o(D,B,N,z,W){let O=!1,U=u(D,z,N,B);r!==U&&(r=U,c(r.object)),O=f(D,z,N,W),O&&g(D,z,N,W),W!==null&&t.update(W,s.ELEMENT_ARRAY_BUFFER),(O||a)&&(a=!1,y(D,B,N,z),W!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function l(){return s.createVertexArray()}function c(D){return s.bindVertexArray(D)}function h(D){return s.deleteVertexArray(D)}function u(D,B,N,z){let W=z.wireframe===!0,O=i[B.id];O===void 0&&(O={},i[B.id]=O);let U=D.isInstancedMesh===!0?D.id:0,X=O[U];X===void 0&&(X={},O[U]=X);let q=X[N.id];q===void 0&&(q={},X[N.id]=q);let Y=q[W];return Y===void 0&&(Y=d(l()),q[W]=Y),Y}function d(D){let B=[],N=[],z=[];for(let W=0;W<e;W++)B[W]=0,N[W]=0,z[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:N,attributeDivisors:z,object:D,attributes:{},index:null}}function f(D,B,N,z){let W=r.attributes,O=B.attributes,U=0,X=N.getAttributes();for(let q in X)if(X[q].location>=0){let st=W[q],Mt=O[q];if(Mt===void 0&&(q==="instanceMatrix"&&D.instanceMatrix&&(Mt=D.instanceMatrix),q==="instanceColor"&&D.instanceColor&&(Mt=D.instanceColor)),st===void 0||st.attribute!==Mt||Mt&&st.data!==Mt.data)return!0;U++}return r.attributesNum!==U||r.index!==z}function g(D,B,N,z){let W={},O=B.attributes,U=0,X=N.getAttributes();for(let q in X)if(X[q].location>=0){let st=O[q];st===void 0&&(q==="instanceMatrix"&&D.instanceMatrix&&(st=D.instanceMatrix),q==="instanceColor"&&D.instanceColor&&(st=D.instanceColor));let Mt={};Mt.attribute=st,st&&st.data&&(Mt.data=st.data),W[q]=Mt,U++}r.attributes=W,r.attributesNum=U,r.index=z}function x(){let D=r.newAttributes;for(let B=0,N=D.length;B<N;B++)D[B]=0}function m(D){p(D,0)}function p(D,B){let N=r.newAttributes,z=r.enabledAttributes,W=r.attributeDivisors;N[D]=1,z[D]===0&&(s.enableVertexAttribArray(D),z[D]=1),W[D]!==B&&(s.vertexAttribDivisor(D,B),W[D]=B)}function v(){let D=r.newAttributes,B=r.enabledAttributes;for(let N=0,z=B.length;N<z;N++)B[N]!==D[N]&&(s.disableVertexAttribArray(N),B[N]=0)}function M(D,B,N,z,W,O,U){U===!0?s.vertexAttribIPointer(D,B,N,W,O):s.vertexAttribPointer(D,B,N,z,W,O)}function y(D,B,N,z){x();let W=z.attributes,O=N.getAttributes(),U=B.defaultAttributeValues;for(let X in O){let q=O[X];if(q.location>=0){let Y=W[X];if(Y===void 0&&(X==="instanceMatrix"&&D.instanceMatrix&&(Y=D.instanceMatrix),X==="instanceColor"&&D.instanceColor&&(Y=D.instanceColor)),Y!==void 0){let st=Y.normalized,Mt=Y.itemSize,Nt=t.get(Y);if(Nt===void 0)continue;let Q=Nt.buffer,mt=Nt.type,Et=Nt.bytesPerElement,Ut=mt===s.INT||mt===s.UNSIGNED_INT||Y.gpuType===Jo;if(Y.isInterleavedBufferAttribute){let _t=Y.data,Ft=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,Ee=Y.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let Ot=0;Ot<q.locationSize;Ot++)p(q.location+Ot,_t.meshPerAttribute);D.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Ot=0;Ot<q.locationSize;Ot++)m(q.location+Ot);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let Ot=0;Ot<q.locationSize;Ot++)M(q.location+Ot,Mt/q.locationSize,mt,st,Ft*Et,(Ee+Mt/q.locationSize*Ot)*Et,Ut)}else{if(Y.isInstancedBufferAttribute){for(let _t=0;_t<q.locationSize;_t++)p(q.location+_t,Y.meshPerAttribute);D.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let _t=0;_t<q.locationSize;_t++)m(q.location+_t);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let _t=0;_t<q.locationSize;_t++)M(q.location+_t,Mt/q.locationSize,mt,st,Mt*Et,Mt/q.locationSize*_t*Et,Ut)}}else if(U!==void 0){let st=U[X];if(st!==void 0)switch(st.length){case 2:s.vertexAttrib2fv(q.location,st);break;case 3:s.vertexAttrib3fv(q.location,st);break;case 4:s.vertexAttrib4fv(q.location,st);break;default:s.vertexAttrib1fv(q.location,st)}}}}v()}function T(){C();for(let D in i){let B=i[D];for(let N in B){let z=B[N];for(let W in z){let O=z[W];for(let U in O)h(O[U].object),delete O[U];delete z[W]}}delete i[D]}}function b(D){if(i[D.id]===void 0)return;let B=i[D.id];for(let N in B){let z=B[N];for(let W in z){let O=z[W];for(let U in O)h(O[U].object),delete O[U];delete z[W]}}delete i[D.id]}function _(D){for(let B in i){let N=i[B];for(let z in N){let W=N[z];if(W[D.id]===void 0)continue;let O=W[D.id];for(let U in O)h(O[U].object),delete O[U];delete W[D.id]}}}function w(D){for(let B in i){let N=i[B],z=D.isInstancedMesh===!0?D.id:0,W=N[z];if(W!==void 0){for(let O in W){let U=W[O];for(let X in U)h(U[X].object),delete U[X];delete W[O]}delete N[z],Object.keys(N).length===0&&delete i[B]}}}function C(){A(),a=!0,r!==n&&(r=n,c(r.object))}function A(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:C,resetDefaultState:A,dispose:T,releaseStatesOfGeometry:b,releaseStatesOfObject:w,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function lx(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function cx(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(_){return!(_!==mi&&i.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let w=_===Vi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==fi&&_!==pi&&!w&&i.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Dt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Dt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Dt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),v=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),T=s.getParameter(s.MAX_SAMPLES),b=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:M,maxFragmentUniforms:y,maxSamples:T,samples:b}}function hx(s){let t=this,e=null,i=0,n=!1,r=!1,a=new ki,o=new qt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||n;return n=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,p=s.get(u);if(!n||g===null||g.length===0||r&&!m)r?h(null):c();else{let v=r?0:i,M=v*4,y=p.clippingState||null;l.value=y,y=h(g,d,M,f);for(let T=0;T!==M;++T)y[T]=e[T];p.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,f,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let p=f+x*4,v=d.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let M=0,y=f;M!==x;++M,y+=4)a.copy(u[M]).applyMatrix4(v,o),a.normal.toArray(m,y),m[y+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var Uf=256,dx=3,ux=20,ep=256,ip=16,fx=3,px=new L,mx=new kt,Bl=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new kl(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:a=256,position:o=px}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,g=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(mx));let m=new Js(i,n,h);return m.position.copy(o),m.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=g,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Uf,Nl(t))}_fromTexture(t,e){t.mapping===vn||t.mapping===On?this._setSize(t.image.length===0?Uf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=Ol(t,!1,!1),i=Math.log2(t)-dx;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Ol(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=gx(),this._integrationMaterial=xx());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/ip);for(let a=0;a<=i;a++){let o=s.lodToRoughness(a,i);if(a>i-fx)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(ep*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=_x());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),n.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}};function gx(){return ir("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ep}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function xx(){return ir("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ip}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function _x(){return ir("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${ux}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function vx(s){let t=new WeakMap,e=new WeakMap,i=null;function n(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===oa||f===la)if(t.has(d)){let g=t.get(d).texture;return o(g,d.mapping)}else{let g=d.image;if(g&&g.height>0){let x=new xa(g.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,g=f===oa||f===la,x=f===vn||f===On;if(g||x){let m=e.get(d),p=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return i===null&&(i=new Bl(s)),m=g?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{let v=d.image;return g&&v&&v.height>0||x&&v&&l(v)?(i===null&&(i=new Bl(s)),m=g?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function o(d,f){return f===oa?d.mapping=vn:f===la&&(d.mapping=On),d}function l(d){let f=0,g=6;for(let x=0;x<g;x++)d[x]!==void 0&&f++;return f===g}function c(d){let f=d.target;f.removeEventListener("dispose",c);let g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function yx(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&Zi("WebGLRenderer: "+i+" extension not supported."),n}}}function Mx(s,t,e,i){let n={},r=new WeakMap,a=new FinalizationRegistry(g=>delete n[g]);function o(g){l(g.target)}function l(g){g.index!==null&&t.remove(g.index);for(let m in g.attributes)t.remove(g.attributes[m]);g.removeEventListener("dispose",o),delete n[g.id],a.unregister(g);let x=r.get(g);x&&(t.remove(x),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function c(g,x){return n[x.id]!==void 0||(x.addEventListener("dispose",o),n[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(g){let x=g.attributes;for(let m in x)t.update(x[m],s.ARRAY_BUFFER)}function u(g){let x=g.index,m=g.attributes.position,p=0;if(m===void 0)return;let v=x!==null?x.count:m.count-1,M=m.count>=65535?Nr:Dr,y=new M(Math.ceil(v/3)*6,1),T=y.array;if(x!==null){let _=x.array;p=x.version;for(let w=0,C=0;w<v;w+=3){let A=_[w+0],D=_[w+1],B=_[w+2];T[C++]=A,T[C++]=D,T[C++]=D,T[C++]=B,T[C++]=B,T[C++]=A}}else{p=m.version;for(let _=0,w=0;_<v;_+=3){let C=_+0,A=_+1,D=_+2;T[w++]=C,T[w++]=A,T[w++]=A,T[w++]=D,T[w++]=D,T[w++]=C}}y.version=p;let b=r.get(g);b&&t.remove(b),r.set(g,y)}function d(g){let x=r.get(g);if(x){let m=g.index;m!==null&&x.version<m.version&&u(g)}else u(g);return r.get(g)}function f(){for(let g in n){let x=n[g].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Sx(s,t,e){let i;function n(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(i,d,r,u*a),e.update(d,i,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(i,d,r,u*a,f),e.update(d,i,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let x=0;for(let m=0;m<f;m++)x+=d[m];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function bx(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:zt("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function wx(s,t,e){let i=new WeakMap,n=new de;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let C=function(){_.dispose(),i.delete(o),o.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],M=0;f===!0&&(M=1),g===!0&&(M=2),x===!0&&(M=3);let y=o.attributes.position.count*M,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let b=new Float32Array(y*T*4*u),_=new Cr(b,y,T,u);_.type=pi,_.needsUpdate=!0;let w=M*4;for(let A=0;A<u;A++){let D=m[A],B=p[A],N=v[A],z=y*T*4*A;for(let W=0;W<D.count;W++){let O=W*w;f===!0&&(n.fromBufferAttribute(D,W),b[z+O+0]=n.x,b[z+O+1]=n.y,b[z+O+2]=n.z,b[z+O+3]=0),g===!0&&(n.fromBufferAttribute(B,W),b[z+O+4]=n.x,b[z+O+5]=n.y,b[z+O+6]=n.z,b[z+O+7]=0),x===!0&&(n.fromBufferAttribute(N,W),b[z+O+8]=n.x,b[z+O+9]=n.y,b[z+O+10]=n.z,b[z+O+11]=N.itemSize===4?n.w:1)}}d={count:u,texture:_,size:new rt(y,T)},i.set(o,d),o.addEventListener("dispose",C)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let g=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",g),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Ex(s,t,e,i,n){let r=new WeakMap;function a(c){let h=n.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var Tx={[xh]:"LINEAR_TONE_MAPPING",[_h]:"REINHARD_TONE_MAPPING",[vh]:"CINEON_TONE_MAPPING",[yh]:"ACES_FILMIC_TONE_MAPPING",[Sh]:"AGX_TONE_MAPPING",[aa]:"NEUTRAL_TONE_MAPPING",[Mh]:"CUSTOM_TONE_MAPPING"};function Ax(s,t,e,i,n,r){let a=new _i(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new we;h.setAttribute("position",new Vt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Vt([0,2,0,0,2,0],2));let u=new Uo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Yt(h,u),f=new sa(-1,1,1,-1,0,1),g=null,x=null,m=!1,p,v=null,M=[],y=!1,T=performance.now();this.setSize=function(b,_){a.setSize(b,_),o!==null&&o.setSize(b,_),l!==null&&l.setSize(b,_);for(let w=0;w<M.length;w++){let C=M[w];C.setSize&&C.setSize(b,_)}},this.setEffects=function(b){M=b,y=M.length>0&&M[0].isRenderPass===!0;let _=a.width,w=a.height;M.length>0&&o===null&&(o=new _i(_,w,{type:Vi,depthBuffer:!1,stencilBuffer:!1}),l=new _i(_,w,{type:Vi,depthBuffer:!1,stencilBuffer:!1}));let C=n===!0&&M.some(A=>A.needsDepthTexture===!0);C!==(a.depthTexture!==null)&&(C===!0&&c===null&&(c=new gn(_,w),r===!0&&(c.format=nn,c.type=hs)),a.dispose(),a.depthTexture=C?c:null,a.resolveDepthBuffer=C,a.storeMultisampledDepthBuffer=C);for(let A=0;A<M.length;A++){let D=M[A];D.setSize&&D.setSize(_,w),C&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(b,_){if(m||b.toneMapping===en&&M.length===0)return!1;if(v=_,_!==null){let w=_.width,C=_.height;(a.width!==w||a.height!==C)&&this.setSize(w,C)}return y===!1&&b.setRenderTarget(a),p=b.toneMapping,b.toneMapping=en,!0},this.hasRenderPass=function(){return y},this.end=function(b){b.toneMapping=p,m=!0;let _=performance.now(),w=(_-T)/1e3;T=_;let C=a,A=o;for(let D=0;D<M.length;D++){let B=M[D];B.enabled!==!1&&(B.render(b,A,C,w),B.needsSwap!==!1&&(C=A,A=A===o?l:o))}if(g!==b.outputColorSpace||x!==b.toneMapping){g=b.outputColorSpace,x=b.toneMapping,u.defines={},le.getTransfer(g)===ve&&(u.defines.SRGB_TRANSFER="");let D=Tx[x];D&&(u.defines[D]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=C.texture,b.setRenderTarget(v),b.render(d,f),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var np=new li,sp=new gn(1,1),rp=new Br(1),ap=new Cr,op=new So,lp=new Or,Ff=[],kf=[],Of=new Float32Array(16),Bf=new Float32Array(9),zf=new Float32Array(4);function nr(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=Ff[n];if(r===void 0&&(r=new Float32Array(n),Ff[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Xe(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function $e(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function Hl(s,t){let e=kf[t];e===void 0&&(e=new Int32Array(t),kf[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function Rx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Cx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;s.uniform2fv(this.addr,t),$e(e,t)}}function Ix(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Xe(e,t))return;s.uniform3fv(this.addr,t),$e(e,t)}}function Lx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;s.uniform4fv(this.addr,t),$e(e,t)}}function Px(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Xe(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),$e(e,t)}else{if(Xe(e,i))return;zf.set(i),s.uniformMatrix2fv(this.addr,!1,zf),$e(e,i)}}function Dx(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Xe(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),$e(e,t)}else{if(Xe(e,i))return;Bf.set(i),s.uniformMatrix3fv(this.addr,!1,Bf),$e(e,i)}}function Nx(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Xe(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),$e(e,t)}else{if(Xe(e,i))return;Of.set(i),s.uniformMatrix4fv(this.addr,!1,Of),$e(e,i)}}function Ux(s,t){let e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Fx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;s.uniform2iv(this.addr,t),$e(e,t)}}function kx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;s.uniform3iv(this.addr,t),$e(e,t)}}function Ox(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;s.uniform4iv(this.addr,t),$e(e,t)}}function Bx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function zx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Xe(e,t))return;s.uniform2uiv(this.addr,t),$e(e,t)}}function Hx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Xe(e,t))return;s.uniform3uiv(this.addr,t),$e(e,t)}}function Vx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Xe(e,t))return;s.uniform4uiv(this.addr,t),$e(e,t)}}function Vl(s){return s.version===0&&(s.compareFunction=Dh,s.needsUpdate=!0),s}function Gx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=Vl(sp):r=np,e.setTexture2D(t||r,n)}function Wx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||op,n)}function qx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Vl(rp):r=lp,e.setTextureCube(t||r,n)}function Xx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||ap,n)}function $x(s){switch(s){case 5126:return Rx;case 35664:return Cx;case 35665:return Ix;case 35666:return Lx;case 35674:return Px;case 35675:return Dx;case 35676:return Nx;case 5124:case 35670:return Ux;case 35667:case 35671:return Fx;case 35668:case 35672:return kx;case 35669:case 35673:return Ox;case 5125:return Bx;case 36294:return zx;case 36295:return Hx;case 36296:return Vx;case 35678:case 36198:case 36298:case 36306:case 35682:return Gx;case 35679:case 36299:case 36307:return Wx;case 35680:case 36300:case 36308:case 36293:return qx;case 36289:case 36303:case 36311:case 36292:return Xx}}function Yx(s,t){s.uniform1fv(this.addr,t)}function Zx(s,t){let e=nr(t,this.size,2);s.uniform2fv(this.addr,e)}function Qx(s,t){let e=nr(t,this.size,3);s.uniform3fv(this.addr,e)}function Jx(s,t){let e=nr(t,this.size,4);s.uniform4fv(this.addr,e)}function Kx(s,t){let e=nr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function jx(s,t){let e=nr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function t_(s,t){let e=nr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function e_(s,t){s.uniform1iv(this.addr,t)}function i_(s,t){s.uniform2iv(this.addr,t)}function n_(s,t){s.uniform3iv(this.addr,t)}function s_(s,t){s.uniform4iv(this.addr,t)}function r_(s,t){s.uniform1uiv(this.addr,t)}function a_(s,t){s.uniform2uiv(this.addr,t)}function o_(s,t){s.uniform3uiv(this.addr,t)}function l_(s,t){s.uniform4uiv(this.addr,t)}function c_(s,t,e){let i=this.cache,n=t.length,r=Hl(e,n);Xe(i,r)||(s.uniform1iv(this.addr,r),$e(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Vl(sp):a=np;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,r[o])}function h_(s,t,e){let i=this.cache,n=t.length,r=Hl(e,n);Xe(i,r)||(s.uniform1iv(this.addr,r),$e(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||op,r[a])}function d_(s,t,e){let i=this.cache,n=t.length,r=Hl(e,n);Xe(i,r)||(s.uniform1iv(this.addr,r),$e(i,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Vl(rp):a=lp;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||a,r[o])}function u_(s,t,e){let i=this.cache,n=t.length,r=Hl(e,n);Xe(i,r)||(s.uniform1iv(this.addr,r),$e(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||ap,r[a])}function f_(s){switch(s){case 5126:return Yx;case 35664:return Zx;case 35665:return Qx;case 35666:return Jx;case 35674:return Kx;case 35675:return jx;case 35676:return t_;case 5124:case 35670:return e_;case 35667:case 35671:return i_;case 35668:case 35672:return n_;case 35669:case 35673:return s_;case 5125:return r_;case 36294:return a_;case 36295:return o_;case 36296:return l_;case 35678:case 36198:case 36298:case 36306:case 35682:return c_;case 35679:case 36299:case 36307:return h_;case 35680:case 36300:case 36308:case 36293:return d_;case 36289:case 36303:case 36311:case 36292:return u_}}var Qh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=$x(e.type)}},Jh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=f_(e.type)}},Kh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,a=n.length;r!==a;++r){let o=n[r];o.setValue(t,e[o.id],i)}}},$h=/(\w+)(\])?(\[|\.)?/g;function Hf(s,t){s.seq.push(t),s.map[t.id]=t}function p_(s,t,e){let i=s.name,n=i.length;for($h.lastIndex=0;;){let r=$h.exec(i),a=$h.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){Hf(e,c===void 0?new Qh(o,s,t):new Jh(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Kh(o),Hf(e,u)),e=u}}}var er=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);p_(o,l,this)}let n=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let a=t[n];a.id in e&&i.push(a)}return i}};function Vf(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var m_=37297,g_=0;function x_(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Gf=new qt;function __(s){le._getMatrix(Gf,le.workingColorSpace,s);let t=`mat3( ${Gf.elements.map(e=>e.toFixed(4))} )`;switch(le.getTransfer(s)){case Ar:return[t,"LinearTransferOETF"];case ve:return[t,"sRGBTransferOETF"];default:return Dt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Wf(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+x_(s.getShaderSource(t),o)}else return r}function v_(s,t){let e=__(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var y_={[xh]:"Linear",[_h]:"Reinhard",[vh]:"Cineon",[yh]:"ACESFilmic",[Sh]:"AgX",[aa]:"Neutral",[Mh]:"Custom"};function M_(s,t){let e=y_[t];return e===void 0?(Dt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Fl=new L;function S_(){le.getLuminanceCoefficients(Fl);let s=Fl.x.toFixed(4),t=Fl.y.toFixed(4),e=Fl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function b_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ga).join(`
`)}function w_(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function E_(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function ga(s){return s!==""}function qf(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Xf(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var T_=/^[ \t]*#include +<([\w\d./]+)>/gm;function jh(s){return s.replace(T_,A_)}function A_(s,t){let e=Jt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return jh(e)}var R_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function $f(s){return s.replace(R_,C_)}function C_(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Yf(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var I_={[as]:"SHADOWMAP_TYPE_PCF",[Ks]:"SHADOWMAP_TYPE_VSM"};function L_(s){return I_[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var P_={[On]:"ENVMAP_MODE_REFRACTION"};function D_(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":P_[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var N_={[gh]:"ENVMAP_BLENDING_MULTIPLY",[of]:"ENVMAP_BLENDING_MIX",[lf]:"ENVMAP_BLENDING_ADD"};function U_(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":N_[s.combine]||"ENVMAP_BLENDING_NONE"}function F_(s,t,e,i){let n=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=L_(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=D_(e),u=U_(e),d=b_(e),f=w_(r),g=n.createProgram(),x,m,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(ga).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(ga).join(`
`),m.length>0&&(m+=`
`)):(x=[Yf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ga).join(`
`),m=[Yf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==en?"#define TONE_MAPPING":"",e.toneMapping!==en?Jt.tonemapping_pars_fragment:"",e.toneMapping!==en?M_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,v_("linearToOutputTexel",e.outputColorSpace),S_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ga).join(`
`)),a=jh(a),a=qf(a,e),a=Xf(a,e),o=jh(o),o=qf(o,e),o=Xf(o,e),a=$f(a),o=$f(o),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Nh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Nh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=p+x+a,M=p+m+o,y=Vf(n,n.VERTEX_SHADER,v),T=Vf(n,n.FRAGMENT_SHADER,M);n.attachShader(g,y),n.attachShader(g,T),e.index0AttributeName!==void 0?n.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(g,0,"position"),n.linkProgram(g);function b(A){if(s.debug.checkShaderErrors){let D=n.getProgramInfoLog(g)||"",B=n.getShaderInfoLog(y)||"",N=n.getShaderInfoLog(T)||"",z=D.trim(),W=B.trim(),O=N.trim(),U=!0,X=!0;if(n.getProgramParameter(g,n.LINK_STATUS)===!1)if(U=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,g,y,T);else{let q=Wf(n,y,"vertex"),Y=Wf(n,T,"fragment");zt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(g,n.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+z+`
`+q+`
`+Y)}else z!==""?Dt("WebGLProgram: Program Info Log:",z):(W===""||O==="")&&(X=!1);X&&(A.diagnostics={runnable:U,programLog:z,vertexShader:{log:W,prefix:x},fragmentShader:{log:O,prefix:m}})}n.deleteShader(y),n.deleteShader(T),_=new er(n,g),w=E_(n,g)}let _;this.getUniforms=function(){return _===void 0&&b(this),_};let w;this.getAttributes=function(){return w===void 0&&b(this),w};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=n.getProgramParameter(g,m_)),C},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=g_++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=y,this.fragmentShader=T,this}var k_=0,td=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new ed(t),e.set(t,i)),i}},ed=class{constructor(t){this.id=k_++,this.code=t,this.usedTimes=0}};function O_(s){return s===Bn||s===fa||s===pa}function B_(s,t,e,i,n,r){let a=new Gs,o=new td,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,w,C,A,D,B){let N=A.fog,z=D.geometry,W=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,O=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,U=t.get(_.envMap||W,O),X=d[_.type],q=i.precision;_.precision!==null&&(q=i.getMaxPrecision(_.precision),q!==_.precision&&Dt("WebGLProgram.getParameters:",_.precision,"not supported, using",q,"instead."));let Y=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,st=Y!==void 0?Y.length:0,Mt=0;z.morphAttributes.position!==void 0&&(Mt=1),z.morphAttributes.normal!==void 0&&(Mt=2),z.morphAttributes.color!==void 0&&(Mt=3);let Nt,Q,mt,Et;if(X){let yt=rn[X];Nt=yt.vertexShader,Q=yt.fragmentShader}else{Nt=_.vertexShader,Q=_.fragmentShader;let yt=o.getVertexShaderStage(_),Qt=o.getFragmentShaderStage(_);o.update(_,yt,Qt),mt=yt.id,Et=Qt.id}let Ut=s.getRenderTarget(),_t=s.state.buffers.depth.getReversed(),Ft=D.isInstancedMesh===!0,Ee=D.isBatchedMesh===!0,Ot=!!_.map,te=!!_.matcap,he=!!U,tt=he&&U.isPMREMTexture===!0,ht=!!_.aoMap,ot=!!_.lightMap,wt=!!_.bumpMap&&_.wireframe===!1,gt=!!_.normalMap,$t=!!_.displacementMap,Lt=!!_.emissiveMap,ie=!!_.metalnessMap,ae=!!_.roughnessMap,xe=_.anisotropy>0,k=_.clearcoat>0,Ue=_.diffuseRoughness>0,ne=_.dispersion>0,Me=_.retroreflectivity>0,lt=_.iridescence>0,Pe=_.sheen>0,Bt=_.transmission>0,Xt=xe&&!!_.anisotropyMap,R=k&&!!_.clearcoatMap,S=k&&!!_.clearcoatNormalMap,H=k&&!!_.clearcoatRoughnessMap,et=Ue&&!!_.diffuseRoughnessMap,j=lt&&!!_.iridescenceMap,ct=lt&&!!_.iridescenceThicknessMap,ut=Pe&&!!_.sheenColorMap,J=Pe&&!!_.sheenRoughnessMap,K=!!_.specularMap,dt=!!_.specularColorMap,Tt=!!_.specularIntensityMap,P=Bt&&!!_.transmissionMap,Z=Bt&&!!_.thicknessMap,it=!!_.gradientMap,at=!!_.alphaMap,xt=_.alphaTest>0,vt=!!_.alphaHash,Gt=!!_.extensions,nt=en;_.toneMapped&&(Ut===null||Ut.isXRRenderTarget===!0)&&(nt=s.toneMapping);let Zt=tt?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,It={shaderID:X,shaderType:_.type,shaderName:_.name,vertexShader:Nt,fragmentShader:Q,defines:_.defines,customVertexShaderID:mt,customFragmentShaderID:Et,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:q,batching:Ee,batchingColor:Ee&&D._colorsTexture!==null,instancing:Ft,instancingColor:Ft&&D.instanceColor!==null,instancingMorph:Ft&&D.morphTexture!==null,outputColorSpace:Ut===null?s.outputColorSpace:Ut.isXRRenderTarget===!0?Ut.texture.colorSpace:le.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ot,matcap:te,envMap:he,envMapMode:he&&U.mapping,envMapPMREM:tt,envMapMaxLod:tt?Zt.length-1:null,envMapSize:tt?Zt[0].width:null,aoMap:ht,lightMap:ot,bumpMap:wt,normalMap:gt,displacementMap:$t,emissiveMap:Lt,normalMapObjectSpace:gt&&_.normalMapType===uf,normalMapTangentSpace:gt&&_.normalMapType===Dl,packedNormalMap:gt&&_.normalMapType===Dl&&O_(_.normalMap.format),metalnessMap:ie,roughnessMap:ae,anisotropy:xe,anisotropyMap:Xt,clearcoat:k,clearcoatMap:R,clearcoatNormalMap:S,clearcoatRoughnessMap:H,diffuseRoughness:Ue,diffuseRoughnessMap:et,dispersion:ne,retroreflection:Me,iridescence:lt,iridescenceMap:j,iridescenceThicknessMap:ct,sheen:Pe,sheenColorMap:ut,sheenRoughnessMap:J,specularMap:K,specularColorMap:dt,specularIntensityMap:Tt,transmission:Bt,transmissionMap:P,thicknessMap:Z,gradientMap:it,opaque:_.transparent===!1&&_.blending===kn&&_.alphaToCoverage===!1,alphaMap:at,alphaTest:xt,alphaHash:vt,combine:_.combine,mapUv:Ot&&f(_.map.channel),aoMapUv:ht&&f(_.aoMap.channel),lightMapUv:ot&&f(_.lightMap.channel),bumpMapUv:wt&&f(_.bumpMap.channel),normalMapUv:gt&&f(_.normalMap.channel),displacementMapUv:$t&&f(_.displacementMap.channel),emissiveMapUv:Lt&&f(_.emissiveMap.channel),metalnessMapUv:ie&&f(_.metalnessMap.channel),roughnessMapUv:ae&&f(_.roughnessMap.channel),anisotropyMapUv:Xt&&f(_.anisotropyMap.channel),clearcoatMapUv:R&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:j&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:ct&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:J&&f(_.sheenRoughnessMap.channel),specularMapUv:K&&f(_.specularMap.channel),specularColorMapUv:dt&&f(_.specularColorMap.channel),specularIntensityMapUv:Tt&&f(_.specularIntensityMap.channel),transmissionMapUv:P&&f(_.transmissionMap.channel),thicknessMapUv:Z&&f(_.thicknessMap.channel),alphaMapUv:at&&f(_.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(gt||xe),vertexNormals:!!z.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!z.attributes.uv&&(Ot||at),fog:!!N,useFog:_.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||z.attributes.normal===void 0&&gt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:_t,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:st,morphTextureStride:Mt,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(yt=>yt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:nt,decodeVideoTexture:Ot&&_.map.isVideoTexture===!0&&le.getTransfer(_.map.colorSpace)===ve,decodeVideoTextureEmissive:Lt&&_.emissiveMap.isVideoTexture===!0&&le.getTransfer(_.emissiveMap.colorSpace)===ve,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===ci,flipSided:_.side===qe,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Gt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Gt&&_.extensions.multiDraw===!0||Ee)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return It.vertexUv1s=l.has(1),It.vertexUv2s=l.has(2),It.vertexUv3s=l.has(3),l.clear(),It}function x(_){let w=[];if(_.shaderID?w.push(_.shaderID):(w.push(_.customVertexShaderID),w.push(_.customFragmentShaderID)),_.defines!==void 0)for(let C in _.defines)w.push(C),w.push(_.defines[C]);return _.isRawShaderMaterial===!1&&(m(w,_),p(w,_)),w.push(_.customProgramCacheKey),w.join()}function m(_,w){_.push(w.precision),_.push(w.outputColorSpace),_.push(w.envMapMode),_.push(w.envMapPMREM),_.push(w.envMapMaxLod),_.push(w.envMapSize),_.push(w.mapUv),_.push(w.alphaMapUv),_.push(w.lightMapUv),_.push(w.aoMapUv),_.push(w.bumpMapUv),_.push(w.normalMapUv),_.push(w.displacementMapUv),_.push(w.emissiveMapUv),_.push(w.metalnessMapUv),_.push(w.roughnessMapUv),_.push(w.anisotropyMapUv),_.push(w.clearcoatMapUv),_.push(w.clearcoatNormalMapUv),_.push(w.clearcoatRoughnessMapUv),_.push(w.diffuseRoughnessMapUv),_.push(w.iridescenceMapUv),_.push(w.iridescenceThicknessMapUv),_.push(w.sheenColorMapUv),_.push(w.sheenRoughnessMapUv),_.push(w.specularMapUv),_.push(w.specularColorMapUv),_.push(w.specularIntensityMapUv),_.push(w.transmissionMapUv),_.push(w.thicknessMapUv),_.push(w.combine),_.push(w.fogExp2),_.push(w.sizeAttenuation),_.push(w.morphTargetsCount),_.push(w.numSunLights),_.push(w.numDirLights),_.push(w.numPointLights),_.push(w.numSpotLights),_.push(w.numSpotLightMaps),_.push(w.numHemiLights),_.push(w.numRectAreaLights),_.push(w.numSunLightShadows),_.push(w.numDirLightShadows),_.push(w.numPointLightShadows),_.push(w.numSpotLightShadows),_.push(w.numSpotLightShadowsWithMaps),_.push(w.numLightProbeGrids),_.push(w.shadowMapType),_.push(w.toneMapping),_.push(w.numClippingPlanes),_.push(w.numClipIntersection),_.push(w.depthPacking)}function p(_,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function v(_){let w=d[_.type],C;if(w){let A=rn[w];C=Cf.clone(A.uniforms)}else C=_.uniforms;return C}function M(_,w){let C=h.get(w);return C!==void 0?++C.usedTimes:(C=new F_(s,w,_,n),c.push(C),h.set(w,C)),C}function y(_){if(--_.usedTimes===0){let w=c.indexOf(_);c[w]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function T(_){o.remove(_)}function b(){o.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:v,acquireProgram:M,releaseProgram:y,releaseShaderCache:T,programs:c,dispose:b}}function z_(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function H_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Zf(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Qf(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,g,x,m,p){let v=s[t];return v===void 0?(v={id:d.id,object:d,geometry:f,material:g,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:p},s[t]=v):(v.id=d.id,v.object=d,v.geometry=f,v.material=g,v.materialVariant=a(d),v.groupOrder=x,v.renderOrder=d.renderOrder,v.z=m,v.group=p),t++,v}function l(d,f,g,x,m,p,v){v.reversedDepth===!0&&(m=-m);let M=o(d,f,g,x,m,p);g.transmission>0?i.push(M):g.transparent===!0?n.push(M):e.push(M)}function c(d,f,g,x,m,p){let v=o(d,f,g,x,m,p);g.transmission>0?i.unshift(v):g.transparent===!0?n.unshift(v):e.unshift(v)}function h(d,f){e.length>1&&e.sort(d||H_),i.length>1&&i.sort(f||Zf),n.length>1&&n.sort(f||Zf)}function u(){for(let d=t,f=s.length;d<f;d++){let g=s[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function V_(){let s=new WeakMap;function t(i,n){let r=s.get(i),a;return r===void 0?(a=new Qf,s.set(i,[a])):n>=r.length?(a=new Qf,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function G_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new L,color:new kt};break;case"SpotLight":e={position:new L,direction:new L,color:new kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new kt,groundColor:new kt};break;case"RectAreaLight":e={color:new kt,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function W_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var q_=0;function X_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function $_(s){let t=new G_,e=W_(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},n=new L,r=new Ht,a=new Ht;function o(c){let h=0,u=0,d=0,f=0,g=0,x=0,m=0,p=0,v=0,M=0,y=0,T=0,b=0,_=0,w=0,C=0;c.sort(X_);for(let D=0,B=c.length;D<B;D++){let N=c[D],z=N.color,W=N.intensity,O=N.distance,U=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Bn?U=N.shadow.map.texture:U=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=z.r*W,u+=z.g*W,d+=z.b*W;else if(N.isSunLight){let X=t.get(N);if(X.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let q=N.shadow,Y=e.get(N);Y.shadowIntensity=q.intensity,Y.shadowBias=q.bias,Y.shadowNormalBias=q.normalBias,Y.shadowRadius=q.radius,Y.shadowMapSize.copy(q.mapSize).multiply(q.getFrameExtents()),i.sunShadow[g]=Y,i.sunShadowMap[g]=U;let st=q.getViewportCount();for(let Mt=0;Mt<st;Mt++)i.sunShadowMatrix[x+Mt]=q.getMatrix(Mt),i.sunShadowCascade[x+Mt]=q._cascadeData[Mt];x+=st,g++}i.sun[f]=X,f++}else if(N.isDirectionalLight){let X=t.get(N);if(X.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let q=N.shadow,Y=e.get(N);Y.shadowIntensity=q.intensity,Y.shadowBias=q.bias,Y.shadowNormalBias=q.normalBias,Y.shadowRadius=q.radius,Y.shadowMapSize=q.mapSize,i.directionalShadow[m]=Y,i.directionalShadowMap[m]=U,i.directionalShadowMatrix[m]=N.shadow.matrix,T++}i.directional[m]=X,m++}else if(N.isSpotLight){let X=t.get(N);X.position.setFromMatrixPosition(N.matrixWorld),X.color.copy(z).multiplyScalar(W),X.distance=O,X.coneCos=Math.cos(N.angle),X.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),X.decay=N.decay,i.spot[v]=X;let q=N.shadow;if(N.map&&(i.spotLightMap[w]=N.map,w++,q.updateMatrices(N),N.castShadow&&C++),i.spotLightMatrix[v]=q.matrix,N.castShadow){let Y=e.get(N);Y.shadowIntensity=q.intensity,Y.shadowBias=q.bias,Y.shadowNormalBias=q.normalBias,Y.shadowRadius=q.radius,Y.shadowMapSize=q.mapSize,i.spotShadow[v]=Y,i.spotShadowMap[v]=U,_++}v++}else if(N.isRectAreaLight){let X=t.get(N);X.color.copy(z).multiplyScalar(W),X.halfWidth.set(N.width*.5,0,0),X.halfHeight.set(0,N.height*.5,0),i.rectArea[M]=X,M++}else if(N.isPointLight){let X=t.get(N);if(X.color.copy(N.color).multiplyScalar(N.intensity),X.distance=N.distance,X.decay=N.decay,N.castShadow){let q=N.shadow,Y=e.get(N);Y.shadowIntensity=q.intensity,Y.shadowBias=q.bias,Y.shadowNormalBias=q.normalBias,Y.shadowRadius=q.radius,Y.shadowMapSize=q.mapSize,Y.shadowCameraNear=q.camera.near,Y.shadowCameraFar=q.camera.far,i.pointShadow[p]=Y,i.pointShadowMap[p]=U,i.pointShadowMatrix[p]=N.shadow.matrix,b++}i.point[p]=X,p++}else if(N.isHemisphereLight){let X=t.get(N);X.skyColor.copy(N.color).multiplyScalar(W),X.groundColor.copy(N.groundColor).multiplyScalar(W),i.hemi[y]=X,y++}}M>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=St.LTC_FLOAT_1,i.rectAreaLTC2=St.LTC_FLOAT_2):(i.rectAreaLTC1=St.LTC_HALF_1,i.rectAreaLTC2=St.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let A=i.hash;(A.sunLength!==f||A.directionalLength!==m||A.pointLength!==p||A.spotLength!==v||A.rectAreaLength!==M||A.hemiLength!==y||A.numSunShadows!==g||A.numDirectionalShadows!==T||A.numPointShadows!==b||A.numSpotShadows!==_||A.numSpotMaps!==w)&&(i.sun.length=f,i.directional.length=m,i.spot.length=v,i.rectArea.length=M,i.point.length=p,i.hemi.length=y,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+w-C,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=C,A.sunLength=f,A.directionalLength=m,A.pointLength=p,A.spotLength=v,A.rectAreaLength=M,A.hemiLength=y,A.numSunShadows=g,A.numDirectionalShadows=T,A.numPointShadows=b,A.numSpotShadows=_,A.numSpotMaps=w,i.version=q_++)}function l(c,h){let u=0,d=0,f=0,g=0,x=0,m=0,p=h.matrixWorldInverse;for(let v=0,M=c.length;v<M;v++){let y=c[v];if(y.isSunLight){let T=i.sun[u];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(p),u++}else if(y.isDirectionalLight){let T=i.directional[d];T.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(p),d++}else if(y.isSpotLight){let T=i.spot[g];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),T.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(p),g++}else if(y.isRectAreaLight){let T=i.rectArea[x];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),a.identity(),r.copy(y.matrixWorld),r.premultiply(p),a.extractRotation(r),T.halfWidth.set(y.width*.5,0,0),T.halfHeight.set(0,y.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),x++}else if(y.isPointLight){let T=i.point[f];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),f++}else if(y.isHemisphereLight){let T=i.hemi[m];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(p),m++}}}return{setup:o,setupView:l,state:i}}function Jf(s){let t=new $_(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),n.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Y_(s){let t=new WeakMap;function e(n,r=0){let a=t.get(n),o;return a===void 0?(o=new Jf(s),t.set(n,[o])):r>=a.length?(o=new Jf(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var Z_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Q_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,J_=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],K_=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],Kf=new Ht,ma=new L,Yh=new L;function j_(s,t,e){let i=new Pn,n=new rt,r=new rt,a=new de,o=new Fo,l=new ko,c={},h=e.maxTextureSize,u={[Ti]:qe,[qe]:Ti,[ci]:ci},d=new Be({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new rt},radius:{value:4}},vertexShader:Z_,fragmentShader:Q_}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new we;g.setAttribute("position",new Ge(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Yt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=as;let p=this.type;this.render=function(b,_,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===Hu&&(Dt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=as);let C=s.getRenderTarget(),A=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),B=s.state;B.setBlending(os),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let N=p!==this.type;N&&_.traverse(function(z){z.material&&(Array.isArray(z.material)?z.material.forEach(W=>W.needsUpdate=!0):z.material.needsUpdate=!0)});for(let z=0,W=b.length;z<W;z++){let O=b[z],U=O.shadow;if(U===void 0){Dt("WebGLShadowMap:",O,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;n.copy(U.mapSize);let X=U.getFrameExtents();n.multiply(X),r.copy(U.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/X.x),n.x=r.x*X.x,U.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/X.y),n.y=r.y*X.y,U.mapSize.y=r.y));let q=s.state.buffers.depth.getReversed();if(U.camera._reversedDepth=q,U.map===null||N===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===Ks){if(O.isPointLight){Dt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new _i(n.x,n.y,{format:Bn,type:Vi,minFilter:Oe,magFilter:Oe,generateMipmaps:!1}),U.map.texture.name=O.name+".shadowMap",U.map.depthTexture=new gn(n.x,n.y,pi),U.map.depthTexture.name=O.name+".shadowMapDepth",U.map.depthTexture.format=Qi,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Re,U.map.depthTexture.magFilter=Re}else O.isPointLight?(U.map=new xa(n.x),U.map.depthTexture=new Br(n.x,Hi)):(U.map=new _i(n.x,n.y),U.map.depthTexture=new gn(n.x,n.y,Hi)),U.map.depthTexture.name=O.name+".shadowMap",U.map.depthTexture.format=Qi,this.type===as?(U.map.depthTexture.compareFunction=q?Ph:Lh,U.map.depthTexture.minFilter=Oe,U.map.depthTexture.magFilter=Oe):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Re,U.map.depthTexture.magFilter=Re);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==n.x||U.map.height!==n.y)&&U.map.setSize(n.x,n.y);let Y=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();O.isPointLight!==!0&&U.updateMatrices(O,w);let st=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:w.layers;for(let Mt=0;Mt<Y;Mt++){let Nt=U.getCamera(Mt);if(O.isPointLight){let Q=U.camera,mt=U.matrix,Et=O.distance||Q.far;Et!==Q.far&&(Q.far=Et,Q.updateProjectionMatrix()),ma.setFromMatrixPosition(O.matrixWorld),Q.position.copy(ma),Yh.copy(Q.position),Yh.add(J_[Mt]),Q.up.copy(K_[Mt]),Q.lookAt(Yh),Q.updateMatrixWorld(),mt.makeTranslation(-ma.x,-ma.y,-ma.z),Kf.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),U._frustum.setFromProjectionMatrix(Kf,Q.coordinateSystem,Q.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)s.setRenderTarget(U.map,Mt),s.clear();else{Mt===0&&(s.setRenderTarget(U.map),s.clear());let Q=U.getViewport(Mt);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),B.viewport(a)}i=U.getFrustum(Mt),y(_,w,Nt,O,st,this.type)}U.isPointLightShadow!==!0&&this.type===Ks&&v(U,w),U.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(C,A,D)};function v(b,_){let w=t.update(x);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new _i(n.x,n.y,{format:Bn,type:Vi}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,s.setRenderTarget(b.mapPass),s.clear(),s.renderBufferDirect(_,null,w,d,x,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,s.setRenderTarget(b.map),s.clear(),s.renderBufferDirect(_,null,w,f,x,null)}function M(b,_,w,C){let A=null,D=w.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(D!==void 0)A=D;else if(A=w.isPointLight===!0?l:o,s.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let B=A.uuid,N=_.uuid,z=c[B];z===void 0&&(z={},c[B]=z);let W=z[N];W===void 0&&(W=A.clone(),z[N]=W,_.addEventListener("dispose",T)),A=W}if(A.visible=_.visible,A.wireframe=_.wireframe,C===Ks?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:u[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,w.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let B=s.properties.get(A);B.light=w}return A}function y(b,_,w,C,A,D){if(b.visible===!1)return;if(b.layers.test(A)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&D===Ks)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,b.matrixWorld);let z=t.update(b),W=b.material;if(Array.isArray(W)){let O=z.groups;for(let U=0,X=O.length;U<X;U++){let q=O[U],Y=W[q.materialIndex];if(Y&&Y.visible){let st=M(b,Y,C,D);b.onBeforeShadow(s,b,_,w,z,st,q),s.renderBufferDirect(w,null,z,st,b,q),b.onAfterShadow(s,b,_,w,z,st,q)}}}else if(W.visible){let O=M(b,W,C,D);b.onBeforeShadow(s,b,_,w,z,O,null),s.renderBufferDirect(w,null,z,O,b,null),b.onAfterShadow(s,b,_,w,z,O,null)}}let N=b.children;for(let z=0,W=N.length;z<W;z++)y(N[z],_,w,C,A,D)}function T(b){b.target.removeEventListener("dispose",T);for(let w in c){let C=c[w],A=b.target.uuid;A in C&&(C[A].dispose(),delete C[A])}}}function tv(s,t){function e(){let P=!1,Z=new de,it=null,at=new de(0,0,0,0);return{setMask:function(xt){it!==xt&&!P&&(s.colorMask(xt,xt,xt,xt),it=xt)},setLocked:function(xt){P=xt},setClear:function(xt,vt,Gt,nt,Zt){Zt===!0&&(xt*=nt,vt*=nt,Gt*=nt),Z.set(xt,vt,Gt,nt),at.equals(Z)===!1&&(s.clearColor(xt,vt,Gt,nt),at.copy(Z))},reset:function(){P=!1,it=null,at.set(-1,0,0,0)}}}function i(){let P=!1,Z=!1,it=null,at=null,xt=null;return{setReversed:function(vt){if(Z!==vt){let Gt=t.get("EXT_clip_control");vt?Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.ZERO_TO_ONE_EXT):Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.NEGATIVE_ONE_TO_ONE_EXT),Z=vt;let nt=xt;xt=null,this.setClear(nt)}},getReversed:function(){return Z},setTest:function(vt){vt?_t(s.DEPTH_TEST):Ft(s.DEPTH_TEST)},setMask:function(vt){it!==vt&&!P&&(s.depthMask(vt),it=vt)},setFunc:function(vt){if(Z&&(vt=bf[vt]),at!==vt){switch(vt){case co:s.depthFunc(s.NEVER);break;case ho:s.depthFunc(s.ALWAYS);break;case uo:s.depthFunc(s.LESS);break;case Os:s.depthFunc(s.LEQUAL);break;case fo:s.depthFunc(s.EQUAL);break;case po:s.depthFunc(s.GEQUAL);break;case Bs:s.depthFunc(s.GREATER);break;case mo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}at=vt}},setLocked:function(vt){P=vt},setClear:function(vt){xt!==vt&&(xt=vt,Z&&(vt=1-vt),s.clearDepth(vt))},reset:function(){P=!1,it=null,at=null,xt=null,Z=!1}}}function n(){let P=!1,Z=null,it=null,at=null,xt=null,vt=null,Gt=null,nt=null,Zt=null;return{setTest:function(It){P||(It?_t(s.STENCIL_TEST):Ft(s.STENCIL_TEST))},setMask:function(It){Z!==It&&!P&&(s.stencilMask(It),Z=It)},setFunc:function(It,yt,Qt){(it!==It||at!==yt||xt!==Qt)&&(s.stencilFunc(It,yt,Qt),it=It,at=yt,xt=Qt)},setOp:function(It,yt,Qt){(vt!==It||Gt!==yt||nt!==Qt)&&(s.stencilOp(It,yt,Qt),vt=It,Gt=yt,nt=Qt)},setLocked:function(It){P=It},setClear:function(It){Zt!==It&&(s.clearStencil(It),Zt=It)},reset:function(){P=!1,Z=null,it=null,at=null,xt=null,vt=null,Gt=null,nt=null,Zt=null}}}let r=new e,a=new i,o=new n,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,g=[],x=null,m=!1,p=null,v=null,M=null,y=null,T=null,b=null,_=null,w=new kt(0,0,0),C=0,A=!1,D=null,B=null,N=null,z=null,W=null,O=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,X=0,q=s.getParameter(s.VERSION);q.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(q)[1]),U=X>=1):q.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),U=X>=2);let Y=null,st={},Mt=s.getParameter(s.SCISSOR_BOX),Nt=s.getParameter(s.VIEWPORT),Q=new de().fromArray(Mt),mt=new de().fromArray(Nt);function Et(P,Z,it,at){let xt=new Uint8Array(4),vt=s.createTexture();s.bindTexture(P,vt),s.texParameteri(P,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(P,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Gt=0;Gt<it;Gt++)P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY?s.texImage3D(Z,0,s.RGBA,1,1,at,0,s.RGBA,s.UNSIGNED_BYTE,xt):s.texImage2D(Z+Gt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,xt);return vt}let Ut={};Ut[s.TEXTURE_2D]=Et(s.TEXTURE_2D,s.TEXTURE_2D,1),Ut[s.TEXTURE_CUBE_MAP]=Et(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ut[s.TEXTURE_2D_ARRAY]=Et(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ut[s.TEXTURE_3D]=Et(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_t(s.DEPTH_TEST),a.setFunc(Os),gt(!1),$t(dh),_t(s.CULL_FACE),ot(os);function _t(P){h[P]!==!0&&(s.enable(P),h[P]=!0)}function Ft(P){h[P]!==!1&&(s.disable(P),h[P]=!1)}function Ee(P,Z){return P===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===Z&&d[s.READ_FRAMEBUFFER]===Z?!1:(s.bindFramebuffer(s.FRAMEBUFFER,Z),d[s.DRAW_FRAMEBUFFER]=Z,d[s.READ_FRAMEBUFFER]=Z,!0):d[P]===Z?!1:(s.bindFramebuffer(P,Z),d[P]=Z,!0)}function Ot(P){return P===s.FRAMEBUFFER&&(P=s.DRAW_FRAMEBUFFER),d[P]||null}function te(P,Z){let it=g,at=!1;if(P){it=f.get(Z),it===void 0&&(it=[],f.set(Z,it));let xt=P.textures;if(it.length!==xt.length||it[0]!==s.COLOR_ATTACHMENT0){for(let vt=0,Gt=xt.length;vt<Gt;vt++)it[vt]=s.COLOR_ATTACHMENT0+vt;it.length=xt.length,at=!0}}else it[0]!==s.BACK&&(it[0]=s.BACK,at=!0);at&&s.drawBuffers(it)}function he(P){return x!==P?(s.useProgram(P),x=P,!0):!1}let tt={[ls]:s.FUNC_ADD,[Gu]:s.FUNC_SUBTRACT,[Wu]:s.FUNC_REVERSE_SUBTRACT};tt[qu]=s.MIN,tt[Xu]=s.MAX;let ht={[$u]:s.ZERO,[Yu]:s.ONE,[Zu]:s.SRC_COLOR,[ph]:s.SRC_ALPHA,[ef]:s.SRC_ALPHA_SATURATE,[ju]:s.DST_COLOR,[Ju]:s.DST_ALPHA,[Qu]:s.ONE_MINUS_SRC_COLOR,[mh]:s.ONE_MINUS_SRC_ALPHA,[tf]:s.ONE_MINUS_DST_COLOR,[Ku]:s.ONE_MINUS_DST_ALPHA,[nf]:s.CONSTANT_COLOR,[sf]:s.ONE_MINUS_CONSTANT_COLOR,[rf]:s.CONSTANT_ALPHA,[af]:s.ONE_MINUS_CONSTANT_ALPHA};function ot(P,Z,it,at,xt,vt,Gt,nt,Zt,It){if(P===os){m===!0&&(Ft(s.BLEND),m=!1);return}if(m===!1&&(_t(s.BLEND),m=!0),P!==Vu){if(P!==p||It!==A){if((v!==ls||T!==ls)&&(s.blendEquation(s.FUNC_ADD),v=ls,T=ls),It)switch(P){case kn:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case zi:s.blendFunc(s.ONE,s.ONE);break;case uh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case fh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:zt("WebGLState: Invalid blending: ",P);break}else switch(P){case kn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case zi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case uh:zt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case fh:zt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:zt("WebGLState: Invalid blending: ",P);break}M=null,y=null,b=null,_=null,w.set(0,0,0),C=0,p=P,A=It}return}xt=xt||Z,vt=vt||it,Gt=Gt||at,(Z!==v||xt!==T)&&(s.blendEquationSeparate(tt[Z],tt[xt]),v=Z,T=xt),(it!==M||at!==y||vt!==b||Gt!==_)&&(s.blendFuncSeparate(ht[it],ht[at],ht[vt],ht[Gt]),M=it,y=at,b=vt,_=Gt),(nt.equals(w)===!1||Zt!==C)&&(s.blendColor(nt.r,nt.g,nt.b,Zt),w.copy(nt),C=Zt),p=P,A=!1}function wt(P,Z){P.side===ci?Ft(s.CULL_FACE):_t(s.CULL_FACE);let it=P.side===qe;Z&&(it=!it),gt(it),P.blending===kn&&P.transparent===!1?ot(os):ot(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),a.setFunc(P.depthFunc),a.setTest(P.depthTest),a.setMask(P.depthWrite),r.setMask(P.colorWrite);let at=P.stencilWrite;o.setTest(at),at&&(o.setMask(P.stencilWriteMask),o.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),o.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),ie(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?_t(s.SAMPLE_ALPHA_TO_COVERAGE):Ft(s.SAMPLE_ALPHA_TO_COVERAGE)}function gt(P){D!==P&&(P?s.frontFace(s.CW):s.frontFace(s.CCW),D=P)}function $t(P){P!==Bu?(_t(s.CULL_FACE),P!==B&&(P===dh?s.cullFace(s.BACK):P===zu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ft(s.CULL_FACE),B=P}function Lt(P){P!==N&&(U&&s.lineWidth(P),N=P)}function ie(P,Z,it){P?(_t(s.POLYGON_OFFSET_FILL),(z!==Z||W!==it)&&(z=Z,W=it,a.getReversed()&&(Z=-Z,it=-it),s.polygonOffset(Z,it))):Ft(s.POLYGON_OFFSET_FILL)}function ae(P){P?_t(s.SCISSOR_TEST):Ft(s.SCISSOR_TEST)}function xe(P){P===void 0&&(P=s.TEXTURE0+O-1),Y!==P&&(s.activeTexture(P),Y=P)}function k(P,Z,it){it===void 0&&(Y===null?it=s.TEXTURE0+O-1:it=Y);let at=st[it];at===void 0&&(at={type:void 0,texture:void 0},st[it]=at),(at.type!==P||at.texture!==Z)&&(Y!==it&&(s.activeTexture(it),Y=it),s.bindTexture(P,Z||Ut[P]),at.type=P,at.texture=Z)}function Ue(){let P=st[Y];P!==void 0&&P.type!==void 0&&(s.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function ne(){try{s.compressedTexImage2D(...arguments)}catch(P){zt("WebGLState:",P)}}function Me(){try{s.compressedTexImage3D(...arguments)}catch(P){zt("WebGLState:",P)}}function lt(){try{s.texSubImage2D(...arguments)}catch(P){zt("WebGLState:",P)}}function Pe(){try{s.texSubImage3D(...arguments)}catch(P){zt("WebGLState:",P)}}function Bt(){try{s.compressedTexSubImage2D(...arguments)}catch(P){zt("WebGLState:",P)}}function Xt(){try{s.compressedTexSubImage3D(...arguments)}catch(P){zt("WebGLState:",P)}}function R(){try{s.texStorage2D(...arguments)}catch(P){zt("WebGLState:",P)}}function S(){try{s.texStorage3D(...arguments)}catch(P){zt("WebGLState:",P)}}function H(){try{s.texImage2D(...arguments)}catch(P){zt("WebGLState:",P)}}function et(){try{s.texImage3D(...arguments)}catch(P){zt("WebGLState:",P)}}function j(P){return u[P]!==void 0?u[P]:s.getParameter(P)}function ct(P,Z){u[P]!==Z&&(s.pixelStorei(P,Z),u[P]=Z)}function ut(P){Q.equals(P)===!1&&(s.scissor(P.x,P.y,P.z,P.w),Q.copy(P))}function J(P){mt.equals(P)===!1&&(s.viewport(P.x,P.y,P.z,P.w),mt.copy(P))}function K(P,Z){let it=c.get(Z);it===void 0&&(it=new WeakMap,c.set(Z,it));let at=it.get(P);at===void 0&&(at=s.getUniformBlockIndex(Z,P.name),s.uniformBlockBinding(Z,at,at),it.set(P,at))}function dt(P,Z,it){let xt=c.get(Z).get(P);l[xt]!==it&&(s.bindBufferBase(s.UNIFORM_BUFFER,xt,it),l[xt]=it)}function Tt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},Y=null,st={},d={},l={},f=new WeakMap,g=[],x=null,m=!1,p=null,v=null,M=null,y=null,T=null,b=null,_=null,w=new kt(0,0,0),C=0,A=!1,D=null,B=null,N=null,z=null,W=null,Q.set(0,0,s.canvas.width,s.canvas.height),mt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_t,disable:Ft,bindFramebuffer:Ee,getBoundFramebuffer:Ot,drawBuffers:te,useProgram:he,setBlending:ot,setMaterial:wt,setFlipSided:gt,setCullFace:$t,setLineWidth:Lt,setPolygonOffset:ie,setScissorTest:ae,activeTexture:xe,bindTexture:k,unbindTexture:Ue,compressedTexImage2D:ne,compressedTexImage3D:Me,texImage2D:H,texImage3D:et,pixelStorei:ct,getParameter:j,updateUBOMapping:K,uniformBlockBinding:dt,texStorage2D:R,texStorage3D:S,texSubImage2D:lt,texSubImage3D:Pe,compressedTexSubImage2D:Bt,compressedTexSubImage3D:Xt,scissor:ut,viewport:J,reset:Tt}}function ev(s,t,e,i,n,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new rt,h=new WeakMap,u=new Set,d,f=new WeakMap,g=new Set,x=new FinalizationRegistry(R=>g.delete(R)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(R,S){return m?new OffscreenCanvas(R,S):Rr("canvas")}function v(R,S,H){let et=1,j=Xt(R);if((j.width>H||j.height>H)&&(et=H/Math.max(j.width,j.height)),et<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ct=Math.floor(et*j.width),ut=Math.floor(et*j.height);d===void 0&&(d=p(ct,ut));let J=S?p(ct,ut):d;return J.width=ct,J.height=ut,J.getContext("2d").drawImage(R,0,0,ct,ut),Dt("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+ct+"x"+ut+")."),J}else return"data"in R&&Dt("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),R;return R}function M(R){return R.type===pi&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function y(R){s.generateMipmap(R)}function T(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(R,S,H,et,j,ct=!1){if(R!==null){if(s[R]!==void 0)return s[R];Dt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ut;et&&(ut=t.get("EXT_texture_norm16"),ut||Dt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=S;if(S===s.RED&&(H===s.FLOAT&&(J=s.R32F),H===s.HALF_FLOAT&&(J=s.R16F),H===s.UNSIGNED_BYTE&&(J=s.R8),H===s.UNSIGNED_SHORT&&ut&&(J=ut.R16_EXT),H===s.SHORT&&ut&&(J=ut.R16_SNORM_EXT)),S===s.RED_INTEGER&&(H===s.UNSIGNED_BYTE&&(J=s.R8UI),H===s.UNSIGNED_SHORT&&(J=s.R16UI),H===s.UNSIGNED_INT&&(J=s.R32UI),H===s.BYTE&&(J=s.R8I),H===s.SHORT&&(J=s.R16I),H===s.INT&&(J=s.R32I)),S===s.RG&&(H===s.FLOAT&&(J=s.RG32F),H===s.HALF_FLOAT&&(J=s.RG16F),H===s.UNSIGNED_BYTE&&(J=s.RG8),H===s.UNSIGNED_SHORT&&ut&&(J=ut.RG16_EXT),H===s.SHORT&&ut&&(J=ut.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(H===s.UNSIGNED_BYTE&&(J=s.RG8UI),H===s.UNSIGNED_SHORT&&(J=s.RG16UI),H===s.UNSIGNED_INT&&(J=s.RG32UI),H===s.BYTE&&(J=s.RG8I),H===s.SHORT&&(J=s.RG16I),H===s.INT&&(J=s.RG32I)),S===s.RGB_INTEGER&&(H===s.UNSIGNED_BYTE&&(J=s.RGB8UI),H===s.UNSIGNED_SHORT&&(J=s.RGB16UI),H===s.UNSIGNED_INT&&(J=s.RGB32UI),H===s.BYTE&&(J=s.RGB8I),H===s.SHORT&&(J=s.RGB16I),H===s.INT&&(J=s.RGB32I)),S===s.RGBA_INTEGER&&(H===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),H===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),H===s.UNSIGNED_INT&&(J=s.RGBA32UI),H===s.BYTE&&(J=s.RGBA8I),H===s.SHORT&&(J=s.RGBA16I),H===s.INT&&(J=s.RGBA32I)),S===s.RGB&&(H===s.UNSIGNED_SHORT&&ut&&(J=ut.RGB16_EXT),H===s.SHORT&&ut&&(J=ut.RGB16_SNORM_EXT),H===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),H===s.UNSIGNED_INT_10F_11F_11F_REV&&(J=s.R11F_G11F_B10F)),S===s.RGBA){let K=ct?Ar:le.getTransfer(j);H===s.FLOAT&&(J=s.RGBA32F),H===s.HALF_FLOAT&&(J=s.RGBA16F),H===s.UNSIGNED_BYTE&&(J=K===ve?s.SRGB8_ALPHA8:s.RGBA8),H===s.UNSIGNED_SHORT&&ut&&(J=ut.RGBA16_EXT),H===s.SHORT&&ut&&(J=ut.RGBA16_SNORM_EXT),H===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),H===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function _(R,S){let H;return R?S===null||S===Hi||S===hs?H=s.DEPTH24_STENCIL8:S===pi?H=s.DEPTH32F_STENCIL8:S===js&&(H=s.DEPTH24_STENCIL8,Dt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Hi||S===hs?H=s.DEPTH_COMPONENT24:S===pi?H=s.DEPTH_COMPONENT32F:S===js&&(H=s.DEPTH_COMPONENT16),H}function w(R,S){return M(R)===!0||R.isFramebufferTexture&&R.minFilter!==Re&&R.minFilter!==Oe?Math.log2(Math.max(S.width,S.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?S.mipmaps.length:1}function C(R){let S=new WeakRef(R);i.get(R).__ref=S,g.add(S),x.register(R,S,S)}function A(R){let S=i.get(R).__ref;S!==void 0&&(g.delete(S),x.unregister(S))}function D(R){N(R.target)}function B(R){z(R.target)}function N(R){R.removeEventListener("dispose",D),A(R),O(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function z(R){R.removeEventListener("dispose",B),A(R),X(R)}function W(){for(let R of g){let S=R.deref();S!==void 0&&(S.isRenderTarget===!0?z(S):N(S))}g.clear(),u.clear()}function O(R){let S=i.get(R);if(S.__webglInit===void 0)return;let H=R.source,et=f.get(H);if(et){let j=et[S.__cacheKey];j.usedTimes--,j.usedTimes===0&&U(R),Object.keys(et).length===0&&f.delete(H)}i.remove(R)}function U(R){let S=i.get(R);s.deleteTexture(S.__webglTexture);let H=R.source,et=f.get(H);delete et[S.__cacheKey],a.memory.textures--}function X(R){let S=i.get(R);S.__depthDisposeCallback&&S.__depthDisposeCallback();let H=R.depthTexture;if(H&&H.renderTarget===R&&N(H),R.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(S.__webglFramebuffer[j]))for(let ct=0;ct<S.__webglFramebuffer[j].length;ct++)s.deleteFramebuffer(S.__webglFramebuffer[j][ct]);else s.deleteFramebuffer(S.__webglFramebuffer[j]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[j])}else{if(Array.isArray(S.__webglFramebuffer))for(let j=0;j<S.__webglFramebuffer.length;j++)s.deleteFramebuffer(S.__webglFramebuffer[j]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let j=0;j<S.__webglColorRenderbuffer.length;j++)S.__webglColorRenderbuffer[j]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[j]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let et=R.textures;for(let j=0,ct=et.length;j<ct;j++){let ut=i.get(et[j]);ut.__webglTexture&&(s.deleteTexture(ut.__webglTexture),a.memory.textures--),i.remove(et[j])}i.remove(R)}let q=0;function Y(){q=0}function st(){return q}function Mt(R){q=R}function Nt(){let R=q;return R>=n.maxTextures&&Dt("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+n.maxTextures),q+=1,R}function Q(R){let S=[];return S.push(R.wrapS),S.push(R.wrapT),S.push(R.wrapR||0),S.push(R.magFilter),S.push(R.minFilter),S.push(R.anisotropy),S.push(R.internalFormat),S.push(R.format),S.push(R.type),S.push(R.generateMipmaps),S.push(R.mipmapsAutoUpdate),S.push(R.premultiplyAlpha),S.push(R.flipY),S.push(R.unpackAlignment),S.push(R.colorSpace),S.join()}function mt(R,S){let H=i.get(R);if(R.isVideoTexture&&Pe(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&H.__version!==R.version){let et=R.image;if(et===null)Dt("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)Dt("WebGLRenderer: Texture marked for update but image is incomplete");else{ot(H,R,S);return}}else R.isExternalTexture&&(H.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,H.__webglTexture,s.TEXTURE0+S)}function Et(R,S){let H=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){ot(H,R,S);return}else R.isExternalTexture&&(H.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,H.__webglTexture,s.TEXTURE0+S)}function Ut(R,S){let H=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){ot(H,R,S);return}e.bindTexture(s.TEXTURE_3D,H.__webglTexture,s.TEXTURE0+S)}function _t(R,S){let H=i.get(R);if(R.version>0&&H.__version!==R.version){wt(H,R,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,H.__webglTexture,s.TEXTURE0+S)}let Ft={[go]:s.REPEAT,[Yi]:s.CLAMP_TO_EDGE,[xo]:s.MIRRORED_REPEAT},Ee={[Re]:s.NEAREST,[Qo]:s.NEAREST_MIPMAP_NEAREST,[wh]:s.NEAREST_MIPMAP_LINEAR,[Oe]:s.LINEAR,[hf]:s.LINEAR_MIPMAP_NEAREST,[cs]:s.LINEAR_MIPMAP_LINEAR},Ot={[pf]:s.NEVER,[Dh]:s.ALWAYS,[mf]:s.LESS,[Lh]:s.LEQUAL,[gf]:s.EQUAL,[Ph]:s.GEQUAL,[xf]:s.GREATER,[_f]:s.NOTEQUAL};function te(R,S){let H=S.magFilter,et=S.minFilter;if(S.type===pi&&S.format!==Qi&&S.format!==nn&&t.has("OES_texture_float_linear")===!1&&((H!==Re||et!==Re&&et!==Qo)&&Zi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),H=Re,et=et!==Re&&et!==Oe&&S.mipmaps.length>0?Qo:Re),s.texParameteri(R,s.TEXTURE_WRAP_S,Ft[S.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,Ft[S.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,Ft[S.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,Ee[H]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,Ee[et]),S.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,Ot[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Re||S.minFilter!==wh&&S.minFilter!==cs||S.type===pi&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let j=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,n.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function he(R,S){let H=!1;R.__webglInit===void 0&&(R.__webglInit=!0,S.addEventListener("dispose",D),C(S));let et=S.source,j=f.get(et);j===void 0&&(j={},f.set(et,j));let ct=Q(S);if(ct!==R.__cacheKey){j[ct]===void 0&&(j[ct]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,H=!0),j[ct].usedTimes++;let ut=j[R.__cacheKey];ut!==void 0&&(j[R.__cacheKey].usedTimes--,ut.usedTimes===0&&U(S)),R.__cacheKey=ct,R.__webglTexture=j[ct].texture}return H}function tt(R,S,H){return Math.floor(Math.floor(R/H)/S)}function ht(R,S,H,et){let ct=R.updateRanges;if(ct.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,H,et,S.data);else{ct.sort((Tt,P)=>Tt.start-P.start);let ut=0;for(let Tt=1;Tt<ct.length;Tt++){let P=ct[ut],Z=ct[Tt],it=P.start+P.count,at=tt(Z.start,S.width,4),xt=tt(P.start,S.width,4);Z.start<=it+1&&at===xt&&tt(Z.start+Z.count-1,S.width,4)===at?P.count=Math.max(P.count,Z.start+Z.count-P.start):(++ut,ct[ut]=Z)}ct.length=ut+1;let J=e.getParameter(s.UNPACK_ROW_LENGTH),K=e.getParameter(s.UNPACK_SKIP_PIXELS),dt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let Tt=0,P=ct.length;Tt<P;Tt++){let Z=ct[Tt],it=Math.floor(Z.start/4),at=Math.ceil(Z.count/4),xt=it%S.width,vt=Math.floor(it/S.width),Gt=at,nt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,xt),e.pixelStorei(s.UNPACK_SKIP_ROWS,vt),e.texSubImage2D(s.TEXTURE_2D,0,xt,vt,Gt,nt,H,et,S.data)}R.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,J),e.pixelStorei(s.UNPACK_SKIP_PIXELS,K),e.pixelStorei(s.UNPACK_SKIP_ROWS,dt)}}function ot(R,S,H){let et=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(et=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(et=s.TEXTURE_3D);let j=he(R,S),ct=S.source;e.bindTexture(et,R.__webglTexture,s.TEXTURE0+H);let ut=i.get(ct);if(ct.version!==ut.__version||j===!0){if(e.activeTexture(s.TEXTURE0+H),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let nt=le.getPrimaries(le.workingColorSpace),Zt=S.colorSpace===yn?null:le.getPrimaries(S.colorSpace),It=S.colorSpace===yn||nt===Zt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,It)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let K=v(S.image,!1,n.maxTextureSize);K=Bt(S,K);let dt=r.convert(S.format,S.colorSpace),Tt=r.convert(S.type),P=b(S.internalFormat,dt,Tt,S.normalized,S.colorSpace,S.isVideoTexture);te(et,S);let Z,it=S.mipmaps,at=S.isVideoTexture!==!0,xt=ut.__version===void 0||j===!0,vt=ct.dataReady,Gt=w(S,K);if(S.isDepthTexture)P=_(S.format===nn,S.type),xt&&(at?e.texStorage2D(s.TEXTURE_2D,1,P,K.width,K.height):e.texImage2D(s.TEXTURE_2D,0,P,K.width,K.height,0,dt,Tt,null));else if(S.isDataTexture)if(it.length>0){at&&xt&&e.texStorage2D(s.TEXTURE_2D,Gt,P,it[0].width,it[0].height);for(let nt=0,Zt=it.length;nt<Zt;nt++)Z=it[nt],at?vt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,Z.width,Z.height,dt,Tt,Z.data):e.texImage2D(s.TEXTURE_2D,nt,P,Z.width,Z.height,0,dt,Tt,Z.data);S.generateMipmaps=!1}else at?(xt&&e.texStorage2D(s.TEXTURE_2D,Gt,P,K.width,K.height),vt&&ht(S,K,dt,Tt)):e.texImage2D(s.TEXTURE_2D,0,P,K.width,K.height,0,dt,Tt,K.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){at&&xt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,P,it[0].width,it[0].height,K.depth);for(let nt=0,Zt=it.length;nt<Zt;nt++)if(Z=it[nt],S.format!==mi)if(dt!==null)if(at){if(vt)if(S.layerUpdates.size>0){let It=Hh(Z.width,Z.height,S.format,S.type);for(let yt of S.layerUpdates){let Qt=Z.data.subarray(yt*It/Z.data.BYTES_PER_ELEMENT,(yt+1)*It/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,yt,Z.width,Z.height,1,dt,Qt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,Z.width,Z.height,K.depth,dt,Z.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,nt,P,Z.width,Z.height,K.depth,0,Z.data,0,0);else Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?vt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,Z.width,Z.height,K.depth,dt,Tt,Z.data):e.texImage3D(s.TEXTURE_2D_ARRAY,nt,P,Z.width,Z.height,K.depth,0,dt,Tt,Z.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{at&&xt&&e.texStorage2D(s.TEXTURE_2D,Gt,P,it[0].width,it[0].height);for(let nt=0,Zt=it.length;nt<Zt;nt++)Z=it[nt],S.format!==mi?dt!==null?at?vt&&e.compressedTexSubImage2D(s.TEXTURE_2D,nt,0,0,Z.width,Z.height,dt,Z.data):e.compressedTexImage2D(s.TEXTURE_2D,nt,P,Z.width,Z.height,0,Z.data):Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?vt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,Z.width,Z.height,dt,Tt,Z.data):e.texImage2D(s.TEXTURE_2D,nt,P,Z.width,Z.height,0,dt,Tt,Z.data)}else if(S.isDataArrayTexture)if(at){if(xt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,P,K.width,K.height,K.depth),vt)if(S.layerUpdates.size>0){let nt=Hh(K.width,K.height,S.format,S.type);for(let Zt of S.layerUpdates){let It=K.data.subarray(Zt*nt/K.data.BYTES_PER_ELEMENT,(Zt+1)*nt/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Zt,K.width,K.height,1,dt,Tt,It)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,dt,Tt,K.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,P,K.width,K.height,K.depth,0,dt,Tt,K.data);else if(S.isData3DTexture)at?(xt&&e.texStorage3D(s.TEXTURE_3D,Gt,P,K.width,K.height,K.depth),vt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,dt,Tt,K.data)):e.texImage3D(s.TEXTURE_3D,0,P,K.width,K.height,K.depth,0,dt,Tt,K.data);else if(S.isFramebufferTexture){if(xt)if(at)e.texStorage2D(s.TEXTURE_2D,Gt,P,K.width,K.height);else{let nt=K.width,Zt=K.height;for(let It=0;It<Gt;It++)e.texImage2D(s.TEXTURE_2D,It,P,nt,Zt,0,dt,Tt,null),nt>>=1,Zt>>=1}}else if(S.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let nt=s.canvas;if(nt.getAttribute("content")!=="drawable"&&nt.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==nt){nt.appendChild(K),u.add(S),nt.onpaint=Qt=>{let Fe=Qt.changedElements;for(let Li of u)Fe.includes(Li.image)&&(Li.needsUpdate=!0)},nt.requestPaint();return}let Zt;try{Zt=nt.getElementImageDefaultSize(K)}catch(Qt){if(Qt.name!=="InvalidStateError")throw Qt;nt.requestPaint();return}let It=Math.ceil(Zt.width),yt=Math.ceil(Zt.height);if(It===0||yt===0)return;(xt||R.__width!==It||R.__height!==yt)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,It,yt,0,s.RGBA,s.UNSIGNED_BYTE,null),R.__width=It,R.__height=yt),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,K,{width:It,height:yt}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(it.length>0){if(at&&xt){let nt=Xt(it[0]);e.texStorage2D(s.TEXTURE_2D,Gt,P,nt.width,nt.height)}for(let nt=0,Zt=it.length;nt<Zt;nt++)Z=it[nt],at?vt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,dt,Tt,Z):e.texImage2D(s.TEXTURE_2D,nt,P,dt,Tt,Z);S.generateMipmaps=!1}else if(at){if(xt){let nt=Xt(K);e.texStorage2D(s.TEXTURE_2D,Gt,P,nt.width,nt.height)}vt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,dt,Tt,K)}else e.texImage2D(s.TEXTURE_2D,0,P,dt,Tt,K);M(S)&&S.mipmapsAutoUpdate===!0&&y(et),ut.__version=ct.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function wt(R,S,H){if(S.image.length!==6)return;let et=he(R,S),j=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+H);let ct=i.get(j);if(j.version!==ct.__version||et===!0){e.activeTexture(s.TEXTURE0+H);let ut=le.getPrimaries(le.workingColorSpace),J=S.colorSpace===yn?null:le.getPrimaries(S.colorSpace),K=S.colorSpace===yn||ut===J?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let dt=S.isCompressedTexture||S.image[0].isCompressedTexture,Tt=S.image[0]&&S.image[0].isDataTexture,P=[];for(let yt=0;yt<6;yt++)!dt&&!Tt?P[yt]=v(S.image[yt],!0,n.maxCubemapSize):P[yt]=Tt?S.image[yt].image:S.image[yt],P[yt]=Bt(S,P[yt]);let Z=P[0],it=r.convert(S.format,S.colorSpace),at=r.convert(S.type),xt=b(S.internalFormat,it,at,S.normalized,S.colorSpace),vt=S.isVideoTexture!==!0,Gt=ct.__version===void 0||et===!0,nt=j.dataReady,Zt=w(S,Z);te(s.TEXTURE_CUBE_MAP,S);let It;if(S.isDepthTexture){if(xt=_(S.format===nn,S.type),Gt)if(vt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,xt,Z.width,Z.height);else for(let yt=0;yt<6;yt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,xt,Z.width,Z.height,0,it,at,null)}else if(dt){vt&&Gt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Zt,xt,Z.width,Z.height);for(let yt=0;yt<6;yt++){It=P[yt].mipmaps;for(let Qt=0;Qt<It.length;Qt++){let Fe=It[Qt];S.format!==mi?it!==null?vt?nt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt,0,0,Fe.width,Fe.height,it,Fe.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt,xt,Fe.width,Fe.height,0,Fe.data):Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt,0,0,Fe.width,Fe.height,it,at,Fe.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt,xt,Fe.width,Fe.height,0,it,at,Fe.data)}}}else{if(It=S.mipmaps,vt&&Gt){It.length>0&&Zt++;let yt=Xt(P[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Zt,xt,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(Tt){vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,P[yt].width,P[yt].height,it,at,P[yt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,xt,P[yt].width,P[yt].height,0,it,at,P[yt].data);for(let Qt=0;Qt<It.length;Qt++){let Li=It[Qt].image[yt].image;vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt+1,0,0,Li.width,Li.height,it,at,Li.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt+1,xt,Li.width,Li.height,0,it,at,Li.data)}}else{vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,it,at,P[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,xt,it,at,P[yt]);for(let Qt=0;Qt<It.length;Qt++){let Fe=It[Qt];vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt+1,0,0,it,at,Fe.image[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Qt+1,xt,it,at,Fe.image[yt])}}}M(S)&&S.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),ct.__version=j.version,S.onUpdate&&S.onUpdate(S)}R.__version=S.version}function gt(R,S,H,et,j,ct){let ut=r.convert(H.format,H.colorSpace),J=r.convert(H.type),K=b(H.internalFormat,ut,J,H.normalized,H.colorSpace),dt=i.get(S),Tt=i.get(H);if(Tt.__renderTarget=S,!dt.__hasExternalTextures){let P=Math.max(1,S.width>>ct),Z=Math.max(1,S.height>>ct);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?e.texImage3D(j,ct,K,P,Z,S.depth,0,ut,J,null):e.texImage2D(j,ct,K,P,Z,0,ut,J,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),lt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,et,j,Tt.__webglTexture,0,Me(S)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,et,j,Tt.__webglTexture,ct),e.bindFramebuffer(s.FRAMEBUFFER,null)}function $t(R,S,H){if(s.bindRenderbuffer(s.RENDERBUFFER,R),S.depthBuffer){let et=S.depthTexture,j=et&&et.isDepthTexture?et.type:null,ct=_(S.stencilBuffer,j),ut=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;lt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Me(S),ct,S.width,S.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,Me(S),ct,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,ct,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,R)}else{let et=S.textures;for(let j=0;j<et.length;j++){let ct=et[j],ut=r.convert(ct.format,ct.colorSpace),J=r.convert(ct.type),K=b(ct.internalFormat,ut,J,ct.normalized,ct.colorSpace);lt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Me(S),K,S.width,S.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,Me(S),K,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,K,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Lt(R,S,H){let et=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let j=i.get(S.depthTexture);j.__renderTarget=S;let ct=et?S.depthTexture.image[0]:S.depthTexture.image;(!j.__webglTexture||ct.width!==S.width||ct.height!==S.height)&&(ct.width=S.width,ct.height=S.height,S.depthTexture.needsUpdate=!0),et?_t(S.depthTexture,0):mt(S.depthTexture,0);let ut=j.__webglTexture,J=Me(S),K=et?s.TEXTURE_CUBE_MAP_POSITIVE_X+H:s.TEXTURE_2D,dt=S.depthTexture.format===nn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===Qi)lt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,dt,K,ut,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,dt,K,ut,0);else if(S.depthTexture.format===nn)lt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,dt,K,ut,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,dt,K,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ie(R){let S=i.get(R),H=R.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==R.depthTexture){let et=R.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),et){let j=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,et.removeEventListener("dispose",j)};et.addEventListener("dispose",j),S.__depthDisposeCallback=j}S.__boundDepthTexture=et}if(R.depthTexture&&!S.__autoAllocateDepthBuffer)if(H)for(let et=0;et<6;et++)Lt(S.__webglFramebuffer[et],R,et);else R.texture.mipmaps.length>0?Lt(S.__webglFramebuffer[0],R,0):Lt(S.__webglFramebuffer,R,0);else if(H){S.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[et]),S.__webglDepthbuffer[et]===void 0)S.__webglDepthbuffer[et]=s.createRenderbuffer(),$t(S.__webglDepthbuffer[et],R,!1);else{let j=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=S.__webglDepthbuffer[et];s.bindRenderbuffer(s.RENDERBUFFER,ct),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,ct)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),$t(S.__webglDepthbuffer,R,!1);else{let j=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,ct),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,ct)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function ae(R,S,H){let et=i.get(R);S!==void 0&&gt(et.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),H!==void 0&&ie(R)}function xe(R){let S=R.texture,H=i.get(R),et=i.get(S);R.addEventListener("dispose",B),C(R);let j=R.textures,ct=R.isWebGLCubeRenderTarget===!0,ut=j.length>1;if(ut||(et.__webglTexture===void 0&&(et.__webglTexture=s.createTexture()),et.__version=S.version,a.memory.textures++),ct){H.__webglFramebuffer=[];for(let J=0;J<6;J++)if(S.mipmaps.length>0){H.__webglFramebuffer[J]=[];for(let K=0;K<S.mipmaps.length;K++)H.__webglFramebuffer[J][K]=s.createFramebuffer()}else H.__webglFramebuffer[J]=s.createFramebuffer()}else{if(S.mipmaps.length>0){H.__webglFramebuffer=[];for(let J=0;J<S.mipmaps.length;J++)H.__webglFramebuffer[J]=s.createFramebuffer()}else H.__webglFramebuffer=s.createFramebuffer();if(ut)for(let J=0,K=j.length;J<K;J++){let dt=i.get(j[J]);dt.__webglTexture===void 0&&(dt.__webglTexture=s.createTexture(),a.memory.textures++)}if(R.samples>0&&lt(R)===!1){H.__webglMultisampledFramebuffer=s.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let J=0;J<j.length;J++){let K=j[J];H.__webglColorRenderbuffer[J]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,H.__webglColorRenderbuffer[J]);let dt=r.convert(K.format,K.colorSpace),Tt=r.convert(K.type),P=b(K.internalFormat,dt,Tt,K.normalized,K.colorSpace,R.isXRRenderTarget===!0),Z=Me(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,Z,P,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+J,s.RENDERBUFFER,H.__webglColorRenderbuffer[J])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(H.__webglDepthRenderbuffer=s.createRenderbuffer(),$t(H.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(ct){e.bindTexture(s.TEXTURE_CUBE_MAP,et.__webglTexture),te(s.TEXTURE_CUBE_MAP,S);for(let J=0;J<6;J++)if(S.mipmaps.length>0)for(let K=0;K<S.mipmaps.length;K++)gt(H.__webglFramebuffer[J][K],R,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,K);else gt(H.__webglFramebuffer[J],R,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);M(S)?y(s.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let J=0,K=j.length;J<K;J++){let dt=j[J],Tt=i.get(dt),P=s.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(P=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(P,Tt.__webglTexture),te(P,dt),gt(H.__webglFramebuffer,R,dt,s.COLOR_ATTACHMENT0+J,P,0),M(dt)&&y(P)}e.unbindTexture()}else{let J=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(J=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(J,et.__webglTexture),te(J,S),S.mipmaps.length>0)for(let K=0;K<S.mipmaps.length;K++)gt(H.__webglFramebuffer[K],R,S,s.COLOR_ATTACHMENT0,J,K);else gt(H.__webglFramebuffer,R,S,s.COLOR_ATTACHMENT0,J,0);M(S)?y(J):S.mipmaps.length>0&&s.texParameteri(J,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&ie(R)}function k(R){let S=R.textures;for(let H=0,et=S.length;H<et;H++){let j=S[H];if(M(j)&&j.mipmapsAutoUpdate===!0){let ct=T(R),ut=i.get(j).__webglTexture;e.bindTexture(ct,ut),y(ct),e.unbindTexture()}}}let Ue=[];function ne(R){if(R.samples>0){if(lt(R)===!1){let S=R.textures,H=R.width,et=R.height,j=s.COLOR_BUFFER_BIT,ct=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=i.get(R),J=S.length>1;if(J)for(let dt=0;dt<S.length;dt++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let dt=0;dt<S.length;dt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),J){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[dt]);let Tt=i.get(S[dt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Tt,0)}s.blitFramebuffer(0,0,H,et,0,0,H,et,j,s.NEAREST),l===!0&&(Ue.length=0,Ue.push(s.COLOR_ATTACHMENT0+dt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Ue.push(ct),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ue))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),J)for(let dt=0;dt<S.length;dt++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,ut.__webglColorRenderbuffer[dt]);let Tt=i.get(S[dt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.TEXTURE_2D,Tt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let S=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Me(R){return Math.min(n.maxSamples,R.samples)}function lt(R){let S=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Pe(R){let S=a.render.frame;h.get(R)!==S&&(h.set(R,S),R.update())}function Bt(R,S){let H=R.colorSpace,et=R.format,j=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||H!==Tr&&H!==yn&&(le.getTransfer(H)===ve?(et!==mi||j!==fi)&&Dt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):zt("WebGLTextures: Unsupported texture color space:",H)),S}function Xt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Nt,this.resetTextureUnits=Y,this.getTextureUnits=st,this.setTextureUnits=Mt,this.setTexture2D=mt,this.setTexture2DArray=Et,this.setTexture3D=Ut,this.setTextureCube=_t,this.rebindTextures=ae,this.setupRenderTarget=xe,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=ne,this.setupDepthRenderbuffer=ie,this.setupFrameBufferTexture=gt,this.useMultisampledRTT=lt,this.dispose=W}function iv(s,t){function e(i,n=yn){let r,a=le.getTransfer(n);if(i===fi)return s.UNSIGNED_BYTE;if(i===Ko)return s.UNSIGNED_SHORT_4_4_4_4;if(i===jo)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Ah)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Rh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===Eh)return s.BYTE;if(i===Th)return s.SHORT;if(i===js)return s.UNSIGNED_SHORT;if(i===Jo)return s.INT;if(i===Hi)return s.UNSIGNED_INT;if(i===pi)return s.FLOAT;if(i===Vi)return s.HALF_FLOAT;if(i===Ch)return s.ALPHA;if(i===Ih)return s.RGB;if(i===mi)return s.RGBA;if(i===Qi)return s.DEPTH_COMPONENT;if(i===nn)return s.DEPTH_STENCIL;if(i===tr)return s.RED;if(i===tl)return s.RED_INTEGER;if(i===Bn)return s.RG;if(i===el)return s.RG_INTEGER;if(i===il)return s.RGBA_INTEGER;if(i===ca||i===ha||i===da||i===ua)if(a===ve)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ca)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ca)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ha)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===da)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ua)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===nl||i===sl||i===rl||i===al)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===nl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===sl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===rl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===al)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ol||i===ll||i===cl||i===hl||i===dl||i===fa||i===ul)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ol||i===ll)return a===ve?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===cl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===hl)return r.COMPRESSED_R11_EAC;if(i===dl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===fa)return r.COMPRESSED_RG11_EAC;if(i===ul)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===fl||i===pl||i===ml||i===gl||i===xl||i===_l||i===vl||i===yl||i===Ml||i===Sl||i===bl||i===wl||i===El||i===Tl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===fl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===pl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ml)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===gl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===xl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===_l)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===vl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===yl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ml)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Sl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===bl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===wl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===El)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Tl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Al||i===Rl||i===Cl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Al)return a===ve?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Rl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Cl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Il||i===Ll||i===pa||i===Pl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Il)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Ll)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===pa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Pl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===hs?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var nv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,id=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new zr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Be({vertexShader:nv,fragmentShader:sv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new ui(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},nd=class extends Ji{constructor(t,e){super();let i=this,n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,x=typeof XRWebGLBinding<"u",m=new id,p={},v=e.getContextAttributes(),M=null,y=null,T=[],b=[],_=new rt,w=null,C=null,A=new ii;A.viewport=new de;let D=new ii;D.viewport=new de;let B=[A,D],N=new Yo,z=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let mt=T[Q];return mt===void 0&&(mt=new Ws,T[Q]=mt),mt.getTargetRaySpace()},this.getControllerGrip=function(Q){let mt=T[Q];return mt===void 0&&(mt=new Ws,T[Q]=mt),mt.getGripSpace()},this.getHand=function(Q){let mt=T[Q];return mt===void 0&&(mt=new Ws,T[Q]=mt),mt.getHandSpace()};function O(Q){let mt=b.indexOf(Q.inputSource);if(mt===-1)return;let Et=T[mt];Et!==void 0&&(Et.update(Q.inputSource,Q.frame,c||a),Et.dispatchEvent({type:Q.type,data:Q.inputSource}))}function U(){n.removeEventListener("select",O),n.removeEventListener("selectstart",O),n.removeEventListener("selectend",O),n.removeEventListener("squeeze",O),n.removeEventListener("squeezestart",O),n.removeEventListener("squeezeend",O),n.removeEventListener("end",U),n.removeEventListener("inputsourceschange",X);for(let Q=0;Q<T.length;Q++){let mt=b[Q];mt!==null&&(b[Q]=null,T[Q].disconnect(mt))}z=null,W=null,m.reset();for(let Q in p)delete p[Q];if(t.setRenderTarget(M),f=null,d=null,u=null,n=null,y=null,Nt.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(_.width,_.height,!1),C!==null){let Q=C.camera;Q.fov=C.fov,Q.zoom=C.zoom,Q.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,i.isPresenting===!0&&Dt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,i.isPresenting===!0&&Dt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return g},this.getSession=function(){return n},this.setSession=async function(Q){if(n=Q,n!==null){if(M=t.getRenderTarget(),n.addEventListener("select",O),n.addEventListener("selectstart",O),n.addEventListener("selectend",O),n.addEventListener("squeeze",O),n.addEventListener("squeezestart",O),n.addEventListener("squeezeend",O),n.addEventListener("end",U),n.addEventListener("inputsourceschange",X),v.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Et=null,Ut=null,_t=null;v.depth&&(_t=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Et=v.stencil?nn:Qi,Ut=v.stencil?hs:Hi);let Ft={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ft),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new _i(d.textureWidth,d.textureHeight,{format:mi,type:fi,depthTexture:new gn(d.textureWidth,d.textureHeight,Ut,void 0,void 0,void 0,void 0,void 0,void 0,Et),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Et={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(n,e,Et),n.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new _i(f.framebufferWidth,f.framebufferHeight,{format:mi,type:fi,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Nt.setContext(n),Nt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function X(Q){for(let mt=0;mt<Q.removed.length;mt++){let Et=Q.removed[mt],Ut=b.indexOf(Et);Ut>=0&&(b[Ut]=null,T[Ut].disconnect(Et))}for(let mt=0;mt<Q.added.length;mt++){let Et=Q.added[mt],Ut=b.indexOf(Et);if(Ut===-1){for(let Ft=0;Ft<T.length;Ft++)if(Ft>=b.length){b.push(Et),Ut=Ft;break}else if(b[Ft]===null){b[Ft]=Et,Ut=Ft;break}if(Ut===-1)break}let _t=T[Ut];_t&&_t.connect(Et)}}function q(Q,mt){mt===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(mt.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(n===null)return;let mt=Q.near,Et=Q.far;m.texture!==null&&(m.depthNear>0&&(mt=m.depthNear),m.depthFar>0&&(Et=m.depthFar)),N.near=D.near=A.near=mt,N.far=D.far=A.far=Et,(z!==N.near||W!==N.far)&&(n.updateRenderState({depthNear:N.near,depthFar:N.far}),z=N.near,W=N.far),N.layers.mask=Q.layers.mask|6,A.layers.mask=N.layers.mask&-5,D.layers.mask=N.layers.mask&-3;let Ut=Q.parent,_t=N.cameras;q(N,Ut);for(let Ft=0;Ft<_t.length;Ft++)q(_t[Ft],Ut);N.projectionMatrix.copy(A.projectionMatrix),N.projectionMatrixInverse.copy(A.projectionMatrixInverse),C===null&&Q.isPerspectiveCamera&&(C={camera:Q,fov:Q.fov,zoom:Q.zoom}),Y(Q,N,Ut)};function Y(Q,mt,Et){Et===null?Q.matrix.copy(mt.matrixWorld):(Q.matrix.copy(Et.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(mt.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(mt.projectionMatrix),Q.projectionMatrixInverse.copy(mt.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=vo*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Q){l=Q,d!==null&&(d.fixedFoveation=Q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(Q){return p[Q]};let st=null;function Mt(Q,mt){if(h=mt.getViewerPose(c||a),g=mt,h!==null){let Et=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let Ut=!1;Et.length!==N.cameras.length&&(N.cameras.length=0,Ut=!0);for(let Ot=0;Ot<Et.length;Ot++){let te=Et[Ot],he=null;if(f!==null)he=f.getViewport(te);else{let ht=u.getViewSubImage(d,te);he=ht.viewport,Ot===0&&(t.setRenderTargetTextures(y,ht.colorTexture,ht.depthStencilTexture),t.setRenderTarget(y))}let tt=B[Ot];tt===void 0&&(tt=new ii,tt.layers.enable(Ot),tt.viewport=new de,B[Ot]=tt),tt.matrix.fromArray(te.transform.matrix),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.projectionMatrix.fromArray(te.projectionMatrix),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert(),tt.viewport.set(he.x,he.y,he.width,he.height),Ot===0&&(N.matrix.copy(tt.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ut===!0&&N.cameras.push(tt)}let _t=n.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let Ot=u.getDepthInformation(Et[0]);Ot&&Ot.isValid&&Ot.texture&&m.init(Ot,n.renderState)}if(_t&&_t.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let Ot=0;Ot<Et.length;Ot++){let te=Et[Ot].camera;if(te){let he=p[te];he||(he=new zr,p[te]=he);let tt=u.getCameraImage(te);he.sourceTexture=tt}}}}for(let Et=0;Et<T.length;Et++){let Ut=b[Et],_t=T[Et];Ut!==null&&_t!==void 0&&_t.update(Ut,mt,c||a)}st&&st(Q,mt),mt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:mt}),g=null}let Nt=new jf;Nt.setAnimationLoop(Mt),this.setAnimationLoop=function(Q){st=Q},this.dispose=function(){}}},rv=new Ht,cp=new qt;cp.set(-1,0,0,0,1,0,0,0,1);function av(s,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Oh(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function n(m,p,v,M,y){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(m,p):p.isMeshLambertMaterial?(r(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,v,M):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===qe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===qe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let v=t.get(p),M=v.envMap,y=v.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(rv.makeRotationFromEuler(y)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(cp),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,M){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=M*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,v){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===qe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let v=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function ov(s,t,e,i){let n={},r={};function a(v,M){let y=M.program;i.uniformBlockBinding(v,y,n[v.id])}function o(v,M){let y=n[v.id];y===void 0&&(g(v),y=l(v),n[v.id]=y,v.addEventListener("dispose",m));let T=M.program;i.updateUBOMapping(v,T);let b=t.render.frame;r[v.id]!==b&&(c(v),r[v.id]=b)}function l(v){let M=s.createBuffer(),y=v.__size,T=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,y,T),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(v){let M=n[v.id],y=v.uniforms,T=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let b=0,_=y.length;b<_;b++){let w=y[b];if(Array.isArray(w))for(let C=0,A=w.length;C<A;C++)h(w[C],b,C,T);else h(w,b,0,T)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(v,M,y,T){if(d(v,M,y,T)===!0){let b=v.__offset,_=v.value;if(Array.isArray(_)){let w=0;for(let C=0;C<_.length;C++){let A=_[C],D=x(A,!0);u(A,v.__data,w),w+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,v.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,b,v.__data)}}function u(v,M,y){typeof v=="number"||typeof v=="boolean"?M[y]=v:v.isMatrix3?(M[y]=v.elements[0],M[y+1]=v.elements[1],M[y+2]=v.elements[2],M[y+3]=0,M[y+4]=v.elements[3],M[y+5]=v.elements[4],M[y+6]=v.elements[5],M[y+7]=0,M[y+8]=v.elements[6],M[y+9]=v.elements[7],M[y+10]=v.elements[8],M[y+11]=0):ArrayBuffer.isView(v)?M.set(v.subarray(0,M.length-y),y):v.toArray(M,y)}function d(v,M,y,T){let b=v.value,_=M+"_"+y;if(Array.isArray(b)){T[_]===void 0&&(T[_]=[]);let w=T[_],C=!1;for(let A=0;A<b.length;A++)f(b[A],w,A)===!0&&(C=!0);return C}return f(b,T,_)}function f(v,M,y){if(M[y]===void 0)return typeof v=="number"||typeof v=="boolean"?M[y]=v:ArrayBuffer.isView(v)?M[y]=v.slice():M[y]=v.clone(),!0;{let T=M[y];if(typeof v=="number"||typeof v=="boolean"){if(T!==v)return M[y]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(T.equals(v)===!1)return T.copy(v),!0}}return!1}function g(v){let M=v.uniforms,y=0,T=16;for(let _=0,w=M.length;_<w;_++){let C=Array.isArray(M[_])?M[_]:[M[_]];for(let A=0,D=C.length;A<D;A++){let B=C[A],N=Array.isArray(B.value)?B.value:[B.value],z=Array.isArray(M[_])||Array.isArray(B.value),W=y;for(let U=0,X=N.length;U<X;U++){let q=N[U],Y=x(q,z),st=y%T,Mt=st%Y.boundary,Nt=st+Mt;y+=Mt,Nt!==0&&T-Nt<Y.storage&&(y+=T-Nt),U===0&&(W=y),y+=Y.storage}let O=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new O((y-W)/Float32Array.BYTES_PER_ELEMENT),B.__offset=W}}let b=y%T;return b>0&&(y+=T-b),v.__size=y,v.__cache={},this}function x(v,M){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=16,y.storage=48):v.isMatrix4?(y.boundary=16,y.storage=64):v.isTexture?Dt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(y.boundary=16,y.storage=v.byteLength):Dt("WebGLRenderer: Unsupported uniform value type.",v),M===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(v){let M=v.target;M.removeEventListener("dispose",m),s.deleteBuffer(n[M.id]),delete n[M.id],delete r[M.id]}function p(){for(let v in n)s.deleteBuffer(n[v]);n={},r={}}return{bind:a,update:o,dispose:p}}var lv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),sn=null;function cv(){return sn===null&&(sn=new ji(lv,16,16,Bn,Vi),sn.name="DFG_LUT",sn.minFilter=Oe,sn.magFilter=Oe,sn.wrapS=Yi,sn.wrapT=Yi,sn.generateMipmaps=!1,sn.needsUpdate=!0),sn}var zl=class{constructor(t={}){let{canvas:e=yf(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=fi}=t;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let x=f,m=new Set([il,el,tl]),p=new Set([fi,Hi,js,hs,Ko,jo]),v=new Uint32Array(4),M=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},T=null,b=null,_=[],w=[],C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=en,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,D=!1,B=null,N=null,z=null,W=null;this._outputColorSpace=Ve;let O=0,U=0,X=null,q=-1,Y=null,st=new de,Mt=new de,Nt=null,Q=new kt(0),mt=0,Et=e.width,Ut=e.height,_t=1,Ft=null,Ee=null,Ot=new de(0,0,Et,Ut),te=new de(0,0,Et,Ut),he=!1,tt=new Pn,ht=new bo,ot=!1,wt=!1,gt=new Ht,$t=new L,Lt=new de,ie={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ae=!1;function xe(){return X===null?_t:1}let k=i;function Ue(E,F){return e.getContext(E,F)}let ne,Me,lt,Pe,Bt,Xt,R,S,H,et,j,ct,ut,J,K,dt,Tt,P,Z,it,at,xt,vt;try{let E={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Zt,!1),e.addEventListener("webglcontextrestored",It,!1),e.addEventListener("webglcontextcreationerror",yt,!1),k===null){let F="webgl2";if(k=Ue(F,E),k===null)throw Ue(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Gt()}catch(E){throw e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",It,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),zt("WebGLRenderer: "+E.message),E}function Gt(){ne=new yx(k),ne.init(),at=new iv(k,ne),Me=new cx(k,ne,t,at),lt=new tv(k,ne),Me.reversedDepthBuffer&&d&&lt.buffers.depth.setReversed(!0),N=k.createFramebuffer(),z=k.createFramebuffer(),W=k.createFramebuffer(),Pe=new bx(k),Bt=new z_,Xt=new ev(k,ne,lt,Bt,Me,at,Pe),R=new vx(A),S=new Sm(k),xt=new ox(k,S),H=new Mx(k,S,Pe,xt),et=new Ex(k,H,S,xt,Pe),P=new wx(k,Me,Xt),K=new hx(Bt),j=new B_(A,R,ne,Me,xt,K),ct=new av(A,Bt),ut=new V_,J=new Y_(ne),Tt=new ax(A,R,lt,et,g,l),dt=new j_(A,et,Me),vt=new ov(k,Pe,Me,lt),Z=new lx(k,ne,Pe),it=new Sx(k,ne,Pe),Pe.programs=j.programs,A.capabilities=Me,A.extensions=ne,A.properties=Bt,A.renderLists=ut,A.shadowMap=dt,A.state=lt,A.info=Pe}x!==fi&&(C=new Ax(x,e.width,e.height,o,n,r));let nt=new nd(A,k);this.xr=nt,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let E=ne.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=ne.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(E){E===void 0||E===_t||(_t=E,this.setSize(Et,Ut,!1))},this.getSize=function(E){return E.set(Et,Ut)},this.setSize=function(E,F,$=!0){if(nt.isPresenting){Dt("WebGLRenderer: Can't change size while VR device is presenting.");return}Et=E,Ut=F,e.width=Math.floor(E*_t),e.height=Math.floor(F*_t),$===!0&&(e.style.width=E+"px",e.style.height=F+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(Et*_t,Ut*_t).floor()},this.setDrawingBufferSize=function(E,F,$){Et=E,Ut=F,_t=$,e.width=Math.floor(E*$),e.height=Math.floor(F*$),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,F)},this.setEffects=function(E){if(x===fi){zt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let F=0;F<E.length;F++)if(E[F].isOutputPass===!0){Dt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(st)},this.getViewport=function(E){return E.copy(Ot)},this.setViewport=function(E,F,$,V){E.isVector4?Ot.set(E.x,E.y,E.z,E.w):Ot.set(E,F,$,V),lt.viewport(st.copy(Ot).multiplyScalar(xe()).round())},this.getScissor=function(E){return E.copy(te)},this.setScissor=function(E,F,$,V){E.isVector4?te.set(E.x,E.y,E.z,E.w):te.set(E,F,$,V),lt.scissor(Mt.copy(te).multiplyScalar(xe()).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(E){lt.setScissorTest(he=E)},this.setOpaqueSort=function(E){Ft=E},this.setTransparentSort=function(E){Ee=E},this.getClearColor=function(E){return E.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor(...arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha(...arguments)},this.clear=function(E=!0,F=!0,$=!0){let V=0;if(E){let G=!1;if(X!==null){let ft=X.texture.format;G=m.has(ft)}if(G){let ft=X.texture.type,At=p.has(ft),pt=Tt.getClearColor(),bt=Tt.getClearAlpha(),Pt=pt.r,Wt=pt.g,oe=pt.b;At?(v[0]=Pt,v[1]=Wt,v[2]=oe,v[3]=bt,k.clearBufferuiv(k.COLOR,0,v)):(M[0]=Pt,M[1]=Wt,M[2]=oe,M[3]=bt,k.clearBufferiv(k.COLOR,0,M))}else V|=k.COLOR_BUFFER_BIT}F&&(V|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(V|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&k.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),B=E},this.dispose=function(){e.removeEventListener("webglcontextlost",Zt,!1),e.removeEventListener("webglcontextrestored",It,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),C!==null&&C.dispose(),Tt.dispose(),ut.dispose(),J.dispose(),Xt.dispose(),Bt.dispose(),R.dispose(),et.dispose(),H.dispose(),xt.dispose(),vt.dispose(),j.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Od),nt.removeEventListener("sessionend",Bd),qn.stop()};function Zt(E){E.preventDefault(),Uh("WebGLRenderer: Context Lost."),D=!0}function It(){Uh("WebGLRenderer: Context Restored."),D=!1;let E=Pe.autoReset,F=dt.enabled,$=dt.autoUpdate,V=dt.needsUpdate,G=dt.type;Gt(),Pe.autoReset=E,dt.enabled=F,dt.autoUpdate=$,dt.needsUpdate=V,dt.type=G}function yt(E){zt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Qt(E){let F=E.target;F.removeEventListener("dispose",Qt),Fe(F)}function Fe(E){Li(E),Bt.remove(E)}function Li(E){let F=Bt.get(E).programs;F!==void 0&&(F.forEach(function($){j.releaseProgram($)}),(E.isShaderMaterial||E.isNodeMaterial)&&j.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,$,V,G,ft){F===null&&(F=ie);let At=G.isMesh&&G.matrixWorld.determinantAffine()<0,pt=s0(E,F,$,V,G);lt.setMaterial(V,At);let bt=$.index,Pt=1;if(V.wireframe===!0){if(bt=H.getWireframeAttribute($),bt===void 0)return;Pt=2}let Wt=$.drawRange,oe=$.attributes.position,Ct=Wt.start*Pt,se=(Wt.start+Wt.count)*Pt;ft!==null&&(Ct=Math.max(Ct,ft.start*Pt),se=Math.min(se,(ft.start+ft.count)*Pt)),bt!==null?(Ct=Math.max(Ct,0),se=Math.min(se,bt.count)):oe!=null&&(Ct=Math.max(Ct,0),se=Math.min(se,oe.count));let De=se-Ct;if(De<0||De===1/0)return;xt.setup(G,V,pt,$,bt);let be,Se=Z;if(bt!==null&&(be=S.get(bt),Se=it,Se.setIndex(be)),G.isMesh)V.wireframe===!0?(lt.setLineWidth(V.wireframeLinewidth*xe()),Se.setMode(k.LINES)):Se.setMode(k.TRIANGLES);else if(G.isLine){let Ke=V.linewidth;Ke===void 0&&(Ke=1),lt.setLineWidth(Ke*xe()),G.isLineSegments?Se.setMode(k.LINES):G.isLineLoop?Se.setMode(k.LINE_LOOP):Se.setMode(k.LINE_STRIP)}else G.isPoints?Se.setMode(k.POINTS):G.isSprite&&Se.setMode(k.TRIANGLES);if(G.isBatchedMesh)if(ne.get("WEBGL_multi_draw"))Se.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let Ke=G._multiDrawStarts,Rt=G._multiDrawCounts,oi=G._multiDrawCount,_e=bt?S.get(bt).bytesPerElement:1,Xn=Bt.get(V).currentProgram.getUniforms();for(let je=0;je<oi;je++)Xn.setValue(k,"_gl_DrawID",je),Se.render(Ke[je]/_e,Rt[je])}else if(G.isInstancedMesh)Se.renderInstances(Ct,De,G.count);else if($.isInstancedBufferGeometry){let Ke=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Rt=Math.min($.instanceCount,Ke);Se.renderInstances(Ct,De,Rt)}else Se.render(Ct,De)};function kd(E,F,$,V){B!==null&&E.isNodeMaterial&&B.setObject(V,E),ot===!0&&K.setState(E,$,!1),E.transparent===!0&&E.side===ci&&E.forceSinglePass===!1?(E.side=qe,E.needsUpdate=!0,ur(E,F,V),E.side=Ti,E.needsUpdate=!0,ur(E,F,V),E.side=ci):ur(E,F,V)}this.compile=function(E,F,$=null){$===null&&($=E),B!==null&&B.renderStart(E,F,$),b=J.get($),b.init(F),w.push(b),$.traverseVisible(function(G){G.isLight&&G.layers.test(F.layers)&&(b.pushLight(G),G.castShadow&&b.pushShadow(G))}),E!==$&&E.traverseVisible(function(G){G.isLight&&G.layers.test(F.layers)&&(b.pushLight(G),G.castShadow&&b.pushShadow(G))}),b.setupLights(),B!==null&&B.updateLights(b.state.lightsArray),wt=this.localClippingEnabled,ot=K.init(this.clippingPlanes,wt),ot===!0&&K.setGlobalState(this.clippingPlanes,F),B!==null&&dt.render(b.state.shadowsArray,$,F);let V=new Set;return E.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let ft=G.material;if(ft)if(Array.isArray(ft))for(let At=0;At<ft.length;At++){let pt=ft[At];kd(pt,$,F,G),V.add(pt)}else kd(ft,$,F,G),V.add(ft)}),b=w.pop(),B!==null&&B.renderEnd(),V},this.compileAsync=function(E,F,$=null){let V=this.compile(E,F,$);return new Promise(G=>{function ft(){if(V.forEach(function(At){let bt=Bt.get(At).currentProgram;(bt===void 0||bt.isReady())&&V.delete(At)}),V.size===0){G(E);return}setTimeout(ft,10)}ne.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let vc=null;function i0(E){vc&&vc(E)}function Od(){qn.stop()}function Bd(){qn.start()}let qn=new jf;qn.setAnimationLoop(i0),typeof self<"u"&&qn.setContext(self),this.setAnimationLoop=function(E){vc=E,nt.setAnimationLoop(E),E===null?qn.stop():qn.start()},nt.addEventListener("sessionstart",Od),nt.addEventListener("sessionend",Bd),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){zt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;B!==null&&B.renderStart(E,F);let $=nt.enabled===!0&&nt.isPresenting===!0,V=C!==null&&(X===null||$)&&C.begin(A,X);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(F),F=nt.getCamera()),E.isScene===!0&&E.onBeforeRender(A,E,F,X),b=J.get(E,w.length),b.init(F),b.state.textureUnits=Xt.getTextureUnits(),w.push(b),gt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?ht.setFromArrayCamera(F):tt.setFromProjectionMatrix(gt,Ei,F.reversedDepth),wt=this.localClippingEnabled,ot=K.init(this.clippingPlanes,wt),T=ut.get(E,_.length),T.init(),_.push(T),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let At=A.xr.getDepthSensingMesh();At!==null&&yc(At,F,-1/0,A.sortObjects)}yc(E,F,0,A.sortObjects),T.finish(),B!==null&&B.updateLights(b.state.lightsArray),A.sortObjects===!0&&T.sort(Ft,Ee),ae=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,ae&&Tt.addToRenderList(T,E),this.info.autoReset===!0&&this.info.reset(),ot===!0&&K.beginShadows();let G=b.state.shadowsArray;if(dt.render(G,E,F),ot===!0&&K.endShadows(),(V&&C.hasRenderPass())===!1){let At=T.opaque,pt=T.transmissive;if(b.setupLights(),F.isArrayCamera){let bt=F.cameras;if(pt.length>0)for(let Pt=0,Wt=bt.length;Pt<Wt;Pt++){let oe=bt[Pt];Hd(At,pt,E,oe)}ae&&Tt.render(E);for(let Pt=0,Wt=bt.length;Pt<Wt;Pt++){let oe=bt[Pt];zd(T,E,oe,oe.viewport)}}else pt.length>0&&Hd(At,pt,E,F),ae&&Tt.render(E),zd(T,E,F)}X!==null&&U===0&&(Xt.updateMultisampleRenderTarget(X),Xt.updateRenderTargetMipmap(X)),V&&C.end(A),E.isScene===!0&&E.onAfterRender(A,E,F),xt.resetDefaultState(),q=-1,Y=null,w.pop(),w.length>0?(b=w[w.length-1],Xt.setTextureUnits(b.state.textureUnits),ot===!0&&K.setGlobalState(A.clippingPlanes,b.state.camera)):b=null,_.pop(),_.length>0?T=_[_.length-1]:T=null,B!==null&&B.renderEnd()};function yc(E,F,$,V){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)$=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)b.pushLight(E),E.castShadow&&b.pushShadow(E);else if(E.isSprite){let At=F.isArrayCamera?ht:tt;if(!E.frustumCulled||E.intersectsFrustum(At)){V&&Lt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(gt);let pt=et.update(E),bt=E.material;bt.visible&&T.push(E,pt,bt,$,Lt.z,null,F)}}else if(E.isMesh||E.isLine||E.isPoints){let At=F.isArrayCamera?ht:tt;if(!E.frustumCulled||E.intersectsFrustum(At)){let pt=et.update(E),bt=E.material;if(V&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Lt.copy(E.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Lt.copy(pt.boundingSphere.center)),Lt.applyMatrix4(E.matrixWorld).applyMatrix4(gt)),Array.isArray(bt)){let Pt=pt.groups;for(let Wt=0,oe=Pt.length;Wt<oe;Wt++){let Ct=Pt[Wt],se=bt[Ct.materialIndex];se&&se.visible&&T.push(E,pt,se,$,Lt.z,Ct,F)}}else bt.visible&&T.push(E,pt,bt,$,Lt.z,null,F)}}}let ft=E.children;for(let At=0,pt=ft.length;At<pt;At++)yc(ft[At],F,$,V)}function zd(E,F,$,V){let{opaque:G,transmissive:ft,transparent:At}=E;b.setupLightsView($),ot===!0&&K.setGlobalState(A.clippingPlanes,$),V&&lt.viewport(st.copy(V)),G.length>0&&Ra(G,F,$),ft.length>0&&Ra(ft,F,$),At.length>0&&Ra(At,F,$),lt.buffers.depth.setTest(!0),lt.buffers.depth.setMask(!0),lt.buffers.color.setMask(!0),lt.setPolygonOffset(!1)}function Hd(E,F,$,V){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[V.id]===void 0){let Ct=ne.has("EXT_color_buffer_half_float")||ne.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[V.id]=new _i(1,1,{generateMipmaps:!0,type:Ct?Vi:fi,minFilter:cs,samples:Math.max(4,Me.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:le.workingColorSpace})}let ft=b.state.transmissionRenderTarget[V.id],At=V.viewport||st;ft.setSize(At.z*A.transmissionResolutionScale,At.w*A.transmissionResolutionScale);let pt=A.getRenderTarget(),bt=A.getActiveCubeFace(),Pt=A.getActiveMipmapLevel();A.setRenderTarget(ft),A.getClearColor(Q),mt=A.getClearAlpha(),mt<1&&A.setClearColor(16777215,.5),A.clear(),ae&&Tt.render($);let Wt=A.toneMapping;A.toneMapping=en;let oe=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),b.setupLightsView(V),ot===!0&&K.setGlobalState(A.clippingPlanes,V),Ra(E,$,V),Xt.updateMultisampleRenderTarget(ft),Xt.updateRenderTargetMipmap(ft),ne.has("WEBGL_multisampled_render_to_texture")===!1){let Ct=!1;for(let se=0,De=F.length;se<De;se++){let be=F[se],{object:Se,geometry:Ke,material:Rt,group:oi}=be;if(Rt.side===ci&&Se.layers.test(V.layers)){let _e=Rt.side;Rt.side=qe,Rt.needsUpdate=!0,Vd(Se,$,V,Ke,Rt,oi),Rt.side=_e,Rt.needsUpdate=!0,Ct=!0}}Ct===!0&&(Xt.updateMultisampleRenderTarget(ft),Xt.updateRenderTargetMipmap(ft))}A.setRenderTarget(pt,bt,Pt),A.setClearColor(Q,mt),oe!==void 0&&(V.viewport=oe),A.toneMapping=Wt}function Ra(E,F,$){let V=F.isScene===!0?F.overrideMaterial:null;for(let G=0,ft=E.length;G<ft;G++){let At=E[G],{object:pt,geometry:bt,group:Pt}=At,Wt=At.material;Wt.allowOverride===!0&&V!==null&&(Wt=V),pt.layers.test($.layers)&&Vd(pt,F,$,bt,Wt,Pt)}}function Vd(E,F,$,V,G,ft){B!==null&&G.isNodeMaterial&&B.setObject(E,G),E.onBeforeRender(A,F,$,V,G,ft),E.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),G.onBeforeRender(A,F,$,V,E,ft),G.transparent===!0&&G.side===ci&&G.forceSinglePass===!1?(G.side=qe,G.needsUpdate=!0,A.renderBufferDirect($,F,V,G,E,ft),G.side=Ti,G.needsUpdate=!0,A.renderBufferDirect($,F,V,G,E,ft),G.side=ci):A.renderBufferDirect($,F,V,G,E,ft),E.onAfterRender(A,F,$,V,G,ft)}function Gd(E){let F=0;for(let $ of E)$.texture!==null&&F++;return F}function ur(E,F,$){F.isScene!==!0&&(F=ie);let V=Bt.get(E),G=b.state.lights,ft=b.state.shadowsArray,At=G.state.version,pt=j.getParameters(E,G.state,ft,F,$,b.state.lightProbeGridArray),bt=j.getProgramCacheKey(pt),Pt=V.programs;V.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?F.environment:null,V.fog=F.fog;let Wt=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;V.envMap=R.get(E.envMap||V.environment,Wt),V.envMapRotation=V.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,Pt===void 0&&(E.addEventListener("dispose",Qt),Pt=new Map,V.programs=Pt,V.programVariants=new Map);let oe=Pt.get(bt);if(oe!==void 0){if(V.currentProgram===oe&&V.lightsStateVersion===At)return qd(E,pt),oe}else pt.uniforms=j.getUniforms(E),B!==null&&E.isNodeMaterial&&B.build(E,$,pt),E.onBeforeCompile(pt,A),oe=j.acquireProgram(pt,bt),Pt.set(bt,oe),V.uniforms=pt.uniforms;let Ct=V.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ct.clippingPlanes=K.uniform),qd(E,pt),V.needsLights=a0(E),V.lightsStateVersion=At,V.needsLights&&(Ct.ambientLightColor.value=G.state.ambient,Ct.sunLights.value=G.state.sun,Ct.sunLightShadows.value=G.state.sunShadow,Ct.directionalLights.value=G.state.directional,Ct.directionalLightShadows.value=G.state.directionalShadow,Ct.spotLights.value=G.state.spot,Ct.spotLightShadows.value=G.state.spotShadow,Ct.rectAreaLights.value=G.state.rectArea,Ct.ltc_1.value=G.state.rectAreaLTC1,Ct.ltc_2.value=G.state.rectAreaLTC2,Ct.pointLights.value=G.state.point,Ct.pointLightShadows.value=G.state.pointShadow,Ct.hemisphereLights.value=G.state.hemi,Ct.sunShadowMatrix.value=G.state.sunShadowMatrix,Ct.sunShadowCascade.value=G.state.sunShadowCascade,Ct.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ct.spotLightMatrix.value=G.state.spotLightMatrix,Ct.spotLightMap.value=G.state.spotLightMap,Ct.pointShadowMatrix.value=G.state.pointShadowMatrix),V.numLightProbeGrids=Gd(b.state.lightProbeGridArray),V.currentProgram=oe,V.uniformsList=null,oe}function n0(E,F,$,V,G){let ft=Bt.get(E),At=ft.currentProgram.id+","+V+","+G,pt=ft.programVariants.get(At);return pt===void 0?(pt=ur(E,F,$),ft.programVariants.set(At,pt)):(ft.currentProgram=pt,ft.uniformsList=null,ft.outputColorSpace=V,ft.toneMapping=G),pt}function Wd(E){if(E.uniformsList===null){let F=E.currentProgram.getUniforms();E.uniformsList=er.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function qd(E,F){let $=Bt.get(E);$.outputColorSpace=F.outputColorSpace,$.batching=F.batching,$.batchingColor=F.batchingColor,$.instancing=F.instancing,$.instancingColor=F.instancingColor,$.instancingMorph=F.instancingMorph,$.skinning=F.skinning,$.morphTargets=F.morphTargets,$.morphNormals=F.morphNormals,$.morphColors=F.morphColors,$.morphTargetsCount=F.morphTargetsCount,$.numClippingPlanes=F.numClippingPlanes,$.numIntersection=F.numClipIntersection,$.vertexAlphas=F.vertexAlphas,$.vertexTangents=F.vertexTangents,$.toneMapping=F.toneMapping}function s0(E,F,$,V,G){F.isScene!==!0&&(F=ie),Xt.resetTextureUnits();let ft=F.fog,At=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?F.environment:null,pt=X===null?A.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:le.workingColorSpace,bt=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Pt=R.get(V.envMap||At,bt),Wt=V.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,oe=!!$.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Ct=!!$.morphAttributes.position,se=!!$.morphAttributes.normal,De=!!$.morphAttributes.color,be=en;V.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(be=A.toneMapping);let Se=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Ke=Se!==void 0?Se.length:0,Rt=Bt.get(V),oi=b.state.lights;if(ot===!0&&(wt===!0||E!==Y)){let Te=E===Y&&V.id===q;K.setState(V,E,Te)}let _e=!1,Xn=!1;V.version===Rt.__version?Rt.needsLights&&Rt.lightsStateVersion!==oi.state.version||G.isBatchedMesh&&Rt.batching===!1||!G.isBatchedMesh&&Rt.batching===!0||G.isBatchedMesh&&Rt.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&Rt.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&Rt.instancing===!1||!G.isInstancedMesh&&Rt.instancing===!0||G.isSkinnedMesh&&Rt.skinning===!1||!G.isSkinnedMesh&&Rt.skinning===!0||G.isInstancedMesh&&Rt.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Rt.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Rt.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Rt.instancingMorph===!1&&G.morphTexture!==null||Rt.envMap!==Pt||V.fog===!0&&Rt.fog!==ft||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==K.numPlanes||Rt.numIntersection!==K.numIntersection)||Rt.vertexAlphas!==Wt||Rt.vertexTangents!==oe||Rt.morphTargets!==Ct||Rt.morphNormals!==se||Rt.morphColors!==De||Rt.morphTargetsCount!==Ke||Rt.numLightProbeGrids!==Gd(b.state.lightProbeGridArray)?_e=!0:(Rt.outputColorSpace!==pt||Rt.toneMapping!==be)&&(Xn=!0):(_e=!0,Rt.__version=V.version);let je=Rt.currentProgram;(_e===!0||Xn===!0)&&(je=Xn===!0?n0(V,F,G,pt,be):ur(V,F,G),B&&V.isNodeMaterial&&B.onUpdateProgram(V,je,Rt));let Ca=!1,Tn=!1,$n=!1,fe=je.getUniforms(),Qe=Rt.uniforms;if(lt.useProgram(je.program)&&(Ca=!0,Tn=!0,$n=!0),V.id!==q&&(q=V.id,Tn=!0),Ca||Y!==E){lt.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),fe.setValue(k,"projectionMatrix",E.projectionMatrix),fe.setValue(k,"viewMatrix",E.matrixWorldInverse);let He=fe.map.cameraPosition;He!==void 0&&He.setValue(k,$t.setFromMatrixPosition(E.matrixWorld)),Me.logarithmicDepthBuffer&&fe.setValue(k,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&fe.setValue(k,"isOrthographic",E.isOrthographicCamera===!0),Y!==E&&(Y=E,Tn=!0,$n=!0)}if(Rt.needsLights&&(oi.state.sunShadowMap.length>0&&fe.setValue(k,"sunShadowMap",oi.state.sunShadowMap,Xt),oi.state.directionalShadowMap.length>0&&fe.setValue(k,"directionalShadowMap",oi.state.directionalShadowMap,Xt),oi.state.spotShadowMap.length>0&&fe.setValue(k,"spotShadowMap",oi.state.spotShadowMap,Xt),oi.state.pointShadowMap.length>0&&fe.setValue(k,"pointShadowMap",oi.state.pointShadowMap,Xt)),G.isSkinnedMesh){fe.setOptional(k,G,"bindMatrix"),fe.setOptional(k,G,"bindMatrixInverse");let Te=G.skeleton;Te&&(Te.boneTexture===null&&Te.computeBoneTexture(),fe.setValue(k,"boneTexture",Te.boneTexture,Xt))}G.isBatchedMesh&&(fe.setOptional(k,G,"batchingTexture"),fe.setValue(k,"batchingTexture",G._matricesTexture,Xt),fe.setOptional(k,G,"batchingIdTexture"),fe.setValue(k,"batchingIdTexture",G._indirectTexture,Xt),fe.setOptional(k,G,"batchingColorTexture"),G._colorsTexture!==null&&fe.setValue(k,"batchingColorTexture",G._colorsTexture,Xt));let Pi=$.morphAttributes;if((Pi.position!==void 0||Pi.normal!==void 0||Pi.color!==void 0)&&P.update(G,$,je),(Tn||Rt.receiveShadow!==G.receiveShadow)&&(Rt.receiveShadow=G.receiveShadow,fe.setValue(k,"receiveShadow",G.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&F.environment!==null&&(Qe.envMapIntensity.value=F.environmentIntensity),Qe.dfgLUT!==void 0&&(Qe.dfgLUT.value=cv()),Tn){if(fe.setValue(k,"toneMappingExposure",A.toneMappingExposure),Rt.needsLights&&r0(Qe,$n),ft&&V.fog===!0&&ct.refreshFogUniforms(Qe,ft),ct.refreshMaterialUniforms(Qe,V,_t,Ut,b.state.transmissionRenderTarget[E.id]),Rt.needsLights&&Rt.numLightProbeGrids>0){let Te=y,He=0;for(let qi of b.state.lightProbeGridArray)qi.texture!==null&&(Te.textures[He]=qi.texture,Te.min[He]=qi.boundingBox.min,Te.max[He]=qi.boundingBox.max,Te.resolution[He]=qi.resolution,Te.intensity[He]=qi.intensity,He++);for(let qi in Te)Te[qi].length=He;Qe.probesSH.value=Te.textures,Qe.probesMin.value=Te.min,Qe.probesMax.value=Te.max,Qe.probesResolution.value=Te.resolution,Qe.probesIntensity.value=Te.intensity}er.upload(k,Wd(Rt),Qe,Xt)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(er.upload(k,Wd(Rt),Qe,Xt),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&fe.setValue(k,"center",G.center),fe.setValue(k,"modelViewMatrix",G.modelViewMatrix),fe.setValue(k,"normalMatrix",G.normalMatrix),fe.setValue(k,"modelMatrix",G.matrixWorld),V.uniformsGroups!==void 0){let Te=V.uniformsGroups;for(let He=0,qi=Te.length;He<qi;He++){let $d=Te[He];vt.update($d,je),vt.bind($d,je)}}return je}function r0(E,F){E.ambientLightColor.needsUpdate=F,E.sunLights.needsUpdate=F,E.sunLightShadows.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function a0(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return O},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return X},this.setRenderTargetTextures=function(E,F,$){let V=Bt.get(E);V.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Bt.get(E.texture).__webglTexture=F,Bt.get(E.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:$,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,F){let $=Bt.get(E);$.__webglFramebuffer=F,$.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(E,F=0,$=0){X=E,O=F,U=$;let V=null,G=!1,ft=!1;if(E){let pt=Bt.get(E);if(pt.__useDefaultFramebuffer!==void 0){lt.bindFramebuffer(k.FRAMEBUFFER,pt.__webglFramebuffer),st.copy(E.viewport),Mt.copy(E.scissor),Nt=E.scissorTest,lt.viewport(st),lt.scissor(Mt),lt.setScissorTest(Nt),q=-1;return}else if(pt.__webglFramebuffer===void 0)Xt.setupRenderTarget(E);else if(pt.__hasExternalTextures)Xt.rebindTextures(E,Bt.get(E.texture).__webglTexture,Bt.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Wt=E.depthTexture;if(pt.__boundDepthTexture!==Wt){if(Wt!==null&&Bt.has(Wt)&&(E.width!==Wt.image.width||E.height!==Wt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Xt.setupDepthRenderbuffer(E)}}let bt=E.texture;(bt.isData3DTexture||bt.isDataArrayTexture||bt.isCompressedArrayTexture)&&(ft=!0);let Pt=Bt.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Pt[F])?V=Pt[F][$]:V=Pt[F],G=!0):E.samples>0&&Xt.useMultisampledRTT(E)===!1?V=Bt.get(E).__webglMultisampledFramebuffer:Array.isArray(Pt)?V=Pt[$]:V=Pt,st.copy(E.viewport),Mt.copy(E.scissor),Nt=E.scissorTest}else st.copy(Ot).multiplyScalar(_t).round(),Mt.copy(te).multiplyScalar(_t).round(),Nt=he;if($!==0&&(V=N),lt.bindFramebuffer(k.FRAMEBUFFER,V)&&lt.drawBuffers(E,V),lt.viewport(st),lt.scissor(Mt),lt.setScissorTest(Nt),G){let pt=Bt.get(E.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+F,pt.__webglTexture,$)}else if(ft){let pt=F;for(let bt=0;bt<E.textures.length;bt++){let Pt=Bt.get(E.textures[bt]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+bt,Pt.__webglTexture,$,pt)}}else if(E!==null&&$!==0){let pt=Bt.get(E.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,pt.__webglTexture,$)}q=-1};function Xd(E){let F=Bt.get(E);return(F.__readFormat!==E.format||F.__readType!==E.type)&&(F.__readFormat=E.format,F.__readType=E.type,F.__formatReadable=Me.textureFormatReadable(E.format),F.__typeReadable=Me.textureTypeReadable(E.type)),F}this.readRenderTargetPixels=function(E,F,$,V,G,ft,At,pt=0){if(!(E&&E.isWebGLRenderTarget)){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let bt=Bt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&At!==void 0&&(bt=bt[At]),Array.isArray(bt)&&(bt=bt[0]),bt){let Pt=lt.getBoundFramebuffer(k.READ_FRAMEBUFFER);lt.bindFramebuffer(k.READ_FRAMEBUFFER,bt);try{let Wt=E.textures[pt],oe=Wt.format,Ct=Wt.type;E.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+pt);let se=Xd(Wt);if(se.__formatReadable===!1){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(se.__typeReadable===!1){zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-V&&$>=0&&$<=E.height-G&&k.readPixels(F,$,V,G,at.convert(oe),at.convert(Ct),ft)}finally{lt.bindFramebuffer(k.READ_FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(E,F,$,V,G,ft,At,pt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let bt=Bt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&At!==void 0&&(bt=bt[At]),Array.isArray(bt)&&(bt=bt[0]),bt)if(F>=0&&F<=E.width-V&&$>=0&&$<=E.height-G){let Pt=lt.getBoundFramebuffer(k.READ_FRAMEBUFFER);lt.bindFramebuffer(k.READ_FRAMEBUFFER,bt);let Wt=E.textures[pt],oe=Wt.format,Ct=Wt.type;E.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+pt);let se=Xd(Wt);if(se.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(se.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let De=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,De),k.bufferData(k.PIXEL_PACK_BUFFER,ft.byteLength,k.STREAM_READ),k.readPixels(F,$,V,G,at.convert(oe),at.convert(Ct),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),lt.bindFramebuffer(k.READ_FRAMEBUFFER,Pt);let be=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Sf(k,be,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,De),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,ft),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(De),k.deleteSync(be),ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,F=null,$=0){let V=Math.pow(2,-$),G=Math.floor(E.image.width*V),ft=Math.floor(E.image.height*V),At=F!==null?F.x:0,pt=F!==null?F.y:0;Xt.setTexture2D(E,0),lt.activeTexture(k.TEXTURE0),k.copyTexSubImage2D(k.TEXTURE_2D,$,0,0,At,pt,G,ft),lt.unbindTexture()},this.copyTextureToTexture=function(E,F,$=null,V=null,G=0,ft=0){let At,pt,bt,Pt,Wt,oe,Ct,se,De,be=E.isCompressedTexture?E.mipmaps[ft]:E.image;if($!==null)At=$.max.x-$.min.x,pt=$.max.y-$.min.y,bt=$.isBox3?$.max.z-$.min.z:1,Pt=$.min.x,Wt=$.min.y,oe=$.isBox3?$.min.z:0;else{let fe=Math.pow(2,-G);At=Math.floor(E.width*fe),pt=Math.floor(E.height*fe),E.isDataArrayTexture?bt=be.depth:E.isData3DTexture?bt=Math.floor(be.depth*fe):bt=1,Pt=0,Wt=0,oe=0}V!==null?(Ct=V.x,se=V.y,De=V.z):(Ct=0,se=0,De=0);let Se=at.convert(F.format),Ke=at.convert(F.type),Rt;F.isData3DTexture?(Xt.setTexture3D(F,0),Rt=k.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Xt.setTexture2DArray(F,0),Rt=k.TEXTURE_2D_ARRAY):(Xt.setTexture2D(F,0),Rt=k.TEXTURE_2D),lt.activeTexture(k.TEXTURE0),lt.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,F.flipY),lt.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),lt.pixelStorei(k.UNPACK_ALIGNMENT,F.unpackAlignment);let oi=lt.getParameter(k.UNPACK_ROW_LENGTH),_e=lt.getParameter(k.UNPACK_IMAGE_HEIGHT),Xn=lt.getParameter(k.UNPACK_SKIP_PIXELS),je=lt.getParameter(k.UNPACK_SKIP_ROWS),Ca=lt.getParameter(k.UNPACK_SKIP_IMAGES);lt.pixelStorei(k.UNPACK_ROW_LENGTH,be.width),lt.pixelStorei(k.UNPACK_IMAGE_HEIGHT,be.height),lt.pixelStorei(k.UNPACK_SKIP_PIXELS,Pt),lt.pixelStorei(k.UNPACK_SKIP_ROWS,Wt),lt.pixelStorei(k.UNPACK_SKIP_IMAGES,oe);let Tn=E.isDataArrayTexture||E.isData3DTexture,$n=F.isDataArrayTexture||F.isData3DTexture;if(E.isDepthTexture){let fe=Bt.get(E),Qe=Bt.get(F),Pi=Bt.get(fe.__renderTarget),Te=Bt.get(Qe.__renderTarget);lt.bindFramebuffer(k.READ_FRAMEBUFFER,Pi.__webglFramebuffer),lt.bindFramebuffer(k.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let He=0;He<bt;He++)Tn&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Bt.get(E).__webglTexture,G,oe+He),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Bt.get(F).__webglTexture,ft,De+He)),k.blitFramebuffer(Pt,Wt,Pt+At,Wt+pt,Ct,se,Ct+At,se+pt,k.DEPTH_BUFFER_BIT,k.NEAREST);lt.bindFramebuffer(k.READ_FRAMEBUFFER,null),lt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(G!==0||E.isRenderTargetTexture||Bt.has(E)){let fe=Bt.get(E),Qe=Bt.get(F);lt.bindFramebuffer(k.READ_FRAMEBUFFER,z),lt.bindFramebuffer(k.DRAW_FRAMEBUFFER,W);for(let Pi=0;Pi<bt;Pi++)Tn?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,fe.__webglTexture,G,oe+Pi):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,fe.__webglTexture,G),$n?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Qe.__webglTexture,ft,De+Pi):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Qe.__webglTexture,ft),G!==0?k.blitFramebuffer(Pt,Wt,Pt+At,Wt+pt,Ct,se,Ct+At,se+pt,k.COLOR_BUFFER_BIT,k.NEAREST):$n?k.copyTexSubImage3D(Rt,ft,Ct,se,De+Pi,Pt,Wt,At,pt):k.copyTexSubImage2D(Rt,ft,Ct,se,Pt,Wt,At,pt);lt.bindFramebuffer(k.READ_FRAMEBUFFER,null),lt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else $n?E.isDataTexture||E.isData3DTexture?k.texSubImage3D(Rt,ft,Ct,se,De,At,pt,bt,Se,Ke,be.data):F.isCompressedArrayTexture?k.compressedTexSubImage3D(Rt,ft,Ct,se,De,be.width,be.height,bt,Se,be.data):k.texSubImage3D(Rt,ft,Ct,se,De,At,pt,bt,Se,Ke,be):E.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,ft,Ct,se,At,pt,Se,Ke,be.data):E.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,ft,Ct,se,be.width,be.height,Se,be.data):k.texSubImage2D(k.TEXTURE_2D,ft,Ct,se,At,pt,Se,Ke,be);lt.pixelStorei(k.UNPACK_ROW_LENGTH,oi),lt.pixelStorei(k.UNPACK_IMAGE_HEIGHT,_e),lt.pixelStorei(k.UNPACK_SKIP_PIXELS,Xn),lt.pixelStorei(k.UNPACK_SKIP_ROWS,je),lt.pixelStorei(k.UNPACK_SKIP_IMAGES,Ca),ft===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&k.generateMipmap(Rt),lt.unbindTexture()},this.initRenderTarget=function(E){Bt.get(E).__webglFramebuffer===void 0&&Xt.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Xt.setTextureCube(E,0):E.isData3DTexture?Xt.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Xt.setTexture2DArray(E,0):Xt.setTexture2D(E,0),lt.unbindTexture()},this.resetState=function(){O=0,U=0,X=null,lt.reset(),xt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=le._getDrawingBufferColorSpace(t),e.unpackColorSpace=le._getUnpackColorSpace()}};var ze={uLight:{value:null},uSpots:{value:null},uWet:{value:null},uSeen:{value:null},uArea:{value:new de(-8,-8,36,44)},uGrid:{value:new rt(20,28)},uTime:{value:0},uLamp:{value:1.5},uRain:{value:1},uFine:{value:1}},hv=(()=>{let s=new Uint8Array([70,70,70,255,150,150,150,255,215,215,215,255,255,255,255,255]),t=new ji(s,4,1,mi);return t.minFilter=t.magFilter=Re,t.needsUpdate=!0,t})(),dv=`attribute float glow; varying vec3 vL; varying vec3 vW; varying vec3 vWN; varying float vGlow;
`,uv=`#include <project_vertex>
  { vec4 q = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    q = instanceMatrix * q;
  #endif
  vW = (modelMatrix * q).xyz; vWN = inverseTransformDirection(transformedNormal, viewMatrix); vGlow = glow; vL = position; }`,fv=`uniform sampler2D uLight, uSpots, uWet, uSeen; uniform vec4 uArea; uniform vec2 uGrid; uniform float uTime, uLamp, uRain;
  varying vec3 vL; varying vec3 vW; varying vec3 vWN; varying float vGlow;
  float hash21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
  float dark(vec2 p) { return texture2D(uSeen, p / uGrid).r; }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y); }
  vec2 ripple(vec2 p) {                       // rings spreading from raindrops
    vec2 sum = vec2(0.0);
    for (int k = 0; k < 2; k++) { vec2 q = p * (3.4 + float(k) * 1.3) + float(k) * 7.3, c = floor(q), f = fract(q) - 0.5; float h = hash21(c + float(k)), t = fract(uTime * 0.9 + h * 7.0); vec2 o = f - (vec2(h, fract(h * 13.1)) - 0.5) * 0.5; float d = length(o), r = t * 0.42; sum += o / (d + 0.001) * smoothstep(0.07, 0.0, abs(d - r)) * (1.0 - t) * step(0.45, h); }
    return sum; }
`,pv=s=>`
  { vec2 lu = (vW.xz - uArea.xy) / uArea.zw; vec3 lamp = texture2D(uLight, lu).rgb; lamp *= lamp;
    float up = vWN.y * 0.5 + 0.5, hf = exp(-max(vW.y - 1.6, 0.0) * 0.42);
    outgoingLight += diffuseColor.rgb * lamp * uLamp * 2.25 * mix(0.45, 1.0, up) * hf;
    vec3 V = normalize(cameraPosition - vW);
    ${s.ground?`
      float wet = texture2D(uWet, lu).r + (vnoise(vW.xz * 1.9) - 0.5) * 0.22 + (vnoise(vW.xz * 5.0) - 0.5) * 0.08, pud = smoothstep(0.50, 0.60, wet), damp = smoothstep(0.1, 0.5, wet);
      vec2 n = ripple(vW.xz) * 0.055 * uRain * pud + (vec2(vnoise(vW.xz * 9.0), vnoise(vW.xz * 9.0 + 40.0)) - 0.5) * mix(0.42, 0.06, pud);
      vec2 away = -V.xz / max(V.y, 0.25); vec3 refl = vec3(0.0);
      for (int k = 0; k < 8; k++) { float h = float(k) * 0.52; refl += texture2D(uSpots, lu + (away * h + n * (0.6 + h)) / uArea.zw).rgb * (1.0 - float(k) * 0.07); }
      vec3 sky = mix(vec3(0.055, 0.075, 0.14), vec3(0.02, 0.03, 0.06), up) + lamp * 0.10;
      outgoingLight = mix(outgoingLight, outgoingLight * 0.42 + sky, pud); outgoingLight += refl * mix(0.13 * damp, 0.72, pud);
      outgoingLight += (vec3(0.30, 0.38, 0.52) + lamp) * smoothstep(0.02, 0.06, length(ripple(vW.xz))) * 0.045 * pud * uRain;`:""}
    outgoingLight += diffuseColor.rgb * vGlow * 1.9;
    ${s.rim?`outgoingLight += vec3(0.30, 0.42, 0.62) * ${s.rim.toFixed(2)} * smoothstep(0.55, 0.85, 1.0 - max(dot(V, vWN), 0.0)) * (0.35 + 0.65 * up);`:""}
    ${s.noDark?"":`
      float s = dark(vW.xz + vWN.xz * 0.35); float g = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
      outgoingLight = mix(vec3(g) * vec3(0.30, 0.38, 0.62) * (0.35 + s) + outgoingLight * 0.10 * vGlow, outgoingLight, smoothstep(0.25, 1.0, s));`}
    ${s.melt?`
    if (uMelt < 0.995) {                      // going to pieces: into the dark (uBurn 0) or into dust (uBurn 1). The eyes go last.
      float n = vnoise(vL.xy * 15.0 + vL.z * 11.0) * 0.65 + vnoise(vL.zy * 34.0 + vL.x * 9.0) * 0.35, m = uMelt * 1.3 - 0.15, eye = step(0.9, vGlow) * step(0.06, uMelt);
      if (n > m && eye < 0.5) discard;
      outgoingLight *= mix(mix(0.10, 1.0, uMelt), 1.0, max(uBurn, eye)); outgoingLight += mix(vec3(0.10, 0.16, 0.34) * 0.8, vec3(1.0, 0.62, 1.0) * 1.7, uBurn) * smoothstep(0.13, 0.0, m - n) * (1.0 - eye);
    }`:""}
  }
  #include <opaque_fragment>`,mv=s=>{for(let t in ze)s.uniforms[t]=ze[t]};function Mn(s={}){let t=new jr({vertexColors:!s.map,gradientMap:hv,map:s.map||null,side:s.side??Ti,transparent:!!s.transparent,opacity:s.opacity??1});return s.melt&&(t.melt={uMelt:{value:1},uBurn:{value:0}}),t.onBeforeCompile=e=>{mv(e),t.melt&&Object.assign(e.uniforms,t.melt),e.vertexShader=dv+e.vertexShader.replace("#include <project_vertex>",uv),e.fragmentShader=(s.melt?`uniform float uMelt, uBurn;
`:"")+fv+e.fragmentShader.replace("#include <opaque_fragment>",pv(s))},t.customProgramCacheKey=()=>"toon"+JSON.stringify([!!s.ground,s.rim,s.noDark,!!s.map,!!s.melt]),t}function Gl(s=.016,t=329228,e=null){let i=new di({color:t,side:qe});return i.onBeforeCompile=n=>{n.uniforms.uInk={value:s},n.uniforms.uFine=ze.uFine,e&&(n.uniforms.uMelt=e.uMelt,n.fragmentShader=`uniform float uMelt;
`+n.fragmentShader.replace("void main() {","void main() { if (uMelt < 0.72) discard;")),n.vertexShader=`attribute vec3 fat; uniform float uInk, uFine;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 transformed += fat * uInk * uFine;`)},i.customProgramCacheKey=()=>"ink"+!!e,i}var Ie={};function hp(){return Ie.city=Mn({rim:.12}),Ie.body=Mn({rim:.75,noDark:!0}),Ie.ground=null,Ie.ink=Gl(.014),Ie.inkBody=Gl(.017),Ie}function dp(s,t,e){let i=new ui(1,1),n=new Be({transparent:!0,depthWrite:!1,blending:zi,uniforms:{uC:{value:new kt(s)},uS:{value:t},uK:{value:e}},vertexShader:"uniform float uS; varying vec2 vU; void main() { vU = position.xy * 2.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * uS; c.z += 0.5; gl_Position = projectionMatrix * c; }",fragmentShader:"uniform vec3 uC; uniform float uK; varying vec2 vU; void main() { float d = length(vU), a = max(0.0, 1.0 - d); gl_FragColor = vec4(uC * (a * a * 0.7 + pow(a, 6.0) * 0.9), uK); }"}),r=new Yt(i,n);return r.frustumCulled=!1,r.renderOrder=5,r}var gv={};function up(s,t,e){let i=gv[e]||=new di({color:e,depthFunc:Bs,depthWrite:!1,fog:!1,toneMapped:!1});i.onBeforeCompile=r=>{r.fragmentShader=r.fragmentShader.replace("void main() {","void main() { if (mod(gl_FragCoord.x + gl_FragCoord.y, 7.0) > 3.6) discard;")},i.customProgramCacheKey=()=>"ghost";let n=s.clone();return n.material=i,n.castShadow=n.receiveShadow=!1,n.frustumCulled=!1,n.renderOrder=1,s.renderOrder=t.renderOrder=2,s.parent.add(n),s.isSkinnedMesh&&n.bind(s.skeleton,s.bindMatrix),n}var sd=1776179;function fp(){let s=new Be({side:qe,depthWrite:!1,fog:!1,uniforms:{uTime:ze.uTime,uHaze:{value:new kt(sd)}},vertexShader:"varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`uniform float uTime; uniform vec3 uHaze; varying vec3 vD;
      float h2(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { return vn(p) * 0.5 + vn(p * 2.1 + 3.0) * 0.27 + vn(p * 4.3 + 9.0) * 0.15 + vn(p * 9.0) * 0.08; }
      void main() {
        vec3 d = normalize(vD); float y = d.y, a = atan(d.x, d.z);
        vec3 c = mix(uHaze * 1.35 + vec3(0.05, 0.02, 0.02), vec3(0.018, 0.026, 0.065), smoothstep(-0.02, 0.55, y));
        vec2 q = d.xz / max(y + 0.12, 0.08); float cl = smoothstep(0.42, 0.78, fbm(q * 0.9 + uTime * 0.012)); c = mix(c, mix(vec3(0.17, 0.12, 0.20), vec3(0.05, 0.06, 0.12), smoothstep(0.05, 0.6, y)), cl * 0.75 * smoothstep(0.0, 0.12, y));
        vec3 md = normalize(vec3(-0.45, 0.36, -0.82)); float mo = dot(d, md); c += vec3(0.75, 0.82, 1.0) * (smoothstep(0.9982, 0.9986, mo) * 0.95 + pow(max(mo, 0.0), 260.0) * 0.35 + pow(max(mo, 0.0), 30.0) * 0.10) * (1.0 - cl * 0.6);
        for (int k = 0; k < 2; k++) {                       // two rows of rooftops, the near one darker
          float n = k == 0 ? 46.0 : 30.0, u = (a / 6.28318 + 0.5) * n + float(k) * 7.3, i = floor(u), f = fract(u), r = h2(vec2(i, float(k) + 2.0)), top = (k == 0 ? 0.10 : 0.045) + r * r * (k == 0 ? 0.17 : 0.09); if (r > 0.6 && abs(f - 0.5) < 0.16) top += 0.03; if (r > 0.86 && abs(f - 0.5) < 0.018) top += 0.10;
          if (y < top && f > 0.03) { vec3 b = k == 0 ? uHaze * 0.82 : uHaze * 0.5; vec2 w = vec2(f * 9.0, y * 95.0), wi = floor(w), wf = fract(w); float on = step(0.80, h2(wi + i * 17.0 + float(k) * 5.0)) * step(0.25, wf.x) * step(wf.x, 0.75) * step(0.3, wf.y) * step(wf.y, 0.8); c = b + mix(vec3(1.0, 0.72, 0.36), vec3(0.55, 0.75, 1.0), step(0.75, h2(wi + 3.0))) * on * (k == 0 ? 0.30 : 0.45) * smoothstep(0.0, 0.03, y); }
        }
        gl_FragColor = vec4(c, 1.0); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace("; #include <tonemapping",`;
#include <tonemapping`)}),t=new Yt(new tn(90,40,24),s);return t.frustumCulled=!1,t.renderOrder=-5,t.visible=!1,t}var Wl=class{constructor(t,e){let i=this.r=new zl({canvas:t,antialias:!0,powerPreference:"high-performance"});i.shadowMap.enabled=!0,i.shadowMap.type=as,i.toneMapping=aa,i.toneMappingExposure=1.12,i.setClearColor(658714),this.level=e;let n=this.scene=new Lr;n.fog=new Ir(724767,34,70),hp(),this.cam=new ii(30,1,.12,200),this.view={x:9,z:22,yaw:.42,tilt:.92,dist:21},this.goal={...this.view},this.shake=0,n.add(new ea(10136540,3485260,1.35));let r=this.moon=new ra(12767999,1.8);r.castShadow=!0,r.shadow.mapSize.set(2048,2048);let a=r.shadow.camera;a.left=-17,a.right=17,a.top=20,a.bottom=-20,a.near=1,a.far=60,r.shadow.bias=-8e-4,r.shadow.normalBias=.03,r.position.set(22,26,24),r.target.position.set(10,0,13),n.add(r,r.target),this.siren=new Qs(3828735,0,7,1.6),this.siren.position.set(12.5,1.6,19.5),n.add(this.siren),this.flash=new Qs(16767392,0,9,1.5),n.add(this.flash);let o=e.w*e.h;this.seen=new Float32Array(o).fill(1),this.want=new Float32Array(o).fill(1),this.seenPx=new Uint8Array(o).fill(255);let l=this.seenTex=new ji(this.seenPx,e.w,e.h,tr);l.minFilter=l.magFilter=Oe,l.unpackAlignment=1,l.needsUpdate=!0,ze.uSeen.value=l,n.add(this.sky=fp()),this.k=0,this.night=new kt(724767),this.haze=new kt(sd),this.rain(),this.t=0,this.busy=0,this.frame=0,this.dusk=1,this.resize()}resize(){let t=innerWidth,e=innerHeight;this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.sharp||2)),this.r.setSize(t,e,!1),this.cam.aspect=t/e,this.wide=t>e,this.cam.fov=this.fov0=this.wide?27:37,this.cam.updateProjectionMatrix()}glows(t){this.lights=t.map(e=>{let i=dp(e.c,e.s,e.k);return i.position.set(...e.p),this.scene.add(i),{m:i,...e}})}rain(){let e=new Float32Array(6600),i=new Float32Array(1100*2);for(let a=0;a<1100;a++){let o=Math.random(),l=Math.random(),c=Math.random();for(let h=0;h<2;h++)e[a*6+h*3]=o,e[a*6+h*3+1]=l,e[a*6+h*3+2]=c,i[a*2+h]=h}let n=new we;n.setAttribute("position",new Ge(e,3)),n.setAttribute("end",new Ge(i,1)),n.boundingSphere=new vi(new L,1e9);let r=new Be({transparent:!0,depthWrite:!1,uniforms:{uTime:ze.uTime,uAt:{value:new L},uRain:ze.uRain,uLight:ze.uLight,uArea:ze.uArea},vertexShader:"attribute float end; uniform float uTime; uniform vec3 uAt; uniform sampler2D uLight; uniform vec4 uArea; varying float vA; varying vec3 vC; void main() { vec3 q = position; float sp = 1.1 + fract(q.x * 91.7) * 0.5; q.y = fract(q.y - uTime * sp); vec3 w = vec3((q.x - 0.5) * 30.0, q.y * 11.0 - 0.2, (q.z - 0.5) * 30.0); w.xz += floor(uAt.xz); w.x += w.y * 0.07; w += vec3(0.03, 0.42, 0.0) * end; vA = (1.0 - end) * 0.5; vec3 l = texture2D(uLight, (w.xz - uArea.xy) / uArea.zw).rgb; vC = vec3(0.42, 0.52, 0.72) + l * 1.3; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }",fragmentShader:"uniform float uRain; varying float vA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, vA * 0.55 * uRain); }"});this.drops=new kr(n,r),this.drops.frustumCulled=!1,this.scene.add(this.drops)}see(t,e,i){for(let n=0;n<t.length;n++)this.want[n]=t[n]?1:e[n]?.34:.1;i&&this.seen.set(this.want),this.stale=!0}look(t,e,i={}){let n=this.goal;n.x=Math.max(1,Math.min(this.level.w-1,t)),n.z=Math.max(0,Math.min(this.level.h,e)),i.dist&&(n.dist=i.dist),i.yaw!==void 0&&(n.yaw=i.yaw),i.now&&Object.assign(this.view,n)}pick(t,e,i=0){let n=new L(t/innerWidth*2-1,1-e/innerHeight*2,.5).unproject(this.cam).sub(this.cam.position),r=(i-this.cam.position.y)/n.y;return r>0?{x:this.cam.position.x+n.x*r,z:this.cam.position.z+n.z*r}:null}ray(t,e){let i=new rs;return i.setFromCamera(new rt(t/innerWidth*2-1,1-e/innerHeight*2),this.cam),i}screen(t,e,i){let n=(this._v||=new L).set(t,e,i).project(this.cam);return{x:(n.x+1)/2*innerWidth,y:(1-n.y)/2*innerHeight,on:n.z<1}}film(t){this.shot={t:0,secs:2.4,...t},this.k=this.kGoal=1}unfilm(t){this.kGoal=0,(t||!this.shot)&&(this.k=0,this.shot=null)}get filming(){return!!this.shot&&this.kGoal===1}street(t){let e=this.shot,i=this.cam;if(!e)return;if(e.t+=t,this.kGoal<this.k&&(this.k=Math.max(0,this.k-t/.5),!this.k)){this.shot=null;return}let n=Math.min(1,e.t/e.secs),r=1-(1-n)**2,a=(p,v)=>{let M=typeof p=="function"?p(e.t,t):p;return v?M.map((y,T)=>y+(v[T]-y)*r):M},o=a(e.at,e.to?.at),l=a(e.look,e.to?.look),c=.011,h=(this._a||=new L).set(o[0]+Math.sin(this.t*1.3)*c,o[1]+Math.sin(this.t*1.7+1)*c,o[2]+Math.sin(this.t*1.1+2)*c),u=(this._l||=new L).set(...l),d=(this._m||=new Ht).lookAt(h,u,i.up),f=(this._q||=new We).setFromRotationMatrix(d),g=this.k*this.k*(3-2*this.k),x=this.shake*.35;h.x+=(Math.random()-.5)*x,h.y+=(Math.random()-.5)*x,i.position.lerp(h,g),i.quaternion.slerp(f,g);let m=e.fov+((e.to?.fov??e.fov)-e.fov)*r;this.lens=this.fov0+(m-this.fov0)*g}place(){let t=this.view,e=t.dist,i=Math.sin(t.tilt)*e,n=Math.cos(t.tilt)*e,r=this.cam,a=this.shake,o=(this.lift??0)*(1-this.k);r.position.set(t.x+Math.sin(t.yaw)*n,i,t.z+Math.cos(t.yaw)*n),r.lookAt(t.x,.4,t.z),o?r.setViewOffset(innerWidth,innerHeight,0,o,innerWidth,innerHeight):r.view&&r.clearViewOffset(),a>.001&&(r.position.x+=(Math.random()-.5)*a,r.position.y+=(Math.random()-.5)*a),this.lens=this.fov0,this.street(this.dt||0);let l=this.k;r.fov!==this.lens&&(r.fov=this.lens,r.updateProjectionMatrix()),this.sky.visible=l>0,this.sky.position.copy(r.position),ze.uFine.value=1-l*.52;let c=this.scene.fog;c.near=34-l*25,c.far=70-l*12,c.color.lerpColors(this.night,this.haze,l),r.updateMatrixWorld();let h=l>.5;if(this.houses)for(let u of this.houses){if(h){u.full.visible=!0,u.stub.visible=!1;continue}let d=Math.sin(t.yaw),f=Math.cos(t.yaw),g=u.faces.every(x=>x[0]*d+x[1]*f>.12)&&!(this.near&&Math.hypot(u.x-r.position.x,u.z-r.position.z)<4);u.full.visible=g,u.stub.visible=!g}}tick(t){this.t+=t,this.dt=t,ze.uTime.value=this.t%1e3;let e=this.view,i=this.goal,n=1-Math.exp(-t*(this.speed||7));for(let l of["x","z","dist","tilt","yaw"])e[l]+=(i[l]-e[l])*n;this.shake*=Math.exp(-t*7),this.lift=(this.lift||0)+((this.wantLift||0)-(this.lift||0))*(1-Math.exp(-t*9)),Math.abs(this.lift)<.3&&(this.lift=0);{let l=this.k>.5?this.cam.position:e;this.drops.material.uniforms.uAt.value.set(l.x,0,l.z)}let r=!1,a=1-Math.exp(-t*6);for(let l=0;l<this.seen.length;l++){let c=this.want[l]-this.seen[l];Math.abs(c)>.004&&(this.seen[l]+=c*a,this.seenPx[l]=this.seen[l]*255,r=!0)}(r||this.stale)&&(this.seenTex.needsUpdate=!0,this.stale=!1);let o=this.t*1.6%1;this.siren.intensity=o<.12||o>.2&&o<.32?26:0,this.flash.intensity*=Math.exp(-t*14);for(let l of this.lights||[])l.m.material.uniforms.uK.value=l.blink?this.t%1.5<.75?l.k:.06:l.breathe?l.k*(.75+.25*Math.sin(this.t*1.3)):l.k,l.house!==void 0&&this.houses&&(l.m.visible=this.houses[l.house].full.visible);this.place(),this.frame++,this.r.shadowMap.autoUpdate=!1,(this.busy>0||this.frame%3===1)&&(this.r.shadowMap.needsUpdate=!0),this.busy-=t,this.r.render(this.scene,this.cam)}};var rd=new Map,rr=(s,t)=>(rd.has(s)||rd.set(s,t()),rd.get(s)),xv=s=>{let t=[],e=[],i=new L,n=new L,r=new L;for(let o of s){i.subVectors(o[1],o[0]),n.subVectors(o[2],o[0]),r.crossVectors(i,n).normalize();let l=o.reduce((c,h)=>c.add(h),new L);r.dot(l)<0&&(o=[...o].reverse(),r.negate());for(let c=1;c<o.length-1;c++)for(let h of[o[0],o[c],o[c+1]])t.push(h.x,h.y,h.z),e.push(r.x,r.y,r.z)}let a=new we;return a.setAttribute("position",new Vt(t,3)),a.setAttribute("normal",new Vt(e,3)),a},I=(s,t,e,i=.04,n=[1,1])=>rr(`b${s},${t},${e},${i},${n}`,()=>{i=Math.min(i,s/2.01,t/2.01,e/2.01);let r=s/2,a=t/2,o=e/2,l=(g,x,m)=>new L(g*(x>0?n[0]:1),x,m*(x>0?n[1]:1)),c=(g,x,m)=>l(g*r,x*(a-i),m*(o-i)),h=(g,x,m)=>l(g*(r-i),x*a,m*(o-i)),u=(g,x,m)=>l(g*(r-i),x*(a-i),m*o),d=[],f=[-1,1];for(let g of f)d.push([c(g,-1,-1),c(g,1,-1),c(g,1,1),c(g,-1,1)],[h(-1,g,-1),h(1,g,-1),h(1,g,1),h(-1,g,1)],[u(-1,-1,g),u(1,-1,g),u(1,1,g),u(-1,1,g)]);if(i>1e-4)for(let g of f)for(let x of f){d.push([c(g,x,-1),c(g,x,1),h(g,x,1),h(g,x,-1)],[c(g,-1,x),c(g,1,x),u(g,1,x),u(g,-1,x)],[h(-1,g,x),h(1,g,x),u(1,g,x),u(-1,g,x)]);for(let m of f)d.push([c(g,x,m),h(g,x,m),u(g,x,m)])}return xv(d)}),ee=(s,t,e,i=10,n=!1)=>rr(`c${s},${t},${e},${i},${n}`,()=>{let r=new qs(s,t,e,i).toNonIndexed();return n&&r.computeVertexNormals(),r}),ce=(s,t=12,e=9)=>rr(`s${s},${t},${e}`,()=>new tn(s,t,e).toNonIndexed()),Ri=(s,t=0)=>rr(`i${s},${t}`,()=>{let e=new ss(s,t);return e.index?e.toNonIndexed():e}),Ne=(s,t,e=8)=>rr(`p${s},${t},${e}`,()=>new Hr(s,t,4,e).toNonIndexed()),ar=(s,t,e=16,i=Math.PI*2)=>rr(`t${s},${t},${e},${i}`,()=>new Kr(s,t,6,e,i).toNonIndexed()),an=(s,t=.04)=>{let e=new $s(s.map(n=>new rt(...n))),i=new Jr(e,{depth:t,bevelEnabled:!1});return i.translate(0,0,-t/2),i.index?i.toNonIndexed():i};var sr=new Ht,pp=new qt,mp=new We,gp=new Ki,xp=new L,_p=new L,Ai=new L,ql=new kt,ri=class{constructor(t){this.pos=[],this.nor=[],this.col=[],this.glow=[],this.fat=[],this.bone=t?[]:null,this.bones=t,this.base=new Ht,this.uv=null}add(t,e,i={}){let n=i.p||[0,0,0],r=i.r||[0,0,0],a=i.s===void 0?[1,1,1]:typeof i.s=="number"?[i.s,i.s,i.s]:i.s;sr.compose(xp.set(...n),mp.setFromEuler(gp.set(...r)),_p.set(...a)),this.bones?sr.premultiply(this.bones[i.bone||0].matrixWorld):sr.premultiply(this.base),pp.getNormalMatrix(sr);let o=t.attributes.position,l=t.attributes.normal,c=sr.determinant()<0;ql.set(e);let h=1e9,u=-1e9,d=this.pos.length/3,f=i.shade??.22,g=new Map;for(let x=0;x<o.count;x++){let m=c?x-x%3+(2-x%3):x;Ai.fromBufferAttribute(o,m).applyMatrix4(sr),this.pos.push(Ai.x,Ai.y,Ai.z),Ai.y<h&&(h=Ai.y),Ai.y>u&&(u=Ai.y),Ai.fromBufferAttribute(l,m).applyMatrix3(pp).normalize(),this.nor.push(Ai.x,Ai.y,Ai.z),this.glow.push(i.glow||0),this.bone&&this.bone.push(i.bone||0)}for(let x=d;x<this.pos.length/3;x++){let m=(this.pos[x*3+1]-h)/(u-h||1),p=1-f*(1-m);this.col.push(ql.r*p,ql.g*p,ql.b*p);let v=this.pos.slice(x*3,x*3+3).map(y=>Math.round(y*500)).join(),M=g.get(v)||g.set(v,[0,0,0]).get(v);for(let y=0;y<3;y++)M[y]+=this.nor[x*3+y]}for(let x=d;x<this.pos.length/3;x++){let m=g.get(this.pos.slice(x*3,x*3+3).map(M=>Math.round(M*500)).join()),p=Math.hypot(...m)||1,v=i.noInk?0:1;this.fat.push(m[0]/p*v,m[1]/p*v,m[2]/p*v)}return this}at(t,e,i,n=0,r=1){return this.base.compose(xp.set(t,e,i),mp.setFromEuler(gp.set(0,n,0)),_p.set(r,r,r)),this}geometry(){let t=new we,e=(i,n,r)=>t.setAttribute(i,new Vt(n,r));if(e("position",this.pos,3),e("normal",this.nor,3),e("color",this.col,3),e("glow",this.glow,1),e("fat",this.fat,3),this.bone){let i=this.bone.length,n=new Uint16Array(i*4),r=new Float32Array(i*4);for(let a=0;a<i;a++)n[a*4]=this.bone[a],r[a*4]=1;t.setAttribute("skinIndex",new Ge(n,4)),t.setAttribute("skinWeight",new Ge(r,4))}return t}mesh(t={}){let e=this.geometry(),i=new pe,n=new Yt(e,t.mat||Ie.city);if(n.castShadow=t.cast??!0,n.receiveShadow=!0,i.add(n),i.body=n,t.ink!==!1){let r=new Yt(e,Ie.ink);i.add(r),i.line=r}return i}};function vp(s,t,e,i={}){let n=i.px||128,r=document.createElement("canvas");r.width=Math.round(s*n),r.height=Math.round(t*n),e(r.getContext("2d"),r.width,r.height);let a=new Bi(r);a.colorSpace=Ve,a.anisotropy=4;let o=new ui(s,t);return o.setAttribute("glow",new Vt(Array(4).fill(i.glow??.25),1)),new Yt(o,i.mat?i.mat(a):null)}var Gi=s=>()=>{s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296};var ad=-8,od=-8,Sp=36,bp=44,_v="#0b0d16",Ql="#1b2a44",Yl="#ffcf87",vv="#a8e6ff",ld=[{x:5.75,z:25.4,r:6.2,c:"#ffb265",k:1},{x:14.25,z:21.5,r:6.2,c:"#ffb265",k:1},{x:5.75,z:16.6,r:6,c:"#ffb265",k:1},{x:14.25,z:9.4,r:6,c:"#ffb265",k:.95},{x:5.2,z:9.2,r:0,c:"#000",k:0,off:!0},{x:14.6,z:3.4,r:4.6,c:"#ffb265",k:.62},{x:4.4,z:3.4,r:0,c:"#000",k:0,off:!0}],yv=[...ld.filter(s=>!s.off),{x:2.4,z:12.9,r:4.4,c:"#bff0ff",k:.62},{x:5.8,z:12.4,r:3.6,c:"#aee8ff",k:.6},{x:9.6,z:2.6,r:5.6,c:"#c77dff",k:.7},{x:9.6,z:.8,r:4,c:"#ff7ab8",k:.35},{x:4.5,z:6.5,r:2.4,c:"#ff8a70",k:.5},{x:17.9,z:15.6,r:4,c:"#ffd9a0",k:.62},{x:18.6,z:9.8,r:3.4,c:"#8fd0ff",k:.42},{x:4.6,z:18,r:3,c:"#ff9d5c",k:.55},{x:4.6,z:22,r:2.6,c:"#ff5f8f",k:.55},{x:15.6,z:25.8,r:2.8,c:"#7dffb0",k:.42},{x:12,z:23.4,r:3.8,c:"#dfeaff",k:.75},{x:12.5,z:21.6,r:2.6,c:"#dfeaff",k:.5},{x:12.5,z:17.2,r:2.4,c:"#fff0d0",k:.45},{x:1.6,z:8.4,r:2.6,c:"#ffca7a",k:.4},{x:15.6,z:11.5,r:2.2,c:"#e8f4ff",k:.5},{x:10,z:13,r:2.6,c:"#ff7a3c",k:.45},{x:18,z:7.6,r:3,c:"#ffd9a0",k:.3},{x:0,z:7.6,r:3,c:"#ffb265",k:.4}],Mv=[...ld.filter(s=>!s.off).map(s=>({x:s.x,z:s.z,r:.55,c:s.c,k:1})),{x:5.1,z:12.4,r:.8,c:"#aee8ff",k:.9,sy:3},{x:9.6,z:1.6,r:1.4,c:"#c77dff",k:.9},{x:4.1,z:18,r:.8,c:"#ff9d5c",k:.8,sy:1.5},{x:4.1,z:22,r:.8,c:"#ff5f8f",k:.9,sy:1.5},{x:15.9,z:25.8,r:.7,c:"#7dffb0",k:.8,sy:1.5},{x:12,z:24.6,r:.6,c:"#dfeaff",k:.8},{x:4.5,z:6.5,r:.5,c:"#ff8a70",k:.8},{x:10,z:13,r:.6,c:"#ff7a3c",k:.7},{x:15.6,z:11.5,r:.5,c:"#e8f4ff",k:.7}];function yp(s,t){let e=document.createElement("canvas");e.width=Sp*t,e.height=bp*t;let i=e.getContext("2d");i.fillStyle="#000",i.fillRect(0,0,e.width,e.height),i.globalCompositeOperation="lighter";for(let r of s){if(!r.k)continue;i.save(),i.translate((r.x-ad)*t,(r.z-od)*t),i.scale(1,r.sy||1);let a=r.r*t,o=i.createRadialGradient(0,0,0,0,0,a);o.addColorStop(0,r.c),o.addColorStop(.35,_a(r.c,.55)),o.addColorStop(.7,_a(r.c,.16)),o.addColorStop(1,"rgba(0,0,0,0)"),i.globalAlpha=r.k,i.fillStyle=o,i.beginPath(),i.arc(0,0,a,0,7),i.fill(),i.restore()}let n=new Bi(e);return n.flipY=!1,n.generateMipmaps=!1,n.minFilter=n.magFilter=Oe,n}var _a=(s,t)=>"#"+new kt(s).multiplyScalar(t).getHexString();function Sv(s){let e=document.createElement("canvas"),i=s.w+12,n=s.h+14;e.width=i*52,e.height=n*52;let r=e.getContext("2d"),a=Gi(7),o=6,l=6,c=(x,m)=>{let p=Math.max(0,Math.min(s.w-1,x)),v=Math.max(0,Math.min(s.h-1,m)),M=s.ground[v][p];return M==="#"&&(M=m<7?"p":"r"),m>=s.h&&(x===4||x===5||x===14||x===15)&&(M="p"),x<0&&m!==7&&m!==8&&(M="p"),M},h={p:["#6d7083","#646779","#757889"],r:["#4b4e60","#484b5e","#4e5163"],y:["#5a5560","#46424f","#4f4a55"],i:["#c9c2ae","#8f3f45"]};for(let x=-l;x<n-l;x++)for(let m=-o;m<i-o;m++){let p=c(m,x),v=(m+o)*52,M=(x+l)*52;if(p==="i"){for(let y=0;y<2;y++)for(let T=0;T<2;T++)r.fillStyle=h.i[(y+T)%2],r.fillRect(v+y*52/2,M+T*52/2,52/2,52/2);continue}if(r.fillStyle=p==="p"?"#50536a":h[p][0],r.fillRect(v,M,53,53),p==="p")for(let T=0;T<2;T++)for(let b=0;b<2;b++){let _=b%2?13:0;r.fillStyle=h.p[Math.floor(a()*3)],r.fillRect(v+T*52/2+1+_*0,M+b*52/2+1,52/2-2,52/2-2),r.fillStyle="rgba(255,255,255,.05)",r.fillRect(v+T*52/2+1,M+b*52/2+1,52/2-2,1.5)}else for(let y=0;y<46;y++){r.fillStyle=a()<.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.13)";let T=1+a()*2.5;r.fillRect(v+a()*52,M+a()*52,T,T)}if(p==="y"&&a()<.5){r.strokeStyle="rgba(0,0,0,.25)",r.lineWidth=1.5,r.beginPath();let y=v+a()*52,T=M+a()*52;r.moveTo(y,T);for(let b=0;b<4;b++)r.lineTo(y+=(a()-.5)*30,T+=(a()-.5)*30);r.stroke()}}r.save(),r.translate(o*52,l*52),r.scale(52,52);let u="rgba(214,214,220,.82)",d="rgba(214,170,60,.8)";r.fillStyle=u;for(let x=10.2;x<34;x+=2)x>21.5&&x<25||r.fillRect(9.94,x,.12,1.1);for(let x=-6;x<26;x+=2)(x<5||x>13)&&r.fillRect(x,7.94,1.1,.12);r.fillStyle="rgba(214,214,220,.88)";for(let x=6.15;x<13.9;x+=1)r.fillRect(x,23.05,.52,1.9);r.fillStyle=u;for(let x=6.1;x<13.8;x+=.4)r.fillRect(x,22.72,.22,.08),r.fillRect(x,25.2,.22,.08);r.fillStyle=d;for(let x of[6.12,6.27,13.68,13.83])r.fillRect(x,9.6,.06,13),r.fillRect(x,25.4,.06,8);for(let x of[7.12,7.27,8.68,8.83])r.fillRect(-6,x,12,.06),r.fillRect(14,x,12,.06);r.save(),r.translate(8,21.3),r.scale(1,2.1),r.fillStyle="rgba(214,214,220,.55)",r.font='700 0.62px "Barlow Condensed", sans-serif',r.textAlign="center",r.fillText("SLOW",0,0),r.restore(),r.save(),r.translate(12.1,12.4),r.scale(1,1.6),r.fillStyle="rgba(214,170,60,.6)",r.font='700 0.55px "Barlow Condensed", sans-serif',r.textAlign="center",r.fillText("BUS STOP",0,0),r.restore(),r.lineCap="round";for(let x of[0,.5])r.strokeStyle="rgba(8,8,14,.45)",r.lineWidth=.16,r.beginPath(),r.moveTo(11.8+x,27),r.bezierCurveTo(12+x,22,9+x,19.5,10.6+x,16.2),r.stroke();let f=(x,m,p,v)=>{let M=r.createRadialGradient(x,m,0,x,m,p);M.addColorStop(0,`rgba(6,5,12,${v})`),M.addColorStop(1,"rgba(6,5,12,0)"),r.fillStyle=M,r.beginPath(),r.arc(x,m,p,0,7),r.fill()};f(10,14.5,4,.75),f(9.7,2.4,3.6,.6),f(12.5,19.5,1.2,.5),f(7,10.5,1.3,.5),f(17.6,11,1.6,.5),f(2.6,8.5,1.8,.45),f(8.5,18.5,1.8,.45);for(let[x,m]of[[8.4,20.3],[11.2,12.2],[3.2,7.5]]){r.fillStyle="#23263a",r.beginPath(),r.arc(x,m,.34,0,7),r.fill(),r.strokeStyle="#4a4e66",r.lineWidth=.05,r.beginPath(),r.arc(x,m,.27,0,7),r.stroke();for(let p=-2;p<=2;p++)r.fillStyle="#4a4e66",r.fillRect(x-.2,m+p*.09-.015,.4,.03)}for(let x of[12.6,17.8,26.4])for(let m of[6.1,13.5]){r.fillStyle="#14162a",r.fillRect(m,x,.4,.55),r.fillStyle="#3c405a";for(let p=0;p<4;p++)r.fillRect(m+.04,x+.07+p*.12,.32,.05)}r.lineWidth=.035;for(let x=0;x<26;x++){let m=a()*20,p=a()*28;r.strokeStyle="rgba(8,8,16,.4)",r.beginPath(),r.moveTo(m,p);for(let v=0;v<5;v++)r.lineTo(m+=(a()-.5)*.9,p+=(a()-.5)*.9);r.stroke()}r.strokeStyle="rgba(222,214,236,.30)";for(let x=0;x<60;x++){let m=a()*7,p=1.2+a()*3.4;r.lineWidth=.02+a()*.06,r.beginPath(),r.moveTo(9.7,1.9),r.quadraticCurveTo(9.7+Math.cos(m)*p*.5+a()-.5,2+Math.abs(Math.sin(m))*p*.5,9.7+Math.cos(m)*p,2+Math.abs(Math.sin(m))*p),r.stroke()}r.restore();let g=new Bi(e);return g.colorSpace=Ve,g.anisotropy=4,g.flipY=!1,{t:g,W:i,D:n,OX:o,OZ:l}}function bv(s){let e=document.createElement("canvas");e.width=Sp*10,e.height=bp*10;let i=e.getContext("2d"),n=Gi(21);i.fillStyle="#404040",i.fillRect(0,0,e.width,e.height);let r=(o,l,c,h)=>{i.save(),i.translate((o-ad)*10,(l-od)*10),i.scale(1,.6+n()*.8);let u=i.createRadialGradient(0,0,0,0,0,c*10);u.addColorStop(0,`rgba(255,255,255,${h})`),u.addColorStop(.7,`rgba(255,255,255,${h*.5})`),u.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=u,i.beginPath(),i.arc(0,0,c*10,0,7),i.fill(),i.restore()};for(let o=0;o<90;o++){let l=n()*32-6,c=n()*38-4,h=s.ground[Math.floor(c)]?.[Math.floor(l)]==="r";r(l,c,.5+n()*(h?1.7:.8),h?.85:.45)}for(let o=9;o<30;o+=.8)r(6.3,o,.5,.6),r(13.7,o,.5,.6);i.fillStyle="#000",i.fillRect((0-ad)*10,(10-od)*10,50,60);let a=new Bi(e);return a.flipY=!1,a.generateMipmaps=!1,a.minFilter=Oe,a}var wv=["#7d4a4a","#6a4456","#8a5a4c","#5b4a63","#74505c"],or="#b9b2ba";function Xl(s,t,e,i,n,r,a){let o=a??r()<.22,l=r()<.3;s.add(I(i+.16,n+.14,.12,.02),or,{p:[t,e,.03],shade:.3}),s.add(I(i,n,.06,.01),o?l?vv:Yl:Ql,{p:[t,e,.08],glow:o?.75:.03,shade:o?.3:.5,noInk:!0}),s.add(I(i,.05,.05,.01),or,{p:[t,e+.02,.12]}),s.add(I(.04,n,.04,.01),or,{p:[t,e,.115]}),s.add(I(i+.28,.08,.2,.02),"#cfc8cc",{p:[t,e-n/2-.08,.1]}),o&&r()<.5&&s.add(I(i*.3,n*.96,.02,.005),"#8d5b4a",{p:[t-i*.34,e,.115],noInk:!0})}function Ev(s){let t=new ri,e=Gi(s.seed),{w:i,d:n}=s,r=2.3,a=1.75,o=r+a*(s.floors-1),l=s.wall||wv[s.seed%5];t.add(I(i,o,n,.03),l,{p:[0,o/2,-n/2],shade:.35});for(let h=0;h<i*o*1.1;h++){let u=(e()-.5)*(i-.4),d=r+e()*(o-r-.2);t.add(I(.24,.09,.03,.01),new kt(l).offsetHSL(0,0,e()<.5?.05:-.05),{p:[u,d,.012],noInk:!0,shade:0})}let c=Math.max(1,Math.round(i/1.5));for(let h=1;h<s.floors;h++)for(let u=0;u<c;u++)Xl(t,(u+.5)*i/c-i/2,r+(h-.48)*a,.72,1.05,e);if(t.add(I(i+.1,.16,.22,.03),or,{p:[0,r,.06],shade:.4}),t.add(I(i+.16,.24,.34,.05),or,{p:[0,o,.08],shade:.4}),s.flat)t.add(I(i,.4,.24,.03),l,{p:[0,o+.24,-.06]}),t.add(I(i*.4,.7,n*.4,.05),"#54566b",{p:[i*.15,o+.3,-n*.5]});else{t.add(an([[-n/2-.1,0],[n/2+.1,0],[.1,1.15],[-.1,1.15]],i),"#3a3d55",{p:[0,o+.1,-n/2],r:[0,Math.PI/2,0],shade:.2});for(let h of[-1,1]){t.add(I(.5,1.5,.7,.04),l,{p:[h*(i/2-.32),o+.85,-n*.55]});for(let u of[-.16,.16])t.add(ee(.09,.11,.32,7),"#a5583f",{p:[h*(i/2-.32),o+1.75,-n*.55+u]})}}if(s.ground==="shop"){let h=s.color,u=i-1.3;t.add(I(i-.1,1.75,.16,.03),_a(h,.55),{p:[0,.88,.05]}),t.add(I(u-.1,1.05,.08,.02),s.lit?Yl:"#22304c",{p:[-.5,1.05,.13],glow:s.lit?.6:.05,shade:.35});for(let d=0;d<=2;d++)t.add(I(.07,1.1,.08,.01),h,{p:[-.5-u/2+.05+d*(u-.1)/2,1.05,.18]});if(t.add(I(.72,1.6,.1,.02),h,{p:[i/2-.62,.8,.14]}),t.add(I(.46,.85,.05,.01),s.lit?Yl:Ql,{p:[i/2-.62,1.05,.19],glow:s.lit?.5:.03}),t.add(I(i-.05,.5,.2,.03),h,{p:[0,1.98,.12]}),s.awning){let d=Math.round(i/.4);for(let f=0;f<d;f++)t.add(I(i/d,.05,.95,.01),f%2?"#d8d2d4":h,{p:[(f+.5)*i/d-i/2,1.62,.55],r:[.42,0,0]})}if(!s.lit)for(let d=0;d<9;d++)t.add(I(u-.12,.09,.05,.01),"#6e7286",{p:[-.5,.6+d*.115,.2],noInk:!0})}else if(s.ground==="door")t.add(I(1,1.9,.14,.03),or,{p:[i/2-.9,.95,.05]}),t.add(I(.72,1.6,.1,.02),s.color,{p:[i/2-.9,.82,.11]}),t.add(I(.5,.16,.05,.01),Yl,{p:[i/2-.9,1.72,.13],glow:.7}),t.add(ce(.04),"#e0b84f",{p:[i/2-.66,.8,.18]}),t.add(I(1.2,.14,.5,.02),"#9a96a4",{p:[i/2-.9,.07,.25]}),Xl(t,-i/2+.95,1.15,.95,1.1,e,s.lit),i>3.4&&Xl(t,.15,1.15,.8,1.1,e);else for(let h=0;h<c;h++)e()<.6&&Xl(t,(h+.5)*i/c-i/2,1.2,.7,1,e,!1);return t.add(ee(.05,.05,o,6),"#2c2f44",{p:[-i/2+.12,o/2,.1]}),e()<.6&&t.add(ce(.2,10,6),"#c9c9d2",{p:[i*.3,r+1.9,.22],s:[1,1,.4]}),t}function Tv(s){let e="#7c2733",i="#d9c9ad";s.add(I(11.8,4.1,3,.05),e,{p:[0,2.05,-1.5],shade:.4}),s.add(I(11.8+.3,.32,.5,.05),i,{p:[0,4.15,.05]}),s.add(I(11.8+.1,.55,.3,.04),"#1f2f63",{p:[0,2.32,.1]}),s.add(I(11.8+.2,.1,.36,.02),i,{p:[0,2.66,.1]}),s.add(I(11.8+.2,.1,.36,.02),i,{p:[0,1.98,.1]});for(let r=0;r<5;r++){let a=(r-2)*2.3;s.add(ar(.82,.13,14,Math.PI),i,{p:[a,2.95,.06]}),s.add(ee(.78,.78,.1,18),r%2?"#2b2140":"#8a5a86",{p:[a,2.95,0],r:[Math.PI/2,0,0],glow:r%2?.05:.45});for(let o=1;o<4;o++)s.add(I(.05,.8,.05,.01),i,{p:[a+Math.cos(o*Math.PI/4)*.4,2.95+Math.sin(o*Math.PI/4)*.4,.08],r:[0,0,o*Math.PI/4-Math.PI/2]});if(s.add(I(.3,1.95,.24,.03),e,{p:[a-1.15,.98,.08]}),s.add(I(.4,.16,.32,.03),i,{p:[a-1.15,.08,.08]}),s.add(I(1.9,1.85,.1,.02),r===2?"#0a0612":"#33203a",{p:[a,.95,.02],shade:.5}),r!==2)for(let o=0;o<6;o++)s.add(I(.04,1.7,.04,.01),"#6b6f86",{p:[a-.75+o*.3,.9,.1]})}s.add(I(.3,1.95,.24,.03),e,{p:[5.75,.98,.08]});let n=Gi(5);for(let r=0;r<34;r++){let a=(n()-.5)*5,o=n()*3.6;s.add(I(.05+n()*.05,1+n()*1.8,.03,.005),"#d9d2e6",{p:[a,o*.6+.5,.2+n()*.5],r:[(n()-.5)*.9,0,(n()-.5)*1.7],glow:.08,noInk:!0})}for(let[r,a,o]of[[-1.9,1.7,1],[1.7,2.3,.8],[2.6,1.1,1.1],[-2.8,2.5,.7],[.2,3.2,.9]])s.add(ce(.3*o,10,8),"#cfc4dc",{p:[r,a,.35],s:[1,1.7,.9],shade:.5}),s.add(ce(.2*o,8,6),"#c77dff",{p:[r,a-.12*o,.5],s:[.8,1.3,.6],glow:.4,noInk:!0});return s}var Av=(s,t,e,i,n,r,a='"Barlow Condensed", sans-serif',o=700)=>{s.font=`${o} ${n}px ${a}`,s.textAlign="center",s.textBaseline="middle",s.fillText(t,e,i,r)},$l=(s,t,e,i,n,r=.35,a)=>vp(t,e,(o,l,c)=>{o.fillStyle=i,o.fillRect(0,0,l,c),o.strokeStyle=n,o.globalAlpha=.5,o.lineWidth=c*.04,o.strokeRect(c*.1,c*.1,l-c*.2,c*.8),o.globalAlpha=1,o.fillStyle=n,Av(o,s,l/2,c*.54,c*.62,l*.9,a)},{glow:r,mat:o=>Mn({map:o,rim:0})}),Zl=(s,t,e,i,n=.24,r=.18,a=[Math.PI/2,0,0])=>{s.add(ee(n,n,r,14),"#14151f",{p:[t,e,i],r:a,shade:0}),s.add(ee(n*.55,n*.55,r+.03,10),"#8d92a6",{p:[t,e,i],r:a,shade:0})};function Mp(s,t,e={}){s.add(I(2.65,.4,1.12,.1),t,{p:[0,.42,0],shade:.4}),s.add(I(2.65*.97,.16,1.12*.98,.05),"#1a1c28",{p:[0,.24,0]}),s.add(I(1.55,.42,1.12*.92,.07,[.72,.86]),e.roof||t,{p:[-.12,.8,0],shade:.05}),s.add(I(1.18,.29,1.12*.94,.03,[.76,.93]),Ql,{p:[-.12,.78,0],shade:.4,glow:.04,noInk:!0}),s.add(I(1.57,.28,1.12*.74,.03,[.74,.92]),Ql,{p:[-.12,.775,0],shade:.4,glow:.04,noInk:!0});for(let r of[-.84,.84])for(let a of[-1.12/2+.05,1.12/2-.05])Zl(s,r,.24,a);for(let r of[-.36,.36])s.add(I(.06,.13,.24,.02),"#fff3d0",{p:[2.65/2-.02,.46,r],glow:e.lights?1:.12}),s.add(I(.06,.12,.22,.02),"#ff3b30",{p:[-2.65/2+.02,.48,r],glow:e.lights?.8:.15});s.add(I(.05,.12,.42,.01),"#e8e3c8",{p:[2.65/2+.01,.3,0]}),s.add(I(.05,.12,.42,.01),"#e0b23c",{p:[-2.65/2-.01,.34,0]}),s.add(I(.05,.05,.6,.01),"#0f1018",{p:[2.65/2+.01,.46,0]});for(let r of[-1,1])s.add(I(.12,.1,.1,.02),t,{p:[.5,.72,r*(1.12/2+.03)]}),s.add(I(.1,.03,.03,.005),"#9aa",{p:[-.1,.52,r*(1.12/2+.005)]}),s.add(I(.015,.34,.01,.002),_v,{p:[.16,.42,r*(1.12/2+.003)],noInk:!0})}var Rv=["#3f7f8c","#a8483f","#c9a24a"],Cv={car(s,t){s.at(0,0,0,t.d>t.w?-Math.PI/2:.05),Mp(s,Rv[t.color||0],{lights:t.color===2}),t.color===1&&s.add(I(.8,.03,.7,.01),"#12131d",{p:[.85,.63,.1],r:[.05,.3,.04]})},cab(s){s.at(0,0,0,.03);let t="#1d1f2d";s.add(I(2.7,.46,1.16,.13),t,{p:[0,.45,0]}),s.add(I(1.5,.52,1.06,.12,[.82,.88]),t,{p:[-.2,.9,0]}),s.add(I(1.16,.32,1.1,.03,[.84,.92]),"#2c4266",{p:[-.2,.87,0],noInk:!0,glow:.05}),s.add(I(1.52,.3,.86,.03,[.84,.92]),"#2c4266",{p:[-.2,.87,0],noInk:!0,glow:.05});for(let e of[-.85,.85])for(let i of[-.54,.54])Zl(s,e,.25,i);s.add(I(.14,.13,.5,.03),"#ffb02e",{p:[.2,1.2,0],glow:1});for(let e of[-.38,.38])s.add(ee(.1,.1,.06,10),"#fff3d0",{p:[1.34,.5,e],r:[0,0,Math.PI/2],glow:.9});s.add(I(.05,.26,.34,.03),"#a8adbd",{p:[1.36,.48,0]})},police(s,t){s.at(0,0,0,t.d>t.w?Math.PI/2-.12:0),Mp(s,"#dfe4ee",{lights:!0});for(let e of[-1,1])for(let i=0;i<8;i++)for(let n=0;n<2;n++)s.add(I(.29,.12,.012,.002),(i+n)%2?"#1d4fd0":"#e9e23a",{p:[-1.05+i*.29,.36+n*.12,e*.567],noInk:!0,shade:0,glow:.12});s.add(I(.2,.1,.8,.03),"#2f6bff",{p:[-.12,1.06,0],glow:1})},van(s,t){s.at(0,0,0,Math.PI/2+.06);let e="#2a3147",i="#3b4562";s.add(I(2.85,1.02,1.55,.12),e,{p:[0,.92,0],shade:.35}),s.add(I(.9,.62,1.5,.12),i,{p:[1.02,.74,0]}),s.add(I(.1,.36,1.2,.03),"#7fc4e8",{p:[1.4,1.14,0],glow:.2}),s.add(I(2.6,.14,1.58,.03),"#ffb02e",{p:[-.1,.62,0],shade:0,glow:.12}),s.add(I(2.3,.1,1.2,.03),i,{p:[-.2,1.48,0]});for(let n of[-.85,.95])for(let r of[-.72,.72])Zl(s,n,.32,r,.32,.24);s.add(I(.12,.26,1.5,.04),"#12141f",{p:[1.46,.42,0]});for(let n of[-.55,.55])s.add(I(.08,.16,.26,.02),"#fff",{p:[1.46,.72,n],glow:1});for(let n of[-.5,.5])s.add(I(.16,.1,.3,.02),"#ffb02e",{p:[.7,1.56,n],glow:1});for(let n=0;n<3;n++)s.add(I(.5,.04,.8,.01),"#1a1f30",{p:[-.9+n*.62,1.54,0]})},bus(s){s.at(0,0,0,.035);let t="#c22b32",e="#8f1f2b",i=5.8;s.add(I(i,1.62,2.75,.12),t,{p:[0,.83,0],shade:.45}),s.add(I(i*.98,1.3,.12,.03),"#23263a",{p:[0,.78,1.36]});for(let[n,r]of[[-.78,.62],[.42,.62]]){s.add(I(i*.94,.03,r+.16,.01),"#e6dfd2",{p:[0,1.645,n],shade:0});for(let a=0;a<6;a++)if(!(n>0&&a===5)&&(s.add(I(.78,.035,r,.01),(a*3+(n>0?1:0))%7===2?"#090b14":"#2a4468",{p:[-2.25+a*.9,1.66,n],shade:0,glow:.08,noInk:!0}),(a*5+(n>0?2:0))%4===1))for(let o of[.4,1.3,2.3])s.add(I(.5,.012,.02,.002),"#a8c4e0",{p:[-2.25+a*.9,1.682,n],r:[0,o,0],noInk:!0})}s.add(I(3,.03,.4,.01),"#f0c64a",{p:[-.6,1.645,-.16],shade:0,glow:.08}),s.add(I(.8,.04,.85,.01),e,{p:[2.25,1.65,.5],shade:0});for(let n of[-1.8,1.7])for(let r of[.42,1.24])Zl(s,n,r,1.5,.36,.26,[0,0,Math.PI/2*0]);for(let n of[-1.8,1.7])s.add(I(.14,1.1,.14,.03),"#4a4e64",{p:[n,.83,1.46]});s.add(I(3,.16,.14,.03),"#5b6078",{p:[0,1,1.47]}),s.add(ee(.12,.12,1.2,8),"#7a5a4a",{p:[.2,.5,1.48],r:[0,0,Math.PI/2]}),s.add(I(.9,.4,.2,.04),"#3a3e55",{p:[.3,.75,1.48]}),s.add(I(.06,1.3,2.3,.02),"#1b2036",{p:[2.9,.82,-.1]}),s.add(I(.07,.4,.3,.01),"#ffdf8a",{p:[2.92,.4,1],glow:.8}),s.add(I(.07,.4,.3,.01),"#ffdf8a",{p:[2.92,1.25,1],glow:.1});for(let[n,r,a]of[[-2.2,-1.5,.4],[.7,-1.52,1.2],[2.3,-1.5,2]])s.add(Ri(.16),"#2a2d40",{p:[n,.1,r],r:[a,a,0]})},statue(s){let t="#7c8494",e="#8f98a8";s.add(I(1.9,.24,1,.05),"#6c7080",{p:[0,.12,0]}),s.add(I(1.25,.9,.86,.06,[.9,.9]),t,{p:[0,.66,0],shade:.4}),s.add(I(1.3,.12,.9,.03),e,{p:[0,1.14,0]}),s.add(I(.6,.3,.02,.01),"#b08a4a",{p:[0,.68,.42]}),s.add(I(.5,.95,.42,.1,[.72,.8]),t,{p:[0,1.65,0],shade:.45}),s.add(I(.56,.4,.36,.1),e,{p:[0,2.12,0]}),s.add(ce(.17,10,8),e,{p:[.02,2.5,.03]}),s.add(I(.4,.07,.3,.02),t,{p:[.02,2.6,.06]}),s.add(Ne(.085,.5),t,{p:[.36,2.42,.05],r:[0,0,-.5]}),s.add(I(.2,.26,.2,.03),"#c9a25a",{p:[.55,2.86,.05],glow:.05}),s.add(Ne(.08,.3),t,{p:[-.33,1.95,.05],r:[0,0,.3]}),s.add(I(.66,1.05,.12,.05,[.75,1]),"#6b7383",{p:[0,1.68,-.24]});for(let i of[-.85,.85])s.add(ee(.03,.03,.02,6),"#c9c",{p:[i,.26,.4]})},planter(s,t){let e=t.w-.12,i=t.d-.14;s.add(I(e,.5,i,.05,[1,1]),"#8b8795",{p:[0,.25,0],shade:.35}),s.add(I(e-.1,.05,i-.1,.01),"#2a2430",{p:[0,.5,0]});let n=Gi(t.x*7+t.z);for(let r=0;r<t.w*6;r++)s.add(Ri(.17+n()*.1),["#33573f","#3d6647","#2b4a3c"][r%3],{p:[(n()-.5)*(e-.3),.6+n()*.12,(n()-.5)*(i-.3)],r:[n()*3,n()*3,0]});for(let r=0;r<t.w*3;r++)s.add(ce(.045,6,5),"#e9a3b8",{p:[(n()-.5)*(e-.3),.82,(n()-.5)*(i-.3)]})},bench(s,t){s.at(0,0,0,t.rot?Math.PI:0);for(let e of[-.36,.36])s.add(I(.07,.62,.4,.02),"#2a2d40",{p:[e,.31,0]});for(let e=0;e<3;e++)s.add(I(.94,.045,.11,.01),"#8a5a3c",{p:[0,.38,-.08+e*.14]});for(let e=0;e<2;e++)s.add(I(.94,.11,.045,.01),"#8a5a3c",{p:[0,.5+e*.14,-.18]})},phonebox(s){let t="#c62a33";s.add(I(.84,.14,.84,.02),"#5a1720",{p:[0,.07,0]}),s.add(I(.78,1.72,.78,.03),"#ffd9a8",{p:[0,.98,0],glow:.5,shade:.5});for(let e of[-.37,.37])for(let i of[-.37,.37])s.add(I(.12,1.8,.12,.02),t,{p:[e,1,i]});for(let e=0;e<6;e++)s.add(I(.8,.045,.8,.005),t,{p:[0,.42+e*.24,0]});for(let e of[0,1])s.add(I(e?.8:.045,1.5,e?.045:.8,.005),t,{p:[0,1,0]});s.add(I(.8,.3,.8,.02),t,{p:[0,.26,0]}),s.add(I(.88,.26,.88,.03),t,{p:[0,1.92,0]}),s.add(I(.6,.13,.9,.01),"#fff0cf",{p:[0,1.92,0],glow:.9}),s.add(I(.9,.13,.6,.01),"#fff0cf",{p:[0,1.92,0],glow:.9}),s.add(I(.8,.16,.8,.06,[.6,.6]),t,{p:[0,2.12,0]})},pillarbox(s){let t="#c62a33";s.add(ee(.3,.32,.14,14),"#14151f",{p:[0,.07,0]}),s.add(ee(.27,.27,.78,14),t,{p:[0,.52,0]}),s.add(ee(.31,.31,.08,14),t,{p:[0,.92,0]}),s.add(ce(.28,14,8),t,{p:[0,.94,0],s:[1,.5,1]}),s.add(I(.26,.05,.06,.01),"#12131c",{p:[0,.78,.25]}),s.add(I(.16,.12,.04,.01),"#f2ead6",{p:[0,.62,.265]})},bins(s,t){for(let[e,i]of[[-.24,"#2f5f4a"],[.24,"#3b3f55"]])s.add(I(.42,.66,.5,.04,[1.1,1.1]),i,{p:[e,.38,0],shade:.4}),s.add(I(.48,.09,.58,.03),_a(i,1.4),{p:[e,.76,0],r:[-.05,0,e>0?.12:0]});s.add(Ri(.17,1),"#14151f",{p:[.02,.14,.38]}),s.add(Ri(.13,1),"#1c1d2b",{p:[-.28,.1,.4]})},barrier(s,t){let e=t.w-.1;s.add(an([[-.3,0],[.3,0],[.24,.16],[.1,.34],[.08,.72],[-.08,.72],[-.1,.34],[-.24,.16]],e),"#a9a6b0",{r:[0,Math.PI/2,0],shade:.35});for(let i=0;i<Math.round(e/.36);i++)s.add(I(.17,.2,.19,.01),i%2?"#e8e2dc":"#e0522f",{p:[-e/2+.2+i*.36,.55,0],shade:0,noInk:!0});for(let i of[-1,1])s.add(ce(.07,8,6),"#ffb02e",{p:[i*(e/2-.15),.79,0],glow:1})},crates(s,t){let e=t.h>1,i="#a5774a",n=(r,a,o,l,c)=>{s.add(I(l,l,l,.02),i,{p:[r,a,o],r:[0,c,0],shade:.4});for(let h of[-1,1])s.add(I(l+.04,.08,l+.04,.01),"#7c5636",{p:[r,a+h*(l/2-.05),o],r:[0,c,0]})};n(-.12,.34,.05,.66,.1),s.add(I(.3,.5,.5,.02),"#8d6a46",{p:[.36,.25,-.05]}),e?(n(0,.97,0,.58,-.25),s.add(I(.8,.06,.8,.01),"#4e7f8f",{p:[0,1.3,0],r:[0,.1,0]})):n(.1,.76,-.1,.24,.5)},skip(s){s.at(0,0,0,0),s.add(I(.9,.75,1.75,.03,[1.04,1.1]),"#c98b2c",{p:[0,.42,0],shade:.45}),s.add(I(.98,.09,1.95,.02),"#e0a33c",{p:[0,.82,0]}),s.add(I(.82,.06,1.75,.01),"#2b2430",{p:[0,.85,0]});let t=Gi(4);for(let e=0;e<12;e++)s.add(e%3?Ri(.13+t()*.12):I(.1,.08,.7,.01),["#6e6a78","#8a5a4c","#a5774a"][e%3],{p:[(t()-.5)*.6,.92+t()*.08,(t()-.5)*1.4],r:[t()*.4,t()*3,t()*.4]});for(let e of[-.5,0,.5])s.add(I(.98,.6,.06,.01),"#b0761f",{p:[0,.44,e]})},shelter(s){s.at(0,0,0,0);for(let t of[-.45,.45])s.add(I(.07,1.8,.07,.01),"#4a4f68",{p:[.4,.9,t]});s.add(I(.9,.09,1.1,.03),"#5a607c",{p:[.04,1.84,0]}),s.add(I(.5,.04,.7,.01),"#e8f4ff",{p:[.04,1.78,0],glow:1}),s.add(I(.05,1.35,.84,.01),"#9fdcff",{p:[.4,1.02,0],glow:.4,shade:.5}),s.add(I(.3,.06,.84,.01),"#c9442f",{p:[.2,.46,0]}),s.add(I(.1,1.9,.1,.01),"#3a3e55",{p:[-.42,.95,-.48]}),s.add(ee(.2,.2,.05,14),"#d8323c",{p:[-.42,1.98,-.48],r:[Math.PI/2,0,0],glow:.5})},shelf(s){s.add(I(.7,1.36,1.8,.03),"#d8d4cc",{p:[0,.68,0],shade:.4});let t=Gi(9),e=["#d8443c","#e8b23c","#4a8fd0","#58a864","#e8e2dc","#a85cb0","#e87f3c"];for(let i of[-1,1])for(let n=0;n<3;n++)for(let r=0;r<9;r++)t()<.86&&s.add(I(.1,.18+t()*.12,.15,.01),e[Math.floor(t()*7)],{p:[i*.36,.28+n*.42,-.78+r*.195],shade:.1,noInk:!0,glow:.05});for(let i=0;i<7;i++)s.add(I(.22,.14,.2,.01),e[i],{p:[(t()-.5)*.3,1.43,-.75+i*.25],r:[0,t(),0],noInk:!0})},counter(s){s.add(I(.72,.72,1.85,.03),"#7c5a48",{p:[-.05,.36,0],shade:.4}),s.add(I(.8,.07,1.92,.02),"#d6d0c6",{p:[-.05,.75,0]}),s.add(I(.36,.26,.4,.03),"#2b2f42",{p:[-.05,.92,.35]}),s.add(I(.03,.16,.26,.01),"#7dffb0",{p:[.15,.98,.35],glow:1});for(let t=0;t<4;t++)s.add(ee(.06,.06,.18,8),["#e8b23c","#d8443c","#58a864","#4a8fd0"][t],{p:[.05,.88,-.2-t*.17]})},freezer(s){s.add(I(.88,.62,.82,.05),"#e4e8f0",{p:[0,.33,0],shade:.35}),s.add(I(.74,.05,.68,.01),"#a8e6ff",{p:[0,.65,0],glow:.9}),s.add(I(.8,.14,.02,.01),"#d8443c",{p:[0,.42,.415]})},silk(s,t){let e=Gi(t.x*3+t.z),i=t.h>1;for(let n=0;n<5*t.w*t.d;n++)s.add(ce(.26+e()*.2,9,7),["#cfc4dc","#bfb2d0","#ddd4e6"][n%3],{p:[(e()-.5)*(t.w-.35),(i?.7:.25)*e()+.2,(e()-.5)*(t.d-.35)],s:[1,1.2+e()*.7,1],shade:.5});for(let n=0;n<4*t.w*t.d;n++)s.add(ce(.12,7,6),"#c77dff",{p:[(e()-.5)*(t.w-.3),.35+e()*(i?.9:.35),(e()-.5)*(t.d-.2)],glow:.55,noInk:!0})}};function wp(s){let t=new pe,e={group:t,props:[],houses:[],glows:[],tops:[]};ze.uGrid.value.set(s.w,s.h),ze.uLight.value=yp(yv,12),ze.uSpots.value=yp(Mv,12),ze.uWet.value=bv(s);let i=Sv(s);Ie.ground=Mn({map:i.t,ground:!0});let n=new ui(i.W,i.D);n.rotateX(-Math.PI/2),n.translate(i.W/2-i.OX,0,i.D/2-i.OZ),n.setAttribute("glow",new Vt([0,0,0,0],1));let r=n.attributes.uv;for(let p=0;p<r.count;p++)r.setY(p,1-r.getY(p));let a=new Yt(n,Ie.ground);a.receiveShadow=!0,t.add(a);let o=new Yt(new ui(200,200).rotateX(-Math.PI/2),new di({color:724508}));o.position.set(10,-.03,14),t.add(o);let l=new ri,c=(p,v,M,y)=>{let T=Math.hypot(M-p,y-v),b=Math.round(T);for(let _=0;_<b;_++){let w=(_+.5)/b;l.add(I(p===M?.16:T/b-.02,.1,p===M?T/b-.02:.16,.02),_%2?"#8f92a4":"#9a9daf",{p:[p+(M-p)*w,.03,v+(y-v)*w],noInk:!0})}};c(6,9,6,34),c(14,9,14,34),c(-6,7,26,7),c(-6,9,6,9),c(14,9,16,9),c(16,9,26,9);for(let p of ld){let v=p.x,M=p.z,y=v<10?1:-1,T="#262a3e";l.add(ee(.13,.17,.4,8),T,{p:[v,.2,M]}),l.add(ee(.05,.075,3.1,8),T,{p:[v,1.75,M]}),l.add(ar(.3,.035,10,Math.PI/2),T,{p:[v+y*.3,3.2,M],r:[0,y>0?0:Math.PI,Math.PI/2]}),l.add(ee(.07,.2,.18,8),T,{p:[v+y*.33,3.45,M]}),l.add(ce(.13,10,8),p.off?"#3a3e55":"#ffe2b0",{p:[v+y*.33,3.32,M],glow:p.off?0:2,noInk:!0}),p.off||e.glows.push({p:[v+y*.33,3.3,M],c:p.c,s:3.2,k:.75})}for(let[p,v]of[[5.8,22.8],[14.2,25.1]]){for(let M=0;M<6;M++)l.add(ee(.05,.05,.32,8),M%2?"#14151f":"#e8e6ea",{p:[p,.16+M*.32,v],shade:0});l.add(ce(.17,12,9),"#ffab2e",{p:[p,2.08,v],glow:1.3}),e.glows.push({p:[p,2.08,v],c:"#ff9a2e",s:1.3,k:.55,blink:1})}let h=1.5;for(let p of s.walls){let v=p.side==="e",M=v?p.x+1:p.x+.5,y=v?p.z+.5:p.z+1;if(l.at(M,0,y,v?Math.PI/2:0),p.kind==="brick"){l.add(I(1.02,1.5,.2,.02),"#7d4a4a",{p:[0,.75,0],shade:.4}),l.add(I(1.06,.09,.28,.02),"#a8a2aa",{p:[0,1.53,0]});let T=Gi(p.z*9);for(let b=0;b<9;b++)for(let _ of[-1,1])l.add(I(.2,.08,.02,.005),T()<.5?"#935a58":"#66393d",{p:[(T()-.5)*.8,.15+T()*1.2,_*.1],noInk:!0,shade:0})}else if(p.kind==="wall")l.add(I(1.02,h,.18,.02),"#2f6470",{p:[0,h/2,0],shade:.35}),l.add(I(1.02,.04,.18,.005),"#0c1220",{p:[0,h+.01,0],shade:0,noInk:!0});else{l.add(I(1.02,.6,.18,.02),"#2f6470",{p:[0,.3,0],shade:.35}),l.add(I(1.02,.07,.26,.02),"#d6d0c6",{p:[0,.62,0]});for(let T of[-.48,.48])l.add(I(.07,.9,.12,.01),"#d6d0c6",{p:[T,1.05,0]});if(l.add(I(1.02,.08,.16,.01),"#0c1220",{p:[0,h,0],shade:0}),(p.x+p.z)%3)for(let T of[.5,-.7])l.add(an([[-.4,-.38],[-.1,-.38],[-.38,.1+T*.2]],.015),"#bfe8ff",{p:[(T>0,0),1.02,0],r:[0,T>0?0:Math.PI,0],glow:.25,noInk:!0})}}l.at(0,0,0);for(let p of[12,13])l.add(I(.2,h,.1,.01),"#d6d0c6",{p:[5,h/2,p]});for(let p of[2,3])l.add(I(.1,h,.2,.01),"#d6d0c6",{p:[p,h/2,10]});l.add(I(.12,h,6,.02),"#2f6470",{p:[-.02,h/2,13]}),l.add(I(.13,.04,6,.005),"#0c1220",{p:[-.02,h+.01,13],noInk:!0}),l.add(I(.7,.05,1.6,.01),"#8a3f3f",{p:[.5,.03,14.6]});for(let p=0;p<5;p++)l.add(I(.24,.2,.2,.01),["#e8b23c","#4a8fd0","#d8443c","#58a864","#e8e2dc"][p],{p:[.3+p%2*.3,.12+(p>2?.2:0),15-p*.22]});let u=Gi(99);for(let p=0;p<70;p++){let v=u()*20,M=u()*28,y=s.ground[Math.floor(M)][Math.floor(v)];y==="#"||y==="i"||l.add(I(.14+u()*.1,.012,.1+u()*.08,.002),u()<.7?"#c9c5cf":"#d8a05c",{p:[v,.02,M],r:[0,u()*7,0],noInk:!0,shade:0})}for(let[p,v]of[[6.5,23.4],[13.6,22.6],[10.5,22.2],[16.4,9.3]])l.add(ee(.03,.15,.42,9),"#f0642c",{p:[p,.23,v]}),l.add(ee(.085,.11,.1,9),"#f4eee8",{p:[p,.27,v],noInk:!0}),l.add(I(.36,.04,.36,.01),"#d2501f",{p:[p,.02,v]});t.add(l.mesh()),s.props.forEach((p,v)=>{let M=new ri;Cv[p.kind](M,p);let y=M.mesh();y.position.set(p.x+p.w/2,0,p.z+p.d/2),t.add(y),e.props[v]=y}),e.glows.push({p:[4.5,1.3,6.5],c:"#ff8a5a",s:2.4,k:.25},{p:[9.6,1.3,1.6],c:"#c77dff",s:5.5,k:.38,breathe:1},{p:[15.5,1.7,11.5],c:"#cfeaff",s:1.8,k:.3});let d=$l("S.A.F.E.",1.3,.42,"#2a3147","#f4f0e8",.4,'"Saira Stencil One", sans-serif');d.position.set(11.98-.76,1.05,26.55),d.rotation.y=-Math.PI/2+.06,t.add(d);let f=d.clone();f.position.set(12.02+.76,1.05,26.5),f.rotation.y=Math.PI/2+.06,t.add(f);let g=$l("BELLWETHER NEWS",4.4,.42,"#173a44","#bff0ff",1);g.position.set(5.14,1.42,12.9),g.rotation.y=Math.PI/2,t.add(g),e.glows.push({p:[5.4,1.4,12.9],c:"#8fe0ff",s:4.5,k:.2});let x=(p,v,M,y,T=[y])=>{let b=new pe,_=p.kind==="station"?Tv(new ri):Ev(p),w=_.mesh();if(b.add(w),b.position.set(v,0,M),b.rotation.y=[0,Math.PI/2,Math.PI,-Math.PI/2][y],t.add(b),p.sign){let D=$l(p.sign,Math.min(p.w-.5,p.sign.length*.3+.5),.36,p.signBg||_a(p.color,.8),p.signFg||"#f6ead2",p.glow??.3,p.font);D.position.set(0,p.signY||1.98,.235+(p.kind?.03:0)),w.add(D)}if(p.neon){let D=$l(p.neon,1.5,.42,"#1b0f24",p.neonC,1.5);D.position.set(0,2.75,.3),w.add(D);let B=new L(0,2.75,.6).applyEuler(b.rotation).add(b.position);e.glows.push({p:[B.x,B.y,B.z],c:p.neonC,s:3,k:.4,house:e.houses.length})}let C=new ri;C.add(I(p.w,.5,p.d,.02),p.wall||"#4a3f55",{p:[0,.25,-p.d/2],shade:.3}),C.add(I(p.w-.06,.03,p.d-.06,.005),"#171b31",{p:[0,.51,-p.d/2],shade:0,noInk:!0});let A=C.mesh();A.visible=!1,b.add(A),e.houses.push({full:w,stub:A,faces:T.map(D=>[[0,1],[1,0],[0,-1],[-1,0]][D]),x:v,z:M})};x({kind:"station",w:11.8,d:3,wall:"#5c1f2a",sign:"BELLWETHER STATION",signBg:"#1f2f63",signFg:"#f4f0e8",signY:2.32,glow:.7},10,1,0),x({w:4,d:4,floors:3,seed:11,ground:"shop",color:"#2d6b56",lit:!0,sign:"THE LANTERN",font:"Georgia, serif"},4,18,1),x({w:4,d:4,floors:3,seed:12,ground:"shop",color:"#7a2f55",lit:!0,awning:!0,sign:"NIGHT CAFE",neon:"OPEN LATE",neonC:"#ff5f9f"},4,22,1),x({w:4,d:4,floors:2,seed:13,ground:"door",color:"#3f5f8f",lit:!0},4,26,1),x({w:4,d:4,floors:3,seed:14,ground:"shop",color:"#4a4f77",sign:"HARDWARE"},4,30,1),x({w:2.9,d:3,floors:3,seed:21,ground:"door",color:"#6b2f3a"},3,3.5,1,[1]),x({w:1.9,d:4,floors:2,seed:22,ground:"plain",color:"#444"},2,6,1,[1]),x({w:2.9,d:3,floors:3,seed:23,ground:"door",color:"#2f5f4a",lit:!0},17,3.5,3),x({w:1.9,d:4,floors:2,seed:24,ground:"plain",color:"#444"},18,6,3),x({w:7,d:2,floors:3,seed:31,ground:"shop",color:"#8a5a2c",sign:"PAWNBROKER",awning:!0},16,18.5,3,[3,1]),x({w:4,d:4,floors:3,seed:33,ground:"shop",color:"#2f6b4a",lit:!0,sign:"LAUNDERETTE",neon:"24 HOURS",neonC:"#7dffb0"},16,26,3),x({w:4,d:4,floors:2,seed:34,ground:"door",color:"#6b3f2f"},16,30,3),x({w:6,d:4,floors:3,seed:41,ground:"plain",color:"#444",flat:!0,wall:"#4c4a60"},20.1,12,3),x({w:7,d:4,floors:2,seed:42,ground:"plain",color:"#444",flat:!0,wall:"#564a58"},20.1,18.6,3),x({w:5,d:4,floors:3,seed:43,ground:"plain",color:"#444"},20.1,25,3),x({w:6,d:5,floors:3,seed:51,ground:"shop",color:"#55456b",sign:"BOOKS"},-3,5.6,0),x({w:6,d:5,floors:3,seed:52,ground:"plain",color:"#444"},23.2,5.6,0);let m=new ri;return m.add(I(4,1.5,.2,.02),"#7d4a4a",{p:[18,.75,24],shade:.4}),m.add(I(4.05,.09,.28,.02),"#a8a2aa",{p:[18,1.53,24]}),m.add(I(.2,1.5,.2,.02),"#7d4a4a",{p:[16,.75,24]}),t.add(m.mesh()),e}var fs={id:"street",name:"Bellwether Street",w:20,h:28,ground:["####################","####pppppppppppp####","####pppppppppppp####","###pppppppppppppp###","###pppppppppppppp###","##pppppppppppppppp##","##pppppppppppppppp##","rrrrrrrrrrrrrrrrrrrr","rrrrrrrrrrrrrrrrrrrr","pppppprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrppyyyy","####pprrrrrrrrppyyyy","####pprrrrrrrrpp####","####pprrrrrrrrpp####","####pprrrrrrrrpp####","####pprrrrrrrrpp####"],walls:[...[0,1,3,4].map(s=>({x:s,z:9,side:"s",kind:s===0||s===4?"wall":"window"})),{x:4,z:10,side:"e",kind:"window"},{x:4,z:11,side:"e",kind:"window"},{x:4,z:13,side:"e",kind:"window"},{x:4,z:14,side:"e",kind:"window"},{x:4,z:15,side:"e",kind:"wall"},...[9,10,11,13,14].map(s=>({x:15,z:s,side:"e",kind:"brick"}))],props:[{kind:"bus",x:7,z:13,w:6,d:3,h:1.7,top:!0},{kind:"van",x:11,z:25,w:2,d:3,h:1.6,top:!0},{kind:"statue",x:9,z:5,w:2,d:1,h:2.4},{kind:"planter",x:5,z:4,w:2,d:1,h:.7,low:!0},{kind:"planter",x:13,z:4,w:2,d:1,h:.7,low:!0},{kind:"planter",x:7,z:6,w:1,d:1,h:.7,low:!0},{kind:"planter",x:12,z:6,w:1,d:1,h:.7,low:!0},{kind:"bench",x:7,z:3,w:1,d:1,h:.6,low:!0},{kind:"bench",x:12,z:3,w:1,d:1,h:.6,low:!0,rot:1},{kind:"phonebox",x:4,z:6,w:1,d:1,h:2},{kind:"cab",x:2,z:8,w:3,d:1,h:.95},{kind:"car",x:15,z:7,w:3,d:1,h:.9,color:1},{kind:"car",x:6,z:9,w:1,d:3,h:.9,color:0},{kind:"police",x:12,z:18,w:1,d:3,h:.95},{kind:"car",x:7,z:18,w:3,d:1,h:.9,color:2},{kind:"shelter",x:15,z:11,w:1,d:1,h:1.9,side:"w"},{kind:"pillarbox",x:5,z:18,w:1,d:1,h:1},{kind:"bins",x:14,z:16,w:1,d:1,h:.8,low:!0},{kind:"bins",x:4,z:21,w:1,d:1,h:.8,low:!0},{kind:"barrier",x:8,z:22,w:2,d:1,h:.7,low:!0},{kind:"barrier",x:11,z:22,w:2,d:1,h:.7,low:!0},{kind:"barrier",x:10,z:10,w:2,d:1,h:.7,low:!0},{kind:"crates",x:13,z:11,w:1,d:1,h:.8,low:!0},{kind:"crates",x:17,z:13,w:1,d:1,h:.8,low:!0},{kind:"crates",x:19,z:10,w:1,d:1,h:1.4},{kind:"skip",x:17,z:10,w:1,d:2,h:.9},{kind:"crates",x:18,z:18,w:1,d:1,h:.8,low:!0},{kind:"crates",x:17,z:22,w:1,d:1,h:.8,low:!0},{kind:"shelf",x:1,z:12,w:1,d:2,h:1.4},{kind:"shelf",x:3,z:13,w:1,d:2,h:1.4},{kind:"counter",x:0,z:10,w:1,d:2,h:.75,low:!0},{kind:"freezer",x:3,z:10,w:1,d:1,h:.7,low:!0},{kind:"silk",x:8,z:1,w:1,d:2,h:.7},{kind:"silk",x:11,z:1,w:1,d:2,h:.7},{kind:"silk",x:9,z:1,w:2,d:1,h:1.4}],start:[[8,25],[9,26],[7,26],[9,24]],exit:[9,27],nest:[9,2],pods:[{at:[[[8,11],[10,9],[11,11]],[[8,11],[9,9],[12,9]]],who:["grub","grub","duster"]},{at:[[[17,12],[18,14]],[[2,13],[2,11]]],who:["duster","duster"]},{at:[[[6,6],[8,7]],[[13,5],[11,7]]],who:["atlas","duster"]},{at:[[[8,4],[11,4]]],who:["grub","grub"],guard:!0}],civilians:[[0,13],[18,9],[3,6],[14,9],[16,14],[5,16]],civilianCount:3};var Kt={sight:10,eye:1.2,halfCover:20,fullCover:40,braceBonus:20,highGround:15,highStep:1,flankCrit:40,mothFlankCrit:15,dialledIn:15,reaction:.75,bleedTurns:3,hearing:12,drift:3,minHit:5,maxHit:100,nestEvery:3,nestLimit:4,barrierTurns:2,thumpRadius:2.3,fragRadius:1.9,arcJump:3.6};var ps=[[0,-1],[1,0],[0,1],[-1,0]],Iv={wall:9,brick:1.6,window:.7},Lv=.5,cd=1.15,va=class s{constructor(t,e){this.level=t,this.w=t.w,this.h=t.h,this.f=e||s.fresh(t)}static fresh(t){let e=t.w*t.h,i={block:Array(e).fill(0),stand:Array(e).fill(0),east:Array(e).fill(0),south:Array(e).fill(0),gone:[]};t.ground.forEach((n,r)=>[...n].forEach((a,o)=>{if(a==="#"){let l=r*t.w+o;i.block[l]=9,i.stand[l]=-1}}));for(let n of t.walls)(n.side==="e"?i.east:i.south)[n.z*t.w+n.x]=Iv[n.kind];for(let n of t.props)for(let r=n.z;r<n.z+n.d;r++)for(let a=n.x;a<n.x+n.w;a++){let o=r*t.w+a;i.block[o]=n.h,i.stand[o]=n.top?n.h:-1}return i}i(t,e){return e*this.w+t}inside(t,e){return t>=0&&e>=0&&t<this.w&&e<this.h}standAt(t,e){return this.inside(t,e)?this.f.stand[this.i(t,e)]:-1}propAt(t,e){return this.level.props.findIndex((n,r)=>!this.f.gone.includes(r)&&t>=n.x&&t<n.x+n.w&&e>=n.z&&e<n.z+n.d)}wall(t,e,i){return i===0?e>0?this.f.south[this.i(t,e-1)]:9:i===1?this.f.east[this.i(t,e)]:i===2?this.f.south[this.i(t,e)]:t>0?this.f.east[this.i(t-1,e)]:9}shelter(t,e,i){let[n,r]=ps[i],a=Math.max(0,this.standAt(t,e)),o=t+n,l=e+r,c=this.wall(t,e,i),h=this.inside(o,l)?this.f.block[this.i(o,l)]:9;return Math.max(c,h)-a}covers(t,e){return ps.map((i,n)=>{let r=this.shelter(t,e,n);return r>=cd?2:r>=Lv?1:0})}coverFrom(t,e,i,n){let r=i-t,a=n-e,o=Math.hypot(r,a)||1,l=0;return this.covers(t,e).forEach((c,h)=>{c>l&&(r*ps[h][0]+a*ps[h][1])/o>.3&&(l=c)}),l}clear(t,e,i,n){if(e>n||e===n&&t>i)return this.clear(i,n,t,e);let r=this.f,a=Math.max(0,this.standAt(t,e))+Kt.eye,o=Math.max(0,this.standAt(i,n))+Kt.eye,l=i-t,c=n-e,h=Math.sign(l),u=Math.sign(c),d=Math.abs(l),f=Math.abs(c),g=_=>a+(o-a)*_,x=(_,w,C)=>r.east[this.i(h>0?_:_-1,w)]<=g(C)+.02,m=(_,w,C)=>r.south[this.i(_,u>0?w:w-1)]<=g(C)+.02,p=(_,w,C)=>r.block[this.i(_,w)]<=g(C)+.02,v=t,M=e,y=0,T=0,b=0;for(;y<d||T<f;){let _=d?(y+.5)/d:9,w=f?(T+.5)/f:9;if(Math.abs(_-w)<1e-9){let A=x(v,M,_)&&p(v+h,M,_)&&m(v+h,M,_),D=m(v,M,_)&&p(v,M+u,_)&&x(v,M+u,_);if(!A&&!D)return!1;v+=h,M+=u,y++,T++,b=_}else if(_<w){if(!x(v,M,_))return!1;v+=h,y++,b=_}else{if(!m(v,M,w))return!1;M+=u,T++,b=w}if(v===i&&M===n)return!0;let C=Math.min(d?(y+.5)/d:9,f?(T+.5)/f:9);if(!p(v,M,(b+C)/2))return!1}return!0}leans(t,e){let i=[[t,e]],n=this.standAt(t,e);for(let r=0;r<4;r++)if(!(this.shelter(t,e,r)<cd))for(let a of[(r+1)%4,(r+3)%4]){let o=t+ps[a][0],l=e+ps[a][1];this.wall(t,e,a)<cd&&this.standAt(o,l)>=0&&Math.abs(this.standAt(o,l)-n)<.4&&i.push([o,l])}return i}sees(t,e,i,n,r=Kt.sight){if(Math.hypot(t-i,e-n)>r+.01)return!1;if(this.clear(t,e,i,n))return!0;let a=this.leans(t,e),o=this.leans(i,n);return a.some(l=>o.some(c=>this.clear(l[0],l[1],c[0],c[1])))}look(t,e,i,n=Kt.sight){let r=this.leans(t,e),a=Math.ceil(n);for(let o=Math.max(0,e-a);o<=Math.min(this.h-1,e+a);o++)for(let l=Math.max(0,t-a);l<=Math.min(this.w-1,t+a);l++){let c=this.i(l,o);!i[c]&&Math.hypot(l-t,o-e)<=n+.01&&r.some(h=>this.clear(h[0],h[1],l,o))&&(i[c]=1)}return i}step(t,e,i,n,r={}){let a=t+i,o=e+n;if(!this.inside(a,o))return 0;let l=this.standAt(a,o),c=0;if(l<0){let d=r.smashes?this.propAt(a,o):-1;if(d<0||!this.level.props[d].low)return 0;l=0,c=.5}let h=Math.max(0,this.standAt(t,e));if(l-h>.4&&!r.climbs)return 0;if(i&&n)return Math.abs(l-h)>.4||!this.step(t,e,i,0,{climbs:r.climbs})||!this.step(t,e,0,n,{climbs:r.climbs})||!this.step(t+i,e,0,n,{climbs:r.climbs})||!this.step(t,e+n,i,0,{climbs:r.climbs})||this.standAt(a,o)<0?0:1.41;let u=this.wall(t,e,ps.findIndex(d=>d[0]===i&&d[1]===n));return u>.9+h&&!(r.climbs&&u<2)?0:(u>0&&(c+=.5),l-h>.4&&(c+=1),1+c)}reach(t,e,i,n=new Set,r={}){let a=this.i(t,e),o=new Map([[a,0]]),l=new Map,c=[[0,t,e]];for(;c.length;){let h=0;for(let x=1;x<c.length;x++)c[x][0]<c[h][0]&&(h=x);let[u,d,f]=c.splice(h,1)[0],g=this.i(d,f);if(!(u>o.get(g)))for(let x=-1;x<=1;x++)for(let m=-1;m<=1;m++){if(!m&&!x)continue;let p=this.step(d,f,m,x,r);if(!p)continue;let v=this.i(d+m,f+x),M=u+p;M>i+.01||n.has(v)||o.has(v)&&o.get(v)<=M+1e-9||(o.set(v,M),l.set(v,g),c.push([M,d+m,f+x]))}}return{cost:o,prev:l,start:a,path:h=>{let u=[];for(let d=h;d!==void 0;d=l.get(d))u.unshift([d%this.w,Math.floor(d/this.w)]);return u}}}smash(t){let e=this.level.props[t];if(this.f.gone.includes(t))return!1;this.f.gone.push(t);for(let i=e.z;i<e.z+e.d;i++)for(let n=e.x;n<e.x+e.w;n++){let r=this.i(n,i);this.f.block[r]=0,this.f.stand[r]=0}return!0}};var hi={shotgun:{name:"Breaching shotgun",dmg:[4,6],crit:15,critDmg:3,ammo:3,range:11,curve:[[1,25],[3,15],[5,0],[8,-25],[12,-45]],shots:1,sound:"shotgun"},rifle:{name:"Marksman rifle",dmg:[3,5],crit:15,critDmg:3,ammo:3,range:16,curve:[[1,-20],[3,-5],[5,0],[12,0],[16,-10]],shots:1,sound:"rifle"},lmg:{name:"Support gun",dmg:[3,4],crit:5,critDmg:2,ammo:4,range:13,curve:[[1,5],[4,5],[8,0],[13,-15]],shots:5,sound:"lmg"},smg:{name:"Compact carbine",dmg:[2,4],crit:10,critDmg:2,ammo:4,range:12,curve:[[1,20],[4,12],[7,0],[12,-20]],shots:3,sound:"smg"},dust:{name:"Wing dust",dmg:[1,3],crit:5,critDmg:1,ammo:99,range:10,curve:[[1,10],[6,0],[12,-15]],shots:1,sound:"dust"}};var Le={bolt:{name:"Bolt",icon:"bolt",target:"move",cost:0,cd:3,text:"A full run that costs no action. Nothing gets a reaction shot at her."},thump:{name:"Thump",icon:"thump",target:"self",cost:1,cd:3,radius:"thumpRadius",dmg:3,stun:!0,text:"Stamps hard enough to split the road. Hurts and staggers every moth within 2 tiles, and shatters low cover."},leap:{name:"Leap",icon:"leap",target:"leap",cost:1,cd:2,range:7,text:"Clears anything within 7 tiles, and can land on roofs. Nothing gets a reaction shot at him."},after:{name:"After you",icon:"after",target:"ally",cost:1,cd:3,range:14,text:"Gives a teammate in sight another action, even if their turn is over."},barrier:{name:"Barrier",icon:"barrier",target:"tile",cost:1,cd:4,range:6,text:"A wall of hard light, 3 tiles wide. High cover for 2 turns."},frag:{name:"Frag",icon:"frag",target:"tile",cost:1,ends:!0,uses:2,range:8,radius:"fragRadius",dmg:3,friendly:!0,text:"Hurts everybody in the blast, friends too, and destroys low cover."},patch:{name:"Patch up",icon:"patch",target:"ally",cost:1,uses:2,range:5,heal:4,self:!0,text:"Restores 4 health. Gets somebody who is down back on their feet."},arc:{name:"Arc",icon:"arc",target:"enemy",cost:1,ends:!0,cd:3,range:9,dmg:2,stun:!0,text:"Never misses. Jumps to 2 more moths close by, and staggers all of them."}};var ye={rabbit:{callsign:"Rabbit",name:"Rae",full:"Rae",role:"Breacher",color:"#ff4d5e",cast:!0,hp:8,move:6,aim:70,weapon:"shotgun",powers:["bolt","thump"],passive:{id:"red",name:"Seeing red",text:"The first kill she makes each turn gives her an action back."},bio:"First through every door. Has been written up eleven times and has kept all eleven."},frog:{callsign:"Frog",name:"Freddie",full:"Freddie Fraygill",role:"Marksman",color:"#7ee04a",cast:!0,hp:6,move:5,aim:80,weapon:"rifle",powers:["leap","after"],passive:{id:"vantage",name:"Vantage",text:"Hits harder from high ground: 1 more damage, 10 more aim."},bio:"The General's son. Everybody was ready to hate him, and then they saw him shoot."},three:{callsign:"Three",name:"Three",full:"Not cast yet",role:"Guardian",color:"#ffb02e",cast:!1,hp:9,move:5,aim:70,weapon:"lmg",powers:["barrier","frag"],passive:{id:"steady",name:"Steady",text:"Reaction shots are as accurate as ordinary ones."},bio:"File sealed."},four:{callsign:"Four",name:"Four",full:"Not cast yet",role:"Field tech",color:"#45b8ff",cast:!1,hp:7,move:5,aim:72,weapon:"smg",powers:["patch","arc"],passive:{id:"medic",name:"Medic",text:"Stops a teammate bleeding out from 5 tiles away."},bio:"File sealed."}},zn={grub:{name:"Grub",hp:3,move:6,aim:75,melee:[2,3],cover:!1,climbs:!0,tip:"Fast. Bites. Cover does nothing against it."},duster:{name:"Duster",hp:4,move:5,aim:60,weapon:"dust",cover:!0,climbs:!0,tip:"Shoots from cover. Get round the side of it."},atlas:{name:"Atlas",hp:10,move:4,aim:75,melee:[3,5],armour:1,cover:!1,smashes:!0,tip:"Armoured. Goes through low cover to reach you."},clutch:{name:"Clutch",hp:12,move:0,aim:0,cover:!1,still:!0,tip:"A grub crawls out of it every few turns. Destroy it."}};var Pv=s=>({climbs:ue(s).climbs,smashes:ue(s).smashes}),ya=(s,t,e)=>{let i=s.field.reach(t.x,t.z,e,s.taken(t),Pv(t));return{r:i,list:[...i.cost.keys()].filter(n=>s.field.f.stand[n]>=0).map(n=>({i:n,x:n%s.field.w,z:Math.floor(n/s.field.w),c:i.cost.get(n)}))}},Ma=(s,t,e,i,n)=>{let r=e.path(i).slice(1);r.length&&s.walk(t,r,{how:t.kind==="duster"?"fly":"run",dash:n})},Jl=(s,t,e)=>{let i=0;for(let n of s.up)Math.hypot(n.x-t,n.z-e)<13&&s.field.sees(n.x,n.z,t,e)&&(i+=[22,9,3][s.field.coverFrom(t,e,n.x,n.z)]);return i};function Ep(s,t){let e=ue(t),{r:i,list:n}=ya(s,t,e.move*.75);if(!s.up.length)return;let r=null,a=-1e9,o=l=>Math.min(...s.up.map(c=>Math.hypot(c.x-l.x,c.z-l.z)));for(let l of n){let c=e.cover?-Jl(s,l.x,l.z)-Math.abs(o(l)-7)-l.c*.3:-Math.abs(o(l)-5)*1.5-(s.up.some(h=>s.field.sees(h.x,h.z,l.x,l.z))?4:0)-l.c*.1;c>a&&(a=c,r=l)}r&&r.i!==i.start&&Ma(s,t,i,r.i,!0)}var Kl=s=>[...s.up,...s.civs.filter(t=>s.visible(t))];function Dv(s,t){let e=ue(t),i=ya(s,t,e.move),n=e.move*2,r=t.stun?1:2,a=(d,f)=>Math.max(Math.abs(d.x-f.x),Math.abs(d.z-f.z))===1&&s.field.clear(d.x,d.z,f.x,f.z),o=null,l=-1e9;for(let d of Kl(s))for(let f of r===2?i.list:[i.list.find(g=>g.c===0)])if(f&&a(f,d)){let g=20-f.c*.4+(d.side==="civ"?-9:0)+(d.hp<=e.melee[1]?6:0)-d.hp*.5-s.moths.filter(x=>x!==t&&a(x,d)).length*3-Jl(s,f.x,f.z)*.05;g>l&&(l=g,o={p:f,t:d})}if(o){Ma(s,t,i.r,o.p.i),t.state==="ok"&&a(t,o.t)&&o.t.state==="ok"&&s.fire(t,o.t);return}let c=ya(s,t,r===2?n:e.move),h=Uv(s,t);if(!h)return;let u=null;l=-1e9;for(let d of c.list){let g=-Nv(s,d,h)-(Jl(s,d.x,d.z)?1.5:0);g>l&&(l=g,u=d)}u&&Ma(s,t,c.r,u.i)}function Nv(s,t,e){let i=e.x+","+e.z;if(s.maps?.key!==i+s.s.turn){let n=s.field.reach(e.x,e.z,60,new Set,{climbs:!0});s.maps={key:i+s.s.turn,cost:n.cost}}return s.maps.cost.get(t.i??s.field.i(t.x,t.z))??99}var Uv=(s,t)=>Kl(s).filter(e=>e.side==="squad"||Ye(e,t)<5).sort((e,i)=>Ye(e,t)-Ye(i,t))[0];function Fv(s,t){let e=ue(t),i=Sn(t),{r:n,list:r}=ya(s,t,e.move),a=t.stun?1:2,o=null,l=-1e9,c=r.find(d=>d.c===0),h=d=>{let f=0,g=null;for(let x of Kl(s)){if(Math.hypot(x.x-d.x,x.z-d.z)>i.range||!s.field.sees(d.x,d.z,x.x,x.z))continue;let m=x.side==="civ"?{hit:60,dmg:[2,3],crit:0,flanked:!1}:s.odds(t,x,{x:d.x,z:d.z}),p=m.hit*.3+(m.flanked?7:0)+(x.hp<=m.dmg[1]?5:0)+(x.side==="civ"?-9:0);p>f&&(f=p,g=x)}return{shot:f,at:g}};for(let d of a===2?r:[c]){let f=h(d),g=Math.min(...s.up.map(m=>Math.hypot(m.x-d.x,m.z-d.z))),x=f.shot-Jl(s,d.x,d.z)*.8-(g<3?8:0)-d.c*.25-(f.at?0:g*.8)+(s.field.standAt(d.x,d.z)>1?1:0);x>l&&(l=x,o={p:d,at:f.at})}if(!o||(o.p!==c&&Ma(s,t,n,o.p.i),t.state!=="ok"))return;let u=h({x:t.x,z:t.z});if(u.at&&(u.at.side==="civ"?{hit:60}:s.odds(t,u.at)).hit>=22){u.at.side,s.fire(t,u.at);return}t.ow=!0,s.visible(t)&&s.ev.push({t:"status",id:t.id,what:"overwatch"})}function Tp(s){for(let t of s.moths)t.ow=!1;for(let t of[...s.moths].sort((e,i)=>["duster","atlas","grub","clutch"].indexOf(e.kind)-["duster","atlas","grub","clutch"].indexOf(i.kind)))if(!(t.state!=="ok"||s.s.over||ue(t).still)){if(!t.awake){kv(s,t);continue}if(t.fresh){t.fresh=!1;continue}if(!Kl(s).length)break;s.visible(t)&&s.ev.push({t:"focus",id:t.id}),ue(t).melee?Dv(s,t):Fv(s,t),t.stun=!1}s.look()}function kv(s,t){let e=s.s.noise;if(s.moths.filter(o=>o.awake&&!ue(o).still).length>2||!e||t.guard||Math.hypot(e[0]-t.x,e[1]-t.z)>Kt.hearing)return;let{r:i,list:n}=ya(s,t,Kt.drift),r=null,a=1e9;for(let o of n){let l=Math.hypot(o.x-e[0],o.z-e[1]);l<a&&(a=l,r=o)}r&&r.c>0&&(Ma(s,t,i,r.i),s.look(),s.notice())}var ue=s=>(s.side==="squad"?ye:zn)[s.kind],Sn=s=>hi[ue(s).weapon],Ye=(s,t)=>Math.hypot(s.x-t.x,s.z-t.z),Ov=(s,t)=>{if(t<=s[0][0])return s[0][1];for(let e=1;e<s.length;e++)if(t<=s[e][0]){let[i,n]=s[e-1],[r,a]=s[e];return n+(a-n)*(t-i)/(r-i)}return s[s.length-1][1]},ms=class s{constructor(t,e){this.level=t,this.s=e,this.field=new va(t,e.f),this.ev=[]}static begin(t,e=1,i=["rabbit","frog","three","four"]){let n={v:1,level:t.id,rng:e>>>0||1,turn:1,side:"squad",f:va.fresh(t),units:[],barriers:[],seen:Array(t.w*t.h).fill(0),vis:Array(t.w*t.h).fill(0),nest:Kt.nestEvery,next:1,over:null,stats:{saved:0,lost:0,kills:0}},r=new s(t,n);i.forEach((o,l)=>{let c=ye[o];r.add({side:"squad",kind:o,x:t.start[l][0],z:t.start[l][1],hp:c.hp,max:c.hp,ap:2,ammo:hi[c.weapon].ammo,cd:{},uses:Object.fromEntries(c.powers.filter(h=>Le[h].uses).map(h=>[h,Le[h].uses])),awake:!0,kills:0,shots:0,hits:0,dealt:0})}),t.pods.forEach((o,l)=>{let c=r.pick(o.at);r.pod(o.who,c,l,o.guard)}),r.add({side:"moth",kind:"clutch",x:t.nest[0],z:t.nest[1],pod:99,awake:!1});let a=[...t.civilians];for(let o=0;o<t.civilianCount;o++){let[l]=a.splice(r.roll(a.length),1);r.at(l[0],l[1])||r.add({side:"civ",kind:"civ",x:l[0],z:l[1],hp:2,max:2,look:r.roll(4)})}return r.look(),r.ev=[],r}rand(){let t=this.s.rng=this.s.rng+1831565813>>>0;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}roll(t){return Math.floor(this.rand()*t)}pick(t){return t[this.roll(t.length)]}between([t,e]){return t+this.roll(e-t+1)}add(t){if(t.id=this.s.next++,t.state="ok",t.side==="moth"){let e=zn[t.kind];t.hp=t.max=e.hp,t.armour=e.armour||0,t.ap=0}return this.s.units.push(t),t}pod(t,e,i,n){let r=e.map(a=>[...a]);t.forEach((a,o)=>{let l=r[o%r.length],c=this.free(l[0],l[1]);this.add({side:"moth",kind:a,x:c[0],z:c[1],pod:i,guard:!!n,awake:!1})})}unit(t){return this.s.units.find(e=>e.id===t)}at(t,e){return this.s.units.find(i=>i.x===t&&i.z===e&&(i.state==="ok"||i.state==="down"))}get squad(){return this.s.units.filter(t=>t.side==="squad")}get up(){return this.s.units.filter(t=>t.side==="squad"&&t.state==="ok")}get moths(){return this.s.units.filter(t=>t.side==="moth"&&t.state==="ok")}get civs(){return this.s.units.filter(t=>t.side==="civ"&&t.state==="ok")}taken(t){return new Set(this.s.units.filter(e=>e!==t&&(e.state==="ok"||e.state==="down")).map(e=>this.field.i(e.x,e.z)).concat(t?.side==="moth"&&this.hold||[]))}free(t,e,i={}){let n=null,r=1e9;for(let a=0;a<this.field.h;a++)for(let o=0;o<this.field.w;o++){let l=Math.hypot(o-t,a-e);l<r&&this.field.standAt(o,a)===0&&!this.at(o,a)&&(r=l,n=[o,a])}return n}say(t,e){this.ev.push({t:"say",who:t,key:e})}done(){let t=this.ev;return this.ev=[],t}high(t){return Math.max(0,this.field.standAt(t.x,t.z))}sees(t,e){return this.field.sees(t.x,t.z,e.x,e.z)}visible(t){return this.up.some(e=>this.sees(e,t))}inView(){return this.moths.filter(t=>this.visible(t))}look(){let t=Array(this.field.w*this.field.h).fill(0);for(let e of this.squad)e.state==="ok"?this.field.look(e.x,e.z,t):e.state==="down"&&this.field.look(e.x,e.z,t,2);t.forEach((e,i)=>{e&&(this.s.seen[i]=1)}),this.s.vis=t}notice(){let t=[];for(let i of this.moths)if(!i.awake&&this.visible(i))for(let n of this.moths)n.pod===i.pod&&!n.awake&&(n.awake=!0,n.fresh=this.s.side==="moth",t.push(n));if(!t.length)return!1;this.ev.push({t:"reveal",ids:t.map(i=>i.id),vis:[...this.s.vis]});let e=t[0];this.say(null,e.kind==="clutch"?"see_clutch":t.some(i=>i.kind==="atlas")?"see_atlas":"contact");for(let i of t)ue(i).still||Ep(this,i);return!0}wakeAll(){for(let t of this.moths)t.awake=!0}noise(t,e){this.s.noise=[t,e]}odds(t,e,i={}){let n=ue(t),r=ue(e),a=i.x??t.x,o=i.z??t.z,l=[],c=this.field,h=Math.hypot(a-e.x,o-e.z),u=(T,b)=>(b=Math.round(b),b&&l.push([T,b]),b);if(n.melee)return{hit:Math.min(100,n.aim),crit:5,dmg:n.melee,parts:[["Aim",n.aim]],flanked:!1,cover:0};let d=hi[n.weapon],f=u("Aim",n.aim);f+=u(h<=5?"Close range":"Distance",Ov(d.curve,h));let g=Math.max(0,c.standAt(a,o)),x=this.high(e),m=g-x>=Kt.highStep;m&&(f+=u("High ground",Kt.highGround+(n.passive?.id==="vantage"?10:0)));let p=0,v=!1;if((e.side==="squad"||r?.cover)&&(p=c.coverFrom(e.x,e.z,a,o),p&&(f+=u(p===2?"High cover":"Low cover",-(p===2?Kt.fullCover:Kt.halfCover)-(e.brace?Kt.braceBonus:0))),v=!p&&e.state!=="down"),t.dial===e.id&&(f+=u("Dialled in",Kt.dialledIn)),i.reaction&&n.passive?.id!=="steady"){let T=Math.round(f*Kt.reaction);u("Reaction",T-f),f=T}f=Math.max(Kt.minHit,Math.min(Kt.maxHit,Math.round(f)));let M=Math.min(100,d.crit+(v?t.side==="moth"?Kt.mothFlankCrit:Kt.flankCrit:0)),y=m&&n.passive?.id==="vantage"?1:0;return{hit:f,crit:i.reaction?0:M,dmg:[d.dmg[0]+y,d.dmg[1]+y],parts:l,flanked:v,cover:p,inRange:h<=d.range}}targets(t,e=t.x,i=t.z){let n=Sn(t);return n?this.moths.filter(r=>Math.hypot(r.x-e,r.z-i)<=n.range&&this.visible(r)&&this.field.sees(e,i,r.x,r.z)):[]}harm(t,e,i,n={}){if(t.state==="dead"||t.state==="gone")return;t.armour&&!n.pierce&&(e=Math.max(1,e-t.armour));let r=Math.min(e,t.hp);if(t.hp-=e,i&&(i.dealt=(i.dealt||0)+r),this.ev.push({t:"hurt",id:t.id,dmg:e,crit:!!n.crit,hp:Math.max(0,t.hp)}),t.side==="moth"&&!t.awake)for(let a of this.moths)a.pod===t.pod&&(a.awake=!0);if(t.hp>0){n.stun&&(t.stun=!0,this.ev.push({t:"stun",id:t.id})),t.side==="squad"&&t.hp<=t.max/3&&this.say(t.id,"hurt");return}if(t.hp=0,t.ow=t.brace=!1,t.side==="squad"&&t.state==="ok"){t.state="down",t.bleed=Kt.bleedTurns,t.ap=0,this.ev.push({t:"down",id:t.id});let a=this.up.find(o=>o!==t);a&&this.say(a.id,"mate_down")}else{if(t.state="dead",this.ev.push({t:"dead",id:t.id,by:i?.id}),t.side==="squad"){let a=this.up[0];a&&this.say(a.id,"mate_dead")}t.side==="civ"&&(this.s.stats.lost++,this.say(null,"civ_dead")),t.side==="moth"&&(this.s.stats.kills++,i&&(i.kills=(i.kills||0)+1),t.kind==="clutch"?(this.wakeAll(),this.say(null,"clutch_dead")):i?.side==="squad"&&this.say(i.id,"kill"),i&&ue(i).passive?.id==="red"&&!i.red&&this.s.side==="squad"&&(i.red=!0,i.bonus=!0))}this.look(),this.ev.push({t:"vis",vis:[...this.s.vis]}),this.check()}fire(t,e,i={}){let n=this.odds(t,e,i),r=this.roll(100)<n.hit,a=r&&this.roll(100)<n.crit,o=Sn(t),l=this.between(n.dmg)+(a?o?.critDmg??2:0);return t.shots=(t.shots||0)+1,r&&(t.hits=(t.hits||0)+1),o&&t.side==="squad"&&t.ammo--,this.ev.push({t:ue(t).melee?"bite":"shot",from:t.id,to:e.id,hit:r,crit:a,reaction:!!i.reaction}),t.side==="squad"&&this.noise(t.x,t.z),r?(t.dial=null,this.harm(e,l,t,{crit:a})):(t.dial=e.id,t.side==="squad"&&!i.reaction&&this.say(t.id,"miss")),r}walk(t,e,i={}){let n=o=>({t:"move",id:t.id,path:[[t.x,t.z]],vis:[],foes:[],seen:[o],how:i.how||"run",dash:!!i.dash}),r=n(t.side!=="moth"||this.visible(t));this.ev.push(r);let a=()=>{r=n(r.seen[r.seen.length-1]),this.ev.push(r)};t.brace=!1;for(let o=0;o<e.length;o++){let[l,c]=e[o];if(this.at(l,c)&&this.at(l,c)!==t)break;if(t.side==="moth"&&this.field.standAt(l,c)<0){let u=this.field.propAt(l,c);if(u<0)break;this.field.smash(u),this.ev.push({t:"smash",prop:u}),a()}t.x=l,t.z=c,r.path.push([l,c]),t.side==="squad"?(this.look(),r.vis.push([...this.s.vis]),r.foes.push(this.inView().map(u=>u.id)),r.seen.push(!0)):r.seen.push(this.visible(t));let h=this.ev.length;if(i.quiet||this.reactions(t),t.side==="squad"&&t.state==="ok"&&(this.hold=e.slice(o+1).map(([u,d])=>this.field.i(u,d)),this.notice(),this.hold=null),this.ev.length>h&&a(),t.state!=="ok"||this.s.over)break}this.ev=this.ev.filter(o=>o.t!=="move"||o.path.length>1),t.side==="squad"&&t.state==="ok"&&this.rescue(t)}reactions(t){let e=t.side==="squad"?this.moths:this.up;for(let i of e)!i.ow||t.state!=="ok"||i.state!=="ok"||t.side==="moth"&&!t.awake||Ye(i,t)>Sn(i).range||!this.sees(i,t)||i.side==="squad"&&i.ammo<1||this.odds(i,t,{reaction:!0}).hit<20||(i.ow=!1,this.ev.push({t:"react",id:i.id}),this.fire(i,t,{reaction:!0}))}rescue(t){for(let e of this.civs)if(Math.max(Math.abs(e.x-t.x),Math.abs(e.z-t.z))<=1&&this.sees(t,e)){let i=this.field.reach(e.x,e.z,60,new Set),n=this.field.i(...this.level.exit);e.state="gone",this.s.stats.saved++,this.ev.push({t:"rescue",id:e.id,by:t.id,path:i.cost.has(n)?i.path(n).slice(0,14):[[e.x,e.z]]}),this.say(t.id,"rescue")}}can(t,e){if(this.s.over||this.s.side!=="squad"||t.state!=="ok")return!1;if(e==="fire")return t.ap>0&&t.ammo>0;if(e==="reload")return t.ap>0&&t.ammo<Sn(t).ammo;if(e==="overwatch")return t.ap>0&&t.ammo>0;if(e==="brace")return t.ap>0;if(e==="steady")return t.ap>0&&this.savable(t).length>0;let i=Le[e];return!!i&&ue(t).powers.includes(e)&&t.ap>=Math.max(i.cost,i.cost===0?0:1)&&(t.ap>0||i.cost===0)&&!(t.cd[e]>0)&&!(i.uses&&!t.uses[e])}savable(t){let e=ue(t).passive?.id==="medic"?5:1.5;return this.squad.filter(i=>i.state==="down"&&!i.steady&&Ye(i,t)<=e+.01&&this.sees(t,i))}range(t){return this.field.reach(t.x,t.z,ue(t).move*2,this.taken(t))}leapSpots(t){let e=Le.leap.range,i=[],n=this.taken(t);for(let r=0;r<this.field.h;r++)for(let a=0;a<this.field.w;a++){let o=Math.hypot(a-t.x,r-t.z),l=this.field.i(a,r);o>0&&o<=e&&this.field.standAt(a,r)>=0&&!n.has(l)&&this.s.seen[l]&&this.level.ground[r][a]!=="i"&&i.push([a,r])}return i}spend(t,e,i){t.ap=i?0:Math.max(0,t.ap-e),t.bonus&&(t.bonus=!1,t.ap+=1,this.ev.push({t:"status",id:t.id,what:"red"}),this.say(t.id,"red"))}move(t,e,i){let n=this.range(t),r=this.field.i(e,i),a=n.cost.get(r);if(!a||t.ap<1||t.state!=="ok")return[];let o=a<=ue(t).move+.01?1:2;return o>t.ap?[]:(this.spend(t,o),this.walk(t,n.path(r).slice(1)),this.after(t),this.done())}shoot(t,e){return!this.can(t,"fire")||!this.targets(t).includes(e)?[]:(this.fire(t,e),this.spend(t,1,!0),this.after(t),this.done())}reload(t){return this.can(t,"reload")?(t.ammo=Sn(t).ammo,this.ev.push({t:"status",id:t.id,what:"reload"}),this.spend(t,1),this.done()):[]}overwatch(t){return this.can(t,"overwatch")?(t.ow=!0,this.spend(t,1,!0),this.ev.push({t:"status",id:t.id,what:"overwatch"}),this.done()):[]}brace(t){return this.can(t,"brace")?(t.brace=!0,this.spend(t,1,!0),this.ev.push({t:"status",id:t.id,what:"brace"}),this.done()):[]}steady(t,e){return this.savable(t).includes(e)?(e.steady=!0,this.spend(t,1),this.ev.push({t:"status",id:e.id,by:t.id,what:"steady"}),this.done()):[]}blast(t,e,i,n){return this.s.units.filter(r=>(r.state==="ok"||r.state==="down")&&(n||r.side==="moth")&&Math.hypot(r.x-t,r.z-e)<=i&&(this.field.clear(t,e,r.x,r.z)||Math.hypot(r.x-t,r.z-e)<1.5))}shatter(t,e,i){this.level.props.forEach((n,r)=>{if(!(!n.low||this.s.f.gone.includes(r))){for(let a=n.z;a<n.z+n.d;a++)for(let o=n.x;o<n.x+n.w;o++)if(Math.hypot(o-t,a-e)<=i&&this.field.smash(r)){this.ev.push({t:"smash",prop:r});return}}})}barrierTiles(t,e,i){let n=e-t.x,r=i-t.z,a=Math.abs(n)>Math.abs(r)?[0,1]:[1,0];return[-1,0,1].map(o=>[e+a[0]*o,i+a[1]*o]).filter(([o,l])=>this.field.standAt(o,l)===0&&!this.at(o,l))}powerTargets(t,e){let i=Le[e];return e==="after"?this.up.filter(n=>n!==t&&Ye(n,t)<=i.range&&this.sees(t,n)):e==="patch"?this.squad.filter(n=>(n.state==="down"||n.state==="ok"&&n.hp<n.max)&&Ye(n,t)<=i.range&&(n===t||this.sees(t,n))):e==="arc"?this.inView().filter(n=>Ye(n,t)<=i.range&&this.sees(t,n)):[]}arcChain(t){let e=[t];for(;e.length<3;){let i=e[e.length-1],n=this.moths.filter(r=>!e.includes(r)&&Ye(r,i)<=Kt.arcJump&&this.visible(r)).sort((r,a)=>Ye(r,i)-Ye(a,i))[0];if(!n)break;e.push(n)}return e}power(t,e,i){let n=Le[e];if(!this.can(t,e))return[];let r=()=>{n.cd&&(t.cd[e]=n.cd),n.uses&&t.uses[e]--,this.spend(t,n.cost,n.ends)};if(e==="bolt"){let a=this.range(t),o=this.field.i(...i),l=a.cost.get(o);if(!l||l>ue(t).move+.01)return[];r(),this.say(null,"bolt"),this.walk(t,a.path(o).slice(1),{quiet:!0,how:"bolt"})}else if(e==="leap"){if(!this.leapSpots(t).some(o=>o[0]===i[0]&&o[1]===i[1]))return[];r(),t.brace=!1;let a=[t.x,t.z];t.x=i[0],t.z=i[1],this.look(),this.ev.push({t:"leap",id:t.id,from:a,to:[...i],vis:[...this.s.vis],foes:this.inView().map(o=>o.id)}),this.high(t)>1&&this.say(t.id,"leap"),this.notice(),this.rescue(t)}else if(e==="thump"){let a=this.blast(t.x,t.z,Kt.thumpRadius);r(),this.ev.push({t:"thump",id:t.id}),this.shatter(t.x,t.z,Kt.thumpRadius),this.noise(t.x,t.z);for(let o of a)this.harm(o,n.dmg,t,{stun:!0});t.bonus&&this.spend(t,0)}else if(e==="after"){if(!this.powerTargets(t,e).includes(i))return[];r(),i.ap=Math.min(2,i.ap+1),i.ow=!1,this.ev.push({t:"status",id:i.id,by:t.id,what:"after"}),this.say(t.id,"after")}else if(e==="barrier"){let a=this.barrierTiles(t,i[0],i[1]);if(!a.length||Ye(t,{x:i[0],z:i[1]})>n.range)return[];r();for(let[o,l]of a){let c=this.field.i(o,l);this.s.f.block[c]=1.4,this.s.f.stand[c]=-1}this.s.barriers.push({cells:a,turns:Kt.barrierTurns}),this.look(),this.ev.push({t:"barrier",by:t.id,cells:a,vis:[...this.s.vis]})}else if(e==="frag"){if(Ye(t,{x:i[0],z:i[1]})>n.range)return[];let a=this.blast(i[0],i[1],Kt.fragRadius,!0);r(),this.ev.push({t:"frag",id:t.id,x:i[0],z:i[1]}),this.noise(...i),this.shatter(i[0],i[1],Kt.fragRadius);for(let o of a)this.harm(o,n.dmg,t,{pierce:!0})}else if(e==="patch"){if(!this.powerTargets(t,e).includes(i))return[];r();let a=i.state;i.state="ok",i.steady=!1,i.hp=Math.min(i.max,i.hp+(a==="down"?3:n.heal)),a==="down"&&(i.ap=0),this.look(),this.ev.push({t:"heal",id:i.id,by:t.id,hp:i.hp,up:a==="down",vis:[...this.s.vis]}),a==="down"&&this.say(i.id,"back_up")}else if(e==="arc"){if(!this.powerTargets(t,e).includes(i))return[];let a=this.arcChain(i);r(),this.ev.push({t:"arc",id:t.id,ids:a.map(o=>o.id)}),this.noise(t.x,t.z);for(let o of a)this.harm(o,n.dmg,t,{stun:!0,pierce:!0})}return this.after(t),this.done()}after(){this.look(),this.s.side==="squad"&&this.notice(),this.check()}endTurn(){if(this.s.over||this.s.side!=="squad")return[];this.s.side="moth",this.ev.push({t:"turn",side:"moth",turn:this.s.turn});for(let t of this.squad)if(t.state==="down"&&!t.steady)if(t.bleed--,t.bleed<=0){t.state="dead",this.ev.push({t:"dead",id:t.id,bled:!0});let e=this.up[0];e&&this.say(e.id,"mate_dead"),this.check()}else this.ev.push({t:"bleed",id:t.id,left:t.bleed});if(this.s.over||Tp(this),this.s.over||this.hatch(),!this.s.over){this.s.side="squad",this.s.turn++;for(let t of this.s.barriers)if(--t.turns<=0){for(let[e,i]of t.cells){let n=this.field.i(e,i);this.s.f.block[n]=0,this.s.f.stand[n]=0}this.ev.push({t:"barrierEnd",cells:t.cells})}this.s.barriers=this.s.barriers.filter(t=>t.turns>0);for(let t of this.squad){t.ow=t.brace=t.red=t.bonus=!1,t.state==="ok"&&(t.ap=2);for(let e in t.cd)t.cd[e]>0&&t.cd[e]--}this.look(),this.ev.push({t:"vis",vis:[...this.s.vis]}),this.notice(),this.ev.push({t:"turn",side:"squad",turn:this.s.turn})}return this.done()}hatch(){let t=this.moths.find(n=>n.kind==="clutch");if(!t||!t.awake||--this.s.nest>0||(this.s.nest=Kt.nestEvery,this.moths.filter(n=>n.hatched).length>=Kt.nestLimit))return;let e=this.free(t.x,t.z+2);if(!e)return;let i=this.add({side:"moth",kind:"grub",x:e[0],z:e[1],pod:98,awake:!0,hatched:!0});this.ev.push({t:"spawn",id:i.id,x:i.x,z:i.z,seen:this.visible(i)}),this.visible(i)&&this.say(null,"hatch")}check(){if(!this.s.over){if(this.moths.length){if(!this.up.length){this.s.over="lose";for(let t of this.squad)t.state==="down"&&(t.state="dead")}}else{this.s.over="win";for(let t of this.squad)t.state==="down"&&(t.steady=!0);this.s.stats.saved+=this.civs.length}this.s.over&&this.ev.push({t:"over",win:this.s.over==="win"})}}};var hd={control:{contact:["Contact. Movement ahead of you.","Eyes up. You have company.","I have shapes on thermal. They have seen you."],see_atlas:["That is an Atlas. Do not let it get its hands on anybody."],see_clutch:["There is the clutch. While it stands, they keep coming."],clutch_dead:["Clutch is down. Everything left on that street is coming for you."],hatch:["Another one out of the clutch.","It is still hatching. You need to end it."],civ_dead:["We lost one. Keep moving.","Civilian down. That is on all of us."],bolt:["Rae. Rae, wait for the others. RAE!","Rabbit is running. Of course she is.","RAE!"]},rabbit:{kill:["Next.","Stay down.","That was for the bus.","Pathetic.","Is that it?"],red:["I'm not finished.","More.","Who else wants some?"],miss:["Oh, come ON.","Hold STILL."],hurt:["It bit me. It actually bit me.","I'm fine. Shut up. I'm fine."],mate_down:["No. No, get UP.","Somebody's down! I'll kill all of them!"],mate_dead:["...","Don't say anything. Nobody say anything."],rescue:["Run. That way. Now.","Move your feet!"],back_up:["Took you long enough."]},frog:{kill:["One does try.","Quite dead, I think.","You may thank me later.","Next, please."],miss:["That was the wind.","Hm. Not like me."],hurt:["Steady on.","I felt that one."],mate_down:["Man down. I'm looking at them. Cover me.","Hold on. That is an order, not a request."],mate_dead:["I had the shot. I had the shot and I took too long.","I'll write to the family. It ought to be me."],rescue:["This way, please. Quick as you can.","You're quite safe. Off you go."],after:["After you.","Please. I insist."],leap:["Better view up here.","I have the high ground, for what it is worth."],back_up:["Much obliged."]},any:{kill:["Target down.","Clear.","Got it."],miss:["Missed.","No hit."],hurt:["I'm hit.","Taking damage."],mate_down:["{who} is down!","We need a medic on {who}!"],mate_dead:["{who} is gone."],rescue:["Go, go, go.","Behind us. Keep low."],back_up:["I'm up.","Back in it."]}},Ap=[{id:"move",text:"Tap a tile to see how it looks from there. Tap it again to go."},{id:"cover",text:"Shields show cover. Stand beside something solid, with it between you and them."},{id:"two",text:"Everybody has 2 actions. Blue tiles cost 1, amber tiles cost both."},{id:"end",text:"When everybody is set, tap End turn."},{id:"fire",text:"Tap a moth to take aim. Shots from the side ignore its cover."},{id:"watch",text:"Overwatch holds your shot until something moves."}];var Bv=0,bi=(s,t,e="")=>`<path d="${s}" fill="${t}" ${e}/>`;function gs(s,t,e,i,n,r){let a=i*.62*r.open,o=h=>t+h*i*n,l=`M${o(-1)} ${e+a*.35} Q${o(-.55)} ${e-a*1.05} ${o(.15)} ${e-a*1.08} Q${o(.8)} ${e-a*.95} ${o(1.08)} ${e-a*.05+r.tilt}`,c=`Q${o(.7)} ${e+a*.95} ${o(0)} ${e+a*.98} Q${o(-.7)} ${e+a*.9} ${o(-1)} ${e+a*.35}Z`;return`<clipPath id="${s}"><path d="${l} ${c}"/></clipPath><path d="${l} ${c}" fill="#f1ecee"/><g clip-path="url(#${s})"><ellipse cx="${o(.08)}" cy="${e+r.look}" rx="${i*.5}" ry="${i*.66}" fill="${r.iris[0]}"/><ellipse cx="${o(.08)}" cy="${e+i*.26+r.look}" rx="${i*.39}" ry="${i*.38}" fill="${r.iris[1]}"/><ellipse cx="${o(.08)}" cy="${e+r.look}" rx="${i*.21}" ry="${i*.3}" fill="#120c16"/><path d="M${t-i*1.3} ${e-a*1.3}h${i*2.6}v${a*.95}q${-i*1.3} ${a*.3} ${-i*2.6} 0z" fill="#241828" opacity=".42"/><ellipse cx="${t-i*.14}" cy="${e-a*.3+r.look}" rx="${i*.15}" ry="${i*.17}" fill="#fff"/><circle cx="${t+i*.26}" cy="${e+a*.42+r.look}" r="${i*.075}" fill="#fff" opacity=".85"/></g>
  <path d="${l} L${o(1.32)} ${e-a*.42+r.tilt} Q${o(.95)} ${e-a*1.35} ${o(.12)} ${e-a*1.36} Q${o(-.62)} ${e-a*1.28} ${o(-1.05)} ${e+a*.42}Z" fill="${r.lash}"/>${r.liner?`<path d="M${o(1)} ${e+r.tilt} L${o(1.55)} ${e-a*.62+r.tilt} L${o(.9)} ${e-a*.4}Z" fill="${r.lash}"/><path d="M${o(-.55)} ${e+a*.88} Q${o(.4)} ${e+a*1.2} ${o(1.02)} ${e+a*.12}" stroke="${r.lash}" stroke-width="${i*.1}" fill="none" opacity=".75"/>`:`<path d="M${o(-.2)} ${e+a*1.04} Q${o(.55)} ${e+a*1.02} ${o(.95)} ${e+a*.35}" stroke="${r.lash}" stroke-width="${i*.06}" fill="none" opacity=".6"/>`}
  <path d="M${o(-.72)} ${e-a*1.55} Q${o(.15)} ${e-a*2.05} ${o(1.02)} ${e-a*1.32}" stroke="#7d4a48" stroke-width="${i*.07}" fill="none" opacity=".55"/>`}var xs=(s,t,e,i,n,r,a=7)=>`<path d="M${s-i*e} ${t+n} Q${s+i*e*.1} ${t-9} ${s+i*e*1.1} ${t-n*.4} Q${s+i*e*.1} ${t-9+a} ${s-i*e} ${t+n+a}Z" fill="${r}"/>`;function Rp(s,t,e){let i=e.jaw;return`<path d="M170 296 L166 372 Q200 398 236 372 L232 296Z" fill="${s}"/><path d="M168 318 Q200 372 234 322 L236 372 Q200 398 166 372Z" fill="${t}"/>
  <path d="M121 214 Q108 206 110 226 Q113 252 128 252Z M279 214 Q292 206 290 226 Q287 252 272 252Z" fill="${s}"/><path d="M118 220 Q113 224 119 242 M282 220 Q287 224 281 242" stroke="${t}" stroke-width="4" fill="none"/>
  <path d="M122 176 Q120 250 ${138-i} 282 Q${164-i} 322 200 336 Q${236+i} 322 ${262+i} 282 Q280 250 278 176 Q268 100 200 98 Q132 100 122 176Z" fill="${s}"/>
  <path d="M278 176 Q280 250 ${262+i} 282 Q${236+i} 322 200 336 Q222 312 236 282 Q256 240 254 176Z" fill="${t}" opacity=".62"/><path d="M122 176 Q132 158 200 160 Q268 158 278 176 Q276 120 200 104 Q124 120 122 176Z" fill="${t}" opacity=".85"/>
  <path d="M200 226 L195 252 Q200 258 207 254" stroke="${e.line}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M207 254 L214 250 L203 232Z" fill="${t}" opacity=".8"/>`}var dd=(s,t,e,i,n)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="${s}b" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${t}"/><stop offset="1" stop-color="${e}"/></linearGradient><linearGradient id="${s}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5474"/><stop offset="1" stop-color="#1f2436"/></linearGradient><linearGradient id="${s}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#0a0d1a" stop-opacity="0"/><stop offset="1" stop-color="#0a0d1a" stop-opacity=".75"/></linearGradient><radialGradient id="${s}g"><stop offset="0" stop-color="${n}" stop-opacity=".5"/><stop offset="1" stop-color="${n}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="500" fill="url(#${s}b)"/><circle cx="318" cy="120" r="210" fill="url(#${s}g)"/>${[[40,90,14],[84,40,9],[350,210,18],[24,250,22],[372,70,10],[330,320,12],[60,160,6]].map(([r,a,o])=>`<circle cx="${r}" cy="${a}" r="${o}" fill="${n}" opacity=".13"/>`).join("")}<path d="M-20 420 L420 250 V270 L-20 446Z" fill="${n}" opacity=".08"/>${i}<rect width="400" height="500" fill="url(#${s}f)"/></svg>`;function ud(s,t,e={}){return`<path d="M16 500 Q22 420 92 398 L166 364 Q200 392 236 364 L308 398 Q378 420 384 500Z" fill="#262c42"/><path d="M308 398 Q378 420 384 500 H300Z" fill="#1a1f30"/>
  <path d="M146 352 Q200 392 256 352 L268 392 Q200 436 132 392Z" fill="#333b57"/><path d="M146 352 Q200 392 256 352 L258 362 Q200 402 144 362Z" fill="${t}"/><path d="M214 398 L268 392 L256 352 Q242 366 220 376Z" fill="#1f2438" opacity=".6"/>
  <path d="M96 412 L148 398 Q200 440 252 398 L304 412 L318 500 H82Z" fill="url(#${s}s)"/><path d="M96 412 L148 398 L156 404 L112 500 H82Z" fill="#fff" opacity=".07"/><path d="M200 428 V500" stroke="#171b2b" stroke-width="4"/><path d="M106 446 H186 V500 H98Z M214 446 H294 L302 500 H214Z" fill="#2a3048" stroke="#171b2b" stroke-width="3"/>
  <path d="M20 470 Q28 408 86 396 L112 402 L96 470 Q60 460 20 470Z" fill="${t}"/><path d="M20 470 Q28 408 86 396 L96 398 Q48 414 44 466Z" fill="#fff" opacity=".22"/><path d="M380 470 Q372 408 314 396 L288 402 L304 470 Q340 460 380 470Z" fill="#46506f"/><path d="M380 470 Q372 408 314 396 L304 399 Q350 412 358 466Z" fill="#fff" opacity=".10"/>
  <g transform="translate(130 470)"><path d="M-17 -16 H17 V4 Q15 18 0 26 Q-15 18 -17 4Z" fill="${t}"/><path d="M-13 -12 H13 V3 Q11 14 0 21 Q-11 14 -13 3Z" fill="none" stroke="#0d1120" stroke-width="1.6" stroke-dasharray="4 2.6"/>${e.badge||""}</g><rect x="232" y="458" width="46" height="12" rx="2" fill="#11162a"/><text x="255" y="468" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="11" fill="#e9e4da" letter-spacing="1">S.A.F.E.</text>`}function zv(s,t){let e="#f3cdb4",i="#cf9088",n="#e8dccb",r="#b9a48f",a="#fbf4e8",o="#ff4d5e",l="#2a1a28",c={open:.9,tilt:-4,look:1,iris:["#7d1f35","#e0485e"],lash:l,liner:!0},h=bi("M96 214 Q80 90 200 70 Q322 90 306 216 L318 290 L292 268 L296 316 L268 282 L262 300 L138 300 L130 282 L104 316 L108 268 L82 290Z",r)+bi("M82 290 L108 268 L104 316 L130 282 L128 250 L98 252Z M318 290 L292 268 L296 316 L268 282 L272 250 L302 252Z",o)+bi("M82 290 L94 262 L92 280Z M318 290 L306 262 L308 280Z","#ff97a0"),u=t?`<path d="M10 500 Q22 424 96 400 L168 366 Q200 390 234 366 L306 400 Q378 424 390 500Z" fill="#17141d"/><path d="M150 372 Q200 404 252 372 L262 500 H140Z" fill="#26202c"/><path d="M150 372 Q200 412 252 372 L254 384 Q200 424 148 384Z" fill="#100d15"/>
    <path d="M10 500 Q22 424 96 400 L150 376 L132 430 L162 452 L140 500Z" fill="#2c2733"/><path d="M390 500 Q378 424 306 400 L252 376 L272 430 L240 452 L262 500Z" fill="#221d29"/><path d="M96 400 L150 376 L132 430 L162 452" stroke="#0d0a12" stroke-width="3" fill="none"/>${[[104,416],[118,410],[126,436],[142,448],[96,432]].map(([x,m])=>`<circle cx="${x}" cy="${m}" r="3.6" fill="#c9cbd8"/><circle cx="${x-1}" cy="${m-1}" r="1.3" fill="#fff"/>`).join("")}
    <path d="M178 452 q8 -34 13 -38 q8 2 5 40 M222 452 q-8 -34 -13 -38 q-8 2 -5 40" fill="none" stroke="${o}" stroke-width="5" stroke-linecap="round"/><path d="M176 470 Q178 450 200 450 Q222 450 224 470 Q222 492 200 494 Q178 492 176 470Z" fill="none" stroke="${o}" stroke-width="5"/><path d="M186 466 l8 8 m0 -8 l-8 8 M206 466 l8 8 m0 -8 l-8 8" stroke="${o}" stroke-width="4" stroke-linecap="round"/>
    <path d="M166 340 Q200 366 236 340 L237 354 Q200 382 165 354Z" fill="#141019"/><circle cx="200" cy="370" r="7" fill="none" stroke="#c9cbd8" stroke-width="3"/>`:ud(s,o,{badge:'<path d="M-6 0 q-5 -12 -1 -13 q5 2 5 11 M6 0 q5 -12 1 -13 q-5 2 -5 11" fill="#0d1120"/><ellipse cx="0" cy="4" rx="8" ry="7" fill="#0d1120"/>'}),d=Rp(e,i,{jaw:0,line:"#9c5552"})+'<path d="M140 254 q14 8 30 4 M232 258 q14 2 28 -4" stroke="#e58d86" stroke-width="9" opacity=".22" fill="none" stroke-linecap="round"/>'+gs(s+"l",161,216,25,-1,c)+gs(s+"r",239,216,25,1,c)+xs(159,181,27,-1,12,"#5b4038",8)+xs(241,181,27,1,14,"#5b4038",8)+`<path d="M180 291 Q194 284 203 288 Q212 284 222 293" stroke="#7d3038" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M181 291 Q194 286 203 289 Q212 286 221 293 Q204 304 181 291Z" fill="#c2555c" opacity=".8"/><path d="M190 304 Q202 309 212 304" stroke="${i}" stroke-width="3" fill="none"/><circle cx="191" cy="253" r="3" fill="none" stroke="#dfe3ee" stroke-width="2"/><path d="M246 246 l14 15" stroke="#c98078" stroke-width="3" stroke-linecap="round"/>`,f=bi("M112 214 Q92 104 196 80 Q306 84 292 214 L282 176 L276 214 L262 158 L250 190 L236 150 L214 194 L206 152 L184 200 L176 158 L152 206 L150 164 L130 218 L126 184Z",i,'opacity=".55" transform="translate(3 9)"')+bi("M104 226 Q86 100 194 72 Q316 78 298 222 L286 176 L278 218 L262 152 L250 186 L236 142 L212 190 L206 146 L182 196 L176 150 L152 202 L150 158 L128 220 L124 184Z",n)+bi("M122 146 Q136 100 194 88 Q160 108 146 150 L136 176Z M214 90 Q262 98 280 142 Q254 112 224 106Z M182 110 Q170 130 170 150 L160 172 Q156 130 182 110Z",a,'opacity=".9"')+bi("M104 226 L124 184 L128 220 L118 252Z M298 222 L286 176 L278 218 L288 250Z",r),g=t?`${[[113,252],[114,262],[287,252]].map(([x,m])=>`<circle cx="${x}" cy="${m}" r="5" fill="none" stroke="#dfe3ee" stroke-width="2.6"/>`).join("")}<path d="M282 262 l8 0 l-2 22 l-4 0z" fill="#dfe3ee"/><path d="M252 336 q3 -11 6 0 M260 335 q3 -10 5 1 M251 341 q7 -7 14 0 q-1 8 -7 8 t-7 -8" stroke="${l}" stroke-width="2" fill="none" opacity=".75" transform="translate(-34 18)"/>`:`<path d="M108 208 Q96 78 200 60 Q306 78 294 208" fill="none" stroke="#1a1f30" stroke-width="13"/><path d="M110 200 Q100 86 200 67" fill="none" stroke="#525c80" stroke-width="3"/><g><path d="M100 178 L62 72 Q64 58 75 66 L122 168Z" fill="#323a56"/><path d="M104 168 L72 80 L78 80 L114 164Z" fill="${o}"/><path d="M302 178 L342 74 Q340 60 329 68 L280 168Z" fill="#252b42"/><path d="M298 168 L332 84 L326 84 L288 164Z" fill="#c9333f"/></g><rect x="90" y="190" width="32" height="54" rx="13" fill="#262c42"/><rect x="96" y="198" width="14" height="38" rx="7" fill="${o}"/><rect x="280" y="190" width="32" height="54" rx="13" fill="#1a1f30"/><path d="M108 240 Q116 294 160 300" stroke="#1a1f30" stroke-width="5" fill="none"/><rect x="156" y="293" width="18" height="11" rx="5" fill="#262c42"/>`;return dd(s,t?"#3a2634":"#2b3350","#12101c",h+u+d+f+g,o)}function Hv(s,t){let e="#f6d6bd",i="#d29b88",n="#c08a4c",r="#8a5a30",a="#ecc284",o="#7ee04a",l="#3a2620",c={open:.66,tilt:1,look:-1,iris:["#2c6b2c","#8fe05a"],lash:l},h=bi("M108 216 Q92 96 200 78 Q308 92 294 216 L284 250 L272 240 L128 240 L116 250Z",r),u=t?`<path d="M14 500 Q26 426 96 402 L168 368 Q200 392 234 368 L306 402 Q376 426 388 500Z" fill="#7fae5c"/><path d="M306 402 Q376 426 388 500 H292Z" fill="#5c8743"/>${Array.from({length:9},(x,m)=>`<path d="M${60+m*36} 500 q-9 -14 0 -28 q9 -14 0 -28 q-9 -14 0 -28" stroke="#5f8d45" stroke-width="5" fill="none" opacity="${m===0||m===8?0:.8}"/><path d="M${60+m*36} 500 q9 -14 0 -28 q-9 -14 0 -28 q9 -14 0 -28" stroke="#a3cf7f" stroke-width="3" fill="none" opacity="${m===0||m===8?0:.6}"/>`).join("")}
    <path d="M150 378 L200 470 L252 378 L244 366 Q200 400 158 366Z" fill="#f4f1ea"/><path d="M150 378 L200 470 L186 420 L168 372Z" fill="#fff"/><path d="M252 378 L200 470 L216 420 L236 372Z" fill="#d5d3d6"/><path d="M146 372 Q172 440 200 474 Q230 440 256 372 L266 380 Q236 452 200 490 Q164 452 136 380Z" fill="#4c7238"/>
    <path d="M190 410 L210 410 L214 424 L206 470 L200 478 L193 470 L186 424Z" fill="#1f3a5c"/><path d="M188 430 l24 -10 M191 448 l19 -8 M194 464 l12 -5" stroke="#d9b64a" stroke-width="3.4"/>`:ud(s,o,{badge:'<ellipse cx="0" cy="4" rx="9" ry="6.4" fill="#0d1120"/><circle cx="-5" cy="-3" r="4" fill="#0d1120"/><circle cx="5" cy="-3" r="4" fill="#0d1120"/>'})+`<path d="M164 352 L200 392 L176 412 L150 366Z" fill="#fff"/><path d="M238 352 L200 392 L226 412 L254 366Z" fill="#dcdbe2"/><path d="M191 390 H211 L215 404 L208 430 H194 L187 404Z" fill="${o}"/><path d="M211 390 L215 404 L208 430 H202Z" fill="#58ad30"/>`,d=Rp(e,i,{jaw:3,line:"#a4604f"})+gs(s+"l",161,219,23,-1,c)+gs(s+"r",239,219,23,1,c)+xs(159,189,27,-1,3,r,6.5)+xs(241,184,27,1,-1,r,6.5)+`<path d="M180 292 Q204 298 226 286" stroke="#8d4a42" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M226 286 q5 -2 6 -5" stroke="#8d4a42" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M194 303 Q206 306 216 302" stroke="${i}" stroke-width="3" fill="none" stroke-linecap="round"/>`,f=bi("M112 210 Q100 110 200 92 Q300 104 288 208 L276 178 Q262 150 214 148 Q160 150 132 176Z",i,'opacity=".5" transform="translate(2 9)"')+bi("M106 220 Q88 100 190 74 Q262 60 292 118 Q304 160 292 222 L282 186 Q276 150 244 132 Q232 168 176 170 Q142 172 128 190 L122 220Z",n)+bi("M244 132 Q222 178 158 186 Q196 150 200 112 Q226 100 244 132Z",n)+bi("M128 142 Q142 98 196 88 Q168 108 158 146 Q150 160 134 170Z M214 92 Q262 92 280 134 Q256 108 222 108Z M206 118 Q200 152 178 172 Q214 160 226 134Z",a,'opacity=".78"')+bi("M106 220 L128 190 L122 220 L116 246Z M292 222 L282 186 L284 226 L286 246Z",r),g=t?"":`<path d="M102 158 Q200 84 298 158 L296 176 Q200 106 104 176Z" fill="#1c2134"/><path d="M106 160 Q200 90 294 160" stroke="#4c5676" stroke-width="2.4" fill="none"/>${[152,248].map((x,m)=>`<circle cx="${x}" cy="112" r="45" fill="#20263b"/><circle cx="${x}" cy="112" r="45" fill="none" stroke="#525d82" stroke-width="3"/><circle cx="${x}" cy="112" r="33" fill="#3f8f24"/><circle cx="${x}" cy="112" r="33" fill="none" stroke="#0f1322" stroke-width="4"/><path d="M${x-29} 112 a29 29 0 0 1 58 0 q-29 -15 -58 0z" fill="${o}"/><path d="M${x-21} 96 q9 -14 23 -14" stroke="#efffd8" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${x+13}" cy="127" r="4" fill="#d8ffb0" opacity=".7"/>`).join("")}<rect x="190" y="104" width="20" height="13" rx="4" fill="#323a56"/>`;return dd(s,t?"#2f4233":"#2b3350","#10141c",h+u+d+f+g,o)}function Vv(s,t,e){let i=e==="three",n=i?"#4d5677":"#e3e8f2",r=i?"#333a56":"#a9b3c8",a=i?`<path d="M100 214 Q92 82 200 70 Q308 82 300 214 L296 268 Q270 330 200 342 Q130 330 104 268Z" fill="${n}"/><path d="M300 214 L296 268 Q270 330 200 342 Q246 300 252 214 Q252 110 200 70 Q308 82 300 214Z" fill="${r}"/><path d="M186 66 H214 V132 H186Z" fill="${t}"/><path d="M112 196 Q200 168 288 196 L282 242 Q200 226 118 242Z" fill="#12162a"/><path d="M120 202 Q200 178 280 202 L276 234 Q200 218 124 234Z" fill="${t}"/><path d="M128 206 Q160 194 200 192 L196 219 Q160 222 130 229Z" fill="#fff" opacity=".4"/><path d="M142 262 L176 254 H224 L258 262 L244 316 Q200 338 156 316Z" fill="#262c42"/><path d="M168 276 h64 M172 290 h56 M178 304 h44" stroke="#525d82" stroke-width="5"/><rect x="82" y="196" width="28" height="60" rx="10" fill="#262c42"/><rect x="290" y="196" width="28" height="60" rx="10" fill="#1a1f30"/>`:`<path d="M104 210 Q98 84 200 74 Q302 84 296 210 Q296 300 200 338 Q104 300 104 210Z" fill="${n}"/><path d="M296 210 Q296 300 200 338 Q252 290 254 210 Q254 112 200 74 Q302 84 296 210Z" fill="${r}"/><path d="M118 186 Q200 152 282 186 Q284 244 244 270 L200 282 L156 270 Q116 244 118 186Z" fill="#12162a"/><path d="M126 192 Q200 162 274 192 Q275 238 240 260 L200 270 L160 260 Q125 238 126 192Z" fill="${t}"/><path d="M134 196 Q164 182 204 180 L180 258 L162 252 Q134 234 134 196Z" fill="#fff" opacity=".42"/><path d="M294 150 L318 60 L324 62 L304 160Z" fill="#525d82"/><circle cx="321" cy="58" r="8" fill="${t}"/><rect x="90" y="200" width="24" height="50" rx="10" fill="#7d86a3"/><rect x="286" y="200" width="24" height="50" rx="10" fill="#5b647f"/><path d="M170 296 L200 306 L230 296 L222 322 Q200 332 178 322Z" fill="#262c42"/>`;return dd(s,"#2b3350","#10121c",'<path d="M160 300 H240 L246 376 Q200 402 154 376Z" fill="#171b2b"/>'+ud(s,t)+(i?`<path d="M10 474 Q16 388 90 380 L128 396 L106 476Z" fill="${t}"/><path d="M390 474 Q384 388 310 380 L272 396 L294 476Z" fill="#c4841c"/><path d="M10 474 Q16 388 90 380 L98 384 Q42 400 38 470Z" fill="#fff" opacity=".25"/>`:"")+a,t)}function _s(s,t,e=!1){let i="p"+Bv++;return s==="rabbit"?zv(i,e):s==="frog"?Hv(i,e):Vv(i,t,s)}var Gv=s=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`,Wv={menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',turn:'<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/>',centre:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',next:'<path d="M9 5l7 7-7 7"/>',fire:'<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/>',brace:'<path d="M12 3l8 3v6c0 5-3.6 8-8 9.500C7.600 20 4 17 4 12V6z"/><path d="M8 13l4-4 4 4"/>',reload:'<path d="M8 3h8v5l-1 2v11H9V10L8 8zM8 8h8M11 13h2M11 17h2"/>',bolt:'<path d="M3 8h7M2 12h6M4 16h6"/><path d="M13 5l7 7-7 7"/>',thump:'<path d="M12 3v9M8 8.500l4 4 4-4"/><path d="M5 16c2-1.300 12-1.300 14 0M2 20c4-2.200 16-2.200 20 0"/>',leap:'<path d="M3 20C5 7 15 3 20 12"/><path d="M15.500 11.500L20.200 12.500 21.500 8"/><path d="M2 21h6"/>',after:'<circle cx="8" cy="7" r="3"/><path d="M3 20c0-5 2-8 5-8s5 3 5 8M15 12h6M18 9l3 3-3 3"/>',barrier:'<path d="M5 4v16M12 4v16M19 4v16M5 8l7 4 7-4M5 16l7-4 7 4"/>',frag:'<circle cx="11" cy="14" r="7"/><path d="M11 7V4h4M15 4l3 2M8 14h6M11 11v6"/>',patch:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',arc:'<path d="M13 2L5 13h6l-2 9 9-12h-6z"/>',radio:'<path d="M12 12v9M8 21h8"/><circle cx="12" cy="9" r="2"/><path d="M7.500 4.500a6.500 6.500 0 0 0 0 9M16.500 4.500a6.500 6.500 0 0 1 0 9"/>',shield:'<path d="M12 2.500l8 3v6.500c0 5-3.600 8-8 9.500-4.400-1.500-8-4.500-8-9.500V5.500z" fill="currentColor"/>',halfshield:'<path d="M12 2.500l8 3v6.500c0 5-3.600 8-8 9.500-4.400-1.500-8-4.500-8-9.500V5.500z"/><path d="M4 12h16c0 5-3.600 8-8 9.500-4.400-1.500-8-4.500-8-9.500z" fill="currentColor"/>',armour:'<path d="M12 3l8 3v6c0 5-3.600 8-8 9.500C7.600 20 4 17 4 12V6z" fill="currentColor"/>',sound:'<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>',mute:'<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>'},Ze=s=>Gv(Wv[s]||"");var on=(s,t="",e="")=>{let i=document.createElement(s);return t&&(i.className=t),e&&(i.innerHTML=e),i},Cp=(s,t,e="")=>`<i class="pips ${e}">${Array.from({length:t},(i,n)=>`<b class="${n<s?"on":""}"></b>`).join("")}</i>`,jl=class{constructor(t,e){this.root=t,this.snd=e,t.innerHTML="";let i=(n,r)=>{let a=on("div",n,r);return t.append(a),a};this.world=i("world"),this.top=i("top",`<button class="sq" data-do="menu" aria-label="Menu">${Ze("menu")}</button><div class="goal"><strong></strong><span></span></div>`),this.radio=i("radio"),this.bannerEl=i("banner"),this.side=i("side",`<button class="sq" data-do="turnL" aria-label="Turn the view">${Ze("turn")}</button><button class="sq" data-do="centre" aria-label="Find them">${Ze("centre")}</button>`),this.dock=i("dock",'<div class="hint"></div><div class="panel"></div><div class="row"><div class="strip"></div><button class="end" data-do="end"><em>End turn</em></button></div><div class="acts"></div>'),this.hint=this.dock.querySelector(".hint"),this.panel=this.dock.querySelector(".panel"),this.squad=this.dock.querySelector(".strip"),this.acts=this.dock.querySelector(".acts"),this.endB=this.dock.querySelector(".end"),this.flashEl=i("flash"),this.credit=i("credit"),this.notes=new Map,this.tags=new Map,this.floats=[],this.chips=new Map,this.shields=[],this.done=new Set(JSON.parse(localStorage.getItem("safe/hints")||"[]")),this.last={}}attach(t){this.game=t,this.squad.innerHTML="",this.cards=new Map;for(let e of t.F.squad){let i=ye[e.kind],n=on("button","card");n.dataset.unit=e.id,n.style.setProperty("--c",i.color),n.innerHTML=`<div class="pic">${_s(e.kind,i.color)}</div><div class="ap"></div><div class="nm">${i.callsign}</div><div class="hp"></div><div class="st"></div>`,this.squad.append(n),this.cards.set(e.id,n)}this.sync()}sync(){let t=this.game;if(!t)return;let e=t.F;for(let r of e.squad){let a=this.cards.get(r.id),o=t.play?.of(r.id),l=o?.state||r.state,c=o?Math.max(0,o.hp):r.hp;a.classList.toggle("sel",t.sel===r&&!t.busy),a.classList.toggle("spent",r.ap<1&&l==="ok"),a.classList.toggle("down",l==="down"),a.classList.toggle("dead",l==="dead"),a.querySelector(".ap").innerHTML=l==="ok"?'<b class="on"></b>'.repeat(Math.max(0,r.ap))+"<b></b>".repeat(Math.max(0,2-r.ap)):"",a.querySelector(".hp").innerHTML=Cp(c,r.max),a.querySelector(".st").innerHTML=l==="dead"?"KIA":l==="down"?r.steady?"Steady":`Down: ${r.bleed}`:r.ow?Ze("eye"):r.brace?Ze("brace"):""}let i=e.moths.find(r=>r.kind==="clutch"),n=e.inView().filter(r=>r.kind!=="clutch").length;this.top.querySelector("strong").textContent=i?"Destroy the clutch":"Clear the street",this.top.querySelector("span").textContent=[`Turn ${e.s.turn}`,`${e.s.stats.saved} of 3 rescued`,n?`${n} in sight`:""].filter(Boolean).join("  \xB7  "),this.bars()}bars(){let t=this.game,e=t?.play;if(e)for(let i of e.actors.values()){let n=i.on&&i.state!=="dead"&&i.state!=="gone",r=this.tags.get(i.id);if(!n){r&&(r.remove(),this.tags.delete(i.id));continue}r||(r=on("div","tag "+i.side+(this.stars?.has(i.id)?" star":"")),this.world.append(r),this.tags.set(i.id,r));let a=(i.ow?Ze("eye"):"")+(i.brace?Ze("brace"):"")+(i.stun?"<u>Staggered</u>":"")+(i.state==="down"?`<u>${i.steady?"Steady":"Down"}</u>`:""),o=i.side==="civ"?"<s>Civilian</s>":`<div class="s">${a}</div>${i.side==="moth"&&zn[i.kind].armour?`<em>${Ze("armour")}</em>`:""}${Cp(Math.max(0,i.hp),i.max,i.side)}`;r.h!==o&&(r.innerHTML=o,r.h=o)}}place(){let t=this.game?.play;if(!t)return;let e=t.st;for(let[n,r]of this.tags){let a=t.of(n),o=e.screen(a.x,a.top+.16+(a.lift||0),a.z);r.style.visibility=o.on&&a.on&&a.dying===void 0?"":"hidden",r.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-100%)`}for(let n of this.notes.values()){let r=e.screen(...n.p);n.e.style.transform=`translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-100%)`}for(let[n,r]of this.chips){let a=t.of(n),o=e.screen(a.x,a.top+.16,a.z);r.style.transform=`translate(${o.x.toFixed(1)}px,${(o.y-17).toFixed(1)}px) translate(-50%,-100%)`}for(let n of this.shields){let r=e.screen(...n.p);n.e.style.transform=`translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-50%)`}let i=performance.now();this.floats=this.floats.filter(n=>{let r=(i-n.t)/n.life;if(r<0)return!0;if(r>=1)return n.e.remove(),!1;let a=e.screen(n.a.x,n.a.top+.35,n.a.z);return n.e.style.opacity=r<.7?1:(1-r)/.3,n.e.style.transform=`translate(${a.x.toFixed(1)}px,${(a.y-14-n.row*24-r*34).toFixed(1)}px) translate(-50%,-100%) scale(${r<.12?.6+r/.12*.55:Math.max(1,1.15-(r-.12))})`,!0})}float(t,e,i="",n=0){let r=performance.now(),a=this.floats.filter(l=>l.a===t&&r-l.t<500).length,o=on("div","float "+i);o.textContent=e,o.style.opacity=0,this.world.append(o),this.floats.push({a:t,e:o,t:r+n*1e3,life:1250,row:a})}chip(t,e,i){let n=this.chips.get(t);n||(n=on("div"),this.world.append(n),this.chips.set(t,n)),n.className="chip "+i,n.innerHTML=e,this.tags.get(t)?.classList.add("mute")}noChips(){for(let[t,e]of this.chips)e.remove(),this.tags.get(t)?.classList.remove("mute");this.chips.clear()}cover(t,e,i,n,r){this.noCover(),n.forEach((a,o)=>{if(!a)return;let[l,c]=[[0,-1],[1,0],[0,1],[-1,0]][o],h=on("div",`shield ${a===2?"full":"half"} ${r?"bad":""}`,Ze(a===2?"shield":"halfshield"));this.world.append(h),this.shields.push({e:h,p:[t+.5+l*.45,i+.55,e+.5+c*.45]})})}noCover(){for(let t of this.shields)t.e.remove();this.shields=[]}note(t,e,i){if(this.notes.get(t)?.e.remove(),this.notes.delete(t),!e)return;let n=on("div","tag echo",`<s>${e}</s>`);this.world.append(n),this.notes.set(t,{e:n,p:i})}film(t,e=[],i){document.body.classList.toggle("film",t),this.stars=t?new Set(e):null;for(let[n,r]of this.tags)r.classList.toggle("star",t&&e.includes(n));this.credit.innerHTML=t&&i?`<b>${i[0]}</b>${i[1]}`:""}actions(t){let e=this.game,i=e.F,n=ye[t.kind];if(t.state!=="ok"){this.acts.innerHTML="";return}let r=i.savable(t),a=[["fire","Fire","fire",`${t.ammo}/${hi[n.weapon].ammo}`]];r.length&&a.push(["steady","Save","patch",""]);for(let o of n.powers){let l=Le[o];a.push([o,l.name,l.icon,t.cd[o]>0?`${t.cd[o]}`:l.uses?`x${t.uses[o]}`:""])}a.push(["overwatch","Overwatch","eye",""]),t.ammo<hi[n.weapon].ammo&&a.push(["reload","Reload","reload",""]),a.length<7&&a.push(["brace","Brace","brace",""]),this.acts.innerHTML=a.map(([o,l,c,h])=>`<button class="act ${i.can(t,o)&&(o!=="fire"||i.targets(t).length>0)?"":"no"} ${e.mode===o?"cur":""} ${n.powers.includes(o)?"pw":""} ${o==="reload"&&!t.ammo?"nag":""}" data-act="${o}" style="--c:${n.color}">${Ze(c)}<span>${l}</span>${h?`<small class="${t.cd[o]>0?"cd":""}">${h}</small>`:""}</button>`).join(""),this.endB.classList.toggle("ready",i.up.every(o=>o.ap<1))}say(t,e){let i=this.game,n=t?i.F.unit(t):null,r=n?n.kind:"control",a=hd[r]?.[e]||n&&hd.any[e];if(!a)return;let o=performance.now();if(!["mate_down","mate_dead","see_atlas","see_clutch","clutch_dead","bolt","after","red","civ_dead"].includes(e)&&(o<(this.quiet||0)||["kill","miss","hurt"].includes(e)&&Math.random()<.45))return;this.quiet=o+2600;let c;do c=a[Math.floor(Math.random()*a.length)];while(a.length>1&&c===this.last[r+e]);this.last[r+e]=c;let h=i.F.squad.filter(u=>u.state!=="ok").pop();c=c.replace("{who}",h?ye[h.kind].callsign:"They"),c==="..."&&(c="(silence)"),this.line(n,c)}line(t,e){let i=t&&ye[t.kind],n=on("div","msg",`<div class="pic">${i?_s(t.kind,i.color):Ze("radio")}</div><p><b>${i?i.callsign:"Control"}</b>${e}</p>`);for(n.style.setProperty("--c",i?i.color:"#8fa0c8");this.radio.children.length>1;)this.radio.firstChild.remove();this.radio.append(n),setTimeout(()=>n.classList.add("out"),3300+e.length*25),setTimeout(()=>n.remove(),3700+e.length*25)}banner(t,e=""){let i=this.bannerEl;i.className="banner",i.offsetWidth,i.innerHTML=`<span>${t}</span>`,i.className="banner go "+e}turn(t,e){this.banner(t==="moth"?"Their move":`Turn ${e}`,t==="moth"?"bad":""),this.root.classList.toggle("theirs",t==="moth")}jolt(){let t=this.flashEl;t.className="flash",t.offsetWidth,t.className="flash go"}show(t,e=""){this.panel.innerHTML=t,this.panel.className="panel on "+e,this.hint.classList.remove("on")}hide(){this.panel.className="panel"}aim(t,e,i,n){let r=zn[e.kind],a=e.armour||0,o=Math.max(1,i.dmg[0]-a),l=Math.max(1,i.dmg[1]-a);this.show(`<button class="x" data-do="cancel" aria-label="Back">${Ze("x")}</button><div class="what"><strong>${r.name}</strong><span>${i.flanked?"No cover from you":i.cover===2?"Behind high cover":i.cover===1?"Behind low cover":r.tip}</span><div class="why">${i.parts.map(([c,h])=>`<i class="${h<0?"neg":""}">${c} ${h>0&&c!=="Aim"?"+":""}${h}</i>`).join("")}</div></div><div class="nums"><div><b>${i.hit}%</b><span>hit</span></div><div><b>${o===l?o:o+"-"+l}</b><span>damage</span></div><div><b>${i.crit}%</b><span>critical</span></div></div>${n>1?`<button class="nxt" data-do="next" aria-label="Next target">${Ze("next")}</button>`:""}<button class="go fire" data-do="go">Fire</button>`,"aim")}ask(t,e,i="Do it",n=!0,r=""){this.show(`<button class="x" data-do="cancel" aria-label="Back">${Ze("x")}</button><div class="what"><strong>${t}</strong><span>${e}</span></div>${n?`<button class="go ${r}" data-do="go">${i}</button>`:""}`)}tip(t){let e=Ap.find(i=>i.id===t);!e||this.done.has(t)||this.panel.classList.contains("on")||(this.hint.innerHTML=e.text,this.hint.classList.add("on"),this.tipId=t)}tipDone(t){this.done.has(t)||(this.done.add(t),localStorage.setItem("safe/hints",JSON.stringify([...this.done])),this.tipId===t&&this.hint.classList.remove("on"))}};var Ip=new L(0,-1,0),Vn=()=>new L,Hn=Vn(),fd=Vn(),Lp=Vn(),tc=Vn(),Pp=new We,qv=new We;function pd(s,t,e,i,n,r,a){Hn.subVectors(i,e);let o=Hn.length(),l=(n+r)*.999;o>l&&(Hn.multiplyScalar(l/o),o=l),o=Math.max(o,Math.abs(n-r)+.01),Hn.normalize();let c=(n*n-r*r+o*o)/(2*o),h=Math.sqrt(Math.max(0,n*n-c*c));tc.copy(a).addScaledVector(Hn,-a.dot(Hn)).normalize(),fd.copy(Hn).multiplyScalar(c).addScaledVector(tc,h),Lp.copy(Hn).multiplyScalar(o).sub(fd).normalize(),s.quaternion.setFromUnitVectors(Ip,fd.normalize()),Pp.setFromUnitVectors(Ip,Lp),t.quaternion.copy(qv.copy(s.quaternion).invert().multiply(Pp))}var md=["hips","spine","head","armL","foreL","armR","foreR","legL","shinL","legR","shinR","gun","wingL","wingR","earL","earR"],Xv=Object.fromEntries(md.map((s,t)=>[s,t])),Gn=class{constructor(t,e){this.d=t={hip:.6,thigh:.3,shin:.3,spine:.44,neck:.12,shoulder:.21,stance:.1,arm:.21,fore:.21,...t},this.root=new pe,this.tip=new pe,this.root.add(this.tip);let i=this.bone={};for(let c of md)i[c]=new Ln;this.tip.add(i.hips),i.hips.position.y=t.hip,i.hips.add(i.spine,i.legL,i.legR),i.spine.position.y=.04,i.spine.add(i.head,i.armL,i.armR,i.gun,i.wingL,i.wingR),i.head.position.set(0,t.spine+t.neck,t.headZ||0),i.head.add(i.earL,i.earR),i.earL.position.set(...t.ear||[.1,.15,0]),i.earR.position.set(-(t.ear?.[0]??.1),t.ear?.[1]??.15,t.ear?.[2]??0),i.armL.position.set(t.shoulder,t.spine-.05,0),i.armR.position.set(-t.shoulder,t.spine-.05,0),i.foreL.position.y=i.foreR.position.y=-t.arm,i.armL.add(i.foreL),i.armR.add(i.foreR),i.legL.position.x=t.stance,i.legR.position.x=-t.stance,i.shinL.position.y=i.shinR.position.y=-t.thigh,i.legL.add(i.shinL),i.legR.add(i.shinR),i.wingL.position.set(.09,t.spine-.06,-.12),i.wingR.position.set(-.09,t.spine-.06,-.12),this.root.updateMatrixWorld(!0);let n=md.map(c=>i[c]),r=new ri(n);e((c,h,u,d={})=>r.add(h,u,{...d,bone:Xv[c]}));let a=r.geometry(),o=new is(n),l=(c,h)=>{let u=new es(a,c);return u.frustumCulled=!1,u.castShadow=h,u.receiveShadow=h,this.tip.add(u),u.bind(o,new Ht),u};this.body=l(t.mat||Ie.body,!0),this.line=l(Ie.inkBody,!1),this.pose=this.rest(),this.goal=this.rest(),this.t=Math.random()*9,this.gait=0,this.mode="idle",this.speed=10}rest(){let t=this.d;return{hip:t.hip,sway:0,back:0,lean:0,twist:0,roll:0,hx:0,hy:0,fL:[t.stance*1.2,.02],fR:[-t.stance*1.2,-.02],fLy:0,fRy:0,gun:[0,.2,.2],gr:[0,0,0],hL:[.05,.2,.2],hR:[-.08,.2,.2],tipX:0,tipY:0,wing:0,ear:0}}set(t){this.goal={...this.rest(),...t}}snap(t){t&&this.set(t),this.pose=JSON.parse(JSON.stringify(this.goal))}solve(t){let e=this.pose,i=this.goal,n=1-Math.exp(-t*this.speed);for(let u in i)if(Array.isArray(i[u]))for(let d=0;d<i[u].length;d++)e[u][d]+=(i[u][d]-e[u][d])*n;else e[u]+=(i[u]-e[u])*n;let r=this.bone,a=this.d;r.hips.position.set(e.sway,e.hip,e.back),r.hips.rotation.set(0,e.twist*.35,e.roll),r.spine.rotation.set(e.lean,e.twist,0),r.head.rotation.set(e.hx-e.lean*.7,e.hy-e.twist*.8,-e.roll);let o=e.hip,l=Vn().set(0,0,1);for(let[u,d,f,g,x]of[[1,r.legL,r.shinL,e.fL,e.fLy],[-1,r.legR,r.shinR,e.fR,e.fRy]]){let m=Vn().set(g[0]-e.sway,x+0-o,g[1]-e.back);pd(d,f,d.position,m,a.thigh,a.shin,l.set(u*.18,.1,1))}r.gun.position.set(...e.gun),r.gun.rotation.set(...e.gr),r.gun.updateMatrix();let c=Vn().set(...e.hL),h=Vn().set(...e.hR);a.grip&&!this.free&&(h.set(...a.grip[0]).applyMatrix4(r.gun.matrix),c.set(...a.grip[1]).applyMatrix4(r.gun.matrix),this.freeL&&c.set(...e.hL)),pd(r.armL,r.foreL,r.armL.position,c,a.arm,a.fore,tc.set(.7,-.9,-.35).clone()),pd(r.armR,r.foreR,r.armR.position,h,a.arm,a.fore,tc.set(-.7,-.9,-.35).clone()),r.wingL.rotation.set(.1,-.25-e.wing,0),r.wingR.rotation.set(.1,.25+e.wing,0),r.earL.rotation.set(e.ear,0,-.12),r.earR.rotation.set(e.ear,0,.12),this.tip.rotation.x=e.tipX,this.tip.position.y=e.tipY}};var $v=(s,t,e)=>{let i=Math.max(0,-t/.17);return[s*(.97-.36*i**1.7),t*(t<0?1.06:1.02),e*(.97-.16*i*i)+.022*i]},Dp=s=>{let t=s.attributes.position;for(let e=0;e<t.count;e++)t.setXYZ(e,...$v(t.getX(e),t.getY(e),t.getZ(e)));return s},Np=(()=>{let s;return()=>(s||(s=Dp(new tn(.165,24,18)),s.computeVertexNormals(),s=s.toNonIndexed()),s)})(),Yv=(()=>{let s;return()=>{if(s)return s;let t=new tn(.1665,28,22,Math.PI*.12,Math.PI*.76,Math.PI*.2,Math.PI*.74),e=t.attributes.position,i=t.attributes.uv;Dp(t),t.computeVertexNormals();for(let n=0;n<e.count;n++)i.setXY(n,e.getX(n)/.36+.5,e.getY(n)/.4+.5);return t.setAttribute("glow",new Vt(new Float32Array(e.count).fill(.2),1)),s=t}})(),ec=(()=>{let s=new Map;return(t,e)=>{let i=t+","+e;if(!s.has(i)){let n=new Vr(t,e,7,1).toNonIndexed();n.rotateX(Math.PI),n.translate(0,-e/2,0),n.scale(1,1,.42),n.computeVertexNormals(),s.set(i,n)}return s.get(i)}})(),ic=(s,t,e=.1)=>{for(let[i,n,r,a,o,l,c=.158]of t)s("head",ec(r,a),l,{p:[Math.sin(i)*c,e+n,Math.cos(i)*c*.97],r:[-.16,i,o],shade:.05})},xd=512,_d=569,Up={rabbit:{iris:["#7d1f35","#ee5268"],lash:"#2a1a28",liner:!0,brow:"#4b322d",line:"#9c5552",lip:"#c2555c",tilt:9,open:1.08,extra:'<path d="M249 238 l13 13" stroke="#c98078" stroke-width="3.4" stroke-linecap="round"/>'},frog:{iris:["#235c24","#86d850"],lash:"#3a2620",brow:"#7a5230",line:"#a4604f",lip:"#b5685c",tilt:2,open:.74},civ:{iris:["#3a2f3c","#7a6470"],lash:"#2a2028",brow:"#3a2a2a",line:"#8a5548",lip:"#9c5a52",tilt:-7,open:1.05}},Fp={calm:{open:1,tilt:0},aim:{open:.72,tilt:4,wink:.42},shout:{open:1.08,tilt:7,mouth:"shout"},hurt:{open:.55,tilt:7,wink:.12,mouth:"grit"}},Zv={calm:s=>`<path d="M185 270 Q200 ${s.tilt>5?264:274} 216 ${s.tilt>5?271:266}" stroke="${s.line}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M193 280 Q201 283 209 280" stroke="${s.line}" stroke-width="2.4" opacity=".5" fill="none" stroke-linecap="round"/>`,shout:s=>`<path d="M179 262 Q200 252 222 262 Q224 290 201 293 Q178 290 179 262Z" fill="#4a1420" stroke="${s.line}" stroke-width="3"/><path d="M182 263 Q200 255 219 263 L217 269 Q200 263 184 269Z" fill="#fff"/><path d="M189 287 Q201 276 213 287 Q202 294 189 287Z" fill="#d8606a"/>`,grit:s=>`<path d="M181 265 Q200 259 221 265 L218 277 Q200 282 184 277Z" fill="#fff" stroke="${s.line}" stroke-width="3.4"/><path d="M182 271 Q200 272 220 271 M193 262 V280 M206 262 V280" stroke="${s.line}" stroke-width="1.8"/>`},Qv=(s,t)=>{let e=Up[s],i=Fp[t],n={...e,look:0,tilt:-e.tilt*.35},r=s==="rabbit"?31:28,a=`${s}${t}`,o=s==="rabbit"?214:209,l=e.tilt+i.tilt;return`<svg xmlns="http://www.w3.org/2000/svg" width="${xd}" height="${_d}" viewBox="110 109 180 200">${gs(a+"a",162,o,r,-1,{...n,open:e.open*i.open})}${gs(a+"b",238,o,r,1,{...n,open:e.open*(i.wink||i.open)})}${xs(160,o-33+l*.4,28,-1,l,e.brow,9)}${xs(240,o-33+l*.4,28,1,l,e.brow,9)}<path d="M201 226 L197 243 Q201 247 206 244" stroke="${e.line}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${Zv[i.mouth||"calm"](e)}${e.extra||""}</svg>`},gd=new Map;function vd(s,t){let e=s+t;if(gd.has(e))return gd.get(e);let i=document.createElement("canvas");i.width=xd,i.height=_d;let n=new Bi(i);n.colorSpace=Ve,n.anisotropy=4,gd.set(e,n);let r=new Image;return n.done=new Promise(a=>{r.onload=()=>{i.getContext("2d").drawImage(r,0,0,xd,_d),n.needsUpdate=!0,a()},r.onerror=a}),r.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(Qv(s,t)),n}var kp=()=>Promise.all(Object.keys(Up).flatMap(s=>Object.keys(Fp).map(t=>vd(s,t).done)));function yd(s,t){let e=Mn({map:vd(t,"calm"),transparent:!0,noDark:!0});e.depthWrite=!1,e.polygonOffset=!0,e.polygonOffsetFactor=-1;let i=new Yt(Yv(),e);i.position.y=.1,i.renderOrder=2,s.add(i);let n="calm",r=a=>{a!==n&&(n=a,e.map=vd(t,a))};return r.mesh=i,r}var lr="#2b3044",Md="#3b4260",vs="#4d5677",bn="#191c2a",nc="#7d86a3",ai="#12141f",Jv={shotgun:{grip:[[0,-.05,-.02],[0,-.03,.27]],tip:.55,make(s,t){s("gun",I(.075,.1,.36,.015),"#2a2d3d",{p:[0,.02,.05]}),s("gun",ee(.032,.032,.42,8),nc,{p:[0,.05,.36],r:[Math.PI/2,0,0]}),s("gun",I(.085,.07,.17,.02),t,{p:[0,0,.27]}),s("gun",I(.06,.12,.16,.02),"#2a2d3d",{p:[0,-.02,-.18],r:[.2,0,0]}),s("gun",I(.05,.12,.06,.01),ai,{p:[0,-.07,-.02]}),s("gun",I(.06,.05,.05,.01),"#fff",{p:[0,-.01,.53],glow:.7})}},rifle:{grip:[[0,-.05,-.04],[0,-.03,.28]],tip:.86,make(s,t){s("gun",I(.065,.1,.44,.015),"#38405c",{p:[0,.02,.06]}),s("gun",ee(.02,.024,.62,8),nc,{p:[0,.035,.5],r:[Math.PI/2,0,0]}),s("gun",ee(.035,.035,.12,8),ai,{p:[0,.035,.82],r:[Math.PI/2,0,0]}),s("gun",ee(.036,.036,.2,10),ai,{p:[0,.115,.06],r:[Math.PI/2,0,0]}),s("gun",ee(.03,.03,.01,10),t,{p:[0,.115,.165],r:[Math.PI/2,0,0],glow:1}),s("gun",I(.055,.13,.22,.02),"#6a4630",{p:[0,-.02,-.24],r:[.15,0,0]}),s("gun",I(.045,.12,.05,.01),ai,{p:[0,-.07,-.04]}),s("gun",I(.05,.12,.07,.01),ai,{p:[0,-.07,.12]}),s("gun",I(.07,.03,.2,.01),t,{p:[0,-.03,.26]})}},lmg:{grip:[[0,-.05,-.05],[0,-.06,.26]],tip:.68,make(s,t){s("gun",I(.11,.14,.46,.02),"#2f3450",{p:[0,.02,.05]}),s("gun",I(.09,.09,.28,.02),nc,{p:[0,.03,.38]}),s("gun",ee(.035,.035,.24,8),ai,{p:[0,.03,.58],r:[Math.PI/2,0,0]}),s("gun",I(.15,.15,.16,.03),t,{p:[.03,-.1,.1]}),s("gun",I(.08,.13,.18,.02),ai,{p:[0,0,-.24]}),s("gun",I(.03,.06,.2,.01),ai,{p:[0,.12,.05]})}},smg:{grip:[[0,-.05,-.03],[0,-.05,.19]],tip:.46,make(s,t){s("gun",I(.075,.1,.32,.015),"#e2e7f2",{p:[0,.02,.05]}),s("gun",ee(.026,.026,.2,8),nc,{p:[0,.03,.32],r:[Math.PI/2,0,0]}),s("gun",I(.05,.2,.07,.01),ai,{p:[0,-.11,.1]}),s("gun",I(.05,.09,.16,.01),ai,{p:[0,.01,-.17]}),s("gun",I(.08,.025,.2,.005),t,{p:[0,.05,.05],glow:.6})}}};function Kv(s,t,e={}){let i=e.wide||1,n=[i,1,i];s("hips",I(.27*i,.19,.2*i,.06),lr,{p:[0,0,0]}),s("hips",I(.3*i,.055,.225*i,.02),bn,{p:[0,.075,0],shade:0}),s("hips",I(.07,.06,.02,.01),t,{p:[0,.075,.115*i],shade:0});for(let r of[-1,1])s("hips",I(.07,.1,.12,.02),bn,{p:[r*.16*i,.03,.02]});s("spine",I(.31*i,.42,.21*i,.07,[1.12,1]),lr,{p:[0,.22,0]}),s("spine",I(.31*i,.23,.1,.05,[1.06,.9]),vs,{p:[0,.29,.085*i]}),s("spine",I(.3*i,.27,.1,.05),vs,{p:[0,.27,-.085*i]}),s("spine",I(.05,.2,.02,.008),t,{p:[.085*i,.3,.14*i],r:[-.05,0,0],shade:0,glow:.15});for(let r=0;r<3;r++)s("spine",I(.07,.09,.05,.015),bn,{p:[-.09+r*.085,.13,.12*i]});s("spine",ee(.07,.08,.1,10),bn,{p:[0,.46,0]}),s("spine",I(.2*i,.2,.09,.03),bn,{p:[0,.3,-.16*i]}),s("spine",I(.09,.07,.02,.01),t,{p:[0,.33,-.21*i],glow:.5,shade:0});for(let r of["L","R"]){let a=r==="L"?1:-1;s("arm"+r,Ne(.062*i,.13),lr,{p:[0,-.1,0]}),s("arm"+r,I(.15*i,.14,.17*i,.045),r==="L"?t:vs,{p:[a*.025,-.01,0]}),s("fore"+r,Ne(.058*i,.1),Md,{p:[0,-.09,0]}),s("fore"+r,I(.115*i,.13,.12*i,.03),vs,{p:[0,-.1,0]}),s("fore"+r,I(.118*i,.025,.123*i,.005),t,{p:[0,-.055,0],shade:0}),s("fore"+r,ce(.068*i,8,7),e.glove||bn,{p:[0,-.215,.01]}),s("leg"+r,Ne(.085*i,.17),lr,{p:[0,-.13,0]}),s("leg"+r,I(.14*i,.16,.09,.03),Md,{p:[a*.01,-.13,.05]}),s("shin"+r,Ne(.07*i,.15),lr,{p:[0,-.1,0]}),s("shin"+r,I(.135*i,.13,.08,.03),vs,{p:[0,0,.065]}),s("shin"+r,I(.155*i,.17,.17*i,.04),bn,{p:[0,-.18,0]}),s("shin"+r,I(.16*i,.09,.27*i,.035),ai,{p:[0,-.255,.045]}),s("shin"+r,I(.158*i,.025,.175*i,.005),t,{p:[0,-.115,0],shade:0})}}function Sd(s,t){s("head",Np(),t.skin,{p:[0,.1,0],shade:.1,glow:.08}),s("head",ee(.058,.066,.1,10),t.skin,{p:[0,-.06,-.015],shade:.5});for(let e of[-1,1])s("head",ce(.032,8,6),t.skin,{p:[e*.158,.08,-.005],s:[.6,1.1,.8]})}var jv={rabbit(s,t){Sd(s,{skin:"#f0c4a6"});let e="#e9dccb",i="#cbb7a2",n="#ff4d5e";s("head",ce(.184,18,13),e,{p:[0,.137,-.034],s:[1,.96,.98]}),ic(s,[[-1.15,.1,.05,.25,.1,i],[-.84,.135,.052,.17,.2,e],[-.5,.155,.052,.115,.35,e],[-.2,.163,.05,.12,.3,e],[.1,.165,.052,.095,-.1,e],[.42,.157,.052,.12,-.35,e],[.76,.14,.052,.15,-.3,e],[1.12,.1,.05,.25,-.1,i]]);for(let[r,a]of[[1.4,.28],[1.72,.33],[2.1,.29],[2.5,.32],[2.9,.27],[3.35,.31],[-1.4,.28],[-1.72,.33],[-2.1,.29],[-2.5,.32]]){let o=Math.sin(r)*.15,l=Math.cos(r)*.15-.03;s("head",ec(.058,a),Math.abs(a-.3)<.015?i:e,{p:[o,.17,l],r:[0,r,0],shade:.3}),s("head",ec(.0235,a*.38),n,{p:[o*1.02,.17-a*.625,l*1.02],r:[0,r,0],shade:0})}for(let r of[-1,1])s("head",ee(.055,.055,.05,10),ai,{p:[r*.185,.09,0],r:[0,0,Math.PI/2]}),s("ear"+(r>0?"L":"R"),I(.035,.29,.075,.015,[.7,.45]),Md,{p:[r*.02,.12,-.1],r:[-.75,0,-r*.14]}),s("ear"+(r>0?"L":"R"),I(.04,.17,.03,.01,[.7,.6]),t,{p:[r*.02,.14,-.085],r:[-.75,0,-r*.14],glow:.35});s("head",ar(.185,.018,14,Math.PI),ai,{p:[0,.09,0],r:[0,0,0]}),s("head",I(.09,.015,.015,.004),ai,{p:[.13,-.01,.1],r:[0,.9,0]}),s("hips",ce(.05,8,6),"#f4eee8",{p:[0,.05,-.135]})},frog(s,t){Sd(s,{skin:"#f2cdb0"});let e="#b98348",i="#cf9a5c";s("head",ce(.18,18,13),e,{p:[0,.137,-.034],s:[1,.95,.98]}),ic(s,[[-.95,.12,.05,.13,.5,e],[-.62,.15,.055,.15,.95,e],[-.3,.165,.058,.17,1.15,i],[.05,.168,.055,.17,1.2,e],[.42,.155,.05,.13,.85,i],[.8,.13,.05,.12,.2,e],[1.15,.1,.045,.13,0,e]]);for(let n of[-1,1])s("head",I(.05,.12,.12,.02),e,{p:[n*.155,.09,-.03]}),s("head",ee(.078,.085,.075,14),ai,{p:[n*.09,.275,.095],r:[1.05,0,-n*.12]}),s("head",ce(.068,12,8),t,{p:[n*.093,.295,.13],s:[1,.9,.9],glow:.5,shade:0});s("head",ar(.193,.024,18),bn,{p:[0,.2,-.028],r:[Math.PI/2-.35,0,0]}),s("spine",I(.22,.08,.2,.03),"#e8e6ea",{p:[0,.46,0]}),s("spine",I(.16,.1,.05,.02),t,{p:[0,.42,.105]})},three(s,t){s("head",ce(.2,14,11),vs,{p:[0,.1,0],s:[1,1.04,1.04]}),s("head",I(.36,.1,.36,.05,[.7,.75]),vs,{p:[0,.22,-.01]}),s("head",I(.32,.11,.1,.04),t,{p:[0,.1,.155],glow:.55,shade:0}),s("head",I(.24,.12,.12,.04),lr,{p:[0,-.02,.13]});for(let e of[-1,1])s("head",ee(.07,.07,.06,10),bn,{p:[e*.2,.08,0],r:[0,0,Math.PI/2]});s("head",I(.06,.05,.3,.02),t,{p:[0,.29,-.01],shade:0});for(let e of[-1,1])s("spine",I(.17,.12,.24,.05),t,{p:[e*.24,.43,0],r:[0,0,-e*.25]})},four(s,t){s("head",ce(.19,14,11),"#dfe5f0",{p:[0,.1,0],s:[1,1.05,1.02]}),s("head",an([[-.14,.05],[-.15,-.02],[-.06,-.08],[.06,-.08],[.15,-.02],[.14,.05]],.08),t,{p:[0,.11,.145],glow:.55,shade:0}),s("head",I(.16,.08,.1,.03),"#aab4c8",{p:[0,-.03,.12]}),s("head",I(.03,.16,.03,.01),ai,{p:[-.17,.25,-.05]}),s("head",ce(.025,6,5),t,{p:[-.17,.34,-.05],glow:1.2}),s("spine",I(.24,.28,.12,.04),"#dfe5f0",{p:[0,.27,-.2]}),s("spine",I(.12,.035,.02,.005),t,{p:[0,.3,-.265],glow:.9,shade:0}),s("spine",I(.035,.12,.02,.005),t,{p:[0,.3,-.265],glow:.9,shade:0})}};function Op(s,t){let e=Jv[t.weapon],i=s==="three"?1.16:s==="rabbit"?.94:1,n=s==="three"?1.05:s==="rabbit"?.95:1,r=new Gn({shoulder:.2*i,grip:e.grip,ear:[.15,.2,-.04]},a=>{Kv(a,t.color,{wide:i}),jv[s](a,t.color),e.make(a,t.color)});return r.tip.scale.setScalar(n),r.tipLen=e.tip,r.kind=s,r.top=1.55*n,(s==="rabbit"||s==="frog")&&(r.face=yd(r.bone.head,s)),r}var ty=["#8a5a6b","#4f7a78","#a8763f","#5b6aa0","#6f8a4f","#9a4f4f"];function Bp(s){let t=ty[s%6],e=["#e8b594","#8d5a3c","#c98f68","#f0c8ac"][s%4],i=["#2a1f24","#6b4530","#b9b2ba","#15131c"][s*3%4],n=new Gn({shoulder:.18},r=>{r("hips",I(.28,.24,.22,.06),t),r("spine",I(.3,.42,.22,.08,[1.1,1]),t,{p:[0,.2,0]}),r("spine",ee(.11,.13,.09,10),"#e8e2dc",{p:[0,.44,0]}),Sd(r,{skin:e}),r("head",ce(.182,16,12),i,{p:[0,.138,-.035]}),ic(r,[[-.9,.12,.055,.14,.2,i],[-.45,.155,.058,.13,.4,i],[0,.165,.058,.12,.3,i],[.45,.155,.058,.13,-.3,i],[.9,.12,.055,.15,-.2,i]]);for(let a of["L","R"])r("arm"+a,Ne(.065,.13),t,{p:[0,-.1,0]}),r("fore"+a,Ne(.058,.12),t,{p:[0,-.09,0]}),r("fore"+a,ce(.055,8,6),e,{p:[0,-.21,0]}),r("leg"+a,Ne(.08,.17),"#2f3348",{p:[0,-.13,0]}),r("shin"+a,Ne(.068,.17),"#2f3348",{p:[0,-.12,0]}),r("shin"+a,I(.13,.08,.24,.03),"#1a1a24",{p:[0,-.26,.04]})});return n.top=1.1,n.kind="civ",n.face=yd(n.bone.head,"civ"),n}var wn="#d8cdb8",Ed="#a89a94",Td="#7d6f78",Ci="#4a3f58",ln="#2a2236",Ad="#ffb347",Sa=(s,t)=>an([[0,.05],[.18,.2],[.5,.28],[.72,.18],[.7,-.06],[.6,-.2],[.62,-.42],[.46,-.62],[.36,-.52],[.26,-.74],[.12,-.56],[.03,-.2]].map(([e,i])=>[e*s*t,i*s]),.02);function zp(s,t,e={}){s("head",ce(.17*t,12,9),Td,{p:[0,.06*t,0],s:[1,.95,1]}),s("head",I(.17*t,.17*t,.1*t,.03,[1.3,1]),wn,{p:[0,.03*t,.13*t],r:[.15,0,0],shade:.4});for(let i of[-1,1]){s("head",ce(.085*t,12,9),e.eye||Ad,{p:[i*.115*t,.09*t,.1*t],glow:1,shade:.3}),s("head",I(.03*t,.13*t,.03*t,.01),ln,{p:[i*.045*t,-.09*t,.17*t],r:[.3,0,i*.25]});let n="ear"+(i>0?"L":"R");s(n,I(.018,.34*t,.018,.004),ln,{p:[i*.04*t,.14*t,.02],r:[.35,0,-i*.35]});for(let r=0;r<6;r++)for(let a of[-1,1])s(n,I(.075*t,.014,.012,.003),Ed,{p:[i*.04*t+i*r*.017*t+a*.034*t,(.05+r*.045)*t,0+r*.012*t],r:[0,0,a*.5-i*.3],noInk:!0})}}function ey(){let s=new Gn({hip:.62,thigh:.33,shin:.33,spine:.4,shoulder:.17,arm:.25,fore:.27,stance:.09,headZ:.07,ear:[.06,.16,.03]},t=>{t("hips",ce(.13,10,8),Ci,{s:[1,1.1,1]});for(let e=0;e<4;e++)t("hips",ce(.13-e*.022,9,7),e%2?Td:Ci,{p:[0,-.02-e*.075,-.1-e*.07],s:[1,.9,1]});t("spine",I(.24,.38,.2,.08,[1.2,1.1]),Ci,{p:[0,.2,0]});for(let e=0;e<3;e++)t("spine",I(.2-e*.03,.045,.04,.015),wn,{p:[0,.27-e*.08,.115]});for(let e=0;e<13;e++){let i=e/13*Math.PI*2;t("spine",Ri(.085),e%2?Ed:"#c4b7ae",{p:[Math.cos(i)*.15,.4+Math.sin(i*3)*.02,Math.sin(i)*.12],r:[i,i,0],s:[1,1.35,1]})}zp(t,1);for(let[e,i]of[["L",1],["R",-1]]){t("arm"+e,Ne(.04,.2,7),Ci,{p:[0,-.12,0]}),t("fore"+e,Ne(.034,.2,7),ln,{p:[0,-.12,0]});for(let n of[-.03,.03])t("fore"+e,I(.022,.13,.022,.006,[1,1]),wn,{p:[0,-.3,n],r:[n*5,0,0]});t("leg"+e,Ne(.052,.22,7),Ci,{p:[0,-.15,0]}),t("shin"+e,Ne(.038,.24,7),ln,{p:[0,-.15,0]}),t("shin"+e,I(.07,.05,.2,.02),wn,{p:[0,-.31,.05]}),t("wing"+e,Sa(.95,i),"#9c8a86",{p:[0,0,-.03],shade:.45}),t("wing"+e,Sa(.7,i),"#6b5a6b",{p:[i*.04,-.03,-.045],shade:.2,noInk:!0}),t("wing"+e,ee(.09,.09,.012,14),ln,{p:[i*.43,.03,-.062],r:[Math.PI/2,0,0],noInk:!0}),t("wing"+e,ee(.05,.05,.014,12),Ad,{p:[i*.43,.03,-.066],r:[Math.PI/2,0,0],glow:.7,noInk:!0}),t("wing"+e,ee(.09,.09,.05,14),"#d8a05c",{p:[i*.43,.03,-.03],r:[Math.PI/2,0,0],noInk:!0,glow:.15})}});return s.free=!0,s.kind="duster",s.top=1.5,s}function iy(){let s=new Gn({hip:.78,thigh:.4,shin:.4,spine:.72,shoulder:.42,arm:.46,fore:.5,stance:.2,headZ:.2,neck:-.02,ear:[.08,.2,.03]},t=>{t("hips",I(.46,.34,.38,.12),Ci);for(let e=0;e<4;e++)t("hips",ce(.24-e*.04,10,8),e%2?Td:Ci,{p:[0,-.04-e*.1,-.2-e*.11]});t("spine",I(.62,.72,.46,.16,[1.35,1.2]),Ci,{p:[0,.36,0]});for(let e=0;e<4;e++)t("spine",I(.56-e*.06,.13,.1,.04),wn,{p:[0,.58-e*.15,.24-e*.015],r:[-.1,0,0],shade:.4});for(let e=0;e<20;e++){let i=e/20*Math.PI*2;t("spine",Ri(.16),e%2?Ed:"#c4b7ae",{p:[Math.cos(i)*.36,.72+Math.sin(i*3)*.04,Math.sin(i)*.24],r:[i,i,0],s:[1,1.3,1]})}zp(t,1.35,{eye:"#ff7a4a"});for(let[e,i]of[["L",1],["R",-1]]){t("arm"+e,Ne(.13,.3,9),Ci,{p:[0,-.2,0]}),t("arm"+e,I(.36,.3,.38,.1),wn,{p:[i*.05,0,0],shade:.4});for(let n=0;n<3;n++)t("arm"+e,I(.07,.2,.07,.02,[.1,.1]),"#efe6d2",{p:[i*(.12+n*.03),.18-n*.06,-.1+n*.1],r:[0,0,-i*(.3+n*.2)]});t("fore"+e,I(.26,.46,.28,.08,[.75,.75]),Ci,{p:[0,-.24,0]}),t("fore"+e,I(.3,.3,.32,.08),wn,{p:[0,-.26,0],shade:.45});for(let n of[-.1,0,.1])t("fore"+e,I(.07,.24,.07,.02,[1.6,1.6]),"#efe6d2",{p:[0,-.57,n],r:[n,0,0]});t("leg"+e,Ne(.13,.24,9),Ci,{p:[0,-.18,0]}),t("shin"+e,Ne(.1,.24,9),ln,{p:[0,-.16,0]}),t("shin"+e,I(.2,.22,.12,.04),wn,{p:[0,-.02,.09]}),t("shin"+e,I(.24,.1,.38,.04),wn,{p:[0,-.36,.07]}),t("wing"+e,Sa(1.75,i),"#a5614a",{p:[0,0,-.14],shade:.5}),t("wing"+e,Sa(1.35,i),"#d8a05c",{p:[i*.06,-.05,-.16],shade:.35,noInk:!0}),t("wing"+e,Sa(1.05,i),"#6b3a4a",{p:[i*.1,-.08,-.175],shade:.2,noInk:!0});for(let[n,r,a,o]of[[.17,ln,0,-.185],[.11,"#ff7a4a",.8,-.19],[.05,ln,0,-.195]])t("wing"+e,ee(n,n,.012,16),r,{p:[i*.68,.05,o],r:[Math.PI/2,0,0],glow:a,noInk:!0})}});return s.free=!0,s.kind="atlas",s.top=2.15,s}var bd=class{constructor(){this.root=new pe,this.tip=new pe,this.root.add(this.tip);let t=6,e=Array.from({length:t},()=>new Ln);e.forEach((o,l)=>{o.position.set(0,.2,.36-l*.16),this.tip.add(o)}),this.bones=e,this.root.updateMatrixWorld(!0);let i=new ri(e),n=[.17,.2,.21,.19,.15,.1];for(let o=0;o<t;o++){i.add(ce(n[o],12,9),o%2?"#cdbfb0":"#e0d5c4",{bone:o,s:[1.08,.95,.8],shade:.5}),i.add(I(n[o]*1.3,.06,.1,.02),Ci,{bone:o,p:[0,n[o]*.82,0]});for(let l of[-1,1]){i.add(I(.035,.2,.035,.008,[1.8,1.8]),ln,{bone:o,p:[l*n[o]*1,-.1,0],r:[0,0,l*.5]}),o<5&&i.add(ce(.035,7,5),"#c77dff",{bone:o,p:[l*n[o]*.95,.04,.02],glow:.8,noInk:!0});for(let c=0;c<2;c++)i.add(I(.012,.16,.012,.002),ln,{bone:o,p:[l*(.05+c*.05),n[o]+.04,-.02],r:[-.4,0,-l*.4],noInk:!0})}}i.add(I(.26,.2,.14,.05),"#5b3a3f",{bone:0,p:[0,.03,.12]});for(let o of[-1,1]){i.add(an([[0,0],[.09,.05],[.1,.16],[.02,.27],[.04,.14],[-.02,.05]].map(([l,c])=>[l*o,c]),.05),"#f0e6cf",{bone:0,p:[o*.06,-.02,.16],r:[Math.PI/2,0,0]});for(let l=0;l<2;l++)i.add(ce(.03,7,6),Ad,{bone:0,p:[o*(.055+l*.05),.09-l*.03,.18],glow:1.4,noInk:!0})}let r=i.geometry(),a=new is(e);for(let[o,l]of[[Ie.body,!0],[Ie.inkBody,!1]]){let c=new es(r,o);c.frustumCulled=!1,c.castShadow=l,c.receiveShadow=l,this.tip.add(c),c.bind(a,new Ht),l?this.body=c:this.line=c}this.t=Math.random()*9,this.kind="grub",this.top=.75,this.go=0,this.rear=0,this.want=0}solve(t){this.t+=t*(this.go?17:2.4),this.rear+=(this.want-this.rear)*(1-Math.exp(-t*12)),this.bones.forEach((e,i)=>{let n=Math.sin(this.t-i*.95)*(this.go?.075:.018),r=Math.max(0,1-i/2.6)*this.rear;e.position.set(Math.sin(this.t*.5-i*.7)*(this.go?.05:.02),.19+n+r*.34,.36-i*.16-r*.1),e.rotation.x=-r*.9+n*2})}},wd=class{constructor(){this.root=new pe,this.tip=new pe,this.root.add(this.tip);let t=new ri;t.add(ce(.52,16,12),"#d5c9e2",{p:[0,.72,0],s:[1,1.5,.95],shade:.5});for(let i=0;i<9;i++){let n=i/9*Math.PI*2;t.add(Ne(.07,.9),"#bfb2d0",{p:[Math.cos(n)*.46,.55,Math.sin(n)*.42],r:[Math.sin(n)*.35,0,-Math.cos(n)*.35],shade:.5})}t.add(an([[-.1,.5],[-.2,.1],[-.07,-.42],[.05,-.45],[.18,.05],[.08,.48]],.1),"#e07dff",{p:[0,.78,.47],glow:1.3,noInk:!0});for(let i=0;i<8;i++)t.add(ce(.1+i%3*.04,9,7),i%2?"#c77dff":"#cfc4dc",{p:[Math.cos(i*2.4)*.6,.2+i%4*.28,Math.sin(i*2.4)*.45],glow:i%2?.6:.05});let e=t.mesh({mat:Ie.body});this.tip.add(e),this.body=e.body,this.line=e.line,this.t=0,this.kind="clutch",this.top=1.7}solve(t){this.t+=t;let e=1+Math.sin(this.t*1.6)*.025;this.tip.scale.set(e,2-e,e)}},Hp=s=>s==="grub"?new bd:s==="duster"?ey():s==="atlas"?iy():new wd;var ba=new Ht,Rd=new We,ny=new L,Cd=new L,Vp=new kt,sy=new L(0,0,1),sc=new L,rc=class{constructor(t,e,i,n){this.m=new Fr(e,i,n),this.m.frustumCulled=!1,this.m.count=n,this.n=n,this.k=0,this.list=Array(n).fill(null),ba.makeScale(0,0,0);for(let r=0;r<n;r++)this.m.setMatrixAt(r,ba),this.m.setColorAt(r,Vp.set("#fff"));t.add(this.m)}add(t){let e=this.k=(this.k+1)%this.n;this.list[e]={t:0,life:.6,v:[0,0,0],g:0,s:.1,drag:0,r:Math.random()*7,...t,p:[...t.p]},this.list[e].s*=this.fine||1,this.m.setColorAt(e,Vp.set(t.c||"#fff")),this.m.instanceColor.needsUpdate=!0,this.live=!0}tick(t){if(!this.live)return;let e=!1;for(let i=0;i<this.n;i++){let n=this.list[i];if(!n)continue;if(n.t+=t,n.t<0){e=!0;continue}let r=n.t/n.life;if(r>=1){this.list[i]=null,ba.makeScale(0,0,0),this.m.setMatrixAt(i,ba);continue}e=!0;let a=Math.exp(-n.drag*t);for(let l=0;l<3;l++)n.v[l]*=a,n.p[l]+=n.v[l]*t;n.v[1]-=n.g*t,n.floor!==void 0&&n.p[1]<n.floor&&(n.p[1]=n.floor,n.v[1]*=-.35,n.v[0]*=.6,n.v[2]*=.6);let o=n.s*(n.grow?Math.sin(Math.min(1,r*1.15+.12)*Math.PI):1-r*r);if(n.long){sc.set(...n.v);let l=sc.length();Rd.setFromUnitVectors(sy,sc.normalize()),Cd.set(o,o,Math.min(1.4,l*.05)+o)}else Rd.setFromAxisAngle(sc.set(.4,.8,.45).normalize(),n.r+n.t*(n.spin||0)),Cd.set(o,o*(n.flat||1),o);this.m.setMatrixAt(i,ba.compose(ny.set(...n.p),Rd,Cd))}this.m.instanceMatrix.needsUpdate=!0,this.live=e}},me=(s=1)=>(Math.random()-.5)*2*s,ac=class{constructor(t,e){this.st=t;let i=e,n=Ri(1,1).clone();this.g=new pe,i.add(this.g),n.setAttribute("glow",new Vt(new Float32Array(n.attributes.position.count),1)),n.setAttribute("color",new Vt(new Float32Array(n.attributes.position.count*3).fill(1),3)),this.fine=1,this.puffs=new rc(i,n,Ie.body,170),this.sparks=new rc(i,new xn(1,1,1),new di({blending:zi,transparent:!0,depthWrite:!1,toneMapped:!1}),170),this.temp=[]}hold(t,e,i){return this.g.add(t),this.temp.push({m:t,t:0,life:e,f:i}),t}glow(t,e=1){return new di({color:t,transparent:!0,opacity:e,blending:zi,depthWrite:!1,side:ci,toneMapped:!1})}tick(t){this.puffs.fine=this.sparks.fine=this.fine,this.puffs.tick(t),this.sparks.tick(t),this.temp=this.temp.filter(e=>{e.t+=t;let i=e.t/e.life;return i>=1?(this.g.remove(e.m),e.m.traverse?.(n=>{n.geometry?.dispose?.()}),!1):(e.f(e.m,i),!0)})}flash(t,e=16767392,i=30){let n=this.st.flash;n.color.set(e),n.position.set(...t),n.intensity=i}muzzle(t,e,i="#ffd9a0"){this.flash(t,i,34);for(let n=0;n<7;n++)this.sparks.add({p:t,v:[e[0]*(5+Math.random()*7)+me(1.6),e[1]*5+me(1.3),e[2]*(5+Math.random()*7)+me(1.6)],c:i,s:.035,life:.14,long:!0,drag:5});for(let n=0;n<2;n++)this.puffs.add({p:t,v:[e[0]+me(.3),.5,e[2]+me(.3)],c:"#a8acc0",s:.09,life:.5,grow:!0,drag:2})}tracer(t,e,i="#ffe6b0",n=.022){let r=Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),a=new Yt(new xn(n,n,1),this.glow(i));a.lookAt(e[0]-t[0],e[1]-t[1],e[2]-t[2]);let o=[0,1,2].map(l=>(e[l]-t[l])/r);return this.hold(a,.13,(l,c)=>{let h=Math.min(1,c*1.7),u=Math.max(0,c*1.7-.7),d=(h+u)/2;l.position.set(t[0]+(e[0]-t[0])*d,t[1]+(e[1]-t[1])*d,t[2]+(e[2]-t[2])*d),l.scale.set(1,1,Math.max(.05,(h-u)*r))}),o}impact(t,e="#ffd9a0",i=9){for(let n=0;n<i;n++)this.sparks.add({p:t,v:[me(3.4),Math.random()*3.6,me(3.4)],c:e,s:.028,life:.32+Math.random()*.2,long:!0,g:9,drag:1})}ichor(t,e=1){for(let i=0;i<9*e;i++)this.puffs.add({p:[t[0]+me(.12),t[1]+me(.15),t[2]+me(.12)],v:[me(2.2),1+Math.random()*2.6,me(2.2)],c:["#e07dff","#cfc4dc","#8a5aa8"][i%3],s:.055+Math.random()*.05,life:.65,g:8,floor:.03})}blood(t){for(let e=0;e<8;e++)this.puffs.add({p:t,v:[me(1.8),1+Math.random()*2,me(1.8)],c:"#a81f33",s:.045+Math.random()*.03,life:.6,g:9,floor:.02})}dust(t,e=12,i=["#cfc4b8","#a89a94","#8a7a86"],n=.16,r=1){for(let a=0;a<e;a++)this.puffs.add({p:[t[0]+me(.25),t[1]+Math.random()*.4,t[2]+me(.25)],v:[me(1.5),(.4+Math.random()*1.5)*r,me(1.5)],c:i[a%i.length],s:n*(.6+Math.random()*.8),life:.7+Math.random()*.6,grow:!0,drag:2.4})}ring(t,e,i,n=.5){let r=new Yt(new _n(.82,1,48).rotateX(-Math.PI/2),this.glow(i));r.position.set(t[0],t[1]+.06,t[2]),this.hold(r,n,(a,o)=>{let l=1-(1-o)**3;a.scale.setScalar(Math.max(.01,e*l)),a.material.opacity=1-o})}thump(t,e){this.flash([t[0],.8,t[2]],16734810,40),this.ring(t,e,"#ff4d5e",.55),this.ring(t,e*.7,"#ffd0c0",.4);for(let i=0;i<28;i++){let n=i/28*Math.PI*2;this.puffs.add({p:[t[0]+Math.cos(n)*.4,t[1]+.05,t[2]+Math.sin(n)*.4],v:[Math.cos(n)*6,.8+Math.random(),Math.sin(n)*6],c:i%2?"#8f8a9c":"#5c5a70",s:.13+Math.random()*.09,life:.75,grow:!0,drag:5})}for(let i=0;i<14;i++){let n=Math.random()*7;this.puffs.add({p:[t[0],t[1]+.1,t[2]],v:[Math.cos(n)*3,3+Math.random()*3,Math.sin(n)*3],c:"#4a4d60",s:.07+Math.random()*.06,life:.9,g:12,floor:.04})}this.st.shake=.5}boom(t,e){this.flash([t[0],1.2,t[2]],16752704,90),this.ring(t,e*1.15,"#ffb26b",.4);for(let i=0;i<26;i++)this.puffs.add({t:-i*.006,p:[t[0]+me(.3),t[1]+.2,t[2]+me(.3)],v:[me(4.4),1+Math.random()*3.4,me(4.4)],c:["#ffe0a0","#ff9a3c","#e0522f","#4a4656","#36344a"][Math.min(4,Math.floor(i/5))],s:.24+Math.random()*.24,life:.5+i*.028,grow:!0,drag:3.6});for(let i=0;i<22;i++)this.sparks.add({p:[t[0],t[1]+.3,t[2]],v:[me(9),2+Math.random()*7,me(9)],c:"#ffc46b",s:.04,life:.6,long:!0,g:12,drag:1});this.st.shake=.7}bolt(t,e,i="#8fdcff"){let n=new pe,r=this.glow(i),a=this.glow("#ffffff");this.hold(n,.42,(o,l)=>{let c=Math.floor(l*9);if(o.f!==c&&(o.f=c,o.clear(),c%4!==3))for(let[h,u,d]of[[r,.05,.3],[a,.018,.22]]){let f=t,g=8;for(let x=1;x<=g;x++){let m=x/g,p=x===g?0:d,v=[0,1,2].map(T=>t[T]+(e[T]-t[T])*m+me(p)),M=Math.hypot(v[0]-f[0],v[1]-f[1],v[2]-f[2]),y=new Yt(I(1,1,1,0),h);y.position.set((v[0]+f[0])/2,(v[1]+f[1])/2,(v[2]+f[2])/2),y.scale.set(u,u,M),y.lookAt(...v),o.add(y),f=v}}}),this.flash(e,8374527,45),this.impact(e,i,8)}streak(t,e){for(let i=0;i<2;i++)this.sparks.add({p:[t[0]+me(.15),t[1]+.2+Math.random()*1,t[2]+me(.15)],v:[0,.2,0],c:e,s:.06,life:.4})}mend(t,e="#8dffb0"){for(let i=0;i<16;i++){let n=i/16*7;this.sparks.add({t:-i*.025,p:[t[0]+Math.cos(n)*.35,t[1]+.1,t[2]+Math.sin(n)*.35],v:[0,1.7,0],c:e,s:.045,life:.7})}this.ring(t,.8,e,.6)}rubble(t,e,i,n){for(let r=0;r<14;r++)this.puffs.add({p:[t[0]+me(e/2),.3+Math.random()*.3,t[2]+me(i/2)],v:[me(2.6),1.5+Math.random()*3,me(2.6)],c:n[r%n.length],s:.09+Math.random()*.08,life:1.1,g:11,floor:.05,spin:8});this.dust(t,8)}};function Gp(s,t){let e=new ri;for(let i=0;i<9*s*t;i++)e.add(i%3?Ri(.06+Math.random()*.07):I(.22,.05,.1,.01),["#7d7a88","#5e5b6b","#8a6f58"][i%3],{p:[me(s/2-.1),.04,me(t/2-.1)],r:[Math.random(),Math.random()*7,Math.random()]});return e.mesh()}function Wp(){let s=new pe,t=new Be({transparent:!0,depthWrite:!1,side:ci,blending:zi,uniforms:{uTime:ze.uTime,uK:{value:0}},vertexShader:"varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"uniform float uTime, uK; varying vec2 vU; float hex(vec2 p) { p = abs(p); return max(dot(p, vec2(0.5, 0.866)), p.x); } void main() { vec2 p = vU * vec2(4.2, 6.0), r = vec2(1.0, 1.732), h = r * 0.5, a = mod(p, r) - h, b = mod(p - h, r) - h; vec2 q = dot(a, a) < dot(b, b) ? a : b; float e = smoothstep(0.40, 0.49, hex(q)), edge = smoothstep(0.44, 0.5, max(abs(vU.x - 0.5), abs(vU.y - 0.5))), w = 0.6 + 0.4 * sin(uTime * 3.0 + vU.y * 9.0); vec3 c = vec3(1.0, 0.68, 0.2); gl_FragColor = vec4(c * (0.16 + e * 0.6 * w + edge * 1.1), 0.9) * step(vU.y, uK); }"});for(let e of[-.1,.1]){let i=new Yt(new ui(1,1.4),t);i.position.set(0,.7,e),s.add(i)}return s.mat=t,s}var oc=new rs,Id=new L,Ld=new L,lc=class{constructor(t,e,i){this.st=t,this.city=e,this.level=i,this.flip=1;let n=new Set;for(let r of e.houses)r.stub.traverse(a=>n.add(a));this.solid=[],e.group.updateMatrixWorld(!0),e.group.traverse(r=>{if(r.isMesh&&!n.has(r)&&r.material===Ie.city){let a=r,o=null;for(;a;)e.props.includes(a)&&(o=a),a=a.parent;this.solid.push({o:r,prop:o})}})}clear(t,e,i=.3){Id.set(...t),Ld.set(...e).sub(Id);let n=Ld.length();oc.set(Id,Ld.normalize()),oc.near=.02,oc.far=n+i;for(let r of this.solid)if((!r.prop||!r.prop.broken)&&oc.intersectObject(r.o,!1).length)return!1;return!0}whole(t,e){let i=e[0]-t[0],n=e[2]-t[2],r=Math.hypot(i,n)||1,a=.27;return this.clear(t,e)&&[a,-a].every(o=>this.clear([t[0]-n/r*o,t[1]-.1,t[2]+i/r*o],e,0))}floor(t,e){let i=e[0]-t[0],n=e[2]-t[2],r=Math.hypot(i,n)||1;return[0,.8,-.8].every(a=>this.clear([t[0]-n/r*a,t[1],t[2]+i/r*a],e))}pick(t,e,i=[]){for(let n of t){let r=[...n.need||{front:"S",hit:"T",past:"T",wide:"T"}[n.kind]||"ST"].map(o=>e[o]).filter(Boolean),a=typeof n.at=="function"?n.at(0):n.at;if(a[1]<.15&&(a[1]=.15),!i.some(o=>r.some(l=>ry(o,a,l)<.42))&&!(n.near&&!this.floor(n.near,a))&&r.every(o=>this.whole(o,a))&&(!n.to?.at||this.clear(a,n.to.at,.2)&&r.every(o=>this.whole(o,n.to.at))))return n}return null}frame(t,e){let i=e[0]-t[0],n=e[2]-t[2],r=Math.hypot(i,n)||1,a=[i/r,0,n/r];return{u:a,r:[-a[2],0,a[0]],d:r}}put(t,e,i,n,r){return[t[0]+e.u[0]*i+e.r[0]*n,t[1]+r,t[2]+e.u[2]*i+e.r[2]*n]}shoulder(t,e,i){let n=this.frame(t,e),r=this.st.wide,a=[];for(let[o,l,c]of[[1,1,0],[-1,1,0],[1,.8,.35],[-1,.8,.35],[1,1.25,.9],[-1,1.25,.9]]){let h=o*this.flip;a.push({kind:"shoulder",fov:r?36:50,at:this.put(t,n,-1.7*l,h*(r?.72:.36),(r?1.38:1.78)+c),look:this.put(e,n,0,-h*Math.min(.5,n.d*.05),i*.62),to:{at:this.put(t,n,-1.45*l,h*(r?.68:.34),(r?1.36:1.72)+c),fov:r?32:45}})}return a}front(t,e,i=1){let n=this.frame(t,e),r=this.st.wide,a=[];for(let o of[1,-1])for(let[l,c,h]of[[1.75,.85,.78],[1.5,1.15,1.05],[2.1,.7,.5]]){let u=o*this.flip;a.push({kind:"front",fov:(r?35:47)*i,at:this.put(t,n,l,u*c,h),look:this.put(t,n,.1,-u*.06,(r?1.02:1.06)*i),to:{at:this.put(t,n,l*.88,u*c*.92,h+.04),fov:(r?32:43)*i}})}return a}both(t,e,i){let n=this.frame(t,e),r=this.st.wide,a=[],o=this.put(t,n,n.d/2,0,Math.max(0,(e[1]-t[1])/2)),l=r?38:48,c=Math.atan(Math.tan(l*Math.PI/360)*innerWidth/innerHeight),h=(n.d/2+.75)/Math.tan(c);for(let u of[this.flip,-this.flip])for(let d of[.85,1.5])a.push({kind:"both",fov:l,at:this.put(o,n,-h*.3,u*h*.95,d),look:this.put(o,n,0,0,.72),to:{at:this.put(o,n,-h*.24,u*h*.86,d)}});return a}hit(t,e,i,n=1){let r=this.frame(t,e),a=this.st.wide,o=[],l=(a?1:1.15)*n;for(let c of[1,-1]){let h=c*this.flip;o.push({kind:"hit",fov:a?36:46,at:this.put(e,r,-2.1*l,h*1*l,.5+i*.28),look:this.put(e,r,.1,0,i*.55),to:{at:this.put(e,r,-1.85*l,h*1.15*l,.45+i*.28)}},{kind:"past",fov:a?38:48,at:this.put(e,r,1.9*l,h*.8*l,.4+i*.35),look:this.put(e,r,-.5,0,i*.55+.06),to:{at:this.put(e,r,1.7*l,h*.9*l,.36+i*.35)}})}for(let c of[1,-1])o.push({kind:"hit",fov:a?36:46,at:this.put(e,r,-2.4*l,c*.6,1.9+i*.3),look:this.put(e,r,0,0,i*.5)});return o}wide(t,e,i){let n=this.frame(t,e),r=this.st.wide,a=[],o=(r?2.6:3.4)+i*(r?1.5:1.7),l=this.flip;for(let[c,h]of[[1.3,1],[2.3,1],[2.9,.8]])for(let[u,d]of[[-.9,l*.45],[-.9,-l*.45],[-.3,l*.95],[-.3,-l*.95],[.85,l*.5],[.85,-l*.5]]){let f=this.put(e,n,o*h*u,o*h*d,c),g=1.1/Math.hypot(f[0]-e[0],f[2]-e[2]);a.push({kind:"wide",fov:r?38:50,at:f,near:[e[0]+(f[0]-e[0])*g,e[1]+.12,e[2]+(f[2]-e[2])*g],look:this.put(e,n,0,0,.45),to:{at:this.put(e,n,o*h*u*1.07,o*h*d*.88,c+.15)}})}return a}};function ry(s,t,e){let i=e[0]-t[0],n=e[2]-t[2],r=i*i+n*n||1,a=Math.max(0,Math.min(1,((s[0]-t[0])*i+(s[2]-t[2])*n)/r));return Math.hypot(s[0]-t[0]-i*a,s[2]-t[2]-n*a)}var cr=new L,ay=new Ht,cc=class{constructor(t,e,i,n){let r=t.rig.body,a=r.geometry.attributes.position,o=new Float32Array(a.count*3);t.g.updateMatrixWorld(!0);let l=e-t.g.position.x,c=i-t.g.position.z,h=n-t.y;for(let d=0;d<a.count;d++)r.isSkinnedMesh?r.getVertexPosition(d,cr):cr.fromBufferAttribute(a,d),cr.applyMatrix4(r.matrixWorld),o[d*3]=cr.x+l,o[d*3+1]=cr.y+h,o[d*3+2]=cr.z+c;let u=new we;u.setAttribute("position",new Ge(o,3)),this.u={uK:{value:0},uT:{value:0}},this.m=new Yt(u,new Be({transparent:!0,depthWrite:!0,side:Ti,uniforms:this.u,vertexShader:"varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",fragmentShader:"uniform float uK, uT; varying vec3 vP; void main() { vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float r = 1.0 - abs(dot(n, normalize(cameraPosition - vP))), l = step(0.45, fract(vP.y * 11.0 - uT * 0.5)), f = 0.85 + 0.15 * sin(uT * 5.0 + vP.y * 3.0); gl_FragColor = vec4(mix(vec3(0.42, 0.30, 0.78), vec3(0.85, 0.72, 1.0), r), (0.16 + l * 0.30 + r * 0.35) * f * uK); }"})),this.m.frustumCulled=!1,this.m.renderOrder=4,this.x=e,this.z=i,this.k=0,this.top=n+t.rig.top+.1,this.end=!1}tick(t){this.k=this.end?Math.max(0,this.k-t/.45):Math.min(1,this.k+t/.7),this.u.uK.value=this.k,this.u.uT.value+=t}};var Pd=s=>s*s*(3-2*s),qp=(s,t)=>{let e=(t-s)%(Math.PI*2);return e>Math.PI&&(e-=Math.PI*2),e<-Math.PI&&(e+=Math.PI*2),e},$p=(s=0)=>({gun:[-.07,.37-s*.02,.2],gr:[0,0,0],lean:.1,twist:.12,fL:[.13,.17],fR:[-.14,-.15],hip:.55}),wa={gun:[-.02,.17,.2],gr:[.55,.85,0],fL:[.12,.05],fR:[-.12,-.05],hip:.59},hc={gun:[-.03,.26,.2],gr:[.1,.45,0],fL:[.14,.17],fR:[-.13,-.17],hip:.38,lean:.24},Xp={grub:{v:3.7,up:.3},duster:{v:3.4,up:.5},atlas:{v:2.3,up:.6},squad:{v:4.9,up:.2},civ:{v:4.8,up:.2}},oy=new Set(["hurt","stun","dead","say","smash","vis"]),Dd=class{constructor(t,e){this.play=t,this.id=e.id,this.side=e.side,this.kind=e.kind,this.rig=e.side==="squad"?Op(e.kind,ye[e.kind]):e.side==="civ"?Bp(e.id):Hp(e.kind),this.g=this.rig.root,t.world.add(this.g),this.rig.body&&this.rig.line&&(this.through=up(this.rig.body,this.rig.line,e.side==="squad"?ye[e.kind].color:e.side==="civ"?"#ffffff":"#e0405a"),this.skin=Mn({rim:.75,noDark:!0,melt:!0}),this.rig.body.material=this.skin,this.rig.line.material=Gl(.017,329228,this.skin.melt)),this.x=e.x+.5,this.z=e.z+.5,this.y=t.floor(e.x,e.z),this.a=this.face=e.side==="squad"?Math.PI:e.side==="civ"?(e.look||0)*1.57:Math.random()*1.5-.7,this.hp=e.hp,this.max=e.max,this.state=e.state,this.on=!0,this.fade=1,this.stride=0,this.ow=e.ow,this.brace=e.brace,this.stun=e.stun,this.pop=0,this.rest(!0)}get top(){return this.y+this.rig.top+(this.rig.pose&&this.state==="ok"?this.rig.pose.hip-this.rig.d.hip:this.state==="down"?-1:0)}chest(){return[this.x,this.y+(this.kind==="grub"?.35:this.kind==="atlas"?1.3:this.rig.pose?this.rig.pose.hip+.3:.8),this.z]}rest(t){let e=this.rig;if(this.kind==="grub"||this.kind==="clutch"){this.kind==="grub"&&(e.go=0,e.want=this.awake?.35:0);return}let i;this.state==="down"?i={tipX:-1.45,tipY:.16,hip:.6,hL:[.3,.1,.08],hR:[-.02,.05,.16],fL:[.12,.1],fR:[-.16,.12],gun:[-.25,-.1,.1],gr:[1.4,0,.4]}:this.side==="squad"?i=this.ow?$p():this.brace?{...hc,hip:.34,lean:.42,hx:.2}:this.low?hc:wa:this.side==="civ"?i={hip:.3,lean:.55,hx:.35,hL:[.09,.42,.13],hR:[-.09,.42,.13],fL:[.12,.12],fR:[-.12,-.05]}:this.kind==="duster"?i={hL:[.27,.06,.26],hR:[-.27,.06,.26],lean:.28,hip:this.low?.4:.56,fL:[.12,.13],fR:[-.12,-.13],wing:this.awake?0:.5}:i={hL:[.62,-.06,.4],hR:[-.62,-.06,.4],lean:.38,hip:.68,wing:.05,fL:[.27,.2],fR:[-.27,-.16]},e.free=this.side!=="squad"||this.state==="down",e.speed=9,t?e.snap(i):e.set(i)}aimAt(t,e){this.face=Math.atan2(t-this.x,e-this.z)}run(t,e){let i=this.rig;if(this.kind==="grub"){i.go=1,i.want=0,(this.tread=(this.tread||0)+t*e)>.8&&(this.tread=0,this.play.footfall(this));return}if(!i.set)return;let n=this.kind==="atlas",r=Math.floor(this.stride/Math.PI+.5);this.stride+=t*Math.max(.6,e)*(n?2.1:2.5);let a=this.stride,o=i.d,l=o.thigh*(n?1.05:.95),c=g=>[Math.sin(a+g)*l,Math.max(0,Math.cos(a+g))*o.thigh*(n?.7:.55)],h=c(0),u=c(Math.PI),d=o.hip*(n?.86:.93)+Math.abs(Math.cos(a))**1.5*(n?.11:.045);i.speed=n?15:24,Math.floor(a/Math.PI+.5)!==r&&this.play.footfall(this);let f={hip:d,lean:.32,fL:[o.stance*.8,h[0]],fR:[-o.stance*.8,u[0]],fLy:h[1],fRy:u[1],twist:Math.sin(a)*(n?.26:.16),roll:Math.sin(a)*(n?.1:.03),sway:n?Math.sin(a)*.07:0,ear:.25};if(this.side==="squad")f.gun=[0,.2,.19],f.gr=[.25,1.05+Math.sin(a)*.12,.1];else if(this.side==="civ")f.hL=[.2,.15-u[0]*.3,u[0]*.8+.1],f.hR=[-.2,.15-h[0]*.3,h[0]*.8+.1];else{let g=n?2:1;f.hL=[.3*g,0,.2*g+u[0]],f.hR=[-.3*g,0,.2*g+h[0]],f.lean=.45}i.set(f)}fly(){let t=this.rig,e=this.play.t;t.speed=12,this.lift=Math.min(.5,(this.lift||0)+.02)+Math.sin(e*11)*.012,t.set({hip:.72,lean:.7,roll:Math.max(-.4,Math.min(.4,qp(this.a,this.face)*.6)),fL:[.09,-.32],fR:[-.09,-.4],fLy:.3,fRy:.26,hL:[.24,0,.34],hR:[-.24,0,.34],wing:Math.sin(e*24)*.85})}tick(t){this.a+=qp(this.a,this.face)*(1-Math.exp(-t*(this.kind==="atlas"?7:13)));let e=this.on?1:0;this.fade!==e&&(this.fade=e?Math.min(1,this.fade+t/.4):Math.max(0,this.fade-t/.8)),!this.fade&&this.later&&([this.x,this.z,this.y]=this.later,this.later=null);let i=this.gone?0:this.dying!==void 0?1-this.dying:this.fade;if(this.g.visible=i>.01&&(this.dying!==void 0||this.state!=="dead"&&this.state!=="gone"),!this.g.visible)return;let n=this.rig;if(this.skin&&(this.skin.melt.uMelt.value=i,this.skin.melt.uBurn.value=this.dying!==void 0?1:0,this.through.visible=this.on&&i>.95&&this.play.st.k<.3,n.body.castShadow=i>.5,n.face&&(n.face.mesh.visible=i>.7)),this.g.position.set(this.x,this.y+(this.lift||0),this.z),this.g.rotation.y=this.a,this.pop*=Math.exp(-t*9),this.g.scale.set(1+this.pop*.5,1-this.pop*.6,1+this.pop*.5),n.pose&&(n.t+=t,!this.moving&&this.state==="ok")){let r=Math.sin(n.t*2.1);n.goal.hip+=r*9e-4,n.goal.hx=r*.025,n.goal.ear=Math.sin(n.t*1.3)*.04,this.side==="civ"&&(n.goal.roll=Math.sin(n.t*19)*.012)}n.solve(t)}},dc=class{constructor(t,e,i,n,r){Object.assign(this,{st:t,city:e,F:i,hud:n,snd:r,actors:new Map,tweens:[],t:0,rate:1,slow:1,slowLeft:0,hurry:!1,echoes:new Map,lens:new lc(t,e,i.level),panes:new Map,world:new pe}),t.scene.add(this.world),this.fx=new ac(t,this.world);for(let a of i.s.units)this.actor(a);for(let a of i.s.f.gone)this.breakProp(a,!0);for(let a of i.s.barriers)this.raise(a.cells);this.sync(!0),t.see(i.s.vis,i.s.seen,!0)}dispose(){this.stop=!0,this.st.unfilm(!0),this.hud.film(!1);for(let t of[...this.echoes.keys()])this.forget(t);this.st.scene.remove(this.world),this.world.traverse(t=>{t.isSkinnedMesh&&t.geometry.dispose()});for(let t of this.city.props)t.visible=!0,t.broken=!1}floor(t,e){return Math.max(0,this.F.field.standAt(t,e))}actor(t){let e=this.actors.get(t.id);return e||(e=new Dd(this,t),this.actors.set(t.id,e)),e}of(t){return this.actors.get(t)}sync(t){let e=this.F,i=e.inView();for(let n of e.s.units){let r=this.actor(n);if(r.state=n.state,r.hp=n.hp,r.ow=n.ow,r.brace=n.brace,r.stun=n.stun,r.bleed=n.bleed,r.steady=n.steady,r.awake=n.awake,r.moving=!1,n.state==="dead"||n.state==="gone"){this.forget(n.id);continue}let a=n.side==="moth"?e.visible(n):n.side==="civ"?!!e.s.seen[e.field.i(n.x,n.z)]:!0,o=[n.x+.5,n.z+.5,this.floor(n.x,n.z)];if(t?r.on=a:this.show(r,a),!a&&r.fade>0&&!t?r.later=o:([r.x,r.z,r.y]=o,r.later=null),r.lift=0,r.low=e.field.covers(n.x,n.z).some(l=>l===1)&&!e.field.covers(n.x,n.z).some(l=>l===2),t&&(r.fade=r.on?1:0),n.side==="squad"&&n.state==="ok"){let l=i.filter(c=>e.sees(n,c)).sort((c,h)=>Math.hypot(c.x-n.x,c.z-n.z)-Math.hypot(h.x-n.x,h.z-n.z))[0];l&&r.aimAt(l.x+.5,l.z+.5)}else if(n.side==="moth"&&n.awake&&e.up.length){let l=[...e.up].sort((c,h)=>Math.hypot(c.x-n.x,c.z-n.z)-Math.hypot(h.x-n.x,h.z-n.z))[0];r.aimAt(l.x+.5,l.z+.5)}r.rest(t)}this.see(e.s.vis),this.hud.sync()}show(t,e,i){if(t.side!=="moth"){t.on=e;return}e?(t.on||(t.later&&([t.x,t.z,t.y]=t.later,t.later=null,t.fade=0),this.forget(t.id)),t.on=!0):t.on&&(t.on=!1,t.state==="ok"&&t.awake!==!1&&this.trace(t,i))}trace(t,e){this.forget(t.id);let[i,n]=e||[t.x,t.z],r=new cc(t,i,n,this.floor(Math.floor(i),Math.floor(n)));this.world.add(r.m),this.echoes.set(t.id,r),this.hud.note(t.id,"Last seen",[i,r.top,n])}forget(t){let e=this.echoes.get(t);e&&(this.echoes.delete(t),this.hud.note(t),e.end=!0,(this.fading||=[]).push(e))}see(t){this.st.see(t,this.F.s.seen);for(let[e,i]of this.echoes)t[this.F.field.i(Math.floor(i.x),Math.floor(i.z))]&&this.forget(e)}spot(t,e){this.see(t);let i=new Set(e);for(let n of this.actors.values())n.side==="moth"&&n.state==="ok"&&this.show(n,i.has(n.id))}footfall(t){!t.on||t.fade<.5||(this.snd.step(t.kind),t.kind==="atlas"?(this.st.shake=Math.max(this.st.shake,.17),this.fx.dust([t.x,t.y,t.z],5,["#6c6f86","#4f526a"],.13,.5),this.fx.ring&&this.fx.ring([t.x,t.y,t.z],.75,"#5a5f80",.35)):this.fx.puffs.add({p:[t.x,t.y+.04,t.z],v:[0,.3,0],c:"#7f86a8",s:t.kind==="grub"?.05:.07,life:.35,grow:!0}))}get films(){return localStorage.getItem("safe/film")!=="off"}film(t,e,i=[],n,r=i){if(!this.films)return null;let a=[...this.actors.values()].filter(l=>l.on&&!i.includes(l)&&(l.state==="ok"||l.state==="down")).map(l=>[l.x,0,l.z]),o=this.lens.pick(t,e,a);return o?(this.st.film(o),this.filmed=!0,this.hud.film(!0,r.map(l=>l.id),n),o):null}async cutBack(t=.3){if(!this.filmed)return;await this.wait(t),this.filmed=!1,this.hurry=!1,this.hud.film(!1);let e=this.st;Object.assign(e.view,e.goal);let i=new L;e.cam.getWorldDirection(i);let n=-(i.x*Math.sin(e.view.yaw)+i.z*Math.cos(e.view.yaw))<.25;e.unfilm(n),await this.wait(n?.15:.4)}slowmo(t,e){this.slow=t,this.slowLeft=e}lean(t,e){let i=this.F.field,n=[Math.floor(t.x),Math.floor(t.z)],r=[Math.floor(e.x),Math.floor(e.z)];if(i.clear(...n,...r))return null;for(let a of i.leans(...n))for(let o of i.leans(...r))if(i.clear(...a,...o))return{a:[a[0]-n[0],a[1]-n[1]],t:[o[0]-r[0],o[1]-r[1]]};return null}shift(t,e,i,n=.6){if(!e||!e[0]&&!e[1])return;let r=t.x,a=t.z;return this.tween(i,o=>{t.x=r+e[0]*n*Pd(o),t.z=a+e[1]*n*Pd(o)})}tween(t,e){return new Promise(i=>{if(t<=0)return e?.(1),i();this.tweens.push({t:0,dur:t,f:e,ok:i})})}wait(t){return this.tween(t)}tick(t){this.slowLeft>0&&(this.slowLeft-=t)<=0&&(this.slow=1);let e=Math.min(.12,t*this.rate*(this.hurry?3.5:this.slow));this.t+=e;let i=this.tweens;this.tweens=[];for(let n of i){n.t+=e;let r=Math.min(1,n.t/n.dur);n.f?.(r,e),r>=1?n.ok():this.tweens.push(n)}for(let n of this.actors.values())n.tick(e);this.fx.fine=this.st.k>.5?.5:1,this.fx.tick(e);for(let n of this.panes.values())n.rise<1&&(n.rise=Math.min(1,n.rise+e*3),n.mat.uniforms.uK.value=n.rise);for(let n of this.echoes.values())n.tick(e);this.fading?.length&&(this.fading=this.fading.filter(n=>(n.tick(e),n.k>0?!0:(this.world.remove(n.m),n.m.geometry.dispose(),!1)))),this.playing&&(this.st.busy=.2)}async cam(t,e,i={}){let n=this.st.view,r=Math.hypot(n.x-t,n.z-e);r<(i.slack??2.2)&&!i.dist||(this.st.look(t,e,i),await this.wait(Math.min(.55,.16+r*.03)))}raise(t){let[e,i]=[t[0],t[t.length-1]],n=e[0]===i[0]&&t.length>1;for(let[r,a]of t){let o=Wp();o.position.set(r+.5,0,a+.5),o.rotation.y=n?Math.PI/2:0,o.rise=0,this.world.add(o),this.panes.set(r+","+a,o)}}breakProp(t,e){let i=this.city.props[t],n=this.F.level.props[t];if(!i||i.broken)return;i.broken=!0,i.visible=!1;let r=Gp(n.w,n.d);r.position.copy(i.position),this.world.add(r),e||(this.fx.rubble([i.position.x,.3,i.position.z],n.w,n.d,n.kind==="planter"?["#33573f","#8b8795"]:n.kind==="barrier"?["#a9a6b0","#e0522f"]:["#a5774a","#7d7a88","#5e5b6b"]),this.snd.crash())}async play(t){this.playing=!0,this.hurry=!1;for(let e=0;e<t.length;e++){let i=t[e];if(this.stop||(this.filmed&&!oy.has(i.t)&&await this.cutBack(),this.stop))return;if(i.t==="move"&&i.dash){let n=[i];for(;t[e+1]?.t==="move"&&t[e+1].dash&&!n.some(r=>r.id===t[e+1].id);)n.push(t[++e]);await Promise.all(n.map((r,a)=>this.wait(a*.12).then(()=>this.on_move(r,!0))));continue}await this["on_"+i.t]?.(i,t,e)}this.stop||(await this.cutBack(.45),this.playing=!1,this.hurry=!1,this.st.speed=7,this.sync())}async on_vis(t){this.see(t.vis)}async on_say(t){this.hud.say(t.who,t.key)}async on_turn(t){this.hud.turn(t.side,t.turn),this.snd.turn(t.side),await this.wait(t.side==="moth"?.75:.45)}async on_focus(t){let e=this.of(t.id);if(this.hurry=!1,!e.on)return;await this.wait(.2),this.st.speed=4.5,await this.cam(e.x,e.z,{slack:2});let i=e.rig,n=this.nearest(e);n&&e.aimAt(n.x,n.z),this.snd.growl(e.kind,.45),e.kind==="grub"?(i.want=.9,await this.wait(.4)):e.kind==="atlas"?(i.speed=5,i.set({hL:[.75,.1,.25],hR:[-.75,.1,.25],lean:.05,hip:.8,wing:.55,fL:[.28,.2],fR:[-.28,-.16]}),await this.wait(.65)):i.set&&(i.speed=8,i.set({hL:[.3,.1,.2],hR:[-.3,.1,.2],lean:.4,hip:.42,wing:.6,fL:[.13,.15],fR:[-.13,-.15]}),await this.wait(.4))}nearest(t){let e=null,i=1e9;for(let n of this.actors.values())if(n.side==="squad"&&n.state==="ok"){let r=Math.hypot(n.x-t.x,n.z-t.z);r<i&&(i=r,e=n)}return e}async on_reveal(t){let e=t.ids.map(a=>this.of(a)),i=e.filter(a=>this.F.unit(a.id));for(let a of e)a.awake=!0,this.show(a,!0);let n=i.reduce((a,o)=>a+o.x,0)/i.length,r=i.reduce((a,o)=>a+o.z,0)/i.length;this.st.speed=5,this.snd.contact(),this.hud.banner(e[0].kind==="clutch"?"Clutch located":"Contact","bad");for(let a of e)a.rest();this.st.look(n,r,{dist:Math.min(this.st.goal.dist,17)});for(let a of e)a.rig.set&&(a.pop=.4);await this.wait(1.05),this.st.speed=7}async on_move(t,e){e=e===!0;let i=this.of(t.id),n=i.side==="moth",r=this.F,a=t.how,o=Xp[i.kind]||Xp[i.side],l=t.path,c=t.seen,h=l.length-1,u=0,d=l[h],f=()=>{[i.x,i.z,i.y]=[d[0]+.5,d[1]+.5,this.floor(...d)],i.lift=0};if(n){if(!c.some(Boolean)){this.show(i,!1),i.fade>0?i.later=[d[0]+.5,d[1]+.5,this.floor(...d)]:f();return}h=Math.min(h,c.lastIndexOf(!0)+2),u=Math.max(0,c.indexOf(!0)-1),(u>0||!c[0])&&(i.on=!1,i.fade=0,i.later=null,[i.x,i.z]=[l[u][0]+.5,l[u][1]+.5],i.y=this.floor(...l[u]))}let g=a==="fly",x=a==="bolt",m=x?9.5:o.v*(e?1.25:1),p=x?.12:o.up,v=[[0,-1],[1,0],[0,1],[-1,0]],M=[],y=[0];for(let O=u+1;O<=h;O++){let[U,X]=l[O-1],[q,Y]=l[O],st=this.floor(U,X),Mt=this.floor(q,Y),Nt=Math.hypot(q-U,Y-X),Q=!g&&(Math.abs(Mt-st)>.4||Nt===1&&r.field.wall(U,X,v.findIndex(mt=>mt[0]===q-U&&mt[1]===Y-X))===.7);M.push({k:O,x0:U,z0:X,x1:q,z1:Y,y0:st,y1:Mt,hop:Q}),y.push(y[y.length-1]+Nt+(Q?.7:0))}i.moving=!0;let T=y[y.length-1],b=Math.min(p,T/m),_=T/m+b,w=O=>O<b?m*O*O/(2*b):O>_-b?T-m*(_-O)**2/(2*b):m*(O-b/2),C=O=>m*Math.min(1,O/b,(_-O)/b),A=-1,D=!1,B=O=>{let U=M[O];U&&(i.aimAt(U.x1+.5,U.z1+.5),n&&(c[U.k]||c[U.k-1]&&U.k-1===u?this.show(i,!0):i.on&&!c[U.k]&&(D=!0,e||this.st.look(U.x0+.5,U.z0+.5),this.show(i,!1,[U.x0+.5,U.z0+.5]))))},N=O=>{let U=M[O];U&&t.vis[U.k-1]&&this.spot(t.vis[U.k-1],t.foes[U.k-1])};x?(this.snd.whoosh(),i.rig.face?.("shout"),this.chase(i)):!n&&i.side==="squad"&&(this.st.speed=3.2,this.st.look(d[0]+.5,d[1]+.5)),B(0),A=0;let z=0;if(M.length&&await this.tween(_,(O,U)=>{let X=O*_,q=Math.min(T,w(X));for(;A<M.length-1&&q>=y[A+1];)N(A),B(++A);let Y=M[A],st=Math.min(1,(q-y[A])/(y[A+1]-y[A]));i.x=Y.x0+.5+(Y.x1-Y.x0)*st,i.z=Y.z0+.5+(Y.z1-Y.z0)*st,i.y=Y.y0+(Y.y1-Y.y0)*Pd(st),Y.hop?i.lift=Math.sin(st*Math.PI)*.6:g||(i.lift=0),g?i.fly():i.run(U||.016,Math.max(.8,C(X))),x&&this.fx.streak([i.x,i.y,i.z],"#ff4d5e"),n&&!e&&!D&&(this.st.speed=3.6,this.st.look(i.x+Math.sin(i.a)*.8,i.z+Math.cos(i.a)*.8)),z=X}),M.length&&N(M.length-1),this.stop)return;if(i.moving=!1,n&&!c[c.length-1]){this.show(i,!1),await this.wait(e?.2:.45),i.fade>0?i.later=[d[0]+.5,d[1]+.5,this.floor(...d)]:f(),i.rest(),this.st.speed=7;return}if(g){let O=i.lift||0;await this.tween(.22,U=>{i.lift=O*(1-U*U)}),this.fx.dust([i.x,i.y,i.z],5,["#8a8398","#6c6f86"],.1,.4)}f(),i.low=r.field.covers(...d).includes(1),i.rest(),i.rig.face?.("calm"),n&&(i.pop=i.kind==="atlas"?.22:.3,i.kind==="atlas"&&this.footfall(i),await this.wait(e?.1:.22)),this.st.speed=7,x&&await this.cutBack(.25)}chase(t){let e=()=>[t.x-Math.sin(t.a)*2.3,t.y+1.15,t.z-Math.cos(t.a)*2.3],i=e();t.a=t.face,i.splice(0,3,...e());let n=this.st.wide;!this.films||!this.lens.clear([t.x,t.y+1,t.z],i)||(this.st.film({fov:n?50:62,at:(r,a)=>{let o=e(),l=1-Math.exp(-(a||0)*7);for(let c=0;c<3;c++)i[c]+=(o[c]-i[c])*l;return i},look:()=>[t.x+Math.sin(t.a)*1.2,t.y+.85,t.z+Math.cos(t.a)*1.2]}),this.filmed=!0,this.hud.film(!0,[t.id],["Rabbit","Bolt"]))}async on_react(t){let e=this.of(t.id);this.hud.float(e,"Overwatch",e.side==="squad"?"good":"bad"),this.snd.click(),this.slowmo(.4,.5),await this.wait(.2),this.slow=1,e.ow=!1}gunTip(t){let e=new L(0,.03,t.rig.tipLen||.5);return t.rig.bone.gun.updateWorldMatrix(!0,!1),e.applyMatrix4(t.rig.bone.gun.matrixWorld).toArray()}tall(t){return{grub:.62,duster:1.35,atlas:2,clutch:1.5}[t.kind]||1.4}size(t){return{grub:.82,atlas:1.5,clutch:1.45}[t.kind]||1}async on_shot(t,e,i){let n=this.of(t.from),r=this.of(t.to),a=n.side==="squad",o=hi[(a?ye:zn)[n.kind].weapon],l=e.slice(i+1,i+4).some(O=>(O.t==="dead"||O.t==="down")&&O.id===r.id),c=o.shots===1;this.show(n,!0),n.fade=1;let h=this.st.goal.dist,u=this.lean(n,r);n.aimAt(r.x,r.z),this.shift(n,u?.a,.3),t.reaction||this.shift(r,u?.t,.3,.4);let d=n.x+(u?.a[0]||0)*.6,f=n.z+(u?.a[1]||0)*.6,g=r.x+(!t.reaction&&u?.t[0]||0)*.4,x=r.z+(!t.reaction&&u?.t[1]||0)*.4,m=Math.hypot(d-g,f-x)||1;n.rig.set&&(n.rig.speed=a?8:9,n.rig.free=!a,n.rig.set(a?$p():{hL:[.14,.3,.46],hR:[-.14,.3,.46],lean:.05,hip:.6,wing:.55,fL:[.13,.16],fR:[-.13,-.16]}));let p=[d,n.y,f],v=[g,r.y,x],M=this.tall(r),y=(O,U)=>[O[0],O[1]+U,O[2]],T={S:y(p,1.05),T:y(v,M*.62)},b=a?[ye[n.kind].callsign,o.name]:null,_=null,w=this.lens;if(a){w.flip=Math.random()<.5?1:-1;let O=w.front(p,v,n.kind==="three"?1.12:1),U=w.shoulder(p,v,M);_=this.film([...m<3.2&&this.st.wide?w.both(p,v,M):[],...t.reaction||Math.random()<.5?[...U,...O]:[...O,...U]],T,[n,r],b,[r])}if(_)n.rig.face?.("aim"),this.st.goal.x=g,this.st.goal.z=x;else{let O=(d+g)/2,U=(f+x)/2,X=innerWidth<innerHeight;this.st.speed=6,this.st.look(a?O*.4+g*.6:O,a?U*.4+x*.6:U,{dist:Math.max(a&&l?11:13,Math.min(h,m*(X?2.5:1.9)+5))})}if(await this.wait(_?t.reaction?.45:.85:t.reaction?.22:a?.42:.6),this.stop)return;let C=o.shots,A=r.chest(),D=()=>{let O=(Math.random()<.5?-1:1)*(.45+Math.random()*.3),U=(A[2]-f)/m,X=-(A[0]-d)/m;return[A[0]+U*O+(A[0]-d)/m*3,A[1]+Math.random()*.5,A[2]+X*O+(A[2]-f)/m*3]},B=n.kind==="four"?"#9fdcff":n.kind==="frog"?"#c8ffa0":"#ffe0a0",N=o===hi.shotgun||o===hi.rifle,z=(O,U)=>{let X=o===hi.shotgun?6:1;for(let q=0;q<X;q++)this.fx.tracer(O,X>1?U.map(Y=>Y+(Math.random()-.5)*.5):U,B,o===hi.rifle?.035:.02)},W=async()=>{let O=this.gunTip(n),U=t.hit?A.map(X=>X+(Math.random()-.5)*.12):D();this.snd.shot(o.sound),z(O,U),this.fx.muzzle(O,[Math.sin(n.a),.02,Math.cos(n.a)]),n.rig.pose.gun[2]-=N?.14:.05,n.rig.pose.gr[0]-=N?.24:.1,N&&(n.rig.pose.lean-=.12,n.rig.pose.back-=.05),this.st.shake=Math.max(this.st.shake,N?.24:.11),c||await this.wait(.075)};if(a)if(!_||_.kind==="both"||!t.hit&&_.kind==="shoulder")for(let O=0;O<C;O++)await W();else{for(let X=0;X<Math.ceil(C/2);X++)await W();await this.wait(.15);let O=[0,1,2].map(X=>(A[X]-T.S[X])/m),U=X=>X.map((q,Y)=>q-O[Y]*Math.min(m*.8,3.4));if(this.film(w.hit(p,v,M,this.size(r)),T,[r],b)){l&&this.slowmo(.35,.5);for(let X=0;X<Math.max(1,C-Math.ceil(C/2));X++){let q=t.hit?A.map(Y=>Y+(Math.random()-.5)*.12):D();c&&await this.wait(.05),z(U(q),q),this.snd.shot(c?"far":o.sound),await this.wait(.07)}}else for(let X=Math.ceil(C/2);X<C;X++)await W()}else for(let O=0;O<C;O++){let U=[n.x+Math.sin(n.a)*.45,n.chest()[1]+.12,n.z+Math.cos(n.a)*.45],X=t.hit?A:D();this.snd.shot(o.sound),this.fx.flash(U,16757575,16),await this.tween(Math.min(.55,.16+m*.036),q=>{for(let Y=0;Y<2;Y++){let st=Math.sin(q*20+Y*3)*.12,Mt=[0,1,2].map(Nt=>U[Nt]+(X[Nt]-U[Nt])*q+(Nt!==1?st:Math.abs(st)));this.fx.sparks.add({p:Mt,c:Y?"#ffb347":"#c77dff",s:.07,life:.35}),this.fx.puffs.add({p:Mt,v:[0,.2,0],c:"#b8a89a",s:.07,life:.4,grow:!0})}})}if(r.push=[(g-d)/m,(x-f)/m],t.hit?(l&&a&&this.slowmo(.3,this.filmed?.55:.42),this.fx.impact(A,a?"#ffd9a0":"#ffb347",N?16:9),this.st.shake=Math.max(this.st.shake,.12)):(this.hud.float(r,"Miss","miss"),this.snd.miss(),await this.wait(_?.65:.4)),await this.wait(a?.12:.25),this.st.goal.dist=h,n.low=this.F.field.covers(Math.floor(n.x),Math.floor(n.z)).includes(1),u){let O=U=>U&&[-U[0],-U[1]];this.wait(_?.5:.1).then(()=>{this.shift(n,O(u.a),.3),!t.reaction&&r.state==="ok"&&this.shift(r,O(u.t),.3,.4)})}this.wait(.35).then(()=>{!n.moving&&n.state==="ok"&&(n.rest(),n.rig.face?.("calm"))})}async on_bite(t){let e=this.of(t.from),i=this.of(t.to),n=e.x,r=e.z;e.on=!0,e.aimAt(i.x,i.z),await this.cam((n+i.x)/2,(r+i.z)/2,{slack:1.5,dist:Math.min(14,this.st.goal.dist)});let a=Math.max(18,this.st.goal.dist);e.kind==="grub"?e.rig.want=1:(e.rig.speed=9,e.rig.set({hL:[.75,.75,.3],hR:[-.75,.75,.3],lean:-.15,hip:.76,wing:.7,fL:[.28,.28],fR:[-.28,-.2]})),this.snd.growl(e.kind),await this.wait(e.kind==="grub"?.42:.6),e.rig.set&&(e.rig.speed=26,e.rig.set({hL:[.2,-.1,.85],hR:[-.2,-.1,.85],lean:.65,hip:.66,wing:.2,fL:[.28,.35],fR:[-.28,-.25]})),await this.tween(.12,o=>{e.x=n+(i.x-n)*.42*o,e.z=r+(i.z-r)*.42*o}),t.hit?(this.snd.bite(),this.fx.impact(i.chest(),"#fff",6),this.st.shake=e.kind==="atlas"?.4:.18):(this.hud.float(i,"Dodged","miss"),this.snd.miss()),this.tween(.25,o=>{e.x=n+(i.x-n)*.42*(1-o),e.z=r+(i.z-r)*.42*(1-o)}).then(()=>e.rest()),t.hit&&this.slowmo(.15,.09),await this.wait(.3),this.st.goal.dist=a}async on_hurt(t){let e=this.of(t.id);e.hp=t.hp,this.hud.float(e,"-"+t.dmg,t.crit?"crit":e.side==="moth"?"dmg":"ouch"),t.crit&&this.hud.float(e,"Critical","critword",.12),e.pop=.55,e.side==="moth"?(this.fx.ichor(e.chest()),this.snd.squelch()):(this.fx.blood(e.chest()),this.snd.hurt(),e.side==="squad"&&this.hud.jolt()),e.rig.pose&&e.state==="ok"?(e.rig.pose.lean-=.5,e.rig.pose.hx-=.3):e.rig.bones&&(e.rig.rear+=.6),e.rig.face&&(e.rig.face("hurt"),this.wait(.8).then(()=>e.rig.face("calm"))),this.hud.bars(),await this.wait(this.filmed?.5:.34)}async on_stun(t){let e=this.of(t.id);e.stun=!0,this.hud.float(e,"Staggered","good",.15)}async on_down(t){let e=this.of(t.id);e.state="down",this.st.look(e.x,e.z,{dist:13}),this.snd.down(),this.slowmo(.5,1.2),e.rest(),e.rig.speed=6,this.hud.banner(`${ye[e.kind].callsign} is down`,"bad"),await this.wait(.7),this.st.goal.dist=21,await this.wait(.3),this.hud.sync()}async on_bleed(t){let e=this.of(t.id);e.bleed=t.left,await this.cam(e.x,e.z),this.hud.float(e,`Bleeding out: ${t.left}`,"ouch"),await this.wait(.6)}async on_dead(t){let e=this.of(t.id);if(e.side==="squad"){this.st.look(e.x,e.z,{dist:11}),this.snd.toll(),this.hud.banner(`${ye[e.kind].callsign} is dead`,"dead"),await this.wait(1.7),e.state="dead",this.st.goal.dist=21,this.hud.sync();return}if(e.side==="civ"){this.fx.blood(e.chest()),this.hud.banner("Civilian lost","bad"),e.state="dead",await this.wait(.6);return}let i=e.kind==="atlas",n=e.rig,[r,a]=e.push||[0,0],o=e.x,l=e.z,c=f=>[e.x,e.y+f,e.z];if(e.state="dead",this.hud.bars(),this.forget(e.id),this.snd.death(e.kind),this.fx.ichor(c(i?1.2:.5),i?3:1.5),e.kind==="clutch"){for(let f=0;f<7;f++)this.fx.ichor([o+(Math.random()-.5),e.y+.9,l+(Math.random()-.5)],2),this.st.shake=.25,e.pop=.25,await this.wait(.13);this.fx.boom(c(.3),2),this.snd.boom(),this.tween(.5,f=>{e.dying=f}).then(()=>{e.gone=!0}),await this.wait(.75);return}e.dying=0,n.set?(n.speed=i?5:11,n.set({tipX:-1.4,tipY:i?.3:.18,hip:n.d.hip*.9,lean:-.25,hx:-.4,fL:[.22,.28],fR:[-.2,.05],fLy:.25,hL:[n.d.arm*2,.35,.05],hR:[-n.d.arm*2,.3,-.05],wing:.7})):n.want=-.2,await this.tween(i?.65:.42,f=>{let g=1-(1-f)**2;e.x=o+r*(i?.25:.55)*g,e.z=l+a*(i?.25:.55)*g,n.set||(n.tip.rotation.z=g*Math.PI,n.tip.position.y=Math.sin(f*Math.PI)*.35+g*.3)}),this.snd.land(),this.fx.dust(c(.05),i?20:8,void 0,i?.26:.14,.6),i&&(this.st.shake=.4);let h=.95,u=0,d=this.tween(h,(f,g)=>{e.dying=f,(u+=g||0)>.045&&(u=0,this.fx.puffs.add({p:[e.x+(Math.random()-.5)*(i?1.3:.7),e.y+.15+Math.random()*.3,e.z+(Math.random()-.5)*(i?1.3:.7)],v:[r*.4,.5+Math.random()*.6,a*.4],c:["#cfc4b8","#a89a94","#c77dff"][Math.floor(Math.random()*3)],s:.07+Math.random()*.07,life:.9,grow:!0,drag:1}))}).then(()=>{e.gone=!0});await(this.filmed?this.wait(h*.75):this.wait(.3))}async on_smash(t){this.breakProp(t.prop),await this.wait(.06)}async on_leap(t){let e=this.of(t.id),[i,n]=t.from,[r,a]=t.to,o=this.floor(r,a),l=e.y,c=Math.hypot(r-i,a-n),h=[i+.5,l,n+.5],u=[r+.5,o,a+.5],d=this.lens,f=d.frame(h,u),g=this.st.wide,x=(T=.75)=>[e.x,e.y+(e.lift||0)+T,e.z],m=[ye[e.kind].callsign,"Leap"];e.moving=!0,e.aimAt(u[0],u[2]),e.rig.speed=16,e.rig.set({...hc,hip:.3,lean:.5});let p=[1,-1].flatMap(T=>[[-1.7,.8,.45],[-1.3,1.5,.6]].map(([b,_,w])=>({need:"S",kind:"leap",fov:g?46:56,at:d.put(h,f,b,T*_,w),look:()=>x()}))),v=[1,-1].flatMap(T=>[[2,.9,.35],[1.7,1.3,.8],[2.3,.3,1.2]].map(([b,_,w])=>({need:"T",kind:"land",fov:g?38:46,at:d.put(u,f,b,T*_,w),look:()=>x(.8)}))),M=this.film(p,{S:[h[0],h[1]+.8,h[2]]},[e],m);M||await this.cam((h[0]+u[0])/2,(h[2]+u[2])/2,{slack:3}),this.st.goal.x=u[0],this.st.goal.z=u[2],await this.wait(M?.5:.25),this.snd.leap(),this.fx.dust([e.x,e.y,e.z],9,["#9aa0b8"],.14,.4),this.fx.ring([e.x,e.y,e.z],.9,"#7ee04a",.4),e.rig.set({hip:.62,lean:.45,fL:[.13,-.1],fR:[-.13,-.25],fLy:.28,fRy:.2,gun:[-.02,.22,.2],gr:[.1,.6,0]});let y=!1;await this.tween((M?.62:.4)+c*.035,T=>{e.x=h[0]+(u[0]-h[0])*T,e.z=h[2]+(u[2]-h[2])*T,e.y=l+(o-l)*T,e.lift=Math.sin(T*Math.PI)*(1.5+c*.2),this.fx.streak([e.x,e.y+e.lift,e.z],"#7ee04a"),M&&T>.62&&!y&&(y=!0,this.film(v,{T:[u[0],u[1]+.8,u[2]]},[e],m))}),e.lift=0,e.y=o,e.pop=.5,e.rig.set({...hc,hip:.3}),this.snd.land(),this.fx.dust([e.x,e.y,e.z],9,["#9aa0b8"],.14,.4),this.st.shake=.2,this.spot(t.vis,t.foes),await this.wait(M?.35:.28),e.moving=!1,e.rest(),M&&await this.wait(.45)}async on_thump(t,e,i){let n=this.of(t.id),r=this.lens,a=[n.x,n.y,n.z],o=e.slice(i+1).filter(f=>f.t==="hurt").map(f=>this.of(f.id)),l=o[0],c=l?[l.x,n.y,l.z]:[n.x+Math.sin(n.a),n.y,n.z+Math.cos(n.a)],h=[ye[n.kind].callsign,"Thump"];l&&n.aimAt(l.x,l.z),r.flip=Math.random()<.5?1:-1;let u=r.front(a,c).map(f=>({...f,at:[f.at[0],n.y+.32,f.at[2]],to:void 0,fov:f.fov+8})),d=this.film([...u,...r.front(a,c)],{S:[a[0],a[1]+.9,a[2]]},[n],h);d||await this.cam(n.x,n.z,{slack:1.5,dist:14}),n.rig.face?.("shout"),await this.wait(d?.3:0),n.rig.speed=11,n.rig.set({hip:.62,lean:-.15,fL:[.12,.25],fLy:.42,fR:[-.1,-.05],gun:[0,.3,.18],gr:[-.6,.6,0]}),await this.wait(d?.45:.3),n.rig.speed=34,n.rig.set({hip:.42,lean:.4,fL:[.17,.26],fR:[-.14,-.16],gun:[0,.18,.2],gr:[.4,.7,0]}),await this.wait(.06),this.snd.thump(),d&&(this.st.shake=.8,this.fx.dust(a,14,["#8f8a9c","#5c5a70"],.16),await this.wait(.1),this.film(r.wide(c,a,Kt.thumpRadius),{T:[a[0],a[1]+.8,a[2]]},[n,...o],h)),this.fx.thump(a,Kt.thumpRadius);for(let f of o){let g=Math.hypot(f.x-n.x,f.z-n.z)||1;f.push=[(f.x-n.x)/g,(f.z-n.z)/g]}await this.wait(d?.45:.3),this.st.goal.dist=20,this.wait(.6).then(()=>n.rig.face?.("calm"))}async on_frag(t,e,i){let n=this.of(t.id),r=[t.x+.5,this.floor(t.x,t.z)+.15,t.z+.5],a=[n.x,n.y+1.1,n.z],o=this.lens,l=[n.x,n.y,n.z],c=[r[0],r[1]-.15,r[2]],h=[ye[n.kind].callsign,"Frag"],u=e.slice(i+1).filter(x=>x.t==="hurt").map(x=>this.of(x.id));n.aimAt(r[0],r[2]),o.flip=Math.random()<.5?1:-1;let d=this.film(o.front(l,c,n.kind==="three"?1.12:1),{S:[l[0],l[1]+1,l[2]]},[n],h);d||await this.cam((n.x+r[0])/2,(n.z+r[2])/2),this.st.goal.x=r[0],this.st.goal.z=r[2],n.rig.speed=12,n.rig.freeL=!0,n.rig.set({...wa,hL:[.3,.6,-.15],twist:.5}),await this.wait(d?.55:.22),n.rig.speed=26,n.rig.set({...wa,hL:[.15,.4,.5],twist:-.35,lean:.3}),this.snd.throw();let f=new Yt(new ss(.09,1),this.fx.glow("#ffb02e"));this.world.add(f);let g=!d;await this.tween(d?.8:.5,x=>{!g&&x>.3&&(g=!0,this.film(o.wide(l,c,Kt.fragRadius),{T:[c[0],c[1]+.5,c[2]]},u,h)),f.position.set(a[0]+(r[0]-a[0])*x,a[1]+(r[1]-a[1])*x+Math.sin(x*Math.PI)*2,a[2]+(r[2]-a[2])*x)}),await this.wait(.16),this.world.remove(f),n.rig.freeL=!1;for(let x of u){let m=Math.hypot(x.x-r[0],x.z-r[2])||1;x.push=[(x.x-r[0])/m,(x.z-r[2])/m]}this.fx.boom(r,Kt.fragRadius),this.snd.boom(),await this.wait(d?.45:.3),n.rest()}async on_arc(t){let e=this.of(t.id),i=t.ids.map(d=>this.of(d)),n=this.lens,r=[e.x,e.y,e.z],a=[i.reduce((d,f)=>d+f.x,0)/i.length,i[0].y,i.reduce((d,f)=>d+f.z,0)/i.length],o=Math.max(.8,...i.map(d=>Math.hypot(d.x-a[0],d.z-a[2]))),l=[ye[e.kind].callsign,"Arc"];e.aimAt(i[0].x,i[0].z),n.flip=Math.random()<.5?1:-1;let c=this.film(n.front(r,a,e.kind==="three"?1.12:1),{S:[r[0],r[1]+1,r[2]]},[e],l);c||await this.cam((e.x+i[0].x)/2,(e.z+i[0].z)/2),this.st.goal.x=a[0],this.st.goal.z=a[2],e.rig.speed=10,e.rig.freeL=!0,e.rig.set({...wa,hL:[.06,.42,.5],lean:.05,fL:[.13,.17],fR:[-.14,-.14]});let h=()=>[e.x+Math.sin(e.a)*.4,e.y+1.05,e.z+Math.cos(e.a)*.4];if(await this.wait(.26),c){this.snd.zap();for(let d=0;d<3;d++)this.fx.impact(h(),"#8fdcff",7),this.fx.flash(h(),8374527,26),await this.wait(.13);this.film(n.wide(r,a,o),{T:[a[0],a[1]+.6,a[2]]},i,l),await this.wait(.12)}let u=h();for(let d of i)this.snd.zap(),this.fx.bolt(u,d.chest()),u=d.chest(),await this.wait(c?.2:.12);await this.wait(.2),e.rig.freeL=!1,e.rest()}async on_barrier(t){let e=this.of(t.by),i=t.cells[Math.floor(t.cells.length/2)],n=[i[0]+.5,e.y,i[1]+.5];e.aimAt(n[0],n[2]);let r=this.film(this.lens.shoulder([e.x,e.y,e.z],n,1.2),{S:[e.x,e.y+1,e.z],T:[n[0],n[1]+.7,n[2]]},[e],[ye[e.kind].callsign,"Barrier"]);r?await this.wait(.35):await this.cam(n[0],n[2]),e.rig.speed=13,e.rig.freeL=!0,e.rig.set({...wa,hL:[.1,.35,.48]}),await this.wait(.2),this.raise(t.cells),this.snd.shield(),this.fx.flash([i[0]+.5,1,i[1]+.5],16756782,30),this.see(t.vis),await this.wait(r?.8:.5),e.rig.freeL=!1,e.rest()}async on_barrierEnd(t){for(let[e,i]of t.cells){let n=e+","+i,r=this.panes.get(n);r&&(this.world.remove(r),this.panes.delete(n),this.fx.impact([e+.5,.8,i+.5],"#ffb02e",6))}}async on_heal(t){let e=this.of(t.id);await this.cam(e.x,e.z),t.by!==t.id&&this.of(t.by).aimAt(e.x,e.z),this.snd.heal(),this.fx.mend([e.x,e.y,e.z]),this.hud.float(e,"+"+(t.hp-Math.max(0,e.hp)),"good"),e.hp=t.hp,t.up&&(e.state="ok",e.rest(),e.rig.speed=4),this.see(t.vis),this.hud.bars(),await this.wait(.7)}async on_status(t){let e=this.of(t.id),i={overwatch:["Overwatch","good"],brace:["Braced","good"],reload:["Reloaded","good"],after:["Another action","good"],steady:["Steadied","good"],red:["Seeing red: 1 action back","red"]}[t.what];!i||!e.on||(e.side==="moth"&&t.what==="overwatch"&&(e.ow=!0,await this.cam(e.x,e.z,{slack:4})),this.hud.float(e,i[0],e.side==="moth"?"bad":i[1]),t.what==="reload"?this.snd.reload():t.what==="after"||t.what==="steady"?(this.of(t.by).aimAt(e.x,e.z),this.snd.heal(),this.fx.mend([e.x,e.y,e.z],"#c8ff9a")):this.snd.click(),t.what==="overwatch"&&(e.ow=!0),t.what==="brace"&&(e.brace=!0),e.rest(),await this.wait(.28))}async on_spawn(t){let e=this.F.unit(t.id),i=this.actor({...e,x:t.x,z:t.z});i.on=t.seen,i.fade=0,i.gone=!1,i.dying=void 0,i.awake=!0,t.seen&&(await this.cam(i.x,i.z),this.snd.hatch(),this.fx.ichor([i.x,.4,i.z],2),await this.wait(.5))}async on_rescue(t){let e=this.of(t.id),i=t.path;this.hud.float(e,"Go!","good"),this.snd.saved(),e.moving=!0,(async()=>{for(let n=1;n<i.length;n++){let[r,a]=i[n-1],[o,l]=i[n],c=Math.hypot(o-r,l-a);e.aimAt(o+.5,l+.5),await this.tween(c/4.8,(h,u)=>{e.x=r+.5+(o-r)*h,e.z=a+.5+(l-a)*h,e.run(u||.016,4.8),n>i.length-4&&(e.on=!1)})}e.state="gone"})(),await this.wait(.7)}async on_over(t){this.st.look(this.st.view.x,this.st.view.z,{dist:26}),await this.wait(1.2)}};var ys=(s,t=1,e=!1)=>new di({color:s,transparent:!0,opacity:t,depthWrite:!1,side:ci,toneMapped:!1,blending:e?zi:kn,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),uc=class{constructor(t,e){this.f=e,this.g=new pe,t.scene.add(this.g),this.parts={},this.t=0}y(t,e){return Math.max(0,this.f.standAt(t,e))+.05}put(t,e){return this.drop(t),e&&(e.renderOrder=3,e.traverse(i=>{i.renderOrder=3}),this.g.add(e),this.parts[t]=e),e}drop(...t){for(let e of t)this.parts[e]&&(this.g.remove(this.parts[e]),this.parts[e].traverse(i=>i.geometry?.dispose()),delete this.parts[e])}clear(){this.drop(...Object.keys(this.parts).filter(t=>!t.startsWith("ring")))}area(t,e,i,n={}){let r=new Set(e),a=this.f.w,o=[],l=[],c=n.w||.05,h=.5-c,u=(g,x,m,p,v,M)=>g.push(x,M,m,p,M,m,p,M,v,x,M,m,p,M,v,x,M,v);for(let g of r){let x=g%a,m=Math.floor(g/a),p=this.y(x,m),v=x+.5,M=m+.5,y=(C,A)=>C>=0&&C<a&&r.has(A*a+C)&&Math.abs(this.y(C,A)-p)<.4,T=y(x,m-1),b=y(x,m+1),_=y(x-1,m),w=y(x+1,m);u(l,x,m,x+1,m+1,p-.01),T||u(o,v-(_?.5:h+c),M-.5,v+(w?.5:h+c),M-h,p),b||u(o,v-(_?.5:h+c),M+h,v+(w?.5:h+c),M+.5,p),_||u(o,v-.5,M-.5,v-h,M+.5,p),w||u(o,v+h,M-.5,v+.5,M+.5,p)}let d=new pe,f=(g,x)=>{let m=new we;m.setAttribute("position",new Vt(g,3)),d.add(new Yt(m,x))};return f(l,ys(i,n.wash??.07)),f(o,ys(i,n.k??.85)),this.put(t,d)}ring(t,e,i=.42,n=.9){let r=new pe;return r.add(new Yt(new _n(i-.055,i,40).rotateX(-Math.PI/2),ys(e,n))),this.put(t,r)}pick(t){let e=this.ring("ringPick",t,.52,1);for(let i=0;i<4;i++){let n=new Yt(new Dn(.1,3).rotateX(-Math.PI/2),ys(t));n.position.set(Math.cos(i*Math.PI/2)*.64,0,Math.sin(i*Math.PI/2)*.64),n.rotation.y=-i*Math.PI/2+Math.PI,e.add(n)}return e}path(t,e){let i=new pe,n=ys(e,.95),r=t.map(([l,c])=>new L(l+.5,this.y(l,c)+.03,c+.5));for(let l=1;l<r.length;l++){let c=r[l-1],h=r[l],u=c.distanceTo(h),d=Math.max(1,Math.round(u/.33));for(let f=0;f<d;f++){let g=new Yt(new Dn(.055,8).rotateX(-Math.PI/2),n);g.position.lerpVectors(c,h,(f+.5)/d),g.position.y=Math.max(c.y,h.y)*(Math.abs(c.y-h.y)>.3?(f/d<.5?c.y:h.y)/Math.max(c.y,h.y):1),i.add(g)}}let a=r[r.length-1],o=new pe;return o.add(new Yt(new _n(.34,.42,4,1,Math.PI/4).rotateX(-Math.PI/2),n),new Yt(new Dn(.12,4).rotateX(-Math.PI/2),n)),o.position.copy(a),i.add(o),i.tip=o,this.put("path",i)}disc(t,e,i,n,r,a=0){let o=new pe;return o.add(new Yt(new _n(n-.07,n,56).rotateX(-Math.PI/2),ys(r,.95)),new Yt(new Dn(n,48).rotateX(-Math.PI/2),ys(r,.14))),o.position.set(e+.5,a+.07,i+.5),this.put(t,o)}tick(t){this.t+=t;let e=this.parts.path;e&&e.tip.scale.setScalar(1+Math.sin(this.t*6)*.07);let i=this.parts.ringPick;i&&(i.rotation.y=this.t*.5)}};var hr=(s,t)=>`${s} ${t}${s===1?"":"s"}`,fc=class{constructor({stage:t,city:e,fight:i,hud:n,snd:r,over:a}){Object.assign(this,{st:t,F:i,hud:n,snd:r,over:a,mode:"move",sel:null,busy:!1}),this.play=new dc(t,e,i,n,r),this.play.rate=localStorage.getItem("safe/fast")==="on"?1.7:1,this.marks=new uc(t,i.field),n.attach(this),this.save()}save(){this.F.s.over?localStorage.removeItem("safe/fight"):localStorage.setItem("safe/fight",JSON.stringify(this.F.s))}dispose(){this.play.dispose(),this.st.scene.remove(this.marks.g),this.gone=!0}start(){let t=this.F.up.find(e=>e.ap>0)||this.F.up[0];this.pick(t,!0),this.mood(),this.hud.tip("move")}mood(){this.snd.mood(this.F.moths.some(t=>t.awake&&t.kind!=="clutch")?Math.min(1,.55+this.F.inView().length*.12):.12)}pick(t,e){!t||t.state!=="ok"||(this.sel=t,this.mode="move",this.clear(),this.st.look(t.x+.5,t.z+.5,e?{dist:this.st.wide?19:22}:{}),this.refresh())}next(){let t=this.F.squad,e=t.indexOf(this.sel);for(let i=1;i<=t.length;i++){let n=t[(e+i)%t.length];if(n.state==="ok"&&n.ap>0)return this.pick(n)}this.refresh()}clear(){this.spot=this.target=null,this.marks.clear(),this.hud.hide(),this.hud.noChips(),this.hud.noCover()}cancel(){this.mode="move",this.clear(),this.refresh(),this.snd.tap()}refresh(){let t=this.sel,e=this.F;if(!t||this.busy||this.gone)return;if(this.hud.sync(),this.hud.actions(t),t.state!=="ok"){this.marks.drop("ringPick");return}if(this.marks.pick(ue(t).color).position.set(t.x+.5,this.play.floor(t.x,t.z)+.05,t.z+.5),this.mode==="move")if(this.reach=e.range(t),t.ap>0){let n=[],r=[];for(let[a,o]of this.reach.cost)(o<=ue(t).move+.01?n:r).push(a);t.ap>1&&this.marks.area("two",[...n,...r],"#ffb23e",{k:.7,wash:.03,w:.04}),this.marks.area("one",n,"#58c8ff",{wash:.09})}else this.marks.drop("one","two")}setMode(t){let e=this.sel,i=this.F;if(this.busy||!e)return;if(this.mode===t)return this.cancel();if(!i.can(e,t)){this.snd.no();let r=Le[t];this.hud.ask(r?.name||{fire:"Fire",overwatch:"Overwatch",brace:"Brace",reload:"Reload"}[t],e.cd[t]>0?`Ready in ${hr(e.cd[t],"turn")}. ${r.text}`:e.ammo<1&&(t==="fire"||t==="overwatch")?"Out of ammo. Reload first.":e.ap<1?"No actions left this turn.":r?r.text:"Not now.","",!1);return}this.snd.tap(),this.clear(),this.mode=t;let n=Le[t];if(t==="fire"){let r=i.targets(e);if(!r.length){this.mode="move",this.snd.no(),this.refresh(),this.hud.ask("Nothing in sight","Nobody to shoot from here.","",!1);return}this.list=r.sort((a,o)=>i.odds(e,o).hit-i.odds(e,a).hit),this.aim(this.list[0])}else if(t==="overwatch")this.hud.ask("Overwatch","Ends the turn. Shoots the first thing that moves where you can see it.","Hold");else if(t==="brace")this.hud.ask("Brace","Ends the turn. Takes another 20 off the aim of anything shooting at them until their next turn. Only works in cover.","Brace");else{if(t==="reload")return this.mode="move",this.act(()=>i.reload(e));if(t==="steady")this.target=i.savable(e)[0],this.hud.ask(`Save ${ue(this.target).callsign}`,"Stops the bleeding. They stay down until the fight is over.","Save");else if(n.target==="self"){this.marks.disc("zone",e.x,e.z,Kt[n.radius],"#ff4d5e",this.play.floor(e.x,e.z));let r=i.blast(e.x,e.z,Kt[n.radius]);for(let a of r)i.visible(a)&&this.hud.chip(a.id,`-${Math.max(1,n.dmg-(a.armour||0))}`,"hit");this.hud.ask(n.name,r.length?`Catches ${hr(r.length,"moth")}. ${n.text}`:`Nothing close enough yet. ${n.text}`,n.name)}else if(n.target==="move")this.reach=i.range(e),this.marks.area("one",[...this.reach.cost].filter(([,r])=>r<=ue(e).move+.01).map(([r])=>r),"#ff4d5e",{wash:.12}),this.hud.ask(n.name,`Pick a tile. ${n.text}`,"",!1);else if(n.target==="leap")this.spots=i.leapSpots(e),this.marks.area("one",this.spots.map(([r,a])=>i.field.i(r,a)),"#7ee04a",{wash:.1}),this.hud.ask(n.name,`Pick a tile. ${n.text}`,"",!1);else if(n.target==="tile"){this.marks.disc("range",e.x,e.z,n.range,"#ffb02e"),this.hud.ask(n.name,`Pick a tile. ${n.text}`,"",!1);let r=i.inView().filter(a=>Ye(a,e)<=n.range).sort((a,o)=>Ye(a,e)-Ye(o,e))[0];r&&t==="frag"&&this.tapTile(r.x,r.z)}else{if(this.list=i.powerTargets(e,t),!this.list.length){this.mode="move",this.refresh(),this.hud.ask(n.name,`Nobody to use it on from here. ${n.text}`,"",!1),this.snd.no();return}for(let r of this.list)this.hud.chip(r.id,n.name,"pick");this.choose(this.list[0])}}this.hud.actions(e)}choose(t){let e=this.mode,i=Le[e],n=this.F;if(this.target=t,this.ringOn(t,e==="arc"?"#45b8ff":"#8dffb0"),this.st.look(t.x+.5,t.z+.5),e==="arc"){this.hud.noChips();let r=n.arcChain(t);for(let a of r)this.hud.chip(a.id,"-2","hit");this.hud.ask(i.name,`Hits ${hr(r.length,"moth")} and staggers ${r.length>1?"them":"it"}. Never misses.`,"Arc")}else this.hud.ask(`${i.name}: ${t===this.sel?"themselves":ue(t).callsign}`,i.text,i.name)}ringOn(t,e){this.marks.ring("mark",e,.5).position.set(t.x+.5,this.play.floor(t.x,t.z)+.06,t.z+.5)}aim(t){let e=this.sel,i=this.F,n=i.odds(e,t);this.target=t,this.ringOn(t,"#ff4d5e"),this.st.look(e.x*.35+t.x*.65+.5,e.z*.35+t.z*.65+.5),this.play.of(e.id).aimAt(t.x+.5,t.z+.5);for(let r of this.list)this.hud.chip(r.id,`${i.odds(e,r).hit}%`,"odds "+(r===t?"cur ":"")+(i.odds(e,r).flanked?"flank":""));this.hud.aim(e,t,n,this.list.length),this.hud.tipDone("fire")}tapUnit(t){if(this.busy)return;let e=this.mode,i=this.F,n=this.sel;if(e==="fire"&&this.list.includes(t))return this.snd.tap(),t===this.target?void 0:this.aim(t);if(["after","patch","arc"].includes(e)&&this.list.includes(t))return this.snd.tap(),this.choose(t);if(Le[e]?.target==="tile")return this.tapTile(t.x,t.z);if(t.side==="squad"&&t.state==="ok")return this.snd.tap(),this.pick(t);if(t.side==="squad"&&t.state==="down"&&n&&i.can(n,"steady")&&i.savable(n).includes(t))return this.setMode("steady");if(t.side==="moth"&&n){i.can(n,"fire")&&i.targets(n).includes(t)?(this.setMode("fire"),this.mode==="fire"&&this.aim(t)):(this.clear(),this.mode="move",this.refresh(),this.ringOn(t,"#ff4d5e"),this.hud.ask(ue(t).name,`${hr(t.hp,"health")}. ${ue(t).tip}${n.ap<1?"":n.ammo<1?" Out of ammo.":" Not in sight from here."}`.replace("healths","health"),"",!1));return}t.side==="civ"&&(this.clear(),this.mode="move",this.refresh(),this.hud.ask("Civilian","Get somebody next to them and they will run for the van.","",!1))}tapTile(t,e){if(this.busy)return;let i=this.sel,n=this.F,r=n.field,a=r.i(t,e),o=this.mode;if(!i)return;let l=this.spot&&this.spot[0]===t&&this.spot[1]===e;if(o==="move"||o==="bolt"||o==="leap"){if(!(o==="leap"?this.spots.some(p=>p[0]===t&&p[1]===e):this.reach.cost.has(a)&&a!==this.reach.start&&(o==="move"?i.ap>=(this.reach.cost.get(a)<=ue(i).move+.01?1:2):this.reach.cost.get(a)<=ue(i).move+.01))){o==="move"&&(this.clear(),this.refresh()),this.snd.no();return}if(l)return this.go();this.spot=[t,e],this.snd.tap(),this.hud.noChips();let h=o==="bolt"?"#ff4d5e":o==="leap"?"#7ee04a":this.reach.cost.get(a)<=ue(i).move+.01?"#58c8ff":"#ffb23e";this.marks.path(o==="leap"?[[i.x,i.z],[t,e]]:this.reach.path(a),h);let u=r.covers(t,e),d=n.inView(),f=d.filter(p=>p.awake&&ue(p).cover&&r.sees(p.x,p.z,t,e)&&!r.coverFrom(t,e,p.x,p.z)).length;this.hud.cover(t,e,this.play.floor(t,e),u,f>0);let g=0;for(let p of d)if(Math.hypot(p.x-t,p.z-e)<=Sn(i).range&&r.sees(t,e,p.x,p.z)){let v=n.odds(i,p,{x:t,z:e});g++,this.hud.chip(p.id,`${v.hit}%`,"odds "+(v.flanked?"flank":""))}let x=Math.max(...u),m=r.standAt(t,e)>1;this.hud.ask(o==="move"?this.reach.cost.get(a)<=ue(i).move+.01?"Move: 1 action":"Run: 2 actions":Le[o].name,[m?"High ground.":"",x===2?"High cover.":x===1?"Low cover.":"Out in the open.",f?`${hr(f,"moth")} would have a clear shot.`:"",g?"Numbers show your chance to hit from there.":""].filter(Boolean).join(" "),o==="move"?"Move":Le[o].name);return}if(Le[o]?.target==="tile"){let c=Le[o];if(Ye(i,{x:t,z:e})>c.range+.01){this.snd.no();return}if(l)return this.go();if(this.spot=[t,e],this.snd.tap(),this.hud.noChips(),o==="frag"){this.marks.disc("zone",t,e,Kt[c.radius],"#ff8a3c",this.play.floor(t,e));let h=n.blast(t,e,Kt[c.radius],!0).filter(d=>d.side!=="moth"||n.visible(d)),u=h.filter(d=>d.side!=="moth").length;for(let d of h)this.hud.chip(d.id,"-3",d.side==="moth"?"hit":"oops");this.hud.ask(c.name,u?`Careful: this hits ${u} of ours.`:h.length?`Hits ${hr(h.length,"moth")}, and destroys low cover.`:"Destroys low cover. Nothing in the blast.","Throw",!0,u?"warn":"")}else{let h=n.barrierTiles(i,t,e);if(!h.length){this.snd.no();return}this.marks.area("zone",h.map(([u,d])=>r.i(u,d)),"#ffb02e",{wash:.35}),this.hud.ask(c.name,c.text,"Raise it")}return}o!=="move"&&this.cancel()}go(){let t=this.F,e=this.sel,i=this.mode,n=this.target,r=this.spot;if(this.busy)return;if(i==="move")return r?(this.hud.tipDone("move"),this.act(()=>t.move(e,...r))):void 0;if(i==="fire")return this.act(()=>t.shoot(e,n));if(i==="overwatch")return this.hud.tipDone("watch"),this.act(()=>t.overwatch(e));if(i==="brace")return this.act(()=>t.brace(e));if(i==="steady")return this.act(()=>t.steady(e,n));let a=Le[i];if(a.target==="self")return this.act(()=>t.power(e,i));let o=["tile","move","leap"].includes(a.target)?r:n;if(o)return this.act(()=>t.power(e,i,o))}nextTarget(){if(this.mode!=="fire")return;let t=this.list.indexOf(this.target);this.snd.tap(),this.aim(this.list[(t+1)%this.list.length])}async act(t){let e=t();if(!e.length)return this.snd.no(),this.cancel();if(this.save(),this.busy=!0,this.mode="move",this.clear(),this.marks.drop("ringPick"),this.hud.root.classList.add("busy"),this.mood(),await this.play.play(e),this.gone)return;if(this.busy=!1,this.hud.root.classList.remove("busy"),this.mood(),this.F.s.over)return this.over(this.F);let i=this.sel;i.state==="ok"&&(i.ap>0||ue(i).powers.includes("bolt")&&this.F.can(i,"bolt")&&i.red)?this.refresh():this.next(),this.sel.state!=="ok"&&this.pick(this.F.up[0]),this.hud.sync();let n=this.F.inView().some(r=>r.awake)?["cover","fire","watch"]:this.F.up.every(r=>r.ap<1)?["end"]:["two","cover"];for(let r of n)if(!this.hud.done.has(r)){this.hud.tip(r),(r==="two"||r==="cover")&&setTimeout(()=>this.hud.tipDone(r),9e3);break}}async end(){if(this.busy||(this.hud.tipDone("end"),this.snd.tap(),await this.act(()=>this.F.endTurn()),this.gone||this.F.s.over))return;let t=this.sel?.state==="ok"?this.sel:this.F.up[0];this.pick(t),this.hud.tip("two")}tap(t,e){if(this.busy){this.play.hurry=!0;return}let i=this.st,n=null,r=1e9;for(let l of this.F.s.units){if(l.state!=="ok"&&l.state!=="down")continue;let c=this.play.of(l.id);if(!c?.on)continue;let h=i.screen(c.x,c.y+(c.top-c.y)*.5,c.z),u=i.screen(c.x,c.y,c.z),d=Math.min(Math.hypot(h.x-t,h.y-e),Math.hypot(u.x-t,u.y-e)+6),f=Math.max(24,620/i.view.dist);d<f&&d<r&&(r=d,n=l)}let a=this.tileAt(t,e),o=["move","bolt","leap"].includes(this.mode)&&this.spot&&a&&a[0]===this.spot[0]&&a[1]===this.spot[1];if(n&&!o&&!(n===this.sel&&this.mode!=="patch"&&a&&(a[0]!==n.x||a[1]!==n.z)))return this.tapUnit(n);a?this.tapTile(...a):this.cancel()}tileAt(t,e){let i=this.F.field,n=this.st;for(let r of[1.7,1.6,0]){let a=n.pick(t,e,r);if(!a)continue;let o=Math.floor(a.x),l=Math.floor(a.z);if(i.inside(o,l)&&(r===0||Math.abs(i.standAt(o,l)-r)<.05))return[o,l]}return null}tick(t){this.play.tick(t),this.marks.tick(t),this.hud.place()}};var ly='<svg viewBox="0 0 120 140" aria-hidden="true"><path d="M60 4 L112 20 V72 Q110 112 60 136 Q10 112 8 72 V20Z" fill="#161c31" stroke="#f4f0e8" stroke-width="5"/><path d="M60 14 L103 27 V72 Q101 104 60 125 Q19 104 17 72 V27Z" fill="none" stroke="#ffb02e" stroke-width="2.6" stroke-dasharray="7 4.500" stroke-linecap="round"/><path d="M60 34 L84 44 V70 Q83 90 60 102 Q37 90 36 70 V44Z" fill="#f4f0e8"/><path d="M60 34 V102 Q37 90 36 70 V44Z" fill="#ffb02e"/><path d="M48 68 H72 M60 56 V80" stroke="#161c31" stroke-width="7"/></svg>',pc=class{constructor(t,e){this.root=t,this.snd=e}open(t,e,i){this.close();let n=on("section","screen "+t,e);return this.root.append(n),this.now=n,n.addEventListener("click",r=>{let a=r.target.closest("[data-go]");a&&(this.snd.wake(),this.snd.click(),i(a.dataset.go,a))}),n}close(){this.now?.remove(),this.now=null}title(t,e,i){this.open("title",`<div class="logo">${ly}<h1>S.A.F.E.</h1><h2>Special Assault Force Echo</h2><p>The city sleeps. They don't.</p></div><nav>${t?'<button class="big" data-go="resume">Continue the fight</button><button class="big ghost" data-go="new">New deployment</button>':'<button class="big" data-go="new">Deploy</button>'}<button class="big ghost" data-go="squad">The squad</button></nav><footer>Phase 1: one fight, placeholder art. Build ${i}</footer>`,e)}squad(t,e){let i=!1,n=0,r=Object.keys(ye),a=this.open("brief","",(l,c)=>{l==="tab"?(n=+c.dataset.k,o()):l==="look"?(i=c.dataset.off==="1",o()):t(l)}),o=()=>{let l=ye[r[n]],c=hi[l.weapon];a.style.setProperty("--c",l.color),a.innerHTML=`<header><button class="sq" data-go="back" aria-label="Back">${Ze("x")}</button><h2>${e?"Bellwether Street":"The squad"}</h2></header>${e?'<p class="orders">A clutch has taken root in the station and the street outside is full of moths. Go in from the south, destroy the clutch and clear the street. Three people are still out there. Reach them if you can.</p>':""}
      <div class="tabs">${r.map((h,u)=>`<button data-go="tab" data-k="${u}" class="${u===n?"on":""}" style="--c:${ye[h].color}"><div class="pic">${_s(h,ye[h].color)}</div><span>${ye[h].callsign}</span></button>`).join("")}</div>
      <div class="file"><div class="art">${_s(r[n],l.color,i&&l.cast)}${l.cast?`<div class="looks"><button data-go="look" data-off="0" class="${i?"":"on"}">Uniform</button><button data-go="look" data-off="1" class="${i?"on":""}">Off duty</button></div>`:""}</div>
      <div class="info"><h3>${l.callsign}</h3><p class="sub">${l.full===l.callsign?"":l.full+"  \xB7  "}${l.role}</p><p>${l.bio}</p><dl><div><dt>Health</dt><dd>${l.hp}</dd></div><div><dt>Aim</dt><dd>${l.aim}</dd></div><div><dt>Move</dt><dd>${l.move}</dd></div></dl><p class="kit"><b>${c.name}</b> ${c.dmg.join("-")} damage</p>${l.powers.map(h=>`<p class="kit">${Ze(Le[h].icon)}<span><b>${Le[h].name}</b> ${Le[h].text}</span></p>`).join("")}<p class="kit">${Ze("armour")}<span><b>${l.passive.name}</b> ${l.passive.text}</span></p></div></div>${e?'<div class="foot"><button class="big" data-go="deploy">Deploy</button></div>':'<div class="pad"></div>'}`};o()}menu(t,e){let i=()=>{this.open("menu",`<div class="box"><h2>Paused</h2><button class="big" data-go="back">Back to the fight</button><button class="big ghost" data-go="sound">Sound: ${e.on?"on":"off"}</button><button class="big ghost" data-go="fast">Speed: ${localStorage.getItem("safe/fast")==="on"?"fast":"normal"}</button><button class="big ghost" data-go="film">Close-ups: ${localStorage.getItem("safe/film")==="off"?"off":"on"}</button><button class="big ghost" data-go="hints">Show the tips again</button><button class="big ghost" data-go="quit">Leave (the fight is saved)</button><p>Drag to move the view. Pinch to zoom, twist to turn. Tap while something is happening to hurry it along.</p></div>`,n=>{t(n),["sound","fast","film","hints"].includes(n)&&i()})};i()}after(t,e){let i=t.s.over==="win",n=t.s.stats,r=t.squad.filter(a=>a.state==="dead");this.open("after "+(i?"won":"lost"),`<h2>${i?r.length?"Street clear":"Everybody home":"Squad lost"}</h2><p class="lede">${i?r.length?`The clutch is ash. ${r.length===1?`${ye[r[0].kind].callsign} is not coming back.`:`${r.length} of ours are not coming back.`}`:"The clutch is ash and four people walked back to the van.":"Bellwether Street belongs to them now."}</p>
      <div class="roll">${t.squad.map(a=>`<div class="${a.state==="dead"?"kia":""}" style="--c:${ye[a.kind].color}"><div class="pic">${_s(a.kind,ye[a.kind].color)}</div><b>${ye[a.kind].callsign}</b><span>${a.state==="dead"?"Killed in action":a.state==="down"?"Wounded":a.hp<a.max?`Hurt, ${a.hp} of ${a.max}`:"Unhurt"}</span><small>${a.kills} killed, ${a.dealt} damage</small></div>`).join("")}</div>
      <dl><div><dt>Turns</dt><dd>${t.s.turn}</dd></div><div><dt>Moths killed</dt><dd>${n.kills}</dd></div><div><dt>Civilians safe</dt><dd>${n.saved} of 3</dd></div></dl><button class="big" data-go="again">Deploy again</button><button class="big ghost" data-go="title">Title screen</button>`,e)}};var mc=class{constructor(){this.on=localStorage.getItem("safe/sound")!=="off",this.heat=0}wake(){if(!this.c){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.c=new t,this.build()}this.c.state!=="running"&&this.c.resume().catch(()=>{})}mute(t){this.on=t,localStorage.setItem("safe/sound",t?"on":"off"),this.c&&this.out.gain.setTargetAtTime(t?.9:0,this.c.currentTime,.05)}build(){let t=this.c,e=this.out=t.createGain(),i=t.createDynamicsCompressor();e.gain.value=this.on?.9:0,i.threshold.value=-14,i.ratio.value=6,e.connect(i),i.connect(t.destination);let n=this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate),r=n.getChannelData(0);for(let l=0;l<r.length;l++)r[l]=Math.random()*2-1;let a=t.createBuffer(2,t.sampleRate*1.6,t.sampleRate);for(let l=0;l<2;l++){let c=a.getChannelData(l);for(let h=0;h<c.length;h++)c[h]=(Math.random()*2-1)*(1-h/c.length)**3.2}this.room=t.createConvolver(),this.room.buffer=a;let o=t.createGain();o.gain.value=.32,this.room.connect(o),o.connect(e),this.rain(),this.music()}g(t,e){let i=this.c.createGain();return i.gain.value=t,i.connect(e||this.out),i}hiss({f:t=[1e3,1e3],q:e=.8,d:i=.2,v:n=.3,a:r=.002,type:a="lowpass",at:o=0,room:l=.4,pitch:c=1}){if(!this.c||!this.on)return;let h=this.c,u=h.currentTime+o,d=h.createBufferSource(),f=h.createBiquadFilter(),g=this.g(0);if(d.buffer=this.noise,d.playbackRate.value=c,f.type=a,f.Q.value=e,f.frequency.setValueAtTime(t[0],u),f.frequency.exponentialRampToValueAtTime(Math.max(20,t[1]),u+i),g.gain.setValueAtTime(0,u),g.gain.linearRampToValueAtTime(n,u+r),g.gain.exponentialRampToValueAtTime(8e-4,u+i),d.connect(f),f.connect(g),l){let x=this.g(l,this.room);g.connect(x)}d.start(u,Math.random()),d.stop(u+i+.05)}tone({f:t=[200,200],d:e=.2,v:i=.3,a:n=.004,type:r="sine",at:a=0,room:o=.3}){if(!this.c||!this.on)return;let l=this.c,c=l.currentTime+a,h=l.createOscillator(),u=this.g(0);if(h.type=r,h.frequency.setValueAtTime(t[0],c),h.frequency.exponentialRampToValueAtTime(Math.max(15,t[1]),c+e),u.gain.setValueAtTime(0,c),u.gain.linearRampToValueAtTime(i,c+n),u.gain.exponentialRampToValueAtTime(8e-4,c+e),h.connect(u),o){let d=this.g(o,this.room);u.connect(d)}h.start(c),h.stop(c+e+.05)}rain(){let t=this.c,e=t.createBufferSource(),i=t.createBiquadFilter(),n=t.createBiquadFilter();e.buffer=this.noise,e.loop=!0,i.type="lowpass",i.frequency.value=5200,n.type="highpass",n.frequency.value=700,e.connect(i),i.connect(n),n.connect(this.g(.028)),e.start()}music(){let t=this.c,e=this.bed=this.g(.5),i=[55,55,51.9,49],n=60/84,r=0,a=t.currentTime+.3,o=(u,d,f,g)=>{for(let x of[-5,4]){let m=t.createOscillator(),p=t.createBiquadFilter(),v=t.createGain();m.type="sawtooth",m.frequency.value=u,m.detune.value=x,p.type="lowpass",p.frequency.setValueAtTime(160+this.heat*240,d),p.frequency.linearRampToValueAtTime(260+this.heat*520,d+f*.5),p.frequency.linearRampToValueAtTime(140,d+f),v.gain.setValueAtTime(0,d),v.gain.linearRampToValueAtTime(g,d+f*.3),v.gain.linearRampToValueAtTime(0,d+f),m.connect(p),p.connect(v),v.connect(e),m.start(d),m.stop(d+f+.1)}},l=(u,d,f,g)=>{let x=t.createOscillator(),m=t.createGain();x.frequency.setValueAtTime(d*2.2,u),x.frequency.exponentialRampToValueAtTime(d,u+.07),m.gain.setValueAtTime(f,u),m.gain.exponentialRampToValueAtTime(.001,u+g),x.connect(m),m.connect(e),x.start(u),x.stop(u+g+.05)},c=(u,d)=>{let f=t.createBufferSource(),g=t.createBiquadFilter(),x=t.createGain();f.buffer=this.noise,g.type="highpass",g.frequency.value=6500,x.gain.setValueAtTime(d,u),x.gain.exponentialRampToValueAtTime(.001,u+.045),f.connect(g),g.connect(x),x.connect(e),f.start(u,Math.random()),f.stop(u+.06)},h=(u,d,f)=>{let g=t.createOscillator(),x=t.createGain();g.type="triangle",g.frequency.value=d,x.gain.setValueAtTime(0,u),x.gain.linearRampToValueAtTime(f,u+.01),x.gain.exponentialRampToValueAtTime(6e-4,u+2.6),g.connect(x),x.connect(e),x.connect(this.g(.5,this.room)),g.start(u),g.stop(u+2.7)};setInterval(()=>{if(t.state!=="running"){a=t.currentTime+.2;return}for(;a<t.currentTime+1;){let u=i[Math.floor(r/2)%4],d=n*4,f=this.heat;if(o(u,a,d*1.15,.11),o(u*1.5,a,d*1.15,.05+f*.03),r%4===3&&o(u*2.4,a,d,.03),r%2===0&&(h(a+n,u*[8,9.6,7.13,12][(r>>1)%4],.035),h(a+n*2.5,u*[9.6,8,12,7.13][(r>>1)%4],.022)),f>.3){for(let g=0;g<8;g++)([1,0,0,1,0,0,1,0][g]||f>.8&&g===4)&&l(a+g*n/2,46,.42*f,.3);for(let g=0;g<16;g++)c(a+g*n/4,(g%4===0?.05:.018)*f)}a+=d,r++}},250)}mood(t){this.heat=t}shot(t){t==="shotgun"?(this.hiss({f:[5200,260],d:.42,v:.85,room:.8}),this.tone({f:[150,38],d:.26,v:.7}),this.hiss({f:[2400,1800],type:"bandpass",q:3,d:.05,v:.22,at:.42}),this.hiss({f:[1700,1500],type:"bandpass",q:3,d:.06,v:.24,at:.54})):t==="far"?this.hiss({f:[2600,300],d:.12,v:.3,room:.5}):t==="rifle"?(this.hiss({f:[9e3,700],d:.3,v:.8,room:1}),this.tone({f:[240,48],d:.16,v:.6}),this.hiss({f:[3e3,400],d:.9,v:.09,at:.05,room:1})):t==="lmg"?(this.hiss({f:[4200,500],d:.13,v:.55,room:.5,pitch:.9+Math.random()*.2}),this.tone({f:[170,60],d:.09,v:.4})):t==="smg"?(this.hiss({f:[6500,1100],d:.09,v:.42,room:.4}),this.tone({f:[520,160],d:.07,v:.16,type:"square"})):(this.hiss({f:[900,3200],type:"bandpass",q:1.4,d:.45,v:.4,a:.06}),this.tone({f:[320,130],d:.4,v:.12,type:"sawtooth"}))}boom(){this.hiss({f:[2600,60],d:1.3,v:1,room:1}),this.tone({f:[110,24],d:.8,v:.9})}thump(){this.tone({f:[120,26],d:.7,v:1}),this.hiss({f:[1600,70],d:.7,v:.7,room:.9})}zap(){this.hiss({f:[7e3,2600],type:"bandpass",q:1.2,d:.25,v:.5}),this.tone({f:[1400,90],d:.22,v:.16,type:"sawtooth"})}shield(){this.tone({f:[180,520],d:.5,v:.2,type:"triangle"}),this.tone({f:[270,780],d:.6,v:.12,type:"triangle",at:.06})}whoosh(){this.hiss({f:[400,3600],type:"bandpass",q:.9,d:.5,v:.4,a:.12})}leap(){this.hiss({f:[300,2400],type:"bandpass",q:1,d:.35,v:.4,a:.05}),this.tone({f:[110,320],d:.22,v:.25,type:"triangle"})}land(){this.tone({f:[130,42],d:.2,v:.55}),this.hiss({f:[900,200],d:.16,v:.3})}throw(){this.hiss({f:[700,1600],type:"bandpass",q:1.5,d:.2,v:.2,a:.04})}step(t){if(t==="atlas"){this.tone({f:[80,34],d:.16,v:.4});return}this.hiss({f:[t==="grub"?2600:900,300],d:.06,v:t==="grub"?.05:.09,room:.15})}crash(){this.hiss({f:[3200,240],d:.4,v:.5}),this.tone({f:[140,50],d:.18,v:.35})}hurt(){this.hiss({f:[1200,200],d:.14,v:.5}),this.tone({f:[190,80],d:.16,v:.35})}squelch(){this.hiss({f:[700,160],q:5,d:.16,v:.55}),this.hiss({f:[1800,500],q:3,type:"bandpass",d:.09,v:.25,at:.04})}bite(){this.hiss({f:[2600,300],d:.11,v:.6}),this.tone({f:[130,50],d:.14,v:.5})}miss(){this.hiss({f:[3800,1400],type:"bandpass",q:4,d:.26,v:.14})}growl(t,e=1){let i=t==="atlas"?48:95;this.tone({f:[i*1.7,i],d:.5,v:.35*e,a:.08,type:"sawtooth"}),this.hiss({f:[500,220],q:4,type:"bandpass",d:.5,v:.35*e,a:.08})}death(t){let e=t==="atlas"||t==="clutch"?.55:1.15;this.tone({f:[620*e,90*e],d:.6,v:.17,type:"sawtooth"}),this.hiss({f:[2400,200],d:.6,v:.32,a:.03})}hatch(){this.hiss({f:[300,1500],q:6,d:.5,v:.4,a:.2})}contact(){this.tone({f:[98,92],d:1.5,v:.42,type:"sawtooth"}),this.tone({f:[104,97],d:1.5,v:.32,type:"sawtooth"}),this.hiss({f:[4200,500],d:.9,v:.2,a:.1}),this.tone({f:[1180,1160],d:.9,v:.045})}down(){this.tone({f:[220,70],d:1,v:.35,type:"triangle"}),this.tone({f:[58,40],d:1.1,v:.5})}toll(){for(let[t,e]of[[110,.35],[164,.16],[261,.1],[329,.06]])this.tone({f:[t,t*.995],d:3.2,v:e,type:"triangle",room:1})}heal(){[392,523,659].forEach((t,e)=>this.tone({f:[t,t],d:.5,v:.1,at:e*.07,type:"triangle"}))}saved(){[440,554,659].forEach((t,e)=>this.tone({f:[t,t],d:.4,v:.09,at:e*.09,type:"triangle"}))}reload(){this.hiss({f:[2600,1900],type:"bandpass",q:4,d:.05,v:.35,room:.1}),this.hiss({f:[1500,1200],type:"bandpass",q:4,d:.07,v:.4,at:.16,room:.1})}click(){this.tone({f:[820,640],d:.05,v:.1,type:"square",room:0})}tap(){this.tone({f:[420,360],d:.045,v:.1,type:"triangle",room:0})}no(){this.tone({f:[170,130],d:.12,v:.16,type:"square",room:0})}turn(t){t==="moth"?(this.tone({f:[73,69],d:.9,v:.35,type:"sawtooth"}),this.hiss({f:[900,300],d:.7,v:.12,a:.2})):(this.tone({f:[294,294],d:.16,v:.09,type:"triangle"}),this.tone({f:[440,440],d:.3,v:.09,type:"triangle",at:.11}))}siren(){if(!(!this.c||!this.on))for(let t=0;t<3;t++)this.tone({f:[280,560],d:1.5,v:.13,a:.2,type:"sawtooth",at:t*3,room:1}),this.tone({f:[560,280],d:1.7,v:.12,a:.05,type:"sawtooth",at:t*3+1.4,room:1})}win(){[196,247,294,392,494].forEach((t,e)=>this.tone({f:[t,t],d:1.6-e*.1,v:.12,at:e*.13,type:"triangle",room:.8}))}lose(){[220,207,174,147].forEach((t,e)=>this.tone({f:[t,t*.98],d:1.6,v:.16,at:e*.38,type:"triangle",room:1}))}};var cy=window.BUILD||"dev",Ss=s=>document.getElementById(s),Wn=Ss("c"),Je=new mc,Zp=new jl(Ss("hud"),Je),En=new pc(Ss("screens"),Je),jt,Ea,ge=null,Aa=!0,Wi=!1,hy=document.querySelector(".dock"),dy=document.querySelector(".top"),Fd=()=>{jt.wantLift=ge&&!Aa?Math.max(0,(hy.offsetHeight*(jt.wide?.8:1)-dy.offsetHeight)/2):0},Nd=()=>{jt&&(jt.resize(),Fd())};function Ta(){ge?.dispose(),ge=null,Aa=!0,Wi=!1,document.body.className="attract",jt.want.fill(1),Je.mood(0),Fd(),Object.assign(jt.goal,{x:9.5,z:15,dist:innerWidth>innerHeight?34:40,tilt:.62});let s=null;try{s=JSON.parse(localStorage.getItem("safe/fight")),s?.v!==1&&(s=null)}catch{s=null}En.title(!!s,t=>{t==="resume"?xc(new ms(fs,s)):t==="new"?En.squad(e=>{e==="deploy"?(Je.siren(),xc(ms.begin(fs,Qp()))):Ta()},!0):En.squad(()=>Ta(),!1)},cy)}var Qp=()=>+new URLSearchParams(location.search).get("seed")||Math.random()*4e9>>>0;function xc(s){ge?.dispose(),En.close(),Aa=!1,Wi=!1,document.body.className="fight",Object.assign(jt.goal,{tilt:.92,yaw:.42}),ge=new fc({stage:jt,city:Ea,fight:s,hud:Zp,snd:Je,over:async t=>{t.s.over==="win"?Je.win():Je.lose(),Je.mood(0),document.body.className="done",En.after(t,e=>e==="again"?(Je.siren(),xc(ms.begin(fs,Qp()))):Ta())}}),window.game=ge,window.deploy=t=>xc(ms.begin(fs,t)),Nd(),ge.start()}var Ii=new Map,dr=0,Ud=null,Ms=null,Jp=(s,t)=>({x:(s.x+t.x)/2,y:(s.y+t.y)/2,d:Math.hypot(s.x-t.x,s.y-t.y),a:Math.atan2(t.y-s.y,t.x-s.x)});function Yp(s,t,e,i){let n=jt.pick(s,t),r=jt.pick(e,i);if(!n||!r)return;let a=jt.goal;jt.look(a.x+n.x-r.x,a.z+n.z-r.z),jt.view.x=a.x,jt.view.z=a.z}Wn.addEventListener("pointerdown",s=>{if(Je.wake(),!Aa){try{Wn.setPointerCapture(s.pointerId)}catch{}Ii.set(s.pointerId,{x:s.clientX,y:s.clientY,b:s.button}),Ii.size===1?(dr=0,Ud={x:s.clientX,y:s.clientY}):(dr=99,Ms=Jp(...Ii.values()))}});Wn.addEventListener("pointermove",s=>{let t=Ii.get(s.pointerId);if(!t)return;let e=t.x,i=t.y;if(t.x=s.clientX,t.y=s.clientY,Ii.size===1){if(dr=Math.max(dr,Math.hypot(t.x-Ud.x,t.y-Ud.y)),dr<9)return;if(t.b===2){jt.goal.yaw=jt.view.yaw-=(t.x-e)*.008;return}Yp(e,i,t.x,t.y)}else if(Ii.size===2){let n=Jp(...Ii.values()),r=jt.goal;r.dist=jt.view.dist=Math.max(9,Math.min(38,r.dist*Ms.d/Math.max(20,n.d)));let a=n.a-Ms.a;a>Math.PI&&(a-=Math.PI*2),a<-Math.PI&&(a+=Math.PI*2),r.yaw=jt.view.yaw+=a,Yp(Ms.x,Ms.y,n.x,n.y),Ms=n}});var Kp=s=>{Ii.get(s.pointerId)&&(Ii.delete(s.pointerId),Ii.size===1&&(Ms=null),s.type==="pointerup"&&Ii.size===0&&dr<9&&ge&&!Wi&&ge.tap(s.clientX,s.clientY))};Wn.addEventListener("pointerup",Kp);Wn.addEventListener("pointercancel",Kp);Wn.addEventListener("wheel",s=>{ge&&(s.preventDefault(),jt.goal.dist=Math.max(9,Math.min(38,jt.goal.dist*Math.exp(s.deltaY*.001))))},{passive:!1});for(let s of["gesturestart","gesturechange","contextmenu","dblclick"])document.addEventListener(s,t=>t.preventDefault(),{passive:!1});for(let s of["touchend","pointerup","keydown"])addEventListener(s,()=>Je.wake(),{capture:!0,passive:!0});var uy={menu:jp,turnL(){jt.goal.yaw+=Math.PI/4,Je.tap()},centre(){let s=ge.sel;s&&jt.look(s.x+.5,s.z+.5,{yaw:.42,dist:jt.wide?19:22}),Je.tap()},end(){ge.end()},cancel(){ge.cancel()},go(){ge.go()},next(){ge.nextTarget()}};Ss("hud").addEventListener("click",s=>{let t=s.target.closest("button");if(!(!t||!ge||Wi)){if(t.dataset.do)return uy[t.dataset.do]?.();if(!ge.busy){if(t.dataset.act)return ge.setMode(t.dataset.act);if(t.dataset.unit){let e=ge.F.unit(+t.dataset.unit);if(["patch","after"].includes(ge.mode)&&ge.list?.includes(e))return ge.choose(e);Je.tap(),e.state==="ok"?ge.pick(e):jt.look(e.x+.5,e.z+.5)}}}});function jp(){Wi||!ge||(Wi=!0,En.menu(s=>{if(s==="back")En.close(),Wi=!1;else if(s==="sound")Je.mute(!Je.on);else if(s==="fast"){let t=localStorage.getItem("safe/fast")==="on";localStorage.setItem("safe/fast",t?"off":"on"),ge.play.rate=t?1:1.7}else s==="film"?localStorage.setItem("safe/film",localStorage.getItem("safe/film")==="off"?"on":"off"):s==="hints"?(Zp.done.clear(),localStorage.removeItem("safe/hints")):s==="quit"&&(En.close(),Ta())},Je))}addEventListener("keydown",s=>{if(!ge||Wi){s.key==="Escape"&&Wi&&(En.close(),Wi=!1);return}let t=s.key;t==="Escape"?ge.mode!=="move"||ge.spot?ge.cancel():jp():t==="Enter"||t===" "?ge.go():t==="Tab"?(s.preventDefault(),ge.busy||ge.next()):t==="q"||t==="e"?jt.goal.yaw+=(t==="q"?1:-1)*Math.PI/4:/^[1-7]$/.test(t)&&document.querySelectorAll(".act")[t-1]?.click()});addEventListener("resize",()=>{Nd(),setTimeout(Nd,250)});document.addEventListener("visibilitychange",()=>{_c=performance.now(),Ii.clear(),document.hidden&&Je.c?.suspend?.()});var _c=performance.now(),gc=0,t0=!1;function e0(s){if(requestAnimationFrame(e0),!t0)return;let t=(s-_c)/1e3;_c=s;let e=Math.min(.05,t);t<.2&&(gc=gc*.97+t*.03,gc>.036&&jt.t>6&&(jt.sharp||2)>1.1&&(jt.sharp=Math.max(1,(jt.sharp||Math.min(2,devicePixelRatio))-.35),gc=.02,jt.resize())),Aa&&(jt.goal.yaw=.42+Math.sin(jt.t*.09)*.3),jt.frame%6===0&&Fd(),Wi||ge?.tick(e),jt.tick(e)}async function fy(){let s=Ss("note");try{await Promise.all(['700 20px "Barlow Condensed"','600 20px "Barlow Condensed"','500 20px "Barlow Condensed"','20px "Saira Stencil One"'].map(t=>document.fonts.load(t).catch(()=>{}))),s.textContent="Building the street",await new Promise(t=>setTimeout(t,30)),jt=new Wl(Wn,fs),Ea=wp(fs),jt.scene.add(Ea.group),jt.houses=Ea.houses,jt.glows(Ea.glows),Object.assign(jt.view,{x:9.5,z:15,dist:46,tilt:.55}),await Promise.race([kp(),new Promise(t=>setTimeout(t,1500))]),t0=!0,_c=performance.now(),requestAnimationFrame(e0),Ta(),Ss("cover").classList.add("off"),setTimeout(()=>Ss("cover").remove(),700),Wn.addEventListener("webglcontextlost",t=>{t.preventDefault(),location.reload()})}catch(t){console.error(t),s.textContent="This phone's browser couldn't start the 3D view. Reload the page to try again. ("+(t.message||t)+")"}}fy();
