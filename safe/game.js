var Su=0,ih=1,bu=2;var ns=1,wu=2,Xs=3,Ki=0,Ze=1,hi=2,ss=0,Un=1,Oi=2,nh=3,sh=4,Eu=5;var rs=100,Tu=101,Au=102,Ru=103,Cu=104,Iu=200,Lu=201,Pu=202,Du=203,rh=204,ah=205,Nu=206,Uu=207,Fu=208,Ou=209,ku=210,Bu=211,zu=212,Hu=213,Vu=214,ro=0,ao=1,oo=2,Ds=3,lo=4,co=5,Ns=6,ho=7,oh=0,Gu=1,Wu=2,ji=0,lh=1,ch=2,hh=3,dh=4,uh=5,fh=6,ea=7,Vc="attached",qu="detached",ph=300,gn=301,Fn=302,ia=303,na=304,uo=1e3,Xi=1001,fo=1002,Te=1003,Xo=1004;var mh=1005;var ke=1006,Xu=1007;var as=1008;var fi=1009,gh=1010,xh=1011,$s=1012,$o=1013,ki=1014,pi=1015,Bi=1016,Yo=1017,Zo=1018,os=1020,_h=35902,vh=35899,yh=1021,Mh=1022,mi=1023,Yi=1026,tn=1027,Ys=1028,Jo=1029,On=1030,Qo=1031;var Ko=1033,sa=33776,ra=33777,aa=33778,oa=33779,jo=35840,tl=35841,el=35842,il=35843,nl=36196,sl=37492,rl=37496,al=37488,ol=37489,la=37490,ll=37491,cl=37808,hl=37809,dl=37810,ul=37811,fl=37812,pl=37813,ml=37814,gl=37815,xl=37816,_l=37817,vl=37818,yl=37819,Ml=37820,Sl=37821,bl=36492,wl=36494,El=36495,Tl=36283,Al=36284,ca=36285,Rl=36286;var _r=2300,po=2301,no=2302,Gc=2303,Wc=2400,qc=2401,Xc=2402;var $u=3200;var Cl=0,Yu=1,xn="",Xe="srgb",vr="srgb-linear",yr="linear",ve="srgb";var so=7680;var Zu=519,Ju=512,Qu=513,Ku=514,Sh=515,ju=516,tf=517,bh=518,wh=519,ef=35044;var Eh="300 es",wi=2e3,Us=2001;function Op(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var kp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(kp.Float16Array=Float16Array);function Bp(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Mr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function nf(){let s=Mr("canvas");return s.style.display="block",s}var Ld={},Fs=null;function Th(...s){let t="THREE."+s.shift();Fs?Fs("log",t,...s):console.log(t,...s)}function sf(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Dt(...s){s=sf(s);let t="THREE."+s.shift();if(Fs)Fs("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function kt(...s){s=sf(s);let t="THREE."+s.shift();if(Fs)Fs("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function $i(...s){let t=s.join(" ");t in Ld||(Ld[t]=!0,Dt(...s))}function rf(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var af={[ro]:ro,[oo]:Ns,[lo]:lo,[Ds]:co,[ao]:ao,[Ns]:oo,[ho]:ho,[co]:Ds},Zi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}},Ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var uc=Math.PI/180,mo=180/Math.PI;function ls(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ke[s&255]+Ke[s>>8&255]+Ke[s>>16&255]+Ke[s>>24&255]+"-"+Ke[t&255]+Ke[t>>8&255]+"-"+Ke[t>>16&15|64]+Ke[t>>24&255]+"-"+Ke[e&63|128]+Ke[e>>8&255]+"-"+Ke[e>>16&255]+Ke[e>>24&255]+Ke[i&255]+Ke[i>>8&255]+Ke[i>>16&255]+Ke[i>>24&255]).toLowerCase()}function ie(s,t,e){return Math.max(t,Math.min(e,s))}function zp(s,t){return(s%t+t)%t}function fc(s,t,e){return(1-e)*s+e*t}function Il(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Ah(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hp(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Ah(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Vp(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Ah(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var Dh=class Dh{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ie(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ie(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Dh.prototype.isVector2=!0;var st=Dh,Ye=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],d=r[a+0],p=r[a+1],g=r[a+2],x=r[a+3];if(u!==x||l!==d||c!==p||h!==g){let m=l*d+c*p+h*g+u*x;m<0&&(d=-d,p=-p,g=-g,x=-x,m=-m);let f=1-o;if(m<.9995){let v=Math.acos(m),M=Math.sin(v);f=Math.sin(f*v)/M,o=Math.sin(o*v)/M,l=l*f+d*o,c=c*f+p*o,h=h*f+g*o,u=u*f+x*o}else{l=l*f+d*o,c=c*f+p*o,h=h*f+g*o,u=u*f+x*o;let v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[a],d=r[a+1],p=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*p-c*d,t[e+1]=l*g+h*d+c*u-o*p,t[e+2]=c*g+h*p+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(r/2),d=l(i/2),p=l(n/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"YXZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"ZXY":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"ZYX":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"YZX":this._x=d*h*u+c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u-d*p*g;break;case"XZY":this._x=d*h*u-c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u+d*p*g;break;default:Dt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-n)*p}else if(i>o&&i>u){let p=2*Math.sqrt(1+i-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(n+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-i-u);this._w=(r-c)/p,this._x=(n+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-i-o);this._w=(a-n)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ie(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Nh=class Nh{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Pd.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Pd.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-r*n),u=2*(r*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=n+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ie(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return pc.copy(this).projectOnVector(t),this.sub(pc)}reflect(t){return this.sub(pc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ie(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Nh.prototype.isVector3=!0;var P=Nh,pc=new P,Pd=new Ye,Uh=class Uh{constructor(t,e,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c)}set(t,e,i,n,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],p=i[5],g=i[8],x=n[0],m=n[3],f=n[6],v=n[1],M=n[4],y=n[7],T=n[2],b=n[5],_=n[8];return r[0]=a*x+o*v+l*T,r[3]=a*m+o*M+l*b,r[6]=a*f+o*y+l*_,r[1]=c*x+h*v+u*T,r[4]=c*m+h*M+u*b,r[7]=c*f+h*y+u*_,r[2]=d*x+p*v+g*T,r[5]=d*m+p*M+g*b,r[8]=d*f+p*y+g*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,g=e*u+i*d+n*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=u*x,t[1]=(n*c-h*i)*x,t[2]=(o*i-n*a)*x,t[3]=d*x,t[4]=(h*e-n*l)*x,t[5]=(n*r-o*e)*x,t[6]=p*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return $i("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(mc.makeScale(t,e)),this}rotate(t){return $i("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(mc.makeRotation(-t)),this}translate(t,e){return $i("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(mc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Uh.prototype.isMatrix3=!0;var Vt=Uh,mc=new Vt,Dd=new Vt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nd=new Vt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gp(){let s={enabled:!0,workingColorSpace:vr,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ve&&(n.r=hn(n.r),n.g=hn(n.g),n.b=hn(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ve&&(n.r=Ps(n.r),n.g=Ps(n.g),n.b=Ps(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===xn?yr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[vr]:{primaries:t,whitePoint:i,transfer:yr,toXYZ:Dd,fromXYZ:Nd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Xe},outputColorSpaceConfig:{drawingBufferColorSpace:Xe}},[Xe]:{primaries:t,whitePoint:i,transfer:ve,toXYZ:Dd,fromXYZ:Nd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Xe}}}),s}var ce=Gp();function hn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ps(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var _s,go=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{_s===void 0&&(_s=Mr("canvas")),_s.width=t.width,_s.height=t.height;let n=_s.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=_s}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Mr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=hn(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(hn(e[i]/255)*255):e[i]=hn(e[i]);return{data:e,width:t.width,height:t.height}}else return Dt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Wp=0,Os=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Wp++}),this.uuid=ls(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(gc(n[a].image)):r.push(gc(n[a]))}else r=gc(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function gc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?go.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Dt("Texture: Unable to serialize Texture."),{})}var qp=0,xc=new P,ci=class s extends Zi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=Xi,n=Xi,r=ke,a=as,o=mi,l=fi,c=s.DEFAULT_ANISOTROPY,h=xn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:qp++}),this.uuid=ls(),this.name="",this.source=new Os(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new st(0,0),this.repeat=new st(1,1),this.center=new st(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Vt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(xc).x}get height(){return this.source.getSize(xc).y}get depth(){return this.source.getSize(xc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Dt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Dt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ph)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case uo:t.x=t.x-Math.floor(t.x);break;case Xi:t.x=t.x<0?0:1;break;case fo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case uo:t.y=t.y-Math.floor(t.y);break;case Xi:t.y=t.y<0?0:1;break;case fo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ci.DEFAULT_IMAGE=null;ci.DEFAULT_MAPPING=ph;ci.DEFAULT_ANISOTROPY=1;var Fh=class Fh{constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=ie(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],g=l[9],x=l[2],m=l[6],f=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,y=(p+1)/2,T=(f+1)/2,b=(h+d)/4,_=(u+x)/4,E=(g+m)/4;return M>y&&M>T?M<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(M),n=b/i,r=_/i):y>T?y<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(y),i=b/n,r=E/n):T<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(T),i=_/r,n=E/r),this.set(i,n,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-x)/v,this.z=(d-h)/v,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ie(this.x,t.x,e.x),this.y=ie(this.y,t.y,e.y),this.z=ie(this.z,t.z,e.z),this.w=ie(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ie(this.x,t,e),this.y=ie(this.y,t,e),this.z=ie(this.z,t,e),this.w=ie(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ie(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Fh.prototype.isVector4=!0;var ue=Fh,xo=class extends Zi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ke,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ue(0,0,t,e),this.scissorTest=!1,this.viewport=new ue(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new ci({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:ke,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let n=this._depthTexture;this.textures.length===0&&n!==null&&n.renderTarget===this&&(n.image.width=t,n.image.height=e,n.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new Os(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},_i=class extends xo{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Sr=class extends ci{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Te,this.minFilter=Te,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var _o=class extends ci{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Te,this.minFilter=Te,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var qo=class qo{constructor(t,e,i,n,r,a,o,l,c,h,u,d,p,g,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c,h,u,d,p,g,x,m)}set(t,e,i,n,r,a,o,l,c,h,u,d,p,g,x,m){let f=this.elements;return f[0]=t,f[4]=e,f[8]=i,f[12]=n,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=g,f[11]=x,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new qo().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/vs.setFromMatrixColumn(t,0).length(),r=1/vs.setFromMatrixColumn(t,1).length(),a=1/vs.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,p=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+g*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=g+p*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,p=l*u,g=c*h,x=c*u;e[0]=d+x*o,e[4]=g*o-p,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-g,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,p=l*u,g=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=g+p*o,e[1]=p+g*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,p=a*u,g=o*h,x=o*u;e[0]=l*h,e[4]=g*c-p,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=p*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,p=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=g*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*u+g,e[10]=d-x*u}else if(t.order==="XZY"){let d=a*l,p=a*c,g=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=p*u-g,e[2]=g*u-p,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xp,t,$p)}lookAt(t,e,i){let n=this.elements;return gi.subVectors(t,e),gi.lengthSq()===0&&(gi.z=1),gi.normalize(),En.crossVectors(i,gi),En.lengthSq()===0&&(Math.abs(i.z)===1?gi.x+=1e-4:gi.z+=1e-4,gi.normalize(),En.crossVectors(i,gi)),En.normalize(),Ta.crossVectors(gi,En),n[0]=En.x,n[4]=Ta.x,n[8]=gi.x,n[1]=En.y,n[5]=Ta.y,n[9]=gi.y,n[2]=En.z,n[6]=Ta.z,n[10]=gi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],p=i[13],g=i[2],x=i[6],m=i[10],f=i[14],v=i[3],M=i[7],y=i[11],T=i[15],b=n[0],_=n[4],E=n[8],I=n[12],R=n[1],D=n[5],O=n[9],F=n[13],k=n[2],G=n[6],$=n[10],V=n[14],j=n[3],q=n[7],tt=n[11],dt=n[15];return r[0]=a*b+o*R+l*k+c*j,r[4]=a*_+o*D+l*G+c*q,r[8]=a*E+o*O+l*$+c*tt,r[12]=a*I+o*F+l*V+c*dt,r[1]=h*b+u*R+d*k+p*j,r[5]=h*_+u*D+d*G+p*q,r[9]=h*E+u*O+d*$+p*tt,r[13]=h*I+u*F+d*V+p*dt,r[2]=g*b+x*R+m*k+f*j,r[6]=g*_+x*D+m*G+f*q,r[10]=g*E+x*O+m*$+f*tt,r[14]=g*I+x*F+m*V+f*dt,r[3]=v*b+M*R+y*k+T*j,r[7]=v*_+M*D+y*G+T*q,r[11]=v*E+M*O+y*$+T*tt,r[15]=v*I+M*F+y*V+T*dt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],p=t[14],g=t[3],x=t[7],m=t[11],f=t[15],v=l*p-c*d,M=o*p-c*u,y=o*d-l*u,T=a*p-c*h,b=a*d-l*h,_=a*u-o*h;return e*(x*v-m*M+f*y)-i*(g*v-m*T+f*b)+n*(g*M-x*T+f*_)-r*(g*y-x*b+m*_)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],p=t[11],g=t[12],x=t[13],m=t[14],f=t[15],v=e*o-i*a,M=e*l-n*a,y=e*c-r*a,T=i*l-n*o,b=i*c-r*o,_=n*c-r*l,E=h*x-u*g,I=h*m-d*g,R=h*f-p*g,D=u*m-d*x,O=u*f-p*x,F=d*f-p*m,k=v*F-M*O+y*D+T*R-b*I+_*E;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/k;return t[0]=(o*F-l*O+c*D)*G,t[1]=(n*O-i*F-r*D)*G,t[2]=(x*_-m*b+f*T)*G,t[3]=(d*b-u*_-p*T)*G,t[4]=(l*R-a*F-c*I)*G,t[5]=(e*F-n*R+r*I)*G,t[6]=(m*y-g*_-f*M)*G,t[7]=(h*_-d*y+p*M)*G,t[8]=(a*O-o*R+c*E)*G,t[9]=(i*R-e*O-r*E)*G,t[10]=(g*b-x*y+f*v)*G,t[11]=(u*y-h*b-p*v)*G,t[12]=(o*I-a*D-l*E)*G,t[13]=(e*D-i*I+n*E)*G,t[14]=(x*M-g*T-m*v)*G,t[15]=(h*T-u*M+d*v)*G,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,g=r*u,x=a*h,m=a*u,f=o*u,v=l*c,M=l*h,y=l*u,T=i.x,b=i.y,_=i.z;return n[0]=(1-(x+f))*T,n[1]=(p+y)*T,n[2]=(g-M)*T,n[3]=0,n[4]=(p-y)*b,n[5]=(1-(d+f))*b,n[6]=(m+v)*b,n[7]=0,n[8]=(g+M)*_,n[9]=(m-v)*_,n[10]=(1-(d+x))*_,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=vs.set(n[0],n[1],n[2]).length(),o=vs.set(n[4],n[5],n[6]).length(),l=vs.set(n[8],n[9],n[10]).length();r<0&&(a=-a),Li.copy(this);let c=1/a,h=1/o,u=1/l;return Li.elements[0]*=c,Li.elements[1]*=c,Li.elements[2]*=c,Li.elements[4]*=h,Li.elements[5]*=h,Li.elements[6]*=h,Li.elements[8]*=u,Li.elements[9]*=u,Li.elements[10]*=u,e.setFromRotationMatrix(Li),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,r,a,o=wi,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(i-n),d=(e+t)/(e-t),p=(i+n)/(i-n),g,x;if(l)g=r/(a-r),x=a*r/(a-r);else if(o===wi)g=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Us)g=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=wi,l=!1){let c=this.elements,h=2/(e-t),u=2/(i-n),d=-(e+t)/(e-t),p=-(i+n)/(i-n),g,x;if(l)g=1/(a-r),x=a/(a-r);else if(o===wi)g=-2/(a-r),x=-(a+r)/(a-r);else if(o===Us)g=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};qo.prototype.isMatrix4=!0;var qt=qo,vs=new P,Li=new qt,Xp=new P(0,0,0),$p=new P(1,1,1),En=new P,Ta=new P,gi=new P,Ud=new qt,Fd=new Ye,Ji=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],p=n[10];switch(e){case"XYZ":this._y=Math.asin(ie(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ie(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ie(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ie(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ie(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ie(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Dt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Ud.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ud,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Fd.setFromEuler(this),this.setFromQuaternion(Fd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ji.DEFAULT_ORDER="XYZ";var ks=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Yp=0,Od=new P,ys=new Ye,rn=new qt,Aa=new P,ar=new P,Zp=new P,Jp=new Ye,kd=new P(1,0,0),Bd=new P(0,1,0),zd=new P(0,0,1),Hd={type:"added"},Qp={type:"removed"},Ms={type:"childadded",child:null},_c={type:"childremoved",child:null},vc=!0,yc=!0,ei=class s extends Zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Yp++}),this.uuid=ls(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new P,e=new Ji,i=new Ye,n=new P(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new qt},normalMatrix:{value:new Vt}}),this.matrix=new qt,this.matrixWorld=new qt,this.matrixAutoUpdate=vc,this.matrixWorldAutoUpdate=yc,this.matrixWorldNeedsUpdate=!1,this.layers=new ks,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ys.setFromAxisAngle(t,e),this.quaternion.multiply(ys),this}rotateOnWorldAxis(t,e){return ys.setFromAxisAngle(t,e),this.quaternion.premultiply(ys),this}rotateX(t){return this.rotateOnAxis(kd,t)}rotateY(t){return this.rotateOnAxis(Bd,t)}rotateZ(t){return this.rotateOnAxis(zd,t)}translateOnAxis(t,e){return Od.copy(t).applyQuaternion(this.quaternion),this.position.add(Od.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(kd,t)}translateY(t){return this.translateOnAxis(Bd,t)}translateZ(t){return this.translateOnAxis(zd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(rn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Aa.copy(t):Aa.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),ar.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?rn.lookAt(ar,Aa,this.up):rn.lookAt(Aa,ar,this.up),this.quaternion.setFromRotationMatrix(rn),n&&(rn.extractRotation(n.matrixWorld),ys.setFromRotationMatrix(rn),this.quaternion.premultiply(ys.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Hd),Ms.child=t,this.dispatchEvent(Ms),Ms.child=null):kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Qp),_c.child=t,this.dispatchEvent(_c),_c.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),rn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),rn.multiply(t.parent.matrixWorld)),t.applyMatrix4(rn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Hd),Ms.child=t,this.dispatchEvent(Ms),Ms.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ar,t,Zp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ar,Jp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,n.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(n.count=this.count),this.isInstancedMesh&&(n.type="InstancedMesh",n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(n.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),p=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return $i('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),vc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){$i('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),vc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return $i('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),yc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){$i('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),yc=t}};ei.DEFAULT_UP=new P(0,1,0);var pe=class extends ei{constructor(){super(),this.isGroup=!0,this.type="Group"}},Kp={type:"move"},Bs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new pe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new pe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new pe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,i),f=this._getHandJoint(c,x);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,g=.005;c.inputState.pinching&&d>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Kp)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new pe;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},of={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Pi={h:0,s:0,l:0},Xn={h:0,s:0,l:0};function Mc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Gt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=ce.workingColorSpace){return this.r=t,this.g=e,this.b=i,ce.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=ce.workingColorSpace){if(t=zp(t,1),e=ie(e,0,1),i=ie(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Mc(a,r,t+1/3),this.g=Mc(a,r,t),this.b=Mc(a,r,t-1/3)}return ce.colorSpaceToWorking(this,n),this}setStyle(t,e=Xe){function i(r){r!==void 0&&parseFloat(r)<1&&Dt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Dt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Dt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Xe){let i=of[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Dt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=hn(t.r),this.g=hn(t.g),this.b=hn(t.b),this}copyLinearToSRGB(t){return this.r=Ps(t.r),this.g=Ps(t.g),this.b=Ps(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Xe){return ce.workingToColorSpace(je.copy(this),t),Math.round(ie(je.r*255,0,255))*65536+Math.round(ie(je.g*255,0,255))*256+Math.round(ie(je.b*255,0,255))}getHexString(t=Xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.workingToColorSpace(je.copy(this),e);let i=je.r,n=je.g,r=je.b,a=Math.max(i,n,r),o=Math.min(i,n,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ce.workingColorSpace){return ce.workingToColorSpace(je.copy(this),e),t.r=je.r,t.g=je.g,t.b=je.b,t}getStyle(t=Xe){ce.workingToColorSpace(je.copy(this),t);let e=je.r,i=je.g,n=je.b;return t!==Xe?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Pi),this.setHSL(Pi.h+t,Pi.s+e,Pi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Pi),t.getHSL(Xn),Pi.s===0&&(Pi.h=Xn.h),Xn.s===0&&(Xn.h=Pi.h);let i=fc(Pi.h,Xn.h,e),n=fc(Pi.s,Xn.s,e),r=fc(Pi.l,Xn.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},je=new Gt;Gt.NAMES=of;var br=class s{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new Gt(t),this.near=e,this.far=i}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},wr=class extends ei{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ji,this.environmentIntensity=1,this.environmentRotation=new Ji,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Di=new P,an=new P,Sc=new P,on=new P,Ss=new P,bs=new P,Vd=new P,bc=new P,wc=new P,Ec=new P,Tc=new ue,Ac=new ue,Rc=new ue,Er=class s{constructor(t=new P,e=new P,i=new P){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Di.subVectors(t,e),n.cross(Di);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Di.subVectors(n,e),an.subVectors(i,e),Sc.subVectors(t,e);let a=Di.dot(Di),o=Di.dot(an),l=Di.dot(Sc),c=an.dot(an),h=an.dot(Sc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-p-g,g,p)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,on)===null?!1:on.x>=0&&on.y>=0&&on.x+on.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,on)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,on.x),l.addScaledVector(a,on.y),l.addScaledVector(o,on.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return Tc.setScalar(0),Ac.setScalar(0),Rc.setScalar(0),Tc.fromBufferAttribute(t,e),Ac.fromBufferAttribute(t,i),Rc.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(Tc,r.x),a.addScaledVector(Ac,r.y),a.addScaledVector(Rc,r.z),a}static isFrontFacing(t,e,i,n){return Di.subVectors(i,e),an.subVectors(t,e),Di.cross(an).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Di.subVectors(this.c,this.b),an.subVectors(this.a,this.b),Di.cross(an).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,a,o;Ss.subVectors(n,i),bs.subVectors(r,i),bc.subVectors(t,i);let l=Ss.dot(bc),c=bs.dot(bc);if(l<=0&&c<=0)return e.copy(i);wc.subVectors(t,n);let h=Ss.dot(wc),u=bs.dot(wc);if(h>=0&&u<=h)return e.copy(n);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector(Ss,a);Ec.subVectors(t,r);let p=Ss.dot(Ec),g=bs.dot(Ec);if(g>=0&&p<=g)return e.copy(r);let x=p*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(bs,o);let m=h*g-p*u;if(m<=0&&u-h>=0&&p-g>=0)return Vd.subVectors(r,n),o=(u-h)/(u-h+(p-g)),e.copy(n).addScaledVector(Vd,o);let f=1/(m+x+d);return a=x*f,o=d*f,e.copy(i).addScaledVector(Ss,a).addScaledVector(bs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Fi=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Ni.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Ni.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Ni.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Ni):Ni.fromBufferAttribute(r,a),Ni.applyMatrix4(t.matrixWorld),this.expandByPoint(Ni);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ra.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ra.copy(i.boundingBox)),Ra.applyMatrix4(t.matrixWorld),this.union(Ra)}let n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Ni),Ni.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(or),Ca.subVectors(this.max,or),ws.subVectors(t.a,or),Es.subVectors(t.b,or),Ts.subVectors(t.c,or),!Cc(jp,ws,Es,Ts,Ca)))return!1;Tn.subVectors(Es,ws),An.subVectors(Ts,Es),$n.subVectors(ws,Ts);let e=[0,-Tn.z,Tn.y,0,-An.z,An.y,0,-$n.z,$n.y,Tn.z,0,-Tn.x,An.z,0,-An.x,$n.z,0,-$n.x,-Tn.y,Tn.x,0,-An.y,An.x,0,-$n.y,$n.x,0];return Cc(e,ws,Es,Ts,Ca)?(Ia.crossVectors(Tn,An),e=[Ia.x,Ia.y,Ia.z],Cc(e,ws,Es,Ts,Ca)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ni).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ni).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ln),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ln=[new P,new P,new P,new P,new P,new P,new P,new P],Ni=new P,Ra=new Fi,ws=new P,Es=new P,Ts=new P,Tn=new P,An=new P,$n=new P,or=new P,Ca=new P,Ia=new P,Yn=new P,jp=[1,0,0,0,1,0,0,0,1];function Cc(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){Yn.fromArray(s,r);let o=n.x*Math.abs(Yn.x)+n.y*Math.abs(Yn.y)+n.z*Math.abs(Yn.z),l=t.dot(Yn),c=e.dot(Yn),h=i.dot(Yn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Oe=new P,La=new st,t0=0,$e=class extends Zi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:t0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=ef,this.updateRanges=[],this.gpuType=pi,this.version=0,this._normalizationScale=t!==void 0?Ah(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)La.fromBufferAttribute(this,e),La.applyMatrix3(t),this.setXY(e,La.x,La.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Oe.fromBufferAttribute(this,e),Oe.applyMatrix3(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Oe.fromBufferAttribute(this,e),Oe.applyMatrix4(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Oe.fromBufferAttribute(this,e),Oe.applyNormalMatrix(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Oe.fromBufferAttribute(this,e),Oe.transformDirection(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hp(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Vp(t,this.array)}};var Tr=class extends $e{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Ar=class extends $e{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var zt=class extends $e{constructor(t,e,i){super(new Float32Array(t),e,i)}},e0=new Fi,lr=new P,Ic=new P,vi=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):e0.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;lr.subVectors(t,this.center);let e=lr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(lr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ic.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(lr.copy(t.center).add(Ic)),this.expandByPoint(lr.copy(t.center).sub(Ic))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},i0=0,bi=new qt,Lc=new ei,As=new P,xi=new Fi,cr=new Fi,Wi=new P,Pa=new P,Da=new P,Ae=class s extends Zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:i0++}),this.uuid=ls(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Op(t)?Ar:Tr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Vt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return bi.makeRotationFromQuaternion(t),this.applyMatrix4(bi),this}rotateX(t){return bi.makeRotationX(t),this.applyMatrix4(bi),this}rotateY(t){return bi.makeRotationY(t),this.applyMatrix4(bi),this}rotateZ(t){return bi.makeRotationZ(t),this.applyMatrix4(bi),this}translate(t,e,i){return bi.makeTranslation(t,e,i),this.applyMatrix4(bi),this}scale(t,e,i){return bi.makeScale(t,e,i),this.applyMatrix4(bi),this}lookAt(t){return Lc.lookAt(t),Lc.updateMatrix(),this.applyMatrix4(Lc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(As).negate(),this.translate(As.x,As.y,As.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new zt(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Dt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];xi.setFromBufferAttribute(r),this.morphTargetsRelative?(Pa.addVectors(this.boundingBox.min,xi.min),Da.addVectors(this.boundingBox.max,xi.max),this.boundingBox.expandByPoint(Pa),this.boundingBox.expandByPoint(Da)):(this.boundingBox.expandByPoint(xi.min),this.boundingBox.expandByPoint(xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let i=this.boundingSphere.center;if(xi.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];cr.setFromBufferAttribute(o),this.morphTargetsRelative?(Pa.addVectors(xi.min,cr.min),Da.addVectors(xi.max,cr.max),xi.expandByPoint(Pa),xi.expandByPoint(Da)):(xi.expandByPoint(cr.min),xi.expandByPoint(cr.max))}xi.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)Wi.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Wi));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Wi.fromBufferAttribute(o,c),l&&(As.fromBufferAttribute(t,c),Wi.add(As)),n=Math.max(n,i.distanceToSquared(Wi))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new $e(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let I=0;I<i.count;I++)o[I]=new P,l[I]=new P;let h=new P,u=new P,d=new P,p=new st,g=new st,x=new st,m=new P,f=new P;function v(I,R,D){c[I]=c[R]=c[D]=1,h.fromBufferAttribute(i,I),u.fromBufferAttribute(i,R),d.fromBufferAttribute(i,D),p.fromBufferAttribute(r,I),g.fromBufferAttribute(r,R),x.fromBufferAttribute(r,D),u.sub(h),d.sub(h),g.sub(p),x.sub(p);let O=1/(g.x*x.y-x.x*g.y);isFinite(O)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(d,-g.y).multiplyScalar(O),f.copy(d).multiplyScalar(g.x).addScaledVector(u,-x.x).multiplyScalar(O),o[I].add(m),o[R].add(m),o[D].add(m),l[I].add(f),l[R].add(f),l[D].add(f))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let I=0,R=M.length;I<R;++I){let D=M[I],O=D.start,F=D.count;for(let k=O,G=Math.min(t.count,O+F);k<G;k+=3)v(t.getX(k+0),t.getX(k+1),t.getX(k+2))}let y=new P,T=new P,b=new P,_=new P;function E(I){b.fromBufferAttribute(n,I),_.copy(b);let R=o[I];y.copy(R),y.sub(b.multiplyScalar(b.dot(R))).normalize(),y.lengthSq()===0&&(Math.abs(_.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(_,y).normalize()),T.crossVectors(_,R);let O=T.dot(l[I])<0?-1:1;a.setXYZW(I,y.x,y.y,y.z,O)}for(let I=0,R=i.count;I<R;++I)c[I]&&E(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new $e(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let n=new P,r=new P,a=new P,o=new P,l=new P,c=new P,h=new P,u=new P;if(t)for(let d=0,p=t.count;d<p;d+=3){let g=t.getX(d+0),x=t.getX(d+1),m=t.getX(d+2);n.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,p=e.count;d<p;d+=3)n.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Wi.fromBufferAttribute(t,e),Wi.normalize(),t.setXYZ(e,Wi.x,Wi.y,Wi.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),p=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?p=l[x]*o.data.stride+o.offset:p=l[x]*h;for(let f=0;f<h;f++)d[g++]=c[p++]}return new $e(d,h,u)}if(this.index===null)return Dt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=t(d,i);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Pc=new P,n0=new P,s0=new Vt,Ui=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=Pc.subVectors(i,e).cross(n0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(Pc),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||s0.getNormalMatrix(t),n=this.coplanarPoint(Pc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},r0=0,dn=class extends Zi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:r0++}),this.uuid=ls(),this.name="",this.type="Material",this.blending=Un,this.side=Ki,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rh,this.blendDst=ah,this.blendEquation=rs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Gt(0,0,0),this.blendAlpha=0,this.depthFunc=Ds,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Zu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=so,this.stencilZFail=so,this.stencilZPass=so,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Dt(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Dt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Gt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Ui().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new st().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new st().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var cn=new P,Dc=new P,Na=new P,Ua=new P,Kn=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,cn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=cn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(cn.copy(this.origin).addScaledVector(this.direction,e),cn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Dc.copy(t).add(e).multiplyScalar(.5),Na.copy(e).sub(t).normalize(),Ua.copy(this.origin).sub(Dc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Na),o=Ua.dot(this.direction),l=-Ua.dot(Na),c=Ua.lengthSq(),h=Math.abs(1-a*a),u,d,p,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let x=1/h;u*=x,d*=x,p=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(Dc).addScaledVector(Na,d),p}intersectSphere(t,e){if(t.radius<0)return null;cn.subVectors(t.center,this.origin);let i=cn.dot(this.direction),n=cn.dot(cn)-i*i,r=t.radius*t.radius;if(n>r)return null;let a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,cn)!==null}intersectTriangle(t,e,i,n,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,p=t.z-a.z,g=e.x-a.x,x=e.y-a.y,m=e.z-a.z,f=i.x-a.x,v=i.y-a.y,M=i.z-a.z,y=Math.abs(l),T=Math.abs(c),b=Math.abs(h),_,E,I,R,D,O,F,k,G,$,V,j;if(y>=T&&y>=b?(I=l,O=u,G=g,j=f,l>=0?(_=c,E=h,R=d,D=p,F=x,k=m,$=v,V=M):(_=h,E=c,R=p,D=d,F=m,k=x,$=M,V=v)):T>=b?(I=c,O=d,G=x,j=v,c>=0?(_=h,E=l,R=p,D=u,F=m,k=g,$=M,V=f):(_=l,E=h,R=u,D=p,F=g,k=m,$=f,V=M)):(I=h,O=p,G=m,j=M,h>=0?(_=l,E=c,R=u,D=d,F=g,k=x,$=f,V=v):(_=c,E=l,R=d,D=u,F=x,k=g,$=v,V=f)),I===0)return null;let q=_/I,tt=E/I,dt=1/I,bt=R-q*O,Xt=D-tt*O,Y=F-q*G,xt=k-tt*G,Et=$-q*j,Nt=V-tt*j,_t=Et*xt-Nt*Y,Ut=bt*Nt-Xt*Et,be=Y*Xt-xt*bt;if(n){if(_t<0||Ut<0||be<0)return null}else if((_t<0||Ut<0||be<0)&&(_t>0||Ut>0||be>0))return null;let Ft=_t+Ut+be;if(Ft===0)return null;let Kt=dt*(_t*O+Ut*G+be*j);return(Ft>0?Kt<0:Kt>0)?null:this.at(Kt/Ft,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},di=class extends dn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ji,this.combine=oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Gd=new qt,Zn=new Kn,Fa=new vi,Wd=new P,Oa=new P,ka=new P,Ba=new P,qd=new P,Xd=new P,$d=new P,za=new st,Ha=new st,Va=new st,Nc=new ue,Ga=new ue,Yd=new P,Wa=new P,ne=class extends ei{constructor(t=new Ae,e=new di){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let n=this.geometry,r=n.attributes[t],a=n.morphAttributes[t],o=n.morphTargetsRelative;i.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){Ga.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Nc.fromBufferAttribute(a[c],e),o?Ga.addScaledVector(Nc,u):Ga.addScaledVector(Nc.sub(i),u))}i.add(Ga)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Fa.copy(i.boundingSphere),Fa.applyMatrix4(r),Zn.copy(t.ray).recast(t.near),!(Fa.containsPoint(Zn.origin)===!1&&(Zn.intersectSphere(Fa,Wd)===null||Zn.origin.distanceToSquared(Wd)>(t.far-t.near)**2))&&(Gd.copy(r).invert(),Zn.copy(t.ray).applyMatrix4(Gd),!(i.boundingBox!==null&&Zn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Zn)))}_computeIntersections(t,e,i){let n,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],f=a[m.materialIndex],v=Math.max(m.start,p.start),M=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let y=v,T=M;y<T;y+=3){let b=o.getX(y),_=o.getX(y+1),E=o.getX(y+2);n=qa(this,f,t,i,c,h,u,b,_,E),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let g=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let v=o.getX(m),M=o.getX(m+1),y=o.getX(m+2);n=qa(this,a,t,i,c,h,u,v,M,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=d.length;g<x;g++){let m=d[g],f=a[m.materialIndex],v=Math.max(m.start,p.start),M=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let y=v,T=M;y<T;y+=3){let b=y,_=y+1,E=y+2;n=qa(this,f,t,i,c,h,u,b,_,E),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let g=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let m=g,f=x;m<f;m+=3){let v=m,M=m+1,y=m+2;n=qa(this,a,t,i,c,h,u,v,M,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}};function a0(s,t,e,i,n,r,a,o){let l;if(t.side===Ze?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===Ki,o),l===null)return null;Wa.copy(o),Wa.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Wa);return c<e.near||c>e.far?null:{distance:c,point:Wa.clone(),object:s}}function qa(s,t,e,i,n,r,a,o,l,c){s.getVertexAttribute("position",o,Oa),s.getVertexAttribute("position",l,ka),s.getVertexAttribute("position",c,Ba);let h=a0(s,t,e,i,Oa,ka,Ba,Yd);if(h){let u=new P;Er.getBarycoord(Yd,Oa,ka,Ba,u),n&&(s.getVertexAttribute("uv",o,za),s.getVertexAttribute("uv",l,Ha),s.getVertexAttribute("uv",c,Va),h.uv=new st().addScaledVector(za,u.x).addScaledVector(Ha,u.y).addScaledVector(Va,u.z)),r&&(s.getVertexAttribute("uv1",o,za),s.getVertexAttribute("uv1",l,Ha),s.getVertexAttribute("uv1",c,Va),h.uv1=new st().addScaledVector(za,u.x).addScaledVector(Ha,u.y).addScaledVector(Va,u.z)),a&&(s.getVertexAttribute("normal",o,qd),s.getVertexAttribute("normal",l,Xd),s.getVertexAttribute("normal",c,$d),h.normal=new P().addScaledVector(qd,u.x).addScaledVector(Xd,u.y).addScaledVector($d,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new P,materialIndex:0};Er.getNormal(Oa,ka,Ba,d.normal),h.face=d,h.barycoord=u}return h}var hr=new ue,Zd=new ue,Jd=new ue,Qd=new ue,dr=new ue,Xa=new P,Uc=new vi,Kd=new qt,Fc=new Kn,jn=class extends ne{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Vc,this.bindMatrix=new qt,this.bindMatrixInverse=new qt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Fi),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Xa),this.boundingBox.expandByPoint(Xa)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new vi),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Xa),this.boundingSphere.expandByPoint(Xa)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Uc.copy(this.boundingSphere),Uc.applyMatrix4(n),t.ray.intersectsSphere(Uc)!==!1&&(Kd.copy(n).invert(),Fc.copy(t.ray).applyMatrix4(Kd),!(this.boundingBox!==null&&Fc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Fc)))}getVertexAttribute(t,e,i){return super.getVertexAttribute(t,e,i),t==="position"?this.applyBoneTransform(e,i):(t==="normal"||t==="tangent")&&(dr.set(i.x,i.y,i.z,0),this.applyBoneTransform(e,dr),i.x=dr.x,i.y=dr.y,i.z=dr.z),i}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ue,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Vc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===qu?this.bindMatrixInverse.copy(this.bindMatrix).invert():Dt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;Zd.fromBufferAttribute(n.attributes.skinIndex,t),Jd.fromBufferAttribute(n.attributes.skinWeight,t),e.isVector4?(hr.copy(e),e.set(0,0,0,0)):(hr.set(e.x,e.y,e.z,1),e.set(0,0,0)),hr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Jd.getComponent(r);if(a!==0){let o=Zd.getComponent(r);Qd.copy(hr).applyMatrix4(i.boneInverses[o]).applyMatrix4(i.bones[o].matrixWorld),e.addScaledVector(Qd,a)}}return e.isVector4&&(e.w=hr.w),e.applyMatrix4(this.bindMatrixInverse)}},Cn=class extends ei{constructor(){super(),this.isBone=!0,this.type="Bone"}},Qi=class extends ci{constructor(t=null,e=1,i=1,n,r,a,o,l,c=Te,h=Te,u,d){super(null,a,o,l,c,h,n,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},jd=new qt,o0=new qt,ts=class s{constructor(t=[],e=[]){this.uuid=ls(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Dt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new qt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new qt;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:o0;jd.multiplyMatrices(o,e[r]),jd.toArray(i,r*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new Qi(e,t,t,mi,pi);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let r=t.bones[i],a=e[r];a===void 0&&(Dt("Skeleton: No bone found with UUID:",r),a=new Cn),this.bones.push(a),this.boneInverses.push(new qt().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,r=e.length;n<r;n++){let a=e[n];t.bones.push(a.uuid);let o=i[n];t.boneInverses.push(o.toArray())}return t}},Rr=class extends $e{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Rs=new qt,tu=new qt,$a=[],eu=new Fi,l0=new qt,ur=new ne,fr=new vi,Cr=class extends ne{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Rr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,l0)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Fi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Rs),eu.copy(t.boundingBox).applyMatrix4(Rs),this.boundingBox.union(eu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new vi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Rs),fr.copy(t.boundingSphere).applyMatrix4(Rs),this.boundingSphere.union(fr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(ur.geometry=this.geometry,ur.material=this.material,ur.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fr.copy(this.boundingSphere),fr.applyMatrix4(i),t.ray.intersectsSphere(fr)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,Rs),tu.multiplyMatrices(i,Rs),ur.matrixWorld=tu,ur.raycast(t,$a);for(let a=0,o=$a.length;a<o;a++){let l=$a[a];l.instanceId=r,l.object=this,e.push(l)}$a.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Rr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Qi(new Float32Array(n*this.count),n,this.count,Ys,pi));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*t;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Jn=new vi,c0=new st(.5,.5),Ya=new P,In=class{constructor(t=new Ui,e=new Ui,i=new Ui,n=new Ui,r=new Ui,a=new Ui){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=wi,i=!1){let n=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],p=r[7],g=r[8],x=r[9],m=r[10],f=r[11],v=r[12],M=r[13],y=r[14],T=r[15];if(n[0].setComponents(c-a,p-h,f-g,T-v).normalize(),n[1].setComponents(c+a,p+h,f+g,T+v).normalize(),n[2].setComponents(c+o,p+u,f+x,T+M).normalize(),n[3].setComponents(c-o,p-u,f-x,T-M).normalize(),i)n[4].setComponents(l,d,m,y).normalize(),n[5].setComponents(c-l,p-d,f-m,T-y).normalize();else if(n[4].setComponents(c-l,p-d,f-m,T-y).normalize(),e===wi)n[5].setComponents(c+l,p+d,f+m,T+y).normalize();else if(e===Us)n[5].setComponents(l,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Jn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Jn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Jn)}intersectsSprite(t){Jn.center.set(0,0,0);let e=c0.distanceTo(t.center);return Jn.radius=.7071067811865476+e,Jn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Jn)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Ya.x=n.normal.x>0?t.max.x:t.min.x,Ya.y=n.normal.y>0?t.max.y:t.min.y,Ya.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Ya)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},iu=new qt,vo=class s{constructor(){this.coordinateSystem=wi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];iu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new In),i[n].setFromProjectionMatrix(iu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new In),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var yo=class extends dn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Gt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Mo=new P,So=new P,nu=new qt,pr=new Kn,Za=new vi,Oc=new P,su=new P,bo=class extends ei{constructor(t=new Ae,e=new yo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let n=1,r=e.count;n<r;n++)Mo.fromBufferAttribute(e,n-1),So.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=Mo.distanceTo(So);t.setAttribute("lineDistance",new zt(i,1))}else Dt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Za.copy(i.boundingSphere),Za.applyMatrix4(n),Za.radius+=r,t.ray.intersectsSphere(Za)===!1)return;nu.copy(n).invert(),pr.copy(t.ray).applyMatrix4(nu);let o=r/n.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let p=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let x=p,m=g-1;x<m;x+=c){let f=h.getX(x),v=h.getX(x+1),M=Ja(this,t,pr,l,f,v,x);M&&e.push(M)}if(this.isLineLoop){let x=h.getX(g-1),m=h.getX(p),f=Ja(this,t,pr,l,x,m,g-1);f&&e.push(f)}}else{let p=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let x=p,m=g-1;x<m;x+=c){let f=Ja(this,t,pr,l,x,x+1,x);f&&e.push(f)}if(this.isLineLoop){let x=Ja(this,t,pr,l,g-1,p,g-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Ja(s,t,e,i,n,r,a){let o=s.geometry.attributes.position;if(Mo.fromBufferAttribute(o,n),So.fromBufferAttribute(o,r),e.distanceSqToSegment(Mo,So,Oc,su)>i)return;Oc.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Oc);if(!(c<t.near||c>t.far))return{distance:c,point:su.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var ru=new P,au=new P,Ir=class extends bo{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let n=0,r=e.count;n<r;n+=2)ru.fromBufferAttribute(e,n),au.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+ru.distanceTo(au);t.setAttribute("lineDistance",new zt(i,1))}else Dt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Lr=class extends ci{constructor(t=[],e=gn,i,n,r,a,o,l,c,h){super(t,e,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},un=class extends ci{constructor(t,e,i,n,r,a,o,l,c){super(t,e,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var fn=class extends ci{constructor(t,e,i=ki,n,r,a,o=Te,l=Te,c,h=Yi,u=1){if(h!==Yi&&h!==tn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Os(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Pr=class extends fn{constructor(t,e=ki,i=gn,n,r,a=Te,o=Te,l,c=Yi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Dr=class extends ci{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},pn=class s extends Ae{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};let o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,p=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,n,a,2),g("x","z","y",1,-1,t,i,-e,n,a,3),g("x","y","z",1,-1,t,e,i,n,r,4),g("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new zt(c,3)),this.setAttribute("normal",new zt(h,3)),this.setAttribute("uv",new zt(u,2));function g(x,m,f,v,M,y,T,b,_,E,I){let R=y/_,D=T/E,O=y/2,F=T/2,k=b/2,G=_+1,$=E+1,V=0,j=0,q=new P;for(let tt=0;tt<$;tt++){let dt=tt*D-F;for(let bt=0;bt<G;bt++){let Xt=bt*R-O;q[x]=Xt*v,q[m]=dt*M,q[f]=k,c.push(q.x,q.y,q.z),q[x]=0,q[m]=0,q[f]=b>0?1:-1,h.push(q.x,q.y,q.z),u.push(bt/_),u.push(1-tt/E),V+=1}}for(let tt=0;tt<E;tt++)for(let dt=0;dt<_;dt++){let bt=d+dt+G*tt,Xt=d+dt+G*(tt+1),Y=d+(dt+1)+G*(tt+1),xt=d+(dt+1)+G*tt;l.push(bt,Xt,xt),l.push(Xt,Y,xt),j+=6}o.addGroup(p,j,I),p+=j,d+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Nr=class s extends Ae{constructor(t=1,e=1,i=4,n=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:i,radialSegments:n,heightSegments:r},e=Math.max(0,e),i=Math.max(1,Math.floor(i)),n=Math.max(3,Math.floor(n)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,p=2*u+d,g=i*2+r,x=n+1,m=new P,f=new P;for(let v=0;v<=g;v++){let M=0,y=0,T=0,b=0;if(v<=i){let I=v/i,R=I*Math.PI/2;y=-h-t*Math.cos(R),T=t*Math.sin(R),b=-t*Math.cos(R),M=I*u}else if(v<=i+r){let I=(v-i)/r;y=-h+I*e,T=t,b=0,M=u+I*d}else{let I=(v-i-r)/i,R=I*Math.PI/2;y=h+t*Math.sin(R),T=t*Math.cos(R),b=t*Math.sin(R),M=u+d+I*u}let _=Math.max(0,Math.min(1,M/p)),E=0;v===0?E=-.5/n:v===g&&(E=.5/n);for(let I=0;I<=n;I++){let R=I/n,D=R*Math.PI*2,O=Math.sin(D),F=Math.cos(D);f.x=-T*F,f.y=y,f.z=T*O,o.push(f.x,f.y,f.z),m.set(-T*F,b,T*O),m.normalize(),l.push(m.x,m.y,m.z),c.push(R+E,_)}if(v>0){let I=(v-1)*x;for(let R=0;R<n;R++){let D=I+R,O=I+R+1,F=v*x+R,k=v*x+R+1;a.push(D,O,F),a.push(O,k,F)}}}this.setIndex(a),this.setAttribute("position",new zt(o,3)),this.setAttribute("normal",new zt(l,3)),this.setAttribute("uv",new zt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Ln=class s extends Ae{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new P,h=new st;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let p=i+u/e*n;c.x=t*Math.cos(p),c.y=t*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new zt(a,3)),this.setAttribute("normal",new zt(o,3)),this.setAttribute("uv",new zt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Ur=class s extends Ae{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),r=Math.floor(r);let h=[],u=[],d=[],p=[],g=0,x=[],m=i/2,f=0;v(),a===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new zt(u,3)),this.setAttribute("normal",new zt(d,3)),this.setAttribute("uv",new zt(p,2));function v(){let y=new P,T=new P,b=0,_=(e-t)/i;for(let E=0;E<=r;E++){let I=[],R=E/r,D=R*(e-t)+t;for(let O=0;O<=n;O++){let F=O/n,k=F*l+o,G=Math.sin(k),$=Math.cos(k);T.x=D*G,T.y=-R*i+m,T.z=D*$,u.push(T.x,T.y,T.z),y.set(G,_,$).normalize(),d.push(y.x,y.y,y.z),p.push(F,1-R),I.push(g++)}x.push(I)}for(let E=0;E<n;E++)for(let I=0;I<r;I++){let R=x[I][E],D=x[I+1][E],O=x[I+1][E+1],F=x[I][E+1];(t>0||I!==0)&&(h.push(R,D,F),b+=3),(e>0||I!==r-1)&&(h.push(D,O,F),b+=3)}c.addGroup(f,b,0),f+=b}function M(y){let T=g,b=new st,_=new P,E=0,I=y===!0?t:e,R=y===!0?1:-1;for(let O=1;O<=n;O++)u.push(0,m*R,0),d.push(0,R,0),p.push(.5,.5),g++;let D=g;for(let O=0;O<=n;O++){let k=O/n*l+o,G=Math.cos(k),$=Math.sin(k);_.x=I*$,_.y=m*R,_.z=I*G,u.push(_.x,_.y,_.z),d.push(0,R,0),b.x=G*.5+.5,b.y=$*.5*R+.5,p.push(b.x,b.y),g++}for(let O=0;O<n;O++){let F=T+O,k=D+O;y===!0?h.push(k,k+1,F):h.push(k+1,k,F),E+=3}c.addGroup(f,E,y===!0?1:2),f+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var wo=class s extends Ae{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let r=[],a=[];o(n),c(i),h(),this.setAttribute("position",new zt(r,3)),this.setAttribute("normal",new zt(r.slice(),3)),this.setAttribute("uv",new zt(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let M=new P,y=new P,T=new P;for(let b=0;b<e.length;b+=3)p(e[b+0],M),p(e[b+1],y),p(e[b+2],T),l(M,y,T,v)}function l(v,M,y,T){let b=T+1,_=[];for(let E=0;E<=b;E++){_[E]=[];let I=v.clone().lerp(y,E/b),R=M.clone().lerp(y,E/b),D=b-E;for(let O=0;O<=D;O++)O===0&&E===b?_[E][O]=I:_[E][O]=I.clone().lerp(R,O/D)}for(let E=0;E<b;E++)for(let I=0;I<2*(b-E)-1;I++){let R=Math.floor(I/2);I%2===0?(d(_[E][R+1]),d(_[E+1][R]),d(_[E][R])):(d(_[E][R+1]),d(_[E+1][R+1]),d(_[E+1][R]))}}function c(v){let M=new P;for(let y=0;y<r.length;y+=3)M.x=r[y+0],M.y=r[y+1],M.z=r[y+2],M.normalize().multiplyScalar(v),r[y+0]=M.x,r[y+1]=M.y,r[y+2]=M.z}function h(){let v=new P;for(let M=0;M<r.length;M+=3){v.x=r[M+0],v.y=r[M+1],v.z=r[M+2];let y=m(v)/2/Math.PI+.5,T=f(v)/Math.PI+.5;a.push(y,1-T)}g(),u()}function u(){for(let v=0;v<a.length;v+=6){let M=a[v+0],y=a[v+2],T=a[v+4],b=Math.max(M,y,T),_=Math.min(M,y,T);b>.9&&_<.1&&(M<.2&&(a[v+0]+=1),y<.2&&(a[v+2]+=1),T<.2&&(a[v+4]+=1))}}function d(v){r.push(v.x,v.y,v.z)}function p(v,M){let y=v*3;M.x=t[y+0],M.y=t[y+1],M.z=t[y+2]}function g(){let v=new P,M=new P,y=new P,T=new P,b=new st,_=new st,E=new st;for(let I=0,R=0;I<r.length;I+=9,R+=6){v.set(r[I+0],r[I+1],r[I+2]),M.set(r[I+3],r[I+4],r[I+5]),y.set(r[I+6],r[I+7],r[I+8]),b.set(a[R+0],a[R+1]),_.set(a[R+2],a[R+3]),E.set(a[R+4],a[R+5]),T.copy(v).add(M).add(y).divideScalar(3);let D=m(T);x(b,R+0,v,D),x(_,R+2,M,D),x(E,R+4,y,D)}}function x(v,M,y,T){T<0&&v.x===1&&(a[M]=v.x-1),y.x===0&&y.z===0&&(a[M]=T/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function f(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}};var yi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Dt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);let h=i[n],d=i[n+1]-h,p=(a-h)/d;return(n+p)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new st:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new P,n=[],r=[],a=[],o=new P,l=new qt;for(let p=0;p<=t;p++){let g=p/t;n[p]=this.getTangentAt(g,new P)}r[0]=new P,a[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),d=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(n[p-1],n[p]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(ie(n[p-1].dot(n[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,g))}a[p].crossVectors(n[p],r[p])}if(e===!0){let p=Math.acos(ie(r[0].dot(r[t]),-1,1));p/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(n[g],p*g)),a[g].crossVectors(n[g],r[g])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},zs=class extends yi{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new st){let i=e,n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,p=c-this.aY;l=d*h-p*u+this.aX,c=d*u+p*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Eo=class extends zs{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Rh(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,p*=h,n(a,o,d,p)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+i*o}}}var ou=new P,lu=new P,kc=new Rh,Bc=new Rh,zc=new Rh,To=class extends yi{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new P){let i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(lu.subVectors(n[0],n[1]).add(n[0]),c=lu);let u=n[o%r],d=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(ou.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=ou),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),p),x=Math.pow(u.distanceToSquared(d),p),m=Math.pow(d.distanceToSquared(h),p);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),kc.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,x,m),Bc.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,x,m),zc.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&(kc.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Bc.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),zc.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(kc.calc(l),Bc.calc(l),zc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new P().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function cu(s,t,e,i,n){let r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function h0(s,t){let e=1-s;return e*e*t}function d0(s,t){return 2*(1-s)*s*t}function u0(s,t){return s*s*t}function gr(s,t,e,i){return h0(s,t)+d0(s,e)+u0(s,i)}function f0(s,t){let e=1-s;return e*e*e*t}function p0(s,t){let e=1-s;return 3*e*e*s*t}function m0(s,t){return 3*(1-s)*s*s*t}function g0(s,t){return s*s*s*t}function xr(s,t,e,i,n){return f0(s,t)+p0(s,e)+m0(s,i)+g0(s,n)}var Fr=class extends yi{constructor(t=new st,e=new st,i=new st,n=new st){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new st){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(xr(t,n.x,r.x,a.x,o.x),xr(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ao=class extends yi{constructor(t=new P,e=new P,i=new P,n=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new P){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(xr(t,n.x,r.x,a.x,o.x),xr(t,n.y,r.y,a.y,o.y),xr(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Or=class extends yi{constructor(t=new st,e=new st){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new st){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new st){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ro=class extends yi{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},kr=class extends yi{constructor(t=new st,e=new st,i=new st){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new st){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(gr(t,n.x,r.x,a.x),gr(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Co=class extends yi{constructor(t=new P,e=new P,i=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new P){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(gr(t,n.x,r.x,a.x),gr(t,n.y,r.y,a.y),gr(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Br=class extends yi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new st){let i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(cu(o,l.x,c.x,h.x,u.x),cu(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new st().fromArray(n))}return this}},$c=Object.freeze({__proto__:null,ArcCurve:Eo,CatmullRomCurve3:To,CubicBezierCurve:Fr,CubicBezierCurve3:Ao,EllipseCurve:zs,LineCurve:Or,LineCurve3:Ro,QuadraticBezierCurve:kr,QuadraticBezierCurve3:Co,SplineCurve:Br}),Io=class extends yi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new $c[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),n=this.getCurveLengths(),r=0;for(;r<n.length;){if(n[r]>=i){let a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let n=0,r=this.curves;n<r.length;n++){let a=r[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(new $c[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},zr=class extends Io{constructor(t){super(),this.type="Path",this.currentPoint=new st,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new Or(this.currentPoint.clone(),new st(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){let r=new kr(this.currentPoint.clone(),new st(t,e),new st(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,r,a){let o=new Fr(this.currentPoint.clone(),new st(t,e),new st(i,n),new st(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new Br(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,r,a),this}absarc(t,e,i,n,r,a){return this.absellipse(t,e,i,i,n,r,a),this}ellipse(t,e,i,n,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,r,a,o,l),this}absellipse(t,e,i,n,r,a,o,l){let c=new zs(t,e,i,n,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Hs=class extends zr{constructor(t){super(t),this.uuid=ls(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(new zr().fromJSON(n))}return this}};function x0(s,t,e=2){let i=t&&t.length,n=i?t[0]*e:s.length,r=lf(s,0,n,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=S0(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<n;d+=e){let p=s[d],g=s[d+1];p<o&&(o=p),g<l&&(l=g),p>h&&(h=p),g>u&&(u=g)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Hr(r,a,e,o,l,c,0),a}function lf(s,t,e,i,n){let r;if(n===D0(s,t,e,i)>0)for(let a=t;a<e;a+=i)r=hu(a/i|0,s[a],s[a+1],r);else for(let a=e-i;a>=t;a-=i)r=hu(a/i|0,s[a],s[a+1],r);return r&&Vs(r,r.next)&&(Gr(r),r=r.next),r}function es(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(Vs(e,e.next)||Ce(e.prev,e,e.next)===0)){if(Gr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Hr(s,t,e,i,n,r,a){if(!s)return;!a&&r&&A0(s,i,n,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?v0(s,i,n,r):_0(s)){t.push(l.i,s.i,c.i),Gr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=y0(es(s),t),Hr(s,t,e,i,n,r,2)):a===2&&M0(s,t,e,i,n,r):Hr(es(s),t,e,i,n,r,1);break}}}function _0(s){let t=s.prev,e=s,i=s.next;if(Ce(t,e,i)>=0)return!1;let n=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,r,a),u=Math.min(o,l,c),d=Math.max(n,r,a),p=Math.max(o,l,c),g=i.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=p&&mr(n,o,r,l,a,c,g.x,g.y)&&Ce(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function v0(s,t,e,i){let n=s.prev,r=s,a=s.next;if(Ce(n,r,a)>=0)return!1;let o=n.x,l=r.x,c=a.x,h=n.y,u=r.y,d=a.y,p=Math.min(o,l,c),g=Math.min(h,u,d),x=Math.max(o,l,c),m=Math.max(h,u,d),f=Yc(p,g,t,e,i),v=Yc(x,m,t,e,i),M=s.prevZ,y=s.nextZ;for(;M&&M.z>=f&&y&&y.z<=v;){if(M.x>=p&&M.x<=x&&M.y>=g&&M.y<=m&&M!==n&&M!==a&&mr(o,h,l,u,c,d,M.x,M.y)&&Ce(M.prev,M,M.next)>=0||(M=M.prevZ,y.x>=p&&y.x<=x&&y.y>=g&&y.y<=m&&y!==n&&y!==a&&mr(o,h,l,u,c,d,y.x,y.y)&&Ce(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;M&&M.z>=f;){if(M.x>=p&&M.x<=x&&M.y>=g&&M.y<=m&&M!==n&&M!==a&&mr(o,h,l,u,c,d,M.x,M.y)&&Ce(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;y&&y.z<=v;){if(y.x>=p&&y.x<=x&&y.y>=g&&y.y<=m&&y!==n&&y!==a&&mr(o,h,l,u,c,d,y.x,y.y)&&Ce(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function y0(s,t){let e=s;do{let i=e.prev,n=e.next.next;!Vs(i,n)&&hf(i,e,e.next,n)&&Vr(i,n)&&Vr(n,i)&&(t.push(i.i,e.i,n.i),Gr(e),Gr(e.next),e=s=n),e=e.next}while(e!==s);return es(e)}function M0(s,t,e,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&I0(a,o)){let l=df(a,o);a=es(a,a.next),l=es(l,l.next),Hr(a,t,e,i,n,r,0),Hr(l,t,e,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function S0(s,t,e,i){let n=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*i,l=r<a-1?t[r+1]*i:s.length,c=lf(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(C0(c))}n.sort(b0);for(let r=0;r<n.length;r++)e=w0(n[r],e);return e}function b0(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let i=(s.next.y-s.y)/(s.next.x-s.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function w0(s,t){let e=E0(s,t);if(!e)return t;let i=df(e,s);return es(i,i.next),es(e,e.next)}function E0(s,t){let e=t,i=s.x,n=s.y,r=-1/0,a;if(Vs(s,e))return e;do{if(Vs(s,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){let u=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&cf(n<c?i:r,n,l,c,n<c?r:i,n,e.x,e.y)){let u=Math.abs(n-e.y)/(i-e.x);Vr(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&T0(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function T0(s,t){return Ce(s.prev,s,t.prev)<0&&Ce(t.next,s,s.next)<0}function A0(s,t,e,i){let n=s;do n.z===0&&(n.z=Yc(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,R0(n)}function R0(s){let t,e=1;do{let i=s,n;s=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,e*=2}while(t>1);return s}function Yc(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function C0(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function cf(s,t,e,i,n,r,a,o){return(n-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(n-a)*(i-o)}function mr(s,t,e,i,n,r,a,o){return!(s===a&&t===o)&&cf(s,t,e,i,n,r,a,o)}function I0(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!L0(s,t)&&(Vr(s,t)&&Vr(t,s)&&P0(s,t)&&(Ce(s.prev,s,t.prev)||Ce(s,t.prev,t))||Vs(s,t)&&Ce(s.prev,s,s.next)>0&&Ce(t.prev,t,t.next)>0)}function Ce(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Vs(s,t){return s.x===t.x&&s.y===t.y}function hf(s,t,e,i){let n=Ka(Ce(s,t,e)),r=Ka(Ce(s,t,i)),a=Ka(Ce(e,i,s)),o=Ka(Ce(e,i,t));return!!(n!==r&&a!==o||n===0&&Qa(s,e,t)||r===0&&Qa(s,i,t)||a===0&&Qa(e,s,i)||o===0&&Qa(e,t,i))}function Qa(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Ka(s){return s>0?1:s<0?-1:0}function L0(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&hf(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Vr(s,t){return Ce(s.prev,s,s.next)<0?Ce(s,t,s.next)>=0&&Ce(s,s.prev,t)>=0:Ce(s,t,s.prev)<0||Ce(s,s.next,t)<0}function P0(s,t){let e=s,i=!1,n=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&n<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function df(s,t){let e=Zc(s.i,s.x,s.y),i=Zc(t.i,t.x,t.y),n=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function hu(s,t,e,i){let n=Zc(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Gr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Zc(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function D0(s,t,e,i){let n=0;for(let r=t,a=e-i;r<e;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}var Jc=class{static triangulate(t,e,i=2){return x0(t,e,i)}},Qn=class s{static area(t){let e=t.length,i=0;for(let n=e-1,r=0;r<e;n=r++)i+=t[n].x*t[r].y-t[r].x*t[n].y;return i*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let i=[],n=[],r=[];du(t),uu(i,t);let a=t.length;e.forEach(du);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,uu(i,e[l]);let o=Jc.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function du(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function uu(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var Wr=class s extends Ae{constructor(t=new Hs([new st(.5,.5),new st(-.5,.5),new st(-.5,-.5),new st(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,n=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new zt(n,3)),this.setAttribute("uv",new zt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,p=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:p-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,f=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:N0,M,y=!1,T,b,_,E;if(f){M=f.getSpacedPoints(h),y=!0,d=!1;let K=f.isCatmullRomCurve3?f.closed:!1;T=f.computeFrenetFrames(h,K),b=new P,_=new P,E=new P}d||(m=0,p=0,g=0,x=0);let I=o.extractPoints(c),R=I.shape,D=I.holes;!Qn.isClockWise(R)&&(R=R.reverse());for(let K=0,ct=D.length;K<ct;K++){let at=D[K];Qn.isClockWise(at)&&(D[K]=at.reverse())}function F(K){let at=10000000000000001e-36,wt=K[0];for(let mt=1;mt<=K.length;mt++){let $t=mt%K.length,Lt=K[$t],jt=Lt.x-wt.x,oe=Lt.y-wt.y,xe=jt*jt+oe*oe,U=Math.max(Math.abs(Lt.x),Math.abs(Lt.y),Math.abs(wt.x),Math.abs(wt.y)),Ue=at*U*U;if(xe<=Ue){K.splice($t,1),mt--;continue}wt=Lt}}F(R),D.forEach(F);let k=D.length,G=R;for(let K=0;K<k;K++){let ct=D[K];R=R.concat(ct)}function $(K,ct,at){return ct||kt("ExtrudeGeometry: vec does not exist"),K.clone().addScaledVector(ct,at)}let V=R.length;function j(K,ct,at){let wt,mt,$t,Lt=K.x-ct.x,jt=K.y-ct.y,oe=at.x-K.x,xe=at.y-K.y,U=Lt*Lt+jt*jt,Ue=Lt*xe-jt*oe;if(Math.abs(Ue)>Number.EPSILON){let te=Math.sqrt(U),ye=Math.sqrt(oe*oe+xe*xe),ot=ct.x-jt/te,Le=ct.y+Lt/te,Ot=at.x-xe/ye,Wt=at.y+oe/ye,A=((Ot-ot)*xe-(Wt-Le)*oe)/(Lt*xe-jt*oe);wt=ot+Lt*A-K.x,mt=Le+jt*A-K.y;let S=wt*wt+mt*mt;if(S<=2)return new st(wt,mt);$t=Math.sqrt(S/2)}else{let te=!1;Lt>Number.EPSILON?oe>Number.EPSILON&&(te=!0):Lt<-Number.EPSILON?oe<-Number.EPSILON&&(te=!0):Math.sign(jt)===Math.sign(xe)&&(te=!0),te?(wt=-jt,mt=Lt,$t=Math.sqrt(U)):(wt=Lt,mt=jt,$t=Math.sqrt(U/2))}return new st(wt/$t,mt/$t)}let q=[];for(let K=0,ct=G.length,at=ct-1,wt=K+1;K<ct;K++,at++,wt++)at===ct&&(at=0),wt===ct&&(wt=0),q[K]=j(G[K],G[at],G[wt]);let tt=[],dt,bt=q.concat();for(let K=0,ct=k;K<ct;K++){let at=D[K];dt=[];for(let wt=0,mt=at.length,$t=mt-1,Lt=wt+1;wt<mt;wt++,$t++,Lt++)$t===mt&&($t=0),Lt===mt&&(Lt=0),dt[wt]=j(at[wt],at[$t],at[Lt]);tt.push(dt),bt=bt.concat(dt)}let Xt;if(m===0)Xt=Qn.triangulateShape(G,D);else{let K=[],ct=[];for(let at=0;at<m;at++){let wt=at/m,mt=p*Math.cos(wt*Math.PI/2),$t=g*Math.sin(wt*Math.PI/2)+x;for(let Lt=0,jt=G.length;Lt<jt;Lt++){let oe=$(G[Lt],q[Lt],$t);Ut(oe.x,oe.y,-mt),wt===0&&K.push(oe)}for(let Lt=0,jt=k;Lt<jt;Lt++){let oe=D[Lt];dt=tt[Lt];let xe=[];for(let U=0,Ue=oe.length;U<Ue;U++){let te=$(oe[U],dt[U],$t);Ut(te.x,te.y,-mt),wt===0&&xe.push(te)}wt===0&&ct.push(xe)}}Xt=Qn.triangulateShape(K,ct)}let Y=Xt.length,xt=g+x;for(let K=0;K<V;K++){let ct=d?$(R[K],bt[K],xt):R[K];y?(_.copy(T.normals[0]).multiplyScalar(ct.x),b.copy(T.binormals[0]).multiplyScalar(ct.y),E.copy(M[0]).add(_).add(b),Ut(E.x,E.y,E.z)):Ut(ct.x,ct.y,0)}for(let K=1;K<=h;K++)for(let ct=0;ct<V;ct++){let at=d?$(R[ct],bt[ct],xt):R[ct];y?(_.copy(T.normals[K]).multiplyScalar(at.x),b.copy(T.binormals[K]).multiplyScalar(at.y),E.copy(M[K]).add(_).add(b),Ut(E.x,E.y,E.z)):Ut(at.x,at.y,u/h*K)}for(let K=m-1;K>=0;K--){let ct=K/m,at=p*Math.cos(ct*Math.PI/2),wt=g*Math.sin(ct*Math.PI/2)+x;for(let mt=0,$t=G.length;mt<$t;mt++){let Lt=$(G[mt],q[mt],wt);Ut(Lt.x,Lt.y,u+at)}for(let mt=0,$t=D.length;mt<$t;mt++){let Lt=D[mt];dt=tt[mt];for(let jt=0,oe=Lt.length;jt<oe;jt++){let xe=$(Lt[jt],dt[jt],wt);y?Ut(xe.x,xe.y+M[h-1].y,M[h-1].x+at):Ut(xe.x,xe.y,u+at)}}}Et(),Nt();function Et(){let K=n.length/3;if(d){let ct=0,at=V*ct;for(let wt=0;wt<Y;wt++){let mt=Xt[wt];be(mt[2]+at,mt[1]+at,mt[0]+at)}ct=h+m*2,at=V*ct;for(let wt=0;wt<Y;wt++){let mt=Xt[wt];be(mt[0]+at,mt[1]+at,mt[2]+at)}}else{for(let ct=0;ct<Y;ct++){let at=Xt[ct];be(at[2],at[1],at[0])}for(let ct=0;ct<Y;ct++){let at=Xt[ct];be(at[0]+V*h,at[1]+V*h,at[2]+V*h)}}i.addGroup(K,n.length/3-K,0)}function Nt(){let K=n.length/3,ct=0;_t(G,ct),ct+=G.length;for(let at=0,wt=D.length;at<wt;at++){let mt=D[at];_t(mt,ct),ct+=mt.length}i.addGroup(K,n.length/3-K,1)}function _t(K,ct){let at=K.length;for(;--at>=0;){let wt=at,mt=at-1;mt<0&&(mt=K.length-1);for(let $t=0,Lt=h+m*2;$t<Lt;$t++){let jt=V*$t,oe=V*($t+1),xe=ct+wt+jt,U=ct+mt+jt,Ue=ct+mt+oe,te=ct+wt+oe;Ft(xe,U,Ue,te)}}}function Ut(K,ct,at){l.push(K),l.push(ct),l.push(at)}function be(K,ct,at){Kt(K),Kt(ct),Kt(at);let wt=n.length/3,mt=v.generateTopUV(i,n,wt-3,wt-2,wt-1);de(mt[0]),de(mt[1]),de(mt[2])}function Ft(K,ct,at,wt){Kt(K),Kt(ct),Kt(wt),Kt(ct),Kt(at),Kt(wt);let mt=n.length/3,$t=v.generateSideWallUV(i,n,mt-6,mt-3,mt-2,mt-1);de($t[0]),de($t[1]),de($t[3]),de($t[1]),de($t[2]),de($t[3])}function Kt(K){n.push(l[K*3+0]),n.push(l[K*3+1]),n.push(l[K*3+2])}function de(K){r.push(K.x),r.push(K.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return U0(e,i,t)}static fromJSON(t,e){let i=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];i.push(o)}let n=t.options.extrudePath;return n!==void 0&&(t.options.extrudePath=new $c[n.type]().fromJSON(n)),new s(i,t.options)}},N0={generateTopUV:function(s,t,e,i,n){let r=t[e*3],a=t[e*3+1],o=t[i*3],l=t[i*3+1],c=t[n*3],h=t[n*3+1];return[new st(r,a),new st(o,l),new st(c,h)]},generateSideWallUV:function(s,t,e,i,n,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[i*3],h=t[i*3+1],u=t[i*3+2],d=t[n*3],p=t[n*3+1],g=t[n*3+2],x=t[r*3],m=t[r*3+1],f=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new st(a,1-l),new st(c,1-u),new st(d,1-g),new st(x,1-f)]:[new st(o,1-l),new st(h,1-u),new st(p,1-g),new st(m,1-f)]}};function U0(s,t,e){if(e.shapes=[],Array.isArray(s))for(let i=0,n=s.length;i<n;i++){let r=s[i];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var is=class s extends wo{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}};var ui=class s extends Ae{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=t/o,d=e/l,p=[],g=[],x=[],m=[];for(let f=0;f<h;f++){let v=f*d-a;for(let M=0;M<c;M++){let y=M*u-r;g.push(y,-v,0),x.push(0,0,1),m.push(M/o),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let v=0;v<o;v++){let M=v+c*f,y=v+c*(f+1),T=v+1+c*(f+1),b=v+1+c*f;p.push(M,y,b),p.push(y,T,b)}this.setIndex(p),this.setAttribute("position",new zt(g,3)),this.setAttribute("normal",new zt(x,3)),this.setAttribute("uv",new zt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},mn=class s extends Ae{constructor(t=.5,e=1,i=32,n=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:n,thetaStart:r,thetaLength:a},i=Math.max(3,i),n=Math.max(1,n);let o=[],l=[],c=[],h=[],u=t,d=(e-t)/n,p=new P,g=new st;for(let x=0;x<=n;x++){for(let m=0;m<=i;m++){let f=r+m/i*a;p.x=u*Math.cos(f),p.y=u*Math.sin(f),l.push(p.x,p.y,p.z),c.push(0,0,1),g.x=(p.x/e+1)/2,g.y=(p.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let x=0;x<n;x++){let m=x*(i+1);for(let f=0;f<i;f++){let v=f+m,M=v,y=v+i+1,T=v+i+2,b=v+1;o.push(M,y,b),o.push(y,T,b)}}this.setIndex(o),this.setAttribute("position",new zt(l,3)),this.setAttribute("normal",new zt(c,3)),this.setAttribute("uv",new zt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var qr=class s extends Ae{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new P,d=new P,p=[],g=[],x=[],m=[];for(let f=0;f<=i;f++){let v=[],M=f/i,y=a+M*o,T=t*Math.cos(y),b=Math.sqrt(t*t-T*T),_=0;f===0&&a===0?_=.5/e:f===i&&l===Math.PI&&(_=-.5/e);for(let E=0;E<=e;E++){let I=E/e,R=n+I*r;u.x=-b*Math.cos(R),u.y=T,u.z=b*Math.sin(R),g.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),m.push(I+_,1-M),v.push(c++)}h.push(v)}for(let f=0;f<i;f++)for(let v=0;v<e;v++){let M=h[f][v+1],y=h[f][v],T=h[f+1][v],b=h[f+1][v+1];(f!==0||a>0)&&p.push(M,y,b),(f!==i-1||l<Math.PI)&&p.push(y,T,b)}this.setIndex(p),this.setAttribute("position",new zt(g,3)),this.setAttribute("normal",new zt(x,3)),this.setAttribute("uv",new zt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Xr=class s extends Ae{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);let l=[],c=[],h=[],u=[],d=new P,p=new P,g=new P;for(let x=0;x<=i;x++){let m=a+x/i*o;for(let f=0;f<=n;f++){let v=f/n*r;p.x=(t+e*Math.cos(m))*Math.cos(v),p.y=(t+e*Math.cos(m))*Math.sin(v),p.z=e*Math.sin(m),c.push(p.x,p.y,p.z),d.x=t*Math.cos(v),d.y=t*Math.sin(v),g.subVectors(p,d).normalize(),h.push(g.x,g.y,g.z),u.push(f/n),u.push(x/i)}}for(let x=1;x<=i;x++)for(let m=1;m<=n;m++){let f=(n+1)*x+m-1,v=(n+1)*(x-1)+m-1,M=(n+1)*(x-1)+m,y=(n+1)*x+m;l.push(f,v,y),l.push(v,M,y)}this.setIndex(l),this.setAttribute("position",new zt(c,3)),this.setAttribute("normal",new zt(h,3)),this.setAttribute("uv",new zt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function cs(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(fu(n))n.isRenderTargetTexture?(Dt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(fu(n[0])){let r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function ni(s){let t={};for(let e=0;e<s.length;e++){let i=cs(s[e]);for(let n in i)t[n]=i[n]}return t}function fu(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function F0(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Ch(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}var uf={clone:cs,merge:ni},O0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,k0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ii=class extends dn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=O0,this.fragmentShader=k0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=cs(t.uniforms),this.uniformsGroups=F0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new Gt().setHex(n.value);break;case"v2":this.uniforms[i].value=new st().fromArray(n.value);break;case"v3":this.uniforms[i].value=new P().fromArray(n.value);break;case"v4":this.uniforms[i].value=new ue().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Vt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new qt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Lo=class extends ii{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var $r=class extends dn{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Gt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Gt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Cl,this.normalScale=new st(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Po=class extends dn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=$u,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Do=class extends dn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Cs(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function ja(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Pn=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];i:{t:{let a;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=n,n=e[++i],t<n)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let a=0;a!==n;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},No=class extends Pn{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Wc,endingEnd:Wc}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,a=t+1,o=n[r],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case qc:r=t,o=2*e-i;break;case Xc:r=n.length-2,o=e+n[r]-n[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case qc:a=t,l=2*i-e;break;case Xc:a=1,l=i+n[1]-n[0];break;default:a=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(i-e)/(n-e),x=g*g,m=x*g,f=-d*m+2*d*x-d*g,v=(1+d)*m+(-1.5-2*d)*x+(-.5+d)*g+1,M=(-1-p)*m+(1.5+p)*x+.5*g,y=p*m-p*x;for(let T=0;T!==o;++T)r[T]=f*a[h+T]+v*a[c+T]+M*a[l+T]+y*a[u+T];return r}},Uo=class extends Pn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(n-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Fo=class extends Pn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Oo=class extends Pn{interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let g=(i-e)/(n-e),x=1-g;for(let m=0;m!==o;++m)r[m]=a[c+m]*x+a[l+m]*g;return r}let d=o*2,p=t-1;for(let g=0;g!==o;++g){let x=a[c+g],m=a[l+g],f=p*d+g*2,v=u[f],M=u[f+1],y=t*d+g*2,T=h[y],b=h[y+1],_=z0(i,e,v,T,n);r[g]=ff(_,x,M,b,m)}return r}};function ff(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function B0(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function z0(s,t,e,i,n){let r=(s-t)/(n-t);for(let a=0;a<8;a++){let o=ff(r,t,e,i,n)-s;if(Math.abs(o)<1e-10)break;let l=B0(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Mi=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Cs(e,this.TimeBufferType),this.values=Cs(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Cs(t.times,Array),values:Cs(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),ja(t.settings)&&(i.settings={inTangents:Cs(t.settings.inTangents,Array),outTangents:Cs(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Fo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Uo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new No(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Oo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case _r:e=this.InterpolantFactoryMethodDiscrete;break;case po:e=this.InterpolantFactoryMethodLinear;break;case no:e=this.InterpolantFactoryMethodSmooth;break;case Gc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Dt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return _r;case this.InterpolantFactoryMethodLinear:return po;case this.InterpolantFactoryMethodSmooth:return no;case this.InterpolantFactoryMethodBezier:return Gc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;ja(this.settings)&&(pu(this.settings.inTangents,t),pu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;ja(this.settings)&&(mu(this.settings.inTangents,t),mu(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,a=n-1;for(;r!==n&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==n){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(kt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){kt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){kt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(n!==void 0&&Bp(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){kt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===no,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(n)l=!0;else{let u=o*i,d=u-i,p=u+i;for(let g=0;g!==i;++g){let x=e[u+g];if(x!==e[d+g]||x!==e[p+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*i,d=a*i;for(let p=0;p!==i;++p)e[d+p]=e[u+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,ja(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function pu(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function mu(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}Mi.prototype.ValueTypeName="";Mi.prototype.TimeBufferType=Float32Array;Mi.prototype.ValueBufferType=Float32Array;Mi.prototype.DefaultInterpolation=po;var Dn=class extends Mi{constructor(t,e,i){super(t,e,i)}};Dn.prototype.ValueTypeName="bool";Dn.prototype.ValueBufferType=Array;Dn.prototype.DefaultInterpolation=_r;Dn.prototype.InterpolantFactoryMethodLinear=void 0;Dn.prototype.InterpolantFactoryMethodSmooth=void 0;var ko=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}};ko.prototype.ValueTypeName="color";var Bo=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}};Bo.prototype.ValueTypeName="number";var zo=class extends Pn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(n-e),c=t*o;for(let h=c+o;c!==h;c+=4)Ye.slerpFlat(r,0,a,c-o,a,c,l);return r}},Yr=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new zo(this.times,this.values,this.getValueSize(),t)}};Yr.prototype.ValueTypeName="quaternion";Yr.prototype.InterpolantFactoryMethodSmooth=void 0;var Nn=class extends Mi{constructor(t,e,i){super(t,e,i)}};Nn.prototype.ValueTypeName="string";Nn.prototype.ValueBufferType=Array;Nn.prototype.DefaultInterpolation=_r;Nn.prototype.InterpolantFactoryMethodLinear=void 0;Nn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ho=class extends Mi{constructor(t,e,i,n){super(t,e,i,n)}};Ho.prototype.ValueTypeName="vector";var Vo=class{constructor(t,e,i){let n=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&n.onStart!==void 0&&n.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],g=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},pf=new Vo,Go=class{constructor(t){this.manager=t!==void 0?t:pf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Go.DEFAULT_MATERIAL_NAME="__DEFAULT";var Gs=class extends ei{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Gt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Zr=class extends Gs{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ei.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Gt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Hc=new qt,gu=new P,xu=new P,Jr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new st(512,512),this.mapType=fi,this.map=null,this.mapPass=null,this.matrix=new qt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new In,this._frameExtents=new st(1,1),this._viewportCount=1,this._viewports=[new ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;gu.setFromMatrixPosition(t.matrixWorld),e.position.copy(gu),xu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(xu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,n){Hc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Hc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=n?n.z/r.x:1,o=n?n.w/r.y:1,l=n?n.x/r.x:0,c=n?n.y/r.y:0;t.coordinateSystem===Us||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Hc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},to=new P,eo=new Ye,qi=new P,Qr=class extends ei{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qt,this.projectionMatrix=new qt,this.projectionMatrixInverse=new qt,this.coordinateSystem=wi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(to,eo,qi),qi.x===1&&qi.y===1&&qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(to,eo,qi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let n=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(to,eo,qi),qi.x===1&&qi.y===1&&qi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(to,eo,qi.set(1,1,1)).invert(),n}clone(){return new this.constructor().copy(this)}},Rn=new P,_u=new st,vu=new st,ti=class extends Qr{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=mo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(uc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return mo*2*Math.atan(Math.tan(uc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Rn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Rn.x,Rn.y).multiplyScalar(-t/Rn.z),Rn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Rn.x,Rn.y).multiplyScalar(-t/Rn.z)}getViewSize(t,e){return this.getViewBounds(t,_u,vu),e.subVectors(vu,_u)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(uc*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Qc=class extends Jr{constructor(){super(new ti(90,1,.5,500)),this.isPointLightShadow=!0}},Ws=class extends Gs{constructor(t,e,i=0,n=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new Qc}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Kr=class extends Qr{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Kc=class extends Jr{constructor(){super(new Kr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},jr=class extends Gs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ei.DEFAULT_UP),this.updateMatrix(),this.target=new ei,this.shadow=new Kc}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Is=-90,Ls=1,qs=class extends ei{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new ti(Is,Ls,t,e);n.layers=this.layers,this.add(n);let r=new ti(Is,Ls,t,e);r.layers=this.layers,this.add(r);let a=new ti(Is,Ls,t,e);a.layers=this.layers,this.add(a);let o=new ti(Is,Ls,t,e);o.layers=this.layers,this.add(o);let l=new ti(Is,Ls,t,e);l.layers=this.layers,this.add(l);let c=new ti(Is,Ls,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===wi)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Us)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=x,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Wo=class extends ti{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Ih="\\[\\]\\.:\\/",H0=new RegExp("["+Ih+"]","g"),Lh="[^"+Ih+"]",V0="[^"+Ih.replace("\\.","")+"]",G0=/((?:WC+[\/:])*)/.source.replace("WC",Lh),W0=/(WCOD+)?/.source.replace("WCOD",V0),q0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Lh),X0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Lh),$0=new RegExp("^"+G0+W0+q0+X0+"$"),Y0=["material","materials","bones","map"],io=["__proto__","constructor","prototype"],jc=class{constructor(t,e,i){let n=i||Ee.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ee=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(H0,"")}static parseTrackName(t){let e=$0.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);Y0.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Dt("PropertyBinding: No target node found for track: "+this.path+".");return}if(io.includes(i)||io.includes(e.objectIndex)||io.includes(n)||io.includes(r)){kt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[n];if(a===void 0){let c=e.nodeName;kt("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){kt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ee.Composite=jc;Ee.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ee.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ee.prototype.GetterByBindingType=[Ee.prototype._getValue_direct,Ee.prototype._getValue_array,Ee.prototype._getValue_arrayElement,Ee.prototype._getValue_toArray];Ee.prototype.SetterByBindingTypeAndVersioning=[[Ee.prototype._setValue_direct,Ee.prototype._setValue_direct_setNeedsUpdate,Ee.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_array,Ee.prototype._setValue_array_setNeedsUpdate,Ee.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_arrayElement,Ee.prototype._setValue_arrayElement_setNeedsUpdate,Ee.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_fromArray,Ee.prototype._setValue_fromArray_setNeedsUpdate,Ee.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Bv=new Float32Array(1);var yu=new qt,ta=class{constructor(t,e,i=0,n=1/0){this.ray=new Kn(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new ks,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):kt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return yu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(yu),this}intersectObject(t,e=!0,i=[]){return th(t,this,i,e),i.sort(Mu),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)th(t[n],this,i,e);return i.sort(Mu),i}};function Mu(s,t){return s.distance-t.distance}function th(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){let r=s.children;for(let a=0,o=r.length;a<o;a++)th(r[a],t,e,!0)}}var Oh=class Oh{constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};Oh.prototype.isMatrix2=!0;var eh=Oh;function Ph(s,t,e,i){let n=Z0(i);switch(e){case yh:return s*t;case Ys:return s*t/n.components*n.byteLength;case Jo:return s*t/n.components*n.byteLength;case On:return s*t*2/n.components*n.byteLength;case Qo:return s*t*2/n.components*n.byteLength;case Mh:return s*t*3/n.components*n.byteLength;case mi:return s*t*4/n.components*n.byteLength;case Ko:return s*t*4/n.components*n.byteLength;case sa:case ra:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case aa:case oa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case tl:case il:return Math.max(s,16)*Math.max(t,8)/4;case jo:case el:return Math.max(s,8)*Math.max(t,8)/2;case nl:case sl:case al:case ol:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case rl:case la:case ll:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case cl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case hl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case dl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case ul:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case fl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case pl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ml:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case gl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case xl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case _l:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case vl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case yl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Ml:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Sl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case bl:case wl:case El:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Tl:case Al:return Math.ceil(s/4)*Math.ceil(t/4)*8;case ca:case Rl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Z0(s){switch(s){case fi:case gh:return{byteLength:1,components:1};case $s:case xh:case Bi:return{byteLength:2,components:1};case Yo:case Zo:return{byteLength:2,components:4};case ki:case $o:case pi:return{byteLength:4,components:1};case _h:case vh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Dt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Ff(){let s=null,t=!1,e=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function K0(s){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,p=s.createBuffer();s.bindBuffer(c,p),s.bufferData(c,h,u),l.onUploadCallback();let g;if(h instanceof Float32Array)g=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)g=s.HALF_FLOAT;else if(h instanceof Uint16Array)g=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=s.SHORT;else if(h instanceof Uint32Array)g=s.UNSIGNED_INT;else if(h instanceof Int32Array)g=s.INT;else if(h instanceof Int8Array)g=s.BYTE;else if(h instanceof Uint8Array)g=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let u=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,u);else{d.sort(n);let p=0;for(let g=1;g<d.length;g++){let x=d[p],m=d[g];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++p,d[p]=m)}d.length=p+1;for(let g=0,x=d.length;g<x;g++){let m=d[g];s.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function n(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(s.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var j0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,tm=`#ifdef USE_ALPHAHASH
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
#endif`,em=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,im=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,nm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,sm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,rm=`#ifdef USE_AOMAP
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
#endif`,am=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,om=`#ifdef USE_BATCHING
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
#endif`,lm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,dm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,um=`#ifdef USE_IRIDESCENCE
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
#endif`,fm=`#ifdef USE_BUMPMAP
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
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,_m=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ym=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Mm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Sm=`#define PI 3.141592653589793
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
} // validated`,bm=`vec3 transformedNormal = objectNormal;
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
#endif`,wm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Em=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Tm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Am=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Rm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Cm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Im=`#ifdef USE_ENVMAP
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
#endif`,Lm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Pm=`#ifdef USE_ENVMAP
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
#endif`,Dm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nm=`#ifdef USE_ENVMAP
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
#endif`,Um=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Fm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Om=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,km=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Bm=`#ifdef USE_GRADIENTMAP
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
}`,zm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Hm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Vm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gm=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Wm=`#ifdef USE_ANISOTROPY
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
#endif`,qm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,$m=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ym=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zm=`PhysicalMaterial material;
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
#endif`,Jm=`uniform sampler2D dfgLUT;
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
}`,Qm=`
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
#endif`,Km=`#if defined( RE_IndirectDiffuse )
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
#endif`,jm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,tg=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,eg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ig=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ng=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,rg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ag=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,og=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,lg=`#if defined( USE_POINTS_UV )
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
#endif`,cg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,dg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ug=`#if defined( USE_MORPHCOLORS )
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
#endif`,fg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pg=`#ifdef USE_MORPHTARGETS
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
#endif`,mg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,xg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,_g=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Mg=`#ifdef USE_NORMALMAP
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
#endif`,Sg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,bg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Eg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Tg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ag=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Rg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Cg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ig=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Lg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Pg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ng=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ug=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Og=`float getShadowMask() {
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
}`,kg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bg=`#ifdef USE_SKINNING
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
#endif`,zg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Hg=`#ifdef USE_SKINNING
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
#endif`,Vg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Wg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,qg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Xg=`#ifdef USE_TRANSMISSION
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
#endif`,$g=`#ifdef USE_TRANSMISSION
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
#endif`,Yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Qg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Kg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jg=`uniform sampler2D t2D;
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
}`,tx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ex=`uniform float backgroundBlurriness;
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
}`,ix=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,nx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sx=`#include <common>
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
}`,rx=`#if DEPTH_PACKING == 3200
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
}`,ax=`#define DISTANCE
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
}`,ox=`#define DISTANCE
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
}`,lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,cx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hx=`uniform float scale;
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
}`,dx=`uniform vec3 diffuse;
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
}`,ux=`#include <common>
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
}`,fx=`uniform vec3 diffuse;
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
}`,px=`#define LAMBERT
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
}`,mx=`#define LAMBERT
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
}`,gx=`#define MATCAP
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
}`,xx=`#define MATCAP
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
}`,_x=`#define NORMAL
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
}`,vx=`#define NORMAL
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
}`,yx=`#define PHONG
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
}`,Mx=`#define PHONG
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
}`,Sx=`#define STANDARD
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
}`,bx=`#define STANDARD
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
}`,wx=`#define TOON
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
}`,Ex=`#define TOON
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
}`,Tx=`uniform float size;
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
}`,Ax=`uniform vec3 diffuse;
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
}`,Rx=`#include <common>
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
}`,Cx=`uniform vec3 color;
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
}`,Ix=`uniform float rotation;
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
}`,Lx=`uniform vec3 diffuse;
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
}`,Jt={alphahash_fragment:j0,alphahash_pars_fragment:tm,alphamap_fragment:em,alphamap_pars_fragment:im,alphatest_fragment:nm,alphatest_pars_fragment:sm,aomap_fragment:rm,aomap_pars_fragment:am,batching_pars_vertex:om,batching_vertex:lm,begin_vertex:cm,beginnormal_vertex:hm,bsdfs:dm,iridescence_fragment:um,bumpmap_pars_fragment:fm,clipping_planes_fragment:pm,clipping_planes_pars_fragment:mm,clipping_planes_pars_vertex:gm,clipping_planes_vertex:xm,color_fragment:_m,color_pars_fragment:vm,color_pars_vertex:ym,color_vertex:Mm,common:Sm,defaultnormal_vertex:bm,displacementmap_pars_vertex:wm,displacementmap_vertex:Em,emissivemap_fragment:Tm,emissivemap_pars_fragment:Am,colorspace_fragment:Rm,colorspace_pars_fragment:Cm,envmap_fragment:Im,envmap_common_pars_fragment:Lm,envmap_pars_fragment:Pm,envmap_pars_vertex:Dm,envmap_physical_pars_fragment:Wm,envmap_vertex:Nm,fog_vertex:Um,fog_pars_vertex:Fm,fog_fragment:Om,fog_pars_fragment:km,gradientmap_pars_fragment:Bm,lightmap_pars_fragment:zm,lights_lambert_fragment:Hm,lights_lambert_pars_fragment:Vm,lights_pars_begin:Gm,lights_toon_fragment:qm,lights_toon_pars_fragment:Xm,lights_phong_fragment:$m,lights_phong_pars_fragment:Ym,lights_physical_fragment:Zm,lights_physical_pars_fragment:Jm,lights_fragment_begin:Qm,lights_fragment_maps:Km,lights_fragment_end:jm,lightprobes_pars_fragment:tg,logdepthbuf_fragment:eg,logdepthbuf_pars_fragment:ig,logdepthbuf_pars_vertex:ng,logdepthbuf_vertex:sg,map_fragment:rg,map_pars_fragment:ag,map_particle_fragment:og,map_particle_pars_fragment:lg,metalnessmap_fragment:cg,metalnessmap_pars_fragment:hg,morphinstance_vertex:dg,morphcolor_vertex:ug,morphnormal_vertex:fg,morphtarget_pars_vertex:pg,morphtarget_vertex:mg,normal_fragment_begin:gg,normal_fragment_maps:xg,normal_pars_fragment:_g,normal_pars_vertex:vg,normal_vertex:yg,normalmap_pars_fragment:Mg,clearcoat_normal_fragment_begin:Sg,clearcoat_normal_fragment_maps:bg,clearcoat_pars_fragment:wg,iridescence_pars_fragment:Eg,opaque_fragment:Tg,packing:Ag,premultiplied_alpha_fragment:Rg,project_vertex:Cg,dithering_fragment:Ig,dithering_pars_fragment:Lg,roughnessmap_fragment:Pg,roughnessmap_pars_fragment:Dg,shadowmap_pars_fragment:Ng,shadowmap_pars_vertex:Ug,shadowmap_vertex:Fg,shadowmask_pars_fragment:Og,skinbase_vertex:kg,skinning_pars_vertex:Bg,skinning_vertex:zg,skinnormal_vertex:Hg,specularmap_fragment:Vg,specularmap_pars_fragment:Gg,tonemapping_fragment:Wg,tonemapping_pars_fragment:qg,transmission_fragment:Xg,transmission_pars_fragment:$g,uv_pars_fragment:Yg,uv_pars_vertex:Zg,uv_vertex:Jg,worldpos_vertex:Qg,background_vert:Kg,background_frag:jg,backgroundCube_vert:tx,backgroundCube_frag:ex,cube_vert:ix,cube_frag:nx,depth_vert:sx,depth_frag:rx,distance_vert:ax,distance_frag:ox,equirect_vert:lx,equirect_frag:cx,linedashed_vert:hx,linedashed_frag:dx,meshbasic_vert:ux,meshbasic_frag:fx,meshlambert_vert:px,meshlambert_frag:mx,meshmatcap_vert:gx,meshmatcap_frag:xx,meshnormal_vert:_x,meshnormal_frag:vx,meshphong_vert:yx,meshphong_frag:Mx,meshphysical_vert:Sx,meshphysical_frag:bx,meshtoon_vert:wx,meshtoon_frag:Ex,points_vert:Tx,points_frag:Ax,shadow_vert:Rx,shadow_frag:Cx,sprite_vert:Ix,sprite_frag:Lx},ua=class extends _i{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Lr(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new pn(5,5,5),r=new ii({name:"CubemapFromEquirect",uniforms:cs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ze,blending:ss});r.uniforms.tEquirect.value=e;let a=new ne(n,r),o=e.minFilter;return e.minFilter===as&&(e.minFilter=ke),new qs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}},Dl=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new qs(1,10,null),this._boxMesh=new ne(new pn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===gn||t.mapping===Fn?(this._cubemapMaterial===null&&(this._cubemapMaterial=gf(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=mf(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=mf(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Nl(s,t,e){return new ua(s,{minFilter:as,generateMipmaps:t,type:Bi,colorSpace:vr,depthBuffer:e})}function Js(s,t,e){return new ii({name:s,uniforms:t,vertexShader:Jt.cube_vert,fragmentShader:e,side:Ze,blending:ss,depthTest:!1,depthWrite:!1})}function mf(s){return Js(s+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function gf(s){return Js(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Px=256,xf=256,Dx=512,zh=class{constructor(t){this._cubeMapGenerator=new Dl(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let n=e*9-1,r=(n<0?Math.max(n+1,0):Math.pow(2,n))/64,a=Math.min(Math.max(Il(6/r),16),Px),o=Math.min(2*a,xf),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Nl(a,!1,!1),i.texture.minFilter=ke);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Nx());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,n=t.mapping===gn||t.mapping===Fn?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Il(n),xf),Dx);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Nl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Nx(){return Js("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Mt={common:{diffuse:{value:new Gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Vt}},envmap:{envMap:{value:null},envMapRotation:{value:new Vt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Vt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Vt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Vt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Vt},normalScale:{value:new st(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Vt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Vt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Vt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Vt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Gt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0},uvTransform:{value:new Vt}},sprite:{diffuse:{value:new Gt(16777215)},opacity:{value:1},center:{value:new st(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Vt},alphaMap:{value:null},alphaMapTransform:{value:new Vt},alphaTest:{value:0}}},nn={basic:{uniforms:ni([Mt.common,Mt.specularmap,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:ni([Mt.common,Mt.specularmap,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.fog,Mt.lights,{emissive:{value:new Gt(0)},envMapIntensity:{value:1}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:ni([Mt.common,Mt.specularmap,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.fog,Mt.lights,{emissive:{value:new Gt(0)},specular:{value:new Gt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:ni([Mt.common,Mt.envmap,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.roughnessmap,Mt.metalnessmap,Mt.fog,Mt.lights,{emissive:{value:new Gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:ni([Mt.common,Mt.aomap,Mt.lightmap,Mt.emissivemap,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.gradientmap,Mt.fog,Mt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:ni([Mt.common,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,Mt.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:ni([Mt.points,Mt.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:ni([Mt.common,Mt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:ni([Mt.common,Mt.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:ni([Mt.common,Mt.bumpmap,Mt.normalmap,Mt.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:ni([Mt.sprite,Mt.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Vt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Vt}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distance:{uniforms:ni([Mt.common,Mt.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distance_vert,fragmentShader:Jt.distance_frag},shadow:{uniforms:ni([Mt.lights,Mt.fog,{color:{value:new Gt(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};nn.physical={uniforms:ni([nn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Vt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Vt},clearcoatNormalScale:{value:new st(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Vt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Vt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Vt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Vt},sheen:{value:0},sheenColor:{value:new Gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Vt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Vt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Vt},transmissionSamplerSize:{value:new st},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Vt},attenuationDistance:{value:0},attenuationColor:{value:new Gt(0)},specularColor:{value:new Gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Vt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Vt},anisotropyVector:{value:new st},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Vt}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};var Ll={r:0,b:0,g:0},Ux=new qt,Of=new Vt;Of.set(-1,0,0,0,1,0,0,0,1);function Fx(s,t,e,i,n,r){let a=new Gt(0),o=n===!0?0:1,l,c,h=null,u=0,d=null,p=new WeakMap,g=null;function x(T){let b=T.isScene===!0?T.background:null;if(b&&b.isTexture){let _=b.mapping;(_===gn||_===Fn||_===ia||_===na)&&T.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(T):b=t.get(b)}return b}function m(T){let b=T.background,_=p.get(T);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},p.set(T,_));let E=T.backgroundBlurriness;if(_.texture!==b||_.version!==b.pmremVersion||_.blurriness!==E){let I=b.image;if(!(I&&(b.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;g===null&&(g=new zh(s)),_.renderTarget=g.fromTexture(b,E,_.renderTarget),_.texture!==b&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),b.addEventListener("dispose",_.onTextureDispose),_.texture=b),_.version=b.pmremVersion,_.blurriness=E}return _.renderTarget.texture}function f(T){let b=!1,_=x(T);_===null?M(a,o):_&&_.isColor&&(M(_,1),b=!0);let E=s.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function v(T,b){let _=x(b);_&&_.isCubeTexture?(c===void 0&&(c=new ne(new pn(1,1,1),new ii({name:"BackgroundCubeMaterial",uniforms:cs(nn.backgroundCube.uniforms),vertexShader:nn.backgroundCube.vertexShader,fragmentShader:nn.backgroundCube.fragmentShader,side:Ze,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,I,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Ux.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Of),c.material.toneMapped=ce.getTransfer(_.colorSpace)!==ve,(h!==_||u!==_.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new ne(new ui(2,2),new ii({name:"BackgroundMaterial",uniforms:cs(nn.background.uniforms),vertexShader:nn.background.vertexShader,fragmentShader:nn.background.fragmentShader,side:Ki,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=ce.getTransfer(_.colorSpace)!==ve,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null))}function M(T,b){T.getRGB(Ll,Ch(s)),e.buffers.color.setClear(Ll.r,Ll.g,Ll.b,b,r)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,g!==null&&(g.dispose(),g=null)}return{getClearColor:function(){return a},setClearColor:function(T,b=1){a.set(T),o=b,M(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,M(a,o)},render:f,addToRenderList:v,dispose:y}}function Ox(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null),r=n,a=!1;function o(D,O,F,k,G){let $=!1,V=u(D,k,F,O);r!==V&&(r=V,c(r.object)),$=p(D,k,F,G),$&&g(D,k,F,G),G!==null&&t.update(G,s.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,y(D,O,F,k),G!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return s.createVertexArray()}function c(D){return s.bindVertexArray(D)}function h(D){return s.deleteVertexArray(D)}function u(D,O,F,k){let G=k.wireframe===!0,$=i[O.id];$===void 0&&($={},i[O.id]=$);let V=D.isInstancedMesh===!0?D.id:0,j=$[V];j===void 0&&(j={},$[V]=j);let q=j[F.id];q===void 0&&(q={},j[F.id]=q);let tt=q[G];return tt===void 0&&(tt=d(l()),q[G]=tt),tt}function d(D){let O=[],F=[],k=[];for(let G=0;G<e;G++)O[G]=0,F[G]=0,k[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:F,attributeDivisors:k,object:D,attributes:{},index:null}}function p(D,O,F,k){let G=r.attributes,$=O.attributes,V=0,j=F.getAttributes();for(let q in j)if(j[q].location>=0){let dt=G[q],bt=$[q];if(bt===void 0&&(q==="instanceMatrix"&&D.instanceMatrix&&(bt=D.instanceMatrix),q==="instanceColor"&&D.instanceColor&&(bt=D.instanceColor)),dt===void 0||dt.attribute!==bt||bt&&dt.data!==bt.data)return!0;V++}return r.attributesNum!==V||r.index!==k}function g(D,O,F,k){let G={},$=O.attributes,V=0,j=F.getAttributes();for(let q in j)if(j[q].location>=0){let dt=$[q];dt===void 0&&(q==="instanceMatrix"&&D.instanceMatrix&&(dt=D.instanceMatrix),q==="instanceColor"&&D.instanceColor&&(dt=D.instanceColor));let bt={};bt.attribute=dt,dt&&dt.data&&(bt.data=dt.data),G[q]=bt,V++}r.attributes=G,r.attributesNum=V,r.index=k}function x(){let D=r.newAttributes;for(let O=0,F=D.length;O<F;O++)D[O]=0}function m(D){f(D,0)}function f(D,O){let F=r.newAttributes,k=r.enabledAttributes,G=r.attributeDivisors;F[D]=1,k[D]===0&&(s.enableVertexAttribArray(D),k[D]=1),G[D]!==O&&(s.vertexAttribDivisor(D,O),G[D]=O)}function v(){let D=r.newAttributes,O=r.enabledAttributes;for(let F=0,k=O.length;F<k;F++)O[F]!==D[F]&&(s.disableVertexAttribArray(F),O[F]=0)}function M(D,O,F,k,G,$,V){V===!0?s.vertexAttribIPointer(D,O,F,G,$):s.vertexAttribPointer(D,O,F,k,G,$)}function y(D,O,F,k){x();let G=k.attributes,$=F.getAttributes(),V=O.defaultAttributeValues;for(let j in $){let q=$[j];if(q.location>=0){let tt=G[j];if(tt===void 0&&(j==="instanceMatrix"&&D.instanceMatrix&&(tt=D.instanceMatrix),j==="instanceColor"&&D.instanceColor&&(tt=D.instanceColor)),tt!==void 0){let dt=tt.normalized,bt=tt.itemSize,Xt=t.get(tt);if(Xt===void 0)continue;let Y=Xt.buffer,xt=Xt.type,Et=Xt.bytesPerElement,Nt=xt===s.INT||xt===s.UNSIGNED_INT||tt.gpuType===$o;if(tt.isInterleavedBufferAttribute){let _t=tt.data,Ut=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,be=tt.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let Ft=0;Ft<q.locationSize;Ft++)f(q.location+Ft,_t.meshPerAttribute);D.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Ft=0;Ft<q.locationSize;Ft++)m(q.location+Ft);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let Ft=0;Ft<q.locationSize;Ft++)M(q.location+Ft,bt/q.locationSize,xt,dt,Ut*Et,(be+bt/q.locationSize*Ft)*Et,Nt)}else{if(tt.isInstancedBufferAttribute){for(let _t=0;_t<q.locationSize;_t++)f(q.location+_t,tt.meshPerAttribute);D.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let _t=0;_t<q.locationSize;_t++)m(q.location+_t);s.bindBuffer(s.ARRAY_BUFFER,Y);for(let _t=0;_t<q.locationSize;_t++)M(q.location+_t,bt/q.locationSize,xt,dt,bt*Et,bt/q.locationSize*_t*Et,Nt)}}else if(V!==void 0){let dt=V[j];if(dt!==void 0)switch(dt.length){case 2:s.vertexAttrib2fv(q.location,dt);break;case 3:s.vertexAttrib3fv(q.location,dt);break;case 4:s.vertexAttrib4fv(q.location,dt);break;default:s.vertexAttrib1fv(q.location,dt)}}}}v()}function T(){I();for(let D in i){let O=i[D];for(let F in O){let k=O[F];for(let G in k){let $=k[G];for(let V in $)h($[V].object),delete $[V];delete k[G]}}delete i[D]}}function b(D){if(i[D.id]===void 0)return;let O=i[D.id];for(let F in O){let k=O[F];for(let G in k){let $=k[G];for(let V in $)h($[V].object),delete $[V];delete k[G]}}delete i[D.id]}function _(D){for(let O in i){let F=i[O];for(let k in F){let G=F[k];if(G[D.id]===void 0)continue;let $=G[D.id];for(let V in $)h($[V].object),delete $[V];delete G[D.id]}}}function E(D){for(let O in i){let F=i[O],k=D.isInstancedMesh===!0?D.id:0,G=F[k];if(G!==void 0){for(let $ in G){let V=G[$];for(let j in V)h(V[j].object),delete V[j];delete G[$]}delete F[k],Object.keys(F).length===0&&delete i[O]}}}function I(){R(),a=!0,r!==n&&(r=n,c(r.object))}function R(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:I,resetDefaultState:R,dispose:T,releaseStatesOfGeometry:b,releaseStatesOfObject:E,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function kx(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let p=0;p<h;p++)d+=c[p];e.update(d,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Bx(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(_){return!(_!==mi&&i.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let E=_===Bi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==fi&&_!==pi&&!E&&i.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Dt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Dt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Dt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),f=s.getParameter(s.MAX_VERTEX_ATTRIBS),v=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),T=s.getParameter(s.MAX_SAMPLES),b=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:v,maxVaryings:M,maxFragmentUniforms:y,maxSamples:T,samples:b}}function zx(s){let t=this,e=null,i=0,n=!1,r=!1,a=new Ui,o=new Vt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||i!==0||n;return n=d,i=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,p){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,f=s.get(u);if(!n||g===null||g.length===0||r&&!m)r?h(null):c();else{let v=r?0:i,M=v*4,y=f.clippingState||null;l.value=y,y=h(g,d,M,p);for(let T=0;T!==M;++T)y[T]=e[T];f.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,p,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let f=p+x*4,v=d.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<f)&&(m=new Float32Array(f));for(let M=0,y=p;M!==x;++M,y+=4)a.copy(u[M]).applyMatrix4(v,o),a.normal.toArray(m,y),m[y+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var _f=256,Hx=3,Vx=20,kf=256,Bf=16,Gx=3,Wx=new P,qx=new Gt,Ul=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Dl(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:a=256,position:o=Wx}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,p=l.autoClearDepth,g=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(qx));let m=new qs(i,n,h);return m.position.copy(o),m.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=p,l.autoClearStencil=g,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(_f,Il(t))}_fromTexture(t,e){t.mapping===gn||t.mapping===Fn?this._setSize(t.image.length===0?_f:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=Nl(t,!1,!1),i=Math.log2(t)-Hx;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Nl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Xx(),this._integrationMaterial=$x());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Bf);for(let a=0;a<=i;a++){let o=s.lodToRoughness(a,i);if(a>i-Gx)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(kf*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Yx());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),n.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}};function Xx(){return Js("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${kf}u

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
	`)}function $x(){return Js("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Bf}},`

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
	`)}function Yx(){return Js("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Vx}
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
	`)}function Zx(s){let t=new WeakMap,e=new WeakMap,i=null;function n(d,p=!1){return d==null?null:p?a(d):r(d)}function r(d){if(d&&d.isTexture){let p=d.mapping;if(p===ia||p===na)if(t.has(d)){let g=t.get(d).texture;return o(g,d.mapping)}else{let g=d.image;if(g&&g.height>0){let x=new ua(g.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let p=d.mapping,g=p===ia||p===na,x=p===gn||p===Fn;if(g||x){let m=e.get(d),f=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==f)return i===null&&(i=new Ul(s)),m=g?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{let v=d.image;return g&&v&&v.height>0||x&&v&&l(v)?(i===null&&(i=new Ul(s)),m=g?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function o(d,p){return p===ia?d.mapping=gn:p===na&&(d.mapping=Fn),d}function l(d){let p=0,g=6;for(let x=0;x<g;x++)d[x]!==void 0&&p++;return p===g}function c(d){let p=d.target;p.removeEventListener("dispose",c);let g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function h(d){let p=d.target;p.removeEventListener("dispose",h);let g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function Jx(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&$i("WebGLRenderer: "+i+" extension not supported."),n}}}function Qx(s,t,e,i){let n={},r=new WeakMap,a=new FinalizationRegistry(g=>delete n[g]);function o(g){l(g.target)}function l(g){g.index!==null&&t.remove(g.index);for(let m in g.attributes)t.remove(g.attributes[m]);g.removeEventListener("dispose",o),delete n[g.id],a.unregister(g);let x=r.get(g);x&&(t.remove(x),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function c(g,x){return n[x.id]!==void 0||(x.addEventListener("dispose",o),n[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(g){let x=g.attributes;for(let m in x)t.update(x[m],s.ARRAY_BUFFER)}function u(g){let x=g.index,m=g.attributes.position,f=0;if(m===void 0)return;let v=x!==null?x.count:m.count-1,M=m.count>=65535?Ar:Tr,y=new M(Math.ceil(v/3)*6,1),T=y.array;if(x!==null){let _=x.array;f=x.version;for(let E=0,I=0;E<v;E+=3){let R=_[E+0],D=_[E+1],O=_[E+2];T[I++]=R,T[I++]=D,T[I++]=D,T[I++]=O,T[I++]=O,T[I++]=R}}else{f=m.version;for(let _=0,E=0;_<v;_+=3){let I=_+0,R=_+1,D=_+2;T[E++]=I,T[E++]=R,T[E++]=R,T[E++]=D,T[E++]=D,T[E++]=I}}y.version=f;let b=r.get(g);b&&t.remove(b),r.set(g,y)}function d(g){let x=r.get(g);if(x){let m=g.index;m!==null&&x.version<m.version&&u(g)}else u(g);return r.get(g)}function p(){for(let g in n){let x=n[g].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:p}}function Kx(s,t,e){let i;function n(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(i,d,r,u*a),e.update(d,i,1)}function c(u,d,p){p!==0&&(s.drawElementsInstanced(i,d,r,u*a,p),e.update(d,i,p))}function h(u,d,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,p);let x=0;for(let m=0;m<p;m++)x+=d[m];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function jx(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:kt("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function t1(s,t,e){let i=new WeakMap,n=new ue;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let I=function(){_.dispose(),i.delete(o),o.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],M=0;p===!0&&(M=1),g===!0&&(M=2),x===!0&&(M=3);let y=o.attributes.position.count*M,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let b=new Float32Array(y*T*4*u),_=new Sr(b,y,T,u);_.type=pi,_.needsUpdate=!0;let E=M*4;for(let R=0;R<u;R++){let D=m[R],O=f[R],F=v[R],k=y*T*4*R;for(let G=0;G<D.count;G++){let $=G*E;p===!0&&(n.fromBufferAttribute(D,G),b[k+$+0]=n.x,b[k+$+1]=n.y,b[k+$+2]=n.z,b[k+$+3]=0),g===!0&&(n.fromBufferAttribute(O,G),b[k+$+4]=n.x,b[k+$+5]=n.y,b[k+$+6]=n.z,b[k+$+7]=0),x===!0&&(n.fromBufferAttribute(F,G),b[k+$+8]=n.x,b[k+$+9]=n.y,b[k+$+10]=n.z,b[k+$+11]=F.itemSize===4?n.w:1)}}d={count:u,texture:_,size:new st(y,T)},i.set(o,d),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(s,"morphTargetBaseInfluence",g),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function e1(s,t,e,i,n){let r=new WeakMap;function a(c){let h=n.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var i1={[lh]:"LINEAR_TONE_MAPPING",[ch]:"REINHARD_TONE_MAPPING",[hh]:"CINEON_TONE_MAPPING",[dh]:"ACES_FILMIC_TONE_MAPPING",[fh]:"AGX_TONE_MAPPING",[ea]:"NEUTRAL_TONE_MAPPING",[uh]:"CUSTOM_TONE_MAPPING"};function n1(s,t,e,i,n,r){let a=new _i(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ae;h.setAttribute("position",new zt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new zt([0,2,0,0,2,0],2));let u=new Lo({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new ne(h,u),p=new Kr(-1,1,1,-1,0,1),g=null,x=null,m=!1,f,v=null,M=[],y=!1,T=performance.now();this.setSize=function(b,_){a.setSize(b,_),o!==null&&o.setSize(b,_),l!==null&&l.setSize(b,_);for(let E=0;E<M.length;E++){let I=M[E];I.setSize&&I.setSize(b,_)}},this.setEffects=function(b){M=b,y=M.length>0&&M[0].isRenderPass===!0;let _=a.width,E=a.height;M.length>0&&o===null&&(o=new _i(_,E,{type:Bi,depthBuffer:!1,stencilBuffer:!1}),l=new _i(_,E,{type:Bi,depthBuffer:!1,stencilBuffer:!1}));let I=n===!0&&M.some(R=>R.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&c===null&&(c=new fn(_,E),r===!0&&(c.format=tn,c.type=os)),a.dispose(),a.depthTexture=I?c:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let R=0;R<M.length;R++){let D=M[R];D.setSize&&D.setSize(_,E),I&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(c)}},this.begin=function(b,_){if(m||b.toneMapping===ji&&M.length===0)return!1;if(v=_,_!==null){let E=_.width,I=_.height;(a.width!==E||a.height!==I)&&this.setSize(E,I)}return y===!1&&b.setRenderTarget(a),f=b.toneMapping,b.toneMapping=ji,!0},this.hasRenderPass=function(){return y},this.end=function(b){b.toneMapping=f,m=!0;let _=performance.now(),E=(_-T)/1e3;T=_;let I=a,R=o;for(let D=0;D<M.length;D++){let O=M[D];O.enabled!==!1&&(O.render(b,R,I,E),O.needsSwap!==!1&&(I=R,R=R===o?l:o))}if(g!==b.outputColorSpace||x!==b.toneMapping){g=b.outputColorSpace,x=b.toneMapping,u.defines={},ce.getTransfer(g)===ve&&(u.defines.SRGB_TRANSFER="");let D=i1[x];D&&(u.defines[D]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=I.texture,b.setRenderTarget(v),b.render(d,p),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var zf=new ci,Hf=new fn(1,1),Vf=new Pr(1),Gf=new Sr,Wf=new _o,qf=new Lr,vf=[],yf=[],Mf=new Float32Array(16),Sf=new Float32Array(9),bf=new Float32Array(4);function Qs(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=vf[n];if(r===void 0&&(r=new Float32Array(n),vf[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function ze(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function He(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function Ol(s,t){let e=yf[t];e===void 0&&(e=new Int32Array(t),yf[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function s1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function r1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2fv(this.addr,t),He(e,t)}}function a1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ze(e,t))return;s.uniform3fv(this.addr,t),He(e,t)}}function o1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4fv(this.addr,t),He(e,t)}}function l1(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(ze(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),He(e,t)}else{if(ze(e,i))return;bf.set(i),s.uniformMatrix2fv(this.addr,!1,bf),He(e,i)}}function c1(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(ze(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),He(e,t)}else{if(ze(e,i))return;Sf.set(i),s.uniformMatrix3fv(this.addr,!1,Sf),He(e,i)}}function h1(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(ze(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),He(e,t)}else{if(ze(e,i))return;Mf.set(i),s.uniformMatrix4fv(this.addr,!1,Mf),He(e,i)}}function d1(s,t){let e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function u1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2iv(this.addr,t),He(e,t)}}function f1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;s.uniform3iv(this.addr,t),He(e,t)}}function p1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4iv(this.addr,t),He(e,t)}}function m1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function g1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;s.uniform2uiv(this.addr,t),He(e,t)}}function x1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;s.uniform3uiv(this.addr,t),He(e,t)}}function _1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;s.uniform4uiv(this.addr,t),He(e,t)}}function kl(s){return s.version===0&&(s.compareFunction=wh,s.needsUpdate=!0),s}function v1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=kl(Hf):r=zf,e.setTexture2D(t||r,n)}function y1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||Wf,n)}function M1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=kl(Vf):r=qf,e.setTextureCube(t||r,n)}function S1(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Gf,n)}function b1(s){switch(s){case 5126:return s1;case 35664:return r1;case 35665:return a1;case 35666:return o1;case 35674:return l1;case 35675:return c1;case 35676:return h1;case 5124:case 35670:return d1;case 35667:case 35671:return u1;case 35668:case 35672:return f1;case 35669:case 35673:return p1;case 5125:return m1;case 36294:return g1;case 36295:return x1;case 36296:return _1;case 35678:case 36198:case 36298:case 36306:case 35682:return v1;case 35679:case 36299:case 36307:return y1;case 35680:case 36300:case 36308:case 36293:return M1;case 36289:case 36303:case 36311:case 36292:return S1}}function w1(s,t){s.uniform1fv(this.addr,t)}function E1(s,t){let e=Qs(t,this.size,2);s.uniform2fv(this.addr,e)}function T1(s,t){let e=Qs(t,this.size,3);s.uniform3fv(this.addr,e)}function A1(s,t){let e=Qs(t,this.size,4);s.uniform4fv(this.addr,e)}function R1(s,t){let e=Qs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function C1(s,t){let e=Qs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function I1(s,t){let e=Qs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function L1(s,t){s.uniform1iv(this.addr,t)}function P1(s,t){s.uniform2iv(this.addr,t)}function D1(s,t){s.uniform3iv(this.addr,t)}function N1(s,t){s.uniform4iv(this.addr,t)}function U1(s,t){s.uniform1uiv(this.addr,t)}function F1(s,t){s.uniform2uiv(this.addr,t)}function O1(s,t){s.uniform3uiv(this.addr,t)}function k1(s,t){s.uniform4uiv(this.addr,t)}function B1(s,t,e){let i=this.cache,n=t.length,r=Ol(e,n);ze(i,r)||(s.uniform1iv(this.addr,r),He(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=kl(Hf):a=zf;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,r[o])}function z1(s,t,e){let i=this.cache,n=t.length,r=Ol(e,n);ze(i,r)||(s.uniform1iv(this.addr,r),He(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||Wf,r[a])}function H1(s,t,e){let i=this.cache,n=t.length,r=Ol(e,n);ze(i,r)||(s.uniform1iv(this.addr,r),He(i,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=kl(Vf):a=qf;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||a,r[o])}function V1(s,t,e){let i=this.cache,n=t.length,r=Ol(e,n);ze(i,r)||(s.uniform1iv(this.addr,r),He(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||Gf,r[a])}function G1(s){switch(s){case 5126:return w1;case 35664:return E1;case 35665:return T1;case 35666:return A1;case 35674:return R1;case 35675:return C1;case 35676:return I1;case 5124:case 35670:return L1;case 35667:case 35671:return P1;case 35668:case 35672:return D1;case 35669:case 35673:return N1;case 5125:return U1;case 36294:return F1;case 36295:return O1;case 36296:return k1;case 35678:case 36198:case 36298:case 36306:case 35682:return B1;case 35679:case 36299:case 36307:return z1;case 35680:case 36300:case 36308:case 36293:return H1;case 36289:case 36303:case 36311:case 36292:return V1}}var Hh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=b1(e.type)}},Vh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=G1(e.type)}},Gh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,a=n.length;r!==a;++r){let o=n[r];o.setValue(t,e[o.id],i)}}},kh=/(\w+)(\])?(\[|\.)?/g;function wf(s,t){s.seq.push(t),s.map[t.id]=t}function W1(s,t,e){let i=s.name,n=i.length;for(kh.lastIndex=0;;){let r=kh.exec(i),a=kh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){wf(e,c===void 0?new Hh(o,s,t):new Vh(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Gh(o),wf(e,u)),e=u}}}var Zs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);W1(o,l,this)}let n=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let a=t[n];a.id in e&&i.push(a)}return i}};function Ef(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var q1=37297,X1=0;function $1(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Tf=new Vt;function Y1(s){ce._getMatrix(Tf,ce.workingColorSpace,s);let t=`mat3( ${Tf.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(s)){case yr:return[t,"LinearTransferOETF"];case ve:return[t,"sRGBTransferOETF"];default:return Dt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Af(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+$1(s.getShaderSource(t),o)}else return r}function Z1(s,t){let e=Y1(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var J1={[lh]:"Linear",[ch]:"Reinhard",[hh]:"Cineon",[dh]:"ACESFilmic",[fh]:"AgX",[ea]:"Neutral",[uh]:"Custom"};function Q1(s,t){let e=J1[t];return e===void 0?(Dt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Pl=new P;function K1(){ce.getLuminanceCoefficients(Pl);let s=Pl.x.toFixed(4),t=Pl.y.toFixed(4),e=Pl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function j1(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(da).join(`
`)}function t_(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function e_(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function da(s){return s!==""}function Rf(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Cf(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var i_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wh(s){return s.replace(i_,n_)}function n_(s,t){let e=Jt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Wh(e)}var s_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function If(s){return s.replace(s_,r_)}function r_(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Lf(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}var a_={[ns]:"SHADOWMAP_TYPE_PCF",[Xs]:"SHADOWMAP_TYPE_VSM"};function o_(s){return a_[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var l_={[Fn]:"ENVMAP_MODE_REFRACTION"};function c_(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":l_[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var h_={[oh]:"ENVMAP_BLENDING_MULTIPLY",[Gu]:"ENVMAP_BLENDING_MIX",[Wu]:"ENVMAP_BLENDING_ADD"};function d_(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":h_[s.combine]||"ENVMAP_BLENDING_NONE"}function u_(s,t,e,i){let n=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=o_(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=c_(e),u=d_(e),d=j1(e),p=t_(r),g=n.createProgram(),x,m,f=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(da).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(da).join(`
`),m.length>0&&(m+=`
`)):(x=[Lf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(da).join(`
`),m=[Lf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ji?"#define TONE_MAPPING":"",e.toneMapping!==ji?Jt.tonemapping_pars_fragment:"",e.toneMapping!==ji?Q1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,Z1("linearToOutputTexel",e.outputColorSpace),K1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(da).join(`
`)),a=Wh(a),a=Rf(a,e),a=Cf(a,e),o=Wh(o),o=Rf(o,e),o=Cf(o,e),a=If(a),o=If(o),e.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Eh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Eh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=f+x+a,M=f+m+o,y=Ef(n,n.VERTEX_SHADER,v),T=Ef(n,n.FRAGMENT_SHADER,M);n.attachShader(g,y),n.attachShader(g,T),e.index0AttributeName!==void 0?n.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(g,0,"position"),n.linkProgram(g);function b(R){if(s.debug.checkShaderErrors){let D=n.getProgramInfoLog(g)||"",O=n.getShaderInfoLog(y)||"",F=n.getShaderInfoLog(T)||"",k=D.trim(),G=O.trim(),$=F.trim(),V=!0,j=!0;if(n.getProgramParameter(g,n.LINK_STATUS)===!1)if(V=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,g,y,T);else{let q=Af(n,y,"vertex"),tt=Af(n,T,"fragment");kt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(g,n.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+k+`
`+q+`
`+tt)}else k!==""?Dt("WebGLProgram: Program Info Log:",k):(G===""||$==="")&&(j=!1);j&&(R.diagnostics={runnable:V,programLog:k,vertexShader:{log:G,prefix:x},fragmentShader:{log:$,prefix:m}})}n.deleteShader(y),n.deleteShader(T),_=new Zs(n,g),E=e_(n,g)}let _;this.getUniforms=function(){return _===void 0&&b(this),_};let E;this.getAttributes=function(){return E===void 0&&b(this),E};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=n.getProgramParameter(g,q1)),I},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=X1++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=y,this.fragmentShader=T,this}var f_=0,qh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Xh(t),e.set(t,i)),i}},Xh=class{constructor(t){this.id=f_++,this.code=t,this.usedTimes=0}};function p_(s){return s===On||s===la||s===ca}function m_(s,t,e,i,n,r){let a=new ks,o=new qh,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,E,I,R,D,O){let F=R.fog,k=D.geometry,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?R.environment:null,$=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,V=t.get(_.envMap||G,$),j=d[_.type],q=i.precision;_.precision!==null&&(q=i.getMaxPrecision(_.precision),q!==_.precision&&Dt("WebGLProgram.getParameters:",_.precision,"not supported, using",q,"instead."));let tt=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,dt=tt!==void 0?tt.length:0,bt=0;k.morphAttributes.position!==void 0&&(bt=1),k.morphAttributes.normal!==void 0&&(bt=2),k.morphAttributes.color!==void 0&&(bt=3);let Xt,Y,xt,Et;if(j){let yt=nn[j];Xt=yt.vertexShader,Y=yt.fragmentShader}else{Xt=_.vertexShader,Y=_.fragmentShader;let yt=o.getVertexShaderStage(_),Zt=o.getFragmentShaderStage(_);o.update(_,yt,Zt),xt=yt.id,Et=Zt.id}let Nt=s.getRenderTarget(),_t=s.state.buffers.depth.getReversed(),Ut=D.isInstancedMesh===!0,be=D.isBatchedMesh===!0,Ft=!!_.map,Kt=!!_.matcap,de=!!V,K=de&&V.isPMREMTexture===!0,ct=!!_.aoMap,at=!!_.lightMap,wt=!!_.bumpMap&&_.wireframe===!1,mt=!!_.normalMap,$t=!!_.displacementMap,Lt=!!_.emissiveMap,jt=!!_.metalnessMap,oe=!!_.roughnessMap,xe=_.anisotropy>0,U=_.clearcoat>0,Ue=_.diffuseRoughness>0,te=_.dispersion>0,ye=_.retroreflectivity>0,ot=_.iridescence>0,Le=_.sheen>0,Ot=_.transmission>0,Wt=xe&&!!_.anisotropyMap,A=U&&!!_.clearcoatMap,S=U&&!!_.clearcoatNormalMap,B=U&&!!_.clearcoatRoughnessMap,et=Ue&&!!_.diffuseRoughnessMap,Q=ot&&!!_.iridescenceMap,lt=ot&&!!_.iridescenceThicknessMap,ut=Le&&!!_.sheenColorMap,Z=Le&&!!_.sheenRoughnessMap,J=!!_.specularMap,ht=!!_.specularColorMap,Tt=!!_.specularIntensityMap,L=Ot&&!!_.transmissionMap,X=Ot&&!!_.thicknessMap,it=!!_.gradientMap,rt=!!_.alphaMap,gt=_.alphaTest>0,vt=!!_.alphaHash,Bt=!!_.extensions,nt=ji;_.toneMapped&&(Nt===null||Nt.isXRRenderTarget===!0)&&(nt=s.toneMapping);let Yt=K?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,It={shaderID:j,shaderType:_.type,shaderName:_.name,vertexShader:Xt,fragmentShader:Y,defines:_.defines,customVertexShaderID:xt,customFragmentShaderID:Et,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:q,batching:be,batchingColor:be&&D._colorsTexture!==null,instancing:Ut,instancingColor:Ut&&D.instanceColor!==null,instancingMorph:Ut&&D.morphTexture!==null,outputColorSpace:Nt===null?s.outputColorSpace:Nt.isXRRenderTarget===!0?Nt.texture.colorSpace:ce.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ft,matcap:Kt,envMap:de,envMapMode:de&&V.mapping,envMapPMREM:K,envMapMaxLod:K?Yt.length-1:null,envMapSize:K?Yt[0].width:null,aoMap:ct,lightMap:at,bumpMap:wt,normalMap:mt,displacementMap:$t,emissiveMap:Lt,normalMapObjectSpace:mt&&_.normalMapType===Yu,normalMapTangentSpace:mt&&_.normalMapType===Cl,packedNormalMap:mt&&_.normalMapType===Cl&&p_(_.normalMap.format),metalnessMap:jt,roughnessMap:oe,anisotropy:xe,anisotropyMap:Wt,clearcoat:U,clearcoatMap:A,clearcoatNormalMap:S,clearcoatRoughnessMap:B,diffuseRoughness:Ue,diffuseRoughnessMap:et,dispersion:te,retroreflection:ye,iridescence:ot,iridescenceMap:Q,iridescenceThicknessMap:lt,sheen:Le,sheenColorMap:ut,sheenRoughnessMap:Z,specularMap:J,specularColorMap:ht,specularIntensityMap:Tt,transmission:Ot,transmissionMap:L,thicknessMap:X,gradientMap:it,opaque:_.transparent===!1&&_.blending===Un&&_.alphaToCoverage===!1,alphaMap:rt,alphaTest:gt,alphaHash:vt,combine:_.combine,mapUv:Ft&&p(_.map.channel),aoMapUv:ct&&p(_.aoMap.channel),lightMapUv:at&&p(_.lightMap.channel),bumpMapUv:wt&&p(_.bumpMap.channel),normalMapUv:mt&&p(_.normalMap.channel),displacementMapUv:$t&&p(_.displacementMap.channel),emissiveMapUv:Lt&&p(_.emissiveMap.channel),metalnessMapUv:jt&&p(_.metalnessMap.channel),roughnessMapUv:oe&&p(_.roughnessMap.channel),anisotropyMapUv:Wt&&p(_.anisotropyMap.channel),clearcoatMapUv:A&&p(_.clearcoatMap.channel),clearcoatNormalMapUv:S&&p(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&p(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&p(_.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&p(_.iridescenceMap.channel),iridescenceThicknessMapUv:lt&&p(_.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&p(_.sheenColorMap.channel),sheenRoughnessMapUv:Z&&p(_.sheenRoughnessMap.channel),specularMapUv:J&&p(_.specularMap.channel),specularColorMapUv:ht&&p(_.specularColorMap.channel),specularIntensityMapUv:Tt&&p(_.specularIntensityMap.channel),transmissionMapUv:L&&p(_.transmissionMap.channel),thicknessMapUv:X&&p(_.thicknessMap.channel),alphaMapUv:rt&&p(_.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(mt||xe),vertexNormals:!!k.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!k.attributes.uv&&(Ft||rt),fog:!!F,useFog:_.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||k.attributes.normal===void 0&&mt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:_t,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:dt,morphTextureStride:bt,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter(yt=>yt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:nt,decodeVideoTexture:Ft&&_.map.isVideoTexture===!0&&ce.getTransfer(_.map.colorSpace)===ve,decodeVideoTextureEmissive:Lt&&_.emissiveMap.isVideoTexture===!0&&ce.getTransfer(_.emissiveMap.colorSpace)===ve,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===hi,flipSided:_.side===Ze,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Bt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Bt&&_.extensions.multiDraw===!0||be)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return It.vertexUv1s=l.has(1),It.vertexUv2s=l.has(2),It.vertexUv3s=l.has(3),l.clear(),It}function x(_){let E=[];if(_.shaderID?E.push(_.shaderID):(E.push(_.customVertexShaderID),E.push(_.customFragmentShaderID)),_.defines!==void 0)for(let I in _.defines)E.push(I),E.push(_.defines[I]);return _.isRawShaderMaterial===!1&&(m(E,_),f(E,_)),E.push(_.customProgramCacheKey),E.join()}function m(_,E){_.push(E.precision),_.push(E.outputColorSpace),_.push(E.envMapMode),_.push(E.envMapPMREM),_.push(E.envMapMaxLod),_.push(E.envMapSize),_.push(E.mapUv),_.push(E.alphaMapUv),_.push(E.lightMapUv),_.push(E.aoMapUv),_.push(E.bumpMapUv),_.push(E.normalMapUv),_.push(E.displacementMapUv),_.push(E.emissiveMapUv),_.push(E.metalnessMapUv),_.push(E.roughnessMapUv),_.push(E.anisotropyMapUv),_.push(E.clearcoatMapUv),_.push(E.clearcoatNormalMapUv),_.push(E.clearcoatRoughnessMapUv),_.push(E.diffuseRoughnessMapUv),_.push(E.iridescenceMapUv),_.push(E.iridescenceThicknessMapUv),_.push(E.sheenColorMapUv),_.push(E.sheenRoughnessMapUv),_.push(E.specularMapUv),_.push(E.specularColorMapUv),_.push(E.specularIntensityMapUv),_.push(E.transmissionMapUv),_.push(E.thicknessMapUv),_.push(E.combine),_.push(E.fogExp2),_.push(E.sizeAttenuation),_.push(E.morphTargetsCount),_.push(E.numSunLights),_.push(E.numDirLights),_.push(E.numPointLights),_.push(E.numSpotLights),_.push(E.numSpotLightMaps),_.push(E.numHemiLights),_.push(E.numRectAreaLights),_.push(E.numSunLightShadows),_.push(E.numDirLightShadows),_.push(E.numPointLightShadows),_.push(E.numSpotLightShadows),_.push(E.numSpotLightShadowsWithMaps),_.push(E.numLightProbeGrids),_.push(E.shadowMapType),_.push(E.toneMapping),_.push(E.numClippingPlanes),_.push(E.numClipIntersection),_.push(E.depthPacking)}function f(_,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.retroreflection&&a.enable(24),E.diffuseRoughness&&a.enable(25),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),E.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function v(_){let E=d[_.type],I;if(E){let R=nn[E];I=uf.clone(R.uniforms)}else I=_.uniforms;return I}function M(_,E){let I=h.get(E);return I!==void 0?++I.usedTimes:(I=new u_(s,E,_,n),c.push(I),h.set(E,I)),I}function y(_){if(--_.usedTimes===0){let E=c.indexOf(_);c[E]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function T(_){o.remove(_)}function b(){o.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:v,acquireProgram:M,releaseProgram:y,releaseShaderCache:T,programs:c,dispose:b}}function g_(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function x_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Pf(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Df(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function o(d,p,g,x,m,f){let v=s[t];return v===void 0?(v={id:d.id,object:d,geometry:p,material:g,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:m,group:f},s[t]=v):(v.id=d.id,v.object=d,v.geometry=p,v.material=g,v.materialVariant=a(d),v.groupOrder=x,v.renderOrder=d.renderOrder,v.z=m,v.group=f),t++,v}function l(d,p,g,x,m,f,v){v.reversedDepth===!0&&(m=-m);let M=o(d,p,g,x,m,f);g.transmission>0?i.push(M):g.transparent===!0?n.push(M):e.push(M)}function c(d,p,g,x,m,f){let v=o(d,p,g,x,m,f);g.transmission>0?i.unshift(v):g.transparent===!0?n.unshift(v):e.unshift(v)}function h(d,p){e.length>1&&e.sort(d||x_),i.length>1&&i.sort(p||Pf),n.length>1&&n.sort(p||Pf)}function u(){for(let d=t,p=s.length;d<p;d++){let g=s[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function __(){let s=new WeakMap;function t(i,n){let r=s.get(i),a;return r===void 0?(a=new Df,s.set(i,[a])):n>=r.length?(a=new Df,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function v_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new P,color:new Gt};break;case"SpotLight":e={position:new P,direction:new P,color:new Gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new Gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new Gt,groundColor:new Gt};break;case"RectAreaLight":e={color:new Gt,position:new P,halfWidth:new P,halfHeight:new P};break}return s[t.id]=e,e}}}function y_(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var M_=0;function S_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function b_(s){let t=new v_,e=y_(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},n=new P,r=new qt,a=new qt;function o(c){let h=0,u=0,d=0,p=0,g=0,x=0,m=0,f=0,v=0,M=0,y=0,T=0,b=0,_=0,E=0,I=0;c.sort(S_);for(let D=0,O=c.length;D<O;D++){let F=c[D],k=F.color,G=F.intensity,$=F.distance,V=null;if(F.shadow&&F.shadow.map&&(F.shadow.map.texture.format===On?V=F.shadow.map.texture:V=F.shadow.map.depthTexture||F.shadow.map.texture),F.isAmbientLight)h+=k.r*G,u+=k.g*G,d+=k.b*G;else if(F.isSunLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let q=F.shadow,tt=e.get(F);tt.shadowIntensity=q.intensity,tt.shadowBias=q.bias,tt.shadowNormalBias=q.normalBias,tt.shadowRadius=q.radius,tt.shadowMapSize.copy(q.mapSize).multiply(q.getFrameExtents()),i.sunShadow[g]=tt,i.sunShadowMap[g]=V;let dt=q.getViewportCount();for(let bt=0;bt<dt;bt++)i.sunShadowMatrix[x+bt]=q.getMatrix(bt),i.sunShadowCascade[x+bt]=q._cascadeData[bt];x+=dt,g++}i.sun[p]=j,p++}else if(F.isDirectionalLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let q=F.shadow,tt=e.get(F);tt.shadowIntensity=q.intensity,tt.shadowBias=q.bias,tt.shadowNormalBias=q.normalBias,tt.shadowRadius=q.radius,tt.shadowMapSize=q.mapSize,i.directionalShadow[m]=tt,i.directionalShadowMap[m]=V,i.directionalShadowMatrix[m]=F.shadow.matrix,T++}i.directional[m]=j,m++}else if(F.isSpotLight){let j=t.get(F);j.position.setFromMatrixPosition(F.matrixWorld),j.color.copy(k).multiplyScalar(G),j.distance=$,j.coneCos=Math.cos(F.angle),j.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),j.decay=F.decay,i.spot[v]=j;let q=F.shadow;if(F.map&&(i.spotLightMap[E]=F.map,E++,q.updateMatrices(F),F.castShadow&&I++),i.spotLightMatrix[v]=q.matrix,F.castShadow){let tt=e.get(F);tt.shadowIntensity=q.intensity,tt.shadowBias=q.bias,tt.shadowNormalBias=q.normalBias,tt.shadowRadius=q.radius,tt.shadowMapSize=q.mapSize,i.spotShadow[v]=tt,i.spotShadowMap[v]=V,_++}v++}else if(F.isRectAreaLight){let j=t.get(F);j.color.copy(k).multiplyScalar(G),j.halfWidth.set(F.width*.5,0,0),j.halfHeight.set(0,F.height*.5,0),i.rectArea[M]=j,M++}else if(F.isPointLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),j.distance=F.distance,j.decay=F.decay,F.castShadow){let q=F.shadow,tt=e.get(F);tt.shadowIntensity=q.intensity,tt.shadowBias=q.bias,tt.shadowNormalBias=q.normalBias,tt.shadowRadius=q.radius,tt.shadowMapSize=q.mapSize,tt.shadowCameraNear=q.camera.near,tt.shadowCameraFar=q.camera.far,i.pointShadow[f]=tt,i.pointShadowMap[f]=V,i.pointShadowMatrix[f]=F.shadow.matrix,b++}i.point[f]=j,f++}else if(F.isHemisphereLight){let j=t.get(F);j.skyColor.copy(F.color).multiplyScalar(G),j.groundColor.copy(F.groundColor).multiplyScalar(G),i.hemi[y]=j,y++}}M>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Mt.LTC_FLOAT_1,i.rectAreaLTC2=Mt.LTC_FLOAT_2):(i.rectAreaLTC1=Mt.LTC_HALF_1,i.rectAreaLTC2=Mt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let R=i.hash;(R.sunLength!==p||R.directionalLength!==m||R.pointLength!==f||R.spotLength!==v||R.rectAreaLength!==M||R.hemiLength!==y||R.numSunShadows!==g||R.numDirectionalShadows!==T||R.numPointShadows!==b||R.numSpotShadows!==_||R.numSpotMaps!==E)&&(i.sun.length=p,i.directional.length=m,i.spot.length=v,i.rectArea.length=M,i.point.length=f,i.hemi.length=y,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=_,i.spotShadowMap.length=_,i.spotLightMatrix.length=_+E-I,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=I,R.sunLength=p,R.directionalLength=m,R.pointLength=f,R.spotLength=v,R.rectAreaLength=M,R.hemiLength=y,R.numSunShadows=g,R.numDirectionalShadows=T,R.numPointShadows=b,R.numSpotShadows=_,R.numSpotMaps=E,i.version=M_++)}function l(c,h){let u=0,d=0,p=0,g=0,x=0,m=0,f=h.matrixWorldInverse;for(let v=0,M=c.length;v<M;v++){let y=c[v];if(y.isSunLight){let T=i.sun[u];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(f),u++}else if(y.isDirectionalLight){let T=i.directional[d];T.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(f),d++}else if(y.isSpotLight){let T=i.spot[g];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(f),T.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(f),g++}else if(y.isRectAreaLight){let T=i.rectArea[x];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(f),a.identity(),r.copy(y.matrixWorld),r.premultiply(f),a.extractRotation(r),T.halfWidth.set(y.width*.5,0,0),T.halfHeight.set(0,y.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),x++}else if(y.isPointLight){let T=i.point[p];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(f),p++}else if(y.isHemisphereLight){let T=i.hemi[m];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(f),m++}}}return{setup:o,setupView:l,state:i}}function Nf(s){let t=new b_(s),e=[],i=[],n=[];function r(u){h.camera=u,e.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),n.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function w_(s){let t=new WeakMap;function e(n,r=0){let a=t.get(n),o;return a===void 0?(o=new Nf(s),t.set(n,[o])):r>=a.length?(o=new Nf(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var E_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,T_=`uniform sampler2D shadow_pass;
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
}`,A_=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],R_=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Uf=new qt,ha=new P,Bh=new P;function C_(s,t,e){let i=new In,n=new st,r=new st,a=new ue,o=new Po,l=new Do,c={},h=e.maxTextureSize,u={[Ki]:Ze,[Ze]:Ki,[hi]:hi},d=new ii({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new st},radius:{value:4}},vertexShader:E_,fragmentShader:T_}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new Ae;g.setAttribute("position",new $e(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new ne(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ns;let f=this.type;this.render=function(b,_,E){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===wu&&(Dt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ns);let I=s.getRenderTarget(),R=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),O=s.state;O.setBlending(ss),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let F=f!==this.type;F&&_.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(G=>G.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,G=b.length;k<G;k++){let $=b[k],V=$.shadow;if(V===void 0){Dt("WebGLShadowMap:",$,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;n.copy(V.mapSize);let j=V.getFrameExtents();n.multiply(j),r.copy(V.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/j.x),n.x=r.x*j.x,V.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/j.y),n.y=r.y*j.y,V.mapSize.y=r.y));let q=s.state.buffers.depth.getReversed();if(V.camera._reversedDepth=q,V.map===null||F===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Xs){if($.isPointLight){Dt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new _i(n.x,n.y,{format:On,type:Bi,minFilter:ke,magFilter:ke,generateMipmaps:!1}),V.map.texture.name=$.name+".shadowMap",V.map.depthTexture=new fn(n.x,n.y,pi),V.map.depthTexture.name=$.name+".shadowMapDepth",V.map.depthTexture.format=Yi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Te,V.map.depthTexture.magFilter=Te}else $.isPointLight?(V.map=new ua(n.x),V.map.depthTexture=new Pr(n.x,ki)):(V.map=new _i(n.x,n.y),V.map.depthTexture=new fn(n.x,n.y,ki)),V.map.depthTexture.name=$.name+".shadowMap",V.map.depthTexture.format=Yi,this.type===ns?(V.map.depthTexture.compareFunction=q?bh:Sh,V.map.depthTexture.minFilter=ke,V.map.depthTexture.magFilter=ke):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Te,V.map.depthTexture.magFilter=Te);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==n.x||V.map.height!==n.y)&&V.map.setSize(n.x,n.y);let tt=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();$.isPointLight!==!0&&V.updateMatrices($,E);let dt=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:E.layers;for(let bt=0;bt<tt;bt++){let Xt=V.getCamera(bt);if($.isPointLight){let Y=V.camera,xt=V.matrix,Et=$.distance||Y.far;Et!==Y.far&&(Y.far=Et,Y.updateProjectionMatrix()),ha.setFromMatrixPosition($.matrixWorld),Y.position.copy(ha),Bh.copy(Y.position),Bh.add(A_[bt]),Y.up.copy(R_[bt]),Y.lookAt(Bh),Y.updateMatrixWorld(),xt.makeTranslation(-ha.x,-ha.y,-ha.z),Uf.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Uf,Y.coordinateSystem,Y.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)s.setRenderTarget(V.map,bt),s.clear();else{bt===0&&(s.setRenderTarget(V.map),s.clear());let Y=V.getViewport(bt);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),O.viewport(a)}i=V.getFrustum(bt),y(_,E,Xt,$,dt,this.type)}V.isPointLightShadow!==!0&&this.type===Xs&&v(V,E),V.needsUpdate=!1}f=this.type,m.needsUpdate=!1,s.setRenderTarget(I,R,D)};function v(b,_){let E=t.update(x);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null?b.mapPass=new _i(n.x,n.y,{format:On,type:Bi}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,s.setRenderTarget(b.mapPass),s.clear(),s.renderBufferDirect(_,null,E,d,x,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value.set(b.map.width,b.map.height),p.uniforms.radius.value=b.radius,s.setRenderTarget(b.map),s.clear(),s.renderBufferDirect(_,null,E,p,x,null)}function M(b,_,E,I){let R=null,D=E.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(D!==void 0)R=D;else if(R=E.isPointLight===!0?l:o,s.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let O=R.uuid,F=_.uuid,k=c[O];k===void 0&&(k={},c[O]=k);let G=k[F];G===void 0&&(G=R.clone(),k[F]=G,_.addEventListener("dispose",T)),R=G}if(R.visible=_.visible,R.wireframe=_.wireframe,I===Xs?R.side=_.shadowSide!==null?_.shadowSide:_.side:R.side=_.shadowSide!==null?_.shadowSide:u[_.side],R.alphaMap=_.alphaMap,R.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,R.map=_.map,R.clipShadows=_.clipShadows,R.clippingPlanes=_.clippingPlanes,R.clipIntersection=_.clipIntersection,R.displacementMap=_.displacementMap,R.displacementScale=_.displacementScale,R.displacementBias=_.displacementBias,R.wireframeLinewidth=_.wireframeLinewidth,R.linewidth=_.linewidth,E.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let O=s.properties.get(R);O.light=E}return R}function y(b,_,E,I,R,D){if(b.visible===!1)return;if(b.layers.test(R)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&D===Xs)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,b.matrixWorld);let k=t.update(b),G=b.material;if(Array.isArray(G)){let $=k.groups;for(let V=0,j=$.length;V<j;V++){let q=$[V],tt=G[q.materialIndex];if(tt&&tt.visible){let dt=M(b,tt,I,D);b.onBeforeShadow(s,b,_,E,k,dt,q),s.renderBufferDirect(E,null,k,dt,b,q),b.onAfterShadow(s,b,_,E,k,dt,q)}}}else if(G.visible){let $=M(b,G,I,D);b.onBeforeShadow(s,b,_,E,k,$,null),s.renderBufferDirect(E,null,k,$,b,null),b.onAfterShadow(s,b,_,E,k,$,null)}}let F=b.children;for(let k=0,G=F.length;k<G;k++)y(F[k],_,E,I,R,D)}function T(b){b.target.removeEventListener("dispose",T);for(let E in c){let I=c[E],R=b.target.uuid;R in I&&(I[R].dispose(),delete I[R])}}}function I_(s,t){function e(){let L=!1,X=new ue,it=null,rt=new ue(0,0,0,0);return{setMask:function(gt){it!==gt&&!L&&(s.colorMask(gt,gt,gt,gt),it=gt)},setLocked:function(gt){L=gt},setClear:function(gt,vt,Bt,nt,Yt){Yt===!0&&(gt*=nt,vt*=nt,Bt*=nt),X.set(gt,vt,Bt,nt),rt.equals(X)===!1&&(s.clearColor(gt,vt,Bt,nt),rt.copy(X))},reset:function(){L=!1,it=null,rt.set(-1,0,0,0)}}}function i(){let L=!1,X=!1,it=null,rt=null,gt=null;return{setReversed:function(vt){if(X!==vt){let Bt=t.get("EXT_clip_control");vt?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT),X=vt;let nt=gt;gt=null,this.setClear(nt)}},getReversed:function(){return X},setTest:function(vt){vt?_t(s.DEPTH_TEST):Ut(s.DEPTH_TEST)},setMask:function(vt){it!==vt&&!L&&(s.depthMask(vt),it=vt)},setFunc:function(vt){if(X&&(vt=af[vt]),rt!==vt){switch(vt){case ro:s.depthFunc(s.NEVER);break;case ao:s.depthFunc(s.ALWAYS);break;case oo:s.depthFunc(s.LESS);break;case Ds:s.depthFunc(s.LEQUAL);break;case lo:s.depthFunc(s.EQUAL);break;case co:s.depthFunc(s.GEQUAL);break;case Ns:s.depthFunc(s.GREATER);break;case ho:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}rt=vt}},setLocked:function(vt){L=vt},setClear:function(vt){gt!==vt&&(gt=vt,X&&(vt=1-vt),s.clearDepth(vt))},reset:function(){L=!1,it=null,rt=null,gt=null,X=!1}}}function n(){let L=!1,X=null,it=null,rt=null,gt=null,vt=null,Bt=null,nt=null,Yt=null;return{setTest:function(It){L||(It?_t(s.STENCIL_TEST):Ut(s.STENCIL_TEST))},setMask:function(It){X!==It&&!L&&(s.stencilMask(It),X=It)},setFunc:function(It,yt,Zt){(it!==It||rt!==yt||gt!==Zt)&&(s.stencilFunc(It,yt,Zt),it=It,rt=yt,gt=Zt)},setOp:function(It,yt,Zt){(vt!==It||Bt!==yt||nt!==Zt)&&(s.stencilOp(It,yt,Zt),vt=It,Bt=yt,nt=Zt)},setLocked:function(It){L=It},setClear:function(It){Yt!==It&&(s.clearStencil(It),Yt=It)},reset:function(){L=!1,X=null,it=null,rt=null,gt=null,vt=null,Bt=null,nt=null,Yt=null}}}let r=new e,a=new i,o=new n,l={},c=new WeakMap,h={},u={},d={},p=new WeakMap,g=[],x=null,m=!1,f=null,v=null,M=null,y=null,T=null,b=null,_=null,E=new Gt(0,0,0),I=0,R=!1,D=null,O=null,F=null,k=null,G=null,$=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,j=0,q=s.getParameter(s.VERSION);q.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(q)[1]),V=j>=1):q.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),V=j>=2);let tt=null,dt={},bt=s.getParameter(s.SCISSOR_BOX),Xt=s.getParameter(s.VIEWPORT),Y=new ue().fromArray(bt),xt=new ue().fromArray(Xt);function Et(L,X,it,rt){let gt=new Uint8Array(4),vt=s.createTexture();s.bindTexture(L,vt),s.texParameteri(L,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(L,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Bt=0;Bt<it;Bt++)L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY?s.texImage3D(X,0,s.RGBA,1,1,rt,0,s.RGBA,s.UNSIGNED_BYTE,gt):s.texImage2D(X+Bt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,gt);return vt}let Nt={};Nt[s.TEXTURE_2D]=Et(s.TEXTURE_2D,s.TEXTURE_2D,1),Nt[s.TEXTURE_CUBE_MAP]=Et(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Nt[s.TEXTURE_2D_ARRAY]=Et(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Nt[s.TEXTURE_3D]=Et(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_t(s.DEPTH_TEST),a.setFunc(Ds),mt(!1),$t(ih),_t(s.CULL_FACE),at(ss);function _t(L){h[L]!==!0&&(s.enable(L),h[L]=!0)}function Ut(L){h[L]!==!1&&(s.disable(L),h[L]=!1)}function be(L,X){return L===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===X&&d[s.READ_FRAMEBUFFER]===X?!1:(s.bindFramebuffer(s.FRAMEBUFFER,X),d[s.DRAW_FRAMEBUFFER]=X,d[s.READ_FRAMEBUFFER]=X,!0):d[L]===X?!1:(s.bindFramebuffer(L,X),d[L]=X,!0)}function Ft(L){return L===s.FRAMEBUFFER&&(L=s.DRAW_FRAMEBUFFER),d[L]||null}function Kt(L,X){let it=g,rt=!1;if(L){it=p.get(X),it===void 0&&(it=[],p.set(X,it));let gt=L.textures;if(it.length!==gt.length||it[0]!==s.COLOR_ATTACHMENT0){for(let vt=0,Bt=gt.length;vt<Bt;vt++)it[vt]=s.COLOR_ATTACHMENT0+vt;it.length=gt.length,rt=!0}}else it[0]!==s.BACK&&(it[0]=s.BACK,rt=!0);rt&&s.drawBuffers(it)}function de(L){return x!==L?(s.useProgram(L),x=L,!0):!1}let K={[rs]:s.FUNC_ADD,[Tu]:s.FUNC_SUBTRACT,[Au]:s.FUNC_REVERSE_SUBTRACT};K[Ru]=s.MIN,K[Cu]=s.MAX;let ct={[Iu]:s.ZERO,[Lu]:s.ONE,[Pu]:s.SRC_COLOR,[rh]:s.SRC_ALPHA,[ku]:s.SRC_ALPHA_SATURATE,[Fu]:s.DST_COLOR,[Nu]:s.DST_ALPHA,[Du]:s.ONE_MINUS_SRC_COLOR,[ah]:s.ONE_MINUS_SRC_ALPHA,[Ou]:s.ONE_MINUS_DST_COLOR,[Uu]:s.ONE_MINUS_DST_ALPHA,[Bu]:s.CONSTANT_COLOR,[zu]:s.ONE_MINUS_CONSTANT_COLOR,[Hu]:s.CONSTANT_ALPHA,[Vu]:s.ONE_MINUS_CONSTANT_ALPHA};function at(L,X,it,rt,gt,vt,Bt,nt,Yt,It){if(L===ss){m===!0&&(Ut(s.BLEND),m=!1);return}if(m===!1&&(_t(s.BLEND),m=!0),L!==Eu){if(L!==f||It!==R){if((v!==rs||T!==rs)&&(s.blendEquation(s.FUNC_ADD),v=rs,T=rs),It)switch(L){case Un:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Oi:s.blendFunc(s.ONE,s.ONE);break;case nh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case sh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:kt("WebGLState: Invalid blending: ",L);break}else switch(L){case Un:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Oi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case nh:kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case sh:kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:kt("WebGLState: Invalid blending: ",L);break}M=null,y=null,b=null,_=null,E.set(0,0,0),I=0,f=L,R=It}return}gt=gt||X,vt=vt||it,Bt=Bt||rt,(X!==v||gt!==T)&&(s.blendEquationSeparate(K[X],K[gt]),v=X,T=gt),(it!==M||rt!==y||vt!==b||Bt!==_)&&(s.blendFuncSeparate(ct[it],ct[rt],ct[vt],ct[Bt]),M=it,y=rt,b=vt,_=Bt),(nt.equals(E)===!1||Yt!==I)&&(s.blendColor(nt.r,nt.g,nt.b,Yt),E.copy(nt),I=Yt),f=L,R=!1}function wt(L,X){L.side===hi?Ut(s.CULL_FACE):_t(s.CULL_FACE);let it=L.side===Ze;X&&(it=!it),mt(it),L.blending===Un&&L.transparent===!1?at(ss):at(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let rt=L.stencilWrite;o.setTest(rt),rt&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),jt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?_t(s.SAMPLE_ALPHA_TO_COVERAGE):Ut(s.SAMPLE_ALPHA_TO_COVERAGE)}function mt(L){D!==L&&(L?s.frontFace(s.CW):s.frontFace(s.CCW),D=L)}function $t(L){L!==Su?(_t(s.CULL_FACE),L!==O&&(L===ih?s.cullFace(s.BACK):L===bu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ut(s.CULL_FACE),O=L}function Lt(L){L!==F&&(V&&s.lineWidth(L),F=L)}function jt(L,X,it){L?(_t(s.POLYGON_OFFSET_FILL),(k!==X||G!==it)&&(k=X,G=it,a.getReversed()&&(X=-X,it=-it),s.polygonOffset(X,it))):Ut(s.POLYGON_OFFSET_FILL)}function oe(L){L?_t(s.SCISSOR_TEST):Ut(s.SCISSOR_TEST)}function xe(L){L===void 0&&(L=s.TEXTURE0+$-1),tt!==L&&(s.activeTexture(L),tt=L)}function U(L,X,it){it===void 0&&(tt===null?it=s.TEXTURE0+$-1:it=tt);let rt=dt[it];rt===void 0&&(rt={type:void 0,texture:void 0},dt[it]=rt),(rt.type!==L||rt.texture!==X)&&(tt!==it&&(s.activeTexture(it),tt=it),s.bindTexture(L,X||Nt[L]),rt.type=L,rt.texture=X)}function Ue(){let L=dt[tt];L!==void 0&&L.type!==void 0&&(s.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function te(){try{s.compressedTexImage2D(...arguments)}catch(L){kt("WebGLState:",L)}}function ye(){try{s.compressedTexImage3D(...arguments)}catch(L){kt("WebGLState:",L)}}function ot(){try{s.texSubImage2D(...arguments)}catch(L){kt("WebGLState:",L)}}function Le(){try{s.texSubImage3D(...arguments)}catch(L){kt("WebGLState:",L)}}function Ot(){try{s.compressedTexSubImage2D(...arguments)}catch(L){kt("WebGLState:",L)}}function Wt(){try{s.compressedTexSubImage3D(...arguments)}catch(L){kt("WebGLState:",L)}}function A(){try{s.texStorage2D(...arguments)}catch(L){kt("WebGLState:",L)}}function S(){try{s.texStorage3D(...arguments)}catch(L){kt("WebGLState:",L)}}function B(){try{s.texImage2D(...arguments)}catch(L){kt("WebGLState:",L)}}function et(){try{s.texImage3D(...arguments)}catch(L){kt("WebGLState:",L)}}function Q(L){return u[L]!==void 0?u[L]:s.getParameter(L)}function lt(L,X){u[L]!==X&&(s.pixelStorei(L,X),u[L]=X)}function ut(L){Y.equals(L)===!1&&(s.scissor(L.x,L.y,L.z,L.w),Y.copy(L))}function Z(L){xt.equals(L)===!1&&(s.viewport(L.x,L.y,L.z,L.w),xt.copy(L))}function J(L,X){let it=c.get(X);it===void 0&&(it=new WeakMap,c.set(X,it));let rt=it.get(L);rt===void 0&&(rt=s.getUniformBlockIndex(X,L.name),s.uniformBlockBinding(X,rt,rt),it.set(L,rt))}function ht(L,X,it){let gt=c.get(X).get(L);l[gt]!==it&&(s.bindBufferBase(s.UNIFORM_BUFFER,gt,it),l[gt]=it)}function Tt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},tt=null,dt={},d={},l={},p=new WeakMap,g=[],x=null,m=!1,f=null,v=null,M=null,y=null,T=null,b=null,_=null,E=new Gt(0,0,0),I=0,R=!1,D=null,O=null,F=null,k=null,G=null,Y.set(0,0,s.canvas.width,s.canvas.height),xt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_t,disable:Ut,bindFramebuffer:be,getBoundFramebuffer:Ft,drawBuffers:Kt,useProgram:de,setBlending:at,setMaterial:wt,setFlipSided:mt,setCullFace:$t,setLineWidth:Lt,setPolygonOffset:jt,setScissorTest:oe,activeTexture:xe,bindTexture:U,unbindTexture:Ue,compressedTexImage2D:te,compressedTexImage3D:ye,texImage2D:B,texImage3D:et,pixelStorei:lt,getParameter:Q,updateUBOMapping:J,uniformBlockBinding:ht,texStorage2D:A,texStorage3D:S,texSubImage2D:ot,texSubImage3D:Le,compressedTexSubImage2D:Ot,compressedTexSubImage3D:Wt,scissor:ut,viewport:Z,reset:Tt}}function L_(s,t,e,i,n,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new st,h=new WeakMap,u=new Set,d,p=new WeakMap,g=new Set,x=new FinalizationRegistry(A=>g.delete(A)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(A,S){return m?new OffscreenCanvas(A,S):Mr("canvas")}function v(A,S,B){let et=1,Q=Wt(A);if((Q.width>B||Q.height>B)&&(et=B/Math.max(Q.width,Q.height)),et<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let lt=Math.floor(et*Q.width),ut=Math.floor(et*Q.height);d===void 0&&(d=f(lt,ut));let Z=S?f(lt,ut):d;return Z.width=lt,Z.height=ut,Z.getContext("2d").drawImage(A,0,0,lt,ut),Dt("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+lt+"x"+ut+")."),Z}else return"data"in A&&Dt("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function M(A){return A.type===pi&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:A.generateMipmaps}function y(A){s.generateMipmap(A)}function T(A){return A.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?s.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(A,S,B,et,Q,lt=!1){if(A!==null){if(s[A]!==void 0)return s[A];Dt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let ut;et&&(ut=t.get("EXT_texture_norm16"),ut||Dt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=S;if(S===s.RED&&(B===s.FLOAT&&(Z=s.R32F),B===s.HALF_FLOAT&&(Z=s.R16F),B===s.UNSIGNED_BYTE&&(Z=s.R8),B===s.UNSIGNED_SHORT&&ut&&(Z=ut.R16_EXT),B===s.SHORT&&ut&&(Z=ut.R16_SNORM_EXT)),S===s.RED_INTEGER&&(B===s.UNSIGNED_BYTE&&(Z=s.R8UI),B===s.UNSIGNED_SHORT&&(Z=s.R16UI),B===s.UNSIGNED_INT&&(Z=s.R32UI),B===s.BYTE&&(Z=s.R8I),B===s.SHORT&&(Z=s.R16I),B===s.INT&&(Z=s.R32I)),S===s.RG&&(B===s.FLOAT&&(Z=s.RG32F),B===s.HALF_FLOAT&&(Z=s.RG16F),B===s.UNSIGNED_BYTE&&(Z=s.RG8),B===s.UNSIGNED_SHORT&&ut&&(Z=ut.RG16_EXT),B===s.SHORT&&ut&&(Z=ut.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(B===s.UNSIGNED_BYTE&&(Z=s.RG8UI),B===s.UNSIGNED_SHORT&&(Z=s.RG16UI),B===s.UNSIGNED_INT&&(Z=s.RG32UI),B===s.BYTE&&(Z=s.RG8I),B===s.SHORT&&(Z=s.RG16I),B===s.INT&&(Z=s.RG32I)),S===s.RGB_INTEGER&&(B===s.UNSIGNED_BYTE&&(Z=s.RGB8UI),B===s.UNSIGNED_SHORT&&(Z=s.RGB16UI),B===s.UNSIGNED_INT&&(Z=s.RGB32UI),B===s.BYTE&&(Z=s.RGB8I),B===s.SHORT&&(Z=s.RGB16I),B===s.INT&&(Z=s.RGB32I)),S===s.RGBA_INTEGER&&(B===s.UNSIGNED_BYTE&&(Z=s.RGBA8UI),B===s.UNSIGNED_SHORT&&(Z=s.RGBA16UI),B===s.UNSIGNED_INT&&(Z=s.RGBA32UI),B===s.BYTE&&(Z=s.RGBA8I),B===s.SHORT&&(Z=s.RGBA16I),B===s.INT&&(Z=s.RGBA32I)),S===s.RGB&&(B===s.UNSIGNED_SHORT&&ut&&(Z=ut.RGB16_EXT),B===s.SHORT&&ut&&(Z=ut.RGB16_SNORM_EXT),B===s.UNSIGNED_INT_5_9_9_9_REV&&(Z=s.RGB9_E5),B===s.UNSIGNED_INT_10F_11F_11F_REV&&(Z=s.R11F_G11F_B10F)),S===s.RGBA){let J=lt?yr:ce.getTransfer(Q);B===s.FLOAT&&(Z=s.RGBA32F),B===s.HALF_FLOAT&&(Z=s.RGBA16F),B===s.UNSIGNED_BYTE&&(Z=J===ve?s.SRGB8_ALPHA8:s.RGBA8),B===s.UNSIGNED_SHORT&&ut&&(Z=ut.RGBA16_EXT),B===s.SHORT&&ut&&(Z=ut.RGBA16_SNORM_EXT),B===s.UNSIGNED_SHORT_4_4_4_4&&(Z=s.RGBA4),B===s.UNSIGNED_SHORT_5_5_5_1&&(Z=s.RGB5_A1)}return(Z===s.R16F||Z===s.R32F||Z===s.RG16F||Z===s.RG32F||Z===s.RGBA16F||Z===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function _(A,S){let B;return A?S===null||S===ki||S===os?B=s.DEPTH24_STENCIL8:S===pi?B=s.DEPTH32F_STENCIL8:S===$s&&(B=s.DEPTH24_STENCIL8,Dt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===ki||S===os?B=s.DEPTH_COMPONENT24:S===pi?B=s.DEPTH_COMPONENT32F:S===$s&&(B=s.DEPTH_COMPONENT16),B}function E(A,S){return M(A)===!0||A.isFramebufferTexture&&A.minFilter!==Te&&A.minFilter!==ke?Math.log2(Math.max(S.width,S.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?S.mipmaps.length:1}function I(A){let S=new WeakRef(A);i.get(A).__ref=S,g.add(S),x.register(A,S,S)}function R(A){let S=i.get(A).__ref;S!==void 0&&(g.delete(S),x.unregister(S))}function D(A){F(A.target)}function O(A){k(A.target)}function F(A){A.removeEventListener("dispose",D),R(A),$(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&u.delete(A)}function k(A){A.removeEventListener("dispose",O),R(A),j(A)}function G(){for(let A of g){let S=A.deref();S!==void 0&&(S.isRenderTarget===!0?k(S):F(S))}g.clear(),u.clear()}function $(A){let S=i.get(A);if(S.__webglInit===void 0)return;let B=A.source,et=p.get(B);if(et){let Q=et[S.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&V(A),Object.keys(et).length===0&&p.delete(B)}i.remove(A)}function V(A){let S=i.get(A);s.deleteTexture(S.__webglTexture);let B=A.source,et=p.get(B);delete et[S.__cacheKey],a.memory.textures--}function j(A){let S=i.get(A);S.__depthDisposeCallback&&S.__depthDisposeCallback();let B=A.depthTexture;if(B&&B.renderTarget===A&&F(B),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(S.__webglFramebuffer[Q]))for(let lt=0;lt<S.__webglFramebuffer[Q].length;lt++)s.deleteFramebuffer(S.__webglFramebuffer[Q][lt]);else s.deleteFramebuffer(S.__webglFramebuffer[Q]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[Q])}else{if(Array.isArray(S.__webglFramebuffer))for(let Q=0;Q<S.__webglFramebuffer.length;Q++)s.deleteFramebuffer(S.__webglFramebuffer[Q]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let Q=0;Q<S.__webglColorRenderbuffer.length;Q++)S.__webglColorRenderbuffer[Q]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[Q]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let et=A.textures;for(let Q=0,lt=et.length;Q<lt;Q++){let ut=i.get(et[Q]);ut.__webglTexture&&(s.deleteTexture(ut.__webglTexture),a.memory.textures--),i.remove(et[Q])}i.remove(A)}let q=0;function tt(){q=0}function dt(){return q}function bt(A){q=A}function Xt(){let A=q;return A>=n.maxTextures&&Dt("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+n.maxTextures),q+=1,A}function Y(A){let S=[];return S.push(A.wrapS),S.push(A.wrapT),S.push(A.wrapR||0),S.push(A.magFilter),S.push(A.minFilter),S.push(A.anisotropy),S.push(A.internalFormat),S.push(A.format),S.push(A.type),S.push(A.generateMipmaps),S.push(A.mipmapsAutoUpdate),S.push(A.premultiplyAlpha),S.push(A.flipY),S.push(A.unpackAlignment),S.push(A.colorSpace),S.join()}function xt(A,S){let B=i.get(A);if(A.isVideoTexture&&Le(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&B.__version!==A.version){let et=A.image;if(et===null)Dt("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)Dt("WebGLRenderer: Texture marked for update but image is incomplete");else{at(B,A,S);return}}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,B.__webglTexture,s.TEXTURE0+S)}function Et(A,S){let B=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){at(B,A,S);return}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,B.__webglTexture,s.TEXTURE0+S)}function Nt(A,S){let B=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){at(B,A,S);return}e.bindTexture(s.TEXTURE_3D,B.__webglTexture,s.TEXTURE0+S)}function _t(A,S){let B=i.get(A);if(A.version>0&&B.__version!==A.version){wt(B,A,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,B.__webglTexture,s.TEXTURE0+S)}let Ut={[uo]:s.REPEAT,[Xi]:s.CLAMP_TO_EDGE,[fo]:s.MIRRORED_REPEAT},be={[Te]:s.NEAREST,[Xo]:s.NEAREST_MIPMAP_NEAREST,[mh]:s.NEAREST_MIPMAP_LINEAR,[ke]:s.LINEAR,[Xu]:s.LINEAR_MIPMAP_NEAREST,[as]:s.LINEAR_MIPMAP_LINEAR},Ft={[Ju]:s.NEVER,[wh]:s.ALWAYS,[Qu]:s.LESS,[Sh]:s.LEQUAL,[Ku]:s.EQUAL,[bh]:s.GEQUAL,[ju]:s.GREATER,[tf]:s.NOTEQUAL};function Kt(A,S){let B=S.magFilter,et=S.minFilter;if(S.type===pi&&S.format!==Yi&&S.format!==tn&&t.has("OES_texture_float_linear")===!1&&((B!==Te||et!==Te&&et!==Xo)&&$i("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),B=Te,et=et!==Te&&et!==ke&&S.mipmaps.length>0?Xo:Te),s.texParameteri(A,s.TEXTURE_WRAP_S,Ut[S.wrapS]),s.texParameteri(A,s.TEXTURE_WRAP_T,Ut[S.wrapT]),(A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY)&&s.texParameteri(A,s.TEXTURE_WRAP_R,Ut[S.wrapR]),s.texParameteri(A,s.TEXTURE_MAG_FILTER,be[B]),s.texParameteri(A,s.TEXTURE_MIN_FILTER,be[et]),S.compareFunction&&(s.texParameteri(A,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(A,s.TEXTURE_COMPARE_FUNC,Ft[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Te||S.minFilter!==mh&&S.minFilter!==as||S.type===pi&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let Q=t.get("EXT_texture_filter_anisotropic");s.texParameterf(A,Q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,n.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function de(A,S){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,S.addEventListener("dispose",D),I(S));let et=S.source,Q=p.get(et);Q===void 0&&(Q={},p.set(et,Q));let lt=Y(S);if(lt!==A.__cacheKey){Q[lt]===void 0&&(Q[lt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,B=!0),Q[lt].usedTimes++;let ut=Q[A.__cacheKey];ut!==void 0&&(Q[A.__cacheKey].usedTimes--,ut.usedTimes===0&&V(S)),A.__cacheKey=lt,A.__webglTexture=Q[lt].texture}return B}function K(A,S,B){return Math.floor(Math.floor(A/B)/S)}function ct(A,S,B,et){let lt=A.updateRanges;if(lt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,B,et,S.data);else{lt.sort((Tt,L)=>Tt.start-L.start);let ut=0;for(let Tt=1;Tt<lt.length;Tt++){let L=lt[ut],X=lt[Tt],it=L.start+L.count,rt=K(X.start,S.width,4),gt=K(L.start,S.width,4);X.start<=it+1&&rt===gt&&K(X.start+X.count-1,S.width,4)===rt?L.count=Math.max(L.count,X.start+X.count-L.start):(++ut,lt[ut]=X)}lt.length=ut+1;let Z=e.getParameter(s.UNPACK_ROW_LENGTH),J=e.getParameter(s.UNPACK_SKIP_PIXELS),ht=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let Tt=0,L=lt.length;Tt<L;Tt++){let X=lt[Tt],it=Math.floor(X.start/4),rt=Math.ceil(X.count/4),gt=it%S.width,vt=Math.floor(it/S.width),Bt=rt,nt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,gt),e.pixelStorei(s.UNPACK_SKIP_ROWS,vt),e.texSubImage2D(s.TEXTURE_2D,0,gt,vt,Bt,nt,B,et,S.data)}A.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,Z),e.pixelStorei(s.UNPACK_SKIP_PIXELS,J),e.pixelStorei(s.UNPACK_SKIP_ROWS,ht)}}function at(A,S,B){let et=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(et=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(et=s.TEXTURE_3D);let Q=de(A,S),lt=S.source;e.bindTexture(et,A.__webglTexture,s.TEXTURE0+B);let ut=i.get(lt);if(lt.version!==ut.__version||Q===!0){if(e.activeTexture(s.TEXTURE0+B),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let nt=ce.getPrimaries(ce.workingColorSpace),Yt=S.colorSpace===xn?null:ce.getPrimaries(S.colorSpace),It=S.colorSpace===xn||nt===Yt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,It)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let J=v(S.image,!1,n.maxTextureSize);J=Ot(S,J);let ht=r.convert(S.format,S.colorSpace),Tt=r.convert(S.type),L=b(S.internalFormat,ht,Tt,S.normalized,S.colorSpace,S.isVideoTexture);Kt(et,S);let X,it=S.mipmaps,rt=S.isVideoTexture!==!0,gt=ut.__version===void 0||Q===!0,vt=lt.dataReady,Bt=E(S,J);if(S.isDepthTexture)L=_(S.format===tn,S.type),gt&&(rt?e.texStorage2D(s.TEXTURE_2D,1,L,J.width,J.height):e.texImage2D(s.TEXTURE_2D,0,L,J.width,J.height,0,ht,Tt,null));else if(S.isDataTexture)if(it.length>0){rt&&gt&&e.texStorage2D(s.TEXTURE_2D,Bt,L,it[0].width,it[0].height);for(let nt=0,Yt=it.length;nt<Yt;nt++)X=it[nt],rt?vt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,X.width,X.height,ht,Tt,X.data):e.texImage2D(s.TEXTURE_2D,nt,L,X.width,X.height,0,ht,Tt,X.data);S.generateMipmaps=!1}else rt?(gt&&e.texStorage2D(s.TEXTURE_2D,Bt,L,J.width,J.height),vt&&ct(S,J,ht,Tt)):e.texImage2D(s.TEXTURE_2D,0,L,J.width,J.height,0,ht,Tt,J.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){rt&&gt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Bt,L,it[0].width,it[0].height,J.depth);for(let nt=0,Yt=it.length;nt<Yt;nt++)if(X=it[nt],S.format!==mi)if(ht!==null)if(rt){if(vt)if(S.layerUpdates.size>0){let It=Ph(X.width,X.height,S.format,S.type);for(let yt of S.layerUpdates){let Zt=X.data.subarray(yt*It/X.data.BYTES_PER_ELEMENT,(yt+1)*It/X.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,yt,X.width,X.height,1,ht,Zt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,X.width,X.height,J.depth,ht,X.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,nt,L,X.width,X.height,J.depth,0,X.data,0,0);else Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?vt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,X.width,X.height,J.depth,ht,Tt,X.data):e.texImage3D(s.TEXTURE_2D_ARRAY,nt,L,X.width,X.height,J.depth,0,ht,Tt,X.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{rt&&gt&&e.texStorage2D(s.TEXTURE_2D,Bt,L,it[0].width,it[0].height);for(let nt=0,Yt=it.length;nt<Yt;nt++)X=it[nt],S.format!==mi?ht!==null?rt?vt&&e.compressedTexSubImage2D(s.TEXTURE_2D,nt,0,0,X.width,X.height,ht,X.data):e.compressedTexImage2D(s.TEXTURE_2D,nt,L,X.width,X.height,0,X.data):Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?vt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,X.width,X.height,ht,Tt,X.data):e.texImage2D(s.TEXTURE_2D,nt,L,X.width,X.height,0,ht,Tt,X.data)}else if(S.isDataArrayTexture)if(rt){if(gt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Bt,L,J.width,J.height,J.depth),vt)if(S.layerUpdates.size>0){let nt=Ph(J.width,J.height,S.format,S.type);for(let Yt of S.layerUpdates){let It=J.data.subarray(Yt*nt/J.data.BYTES_PER_ELEMENT,(Yt+1)*nt/J.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Yt,J.width,J.height,1,ht,Tt,It)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,ht,Tt,J.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,L,J.width,J.height,J.depth,0,ht,Tt,J.data);else if(S.isData3DTexture)rt?(gt&&e.texStorage3D(s.TEXTURE_3D,Bt,L,J.width,J.height,J.depth),vt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,ht,Tt,J.data)):e.texImage3D(s.TEXTURE_3D,0,L,J.width,J.height,J.depth,0,ht,Tt,J.data);else if(S.isFramebufferTexture){if(gt)if(rt)e.texStorage2D(s.TEXTURE_2D,Bt,L,J.width,J.height);else{let nt=J.width,Yt=J.height;for(let It=0;It<Bt;It++)e.texImage2D(s.TEXTURE_2D,It,L,nt,Yt,0,ht,Tt,null),nt>>=1,Yt>>=1}}else if(S.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let nt=s.canvas;if(nt.getAttribute("content")!=="drawable"&&nt.setAttribute("content","drawable"),J.hasAttribute("drawable")||J.setAttribute("drawable",""),J.parentNode!==nt){nt.appendChild(J),u.add(S),nt.onpaint=Zt=>{let Fe=Zt.changedElements;for(let Ci of u)Fe.includes(Ci.image)&&(Ci.needsUpdate=!0)},nt.requestPaint();return}let Yt;try{Yt=nt.getElementImageDefaultSize(J)}catch(Zt){if(Zt.name!=="InvalidStateError")throw Zt;nt.requestPaint();return}let It=Math.ceil(Yt.width),yt=Math.ceil(Yt.height);if(It===0||yt===0)return;(gt||A.__width!==It||A.__height!==yt)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,It,yt,0,s.RGBA,s.UNSIGNED_BYTE,null),A.__width=It,A.__height=yt),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,J,{width:It,height:yt}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(it.length>0){if(rt&&gt){let nt=Wt(it[0]);e.texStorage2D(s.TEXTURE_2D,Bt,L,nt.width,nt.height)}for(let nt=0,Yt=it.length;nt<Yt;nt++)X=it[nt],rt?vt&&e.texSubImage2D(s.TEXTURE_2D,nt,0,0,ht,Tt,X):e.texImage2D(s.TEXTURE_2D,nt,L,ht,Tt,X);S.generateMipmaps=!1}else if(rt){if(gt){let nt=Wt(J);e.texStorage2D(s.TEXTURE_2D,Bt,L,nt.width,nt.height)}vt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ht,Tt,J)}else e.texImage2D(s.TEXTURE_2D,0,L,ht,Tt,J);M(S)&&S.mipmapsAutoUpdate===!0&&y(et),ut.__version=lt.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function wt(A,S,B){if(S.image.length!==6)return;let et=de(A,S),Q=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,A.__webglTexture,s.TEXTURE0+B);let lt=i.get(Q);if(Q.version!==lt.__version||et===!0){e.activeTexture(s.TEXTURE0+B);let ut=ce.getPrimaries(ce.workingColorSpace),Z=S.colorSpace===xn?null:ce.getPrimaries(S.colorSpace),J=S.colorSpace===xn||ut===Z?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);let ht=S.isCompressedTexture||S.image[0].isCompressedTexture,Tt=S.image[0]&&S.image[0].isDataTexture,L=[];for(let yt=0;yt<6;yt++)!ht&&!Tt?L[yt]=v(S.image[yt],!0,n.maxCubemapSize):L[yt]=Tt?S.image[yt].image:S.image[yt],L[yt]=Ot(S,L[yt]);let X=L[0],it=r.convert(S.format,S.colorSpace),rt=r.convert(S.type),gt=b(S.internalFormat,it,rt,S.normalized,S.colorSpace),vt=S.isVideoTexture!==!0,Bt=lt.__version===void 0||et===!0,nt=Q.dataReady,Yt=E(S,X);Kt(s.TEXTURE_CUBE_MAP,S);let It;if(S.isDepthTexture){if(gt=_(S.format===tn,S.type),Bt)if(vt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,gt,X.width,X.height);else for(let yt=0;yt<6;yt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,gt,X.width,X.height,0,it,rt,null)}else if(ht){vt&&Bt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Yt,gt,X.width,X.height);for(let yt=0;yt<6;yt++){It=L[yt].mipmaps;for(let Zt=0;Zt<It.length;Zt++){let Fe=It[Zt];S.format!==mi?it!==null?vt?nt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,0,0,Fe.width,Fe.height,it,Fe.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,gt,Fe.width,Fe.height,0,Fe.data):Dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,0,0,Fe.width,Fe.height,it,rt,Fe.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,gt,Fe.width,Fe.height,0,it,rt,Fe.data)}}}else{if(It=S.mipmaps,vt&&Bt){It.length>0&&Yt++;let yt=Wt(L[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Yt,gt,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(Tt){vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,L[yt].width,L[yt].height,it,rt,L[yt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,gt,L[yt].width,L[yt].height,0,it,rt,L[yt].data);for(let Zt=0;Zt<It.length;Zt++){let Ci=It[Zt].image[yt].image;vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,0,0,Ci.width,Ci.height,it,rt,Ci.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,gt,Ci.width,Ci.height,0,it,rt,Ci.data)}}else{vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,it,rt,L[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,gt,it,rt,L[yt]);for(let Zt=0;Zt<It.length;Zt++){let Fe=It[Zt];vt?nt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,0,0,it,rt,Fe.image[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,gt,it,rt,Fe.image[yt])}}}M(S)&&S.mipmapsAutoUpdate===!0&&y(s.TEXTURE_CUBE_MAP),lt.__version=Q.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function mt(A,S,B,et,Q,lt){let ut=r.convert(B.format,B.colorSpace),Z=r.convert(B.type),J=b(B.internalFormat,ut,Z,B.normalized,B.colorSpace),ht=i.get(S),Tt=i.get(B);if(Tt.__renderTarget=S,!ht.__hasExternalTextures){let L=Math.max(1,S.width>>lt),X=Math.max(1,S.height>>lt);Q===s.TEXTURE_3D||Q===s.TEXTURE_2D_ARRAY?e.texImage3D(Q,lt,J,L,X,S.depth,0,ut,Z,null):e.texImage2D(Q,lt,J,L,X,0,ut,Z,null)}e.bindFramebuffer(s.FRAMEBUFFER,A),ot(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,et,Q,Tt.__webglTexture,0,ye(S)):(Q===s.TEXTURE_2D||Q>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,et,Q,Tt.__webglTexture,lt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function $t(A,S,B){if(s.bindRenderbuffer(s.RENDERBUFFER,A),S.depthBuffer){let et=S.depthTexture,Q=et&&et.isDepthTexture?et.type:null,lt=_(S.stencilBuffer,Q),ut=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ot(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ye(S),lt,S.width,S.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,ye(S),lt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,lt,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,A)}else{let et=S.textures;for(let Q=0;Q<et.length;Q++){let lt=et[Q],ut=r.convert(lt.format,lt.colorSpace),Z=r.convert(lt.type),J=b(lt.internalFormat,ut,Z,lt.normalized,lt.colorSpace);ot(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ye(S),J,S.width,S.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,ye(S),J,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,J,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Lt(A,S,B){let et=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,A),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=i.get(S.depthTexture);Q.__renderTarget=S;let lt=et?S.depthTexture.image[0]:S.depthTexture.image;(!Q.__webglTexture||lt.width!==S.width||lt.height!==S.height)&&(lt.width=S.width,lt.height=S.height,S.depthTexture.needsUpdate=!0),et?_t(S.depthTexture,0):xt(S.depthTexture,0);let ut=Q.__webglTexture,Z=ye(S),J=et?s.TEXTURE_CUBE_MAP_POSITIVE_X+B:s.TEXTURE_2D,ht=S.depthTexture.format===tn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===Yi)ot(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ht,J,ut,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,ht,J,ut,0);else if(S.depthTexture.format===tn)ot(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ht,J,ut,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,ht,J,ut,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function jt(A){let S=i.get(A),B=A.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==A.depthTexture){let et=A.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),et){let Q=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,et.removeEventListener("dispose",Q)};et.addEventListener("dispose",Q),S.__depthDisposeCallback=Q}S.__boundDepthTexture=et}if(A.depthTexture&&!S.__autoAllocateDepthBuffer)if(B)for(let et=0;et<6;et++)Lt(S.__webglFramebuffer[et],A,et);else A.texture.mipmaps.length>0?Lt(S.__webglFramebuffer[0],A,0):Lt(S.__webglFramebuffer,A,0);else if(B){S.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[et]),S.__webglDepthbuffer[et]===void 0)S.__webglDepthbuffer[et]=s.createRenderbuffer(),$t(S.__webglDepthbuffer[et],A,!1);else{let Q=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,lt=S.__webglDepthbuffer[et];s.bindRenderbuffer(s.RENDERBUFFER,lt),s.framebufferRenderbuffer(s.FRAMEBUFFER,Q,s.RENDERBUFFER,lt)}}else if(A.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),$t(S.__webglDepthbuffer,A,!1);else{let Q=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,lt=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,lt),s.framebufferRenderbuffer(s.FRAMEBUFFER,Q,s.RENDERBUFFER,lt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function oe(A,S,B){let et=i.get(A);S!==void 0&&mt(et.__webglFramebuffer,A,A.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),B!==void 0&&jt(A)}function xe(A){let S=A.texture,B=i.get(A),et=i.get(S);A.addEventListener("dispose",O),I(A);let Q=A.textures,lt=A.isWebGLCubeRenderTarget===!0,ut=Q.length>1;if(ut||(et.__webglTexture===void 0&&(et.__webglTexture=s.createTexture()),et.__version=S.version,a.memory.textures++),lt){B.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(S.mipmaps.length>0){B.__webglFramebuffer[Z]=[];for(let J=0;J<S.mipmaps.length;J++)B.__webglFramebuffer[Z][J]=s.createFramebuffer()}else B.__webglFramebuffer[Z]=s.createFramebuffer()}else{if(S.mipmaps.length>0){B.__webglFramebuffer=[];for(let Z=0;Z<S.mipmaps.length;Z++)B.__webglFramebuffer[Z]=s.createFramebuffer()}else B.__webglFramebuffer=s.createFramebuffer();if(ut)for(let Z=0,J=Q.length;Z<J;Z++){let ht=i.get(Q[Z]);ht.__webglTexture===void 0&&(ht.__webglTexture=s.createTexture(),a.memory.textures++)}if(A.samples>0&&ot(A)===!1){B.__webglMultisampledFramebuffer=s.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let Z=0;Z<Q.length;Z++){let J=Q[Z];B.__webglColorRenderbuffer[Z]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,B.__webglColorRenderbuffer[Z]);let ht=r.convert(J.format,J.colorSpace),Tt=r.convert(J.type),L=b(J.internalFormat,ht,Tt,J.normalized,J.colorSpace,A.isXRRenderTarget===!0),X=ye(A);s.renderbufferStorageMultisample(s.RENDERBUFFER,X,L,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Z,s.RENDERBUFFER,B.__webglColorRenderbuffer[Z])}s.bindRenderbuffer(s.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=s.createRenderbuffer(),$t(B.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(lt){e.bindTexture(s.TEXTURE_CUBE_MAP,et.__webglTexture),Kt(s.TEXTURE_CUBE_MAP,S);for(let Z=0;Z<6;Z++)if(S.mipmaps.length>0)for(let J=0;J<S.mipmaps.length;J++)mt(B.__webglFramebuffer[Z][J],A,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,J);else mt(B.__webglFramebuffer[Z],A,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);M(S)?y(s.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(ut){for(let Z=0,J=Q.length;Z<J;Z++){let ht=Q[Z],Tt=i.get(ht),L=s.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(L=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(L,Tt.__webglTexture),Kt(L,ht),mt(B.__webglFramebuffer,A,ht,s.COLOR_ATTACHMENT0+Z,L,0),M(ht)&&y(L)}e.unbindTexture()}else{let Z=s.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(Z=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Z,et.__webglTexture),Kt(Z,S),S.mipmaps.length>0)for(let J=0;J<S.mipmaps.length;J++)mt(B.__webglFramebuffer[J],A,S,s.COLOR_ATTACHMENT0,Z,J);else mt(B.__webglFramebuffer,A,S,s.COLOR_ATTACHMENT0,Z,0);M(S)?y(Z):S.mipmaps.length>0&&s.texParameteri(Z,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}A.depthBuffer&&jt(A)}function U(A){let S=A.textures;for(let B=0,et=S.length;B<et;B++){let Q=S[B];if(M(Q)&&Q.mipmapsAutoUpdate===!0){let lt=T(A),ut=i.get(Q).__webglTexture;e.bindTexture(lt,ut),y(lt),e.unbindTexture()}}}let Ue=[];function te(A){if(A.samples>0){if(ot(A)===!1){let S=A.textures,B=A.width,et=A.height,Q=s.COLOR_BUFFER_BIT,lt=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=i.get(A),Z=S.length>1;if(Z)for(let ht=0;ht<S.length;ht++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ht,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ht,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let ht=0;ht<S.length;ht++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=s.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=s.STENCIL_BUFFER_BIT)),Z){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[ht]);let Tt=i.get(S[ht]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Tt,0)}s.blitFramebuffer(0,0,B,et,0,0,B,et,Q,s.NEAREST),l===!0&&(Ue.length=0,Ue.push(s.COLOR_ATTACHMENT0+ht),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&Ue.push(lt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ue))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Z)for(let ht=0;ht<S.length;ht++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ht,s.RENDERBUFFER,ut.__webglColorRenderbuffer[ht]);let Tt=i.get(S[ht]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ht,s.TEXTURE_2D,Tt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let S=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function ye(A){return Math.min(n.maxSamples,A.samples)}function ot(A){let S=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Le(A){let S=a.render.frame;h.get(A)!==S&&(h.set(A,S),A.update())}function Ot(A,S){let B=A.colorSpace,et=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==vr&&B!==xn&&(ce.getTransfer(B)===ve?(et!==mi||Q!==fi)&&Dt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):kt("WebGLTextures: Unsupported texture color space:",B)),S}function Wt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=Xt,this.resetTextureUnits=tt,this.getTextureUnits=dt,this.setTextureUnits=bt,this.setTexture2D=xt,this.setTexture2DArray=Et,this.setTexture3D=Nt,this.setTextureCube=_t,this.rebindTextures=oe,this.setupRenderTarget=xe,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=te,this.setupDepthRenderbuffer=jt,this.setupFrameBufferTexture=mt,this.useMultisampledRTT=ot,this.dispose=G}function P_(s,t){function e(i,n=xn){let r,a=ce.getTransfer(n);if(i===fi)return s.UNSIGNED_BYTE;if(i===Yo)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Zo)return s.UNSIGNED_SHORT_5_5_5_1;if(i===_h)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===vh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===gh)return s.BYTE;if(i===xh)return s.SHORT;if(i===$s)return s.UNSIGNED_SHORT;if(i===$o)return s.INT;if(i===ki)return s.UNSIGNED_INT;if(i===pi)return s.FLOAT;if(i===Bi)return s.HALF_FLOAT;if(i===yh)return s.ALPHA;if(i===Mh)return s.RGB;if(i===mi)return s.RGBA;if(i===Yi)return s.DEPTH_COMPONENT;if(i===tn)return s.DEPTH_STENCIL;if(i===Ys)return s.RED;if(i===Jo)return s.RED_INTEGER;if(i===On)return s.RG;if(i===Qo)return s.RG_INTEGER;if(i===Ko)return s.RGBA_INTEGER;if(i===sa||i===ra||i===aa||i===oa)if(a===ve)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===sa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===aa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===sa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ra)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===aa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===oa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===jo||i===tl||i===el||i===il)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===jo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===tl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===el)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===il)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===nl||i===sl||i===rl||i===al||i===ol||i===la||i===ll)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===nl||i===sl)return a===ve?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===rl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===al)return r.COMPRESSED_R11_EAC;if(i===ol)return r.COMPRESSED_SIGNED_R11_EAC;if(i===la)return r.COMPRESSED_RG11_EAC;if(i===ll)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===cl||i===hl||i===dl||i===ul||i===fl||i===pl||i===ml||i===gl||i===xl||i===_l||i===vl||i===yl||i===Ml||i===Sl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===cl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===hl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===dl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ul)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===fl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===pl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ml)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===gl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===xl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===_l)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===vl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===yl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ml)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Sl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===bl||i===wl||i===El)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===bl)return a===ve?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===wl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===El)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Tl||i===Al||i===ca||i===Rl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Tl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Al)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ca)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Rl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===os?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var D_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,N_=`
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

}`,$h=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Dr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new ii({vertexShader:D_,fragmentShader:N_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ne(new ui(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Yh=class extends Zi{constructor(t,e){super();let i=this,n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,g=null,x=typeof XRWebGLBinding<"u",m=new $h,f={},v=e.getContextAttributes(),M=null,y=null,T=[],b=[],_=new st,E=null,I=null,R=new ti;R.viewport=new ue;let D=new ti;D.viewport=new ue;let O=[R,D],F=new Wo,k=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let xt=T[Y];return xt===void 0&&(xt=new Bs,T[Y]=xt),xt.getTargetRaySpace()},this.getControllerGrip=function(Y){let xt=T[Y];return xt===void 0&&(xt=new Bs,T[Y]=xt),xt.getGripSpace()},this.getHand=function(Y){let xt=T[Y];return xt===void 0&&(xt=new Bs,T[Y]=xt),xt.getHandSpace()};function $(Y){let xt=b.indexOf(Y.inputSource);if(xt===-1)return;let Et=T[xt];Et!==void 0&&(Et.update(Y.inputSource,Y.frame,c||a),Et.dispatchEvent({type:Y.type,data:Y.inputSource}))}function V(){n.removeEventListener("select",$),n.removeEventListener("selectstart",$),n.removeEventListener("selectend",$),n.removeEventListener("squeeze",$),n.removeEventListener("squeezestart",$),n.removeEventListener("squeezeend",$),n.removeEventListener("end",V),n.removeEventListener("inputsourceschange",j);for(let Y=0;Y<T.length;Y++){let xt=b[Y];xt!==null&&(b[Y]=null,T[Y].disconnect(xt))}k=null,G=null,m.reset();for(let Y in f)delete f[Y];if(t.setRenderTarget(M),p=null,d=null,u=null,n=null,y=null,Xt.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(_.width,_.height,!1),I!==null){let Y=I.camera;Y.fov=I.fov,Y.zoom=I.zoom,Y.updateProjectionMatrix(),I=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&Dt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&Dt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return g},this.getSession=function(){return n},this.setSession=async function(Y){if(n=Y,n!==null){if(M=t.getRenderTarget(),n.addEventListener("select",$),n.addEventListener("selectstart",$),n.addEventListener("selectend",$),n.addEventListener("squeeze",$),n.addEventListener("squeezestart",$),n.addEventListener("squeezeend",$),n.addEventListener("end",V),n.addEventListener("inputsourceschange",j),v.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Et=null,Nt=null,_t=null;v.depth&&(_t=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Et=v.stencil?tn:Yi,Nt=v.stencil?os:ki);let Ut={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ut),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new _i(d.textureWidth,d.textureHeight,{format:mi,type:fi,depthTexture:new fn(d.textureWidth,d.textureHeight,Nt,void 0,void 0,void 0,void 0,void 0,void 0,Et),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Et={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(n,e,Et),n.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),y=new _i(p.framebufferWidth,p.framebufferHeight,{format:mi,type:fi,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Xt.setContext(n),Xt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function j(Y){for(let xt=0;xt<Y.removed.length;xt++){let Et=Y.removed[xt],Nt=b.indexOf(Et);Nt>=0&&(b[Nt]=null,T[Nt].disconnect(Et))}for(let xt=0;xt<Y.added.length;xt++){let Et=Y.added[xt],Nt=b.indexOf(Et);if(Nt===-1){for(let Ut=0;Ut<T.length;Ut++)if(Ut>=b.length){b.push(Et),Nt=Ut;break}else if(b[Ut]===null){b[Ut]=Et,Nt=Ut;break}if(Nt===-1)break}let _t=T[Nt];_t&&_t.connect(Et)}}function q(Y,xt){xt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(xt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(n===null)return;let xt=Y.near,Et=Y.far;m.texture!==null&&(m.depthNear>0&&(xt=m.depthNear),m.depthFar>0&&(Et=m.depthFar)),F.near=D.near=R.near=xt,F.far=D.far=R.far=Et,(k!==F.near||G!==F.far)&&(n.updateRenderState({depthNear:F.near,depthFar:F.far}),k=F.near,G=F.far),F.layers.mask=Y.layers.mask|6,R.layers.mask=F.layers.mask&-5,D.layers.mask=F.layers.mask&-3;let Nt=Y.parent,_t=F.cameras;q(F,Nt);for(let Ut=0;Ut<_t.length;Ut++)q(_t[Ut],Nt);F.projectionMatrix.copy(R.projectionMatrix),F.projectionMatrixInverse.copy(R.projectionMatrixInverse),I===null&&Y.isPerspectiveCamera&&(I={camera:Y,fov:Y.fov,zoom:Y.zoom}),tt(Y,F,Nt)};function tt(Y,xt,Et){Et===null?Y.matrix.copy(xt.matrixWorld):(Y.matrix.copy(Et.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(xt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(xt.projectionMatrix),Y.projectionMatrixInverse.copy(xt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=mo*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(F)},this.getCameraTexture=function(Y){return f[Y]};let dt=null;function bt(Y,xt){if(h=xt.getViewerPose(c||a),g=xt,h!==null){let Et=h.views;p!==null&&(t.setRenderTargetFramebuffer(y,p.framebuffer),t.setRenderTarget(y));let Nt=!1;Et.length!==F.cameras.length&&(F.cameras.length=0,Nt=!0);for(let Ft=0;Ft<Et.length;Ft++){let Kt=Et[Ft],de=null;if(p!==null)de=p.getViewport(Kt);else{let ct=u.getViewSubImage(d,Kt);de=ct.viewport,Ft===0&&(t.setRenderTargetTextures(y,ct.colorTexture,ct.depthStencilTexture),t.setRenderTarget(y))}let K=O[Ft];K===void 0&&(K=new ti,K.layers.enable(Ft),K.viewport=new ue,O[Ft]=K),K.matrix.fromArray(Kt.transform.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale),K.projectionMatrix.fromArray(Kt.projectionMatrix),K.projectionMatrixInverse.copy(K.projectionMatrix).invert(),K.viewport.set(de.x,de.y,de.width,de.height),Ft===0&&(F.matrix.copy(K.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),Nt===!0&&F.cameras.push(K)}let _t=n.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let Ft=u.getDepthInformation(Et[0]);Ft&&Ft.isValid&&Ft.texture&&m.init(Ft,n.renderState)}if(_t&&_t.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let Ft=0;Ft<Et.length;Ft++){let Kt=Et[Ft].camera;if(Kt){let de=f[Kt];de||(de=new Dr,f[Kt]=de);let K=u.getCameraImage(Kt);de.sourceTexture=K}}}}for(let Et=0;Et<T.length;Et++){let Nt=b[Et],_t=T[Et];Nt!==null&&_t!==void 0&&_t.update(Nt,xt,c||a)}dt&&dt(Y,xt),xt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:xt}),g=null}let Xt=new Ff;Xt.setAnimationLoop(bt),this.setAnimationLoop=function(Y){dt=Y},this.dispose=function(){}}},U_=new qt,Xf=new Vt;Xf.set(-1,0,0,0,1,0,0,0,1);function F_(s,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function i(m,f){f.color.getRGB(m.fogColor.value,Ch(s)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function n(m,f,v,M,y){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(m,f):f.isMeshLambertMaterial?(r(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(m,f),u(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,y)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),x(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?l(m,f,v,M):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Ze&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Ze&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let v=t.get(f),M=v.envMap,y=v.envMapRotation;M&&(m.envMap.value=M,m.envMapRotation.value.setFromMatrix4(U_.makeRotationFromEuler(y)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Xf),m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,v,M){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*v,m.scale.value=M*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function u(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,v){m.ior.value=f.ior,f.diffuseRoughness>0&&(m.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=f.diffuseRoughnessMap,e(f.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Ze&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.retroreflectivity>0&&(m.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function x(m,f){let v=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function O_(s,t,e,i){let n={},r={};function a(v,M){let y=M.program;i.uniformBlockBinding(v,y,n[v.id])}function o(v,M){let y=n[v.id];y===void 0&&(g(v),y=l(v),n[v.id]=y,v.addEventListener("dispose",m));let T=M.program;i.updateUBOMapping(v,T);let b=t.render.frame;r[v.id]!==b&&(c(v),r[v.id]=b)}function l(v){let M=s.createBuffer(),y=v.__size,T=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,y,T),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(v){let M=n[v.id],y=v.uniforms,T=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let b=0,_=y.length;b<_;b++){let E=y[b];if(Array.isArray(E))for(let I=0,R=E.length;I<R;I++)h(E[I],b,I,T);else h(E,b,0,T)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(v,M,y,T){if(d(v,M,y,T)===!0){let b=v.__offset,_=v.value;if(Array.isArray(_)){let E=0;for(let I=0;I<_.length;I++){let R=_[I],D=x(R,!0);u(R,v.__data,E),E+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,v.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,b,v.__data)}}function u(v,M,y){typeof v=="number"||typeof v=="boolean"?M[y]=v:v.isMatrix3?(M[y]=v.elements[0],M[y+1]=v.elements[1],M[y+2]=v.elements[2],M[y+3]=0,M[y+4]=v.elements[3],M[y+5]=v.elements[4],M[y+6]=v.elements[5],M[y+7]=0,M[y+8]=v.elements[6],M[y+9]=v.elements[7],M[y+10]=v.elements[8],M[y+11]=0):ArrayBuffer.isView(v)?M.set(v.subarray(0,M.length-y),y):v.toArray(M,y)}function d(v,M,y,T){let b=v.value,_=M+"_"+y;if(Array.isArray(b)){T[_]===void 0&&(T[_]=[]);let E=T[_],I=!1;for(let R=0;R<b.length;R++)p(b[R],E,R)===!0&&(I=!0);return I}return p(b,T,_)}function p(v,M,y){if(M[y]===void 0)return typeof v=="number"||typeof v=="boolean"?M[y]=v:ArrayBuffer.isView(v)?M[y]=v.slice():M[y]=v.clone(),!0;{let T=M[y];if(typeof v=="number"||typeof v=="boolean"){if(T!==v)return M[y]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(T.equals(v)===!1)return T.copy(v),!0}}return!1}function g(v){let M=v.uniforms,y=0,T=16;for(let _=0,E=M.length;_<E;_++){let I=Array.isArray(M[_])?M[_]:[M[_]];for(let R=0,D=I.length;R<D;R++){let O=I[R],F=Array.isArray(O.value)?O.value:[O.value],k=Array.isArray(M[_])||Array.isArray(O.value),G=y;for(let V=0,j=F.length;V<j;V++){let q=F[V],tt=x(q,k),dt=y%T,bt=dt%tt.boundary,Xt=dt+bt;y+=bt,Xt!==0&&T-Xt<tt.storage&&(y+=T-Xt),V===0&&(G=y),y+=tt.storage}let $=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new $((y-G)/Float32Array.BYTES_PER_ELEMENT),O.__offset=G}}let b=y%T;return b>0&&(y+=T-b),v.__size=y,v.__cache={},this}function x(v,M){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=16,y.storage=48):v.isMatrix4?(y.boundary=16,y.storage=64):v.isTexture?Dt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(y.boundary=16,y.storage=v.byteLength):Dt("WebGLRenderer: Unsupported uniform value type.",v),M===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(v){let M=v.target;M.removeEventListener("dispose",m),s.deleteBuffer(n[M.id]),delete n[M.id],delete r[M.id]}function f(){for(let v in n)s.deleteBuffer(n[v]);n={},r={}}return{bind:a,update:o,dispose:f}}var k_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),en=null;function B_(){return en===null&&(en=new Qi(k_,16,16,On,Bi),en.name="DFG_LUT",en.minFilter=ke,en.magFilter=ke,en.wrapS=Xi,en.wrapT=Xi,en.generateMipmaps=!1,en.needsUpdate=!0),en}var Fl=class{constructor(t={}){let{canvas:e=nf(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:p=fi}=t;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let x=p,m=new Set([Ko,Qo,Jo]),f=new Set([fi,ki,$s,os,Yo,Zo]),v=new Uint32Array(4),M=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},T=null,b=null,_=[],E=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ji,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,D=!1,O=null,F=null,k=null,G=null;this._outputColorSpace=Xe;let $=0,V=0,j=null,q=-1,tt=null,dt=new ue,bt=new ue,Xt=null,Y=new Gt(0),xt=0,Et=e.width,Nt=e.height,_t=1,Ut=null,be=null,Ft=new ue(0,0,Et,Nt),Kt=new ue(0,0,Et,Nt),de=!1,K=new In,ct=new vo,at=!1,wt=!1,mt=new qt,$t=new P,Lt=new ue,jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},oe=!1;function xe(){return j===null?_t:1}let U=i;function Ue(w,N){return e.getContext(w,N)}let te,ye,ot,Le,Ot,Wt,A,S,B,et,Q,lt,ut,Z,J,ht,Tt,L,X,it,rt,gt,vt;try{let w={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Yt,!1),e.addEventListener("webglcontextrestored",It,!1),e.addEventListener("webglcontextcreationerror",yt,!1),U===null){let N="webgl2";if(U=Ue(N,w),U===null)throw Ue(N)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Bt()}catch(w){throw e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",It,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),kt("WebGLRenderer: "+w.message),w}function Bt(){te=new Jx(U),te.init(),rt=new P_(U,te),ye=new Bx(U,te,t,rt),ot=new I_(U,te),ye.reversedDepthBuffer&&d&&ot.buffers.depth.setReversed(!0),F=U.createFramebuffer(),k=U.createFramebuffer(),G=U.createFramebuffer(),Le=new jx(U),Ot=new g_,Wt=new L_(U,te,ot,Ot,ye,rt,Le),A=new Zx(R),S=new K0(U),gt=new Ox(U,S),B=new Qx(U,S,Le,gt),et=new e1(U,B,S,gt,Le),L=new t1(U,ye,Wt),J=new zx(Ot),Q=new m_(R,A,te,ye,gt,J),lt=new F_(R,Ot),ut=new __,Z=new w_(te),Tt=new Fx(R,A,ot,et,g,l),ht=new C_(R,et,ye),vt=new O_(U,Le,ye,ot),X=new kx(U,te,Le),it=new Kx(U,te,Le),Le.programs=Q.programs,R.capabilities=ye,R.extensions=te,R.properties=Ot,R.renderLists=ut,R.shadowMap=ht,R.state=ot,R.info=Le}x!==fi&&(I=new n1(x,e.width,e.height,o,n,r));let nt=new Yh(R,U);this.xr=nt,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let w=te.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=te.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(w){w===void 0||w===_t||(_t=w,this.setSize(Et,Nt,!1))},this.getSize=function(w){return w.set(Et,Nt)},this.setSize=function(w,N,W=!0){if(nt.isPresenting){Dt("WebGLRenderer: Can't change size while VR device is presenting.");return}Et=w,Nt=N,e.width=Math.floor(w*_t),e.height=Math.floor(N*_t),W===!0&&(e.style.width=w+"px",e.style.height=N+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,w,N)},this.getDrawingBufferSize=function(w){return w.set(Et*_t,Nt*_t).floor()},this.setDrawingBufferSize=function(w,N,W){Et=w,Nt=N,_t=W,e.width=Math.floor(w*W),e.height=Math.floor(N*W),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,w,N)},this.setEffects=function(w){if(x===fi){kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let N=0;N<w.length;N++)if(w[N].isOutputPass===!0){Dt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(dt)},this.getViewport=function(w){return w.copy(Ft)},this.setViewport=function(w,N,W,z){w.isVector4?Ft.set(w.x,w.y,w.z,w.w):Ft.set(w,N,W,z),ot.viewport(dt.copy(Ft).multiplyScalar(xe()).round())},this.getScissor=function(w){return w.copy(Kt)},this.setScissor=function(w,N,W,z){w.isVector4?Kt.set(w.x,w.y,w.z,w.w):Kt.set(w,N,W,z),ot.scissor(bt.copy(Kt).multiplyScalar(xe()).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(w){ot.setScissorTest(de=w)},this.setOpaqueSort=function(w){Ut=w},this.setTransparentSort=function(w){be=w},this.getClearColor=function(w){return w.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor(...arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha(...arguments)},this.clear=function(w=!0,N=!0,W=!0){let z=0;if(w){let H=!1;if(j!==null){let ft=j.texture.format;H=m.has(ft)}if(H){let ft=j.texture.type,At=f.has(ft),pt=Tt.getClearColor(),St=Tt.getClearAlpha(),Pt=pt.r,Ht=pt.g,le=pt.b;At?(v[0]=Pt,v[1]=Ht,v[2]=le,v[3]=St,U.clearBufferuiv(U.COLOR,0,v)):(M[0]=Pt,M[1]=Ht,M[2]=le,M[3]=St,U.clearBufferiv(U.COLOR,0,M))}else z|=U.COLOR_BUFFER_BIT}N&&(z|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(z|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&U.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),O=w},this.dispose=function(){e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",It,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),I!==null&&I.dispose(),Tt.dispose(),ut.dispose(),Z.dispose(),Wt.dispose(),Ot.dispose(),A.dispose(),et.dispose(),B.dispose(),gt.dispose(),vt.dispose(),Q.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Md),nt.removeEventListener("sessionend",Sd),Gn.stop()};function Yt(w){w.preventDefault(),Th("WebGLRenderer: Context Lost."),D=!0}function It(){Th("WebGLRenderer: Context Restored."),D=!1;let w=Le.autoReset,N=ht.enabled,W=ht.autoUpdate,z=ht.needsUpdate,H=ht.type;Bt(),Le.autoReset=w,ht.enabled=N,ht.autoUpdate=W,ht.needsUpdate=z,ht.type=H}function yt(w){kt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Zt(w){let N=w.target;N.removeEventListener("dispose",Zt),Fe(N)}function Fe(w){Ci(w),Ot.remove(w)}function Ci(w){let N=Ot.get(w).programs;N!==void 0&&(N.forEach(function(W){Q.releaseProgram(W)}),(w.isShaderMaterial||w.isNodeMaterial)&&Q.releaseShaderCache(w))}this.renderBufferDirect=function(w,N,W,z,H,ft){N===null&&(N=jt);let At=H.isMesh&&H.matrixWorld.determinantAffine()<0,pt=Np(w,N,W,z,H);ot.setMaterial(z,At);let St=W.index,Pt=1;if(z.wireframe===!0){if(St=B.getWireframeAttribute(W),St===void 0)return;Pt=2}let Ht=W.drawRange,le=W.attributes.position,Ct=Ht.start*Pt,ee=(Ht.start+Ht.count)*Pt;ft!==null&&(Ct=Math.max(Ct,ft.start*Pt),ee=Math.min(ee,(ft.start+ft.count)*Pt)),St!==null?(Ct=Math.max(Ct,0),ee=Math.min(ee,St.count)):le!=null&&(Ct=Math.max(Ct,0),ee=Math.min(ee,le.count));let Pe=ee-Ct;if(Pe<0||Pe===1/0)return;gt.setup(H,z,pt,W,St);let Se,Me=X;if(St!==null&&(Se=S.get(St),Me=it,Me.setIndex(Se)),H.isMesh)z.wireframe===!0?(ot.setLineWidth(z.wireframeLinewidth*xe()),Me.setMode(U.LINES)):Me.setMode(U.TRIANGLES);else if(H.isLine){let Je=z.linewidth;Je===void 0&&(Je=1),ot.setLineWidth(Je*xe()),H.isLineSegments?Me.setMode(U.LINES):H.isLineLoop?Me.setMode(U.LINE_LOOP):Me.setMode(U.LINE_STRIP)}else H.isPoints?Me.setMode(U.POINTS):H.isSprite&&Me.setMode(U.TRIANGLES);if(H.isBatchedMesh)if(te.get("WEBGL_multi_draw"))Me.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Je=H._multiDrawStarts,Rt=H._multiDrawCounts,li=H._multiDrawCount,_e=St?S.get(St).bytesPerElement:1,Wn=Ot.get(z).currentProgram.getUniforms();for(let Qe=0;Qe<li;Qe++)Wn.setValue(U,"_gl_DrawID",Qe),Me.render(Je[Qe]/_e,Rt[Qe])}else if(H.isInstancedMesh)Me.renderInstances(Ct,Pe,H.count);else if(W.isInstancedBufferGeometry){let Je=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Rt=Math.min(W.instanceCount,Je);Me.renderInstances(Ct,Pe,Rt)}else Me.render(Ct,Pe)};function yd(w,N,W,z){O!==null&&w.isNodeMaterial&&O.setObject(z,w),at===!0&&J.setState(w,W,!1),w.transparent===!0&&w.side===hi&&w.forceSinglePass===!1?(w.side=Ze,w.needsUpdate=!0,rr(w,N,z),w.side=Ki,w.needsUpdate=!0,rr(w,N,z),w.side=hi):rr(w,N,z)}this.compile=function(w,N,W=null){W===null&&(W=w),O!==null&&O.renderStart(w,N,W),b=Z.get(W),b.init(N),E.push(b),W.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),w!==W&&w.traverseVisible(function(H){H.isLight&&H.layers.test(N.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),b.setupLights(),O!==null&&O.updateLights(b.state.lightsArray),wt=this.localClippingEnabled,at=J.init(this.clippingPlanes,wt),at===!0&&J.setGlobalState(this.clippingPlanes,N),O!==null&&ht.render(b.state.shadowsArray,W,N);let z=new Set;return w.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let ft=H.material;if(ft)if(Array.isArray(ft))for(let At=0;At<ft.length;At++){let pt=ft[At];yd(pt,W,N,H),z.add(pt)}else yd(ft,W,N,H),z.add(ft)}),b=E.pop(),O!==null&&O.renderEnd(),z},this.compileAsync=function(w,N,W=null){let z=this.compile(w,N,W);return new Promise(H=>{function ft(){if(z.forEach(function(At){let St=Ot.get(At).currentProgram;(St===void 0||St.isReady())&&z.delete(At)}),z.size===0){H(w);return}setTimeout(ft,10)}te.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let hc=null;function Pp(w){hc&&hc(w)}function Md(){Gn.stop()}function Sd(){Gn.start()}let Gn=new Ff;Gn.setAnimationLoop(Pp),typeof self<"u"&&Gn.setContext(self),this.setAnimationLoop=function(w){hc=w,nt.setAnimationLoop(w),w===null?Gn.stop():Gn.start()},nt.addEventListener("sessionstart",Md),nt.addEventListener("sessionend",Sd),this.render=function(w,N){if(N!==void 0&&N.isCamera!==!0){kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;O!==null&&O.renderStart(w,N);let W=nt.enabled===!0&&nt.isPresenting===!0,z=I!==null&&(j===null||W)&&I.begin(R,j);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(N),N=nt.getCamera()),w.isScene===!0&&w.onBeforeRender(R,w,N,j),b=Z.get(w,E.length),b.init(N),b.state.textureUnits=Wt.getTextureUnits(),E.push(b),mt.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),N.isArrayCamera?ct.setFromArrayCamera(N):K.setFromProjectionMatrix(mt,wi,N.reversedDepth),wt=this.localClippingEnabled,at=J.init(this.clippingPlanes,wt),T=ut.get(w,_.length),T.init(),_.push(T),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let At=R.xr.getDepthSensingMesh();At!==null&&dc(At,N,-1/0,R.sortObjects)}dc(w,N,0,R.sortObjects),T.finish(),O!==null&&O.updateLights(b.state.lightsArray),R.sortObjects===!0&&T.sort(Ut,be),oe=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,oe&&Tt.addToRenderList(T,w),this.info.autoReset===!0&&this.info.reset(),at===!0&&J.beginShadows();let H=b.state.shadowsArray;if(ht.render(H,w,N),at===!0&&J.endShadows(),(z&&I.hasRenderPass())===!1){let At=T.opaque,pt=T.transmissive;if(b.setupLights(),N.isArrayCamera){let St=N.cameras;if(pt.length>0)for(let Pt=0,Ht=St.length;Pt<Ht;Pt++){let le=St[Pt];wd(At,pt,w,le)}oe&&Tt.render(w);for(let Pt=0,Ht=St.length;Pt<Ht;Pt++){let le=St[Pt];bd(T,w,le,le.viewport)}}else pt.length>0&&wd(At,pt,w,N),oe&&Tt.render(w),bd(T,w,N)}j!==null&&V===0&&(Wt.updateMultisampleRenderTarget(j),Wt.updateRenderTargetMipmap(j)),z&&I.end(R),w.isScene===!0&&w.onAfterRender(R,w,N),gt.resetDefaultState(),q=-1,tt=null,E.pop(),E.length>0?(b=E[E.length-1],Wt.setTextureUnits(b.state.textureUnits),at===!0&&J.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,_.pop(),_.length>0?T=_[_.length-1]:T=null,O!==null&&O.renderEnd()};function dc(w,N,W,z){if(w.visible===!1)return;if(w.layers.test(N.layers)){if(w.isGroup)W=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(N);else if(w.isLight)b.pushLight(w),w.castShadow&&b.pushShadow(w);else if(w.isSprite){let At=N.isArrayCamera?ct:K;if(!w.frustumCulled||w.intersectsFrustum(At)){z&&Lt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(mt);let pt=et.update(w),St=w.material;St.visible&&T.push(w,pt,St,W,Lt.z,null,N)}}else if(w.isMesh||w.isLine||w.isPoints){let At=N.isArrayCamera?ct:K;if(!w.frustumCulled||w.intersectsFrustum(At)){let pt=et.update(w),St=w.material;if(z&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Lt.copy(w.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Lt.copy(pt.boundingSphere.center)),Lt.applyMatrix4(w.matrixWorld).applyMatrix4(mt)),Array.isArray(St)){let Pt=pt.groups;for(let Ht=0,le=Pt.length;Ht<le;Ht++){let Ct=Pt[Ht],ee=St[Ct.materialIndex];ee&&ee.visible&&T.push(w,pt,ee,W,Lt.z,Ct,N)}}else St.visible&&T.push(w,pt,St,W,Lt.z,null,N)}}}let ft=w.children;for(let At=0,pt=ft.length;At<pt;At++)dc(ft[At],N,W,z)}function bd(w,N,W,z){let{opaque:H,transmissive:ft,transparent:At}=w;b.setupLightsView(W),at===!0&&J.setGlobalState(R.clippingPlanes,W),z&&ot.viewport(dt.copy(z)),H.length>0&&wa(H,N,W),ft.length>0&&wa(ft,N,W),At.length>0&&wa(At,N,W),ot.buffers.depth.setTest(!0),ot.buffers.depth.setMask(!0),ot.buffers.color.setMask(!0),ot.setPolygonOffset(!1)}function wd(w,N,W,z){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[z.id]===void 0){let Ct=te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[z.id]=new _i(1,1,{generateMipmaps:!0,type:Ct?Bi:fi,minFilter:as,samples:Math.max(4,ye.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ce.workingColorSpace})}let ft=b.state.transmissionRenderTarget[z.id],At=z.viewport||dt;ft.setSize(At.z*R.transmissionResolutionScale,At.w*R.transmissionResolutionScale);let pt=R.getRenderTarget(),St=R.getActiveCubeFace(),Pt=R.getActiveMipmapLevel();R.setRenderTarget(ft),R.getClearColor(Y),xt=R.getClearAlpha(),xt<1&&R.setClearColor(16777215,.5),R.clear(),oe&&Tt.render(W);let Ht=R.toneMapping;R.toneMapping=ji;let le=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),b.setupLightsView(z),at===!0&&J.setGlobalState(R.clippingPlanes,z),wa(w,W,z),Wt.updateMultisampleRenderTarget(ft),Wt.updateRenderTargetMipmap(ft),te.has("WEBGL_multisampled_render_to_texture")===!1){let Ct=!1;for(let ee=0,Pe=N.length;ee<Pe;ee++){let Se=N[ee],{object:Me,geometry:Je,material:Rt,group:li}=Se;if(Rt.side===hi&&Me.layers.test(z.layers)){let _e=Rt.side;Rt.side=Ze,Rt.needsUpdate=!0,Ed(Me,W,z,Je,Rt,li),Rt.side=_e,Rt.needsUpdate=!0,Ct=!0}}Ct===!0&&(Wt.updateMultisampleRenderTarget(ft),Wt.updateRenderTargetMipmap(ft))}R.setRenderTarget(pt,St,Pt),R.setClearColor(Y,xt),le!==void 0&&(z.viewport=le),R.toneMapping=Ht}function wa(w,N,W){let z=N.isScene===!0?N.overrideMaterial:null;for(let H=0,ft=w.length;H<ft;H++){let At=w[H],{object:pt,geometry:St,group:Pt}=At,Ht=At.material;Ht.allowOverride===!0&&z!==null&&(Ht=z),pt.layers.test(W.layers)&&Ed(pt,N,W,St,Ht,Pt)}}function Ed(w,N,W,z,H,ft){O!==null&&H.isNodeMaterial&&O.setObject(w,H),w.onBeforeRender(R,N,W,z,H,ft),w.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),H.onBeforeRender(R,N,W,z,w,ft),H.transparent===!0&&H.side===hi&&H.forceSinglePass===!1?(H.side=Ze,H.needsUpdate=!0,R.renderBufferDirect(W,N,z,H,w,ft),H.side=Ki,H.needsUpdate=!0,R.renderBufferDirect(W,N,z,H,w,ft),H.side=hi):R.renderBufferDirect(W,N,z,H,w,ft),w.onAfterRender(R,N,W,z,H,ft)}function Td(w){let N=0;for(let W of w)W.texture!==null&&N++;return N}function rr(w,N,W){N.isScene!==!0&&(N=jt);let z=Ot.get(w),H=b.state.lights,ft=b.state.shadowsArray,At=H.state.version,pt=Q.getParameters(w,H.state,ft,N,W,b.state.lightProbeGridArray),St=Q.getProgramCacheKey(pt),Pt=z.programs;z.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?N.environment:null,z.fog=N.fog;let Ht=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;z.envMap=A.get(w.envMap||z.environment,Ht),z.envMapRotation=z.environment!==null&&w.envMap===null?N.environmentRotation:w.envMapRotation,Pt===void 0&&(w.addEventListener("dispose",Zt),Pt=new Map,z.programs=Pt,z.programVariants=new Map);let le=Pt.get(St);if(le!==void 0){if(z.currentProgram===le&&z.lightsStateVersion===At)return Rd(w,pt),le}else pt.uniforms=Q.getUniforms(w),O!==null&&w.isNodeMaterial&&O.build(w,W,pt),w.onBeforeCompile(pt,R),le=Q.acquireProgram(pt,St),Pt.set(St,le),z.uniforms=pt.uniforms;let Ct=z.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ct.clippingPlanes=J.uniform),Rd(w,pt),z.needsLights=Fp(w),z.lightsStateVersion=At,z.needsLights&&(Ct.ambientLightColor.value=H.state.ambient,Ct.sunLights.value=H.state.sun,Ct.sunLightShadows.value=H.state.sunShadow,Ct.directionalLights.value=H.state.directional,Ct.directionalLightShadows.value=H.state.directionalShadow,Ct.spotLights.value=H.state.spot,Ct.spotLightShadows.value=H.state.spotShadow,Ct.rectAreaLights.value=H.state.rectArea,Ct.ltc_1.value=H.state.rectAreaLTC1,Ct.ltc_2.value=H.state.rectAreaLTC2,Ct.pointLights.value=H.state.point,Ct.pointLightShadows.value=H.state.pointShadow,Ct.hemisphereLights.value=H.state.hemi,Ct.sunShadowMatrix.value=H.state.sunShadowMatrix,Ct.sunShadowCascade.value=H.state.sunShadowCascade,Ct.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Ct.spotLightMatrix.value=H.state.spotLightMatrix,Ct.spotLightMap.value=H.state.spotLightMap,Ct.pointShadowMatrix.value=H.state.pointShadowMatrix),z.numLightProbeGrids=Td(b.state.lightProbeGridArray),z.currentProgram=le,z.uniformsList=null,le}function Dp(w,N,W,z,H){let ft=Ot.get(w),At=ft.currentProgram.id+","+z+","+H,pt=ft.programVariants.get(At);return pt===void 0?(pt=rr(w,N,W),ft.programVariants.set(At,pt)):(ft.currentProgram=pt,ft.uniformsList=null,ft.outputColorSpace=z,ft.toneMapping=H),pt}function Ad(w){if(w.uniformsList===null){let N=w.currentProgram.getUniforms();w.uniformsList=Zs.seqWithValue(N.seq,w.uniforms)}return w.uniformsList}function Rd(w,N){let W=Ot.get(w);W.outputColorSpace=N.outputColorSpace,W.batching=N.batching,W.batchingColor=N.batchingColor,W.instancing=N.instancing,W.instancingColor=N.instancingColor,W.instancingMorph=N.instancingMorph,W.skinning=N.skinning,W.morphTargets=N.morphTargets,W.morphNormals=N.morphNormals,W.morphColors=N.morphColors,W.morphTargetsCount=N.morphTargetsCount,W.numClippingPlanes=N.numClippingPlanes,W.numIntersection=N.numClipIntersection,W.vertexAlphas=N.vertexAlphas,W.vertexTangents=N.vertexTangents,W.toneMapping=N.toneMapping}function Np(w,N,W,z,H){N.isScene!==!0&&(N=jt),Wt.resetTextureUnits();let ft=N.fog,At=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?N.environment:null,pt=j===null?R.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:ce.workingColorSpace,St=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,Pt=A.get(z.envMap||At,St),Ht=z.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,le=!!W.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Ct=!!W.morphAttributes.position,ee=!!W.morphAttributes.normal,Pe=!!W.morphAttributes.color,Se=ji;z.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(Se=R.toneMapping);let Me=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Je=Me!==void 0?Me.length:0,Rt=Ot.get(z),li=b.state.lights;if(at===!0&&(wt===!0||w!==tt)){let we=w===tt&&z.id===q;J.setState(z,w,we)}let _e=!1,Wn=!1;z.version===Rt.__version?Rt.needsLights&&Rt.lightsStateVersion!==li.state.version||H.isBatchedMesh&&Rt.batching===!1||!H.isBatchedMesh&&Rt.batching===!0||H.isBatchedMesh&&Rt.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&Rt.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&Rt.instancing===!1||!H.isInstancedMesh&&Rt.instancing===!0||H.isSkinnedMesh&&Rt.skinning===!1||!H.isSkinnedMesh&&Rt.skinning===!0||H.isInstancedMesh&&Rt.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Rt.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Rt.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Rt.instancingMorph===!1&&H.morphTexture!==null||Rt.envMap!==Pt||z.fog===!0&&Rt.fog!==ft||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==J.numPlanes||Rt.numIntersection!==J.numIntersection)||Rt.vertexAlphas!==Ht||Rt.vertexTangents!==le||Rt.morphTargets!==Ct||Rt.morphNormals!==ee||Rt.morphColors!==Pe||Rt.morphTargetsCount!==Je||Rt.numLightProbeGrids!==Td(b.state.lightProbeGridArray)?_e=!0:(Rt.outputColorSpace!==pt||Rt.toneMapping!==Se)&&(Wn=!0):(_e=!0,Rt.__version=z.version);let Qe=Rt.currentProgram;(_e===!0||Wn===!0)&&(Qe=Wn===!0?Dp(z,N,H,pt,Se):rr(z,N,H),O&&z.isNodeMaterial&&O.onUpdateProgram(z,Qe,Rt));let Ea=!1,wn=!1,qn=!1,fe=Qe.getUniforms(),We=Rt.uniforms;if(ot.useProgram(Qe.program)&&(Ea=!0,wn=!0,qn=!0),z.id!==q&&(q=z.id,wn=!0),Ea||tt!==w){ot.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),fe.setValue(U,"projectionMatrix",w.projectionMatrix),fe.setValue(U,"viewMatrix",w.matrixWorldInverse);let Be=fe.map.cameraPosition;Be!==void 0&&Be.setValue(U,$t.setFromMatrixPosition(w.matrixWorld)),ye.logarithmicDepthBuffer&&fe.setValue(U,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&fe.setValue(U,"isOrthographic",w.isOrthographicCamera===!0),tt!==w&&(tt=w,wn=!0,qn=!0)}if(Rt.needsLights&&(li.state.sunShadowMap.length>0&&fe.setValue(U,"sunShadowMap",li.state.sunShadowMap,Wt),li.state.directionalShadowMap.length>0&&fe.setValue(U,"directionalShadowMap",li.state.directionalShadowMap,Wt),li.state.spotShadowMap.length>0&&fe.setValue(U,"spotShadowMap",li.state.spotShadowMap,Wt),li.state.pointShadowMap.length>0&&fe.setValue(U,"pointShadowMap",li.state.pointShadowMap,Wt)),H.isSkinnedMesh){fe.setOptional(U,H,"bindMatrix"),fe.setOptional(U,H,"bindMatrixInverse");let we=H.skeleton;we&&(we.boneTexture===null&&we.computeBoneTexture(),fe.setValue(U,"boneTexture",we.boneTexture,Wt))}H.isBatchedMesh&&(fe.setOptional(U,H,"batchingTexture"),fe.setValue(U,"batchingTexture",H._matricesTexture,Wt),fe.setOptional(U,H,"batchingIdTexture"),fe.setValue(U,"batchingIdTexture",H._indirectTexture,Wt),fe.setOptional(U,H,"batchingColorTexture"),H._colorsTexture!==null&&fe.setValue(U,"batchingColorTexture",H._colorsTexture,Wt));let Ii=W.morphAttributes;if((Ii.position!==void 0||Ii.normal!==void 0||Ii.color!==void 0)&&L.update(H,W,Qe),(wn||Rt.receiveShadow!==H.receiveShadow)&&(Rt.receiveShadow=H.receiveShadow,fe.setValue(U,"receiveShadow",H.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&N.environment!==null&&(We.envMapIntensity.value=N.environmentIntensity),We.dfgLUT!==void 0&&(We.dfgLUT.value=B_()),wn){if(fe.setValue(U,"toneMappingExposure",R.toneMappingExposure),Rt.needsLights&&Up(We,qn),ft&&z.fog===!0&&lt.refreshFogUniforms(We,ft),lt.refreshMaterialUniforms(We,z,_t,Nt,b.state.transmissionRenderTarget[w.id]),Rt.needsLights&&Rt.numLightProbeGrids>0){let we=y,Be=0;for(let Gi of b.state.lightProbeGridArray)Gi.texture!==null&&(we.textures[Be]=Gi.texture,we.min[Be]=Gi.boundingBox.min,we.max[Be]=Gi.boundingBox.max,we.resolution[Be]=Gi.resolution,we.intensity[Be]=Gi.intensity,Be++);for(let Gi in we)we[Gi].length=Be;We.probesSH.value=we.textures,We.probesMin.value=we.min,We.probesMax.value=we.max,We.probesResolution.value=we.resolution,We.probesIntensity.value=we.intensity}Zs.upload(U,Ad(Rt),We,Wt)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Zs.upload(U,Ad(Rt),We,Wt),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&fe.setValue(U,"center",H.center),fe.setValue(U,"modelViewMatrix",H.modelViewMatrix),fe.setValue(U,"normalMatrix",H.normalMatrix),fe.setValue(U,"modelMatrix",H.matrixWorld),z.uniformsGroups!==void 0){let we=z.uniformsGroups;for(let Be=0,Gi=we.length;Be<Gi;Be++){let Id=we[Be];vt.update(Id,Qe),vt.bind(Id,Qe)}}return Qe}function Up(w,N){w.ambientLightColor.needsUpdate=N,w.sunLights.needsUpdate=N,w.sunLightShadows.needsUpdate=N,w.directionalLights.needsUpdate=N,w.directionalLightShadows.needsUpdate=N,w.pointLights.needsUpdate=N,w.pointLightShadows.needsUpdate=N,w.spotLights.needsUpdate=N,w.spotLightShadows.needsUpdate=N,w.rectAreaLights.needsUpdate=N,w.hemisphereLights.needsUpdate=N}function Fp(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(w,N,W){let z=Ot.get(w);z.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Ot.get(w.texture).__webglTexture=N,Ot.get(w.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:W,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,N){let W=Ot.get(w);W.__webglFramebuffer=N,W.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(w,N=0,W=0){j=w,$=N,V=W;let z=null,H=!1,ft=!1;if(w){let pt=Ot.get(w);if(pt.__useDefaultFramebuffer!==void 0){ot.bindFramebuffer(U.FRAMEBUFFER,pt.__webglFramebuffer),dt.copy(w.viewport),bt.copy(w.scissor),Xt=w.scissorTest,ot.viewport(dt),ot.scissor(bt),ot.setScissorTest(Xt),q=-1;return}else if(pt.__webglFramebuffer===void 0)Wt.setupRenderTarget(w);else if(pt.__hasExternalTextures)Wt.rebindTextures(w,Ot.get(w.texture).__webglTexture,Ot.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Ht=w.depthTexture;if(pt.__boundDepthTexture!==Ht){if(Ht!==null&&Ot.has(Ht)&&(w.width!==Ht.image.width||w.height!==Ht.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Wt.setupDepthRenderbuffer(w)}}let St=w.texture;(St.isData3DTexture||St.isDataArrayTexture||St.isCompressedArrayTexture)&&(ft=!0);let Pt=Ot.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Pt[N])?z=Pt[N][W]:z=Pt[N],H=!0):w.samples>0&&Wt.useMultisampledRTT(w)===!1?z=Ot.get(w).__webglMultisampledFramebuffer:Array.isArray(Pt)?z=Pt[W]:z=Pt,dt.copy(w.viewport),bt.copy(w.scissor),Xt=w.scissorTest}else dt.copy(Ft).multiplyScalar(_t).round(),bt.copy(Kt).multiplyScalar(_t).round(),Xt=de;if(W!==0&&(z=F),ot.bindFramebuffer(U.FRAMEBUFFER,z)&&ot.drawBuffers(w,z),ot.viewport(dt),ot.scissor(bt),ot.setScissorTest(Xt),H){let pt=Ot.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+N,pt.__webglTexture,W)}else if(ft){let pt=N;for(let St=0;St<w.textures.length;St++){let Pt=Ot.get(w.textures[St]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+St,Pt.__webglTexture,W,pt)}}else if(w!==null&&W!==0){let pt=Ot.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,pt.__webglTexture,W)}q=-1};function Cd(w){let N=Ot.get(w);return(N.__readFormat!==w.format||N.__readType!==w.type)&&(N.__readFormat=w.format,N.__readType=w.type,N.__formatReadable=ye.textureFormatReadable(w.format),N.__typeReadable=ye.textureTypeReadable(w.type)),N}this.readRenderTargetPixels=function(w,N,W,z,H,ft,At,pt=0){if(!(w&&w.isWebGLRenderTarget)){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let St=Ot.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&At!==void 0&&(St=St[At]),Array.isArray(St)&&(St=St[0]),St){let Pt=ot.getBoundFramebuffer(U.READ_FRAMEBUFFER);ot.bindFramebuffer(U.READ_FRAMEBUFFER,St);try{let Ht=w.textures[pt],le=Ht.format,Ct=Ht.type;w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+pt);let ee=Cd(Ht);if(ee.__formatReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ee.__typeReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=w.width-z&&W>=0&&W<=w.height-H&&U.readPixels(N,W,z,H,rt.convert(le),rt.convert(Ct),ft)}finally{ot.bindFramebuffer(U.READ_FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(w,N,W,z,H,ft,At,pt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=Ot.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&At!==void 0&&(St=St[At]),Array.isArray(St)&&(St=St[0]),St)if(N>=0&&N<=w.width-z&&W>=0&&W<=w.height-H){let Pt=ot.getBoundFramebuffer(U.READ_FRAMEBUFFER);ot.bindFramebuffer(U.READ_FRAMEBUFFER,St);let Ht=w.textures[pt],le=Ht.format,Ct=Ht.type;w.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+pt);let ee=Cd(Ht);if(ee.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ee.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Pe=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Pe),U.bufferData(U.PIXEL_PACK_BUFFER,ft.byteLength,U.STREAM_READ),U.readPixels(N,W,z,H,rt.convert(le),rt.convert(Ct),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),ot.bindFramebuffer(U.READ_FRAMEBUFFER,Pt);let Se=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await rf(U,Se,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Pe),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,ft),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(Pe),U.deleteSync(Se),ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,N=null,W=0){let z=Math.pow(2,-W),H=Math.floor(w.image.width*z),ft=Math.floor(w.image.height*z),At=N!==null?N.x:0,pt=N!==null?N.y:0;Wt.setTexture2D(w,0),ot.activeTexture(U.TEXTURE0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,At,pt,H,ft),ot.unbindTexture()},this.copyTextureToTexture=function(w,N,W=null,z=null,H=0,ft=0){let At,pt,St,Pt,Ht,le,Ct,ee,Pe,Se=w.isCompressedTexture?w.mipmaps[ft]:w.image;if(W!==null)At=W.max.x-W.min.x,pt=W.max.y-W.min.y,St=W.isBox3?W.max.z-W.min.z:1,Pt=W.min.x,Ht=W.min.y,le=W.isBox3?W.min.z:0;else{let fe=Math.pow(2,-H);At=Math.floor(w.width*fe),pt=Math.floor(w.height*fe),w.isDataArrayTexture?St=Se.depth:w.isData3DTexture?St=Math.floor(Se.depth*fe):St=1,Pt=0,Ht=0,le=0}z!==null?(Ct=z.x,ee=z.y,Pe=z.z):(Ct=0,ee=0,Pe=0);let Me=rt.convert(N.format),Je=rt.convert(N.type),Rt;N.isData3DTexture?(Wt.setTexture3D(N,0),Rt=U.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(Wt.setTexture2DArray(N,0),Rt=U.TEXTURE_2D_ARRAY):(Wt.setTexture2D(N,0),Rt=U.TEXTURE_2D),ot.activeTexture(U.TEXTURE0),ot.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,N.flipY),ot.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),ot.pixelStorei(U.UNPACK_ALIGNMENT,N.unpackAlignment);let li=ot.getParameter(U.UNPACK_ROW_LENGTH),_e=ot.getParameter(U.UNPACK_IMAGE_HEIGHT),Wn=ot.getParameter(U.UNPACK_SKIP_PIXELS),Qe=ot.getParameter(U.UNPACK_SKIP_ROWS),Ea=ot.getParameter(U.UNPACK_SKIP_IMAGES);ot.pixelStorei(U.UNPACK_ROW_LENGTH,Se.width),ot.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Se.height),ot.pixelStorei(U.UNPACK_SKIP_PIXELS,Pt),ot.pixelStorei(U.UNPACK_SKIP_ROWS,Ht),ot.pixelStorei(U.UNPACK_SKIP_IMAGES,le);let wn=w.isDataArrayTexture||w.isData3DTexture,qn=N.isDataArrayTexture||N.isData3DTexture;if(w.isDepthTexture){let fe=Ot.get(w),We=Ot.get(N),Ii=Ot.get(fe.__renderTarget),we=Ot.get(We.__renderTarget);ot.bindFramebuffer(U.READ_FRAMEBUFFER,Ii.__webglFramebuffer),ot.bindFramebuffer(U.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let Be=0;Be<St;Be++)wn&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ot.get(w).__webglTexture,H,le+Be),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ot.get(N).__webglTexture,ft,Pe+Be)),U.blitFramebuffer(Pt,Ht,Pt+At,Ht+pt,Ct,ee,Ct+At,ee+pt,U.DEPTH_BUFFER_BIT,U.NEAREST);ot.bindFramebuffer(U.READ_FRAMEBUFFER,null),ot.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(H!==0||w.isRenderTargetTexture||Ot.has(w)){let fe=Ot.get(w),We=Ot.get(N);ot.bindFramebuffer(U.READ_FRAMEBUFFER,k),ot.bindFramebuffer(U.DRAW_FRAMEBUFFER,G);for(let Ii=0;Ii<St;Ii++)wn?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,fe.__webglTexture,H,le+Ii):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,fe.__webglTexture,H),qn?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,We.__webglTexture,ft,Pe+Ii):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,We.__webglTexture,ft),H!==0?U.blitFramebuffer(Pt,Ht,Pt+At,Ht+pt,Ct,ee,Ct+At,ee+pt,U.COLOR_BUFFER_BIT,U.NEAREST):qn?U.copyTexSubImage3D(Rt,ft,Ct,ee,Pe+Ii,Pt,Ht,At,pt):U.copyTexSubImage2D(Rt,ft,Ct,ee,Pt,Ht,At,pt);ot.bindFramebuffer(U.READ_FRAMEBUFFER,null),ot.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else qn?w.isDataTexture||w.isData3DTexture?U.texSubImage3D(Rt,ft,Ct,ee,Pe,At,pt,St,Me,Je,Se.data):N.isCompressedArrayTexture?U.compressedTexSubImage3D(Rt,ft,Ct,ee,Pe,Se.width,Se.height,St,Me,Se.data):U.texSubImage3D(Rt,ft,Ct,ee,Pe,At,pt,St,Me,Je,Se):w.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,ft,Ct,ee,At,pt,Me,Je,Se.data):w.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,ft,Ct,ee,Se.width,Se.height,Me,Se.data):U.texSubImage2D(U.TEXTURE_2D,ft,Ct,ee,At,pt,Me,Je,Se);ot.pixelStorei(U.UNPACK_ROW_LENGTH,li),ot.pixelStorei(U.UNPACK_IMAGE_HEIGHT,_e),ot.pixelStorei(U.UNPACK_SKIP_PIXELS,Wn),ot.pixelStorei(U.UNPACK_SKIP_ROWS,Qe),ot.pixelStorei(U.UNPACK_SKIP_IMAGES,Ea),ft===0&&N.generateMipmaps===!0&&N.mipmapsAutoUpdate===!0&&U.generateMipmap(Rt),ot.unbindTexture()},this.initRenderTarget=function(w){Ot.get(w).__webglFramebuffer===void 0&&Wt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Wt.setTextureCube(w,0):w.isData3DTexture?Wt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Wt.setTexture2DArray(w,0):Wt.setTexture2D(w,0),ot.unbindTexture()},this.resetState=function(){$=0,V=0,j=null,ot.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}};var si={uLight:{value:null},uSpots:{value:null},uWet:{value:null},uSeen:{value:null},uArea:{value:new ue(-8,-8,36,44)},uGrid:{value:new st(20,28)},uTime:{value:0},uLamp:{value:1.5},uRain:{value:1}},z_=(()=>{let s=new Uint8Array([70,70,70,255,150,150,150,255,215,215,215,255,255,255,255,255]),t=new Qi(s,4,1,mi);return t.minFilter=t.magFilter=Te,t.needsUpdate=!0,t})(),H_=`attribute float glow; varying vec3 vW; varying vec3 vWN; varying float vGlow;
`,V_=`#include <project_vertex>
  { vec4 q = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    q = instanceMatrix * q;
  #endif
  vW = (modelMatrix * q).xyz; vWN = inverseTransformDirection(transformedNormal, viewMatrix); vGlow = glow; }`,G_=`uniform sampler2D uLight, uSpots, uWet, uSeen; uniform vec4 uArea; uniform vec2 uGrid; uniform float uTime, uLamp, uRain;
  varying vec3 vW; varying vec3 vWN; varying float vGlow;
  float hash21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
  float dark(vec2 p) { return texture2D(uSeen, p / uGrid).r; }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y); }
  vec2 ripple(vec2 p) {                       // rings spreading from raindrops
    vec2 sum = vec2(0.0);
    for (int k = 0; k < 2; k++) { vec2 q = p * (3.4 + float(k) * 1.3) + float(k) * 7.3, c = floor(q), f = fract(q) - 0.5; float h = hash21(c + float(k)), t = fract(uTime * 0.9 + h * 7.0); vec2 o = f - (vec2(h, fract(h * 13.1)) - 0.5) * 0.5; float d = length(o), r = t * 0.42; sum += o / (d + 0.001) * smoothstep(0.07, 0.0, abs(d - r)) * (1.0 - t) * step(0.45, h); }
    return sum; }
`,W_=s=>`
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
  }
  #include <opaque_fragment>`,q_=s=>{for(let t in si)s.uniforms[t]=si[t]};function fa(s={}){let t=new $r({vertexColors:!s.map,gradientMap:z_,map:s.map||null,side:s.side??Ki,transparent:!!s.transparent,opacity:s.opacity??1});return t.onBeforeCompile=e=>{q_(e),e.vertexShader=H_+e.vertexShader.replace("#include <project_vertex>",V_),e.fragmentShader=G_+e.fragmentShader.replace("#include <opaque_fragment>",W_(s))},t.customProgramCacheKey=()=>"toon"+JSON.stringify([!!s.ground,s.rim,s.noDark,!!s.map]),t}function $f(s=.016,t=329228){let e=new di({color:t,side:Ze});return e.onBeforeCompile=i=>{i.uniforms.uInk={value:s},i.vertexShader=`attribute vec3 fat; uniform float uInk;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 transformed += fat * uInk;`)},e.customProgramCacheKey=()=>"ink",e}var De={};function Yf(){return De.city=fa({rim:.12}),De.body=fa({rim:.75,noDark:!0}),De.ground=null,De.ink=$f(.014),De.inkBody=$f(.017),De}function Zf(s,t,e){let i=new ui(1,1),n=new ii({transparent:!0,depthWrite:!1,blending:Oi,uniforms:{uC:{value:new Gt(s)},uS:{value:t},uK:{value:e}},vertexShader:"uniform float uS; varying vec2 vU; void main() { vU = position.xy * 2.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * uS; c.z += 0.5; gl_Position = projectionMatrix * c; }",fragmentShader:"uniform vec3 uC; uniform float uK; varying vec2 vU; void main() { float d = length(vU), a = max(0.0, 1.0 - d); gl_FragColor = vec4(uC * (a * a * 0.7 + pow(a, 6.0) * 0.9), uK); }"}),r=new ne(i,n);return r.frustumCulled=!1,r.renderOrder=5,r}var X_={};function Jf(s,t,e){let i=X_[e]||=new di({color:e,depthFunc:Ns,depthWrite:!1,fog:!1,toneMapped:!1});i.onBeforeCompile=r=>{r.fragmentShader=r.fragmentShader.replace("void main() {","void main() { if (mod(gl_FragCoord.x + gl_FragCoord.y, 7.0) > 3.6) discard;")},i.customProgramCacheKey=()=>"ghost";let n=s.clone();return n.material=i,n.castShadow=n.receiveShadow=!1,n.frustumCulled=!1,n.renderOrder=1,s.renderOrder=t.renderOrder=2,s.parent.add(n),s.isSkinnedMesh&&n.bind(s.skeleton,s.bindMatrix),n}var Bl=class{constructor(t,e){let i=this.r=new Fl({canvas:t,antialias:!0,powerPreference:"high-performance"});i.shadowMap.enabled=!0,i.shadowMap.type=ns,i.toneMapping=ea,i.toneMappingExposure=1.12,i.setClearColor(658714),this.level=e;let n=this.scene=new wr;n.fog=new br(724767,34,70),Yf(),this.cam=new ti(30,1,1,120),this.view={x:9,z:22,yaw:.42,tilt:.92,dist:21},this.goal={...this.view},this.shake=0,n.add(new Zr(10136540,3485260,1.35));let r=this.moon=new jr(12767999,1.8);r.castShadow=!0,r.shadow.mapSize.set(2048,2048);let a=r.shadow.camera;a.left=-17,a.right=17,a.top=20,a.bottom=-20,a.near=1,a.far=60,r.shadow.bias=-8e-4,r.shadow.normalBias=.03,r.position.set(22,26,24),r.target.position.set(10,0,13),n.add(r,r.target),this.siren=new Ws(3828735,0,7,1.6),this.siren.position.set(12.5,1.6,19.5),n.add(this.siren),this.flash=new Ws(16767392,0,9,1.5),n.add(this.flash);let o=e.w*e.h;this.seen=new Float32Array(o).fill(1),this.want=new Float32Array(o).fill(1),this.seenPx=new Uint8Array(o).fill(255);let l=this.seenTex=new Qi(this.seenPx,e.w,e.h,Ys);l.minFilter=l.magFilter=ke,l.unpackAlignment=1,l.needsUpdate=!0,si.uSeen.value=l,this.rain(),this.t=0,this.busy=0,this.frame=0,this.dusk=1,this.resize()}resize(){let t=innerWidth,e=innerHeight;this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.sharp||2)),this.r.setSize(t,e,!1),this.cam.aspect=t/e,this.wide=t>e,this.cam.fov=this.wide?27:37,this.cam.updateProjectionMatrix()}glows(t){this.lights=t.map(e=>{let i=Zf(e.c,e.s,e.k);return i.position.set(...e.p),this.scene.add(i),{m:i,...e}})}rain(){let e=new Float32Array(6600),i=new Float32Array(1100*2);for(let a=0;a<1100;a++){let o=Math.random(),l=Math.random(),c=Math.random();for(let h=0;h<2;h++)e[a*6+h*3]=o,e[a*6+h*3+1]=l,e[a*6+h*3+2]=c,i[a*2+h]=h}let n=new Ae;n.setAttribute("position",new $e(e,3)),n.setAttribute("end",new $e(i,1)),n.boundingSphere=new vi(new P,1e9);let r=new ii({transparent:!0,depthWrite:!1,uniforms:{uTime:si.uTime,uAt:{value:new P},uRain:si.uRain,uLight:si.uLight,uArea:si.uArea},vertexShader:"attribute float end; uniform float uTime; uniform vec3 uAt; uniform sampler2D uLight; uniform vec4 uArea; varying float vA; varying vec3 vC; void main() { vec3 q = position; float sp = 1.1 + fract(q.x * 91.7) * 0.5; q.y = fract(q.y - uTime * sp); vec3 w = vec3((q.x - 0.5) * 30.0, q.y * 11.0 - 0.2, (q.z - 0.5) * 30.0); w.xz += floor(uAt.xz); w.x += w.y * 0.07; w += vec3(0.03, 0.42, 0.0) * end; vA = (1.0 - end) * 0.5; vec3 l = texture2D(uLight, (w.xz - uArea.xy) / uArea.zw).rgb; vC = vec3(0.42, 0.52, 0.72) + l * 1.3; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }",fragmentShader:"uniform float uRain; varying float vA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, vA * 0.55 * uRain); }"});this.drops=new Ir(n,r),this.drops.frustumCulled=!1,this.scene.add(this.drops)}see(t,e,i){for(let n=0;n<t.length;n++)this.want[n]=t[n]?1:e[n]?.34:.1;i&&this.seen.set(this.want),this.stale=!0}look(t,e,i={}){let n=this.goal;n.x=Math.max(1,Math.min(this.level.w-1,t)),n.z=Math.max(0,Math.min(this.level.h,e)),i.dist&&(n.dist=i.dist),i.yaw!==void 0&&(n.yaw=i.yaw),i.now&&Object.assign(this.view,n)}pick(t,e,i=0){let n=new P(t/innerWidth*2-1,1-e/innerHeight*2,.5).unproject(this.cam).sub(this.cam.position),r=(i-this.cam.position.y)/n.y;return r>0?{x:this.cam.position.x+n.x*r,z:this.cam.position.z+n.z*r}:null}ray(t,e){let i=new ta;return i.setFromCamera(new st(t/innerWidth*2-1,1-e/innerHeight*2),this.cam),i}screen(t,e,i){let n=(this._v||=new P).set(t,e,i).project(this.cam);return{x:(n.x+1)/2*innerWidth,y:(1-n.y)/2*innerHeight,on:n.z<1}}place(){let t=this.view,e=t.dist,i=Math.sin(t.tilt)*e,n=Math.cos(t.tilt)*e,r=this.cam,a=this.shake,o=this.lift??0;if(r.position.set(t.x+Math.sin(t.yaw)*n,i,t.z+Math.cos(t.yaw)*n),r.lookAt(t.x,.4,t.z),o?r.setViewOffset(innerWidth,innerHeight,0,o,innerWidth,innerHeight):r.view&&r.clearViewOffset(),a>.001&&(r.position.x+=(Math.random()-.5)*a,r.position.y+=(Math.random()-.5)*a),r.updateMatrixWorld(),this.houses)for(let l of this.houses){let c=Math.sin(t.yaw),h=Math.cos(t.yaw),u=l.faces.every(d=>d[0]*c+d[1]*h>.12)&&!(this.near&&Math.hypot(l.x-r.position.x,l.z-r.position.z)<4);l.full.visible=u,l.stub.visible=!u}}tick(t){this.t+=t,si.uTime.value=this.t%1e3;let e=this.view,i=this.goal,n=1-Math.exp(-t*(this.speed||7));for(let l of["x","z","dist","tilt","yaw"])e[l]+=(i[l]-e[l])*n;this.shake*=Math.exp(-t*7),this.lift=(this.lift||0)+((this.wantLift||0)-(this.lift||0))*(1-Math.exp(-t*9)),Math.abs(this.lift)<.3&&(this.lift=0),this.drops.material.uniforms.uAt.value.set(e.x,0,e.z);let r=!1,a=1-Math.exp(-t*6);for(let l=0;l<this.seen.length;l++){let c=this.want[l]-this.seen[l];Math.abs(c)>.004&&(this.seen[l]+=c*a,this.seenPx[l]=this.seen[l]*255,r=!0)}(r||this.stale)&&(this.seenTex.needsUpdate=!0,this.stale=!1);let o=this.t*1.6%1;this.siren.intensity=o<.12||o>.2&&o<.32?26:0,this.flash.intensity*=Math.exp(-t*14);for(let l of this.lights||[])l.m.material.uniforms.uK.value=l.blink?this.t%1.5<.75?l.k:.06:l.breathe?l.k*(.75+.25*Math.sin(this.t*1.3)):l.k,l.house!==void 0&&this.houses&&(l.m.visible=this.houses[l.house].full.visible);this.place(),this.frame++,this.r.shadowMap.autoUpdate=!1,(this.busy>0||this.frame%3===1)&&(this.r.shadowMap.needsUpdate=!0),this.busy-=t,this.r.render(this.scene,this.cam)}};var Zh=new Map,js=(s,t)=>(Zh.has(s)||Zh.set(s,t()),Zh.get(s)),$_=s=>{let t=[],e=[],i=new P,n=new P,r=new P;for(let o of s){i.subVectors(o[1],o[0]),n.subVectors(o[2],o[0]),r.crossVectors(i,n).normalize();let l=o.reduce((c,h)=>c.add(h),new P);r.dot(l)<0&&(o=[...o].reverse(),r.negate());for(let c=1;c<o.length-1;c++)for(let h of[o[0],o[c],o[c+1]])t.push(h.x,h.y,h.z),e.push(r.x,r.y,r.z)}let a=new Ae;return a.setAttribute("position",new zt(t,3)),a.setAttribute("normal",new zt(e,3)),a},C=(s,t,e,i=.04,n=[1,1])=>js(`b${s},${t},${e},${i},${n}`,()=>{i=Math.min(i,s/2.01,t/2.01,e/2.01);let r=s/2,a=t/2,o=e/2,l=(g,x,m)=>new P(g*(x>0?n[0]:1),x,m*(x>0?n[1]:1)),c=(g,x,m)=>l(g*r,x*(a-i),m*(o-i)),h=(g,x,m)=>l(g*(r-i),x*a,m*(o-i)),u=(g,x,m)=>l(g*(r-i),x*(a-i),m*o),d=[],p=[-1,1];for(let g of p)d.push([c(g,-1,-1),c(g,1,-1),c(g,1,1),c(g,-1,1)],[h(-1,g,-1),h(1,g,-1),h(1,g,1),h(-1,g,1)],[u(-1,-1,g),u(1,-1,g),u(1,1,g),u(-1,1,g)]);if(i>1e-4)for(let g of p)for(let x of p){d.push([c(g,x,-1),c(g,x,1),h(g,x,1),h(g,x,-1)],[c(g,-1,x),c(g,1,x),u(g,1,x),u(g,-1,x)],[h(-1,g,x),h(1,g,x),u(1,g,x),u(-1,g,x)]);for(let m of p)d.push([c(g,x,m),h(g,x,m),u(g,x,m)])}return $_(d)}),se=(s,t,e,i=10,n=!1)=>js(`c${s},${t},${e},${i},${n}`,()=>{let r=new Ur(s,t,e,i).toNonIndexed();return n&&r.computeVertexNormals(),r}),ae=(s,t=12,e=9)=>js(`s${s},${t},${e}`,()=>new qr(s,t,e).toNonIndexed()),Ti=(s,t=0)=>js(`i${s},${t}`,()=>{let e=new is(s,t);return e.index?e.toNonIndexed():e}),Ne=(s,t,e=8)=>js(`p${s},${t},${e}`,()=>new Nr(s,t,4,e).toNonIndexed()),tr=(s,t,e=16,i=Math.PI*2)=>js(`t${s},${t},${e},${i}`,()=>new Xr(s,t,6,e,i).toNonIndexed()),zi=(s,t=.04)=>{let e=new Hs(s.map(n=>new st(...n))),i=new Wr(e,{depth:t,bevelEnabled:!1});return i.translate(0,0,-t/2),i.index?i.toNonIndexed():i};var Ks=new qt,Qf=new Vt,Kf=new Ye,jf=new Ji,tp=new P,ep=new P,Ei=new P,zl=new Gt,ri=class{constructor(t){this.pos=[],this.nor=[],this.col=[],this.glow=[],this.fat=[],this.bone=t?[]:null,this.bones=t,this.base=new qt,this.uv=null}add(t,e,i={}){let n=i.p||[0,0,0],r=i.r||[0,0,0],a=i.s===void 0?[1,1,1]:typeof i.s=="number"?[i.s,i.s,i.s]:i.s;Ks.compose(tp.set(...n),Kf.setFromEuler(jf.set(...r)),ep.set(...a)),this.bones?Ks.premultiply(this.bones[i.bone||0].matrixWorld):Ks.premultiply(this.base),Qf.getNormalMatrix(Ks);let o=t.attributes.position,l=t.attributes.normal,c=Ks.determinant()<0;zl.set(e);let h=1e9,u=-1e9,d=this.pos.length/3,p=i.shade??.22,g=new Map;for(let x=0;x<o.count;x++){let m=c?x-x%3+(2-x%3):x;Ei.fromBufferAttribute(o,m).applyMatrix4(Ks),this.pos.push(Ei.x,Ei.y,Ei.z),Ei.y<h&&(h=Ei.y),Ei.y>u&&(u=Ei.y),Ei.fromBufferAttribute(l,m).applyMatrix3(Qf).normalize(),this.nor.push(Ei.x,Ei.y,Ei.z),this.glow.push(i.glow||0),this.bone&&this.bone.push(i.bone||0)}for(let x=d;x<this.pos.length/3;x++){let m=(this.pos[x*3+1]-h)/(u-h||1),f=1-p*(1-m);this.col.push(zl.r*f,zl.g*f,zl.b*f);let v=this.pos.slice(x*3,x*3+3).map(y=>Math.round(y*500)).join(),M=g.get(v)||g.set(v,[0,0,0]).get(v);for(let y=0;y<3;y++)M[y]+=this.nor[x*3+y]}for(let x=d;x<this.pos.length/3;x++){let m=g.get(this.pos.slice(x*3,x*3+3).map(M=>Math.round(M*500)).join()),f=Math.hypot(...m)||1,v=i.noInk?0:1;this.fat.push(m[0]/f*v,m[1]/f*v,m[2]/f*v)}return this}at(t,e,i,n=0,r=1){return this.base.compose(tp.set(t,e,i),Kf.setFromEuler(jf.set(0,n,0)),ep.set(r,r,r)),this}geometry(){let t=new Ae,e=(i,n,r)=>t.setAttribute(i,new zt(n,r));if(e("position",this.pos,3),e("normal",this.nor,3),e("color",this.col,3),e("glow",this.glow,1),e("fat",this.fat,3),this.bone){let i=this.bone.length,n=new Uint16Array(i*4),r=new Float32Array(i*4);for(let a=0;a<i;a++)n[a*4]=this.bone[a],r[a*4]=1;t.setAttribute("skinIndex",new $e(n,4)),t.setAttribute("skinWeight",new $e(r,4))}return t}mesh(t={}){let e=this.geometry(),i=new pe,n=new ne(e,t.mat||De.city);if(n.castShadow=t.cast??!0,n.receiveShadow=!0,i.add(n),i.body=n,t.ink!==!1){let r=new ne(e,De.ink);i.add(r),i.line=r}return i}};function ip(s,t,e,i={}){let n=i.px||128,r=document.createElement("canvas");r.width=Math.round(s*n),r.height=Math.round(t*n),e(r.getContext("2d"),r.width,r.height);let a=new un(r);a.colorSpace=Xe,a.anisotropy=4;let o=new ui(s,t);return o.setAttribute("glow",new zt(Array(4).fill(i.glow??.25),1)),new ne(o,i.mat?i.mat(a):null)}var Hi=s=>()=>{s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296};var Jh=-8,Qh=-8,rp=36,ap=44,Y_="#0b0d16",ql="#1b2a44",Gl="#ffcf87",Z_="#a8e6ff",Kh=[{x:5.75,z:25.4,r:6.2,c:"#ffb265",k:1},{x:14.25,z:21.5,r:6.2,c:"#ffb265",k:1},{x:5.75,z:16.6,r:6,c:"#ffb265",k:1},{x:14.25,z:9.4,r:6,c:"#ffb265",k:.95},{x:5.2,z:9.2,r:0,c:"#000",k:0,off:!0},{x:14.6,z:3.4,r:4.6,c:"#ffb265",k:.62},{x:4.4,z:3.4,r:0,c:"#000",k:0,off:!0}],J_=[...Kh.filter(s=>!s.off),{x:2.4,z:12.9,r:4.4,c:"#bff0ff",k:.62},{x:5.8,z:12.4,r:3.6,c:"#aee8ff",k:.6},{x:9.6,z:2.6,r:5.6,c:"#c77dff",k:.7},{x:9.6,z:.8,r:4,c:"#ff7ab8",k:.35},{x:4.5,z:6.5,r:2.4,c:"#ff8a70",k:.5},{x:17.9,z:15.6,r:4,c:"#ffd9a0",k:.62},{x:18.6,z:9.8,r:3.4,c:"#8fd0ff",k:.42},{x:4.6,z:18,r:3,c:"#ff9d5c",k:.55},{x:4.6,z:22,r:2.6,c:"#ff5f8f",k:.55},{x:15.6,z:25.8,r:2.8,c:"#7dffb0",k:.42},{x:12,z:23.4,r:3.8,c:"#dfeaff",k:.75},{x:12.5,z:21.6,r:2.6,c:"#dfeaff",k:.5},{x:12.5,z:17.2,r:2.4,c:"#fff0d0",k:.45},{x:1.6,z:8.4,r:2.6,c:"#ffca7a",k:.4},{x:15.6,z:11.5,r:2.2,c:"#e8f4ff",k:.5},{x:10,z:13,r:2.6,c:"#ff7a3c",k:.45},{x:18,z:7.6,r:3,c:"#ffd9a0",k:.3},{x:0,z:7.6,r:3,c:"#ffb265",k:.4}],Q_=[...Kh.filter(s=>!s.off).map(s=>({x:s.x,z:s.z,r:.55,c:s.c,k:1})),{x:5.1,z:12.4,r:.8,c:"#aee8ff",k:.9,sy:3},{x:9.6,z:1.6,r:1.4,c:"#c77dff",k:.9},{x:4.1,z:18,r:.8,c:"#ff9d5c",k:.8,sy:1.5},{x:4.1,z:22,r:.8,c:"#ff5f8f",k:.9,sy:1.5},{x:15.9,z:25.8,r:.7,c:"#7dffb0",k:.8,sy:1.5},{x:12,z:24.6,r:.6,c:"#dfeaff",k:.8},{x:4.5,z:6.5,r:.5,c:"#ff8a70",k:.8},{x:10,z:13,r:.6,c:"#ff7a3c",k:.7},{x:15.6,z:11.5,r:.5,c:"#e8f4ff",k:.7}];function np(s,t){let e=document.createElement("canvas");e.width=rp*t,e.height=ap*t;let i=e.getContext("2d");i.fillStyle="#000",i.fillRect(0,0,e.width,e.height),i.globalCompositeOperation="lighter";for(let r of s){if(!r.k)continue;i.save(),i.translate((r.x-Jh)*t,(r.z-Qh)*t),i.scale(1,r.sy||1);let a=r.r*t,o=i.createRadialGradient(0,0,0,0,0,a);o.addColorStop(0,r.c),o.addColorStop(.35,pa(r.c,.55)),o.addColorStop(.7,pa(r.c,.16)),o.addColorStop(1,"rgba(0,0,0,0)"),i.globalAlpha=r.k,i.fillStyle=o,i.beginPath(),i.arc(0,0,a,0,7),i.fill(),i.restore()}let n=new un(e);return n.flipY=!1,n.generateMipmaps=!1,n.minFilter=n.magFilter=ke,n}var pa=(s,t)=>"#"+new Gt(s).multiplyScalar(t).getHexString();function K_(s){let e=document.createElement("canvas"),i=s.w+12,n=s.h+14;e.width=i*52,e.height=n*52;let r=e.getContext("2d"),a=Hi(7),o=6,l=6,c=(x,m)=>{let f=Math.max(0,Math.min(s.w-1,x)),v=Math.max(0,Math.min(s.h-1,m)),M=s.ground[v][f];return M==="#"&&(M=m<7?"p":"r"),m>=s.h&&(x===4||x===5||x===14||x===15)&&(M="p"),x<0&&m!==7&&m!==8&&(M="p"),M},h={p:["#6d7083","#646779","#757889"],r:["#4b4e60","#484b5e","#4e5163"],y:["#5a5560","#46424f","#4f4a55"],i:["#c9c2ae","#8f3f45"]};for(let x=-l;x<n-l;x++)for(let m=-o;m<i-o;m++){let f=c(m,x),v=(m+o)*52,M=(x+l)*52;if(f==="i"){for(let y=0;y<2;y++)for(let T=0;T<2;T++)r.fillStyle=h.i[(y+T)%2],r.fillRect(v+y*52/2,M+T*52/2,52/2,52/2);continue}if(r.fillStyle=f==="p"?"#50536a":h[f][0],r.fillRect(v,M,53,53),f==="p")for(let T=0;T<2;T++)for(let b=0;b<2;b++){let _=b%2?13:0;r.fillStyle=h.p[Math.floor(a()*3)],r.fillRect(v+T*52/2+1+_*0,M+b*52/2+1,52/2-2,52/2-2),r.fillStyle="rgba(255,255,255,.05)",r.fillRect(v+T*52/2+1,M+b*52/2+1,52/2-2,1.5)}else for(let y=0;y<46;y++){r.fillStyle=a()<.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.13)";let T=1+a()*2.5;r.fillRect(v+a()*52,M+a()*52,T,T)}if(f==="y"&&a()<.5){r.strokeStyle="rgba(0,0,0,.25)",r.lineWidth=1.5,r.beginPath();let y=v+a()*52,T=M+a()*52;r.moveTo(y,T);for(let b=0;b<4;b++)r.lineTo(y+=(a()-.5)*30,T+=(a()-.5)*30);r.stroke()}}r.save(),r.translate(o*52,l*52),r.scale(52,52);let u="rgba(214,214,220,.82)",d="rgba(214,170,60,.8)";r.fillStyle=u;for(let x=10.2;x<34;x+=2)x>21.5&&x<25||r.fillRect(9.94,x,.12,1.1);for(let x=-6;x<26;x+=2)(x<5||x>13)&&r.fillRect(x,7.94,1.1,.12);r.fillStyle="rgba(214,214,220,.88)";for(let x=6.15;x<13.9;x+=1)r.fillRect(x,23.05,.52,1.9);r.fillStyle=u;for(let x=6.1;x<13.8;x+=.4)r.fillRect(x,22.72,.22,.08),r.fillRect(x,25.2,.22,.08);r.fillStyle=d;for(let x of[6.12,6.27,13.68,13.83])r.fillRect(x,9.6,.06,13),r.fillRect(x,25.4,.06,8);for(let x of[7.12,7.27,8.68,8.83])r.fillRect(-6,x,12,.06),r.fillRect(14,x,12,.06);r.save(),r.translate(8,21.3),r.scale(1,2.1),r.fillStyle="rgba(214,214,220,.55)",r.font='700 0.62px "Barlow Condensed", sans-serif',r.textAlign="center",r.fillText("SLOW",0,0),r.restore(),r.save(),r.translate(12.1,12.4),r.scale(1,1.6),r.fillStyle="rgba(214,170,60,.6)",r.font='700 0.55px "Barlow Condensed", sans-serif',r.textAlign="center",r.fillText("BUS STOP",0,0),r.restore(),r.lineCap="round";for(let x of[0,.5])r.strokeStyle="rgba(8,8,14,.45)",r.lineWidth=.16,r.beginPath(),r.moveTo(11.8+x,27),r.bezierCurveTo(12+x,22,9+x,19.5,10.6+x,16.2),r.stroke();let p=(x,m,f,v)=>{let M=r.createRadialGradient(x,m,0,x,m,f);M.addColorStop(0,`rgba(6,5,12,${v})`),M.addColorStop(1,"rgba(6,5,12,0)"),r.fillStyle=M,r.beginPath(),r.arc(x,m,f,0,7),r.fill()};p(10,14.5,4,.75),p(9.7,2.4,3.6,.6),p(12.5,19.5,1.2,.5),p(7,10.5,1.3,.5),p(17.6,11,1.6,.5),p(2.6,8.5,1.8,.45),p(8.5,18.5,1.8,.45);for(let[x,m]of[[8.4,20.3],[11.2,12.2],[3.2,7.5]]){r.fillStyle="#23263a",r.beginPath(),r.arc(x,m,.34,0,7),r.fill(),r.strokeStyle="#4a4e66",r.lineWidth=.05,r.beginPath(),r.arc(x,m,.27,0,7),r.stroke();for(let f=-2;f<=2;f++)r.fillStyle="#4a4e66",r.fillRect(x-.2,m+f*.09-.015,.4,.03)}for(let x of[12.6,17.8,26.4])for(let m of[6.1,13.5]){r.fillStyle="#14162a",r.fillRect(m,x,.4,.55),r.fillStyle="#3c405a";for(let f=0;f<4;f++)r.fillRect(m+.04,x+.07+f*.12,.32,.05)}r.lineWidth=.035;for(let x=0;x<26;x++){let m=a()*20,f=a()*28;r.strokeStyle="rgba(8,8,16,.4)",r.beginPath(),r.moveTo(m,f);for(let v=0;v<5;v++)r.lineTo(m+=(a()-.5)*.9,f+=(a()-.5)*.9);r.stroke()}r.strokeStyle="rgba(222,214,236,.30)";for(let x=0;x<60;x++){let m=a()*7,f=1.2+a()*3.4;r.lineWidth=.02+a()*.06,r.beginPath(),r.moveTo(9.7,1.9),r.quadraticCurveTo(9.7+Math.cos(m)*f*.5+a()-.5,2+Math.abs(Math.sin(m))*f*.5,9.7+Math.cos(m)*f,2+Math.abs(Math.sin(m))*f),r.stroke()}r.restore();let g=new un(e);return g.colorSpace=Xe,g.anisotropy=4,g.flipY=!1,{t:g,W:i,D:n,OX:o,OZ:l}}function j_(s){let e=document.createElement("canvas");e.width=rp*10,e.height=ap*10;let i=e.getContext("2d"),n=Hi(21);i.fillStyle="#404040",i.fillRect(0,0,e.width,e.height);let r=(o,l,c,h)=>{i.save(),i.translate((o-Jh)*10,(l-Qh)*10),i.scale(1,.6+n()*.8);let u=i.createRadialGradient(0,0,0,0,0,c*10);u.addColorStop(0,`rgba(255,255,255,${h})`),u.addColorStop(.7,`rgba(255,255,255,${h*.5})`),u.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=u,i.beginPath(),i.arc(0,0,c*10,0,7),i.fill(),i.restore()};for(let o=0;o<90;o++){let l=n()*32-6,c=n()*38-4,h=s.ground[Math.floor(c)]?.[Math.floor(l)]==="r";r(l,c,.5+n()*(h?1.7:.8),h?.85:.45)}for(let o=9;o<30;o+=.8)r(6.3,o,.5,.6),r(13.7,o,.5,.6);i.fillStyle="#000",i.fillRect((0-Jh)*10,(10-Qh)*10,50,60);let a=new un(e);return a.flipY=!1,a.generateMipmaps=!1,a.minFilter=ke,a}var tv=["#7d4a4a","#6a4456","#8a5a4c","#5b4a63","#74505c"],er="#b9b2ba";function Hl(s,t,e,i,n,r,a){let o=a??r()<.22,l=r()<.3;s.add(C(i+.16,n+.14,.12,.02),er,{p:[t,e,.03],shade:.3}),s.add(C(i,n,.06,.01),o?l?Z_:Gl:ql,{p:[t,e,.08],glow:o?.75:.03,shade:o?.3:.5,noInk:!0}),s.add(C(i,.05,.05,.01),er,{p:[t,e+.02,.12]}),s.add(C(.04,n,.04,.01),er,{p:[t,e,.115]}),s.add(C(i+.28,.08,.2,.02),"#cfc8cc",{p:[t,e-n/2-.08,.1]}),o&&r()<.5&&s.add(C(i*.3,n*.96,.02,.005),"#8d5b4a",{p:[t-i*.34,e,.115],noInk:!0})}function ev(s){let t=new ri,e=Hi(s.seed),{w:i,d:n}=s,r=2.3,a=1.75,o=r+a*(s.floors-1),l=s.wall||tv[s.seed%5];t.add(C(i,o,n,.03),l,{p:[0,o/2,-n/2],shade:.35});for(let h=0;h<i*o*1.1;h++){let u=(e()-.5)*(i-.4),d=r+e()*(o-r-.2);t.add(C(.24,.09,.03,.01),new Gt(l).offsetHSL(0,0,e()<.5?.05:-.05),{p:[u,d,.012],noInk:!0,shade:0})}let c=Math.max(1,Math.round(i/1.5));for(let h=1;h<s.floors;h++)for(let u=0;u<c;u++)Hl(t,(u+.5)*i/c-i/2,r+(h-.48)*a,.72,1.05,e);if(t.add(C(i+.1,.16,.22,.03),er,{p:[0,r,.06],shade:.4}),t.add(C(i+.16,.24,.34,.05),er,{p:[0,o,.08],shade:.4}),s.flat)t.add(C(i,.4,.24,.03),l,{p:[0,o+.24,-.06]}),t.add(C(i*.4,.7,n*.4,.05),"#54566b",{p:[i*.15,o+.3,-n*.5]});else{t.add(zi([[-n/2-.1,0],[n/2+.1,0],[.1,1.15],[-.1,1.15]],i),"#3a3d55",{p:[0,o+.1,-n/2],r:[0,Math.PI/2,0],shade:.2});for(let h of[-1,1]){t.add(C(.5,1.5,.7,.04),l,{p:[h*(i/2-.32),o+.85,-n*.55]});for(let u of[-.16,.16])t.add(se(.09,.11,.32,7),"#a5583f",{p:[h*(i/2-.32),o+1.75,-n*.55+u]})}}if(s.ground==="shop"){let h=s.color,u=i-1.3;t.add(C(i-.1,1.75,.16,.03),pa(h,.55),{p:[0,.88,.05]}),t.add(C(u-.1,1.05,.08,.02),s.lit?Gl:"#22304c",{p:[-.5,1.05,.13],glow:s.lit?.6:.05,shade:.35});for(let d=0;d<=2;d++)t.add(C(.07,1.1,.08,.01),h,{p:[-.5-u/2+.05+d*(u-.1)/2,1.05,.18]});if(t.add(C(.72,1.6,.1,.02),h,{p:[i/2-.62,.8,.14]}),t.add(C(.46,.85,.05,.01),s.lit?Gl:ql,{p:[i/2-.62,1.05,.19],glow:s.lit?.5:.03}),t.add(C(i-.05,.5,.2,.03),h,{p:[0,1.98,.12]}),s.awning){let d=Math.round(i/.4);for(let p=0;p<d;p++)t.add(C(i/d,.05,.95,.01),p%2?"#d8d2d4":h,{p:[(p+.5)*i/d-i/2,1.62,.55],r:[.42,0,0]})}if(!s.lit)for(let d=0;d<9;d++)t.add(C(u-.12,.09,.05,.01),"#6e7286",{p:[-.5,.6+d*.115,.2],noInk:!0})}else if(s.ground==="door")t.add(C(1,1.9,.14,.03),er,{p:[i/2-.9,.95,.05]}),t.add(C(.72,1.6,.1,.02),s.color,{p:[i/2-.9,.82,.11]}),t.add(C(.5,.16,.05,.01),Gl,{p:[i/2-.9,1.72,.13],glow:.7}),t.add(ae(.04),"#e0b84f",{p:[i/2-.66,.8,.18]}),t.add(C(1.2,.14,.5,.02),"#9a96a4",{p:[i/2-.9,.07,.25]}),Hl(t,-i/2+.95,1.15,.95,1.1,e,s.lit),i>3.4&&Hl(t,.15,1.15,.8,1.1,e);else for(let h=0;h<c;h++)e()<.6&&Hl(t,(h+.5)*i/c-i/2,1.2,.7,1,e,!1);return t.add(se(.05,.05,o,6),"#2c2f44",{p:[-i/2+.12,o/2,.1]}),e()<.6&&t.add(ae(.2,10,6),"#c9c9d2",{p:[i*.3,r+1.9,.22],s:[1,1,.4]}),t}function iv(s){let e="#7c2733",i="#d9c9ad";s.add(C(11.8,4.1,3,.05),e,{p:[0,2.05,-1.5],shade:.4}),s.add(C(11.8+.3,.32,.5,.05),i,{p:[0,4.15,.05]}),s.add(C(11.8+.1,.55,.3,.04),"#1f2f63",{p:[0,2.32,.1]}),s.add(C(11.8+.2,.1,.36,.02),i,{p:[0,2.66,.1]}),s.add(C(11.8+.2,.1,.36,.02),i,{p:[0,1.98,.1]});for(let r=0;r<5;r++){let a=(r-2)*2.3;s.add(tr(.82,.13,14,Math.PI),i,{p:[a,2.95,.06]}),s.add(se(.78,.78,.1,18),r%2?"#2b2140":"#8a5a86",{p:[a,2.95,0],r:[Math.PI/2,0,0],glow:r%2?.05:.45});for(let o=1;o<4;o++)s.add(C(.05,.8,.05,.01),i,{p:[a+Math.cos(o*Math.PI/4)*.4,2.95+Math.sin(o*Math.PI/4)*.4,.08],r:[0,0,o*Math.PI/4-Math.PI/2]});if(s.add(C(.3,1.95,.24,.03),e,{p:[a-1.15,.98,.08]}),s.add(C(.4,.16,.32,.03),i,{p:[a-1.15,.08,.08]}),s.add(C(1.9,1.85,.1,.02),r===2?"#0a0612":"#33203a",{p:[a,.95,.02],shade:.5}),r!==2)for(let o=0;o<6;o++)s.add(C(.04,1.7,.04,.01),"#6b6f86",{p:[a-.75+o*.3,.9,.1]})}s.add(C(.3,1.95,.24,.03),e,{p:[5.75,.98,.08]});let n=Hi(5);for(let r=0;r<34;r++){let a=(n()-.5)*5,o=n()*3.6;s.add(C(.05+n()*.05,1+n()*1.8,.03,.005),"#d9d2e6",{p:[a,o*.6+.5,.2+n()*.5],r:[(n()-.5)*.9,0,(n()-.5)*1.7],glow:.08,noInk:!0})}for(let[r,a,o]of[[-1.9,1.7,1],[1.7,2.3,.8],[2.6,1.1,1.1],[-2.8,2.5,.7],[.2,3.2,.9]])s.add(ae(.3*o,10,8),"#cfc4dc",{p:[r,a,.35],s:[1,1.7,.9],shade:.5}),s.add(ae(.2*o,8,6),"#c77dff",{p:[r,a-.12*o,.5],s:[.8,1.3,.6],glow:.4,noInk:!0});return s}var nv=(s,t,e,i,n,r,a='"Barlow Condensed", sans-serif',o=700)=>{s.font=`${o} ${n}px ${a}`,s.textAlign="center",s.textBaseline="middle",s.fillText(t,e,i,r)},Vl=(s,t,e,i,n,r=.35,a)=>ip(t,e,(o,l,c)=>{o.fillStyle=i,o.fillRect(0,0,l,c),o.strokeStyle=n,o.globalAlpha=.5,o.lineWidth=c*.04,o.strokeRect(c*.1,c*.1,l-c*.2,c*.8),o.globalAlpha=1,o.fillStyle=n,nv(o,s,l/2,c*.54,c*.62,l*.9,a)},{glow:r,mat:o=>fa({map:o,rim:0})}),Wl=(s,t,e,i,n=.24,r=.18,a=[Math.PI/2,0,0])=>{s.add(se(n,n,r,14),"#14151f",{p:[t,e,i],r:a,shade:0}),s.add(se(n*.55,n*.55,r+.03,10),"#8d92a6",{p:[t,e,i],r:a,shade:0})};function sp(s,t,e={}){s.add(C(2.65,.4,1.12,.1),t,{p:[0,.42,0],shade:.4}),s.add(C(2.65*.97,.16,1.12*.98,.05),"#1a1c28",{p:[0,.24,0]}),s.add(C(1.55,.42,1.12*.92,.07,[.72,.86]),e.roof||t,{p:[-.12,.8,0],shade:.05}),s.add(C(1.18,.29,1.12*.94,.03,[.76,.93]),ql,{p:[-.12,.78,0],shade:.4,glow:.04,noInk:!0}),s.add(C(1.57,.28,1.12*.74,.03,[.74,.92]),ql,{p:[-.12,.775,0],shade:.4,glow:.04,noInk:!0});for(let r of[-.84,.84])for(let a of[-1.12/2+.05,1.12/2-.05])Wl(s,r,.24,a);for(let r of[-.36,.36])s.add(C(.06,.13,.24,.02),"#fff3d0",{p:[2.65/2-.02,.46,r],glow:e.lights?1:.12}),s.add(C(.06,.12,.22,.02),"#ff3b30",{p:[-2.65/2+.02,.48,r],glow:e.lights?.8:.15});s.add(C(.05,.12,.42,.01),"#e8e3c8",{p:[2.65/2+.01,.3,0]}),s.add(C(.05,.12,.42,.01),"#e0b23c",{p:[-2.65/2-.01,.34,0]}),s.add(C(.05,.05,.6,.01),"#0f1018",{p:[2.65/2+.01,.46,0]});for(let r of[-1,1])s.add(C(.12,.1,.1,.02),t,{p:[.5,.72,r*(1.12/2+.03)]}),s.add(C(.1,.03,.03,.005),"#9aa",{p:[-.1,.52,r*(1.12/2+.005)]}),s.add(C(.015,.34,.01,.002),Y_,{p:[.16,.42,r*(1.12/2+.003)],noInk:!0})}var sv=["#3f7f8c","#a8483f","#c9a24a"],rv={car(s,t){s.at(0,0,0,t.d>t.w?-Math.PI/2:.05),sp(s,sv[t.color||0],{lights:t.color===2}),t.color===1&&s.add(C(.8,.03,.7,.01),"#12131d",{p:[.85,.63,.1],r:[.05,.3,.04]})},cab(s){s.at(0,0,0,.03);let t="#1d1f2d";s.add(C(2.7,.46,1.16,.13),t,{p:[0,.45,0]}),s.add(C(1.5,.52,1.06,.12,[.82,.88]),t,{p:[-.2,.9,0]}),s.add(C(1.16,.32,1.1,.03,[.84,.92]),"#2c4266",{p:[-.2,.87,0],noInk:!0,glow:.05}),s.add(C(1.52,.3,.86,.03,[.84,.92]),"#2c4266",{p:[-.2,.87,0],noInk:!0,glow:.05});for(let e of[-.85,.85])for(let i of[-.54,.54])Wl(s,e,.25,i);s.add(C(.14,.13,.5,.03),"#ffb02e",{p:[.2,1.2,0],glow:1});for(let e of[-.38,.38])s.add(se(.1,.1,.06,10),"#fff3d0",{p:[1.34,.5,e],r:[0,0,Math.PI/2],glow:.9});s.add(C(.05,.26,.34,.03),"#a8adbd",{p:[1.36,.48,0]})},police(s,t){s.at(0,0,0,t.d>t.w?Math.PI/2-.12:0),sp(s,"#dfe4ee",{lights:!0});for(let e of[-1,1])for(let i=0;i<8;i++)for(let n=0;n<2;n++)s.add(C(.29,.12,.012,.002),(i+n)%2?"#1d4fd0":"#e9e23a",{p:[-1.05+i*.29,.36+n*.12,e*.567],noInk:!0,shade:0,glow:.12});s.add(C(.2,.1,.8,.03),"#2f6bff",{p:[-.12,1.06,0],glow:1})},van(s,t){s.at(0,0,0,Math.PI/2+.06);let e="#2a3147",i="#3b4562";s.add(C(2.85,1.02,1.55,.12),e,{p:[0,.92,0],shade:.35}),s.add(C(.9,.62,1.5,.12),i,{p:[1.02,.74,0]}),s.add(C(.1,.36,1.2,.03),"#7fc4e8",{p:[1.4,1.14,0],glow:.2}),s.add(C(2.6,.14,1.58,.03),"#ffb02e",{p:[-.1,.62,0],shade:0,glow:.12}),s.add(C(2.3,.1,1.2,.03),i,{p:[-.2,1.48,0]});for(let n of[-.85,.95])for(let r of[-.72,.72])Wl(s,n,.32,r,.32,.24);s.add(C(.12,.26,1.5,.04),"#12141f",{p:[1.46,.42,0]});for(let n of[-.55,.55])s.add(C(.08,.16,.26,.02),"#fff",{p:[1.46,.72,n],glow:1});for(let n of[-.5,.5])s.add(C(.16,.1,.3,.02),"#ffb02e",{p:[.7,1.56,n],glow:1});for(let n=0;n<3;n++)s.add(C(.5,.04,.8,.01),"#1a1f30",{p:[-.9+n*.62,1.54,0]})},bus(s){s.at(0,0,0,.035);let t="#c22b32",e="#8f1f2b",i=5.8;s.add(C(i,1.62,2.75,.12),t,{p:[0,.83,0],shade:.45}),s.add(C(i*.98,1.3,.12,.03),"#23263a",{p:[0,.78,1.36]});for(let[n,r]of[[-.78,.62],[.42,.62]]){s.add(C(i*.94,.03,r+.16,.01),"#e6dfd2",{p:[0,1.645,n],shade:0});for(let a=0;a<6;a++)if(!(n>0&&a===5)&&(s.add(C(.78,.035,r,.01),(a*3+(n>0?1:0))%7===2?"#090b14":"#2a4468",{p:[-2.25+a*.9,1.66,n],shade:0,glow:.08,noInk:!0}),(a*5+(n>0?2:0))%4===1))for(let o of[.4,1.3,2.3])s.add(C(.5,.012,.02,.002),"#a8c4e0",{p:[-2.25+a*.9,1.682,n],r:[0,o,0],noInk:!0})}s.add(C(3,.03,.4,.01),"#f0c64a",{p:[-.6,1.645,-.16],shade:0,glow:.08}),s.add(C(.8,.04,.85,.01),e,{p:[2.25,1.65,.5],shade:0});for(let n of[-1.8,1.7])for(let r of[.42,1.24])Wl(s,n,r,1.5,.36,.26,[0,0,Math.PI/2*0]);for(let n of[-1.8,1.7])s.add(C(.14,1.1,.14,.03),"#4a4e64",{p:[n,.83,1.46]});s.add(C(3,.16,.14,.03),"#5b6078",{p:[0,1,1.47]}),s.add(se(.12,.12,1.2,8),"#7a5a4a",{p:[.2,.5,1.48],r:[0,0,Math.PI/2]}),s.add(C(.9,.4,.2,.04),"#3a3e55",{p:[.3,.75,1.48]}),s.add(C(.06,1.3,2.3,.02),"#1b2036",{p:[2.9,.82,-.1]}),s.add(C(.07,.4,.3,.01),"#ffdf8a",{p:[2.92,.4,1],glow:.8}),s.add(C(.07,.4,.3,.01),"#ffdf8a",{p:[2.92,1.25,1],glow:.1});for(let[n,r,a]of[[-2.2,-1.5,.4],[.7,-1.52,1.2],[2.3,-1.5,2]])s.add(Ti(.16),"#2a2d40",{p:[n,.1,r],r:[a,a,0]})},statue(s){let t="#7c8494",e="#8f98a8";s.add(C(1.9,.24,1,.05),"#6c7080",{p:[0,.12,0]}),s.add(C(1.25,.9,.86,.06,[.9,.9]),t,{p:[0,.66,0],shade:.4}),s.add(C(1.3,.12,.9,.03),e,{p:[0,1.14,0]}),s.add(C(.6,.3,.02,.01),"#b08a4a",{p:[0,.68,.42]}),s.add(C(.5,.95,.42,.1,[.72,.8]),t,{p:[0,1.65,0],shade:.45}),s.add(C(.56,.4,.36,.1),e,{p:[0,2.12,0]}),s.add(ae(.17,10,8),e,{p:[.02,2.5,.03]}),s.add(C(.4,.07,.3,.02),t,{p:[.02,2.6,.06]}),s.add(Ne(.085,.5),t,{p:[.36,2.42,.05],r:[0,0,-.5]}),s.add(C(.2,.26,.2,.03),"#c9a25a",{p:[.55,2.86,.05],glow:.05}),s.add(Ne(.08,.3),t,{p:[-.33,1.95,.05],r:[0,0,.3]}),s.add(C(.66,1.05,.12,.05,[.75,1]),"#6b7383",{p:[0,1.68,-.24]});for(let i of[-.85,.85])s.add(se(.03,.03,.02,6),"#c9c",{p:[i,.26,.4]})},planter(s,t){let e=t.w-.12,i=t.d-.14;s.add(C(e,.5,i,.05,[1,1]),"#8b8795",{p:[0,.25,0],shade:.35}),s.add(C(e-.1,.05,i-.1,.01),"#2a2430",{p:[0,.5,0]});let n=Hi(t.x*7+t.z);for(let r=0;r<t.w*6;r++)s.add(Ti(.17+n()*.1),["#33573f","#3d6647","#2b4a3c"][r%3],{p:[(n()-.5)*(e-.3),.6+n()*.12,(n()-.5)*(i-.3)],r:[n()*3,n()*3,0]});for(let r=0;r<t.w*3;r++)s.add(ae(.045,6,5),"#e9a3b8",{p:[(n()-.5)*(e-.3),.82,(n()-.5)*(i-.3)]})},bench(s,t){s.at(0,0,0,t.rot?Math.PI:0);for(let e of[-.36,.36])s.add(C(.07,.62,.4,.02),"#2a2d40",{p:[e,.31,0]});for(let e=0;e<3;e++)s.add(C(.94,.045,.11,.01),"#8a5a3c",{p:[0,.38,-.08+e*.14]});for(let e=0;e<2;e++)s.add(C(.94,.11,.045,.01),"#8a5a3c",{p:[0,.5+e*.14,-.18]})},phonebox(s){let t="#c62a33";s.add(C(.84,.14,.84,.02),"#5a1720",{p:[0,.07,0]}),s.add(C(.78,1.72,.78,.03),"#ffd9a8",{p:[0,.98,0],glow:.5,shade:.5});for(let e of[-.37,.37])for(let i of[-.37,.37])s.add(C(.12,1.8,.12,.02),t,{p:[e,1,i]});for(let e=0;e<6;e++)s.add(C(.8,.045,.8,.005),t,{p:[0,.42+e*.24,0]});for(let e of[0,1])s.add(C(e?.8:.045,1.5,e?.045:.8,.005),t,{p:[0,1,0]});s.add(C(.8,.3,.8,.02),t,{p:[0,.26,0]}),s.add(C(.88,.26,.88,.03),t,{p:[0,1.92,0]}),s.add(C(.6,.13,.9,.01),"#fff0cf",{p:[0,1.92,0],glow:.9}),s.add(C(.9,.13,.6,.01),"#fff0cf",{p:[0,1.92,0],glow:.9}),s.add(C(.8,.16,.8,.06,[.6,.6]),t,{p:[0,2.12,0]})},pillarbox(s){let t="#c62a33";s.add(se(.3,.32,.14,14),"#14151f",{p:[0,.07,0]}),s.add(se(.27,.27,.78,14),t,{p:[0,.52,0]}),s.add(se(.31,.31,.08,14),t,{p:[0,.92,0]}),s.add(ae(.28,14,8),t,{p:[0,.94,0],s:[1,.5,1]}),s.add(C(.26,.05,.06,.01),"#12131c",{p:[0,.78,.25]}),s.add(C(.16,.12,.04,.01),"#f2ead6",{p:[0,.62,.265]})},bins(s,t){for(let[e,i]of[[-.24,"#2f5f4a"],[.24,"#3b3f55"]])s.add(C(.42,.66,.5,.04,[1.1,1.1]),i,{p:[e,.38,0],shade:.4}),s.add(C(.48,.09,.58,.03),pa(i,1.4),{p:[e,.76,0],r:[-.05,0,e>0?.12:0]});s.add(Ti(.17,1),"#14151f",{p:[.02,.14,.38]}),s.add(Ti(.13,1),"#1c1d2b",{p:[-.28,.1,.4]})},barrier(s,t){let e=t.w-.1;s.add(zi([[-.3,0],[.3,0],[.24,.16],[.1,.34],[.08,.72],[-.08,.72],[-.1,.34],[-.24,.16]],e),"#a9a6b0",{r:[0,Math.PI/2,0],shade:.35});for(let i=0;i<Math.round(e/.36);i++)s.add(C(.17,.2,.19,.01),i%2?"#e8e2dc":"#e0522f",{p:[-e/2+.2+i*.36,.55,0],shade:0,noInk:!0});for(let i of[-1,1])s.add(ae(.07,8,6),"#ffb02e",{p:[i*(e/2-.15),.79,0],glow:1})},crates(s,t){let e=t.h>1,i="#a5774a",n=(r,a,o,l,c)=>{s.add(C(l,l,l,.02),i,{p:[r,a,o],r:[0,c,0],shade:.4});for(let h of[-1,1])s.add(C(l+.04,.08,l+.04,.01),"#7c5636",{p:[r,a+h*(l/2-.05),o],r:[0,c,0]})};n(-.12,.34,.05,.66,.1),s.add(C(.3,.5,.5,.02),"#8d6a46",{p:[.36,.25,-.05]}),e?(n(0,.97,0,.58,-.25),s.add(C(.8,.06,.8,.01),"#4e7f8f",{p:[0,1.3,0],r:[0,.1,0]})):n(.1,.76,-.1,.24,.5)},skip(s){s.at(0,0,0,0),s.add(C(.9,.75,1.75,.03,[1.04,1.1]),"#c98b2c",{p:[0,.42,0],shade:.45}),s.add(C(.98,.09,1.95,.02),"#e0a33c",{p:[0,.82,0]}),s.add(C(.82,.06,1.75,.01),"#2b2430",{p:[0,.85,0]});let t=Hi(4);for(let e=0;e<12;e++)s.add(e%3?Ti(.13+t()*.12):C(.1,.08,.7,.01),["#6e6a78","#8a5a4c","#a5774a"][e%3],{p:[(t()-.5)*.6,.92+t()*.08,(t()-.5)*1.4],r:[t()*.4,t()*3,t()*.4]});for(let e of[-.5,0,.5])s.add(C(.98,.6,.06,.01),"#b0761f",{p:[0,.44,e]})},shelter(s){s.at(0,0,0,0);for(let t of[-.45,.45])s.add(C(.07,1.8,.07,.01),"#4a4f68",{p:[.4,.9,t]});s.add(C(.9,.09,1.1,.03),"#5a607c",{p:[.04,1.84,0]}),s.add(C(.5,.04,.7,.01),"#e8f4ff",{p:[.04,1.78,0],glow:1}),s.add(C(.05,1.35,.84,.01),"#9fdcff",{p:[.4,1.02,0],glow:.4,shade:.5}),s.add(C(.3,.06,.84,.01),"#c9442f",{p:[.2,.46,0]}),s.add(C(.1,1.9,.1,.01),"#3a3e55",{p:[-.42,.95,-.48]}),s.add(se(.2,.2,.05,14),"#d8323c",{p:[-.42,1.98,-.48],r:[Math.PI/2,0,0],glow:.5})},shelf(s){s.add(C(.7,1.36,1.8,.03),"#d8d4cc",{p:[0,.68,0],shade:.4});let t=Hi(9),e=["#d8443c","#e8b23c","#4a8fd0","#58a864","#e8e2dc","#a85cb0","#e87f3c"];for(let i of[-1,1])for(let n=0;n<3;n++)for(let r=0;r<9;r++)t()<.86&&s.add(C(.1,.18+t()*.12,.15,.01),e[Math.floor(t()*7)],{p:[i*.36,.28+n*.42,-.78+r*.195],shade:.1,noInk:!0,glow:.05});for(let i=0;i<7;i++)s.add(C(.22,.14,.2,.01),e[i],{p:[(t()-.5)*.3,1.43,-.75+i*.25],r:[0,t(),0],noInk:!0})},counter(s){s.add(C(.72,.72,1.85,.03),"#7c5a48",{p:[-.05,.36,0],shade:.4}),s.add(C(.8,.07,1.92,.02),"#d6d0c6",{p:[-.05,.75,0]}),s.add(C(.36,.26,.4,.03),"#2b2f42",{p:[-.05,.92,.35]}),s.add(C(.03,.16,.26,.01),"#7dffb0",{p:[.15,.98,.35],glow:1});for(let t=0;t<4;t++)s.add(se(.06,.06,.18,8),["#e8b23c","#d8443c","#58a864","#4a8fd0"][t],{p:[.05,.88,-.2-t*.17]})},freezer(s){s.add(C(.88,.62,.82,.05),"#e4e8f0",{p:[0,.33,0],shade:.35}),s.add(C(.74,.05,.68,.01),"#a8e6ff",{p:[0,.65,0],glow:.9}),s.add(C(.8,.14,.02,.01),"#d8443c",{p:[0,.42,.415]})},silk(s,t){let e=Hi(t.x*3+t.z),i=t.h>1;for(let n=0;n<5*t.w*t.d;n++)s.add(ae(.26+e()*.2,9,7),["#cfc4dc","#bfb2d0","#ddd4e6"][n%3],{p:[(e()-.5)*(t.w-.35),(i?.7:.25)*e()+.2,(e()-.5)*(t.d-.35)],s:[1,1.2+e()*.7,1],shade:.5});for(let n=0;n<4*t.w*t.d;n++)s.add(ae(.12,7,6),"#c77dff",{p:[(e()-.5)*(t.w-.3),.35+e()*(i?.9:.35),(e()-.5)*(t.d-.2)],glow:.55,noInk:!0})}};function op(s){let t=new pe,e={group:t,props:[],houses:[],glows:[],tops:[]};si.uGrid.value.set(s.w,s.h),si.uLight.value=np(J_,12),si.uSpots.value=np(Q_,12),si.uWet.value=j_(s);let i=K_(s);De.ground=fa({map:i.t,ground:!0});let n=new ui(i.W,i.D);n.rotateX(-Math.PI/2),n.translate(i.W/2-i.OX,0,i.D/2-i.OZ),n.setAttribute("glow",new zt([0,0,0,0],1));let r=n.attributes.uv;for(let f=0;f<r.count;f++)r.setY(f,1-r.getY(f));let a=new ne(n,De.ground);a.receiveShadow=!0,t.add(a);let o=new ne(new ui(200,200).rotateX(-Math.PI/2),new di({color:724508}));o.position.set(10,-.03,14),t.add(o);let l=new ri,c=(f,v,M,y)=>{let T=Math.hypot(M-f,y-v),b=Math.round(T);for(let _=0;_<b;_++){let E=(_+.5)/b;l.add(C(f===M?.16:T/b-.02,.1,f===M?T/b-.02:.16,.02),_%2?"#8f92a4":"#9a9daf",{p:[f+(M-f)*E,.03,v+(y-v)*E],noInk:!0})}};c(6,9,6,34),c(14,9,14,34),c(-6,7,26,7),c(-6,9,6,9),c(14,9,16,9),c(16,9,26,9);for(let f of Kh){let v=f.x,M=f.z,y=v<10?1:-1,T="#262a3e";l.add(se(.13,.17,.4,8),T,{p:[v,.2,M]}),l.add(se(.05,.075,3.1,8),T,{p:[v,1.75,M]}),l.add(tr(.3,.035,10,Math.PI/2),T,{p:[v+y*.3,3.2,M],r:[0,y>0?0:Math.PI,Math.PI/2]}),l.add(se(.07,.2,.18,8),T,{p:[v+y*.33,3.45,M]}),l.add(ae(.13,10,8),f.off?"#3a3e55":"#ffe2b0",{p:[v+y*.33,3.32,M],glow:f.off?0:2,noInk:!0}),f.off||e.glows.push({p:[v+y*.33,3.3,M],c:f.c,s:3.2,k:.75})}for(let[f,v]of[[5.8,22.8],[14.2,25.1]]){for(let M=0;M<6;M++)l.add(se(.05,.05,.32,8),M%2?"#14151f":"#e8e6ea",{p:[f,.16+M*.32,v],shade:0});l.add(ae(.17,12,9),"#ffab2e",{p:[f,2.08,v],glow:1.3}),e.glows.push({p:[f,2.08,v],c:"#ff9a2e",s:1.3,k:.55,blink:1})}let h=1.5;for(let f of s.walls){let v=f.side==="e",M=v?f.x+1:f.x+.5,y=v?f.z+.5:f.z+1;if(l.at(M,0,y,v?Math.PI/2:0),f.kind==="brick"){l.add(C(1.02,1.5,.2,.02),"#7d4a4a",{p:[0,.75,0],shade:.4}),l.add(C(1.06,.09,.28,.02),"#a8a2aa",{p:[0,1.53,0]});let T=Hi(f.z*9);for(let b=0;b<9;b++)for(let _ of[-1,1])l.add(C(.2,.08,.02,.005),T()<.5?"#935a58":"#66393d",{p:[(T()-.5)*.8,.15+T()*1.2,_*.1],noInk:!0,shade:0})}else if(f.kind==="wall")l.add(C(1.02,h,.18,.02),"#2f6470",{p:[0,h/2,0],shade:.35}),l.add(C(1.02,.04,.18,.005),"#0c1220",{p:[0,h+.01,0],shade:0,noInk:!0});else{l.add(C(1.02,.6,.18,.02),"#2f6470",{p:[0,.3,0],shade:.35}),l.add(C(1.02,.07,.26,.02),"#d6d0c6",{p:[0,.62,0]});for(let T of[-.48,.48])l.add(C(.07,.9,.12,.01),"#d6d0c6",{p:[T,1.05,0]});if(l.add(C(1.02,.08,.16,.01),"#0c1220",{p:[0,h,0],shade:0}),(f.x+f.z)%3)for(let T of[.5,-.7])l.add(zi([[-.4,-.38],[-.1,-.38],[-.38,.1+T*.2]],.015),"#bfe8ff",{p:[(T>0,0),1.02,0],r:[0,T>0?0:Math.PI,0],glow:.25,noInk:!0})}}l.at(0,0,0);for(let f of[12,13])l.add(C(.2,h,.1,.01),"#d6d0c6",{p:[5,h/2,f]});for(let f of[2,3])l.add(C(.1,h,.2,.01),"#d6d0c6",{p:[f,h/2,10]});l.add(C(.12,h,6,.02),"#2f6470",{p:[-.02,h/2,13]}),l.add(C(.13,.04,6,.005),"#0c1220",{p:[-.02,h+.01,13],noInk:!0}),l.add(C(.7,.05,1.6,.01),"#8a3f3f",{p:[.5,.03,14.6]});for(let f=0;f<5;f++)l.add(C(.24,.2,.2,.01),["#e8b23c","#4a8fd0","#d8443c","#58a864","#e8e2dc"][f],{p:[.3+f%2*.3,.12+(f>2?.2:0),15-f*.22]});let u=Hi(99);for(let f=0;f<70;f++){let v=u()*20,M=u()*28,y=s.ground[Math.floor(M)][Math.floor(v)];y==="#"||y==="i"||l.add(C(.14+u()*.1,.012,.1+u()*.08,.002),u()<.7?"#c9c5cf":"#d8a05c",{p:[v,.02,M],r:[0,u()*7,0],noInk:!0,shade:0})}for(let[f,v]of[[6.5,23.4],[13.6,22.6],[10.5,22.2],[16.4,9.3]])l.add(se(.03,.15,.42,9),"#f0642c",{p:[f,.23,v]}),l.add(se(.085,.11,.1,9),"#f4eee8",{p:[f,.27,v],noInk:!0}),l.add(C(.36,.04,.36,.01),"#d2501f",{p:[f,.02,v]});t.add(l.mesh()),s.props.forEach((f,v)=>{let M=new ri;rv[f.kind](M,f);let y=M.mesh();y.position.set(f.x+f.w/2,0,f.z+f.d/2),t.add(y),e.props[v]=y}),e.glows.push({p:[4.5,1.3,6.5],c:"#ff8a5a",s:2.4,k:.25},{p:[9.6,1.3,1.6],c:"#c77dff",s:5.5,k:.38,breathe:1},{p:[15.5,1.7,11.5],c:"#cfeaff",s:1.8,k:.3});let d=Vl("S.A.F.E.",1.3,.42,"#2a3147","#f4f0e8",.4,'"Saira Stencil One", sans-serif');d.position.set(11.98-.76,1.05,26.55),d.rotation.y=-Math.PI/2+.06,t.add(d);let p=d.clone();p.position.set(12.02+.76,1.05,26.5),p.rotation.y=Math.PI/2+.06,t.add(p);let g=Vl("BELLWETHER NEWS",4.4,.42,"#173a44","#bff0ff",1);g.position.set(5.14,1.42,12.9),g.rotation.y=Math.PI/2,t.add(g),e.glows.push({p:[5.4,1.4,12.9],c:"#8fe0ff",s:4.5,k:.2});let x=(f,v,M,y,T=[y])=>{let b=new pe,_=f.kind==="station"?iv(new ri):ev(f),E=_.mesh();if(b.add(E),b.position.set(v,0,M),b.rotation.y=[0,Math.PI/2,Math.PI,-Math.PI/2][y],t.add(b),f.sign){let D=Vl(f.sign,Math.min(f.w-.5,f.sign.length*.3+.5),.36,f.signBg||pa(f.color,.8),f.signFg||"#f6ead2",f.glow??.3,f.font);D.position.set(0,f.signY||1.98,.235+(f.kind?.03:0)),E.add(D)}if(f.neon){let D=Vl(f.neon,1.5,.42,"#1b0f24",f.neonC,1.5);D.position.set(0,2.75,.3),E.add(D);let O=new P(0,2.75,.6).applyEuler(b.rotation).add(b.position);e.glows.push({p:[O.x,O.y,O.z],c:f.neonC,s:3,k:.4,house:e.houses.length})}let I=new ri;I.add(C(f.w,.5,f.d,.02),f.wall||"#4a3f55",{p:[0,.25,-f.d/2],shade:.3}),I.add(C(f.w-.06,.03,f.d-.06,.005),"#171b31",{p:[0,.51,-f.d/2],shade:0,noInk:!0});let R=I.mesh();R.visible=!1,b.add(R),e.houses.push({full:E,stub:R,faces:T.map(D=>[[0,1],[1,0],[0,-1],[-1,0]][D]),x:v,z:M})};x({kind:"station",w:11.8,d:3,wall:"#5c1f2a",sign:"BELLWETHER STATION",signBg:"#1f2f63",signFg:"#f4f0e8",signY:2.32,glow:.7},10,1,0),x({w:4,d:4,floors:3,seed:11,ground:"shop",color:"#2d6b56",lit:!0,sign:"THE LANTERN",font:"Georgia, serif"},4,18,1),x({w:4,d:4,floors:3,seed:12,ground:"shop",color:"#7a2f55",lit:!0,awning:!0,sign:"NIGHT CAFE",neon:"OPEN LATE",neonC:"#ff5f9f"},4,22,1),x({w:4,d:4,floors:2,seed:13,ground:"door",color:"#3f5f8f",lit:!0},4,26,1),x({w:4,d:4,floors:3,seed:14,ground:"shop",color:"#4a4f77",sign:"HARDWARE"},4,30,1),x({w:2.9,d:3,floors:3,seed:21,ground:"door",color:"#6b2f3a"},3,3.5,1,[1]),x({w:1.9,d:4,floors:2,seed:22,ground:"plain",color:"#444"},2,6,1,[1]),x({w:2.9,d:3,floors:3,seed:23,ground:"door",color:"#2f5f4a",lit:!0},17,3.5,3),x({w:1.9,d:4,floors:2,seed:24,ground:"plain",color:"#444"},18,6,3),x({w:7,d:2,floors:3,seed:31,ground:"shop",color:"#8a5a2c",sign:"PAWNBROKER",awning:!0},16,18.5,3,[3,1]),x({w:4,d:4,floors:3,seed:33,ground:"shop",color:"#2f6b4a",lit:!0,sign:"LAUNDERETTE",neon:"24 HOURS",neonC:"#7dffb0"},16,26,3),x({w:4,d:4,floors:2,seed:34,ground:"door",color:"#6b3f2f"},16,30,3),x({w:6,d:4,floors:3,seed:41,ground:"plain",color:"#444",flat:!0,wall:"#4c4a60"},20.1,12,3),x({w:7,d:4,floors:2,seed:42,ground:"plain",color:"#444",flat:!0,wall:"#564a58"},20.1,18.6,3),x({w:5,d:4,floors:3,seed:43,ground:"plain",color:"#444"},20.1,25,3),x({w:6,d:5,floors:3,seed:51,ground:"shop",color:"#55456b",sign:"BOOKS"},-3,5.6,0),x({w:6,d:5,floors:3,seed:52,ground:"plain",color:"#444"},23.2,5.6,0);let m=new ri;return m.add(C(4,1.5,.2,.02),"#7d4a4a",{p:[18,.75,24],shade:.4}),m.add(C(4.05,.09,.28,.02),"#a8a2aa",{p:[18,1.53,24]}),m.add(C(.2,1.5,.2,.02),"#7d4a4a",{p:[16,.75,24]}),t.add(m.mesh()),e}var hs={id:"street",name:"Bellwether Street",w:20,h:28,ground:["####################","####pppppppppppp####","####pppppppppppp####","###pppppppppppppp###","###pppppppppppppp###","##pppppppppppppppp##","##pppppppppppppppp##","rrrrrrrrrrrrrrrrrrrr","rrrrrrrrrrrrrrrrrrrr","pppppprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrppyyyy","iiiiiprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrpp##yy","####pprrrrrrrrppyyyy","####pprrrrrrrrppyyyy","####pprrrrrrrrpp####","####pprrrrrrrrpp####","####pprrrrrrrrpp####","####pprrrrrrrrpp####"],walls:[...[0,1,3,4].map(s=>({x:s,z:9,side:"s",kind:s===0||s===4?"wall":"window"})),{x:4,z:10,side:"e",kind:"window"},{x:4,z:11,side:"e",kind:"window"},{x:4,z:13,side:"e",kind:"window"},{x:4,z:14,side:"e",kind:"window"},{x:4,z:15,side:"e",kind:"wall"},...[9,10,11,13,14].map(s=>({x:15,z:s,side:"e",kind:"brick"}))],props:[{kind:"bus",x:7,z:13,w:6,d:3,h:1.7,top:!0},{kind:"van",x:11,z:25,w:2,d:3,h:1.6,top:!0},{kind:"statue",x:9,z:5,w:2,d:1,h:2.4},{kind:"planter",x:5,z:4,w:2,d:1,h:.7,low:!0},{kind:"planter",x:13,z:4,w:2,d:1,h:.7,low:!0},{kind:"planter",x:7,z:6,w:1,d:1,h:.7,low:!0},{kind:"planter",x:12,z:6,w:1,d:1,h:.7,low:!0},{kind:"bench",x:7,z:3,w:1,d:1,h:.6,low:!0},{kind:"bench",x:12,z:3,w:1,d:1,h:.6,low:!0,rot:1},{kind:"phonebox",x:4,z:6,w:1,d:1,h:2},{kind:"cab",x:2,z:8,w:3,d:1,h:.95},{kind:"car",x:15,z:7,w:3,d:1,h:.9,color:1},{kind:"car",x:6,z:9,w:1,d:3,h:.9,color:0},{kind:"police",x:12,z:18,w:1,d:3,h:.95},{kind:"car",x:7,z:18,w:3,d:1,h:.9,color:2},{kind:"shelter",x:15,z:11,w:1,d:1,h:1.9,side:"w"},{kind:"pillarbox",x:5,z:18,w:1,d:1,h:1},{kind:"bins",x:14,z:16,w:1,d:1,h:.8,low:!0},{kind:"bins",x:4,z:21,w:1,d:1,h:.8,low:!0},{kind:"barrier",x:8,z:22,w:2,d:1,h:.7,low:!0},{kind:"barrier",x:11,z:22,w:2,d:1,h:.7,low:!0},{kind:"barrier",x:10,z:10,w:2,d:1,h:.7,low:!0},{kind:"crates",x:13,z:11,w:1,d:1,h:.8,low:!0},{kind:"crates",x:17,z:13,w:1,d:1,h:.8,low:!0},{kind:"crates",x:19,z:10,w:1,d:1,h:1.4},{kind:"skip",x:17,z:10,w:1,d:2,h:.9},{kind:"crates",x:18,z:18,w:1,d:1,h:.8,low:!0},{kind:"crates",x:17,z:22,w:1,d:1,h:.8,low:!0},{kind:"shelf",x:1,z:12,w:1,d:2,h:1.4},{kind:"shelf",x:3,z:13,w:1,d:2,h:1.4},{kind:"counter",x:0,z:10,w:1,d:2,h:.75,low:!0},{kind:"freezer",x:3,z:10,w:1,d:1,h:.7,low:!0},{kind:"silk",x:8,z:1,w:1,d:2,h:.7},{kind:"silk",x:11,z:1,w:1,d:2,h:.7},{kind:"silk",x:9,z:1,w:2,d:1,h:1.4}],start:[[8,25],[9,26],[7,26],[9,24]],exit:[9,27],nest:[9,2],pods:[{at:[[[8,11],[10,9],[11,11]],[[8,11],[9,9],[12,9]]],who:["grub","grub","duster"]},{at:[[[17,12],[18,14]],[[2,13],[2,11]]],who:["duster","duster"]},{at:[[[6,6],[8,7]],[[13,5],[11,7]]],who:["atlas","duster"]},{at:[[[8,4],[11,4]]],who:["grub","grub"],guard:!0}],civilians:[[0,13],[18,9],[3,6],[14,9],[16,14],[5,16]],civilianCount:3};var re={sight:10,eye:1.2,halfCover:20,fullCover:40,braceBonus:20,highGround:15,highStep:1,flankCrit:40,mothFlankCrit:15,dialledIn:15,reaction:.75,bleedTurns:3,hearing:12,drift:3,minHit:5,maxHit:100,nestEvery:3,nestLimit:4,barrierTurns:2,thumpRadius:2.3,fragRadius:1.9,arcJump:3.6};var ds=[[0,-1],[1,0],[0,1],[-1,0]],av={wall:9,brick:1.6,window:.7},ov=.5,jh=1.15,ma=class s{constructor(t,e){this.level=t,this.w=t.w,this.h=t.h,this.f=e||s.fresh(t)}static fresh(t){let e=t.w*t.h,i={block:Array(e).fill(0),stand:Array(e).fill(0),east:Array(e).fill(0),south:Array(e).fill(0),gone:[]};t.ground.forEach((n,r)=>[...n].forEach((a,o)=>{if(a==="#"){let l=r*t.w+o;i.block[l]=9,i.stand[l]=-1}}));for(let n of t.walls)(n.side==="e"?i.east:i.south)[n.z*t.w+n.x]=av[n.kind];for(let n of t.props)for(let r=n.z;r<n.z+n.d;r++)for(let a=n.x;a<n.x+n.w;a++){let o=r*t.w+a;i.block[o]=n.h,i.stand[o]=n.top?n.h:-1}return i}i(t,e){return e*this.w+t}inside(t,e){return t>=0&&e>=0&&t<this.w&&e<this.h}standAt(t,e){return this.inside(t,e)?this.f.stand[this.i(t,e)]:-1}propAt(t,e){return this.level.props.findIndex((n,r)=>!this.f.gone.includes(r)&&t>=n.x&&t<n.x+n.w&&e>=n.z&&e<n.z+n.d)}wall(t,e,i){return i===0?e>0?this.f.south[this.i(t,e-1)]:9:i===1?this.f.east[this.i(t,e)]:i===2?this.f.south[this.i(t,e)]:t>0?this.f.east[this.i(t-1,e)]:9}shelter(t,e,i){let[n,r]=ds[i],a=Math.max(0,this.standAt(t,e)),o=t+n,l=e+r,c=this.wall(t,e,i),h=this.inside(o,l)?this.f.block[this.i(o,l)]:9;return Math.max(c,h)-a}covers(t,e){return ds.map((i,n)=>{let r=this.shelter(t,e,n);return r>=jh?2:r>=ov?1:0})}coverFrom(t,e,i,n){let r=i-t,a=n-e,o=Math.hypot(r,a)||1,l=0;return this.covers(t,e).forEach((c,h)=>{c>l&&(r*ds[h][0]+a*ds[h][1])/o>.3&&(l=c)}),l}clear(t,e,i,n){if(e>n||e===n&&t>i)return this.clear(i,n,t,e);let r=this.f,a=Math.max(0,this.standAt(t,e))+re.eye,o=Math.max(0,this.standAt(i,n))+re.eye,l=i-t,c=n-e,h=Math.sign(l),u=Math.sign(c),d=Math.abs(l),p=Math.abs(c),g=_=>a+(o-a)*_,x=(_,E,I)=>r.east[this.i(h>0?_:_-1,E)]<=g(I)+.02,m=(_,E,I)=>r.south[this.i(_,u>0?E:E-1)]<=g(I)+.02,f=(_,E,I)=>r.block[this.i(_,E)]<=g(I)+.02,v=t,M=e,y=0,T=0,b=0;for(;y<d||T<p;){let _=d?(y+.5)/d:9,E=p?(T+.5)/p:9;if(Math.abs(_-E)<1e-9){let R=x(v,M,_)&&f(v+h,M,_)&&m(v+h,M,_),D=m(v,M,_)&&f(v,M+u,_)&&x(v,M+u,_);if(!R&&!D)return!1;v+=h,M+=u,y++,T++,b=_}else if(_<E){if(!x(v,M,_))return!1;v+=h,y++,b=_}else{if(!m(v,M,E))return!1;M+=u,T++,b=E}if(v===i&&M===n)return!0;let I=Math.min(d?(y+.5)/d:9,p?(T+.5)/p:9);if(!f(v,M,(b+I)/2))return!1}return!0}leans(t,e){let i=[[t,e]],n=this.standAt(t,e);for(let r=0;r<4;r++)if(!(this.shelter(t,e,r)<jh))for(let a of[(r+1)%4,(r+3)%4]){let o=t+ds[a][0],l=e+ds[a][1];this.wall(t,e,a)<jh&&this.standAt(o,l)>=0&&Math.abs(this.standAt(o,l)-n)<.4&&i.push([o,l])}return i}sees(t,e,i,n,r=re.sight){if(Math.hypot(t-i,e-n)>r+.01)return!1;if(this.clear(t,e,i,n))return!0;let a=this.leans(t,e),o=this.leans(i,n);return a.some(l=>o.some(c=>this.clear(l[0],l[1],c[0],c[1])))}look(t,e,i,n=re.sight){let r=this.leans(t,e),a=Math.ceil(n);for(let o=Math.max(0,e-a);o<=Math.min(this.h-1,e+a);o++)for(let l=Math.max(0,t-a);l<=Math.min(this.w-1,t+a);l++){let c=this.i(l,o);!i[c]&&Math.hypot(l-t,o-e)<=n+.01&&r.some(h=>this.clear(h[0],h[1],l,o))&&(i[c]=1)}return i}step(t,e,i,n,r={}){let a=t+i,o=e+n;if(!this.inside(a,o))return 0;let l=this.standAt(a,o),c=0;if(l<0){let d=r.smashes?this.propAt(a,o):-1;if(d<0||!this.level.props[d].low)return 0;l=0,c=.5}let h=Math.max(0,this.standAt(t,e));if(l-h>.4&&!r.climbs)return 0;if(i&&n)return Math.abs(l-h)>.4||!this.step(t,e,i,0,{climbs:r.climbs})||!this.step(t,e,0,n,{climbs:r.climbs})||!this.step(t+i,e,0,n,{climbs:r.climbs})||!this.step(t,e+n,i,0,{climbs:r.climbs})||this.standAt(a,o)<0?0:1.41;let u=this.wall(t,e,ds.findIndex(d=>d[0]===i&&d[1]===n));return u>.9+h&&!(r.climbs&&u<2)?0:(u>0&&(c+=.5),l-h>.4&&(c+=1),1+c)}reach(t,e,i,n=new Set,r={}){let a=this.i(t,e),o=new Map([[a,0]]),l=new Map,c=[[0,t,e]];for(;c.length;){let h=0;for(let x=1;x<c.length;x++)c[x][0]<c[h][0]&&(h=x);let[u,d,p]=c.splice(h,1)[0],g=this.i(d,p);if(!(u>o.get(g)))for(let x=-1;x<=1;x++)for(let m=-1;m<=1;m++){if(!m&&!x)continue;let f=this.step(d,p,m,x,r);if(!f)continue;let v=this.i(d+m,p+x),M=u+f;M>i+.01||n.has(v)||o.has(v)&&o.get(v)<=M+1e-9||(o.set(v,M),l.set(v,g),c.push([M,d+m,p+x]))}}return{cost:o,prev:l,start:a,path:h=>{let u=[];for(let d=h;d!==void 0;d=l.get(d))u.unshift([d%this.w,Math.floor(d/this.w)]);return u}}}smash(t){let e=this.level.props[t];if(this.f.gone.includes(t))return!1;this.f.gone.push(t);for(let i=e.z;i<e.z+e.d;i++)for(let n=e.x;n<e.x+e.w;n++){let r=this.i(n,i);this.f.block[r]=0,this.f.stand[r]=0}return!0}};var ai={shotgun:{name:"Breaching shotgun",dmg:[4,6],crit:15,critDmg:3,ammo:3,range:11,curve:[[1,25],[3,15],[5,0],[8,-25],[12,-45]],shots:1,sound:"shotgun"},rifle:{name:"Marksman rifle",dmg:[3,5],crit:15,critDmg:3,ammo:3,range:16,curve:[[1,-20],[3,-5],[5,0],[12,0],[16,-10]],shots:1,sound:"rifle"},lmg:{name:"Support gun",dmg:[3,4],crit:5,critDmg:2,ammo:4,range:13,curve:[[1,5],[4,5],[8,0],[13,-15]],shots:5,sound:"lmg"},smg:{name:"Compact carbine",dmg:[2,4],crit:10,critDmg:2,ammo:4,range:12,curve:[[1,20],[4,12],[7,0],[12,-20]],shots:3,sound:"smg"},dust:{name:"Wing dust",dmg:[1,3],crit:5,critDmg:1,ammo:99,range:10,curve:[[1,10],[6,0],[12,-15]],shots:1,sound:"dust"}};var Ie={bolt:{name:"Bolt",icon:"bolt",target:"move",cost:0,cd:3,text:"A full run that costs no action. Nothing gets a reaction shot at her."},thump:{name:"Thump",icon:"thump",target:"self",cost:1,cd:3,radius:"thumpRadius",dmg:3,stun:!0,text:"Stamps hard enough to split the road. Hurts and staggers every moth within 2 tiles, and shatters low cover."},leap:{name:"Leap",icon:"leap",target:"leap",cost:1,cd:2,range:7,text:"Clears anything within 7 tiles, and can land on roofs. Nothing gets a reaction shot at him."},after:{name:"After you",icon:"after",target:"ally",cost:1,cd:3,range:14,text:"Gives a teammate in sight another action, even if their turn is over."},barrier:{name:"Barrier",icon:"barrier",target:"tile",cost:1,cd:4,range:6,text:"A wall of hard light, 3 tiles wide. High cover for 2 turns."},frag:{name:"Frag",icon:"frag",target:"tile",cost:1,ends:!0,uses:2,range:8,radius:"fragRadius",dmg:3,friendly:!0,text:"Hurts everybody in the blast, friends too, and destroys low cover."},patch:{name:"Patch up",icon:"patch",target:"ally",cost:1,uses:2,range:5,heal:4,self:!0,text:"Restores 4 health. Gets somebody who is down back on their feet."},arc:{name:"Arc",icon:"arc",target:"enemy",cost:1,ends:!0,cd:3,range:9,dmg:2,stun:!0,text:"Never misses. Jumps to 2 more moths close by, and staggers all of them."}};var Re={rabbit:{callsign:"Rabbit",name:"Rae",full:"Rae",role:"Breacher",color:"#ff4d5e",cast:!0,hp:8,move:6,aim:70,weapon:"shotgun",powers:["bolt","thump"],passive:{id:"red",name:"Seeing red",text:"The first kill she makes each turn gives her an action back."},bio:"First through every door. Has been written up eleven times and has kept all eleven."},frog:{callsign:"Frog",name:"Freddie",full:"Name pending",role:"Marksman",color:"#7ee04a",cast:!0,hp:6,move:5,aim:80,weapon:"rifle",powers:["leap","after"],passive:{id:"vantage",name:"Vantage",text:"Hits harder from high ground: 1 more damage, 10 more aim."},bio:"The General's son. Everybody was ready to hate him, and then they saw him shoot."},three:{callsign:"Three",name:"Three",full:"Not cast yet",role:"Guardian",color:"#ffb02e",cast:!1,hp:9,move:5,aim:70,weapon:"lmg",powers:["barrier","frag"],passive:{id:"steady",name:"Steady",text:"Reaction shots are as accurate as ordinary ones."},bio:"File sealed."},four:{callsign:"Four",name:"Four",full:"Not cast yet",role:"Field tech",color:"#45b8ff",cast:!1,hp:7,move:5,aim:72,weapon:"smg",powers:["patch","arc"],passive:{id:"medic",name:"Medic",text:"Stops a teammate bleeding out from 5 tiles away."},bio:"File sealed."}},kn={grub:{name:"Grub",hp:3,move:6,aim:75,melee:[2,3],cover:!1,climbs:!0,tip:"Fast. Bites. Cover does nothing against it."},duster:{name:"Duster",hp:4,move:5,aim:60,weapon:"dust",cover:!0,climbs:!0,tip:"Shoots from cover. Get round the side of it."},atlas:{name:"Atlas",hp:10,move:4,aim:75,melee:[3,5],armour:1,cover:!1,smashes:!0,tip:"Armoured. Goes through low cover to reach you."},clutch:{name:"Clutch",hp:12,move:0,aim:0,cover:!1,still:!0,tip:"A grub crawls out of it every few turns. Destroy it."}};var lv=s=>({climbs:he(s).climbs,smashes:he(s).smashes}),ga=(s,t,e)=>{let i=s.field.reach(t.x,t.z,e,s.taken(t),lv(t));return{r:i,list:[...i.cost.keys()].filter(n=>s.field.f.stand[n]>=0).map(n=>({i:n,x:n%s.field.w,z:Math.floor(n/s.field.w),c:i.cost.get(n)}))}},xa=(s,t,e,i)=>{let n=e.path(i).slice(1);n.length&&s.walk(t,n,{how:t.kind==="duster"?"fly":"run"})},Xl=(s,t,e)=>{let i=0;for(let n of s.up)Math.hypot(n.x-t,n.z-e)<13&&s.field.sees(n.x,n.z,t,e)&&(i+=[22,9,3][s.field.coverFrom(t,e,n.x,n.z)]);return i};function lp(s,t){let e=he(t),{r:i,list:n}=ga(s,t,e.move*.75);if(!s.up.length)return;let r=null,a=-1e9,o=l=>Math.min(...s.up.map(c=>Math.hypot(c.x-l.x,c.z-l.z)));for(let l of n){let c=e.cover?-Xl(s,l.x,l.z)-Math.abs(o(l)-7)-l.c*.3:-Math.abs(o(l)-5)*1.5-(s.up.some(h=>s.field.sees(h.x,h.z,l.x,l.z))?4:0)-l.c*.1;c>a&&(a=c,r=l)}r&&r.i!==i.start&&xa(s,t,i,r.i)}var $l=s=>[...s.up,...s.civs.filter(t=>s.visible(t))];function cv(s,t){let e=he(t),i=ga(s,t,e.move),n=e.move*2,r=t.stun?1:2,a=(d,p)=>Math.max(Math.abs(d.x-p.x),Math.abs(d.z-p.z))===1&&s.field.clear(d.x,d.z,p.x,p.z),o=null,l=-1e9;for(let d of $l(s))for(let p of r===2?i.list:[i.list.find(g=>g.c===0)])if(p&&a(p,d)){let g=20-p.c*.4+(d.side==="civ"?-9:0)+(d.hp<=e.melee[1]?6:0)-d.hp*.5-s.moths.filter(x=>x!==t&&a(x,d)).length*3-Xl(s,p.x,p.z)*.05;g>l&&(l=g,o={p,t:d})}if(o){xa(s,t,i.r,o.p.i),t.state==="ok"&&a(t,o.t)&&o.t.state==="ok"&&s.fire(t,o.t);return}let c=ga(s,t,r===2?n:e.move),h=dv(s,t);if(!h)return;let u=null;l=-1e9;for(let d of c.list){let g=-hv(s,d,h)-(Xl(s,d.x,d.z)?1.5:0);g>l&&(l=g,u=d)}u&&xa(s,t,c.r,u.i)}function hv(s,t,e){let i=e.x+","+e.z;if(s.maps?.key!==i+s.s.turn){let n=s.field.reach(e.x,e.z,60,new Set,{climbs:!0});s.maps={key:i+s.s.turn,cost:n.cost}}return s.maps.cost.get(t.i??s.field.i(t.x,t.z))??99}var dv=(s,t)=>$l(s).filter(e=>e.side==="squad"||Ve(e,t)<5).sort((e,i)=>Ve(e,t)-Ve(i,t))[0];function uv(s,t){let e=he(t),i=vn(t),{r:n,list:r}=ga(s,t,e.move),a=t.stun?1:2,o=null,l=-1e9,c=r.find(d=>d.c===0),h=d=>{let p=0,g=null;for(let x of $l(s)){if(Math.hypot(x.x-d.x,x.z-d.z)>i.range||!s.field.sees(d.x,d.z,x.x,x.z))continue;let m=x.side==="civ"?{hit:60,dmg:[2,3],crit:0,flanked:!1}:s.odds(t,x,{x:d.x,z:d.z}),f=m.hit*.3+(m.flanked?7:0)+(x.hp<=m.dmg[1]?5:0)+(x.side==="civ"?-9:0);f>p&&(p=f,g=x)}return{shot:p,at:g}};for(let d of a===2?r:[c]){let p=h(d),g=Math.min(...s.up.map(m=>Math.hypot(m.x-d.x,m.z-d.z))),x=p.shot-Xl(s,d.x,d.z)*.8-(g<3?8:0)-d.c*.25-(p.at?0:g*.8)+(s.field.standAt(d.x,d.z)>1?1:0);x>l&&(l=x,o={p:d,at:p.at})}if(!o||(o.p!==c&&xa(s,t,n,o.p.i),t.state!=="ok"))return;let u=h({x:t.x,z:t.z});if(u.at&&(u.at.side==="civ"?{hit:60}:s.odds(t,u.at)).hit>=22){u.at.side,s.fire(t,u.at);return}t.ow=!0,s.visible(t)&&s.ev.push({t:"status",id:t.id,what:"overwatch"})}function cp(s){for(let t of s.moths)t.ow=!1;for(let t of[...s.moths].sort((e,i)=>["duster","atlas","grub","clutch"].indexOf(e.kind)-["duster","atlas","grub","clutch"].indexOf(i.kind)))if(!(t.state!=="ok"||s.s.over||he(t).still)){if(!t.awake){fv(s,t);continue}if(t.fresh){t.fresh=!1;continue}if(!$l(s).length)break;s.visible(t)&&s.ev.push({t:"focus",id:t.id}),he(t).melee?cv(s,t):uv(s,t),t.stun=!1}s.look()}function fv(s,t){let e=s.s.noise;if(s.moths.filter(o=>o.awake&&!he(o).still).length>2||!e||t.guard||Math.hypot(e[0]-t.x,e[1]-t.z)>re.hearing)return;let{r:i,list:n}=ga(s,t,re.drift),r=null,a=1e9;for(let o of n){let l=Math.hypot(o.x-e[0],o.z-e[1]);l<a&&(a=l,r=o)}r&&r.c>0&&(xa(s,t,i,r.i),s.look(),s.notice())}var he=s=>(s.side==="squad"?Re:kn)[s.kind],vn=s=>ai[he(s).weapon],Ve=(s,t)=>Math.hypot(s.x-t.x,s.z-t.z),pv=(s,t)=>{if(t<=s[0][0])return s[0][1];for(let e=1;e<s.length;e++)if(t<=s[e][0]){let[i,n]=s[e-1],[r,a]=s[e];return n+(a-n)*(t-i)/(r-i)}return s[s.length-1][1]},us=class s{constructor(t,e){this.level=t,this.s=e,this.field=new ma(t,e.f),this.ev=[]}static begin(t,e=1,i=["rabbit","frog","three","four"]){let n={v:1,level:t.id,rng:e>>>0||1,turn:1,side:"squad",f:ma.fresh(t),units:[],barriers:[],seen:Array(t.w*t.h).fill(0),vis:Array(t.w*t.h).fill(0),nest:re.nestEvery,next:1,over:null,stats:{saved:0,lost:0,kills:0}},r=new s(t,n);i.forEach((o,l)=>{let c=Re[o];r.add({side:"squad",kind:o,x:t.start[l][0],z:t.start[l][1],hp:c.hp,max:c.hp,ap:2,ammo:ai[c.weapon].ammo,cd:{},uses:Object.fromEntries(c.powers.filter(h=>Ie[h].uses).map(h=>[h,Ie[h].uses])),awake:!0,kills:0,shots:0,hits:0,dealt:0})}),t.pods.forEach((o,l)=>{let c=r.pick(o.at);r.pod(o.who,c,l,o.guard)}),r.add({side:"moth",kind:"clutch",x:t.nest[0],z:t.nest[1],pod:99,awake:!1});let a=[...t.civilians];for(let o=0;o<t.civilianCount;o++){let[l]=a.splice(r.roll(a.length),1);r.at(l[0],l[1])||r.add({side:"civ",kind:"civ",x:l[0],z:l[1],hp:2,max:2,look:r.roll(4)})}return r.look(),r.ev=[],r}rand(){let t=this.s.rng=this.s.rng+1831565813>>>0;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}roll(t){return Math.floor(this.rand()*t)}pick(t){return t[this.roll(t.length)]}between([t,e]){return t+this.roll(e-t+1)}add(t){if(t.id=this.s.next++,t.state="ok",t.side==="moth"){let e=kn[t.kind];t.hp=t.max=e.hp,t.armour=e.armour||0,t.ap=0}return this.s.units.push(t),t}pod(t,e,i,n){let r=e.map(a=>[...a]);t.forEach((a,o)=>{let l=r[o%r.length],c=this.free(l[0],l[1]);this.add({side:"moth",kind:a,x:c[0],z:c[1],pod:i,guard:!!n,awake:!1})})}unit(t){return this.s.units.find(e=>e.id===t)}at(t,e){return this.s.units.find(i=>i.x===t&&i.z===e&&(i.state==="ok"||i.state==="down"))}get squad(){return this.s.units.filter(t=>t.side==="squad")}get up(){return this.s.units.filter(t=>t.side==="squad"&&t.state==="ok")}get moths(){return this.s.units.filter(t=>t.side==="moth"&&t.state==="ok")}get civs(){return this.s.units.filter(t=>t.side==="civ"&&t.state==="ok")}taken(t){return new Set(this.s.units.filter(e=>e!==t&&(e.state==="ok"||e.state==="down")).map(e=>this.field.i(e.x,e.z)))}free(t,e,i={}){let n=null,r=1e9;for(let a=0;a<this.field.h;a++)for(let o=0;o<this.field.w;o++){let l=Math.hypot(o-t,a-e);l<r&&this.field.standAt(o,a)===0&&!this.at(o,a)&&(r=l,n=[o,a])}return n}say(t,e){this.ev.push({t:"say",who:t,key:e})}done(){let t=this.ev;return this.ev=[],t}high(t){return Math.max(0,this.field.standAt(t.x,t.z))}sees(t,e){return this.field.sees(t.x,t.z,e.x,e.z)}visible(t){return this.up.some(e=>this.sees(e,t))}inView(){return this.moths.filter(t=>this.visible(t))}look(){let t=Array(this.field.w*this.field.h).fill(0);for(let e of this.squad)e.state==="ok"?this.field.look(e.x,e.z,t):e.state==="down"&&this.field.look(e.x,e.z,t,2);t.forEach((e,i)=>{e&&(this.s.seen[i]=1)}),this.s.vis=t}notice(){let t=[];for(let i of this.moths)if(!i.awake&&this.visible(i))for(let n of this.moths)n.pod===i.pod&&!n.awake&&(n.awake=!0,n.fresh=this.s.side==="moth",t.push(n));if(!t.length)return!1;this.ev.push({t:"reveal",ids:t.map(i=>i.id),vis:[...this.s.vis]});let e=t[0];this.say(null,e.kind==="clutch"?"see_clutch":t.some(i=>i.kind==="atlas")?"see_atlas":"contact");for(let i of t)he(i).still||lp(this,i);return!0}wakeAll(){for(let t of this.moths)t.awake=!0}noise(t,e){this.s.noise=[t,e]}odds(t,e,i={}){let n=he(t),r=he(e),a=i.x??t.x,o=i.z??t.z,l=[],c=this.field,h=Math.hypot(a-e.x,o-e.z),u=(T,b)=>(b=Math.round(b),b&&l.push([T,b]),b);if(n.melee)return{hit:Math.min(100,n.aim),crit:5,dmg:n.melee,parts:[["Aim",n.aim]],flanked:!1,cover:0};let d=ai[n.weapon],p=u("Aim",n.aim);p+=u(h<=5?"Close range":"Distance",pv(d.curve,h));let g=Math.max(0,c.standAt(a,o)),x=this.high(e),m=g-x>=re.highStep;m&&(p+=u("High ground",re.highGround+(n.passive?.id==="vantage"?10:0)));let f=0,v=!1;if((e.side==="squad"||r?.cover)&&(f=c.coverFrom(e.x,e.z,a,o),f&&(p+=u(f===2?"High cover":"Low cover",-(f===2?re.fullCover:re.halfCover)-(e.brace?re.braceBonus:0))),v=!f&&e.state!=="down"),t.dial===e.id&&(p+=u("Dialled in",re.dialledIn)),i.reaction&&n.passive?.id!=="steady"){let T=Math.round(p*re.reaction);u("Reaction",T-p),p=T}p=Math.max(re.minHit,Math.min(re.maxHit,Math.round(p)));let M=Math.min(100,d.crit+(v?t.side==="moth"?re.mothFlankCrit:re.flankCrit:0)),y=m&&n.passive?.id==="vantage"?1:0;return{hit:p,crit:i.reaction?0:M,dmg:[d.dmg[0]+y,d.dmg[1]+y],parts:l,flanked:v,cover:f,inRange:h<=d.range}}targets(t,e=t.x,i=t.z){let n=vn(t);return n?this.moths.filter(r=>Math.hypot(r.x-e,r.z-i)<=n.range&&this.visible(r)&&this.field.sees(e,i,r.x,r.z)):[]}harm(t,e,i,n={}){if(t.state==="dead"||t.state==="gone")return;t.armour&&!n.pierce&&(e=Math.max(1,e-t.armour));let r=Math.min(e,t.hp);if(t.hp-=e,i&&(i.dealt=(i.dealt||0)+r),this.ev.push({t:"hurt",id:t.id,dmg:e,crit:!!n.crit,hp:Math.max(0,t.hp)}),t.side==="moth"&&!t.awake)for(let a of this.moths)a.pod===t.pod&&(a.awake=!0);if(t.hp>0){n.stun&&(t.stun=!0,this.ev.push({t:"stun",id:t.id})),t.side==="squad"&&t.hp<=t.max/3&&this.say(t.id,"hurt");return}if(t.hp=0,t.ow=t.brace=!1,t.side==="squad"&&t.state==="ok"){t.state="down",t.bleed=re.bleedTurns,t.ap=0,this.ev.push({t:"down",id:t.id});let a=this.up.find(o=>o!==t);a&&this.say(a.id,"mate_down")}else{if(t.state="dead",this.ev.push({t:"dead",id:t.id,by:i?.id}),t.side==="squad"){let a=this.up[0];a&&this.say(a.id,"mate_dead")}t.side==="civ"&&(this.s.stats.lost++,this.say(null,"civ_dead")),t.side==="moth"&&(this.s.stats.kills++,i&&(i.kills=(i.kills||0)+1),t.kind==="clutch"?(this.wakeAll(),this.say(null,"clutch_dead")):i?.side==="squad"&&this.say(i.id,"kill"),i&&he(i).passive?.id==="red"&&!i.red&&this.s.side==="squad"&&(i.red=!0,i.bonus=!0))}this.look(),this.ev.push({t:"vis",vis:[...this.s.vis]}),this.check()}fire(t,e,i={}){let n=this.odds(t,e,i),r=this.roll(100)<n.hit,a=r&&this.roll(100)<n.crit,o=vn(t),l=this.between(n.dmg)+(a?o?.critDmg??2:0);return t.shots=(t.shots||0)+1,r&&(t.hits=(t.hits||0)+1),o&&t.side==="squad"&&t.ammo--,this.ev.push({t:he(t).melee?"bite":"shot",from:t.id,to:e.id,hit:r,crit:a,reaction:!!i.reaction}),t.side==="squad"&&this.noise(t.x,t.z),r?(t.dial=null,this.harm(e,l,t,{crit:a})):(t.dial=e.id,t.side==="squad"&&!i.reaction&&this.say(t.id,"miss")),r}walk(t,e,i={}){let n=l=>({t:"move",id:t.id,path:[[t.x,t.z]],vis:[],foes:[],seen:[l],how:i.how||"run"}),r=n(t.side!=="moth"||this.visible(t));this.ev.push(r);let a=!1,o=()=>{r=n(r.seen[r.seen.length-1]),this.ev.push(r)};t.brace=!1;for(let[l,c]of e){if(this.at(l,c)&&this.at(l,c)!==t)break;if(t.side==="moth"&&this.field.standAt(l,c)<0){let d=this.field.propAt(l,c);if(d<0)break;this.field.smash(d),this.ev.push({t:"smash",prop:d}),o()}t.x=l,t.z=c,r.path.push([l,c]),t.side==="squad"?(this.look(),r.vis.push([...this.s.vis]),r.foes.push(this.inView().map(d=>d.id)),r.seen.push(!0)):r.seen.push(this.visible(t));let h=this.ev.length;i.quiet||this.reactions(t);let u=t.side==="squad"&&this.notice();if(this.ev.length>h&&o(),t.state!=="ok"||this.s.over)break;if(u){a=!0;break}}return this.ev=this.ev.filter(l=>l.t!=="move"||l.path.length>1),t.side==="squad"&&t.state==="ok"&&this.rescue(t),a}reactions(t){let e=t.side==="squad"?this.moths:this.up;for(let i of e)!i.ow||t.state!=="ok"||i.state!=="ok"||t.side==="moth"&&!t.awake||Ve(i,t)>vn(i).range||!this.sees(i,t)||i.side==="squad"&&i.ammo<1||this.odds(i,t,{reaction:!0}).hit<20||(i.ow=!1,this.ev.push({t:"react",id:i.id}),this.fire(i,t,{reaction:!0}))}rescue(t){for(let e of this.civs)if(Math.max(Math.abs(e.x-t.x),Math.abs(e.z-t.z))<=1&&this.sees(t,e)){let i=this.field.reach(e.x,e.z,60,new Set),n=this.field.i(...this.level.exit);e.state="gone",this.s.stats.saved++,this.ev.push({t:"rescue",id:e.id,by:t.id,path:i.cost.has(n)?i.path(n).slice(0,14):[[e.x,e.z]]}),this.say(t.id,"rescue")}}can(t,e){if(this.s.over||this.s.side!=="squad"||t.state!=="ok")return!1;if(e==="fire")return t.ap>0&&t.ammo>0;if(e==="reload")return t.ap>0&&t.ammo<vn(t).ammo;if(e==="overwatch")return t.ap>0&&t.ammo>0;if(e==="brace")return t.ap>0;if(e==="steady")return t.ap>0&&this.savable(t).length>0;let i=Ie[e];return!!i&&he(t).powers.includes(e)&&t.ap>=Math.max(i.cost,i.cost===0?0:1)&&(t.ap>0||i.cost===0)&&!(t.cd[e]>0)&&!(i.uses&&!t.uses[e])}savable(t){let e=he(t).passive?.id==="medic"?5:1.5;return this.squad.filter(i=>i.state==="down"&&!i.steady&&Ve(i,t)<=e+.01&&this.sees(t,i))}range(t){return this.field.reach(t.x,t.z,he(t).move*2,this.taken(t))}leapSpots(t){let e=Ie.leap.range,i=[],n=this.taken(t);for(let r=0;r<this.field.h;r++)for(let a=0;a<this.field.w;a++){let o=Math.hypot(a-t.x,r-t.z),l=this.field.i(a,r);o>0&&o<=e&&this.field.standAt(a,r)>=0&&!n.has(l)&&this.s.seen[l]&&this.level.ground[r][a]!=="i"&&i.push([a,r])}return i}spend(t,e,i){t.ap=i?0:Math.max(0,t.ap-e),t.bonus&&(t.bonus=!1,t.ap+=1,this.ev.push({t:"status",id:t.id,what:"red"}),this.say(t.id,"red"))}move(t,e,i){let n=this.range(t),r=this.field.i(e,i),a=n.cost.get(r);if(!a||t.ap<1||t.state!=="ok")return[];let o=a<=he(t).move+.01?1:2;return o>t.ap?[]:(this.spend(t,o),this.walk(t,n.path(r).slice(1))&&o===2&&n.cost.get(this.field.i(t.x,t.z))<=he(t).move+.01&&(t.ap++,this.ev.push({t:"status",id:t.id,what:"refund"})),this.after(t),this.done())}shoot(t,e){return!this.can(t,"fire")||!this.targets(t).includes(e)?[]:(this.fire(t,e),this.spend(t,1,!0),this.after(t),this.done())}reload(t){return this.can(t,"reload")?(t.ammo=vn(t).ammo,this.ev.push({t:"status",id:t.id,what:"reload"}),this.spend(t,1),this.done()):[]}overwatch(t){return this.can(t,"overwatch")?(t.ow=!0,this.spend(t,1,!0),this.ev.push({t:"status",id:t.id,what:"overwatch"}),this.done()):[]}brace(t){return this.can(t,"brace")?(t.brace=!0,this.spend(t,1,!0),this.ev.push({t:"status",id:t.id,what:"brace"}),this.done()):[]}steady(t,e){return this.savable(t).includes(e)?(e.steady=!0,this.spend(t,1),this.ev.push({t:"status",id:e.id,by:t.id,what:"steady"}),this.done()):[]}blast(t,e,i,n){return this.s.units.filter(r=>(r.state==="ok"||r.state==="down")&&(n||r.side==="moth")&&Math.hypot(r.x-t,r.z-e)<=i&&(this.field.clear(t,e,r.x,r.z)||Math.hypot(r.x-t,r.z-e)<1.5))}shatter(t,e,i){this.level.props.forEach((n,r)=>{if(!(!n.low||this.s.f.gone.includes(r))){for(let a=n.z;a<n.z+n.d;a++)for(let o=n.x;o<n.x+n.w;o++)if(Math.hypot(o-t,a-e)<=i&&this.field.smash(r)){this.ev.push({t:"smash",prop:r});return}}})}barrierTiles(t,e,i){let n=e-t.x,r=i-t.z,a=Math.abs(n)>Math.abs(r)?[0,1]:[1,0];return[-1,0,1].map(o=>[e+a[0]*o,i+a[1]*o]).filter(([o,l])=>this.field.standAt(o,l)===0&&!this.at(o,l))}powerTargets(t,e){let i=Ie[e];return e==="after"?this.up.filter(n=>n!==t&&Ve(n,t)<=i.range&&this.sees(t,n)):e==="patch"?this.squad.filter(n=>(n.state==="down"||n.state==="ok"&&n.hp<n.max)&&Ve(n,t)<=i.range&&(n===t||this.sees(t,n))):e==="arc"?this.inView().filter(n=>Ve(n,t)<=i.range&&this.sees(t,n)):[]}arcChain(t){let e=[t];for(;e.length<3;){let i=e[e.length-1],n=this.moths.filter(r=>!e.includes(r)&&Ve(r,i)<=re.arcJump&&this.visible(r)).sort((r,a)=>Ve(r,i)-Ve(a,i))[0];if(!n)break;e.push(n)}return e}power(t,e,i){let n=Ie[e];if(!this.can(t,e))return[];let r=()=>{n.cd&&(t.cd[e]=n.cd),n.uses&&t.uses[e]--,this.spend(t,n.cost,n.ends)};if(e==="bolt"){let a=this.range(t),o=this.field.i(...i),l=a.cost.get(o);if(!l||l>he(t).move+.01)return[];r(),this.say(null,"bolt"),this.walk(t,a.path(o).slice(1),{quiet:!0,how:"bolt"})}else if(e==="leap"){if(!this.leapSpots(t).some(o=>o[0]===i[0]&&o[1]===i[1]))return[];r(),t.brace=!1;let a=[t.x,t.z];t.x=i[0],t.z=i[1],this.look(),this.ev.push({t:"leap",id:t.id,from:a,to:[...i],vis:[...this.s.vis],foes:this.inView().map(o=>o.id)}),this.high(t)>1&&this.say(t.id,"leap"),this.notice(),this.rescue(t)}else if(e==="thump"){let a=this.blast(t.x,t.z,re.thumpRadius);r(),this.ev.push({t:"thump",id:t.id}),this.shatter(t.x,t.z,re.thumpRadius),this.noise(t.x,t.z);for(let o of a)this.harm(o,n.dmg,t,{stun:!0});t.bonus&&this.spend(t,0)}else if(e==="after"){if(!this.powerTargets(t,e).includes(i))return[];r(),i.ap=Math.min(2,i.ap+1),i.ow=!1,this.ev.push({t:"status",id:i.id,by:t.id,what:"after"}),this.say(t.id,"after")}else if(e==="barrier"){let a=this.barrierTiles(t,i[0],i[1]);if(!a.length||Ve(t,{x:i[0],z:i[1]})>n.range)return[];r();for(let[o,l]of a){let c=this.field.i(o,l);this.s.f.block[c]=1.4,this.s.f.stand[c]=-1}this.s.barriers.push({cells:a,turns:re.barrierTurns}),this.look(),this.ev.push({t:"barrier",by:t.id,cells:a,vis:[...this.s.vis]})}else if(e==="frag"){if(Ve(t,{x:i[0],z:i[1]})>n.range)return[];let a=this.blast(i[0],i[1],re.fragRadius,!0);r(),this.ev.push({t:"frag",id:t.id,x:i[0],z:i[1]}),this.noise(...i),this.shatter(i[0],i[1],re.fragRadius);for(let o of a)this.harm(o,n.dmg,t,{pierce:!0})}else if(e==="patch"){if(!this.powerTargets(t,e).includes(i))return[];r();let a=i.state;i.state="ok",i.steady=!1,i.hp=Math.min(i.max,i.hp+(a==="down"?3:n.heal)),a==="down"&&(i.ap=0),this.look(),this.ev.push({t:"heal",id:i.id,by:t.id,hp:i.hp,up:a==="down",vis:[...this.s.vis]}),a==="down"&&this.say(i.id,"back_up")}else if(e==="arc"){if(!this.powerTargets(t,e).includes(i))return[];let a=this.arcChain(i);r(),this.ev.push({t:"arc",id:t.id,ids:a.map(o=>o.id)}),this.noise(t.x,t.z);for(let o of a)this.harm(o,n.dmg,t,{stun:!0,pierce:!0})}return this.after(t),this.done()}after(){this.look(),this.s.side==="squad"&&this.notice(),this.check()}endTurn(){if(this.s.over||this.s.side!=="squad")return[];this.s.side="moth",this.ev.push({t:"turn",side:"moth",turn:this.s.turn});for(let t of this.squad)if(t.state==="down"&&!t.steady)if(t.bleed--,t.bleed<=0){t.state="dead",this.ev.push({t:"dead",id:t.id,bled:!0});let e=this.up[0];e&&this.say(e.id,"mate_dead"),this.check()}else this.ev.push({t:"bleed",id:t.id,left:t.bleed});if(this.s.over||cp(this),this.s.over||this.hatch(),!this.s.over){this.s.side="squad",this.s.turn++;for(let t of this.s.barriers)if(--t.turns<=0){for(let[e,i]of t.cells){let n=this.field.i(e,i);this.s.f.block[n]=0,this.s.f.stand[n]=0}this.ev.push({t:"barrierEnd",cells:t.cells})}this.s.barriers=this.s.barriers.filter(t=>t.turns>0);for(let t of this.squad){t.ow=t.brace=t.red=t.bonus=!1,t.state==="ok"&&(t.ap=2);for(let e in t.cd)t.cd[e]>0&&t.cd[e]--}this.look(),this.ev.push({t:"vis",vis:[...this.s.vis]}),this.notice(),this.ev.push({t:"turn",side:"squad",turn:this.s.turn})}return this.done()}hatch(){let t=this.moths.find(n=>n.kind==="clutch");if(!t||!t.awake||--this.s.nest>0||(this.s.nest=re.nestEvery,this.moths.filter(n=>n.hatched).length>=re.nestLimit))return;let e=this.free(t.x,t.z+2);if(!e)return;let i=this.add({side:"moth",kind:"grub",x:e[0],z:e[1],pod:98,awake:!0,hatched:!0});this.ev.push({t:"spawn",id:i.id,x:i.x,z:i.z,seen:this.visible(i)}),this.visible(i)&&this.say(null,"hatch")}check(){if(!this.s.over){if(this.moths.length){if(!this.up.length){this.s.over="lose";for(let t of this.squad)t.state==="down"&&(t.state="dead")}}else{this.s.over="win";for(let t of this.squad)t.state==="down"&&(t.steady=!0);this.s.stats.saved+=this.civs.length}this.s.over&&this.ev.push({t:"over",win:this.s.over==="win"})}}};var td={control:{contact:["Contact. Movement ahead of you.","Eyes up. You have company.","I have shapes on thermal. They have seen you."],see_atlas:["That is an Atlas. Do not let it get its hands on anybody."],see_clutch:["There is the clutch. While it stands, they keep coming."],clutch_dead:["Clutch is down. Everything left on that street is coming for you."],hatch:["Another one out of the clutch.","It is still hatching. You need to end it."],civ_dead:["We lost one. Keep moving.","Civilian down. That is on all of us."],bolt:["Rae. Rae, wait for the others. RAE!","Rabbit is running. Of course she is.","RAE!"]},rabbit:{kill:["Next.","Stay down.","That was for the bus.","Pathetic.","Is that it?"],red:["I'm not finished.","More.","Who else wants some?"],miss:["Oh, come ON.","Hold STILL."],hurt:["It bit me. It actually bit me.","I'm fine. Shut up. I'm fine."],mate_down:["No. No, get UP.","Somebody's down! I'll kill all of them!"],mate_dead:["...","Don't say anything. Nobody say anything."],rescue:["Run. That way. Now.","Move your feet!"],back_up:["Took you long enough."]},frog:{kill:["One does try.","Quite dead, I think.","You may thank me later.","Next, please."],miss:["That was the wind.","Hm. Not like me."],hurt:["Steady on.","I felt that one."],mate_down:["Man down. I'm looking at them. Cover me.","Hold on. That is an order, not a request."],mate_dead:["I had the shot. I had the shot and I took too long.","I'll write to the family. It ought to be me."],rescue:["This way, please. Quick as you can.","You're quite safe. Off you go."],after:["After you.","Please. I insist."],leap:["Better view up here.","I have the high ground, for what it is worth."],back_up:["Much obliged."]},any:{kill:["Target down.","Clear.","Got it."],miss:["Missed.","No hit."],hurt:["I'm hit.","Taking damage."],mate_down:["{who} is down!","We need a medic on {who}!"],mate_dead:["{who} is gone."],rescue:["Go, go, go.","Behind us. Keep low."],back_up:["I'm up.","Back in it."]}},hp=[{id:"move",text:"Tap a tile to see how it looks from there. Tap it again to go."},{id:"cover",text:"Shields show cover. Stand beside something solid, with it between you and them."},{id:"two",text:"Everybody has 2 actions. Blue tiles cost 1, amber tiles cost both."},{id:"end",text:"When everybody is set, tap End turn."},{id:"fire",text:"Tap a moth to take aim. Shots from the side ignore its cover."},{id:"watch",text:"Overwatch holds your shot until something moves."}];var mv=0,Si=(s,t,e="")=>`<path d="${s}" fill="${t}" ${e}/>`;function Yl(s,t,e,i,n,r){let a=i*.62*r.open,o=h=>t+h*i*n,l=`M${o(-1)} ${e+a*.35} Q${o(-.55)} ${e-a*1.05} ${o(.15)} ${e-a*1.08} Q${o(.8)} ${e-a*.95} ${o(1.08)} ${e-a*.05+r.tilt}`,c=`Q${o(.7)} ${e+a*.95} ${o(0)} ${e+a*.98} Q${o(-.7)} ${e+a*.9} ${o(-1)} ${e+a*.35}Z`;return`<clipPath id="${s}"><path d="${l} ${c}"/></clipPath><path d="${l} ${c}" fill="#f1ecee"/><g clip-path="url(#${s})"><ellipse cx="${o(.08)}" cy="${e+r.look}" rx="${i*.5}" ry="${i*.66}" fill="${r.iris[0]}"/><ellipse cx="${o(.08)}" cy="${e+i*.26+r.look}" rx="${i*.39}" ry="${i*.38}" fill="${r.iris[1]}"/><ellipse cx="${o(.08)}" cy="${e+r.look}" rx="${i*.21}" ry="${i*.3}" fill="#120c16"/><path d="M${t-i*1.3} ${e-a*1.3}h${i*2.6}v${a*.95}q${-i*1.3} ${a*.3} ${-i*2.6} 0z" fill="#241828" opacity=".42"/><ellipse cx="${t-i*.14}" cy="${e-a*.3+r.look}" rx="${i*.15}" ry="${i*.17}" fill="#fff"/><circle cx="${t+i*.26}" cy="${e+a*.42+r.look}" r="${i*.075}" fill="#fff" opacity=".85"/></g>
  <path d="${l} L${o(1.32)} ${e-a*.42+r.tilt} Q${o(.95)} ${e-a*1.35} ${o(.12)} ${e-a*1.36} Q${o(-.62)} ${e-a*1.28} ${o(-1.05)} ${e+a*.42}Z" fill="${r.lash}"/>${r.liner?`<path d="M${o(1)} ${e+r.tilt} L${o(1.55)} ${e-a*.62+r.tilt} L${o(.9)} ${e-a*.4}Z" fill="${r.lash}"/><path d="M${o(-.55)} ${e+a*.88} Q${o(.4)} ${e+a*1.2} ${o(1.02)} ${e+a*.12}" stroke="${r.lash}" stroke-width="${i*.1}" fill="none" opacity=".75"/>`:`<path d="M${o(-.2)} ${e+a*1.04} Q${o(.55)} ${e+a*1.02} ${o(.95)} ${e+a*.35}" stroke="${r.lash}" stroke-width="${i*.06}" fill="none" opacity=".6"/>`}
  <path d="M${o(-.72)} ${e-a*1.55} Q${o(.15)} ${e-a*2.05} ${o(1.02)} ${e-a*1.32}" stroke="#7d4a48" stroke-width="${i*.07}" fill="none" opacity=".55"/>`}var Zl=(s,t,e,i,n,r,a=7)=>`<path d="M${s-i*e} ${t+n} Q${s+i*e*.1} ${t-9} ${s+i*e*1.1} ${t-n*.4} Q${s+i*e*.1} ${t-9+a} ${s-i*e} ${t+n+a}Z" fill="${r}"/>`;function dp(s,t,e){let i=e.jaw;return`<path d="M170 296 L166 372 Q200 398 236 372 L232 296Z" fill="${s}"/><path d="M168 318 Q200 372 234 322 L236 372 Q200 398 166 372Z" fill="${t}"/>
  <path d="M121 214 Q108 206 110 226 Q113 252 128 252Z M279 214 Q292 206 290 226 Q287 252 272 252Z" fill="${s}"/><path d="M118 220 Q113 224 119 242 M282 220 Q287 224 281 242" stroke="${t}" stroke-width="4" fill="none"/>
  <path d="M122 176 Q120 250 ${138-i} 282 Q${164-i} 322 200 336 Q${236+i} 322 ${262+i} 282 Q280 250 278 176 Q268 100 200 98 Q132 100 122 176Z" fill="${s}"/>
  <path d="M278 176 Q280 250 ${262+i} 282 Q${236+i} 322 200 336 Q222 312 236 282 Q256 240 254 176Z" fill="${t}" opacity=".62"/><path d="M122 176 Q132 158 200 160 Q268 158 278 176 Q276 120 200 104 Q124 120 122 176Z" fill="${t}" opacity=".85"/>
  <path d="M200 226 L195 252 Q200 258 207 254" stroke="${e.line}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M207 254 L214 250 L203 232Z" fill="${t}" opacity=".8"/>`}var ed=(s,t,e,i,n)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="${s}b" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${t}"/><stop offset="1" stop-color="${e}"/></linearGradient><linearGradient id="${s}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5474"/><stop offset="1" stop-color="#1f2436"/></linearGradient><linearGradient id="${s}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#0a0d1a" stop-opacity="0"/><stop offset="1" stop-color="#0a0d1a" stop-opacity=".75"/></linearGradient><radialGradient id="${s}g"><stop offset="0" stop-color="${n}" stop-opacity=".5"/><stop offset="1" stop-color="${n}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="500" fill="url(#${s}b)"/><circle cx="318" cy="120" r="210" fill="url(#${s}g)"/>${[[40,90,14],[84,40,9],[350,210,18],[24,250,22],[372,70,10],[330,320,12],[60,160,6]].map(([r,a,o])=>`<circle cx="${r}" cy="${a}" r="${o}" fill="${n}" opacity=".13"/>`).join("")}<path d="M-20 420 L420 250 V270 L-20 446Z" fill="${n}" opacity=".08"/>${i}<rect width="400" height="500" fill="url(#${s}f)"/></svg>`;function id(s,t,e={}){return`<path d="M16 500 Q22 420 92 398 L166 364 Q200 392 236 364 L308 398 Q378 420 384 500Z" fill="#262c42"/><path d="M308 398 Q378 420 384 500 H300Z" fill="#1a1f30"/>
  <path d="M146 352 Q200 392 256 352 L268 392 Q200 436 132 392Z" fill="#333b57"/><path d="M146 352 Q200 392 256 352 L258 362 Q200 402 144 362Z" fill="${t}"/><path d="M214 398 L268 392 L256 352 Q242 366 220 376Z" fill="#1f2438" opacity=".6"/>
  <path d="M96 412 L148 398 Q200 440 252 398 L304 412 L318 500 H82Z" fill="url(#${s}s)"/><path d="M96 412 L148 398 L156 404 L112 500 H82Z" fill="#fff" opacity=".07"/><path d="M200 428 V500" stroke="#171b2b" stroke-width="4"/><path d="M106 446 H186 V500 H98Z M214 446 H294 L302 500 H214Z" fill="#2a3048" stroke="#171b2b" stroke-width="3"/>
  <path d="M20 470 Q28 408 86 396 L112 402 L96 470 Q60 460 20 470Z" fill="${t}"/><path d="M20 470 Q28 408 86 396 L96 398 Q48 414 44 466Z" fill="#fff" opacity=".22"/><path d="M380 470 Q372 408 314 396 L288 402 L304 470 Q340 460 380 470Z" fill="#46506f"/><path d="M380 470 Q372 408 314 396 L304 399 Q350 412 358 466Z" fill="#fff" opacity=".10"/>
  <g transform="translate(130 470)"><path d="M-17 -16 H17 V4 Q15 18 0 26 Q-15 18 -17 4Z" fill="${t}"/><path d="M-13 -12 H13 V3 Q11 14 0 21 Q-11 14 -13 3Z" fill="none" stroke="#0d1120" stroke-width="1.6" stroke-dasharray="4 2.6"/>${e.badge||""}</g><rect x="232" y="458" width="46" height="12" rx="2" fill="#11162a"/><text x="255" y="468" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="11" fill="#e9e4da" letter-spacing="1">S.A.F.E.</text>`}function gv(s,t){let e="#f3cdb4",i="#cf9088",n="#e8dccb",r="#b9a48f",a="#fbf4e8",o="#ff4d5e",l="#2a1a28",c={open:.9,tilt:-4,look:1,iris:["#7d1f35","#e0485e"],lash:l,liner:!0},h=Si("M96 214 Q80 90 200 70 Q322 90 306 216 L318 290 L292 268 L296 316 L268 282 L262 300 L138 300 L130 282 L104 316 L108 268 L82 290Z",r)+Si("M82 290 L108 268 L104 316 L130 282 L128 250 L98 252Z M318 290 L292 268 L296 316 L268 282 L272 250 L302 252Z",o)+Si("M82 290 L94 262 L92 280Z M318 290 L306 262 L308 280Z","#ff97a0"),u=t?`<path d="M10 500 Q22 424 96 400 L168 366 Q200 390 234 366 L306 400 Q378 424 390 500Z" fill="#17141d"/><path d="M150 372 Q200 404 252 372 L262 500 H140Z" fill="#26202c"/><path d="M150 372 Q200 412 252 372 L254 384 Q200 424 148 384Z" fill="#100d15"/>
    <path d="M10 500 Q22 424 96 400 L150 376 L132 430 L162 452 L140 500Z" fill="#2c2733"/><path d="M390 500 Q378 424 306 400 L252 376 L272 430 L240 452 L262 500Z" fill="#221d29"/><path d="M96 400 L150 376 L132 430 L162 452" stroke="#0d0a12" stroke-width="3" fill="none"/>${[[104,416],[118,410],[126,436],[142,448],[96,432]].map(([x,m])=>`<circle cx="${x}" cy="${m}" r="3.6" fill="#c9cbd8"/><circle cx="${x-1}" cy="${m-1}" r="1.3" fill="#fff"/>`).join("")}
    <path d="M178 452 q8 -34 13 -38 q8 2 5 40 M222 452 q-8 -34 -13 -38 q-8 2 -5 40" fill="none" stroke="${o}" stroke-width="5" stroke-linecap="round"/><path d="M176 470 Q178 450 200 450 Q222 450 224 470 Q222 492 200 494 Q178 492 176 470Z" fill="none" stroke="${o}" stroke-width="5"/><path d="M186 466 l8 8 m0 -8 l-8 8 M206 466 l8 8 m0 -8 l-8 8" stroke="${o}" stroke-width="4" stroke-linecap="round"/>
    <path d="M166 340 Q200 366 236 340 L237 354 Q200 382 165 354Z" fill="#141019"/><circle cx="200" cy="370" r="7" fill="none" stroke="#c9cbd8" stroke-width="3"/>`:id(s,o,{badge:'<path d="M-6 0 q-5 -12 -1 -13 q5 2 5 11 M6 0 q5 -12 1 -13 q-5 2 -5 11" fill="#0d1120"/><ellipse cx="0" cy="4" rx="8" ry="7" fill="#0d1120"/>'}),d=dp(e,i,{jaw:0,line:"#9c5552"})+'<path d="M140 254 q14 8 30 4 M232 258 q14 2 28 -4" stroke="#e58d86" stroke-width="9" opacity=".22" fill="none" stroke-linecap="round"/>'+Yl(s+"l",161,216,25,-1,c)+Yl(s+"r",239,216,25,1,c)+Zl(159,181,27,-1,12,"#5b4038",8)+Zl(241,181,27,1,14,"#5b4038",8)+`<path d="M180 291 Q194 284 203 288 Q212 284 222 293" stroke="#7d3038" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M181 291 Q194 286 203 289 Q212 286 221 293 Q204 304 181 291Z" fill="#c2555c" opacity=".8"/><path d="M190 304 Q202 309 212 304" stroke="${i}" stroke-width="3" fill="none"/><circle cx="191" cy="253" r="3" fill="none" stroke="#dfe3ee" stroke-width="2"/><path d="M246 246 l14 15" stroke="#c98078" stroke-width="3" stroke-linecap="round"/>`,p=Si("M112 214 Q92 104 196 80 Q306 84 292 214 L282 176 L276 214 L262 158 L250 190 L236 150 L214 194 L206 152 L184 200 L176 158 L152 206 L150 164 L130 218 L126 184Z",i,'opacity=".55" transform="translate(3 9)"')+Si("M104 226 Q86 100 194 72 Q316 78 298 222 L286 176 L278 218 L262 152 L250 186 L236 142 L212 190 L206 146 L182 196 L176 150 L152 202 L150 158 L128 220 L124 184Z",n)+Si("M122 146 Q136 100 194 88 Q160 108 146 150 L136 176Z M214 90 Q262 98 280 142 Q254 112 224 106Z M182 110 Q170 130 170 150 L160 172 Q156 130 182 110Z",a,'opacity=".9"')+Si("M104 226 L124 184 L128 220 L118 252Z M298 222 L286 176 L278 218 L288 250Z",r),g=t?`${[[113,252],[114,262],[287,252]].map(([x,m])=>`<circle cx="${x}" cy="${m}" r="5" fill="none" stroke="#dfe3ee" stroke-width="2.6"/>`).join("")}<path d="M282 262 l8 0 l-2 22 l-4 0z" fill="#dfe3ee"/><path d="M252 336 q3 -11 6 0 M260 335 q3 -10 5 1 M251 341 q7 -7 14 0 q-1 8 -7 8 t-7 -8" stroke="${l}" stroke-width="2" fill="none" opacity=".75" transform="translate(-34 18)"/>`:`<path d="M108 208 Q96 78 200 60 Q306 78 294 208" fill="none" stroke="#1a1f30" stroke-width="13"/><path d="M110 200 Q100 86 200 67" fill="none" stroke="#525c80" stroke-width="3"/><g><path d="M100 178 L62 72 Q64 58 75 66 L122 168Z" fill="#323a56"/><path d="M104 168 L72 80 L78 80 L114 164Z" fill="${o}"/><path d="M302 178 L342 74 Q340 60 329 68 L280 168Z" fill="#252b42"/><path d="M298 168 L332 84 L326 84 L288 164Z" fill="#c9333f"/></g><rect x="90" y="190" width="32" height="54" rx="13" fill="#262c42"/><rect x="96" y="198" width="14" height="38" rx="7" fill="${o}"/><rect x="280" y="190" width="32" height="54" rx="13" fill="#1a1f30"/><path d="M108 240 Q116 294 160 300" stroke="#1a1f30" stroke-width="5" fill="none"/><rect x="156" y="293" width="18" height="11" rx="5" fill="#262c42"/>`;return ed(s,t?"#3a2634":"#2b3350","#12101c",h+u+d+p+g,o)}function xv(s,t){let e="#f6d6bd",i="#d29b88",n="#c08a4c",r="#8a5a30",a="#ecc284",o="#7ee04a",l="#3a2620",c={open:.66,tilt:1,look:-1,iris:["#2c6b2c","#8fe05a"],lash:l},h=Si("M108 216 Q92 96 200 78 Q308 92 294 216 L284 250 L272 240 L128 240 L116 250Z",r),u=t?`<path d="M14 500 Q26 426 96 402 L168 368 Q200 392 234 368 L306 402 Q376 426 388 500Z" fill="#7fae5c"/><path d="M306 402 Q376 426 388 500 H292Z" fill="#5c8743"/>${Array.from({length:9},(x,m)=>`<path d="M${60+m*36} 500 q-9 -14 0 -28 q9 -14 0 -28 q-9 -14 0 -28" stroke="#5f8d45" stroke-width="5" fill="none" opacity="${m===0||m===8?0:.8}"/><path d="M${60+m*36} 500 q9 -14 0 -28 q-9 -14 0 -28 q9 -14 0 -28" stroke="#a3cf7f" stroke-width="3" fill="none" opacity="${m===0||m===8?0:.6}"/>`).join("")}
    <path d="M150 378 L200 470 L252 378 L244 366 Q200 400 158 366Z" fill="#f4f1ea"/><path d="M150 378 L200 470 L186 420 L168 372Z" fill="#fff"/><path d="M252 378 L200 470 L216 420 L236 372Z" fill="#d5d3d6"/><path d="M146 372 Q172 440 200 474 Q230 440 256 372 L266 380 Q236 452 200 490 Q164 452 136 380Z" fill="#4c7238"/>
    <path d="M190 410 L210 410 L214 424 L206 470 L200 478 L193 470 L186 424Z" fill="#1f3a5c"/><path d="M188 430 l24 -10 M191 448 l19 -8 M194 464 l12 -5" stroke="#d9b64a" stroke-width="3.4"/>`:id(s,o,{badge:'<ellipse cx="0" cy="4" rx="9" ry="6.4" fill="#0d1120"/><circle cx="-5" cy="-3" r="4" fill="#0d1120"/><circle cx="5" cy="-3" r="4" fill="#0d1120"/>'})+`<path d="M164 352 L200 392 L176 412 L150 366Z" fill="#fff"/><path d="M238 352 L200 392 L226 412 L254 366Z" fill="#dcdbe2"/><path d="M191 390 H211 L215 404 L208 430 H194 L187 404Z" fill="${o}"/><path d="M211 390 L215 404 L208 430 H202Z" fill="#58ad30"/>`,d=dp(e,i,{jaw:3,line:"#a4604f"})+Yl(s+"l",161,219,23,-1,c)+Yl(s+"r",239,219,23,1,c)+Zl(159,189,27,-1,3,r,6.5)+Zl(241,184,27,1,-1,r,6.5)+`<path d="M180 292 Q204 298 226 286" stroke="#8d4a42" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M226 286 q5 -2 6 -5" stroke="#8d4a42" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M194 303 Q206 306 216 302" stroke="${i}" stroke-width="3" fill="none" stroke-linecap="round"/>`,p=Si("M112 210 Q100 110 200 92 Q300 104 288 208 L276 178 Q262 150 214 148 Q160 150 132 176Z",i,'opacity=".5" transform="translate(2 9)"')+Si("M106 220 Q88 100 190 74 Q262 60 292 118 Q304 160 292 222 L282 186 Q276 150 244 132 Q232 168 176 170 Q142 172 128 190 L122 220Z",n)+Si("M244 132 Q222 178 158 186 Q196 150 200 112 Q226 100 244 132Z",n)+Si("M128 142 Q142 98 196 88 Q168 108 158 146 Q150 160 134 170Z M214 92 Q262 92 280 134 Q256 108 222 108Z M206 118 Q200 152 178 172 Q214 160 226 134Z",a,'opacity=".78"')+Si("M106 220 L128 190 L122 220 L116 246Z M292 222 L282 186 L284 226 L286 246Z",r),g=t?"":`<path d="M102 158 Q200 84 298 158 L296 176 Q200 106 104 176Z" fill="#1c2134"/><path d="M106 160 Q200 90 294 160" stroke="#4c5676" stroke-width="2.4" fill="none"/>${[152,248].map((x,m)=>`<circle cx="${x}" cy="112" r="45" fill="#20263b"/><circle cx="${x}" cy="112" r="45" fill="none" stroke="#525d82" stroke-width="3"/><circle cx="${x}" cy="112" r="33" fill="#3f8f24"/><circle cx="${x}" cy="112" r="33" fill="none" stroke="#0f1322" stroke-width="4"/><path d="M${x-29} 112 a29 29 0 0 1 58 0 q-29 -15 -58 0z" fill="${o}"/><path d="M${x-21} 96 q9 -14 23 -14" stroke="#efffd8" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${x+13}" cy="127" r="4" fill="#d8ffb0" opacity=".7"/>`).join("")}<rect x="190" y="104" width="20" height="13" rx="4" fill="#323a56"/>`;return ed(s,t?"#2f4233":"#2b3350","#10141c",h+u+d+p+g,o)}function _v(s,t,e){let i=e==="three",n=i?"#4d5677":"#e3e8f2",r=i?"#333a56":"#a9b3c8",a=i?`<path d="M100 214 Q92 82 200 70 Q308 82 300 214 L296 268 Q270 330 200 342 Q130 330 104 268Z" fill="${n}"/><path d="M300 214 L296 268 Q270 330 200 342 Q246 300 252 214 Q252 110 200 70 Q308 82 300 214Z" fill="${r}"/><path d="M186 66 H214 V132 H186Z" fill="${t}"/><path d="M112 196 Q200 168 288 196 L282 242 Q200 226 118 242Z" fill="#12162a"/><path d="M120 202 Q200 178 280 202 L276 234 Q200 218 124 234Z" fill="${t}"/><path d="M128 206 Q160 194 200 192 L196 219 Q160 222 130 229Z" fill="#fff" opacity=".4"/><path d="M142 262 L176 254 H224 L258 262 L244 316 Q200 338 156 316Z" fill="#262c42"/><path d="M168 276 h64 M172 290 h56 M178 304 h44" stroke="#525d82" stroke-width="5"/><rect x="82" y="196" width="28" height="60" rx="10" fill="#262c42"/><rect x="290" y="196" width="28" height="60" rx="10" fill="#1a1f30"/>`:`<path d="M104 210 Q98 84 200 74 Q302 84 296 210 Q296 300 200 338 Q104 300 104 210Z" fill="${n}"/><path d="M296 210 Q296 300 200 338 Q252 290 254 210 Q254 112 200 74 Q302 84 296 210Z" fill="${r}"/><path d="M118 186 Q200 152 282 186 Q284 244 244 270 L200 282 L156 270 Q116 244 118 186Z" fill="#12162a"/><path d="M126 192 Q200 162 274 192 Q275 238 240 260 L200 270 L160 260 Q125 238 126 192Z" fill="${t}"/><path d="M134 196 Q164 182 204 180 L180 258 L162 252 Q134 234 134 196Z" fill="#fff" opacity=".42"/><path d="M294 150 L318 60 L324 62 L304 160Z" fill="#525d82"/><circle cx="321" cy="58" r="8" fill="${t}"/><rect x="90" y="200" width="24" height="50" rx="10" fill="#7d86a3"/><rect x="286" y="200" width="24" height="50" rx="10" fill="#5b647f"/><path d="M170 296 L200 306 L230 296 L222 322 Q200 332 178 322Z" fill="#262c42"/>`;return ed(s,"#2b3350","#10121c",'<path d="M160 300 H240 L246 376 Q200 402 154 376Z" fill="#171b2b"/>'+id(s,t)+(i?`<path d="M10 474 Q16 388 90 380 L128 396 L106 476Z" fill="${t}"/><path d="M390 474 Q384 388 310 380 L272 396 L294 476Z" fill="#c4841c"/><path d="M10 474 Q16 388 90 380 L98 384 Q42 400 38 470Z" fill="#fff" opacity=".25"/>`:"")+a,t)}function fs(s,t,e=!1){let i="p"+mv++;return s==="rabbit"?gv(i,e):s==="frog"?xv(i,e):_v(i,t,s)}var vv=s=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`,yv={menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',turn:'<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/>',centre:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',next:'<path d="M9 5l7 7-7 7"/>',fire:'<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/>',brace:'<path d="M12 3l8 3v6c0 5-3.6 8-8 9.500C7.600 20 4 17 4 12V6z"/><path d="M8 13l4-4 4 4"/>',reload:'<path d="M8 3h8v5l-1 2v11H9V10L8 8zM8 8h8M11 13h2M11 17h2"/>',bolt:'<path d="M3 8h7M2 12h6M4 16h6"/><path d="M13 5l7 7-7 7"/>',thump:'<path d="M12 3v9M8 8.500l4 4 4-4"/><path d="M5 16c2-1.300 12-1.300 14 0M2 20c4-2.200 16-2.200 20 0"/>',leap:'<path d="M3 20C5 7 15 3 20 12"/><path d="M15.500 11.500L20.200 12.500 21.500 8"/><path d="M2 21h6"/>',after:'<circle cx="8" cy="7" r="3"/><path d="M3 20c0-5 2-8 5-8s5 3 5 8M15 12h6M18 9l3 3-3 3"/>',barrier:'<path d="M5 4v16M12 4v16M19 4v16M5 8l7 4 7-4M5 16l7-4 7 4"/>',frag:'<circle cx="11" cy="14" r="7"/><path d="M11 7V4h4M15 4l3 2M8 14h6M11 11v6"/>',patch:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',arc:'<path d="M13 2L5 13h6l-2 9 9-12h-6z"/>',radio:'<path d="M12 12v9M8 21h8"/><circle cx="12" cy="9" r="2"/><path d="M7.500 4.500a6.500 6.500 0 0 0 0 9M16.500 4.500a6.500 6.500 0 0 1 0 9"/>',shield:'<path d="M12 2.500l8 3v6.500c0 5-3.600 8-8 9.500-4.400-1.500-8-4.500-8-9.500V5.500z" fill="currentColor"/>',halfshield:'<path d="M12 2.500l8 3v6.500c0 5-3.600 8-8 9.500-4.400-1.500-8-4.500-8-9.500V5.500z"/><path d="M4 12h16c0 5-3.600 8-8 9.500-4.400-1.500-8-4.500-8-9.500z" fill="currentColor"/>',armour:'<path d="M12 3l8 3v6c0 5-3.600 8-8 9.500C7.600 20 4 17 4 12V6z" fill="currentColor"/>',sound:'<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>',mute:'<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>'},Ge=s=>vv(yv[s]||"");var yn=(s,t="",e="")=>{let i=document.createElement(s);return t&&(i.className=t),e&&(i.innerHTML=e),i},up=(s,t,e="")=>`<i class="pips ${e}">${Array.from({length:t},(i,n)=>`<b class="${n<s?"on":""}"></b>`).join("")}</i>`,Jl=class{constructor(t,e){this.root=t,this.snd=e,t.innerHTML="";let i=(n,r)=>{let a=yn("div",n,r);return t.append(a),a};this.world=i("world"),this.top=i("top",`<button class="sq" data-do="menu" aria-label="Menu">${Ge("menu")}</button><div class="goal"><strong></strong><span></span></div>`),this.radio=i("radio"),this.bannerEl=i("banner"),this.side=i("side",`<button class="sq" data-do="turnL" aria-label="Turn the view">${Ge("turn")}</button><button class="sq" data-do="centre" aria-label="Find them">${Ge("centre")}</button>`),this.dock=i("dock",'<div class="hint"></div><div class="panel"></div><div class="row"><div class="strip"></div><button class="end" data-do="end"><em>End turn</em></button></div><div class="acts"></div>'),this.hint=this.dock.querySelector(".hint"),this.panel=this.dock.querySelector(".panel"),this.squad=this.dock.querySelector(".strip"),this.acts=this.dock.querySelector(".acts"),this.endB=this.dock.querySelector(".end"),this.flashEl=i("flash"),this.tags=new Map,this.floats=[],this.chips=new Map,this.shields=[],this.done=new Set(JSON.parse(localStorage.getItem("safe/hints")||"[]")),this.last={}}attach(t){this.game=t,this.squad.innerHTML="",this.cards=new Map;for(let e of t.F.squad){let i=Re[e.kind],n=yn("button","card");n.dataset.unit=e.id,n.style.setProperty("--c",i.color),n.innerHTML=`<div class="pic">${fs(e.kind,i.color)}</div><div class="ap"></div><div class="nm">${i.callsign}</div><div class="hp"></div><div class="st"></div>`,this.squad.append(n),this.cards.set(e.id,n)}this.sync()}sync(){let t=this.game;if(!t)return;let e=t.F;for(let r of e.squad){let a=this.cards.get(r.id),o=t.play?.of(r.id),l=o?.state||r.state,c=o?Math.max(0,o.hp):r.hp;a.classList.toggle("sel",t.sel===r&&!t.busy),a.classList.toggle("spent",r.ap<1&&l==="ok"),a.classList.toggle("down",l==="down"),a.classList.toggle("dead",l==="dead"),a.querySelector(".ap").innerHTML=l==="ok"?'<b class="on"></b>'.repeat(Math.max(0,r.ap))+"<b></b>".repeat(Math.max(0,2-r.ap)):"",a.querySelector(".hp").innerHTML=up(c,r.max),a.querySelector(".st").innerHTML=l==="dead"?"KIA":l==="down"?r.steady?"Steady":`Down: ${r.bleed}`:r.ow?Ge("eye"):r.brace?Ge("brace"):""}let i=e.moths.find(r=>r.kind==="clutch"),n=e.inView().filter(r=>r.kind!=="clutch").length;this.top.querySelector("strong").textContent=i?"Destroy the clutch":"Clear the street",this.top.querySelector("span").textContent=[`Turn ${e.s.turn}`,`${e.s.stats.saved} of 3 rescued`,n?`${n} in sight`:""].filter(Boolean).join("  \xB7  "),this.bars()}bars(){let t=this.game,e=t?.play;if(e)for(let i of e.actors.values()){let n=i.on&&i.state!=="dead"&&i.state!=="gone",r=this.tags.get(i.id);if(!n){r&&(r.remove(),this.tags.delete(i.id));continue}r||(r=yn("div","tag "+i.side),this.world.append(r),this.tags.set(i.id,r));let a=(i.ow?Ge("eye"):"")+(i.brace?Ge("brace"):"")+(i.stun?"<u>Staggered</u>":"")+(i.state==="down"?`<u>${i.steady?"Steady":"Down"}</u>`:""),o=i.side==="civ"?"<s>Civilian</s>":`<div class="s">${a}</div>${i.side==="moth"&&kn[i.kind].armour?`<em>${Ge("armour")}</em>`:""}${up(Math.max(0,i.hp),i.max,i.side)}`;r.h!==o&&(r.innerHTML=o,r.h=o)}}place(){let t=this.game?.play;if(!t)return;let e=t.st;for(let[n,r]of this.tags){let a=t.of(n),o=e.screen(a.x,a.top+.16,a.z);r.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-100%)`}for(let[n,r]of this.chips){let a=t.of(n),o=e.screen(a.x,a.top+.16,a.z);r.style.transform=`translate(${o.x.toFixed(1)}px,${(o.y-17).toFixed(1)}px) translate(-50%,-100%)`}for(let n of this.shields){let r=e.screen(...n.p);n.e.style.transform=`translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-50%)`}let i=performance.now();this.floats=this.floats.filter(n=>{let r=(i-n.t)/n.life;if(r<0)return!0;if(r>=1)return n.e.remove(),!1;let a=e.screen(n.a.x,n.a.top+.35,n.a.z);return n.e.style.opacity=r<.7?1:(1-r)/.3,n.e.style.transform=`translate(${a.x.toFixed(1)}px,${(a.y-14-n.row*24-r*34).toFixed(1)}px) translate(-50%,-100%) scale(${r<.12?.6+r/.12*.55:Math.max(1,1.15-(r-.12))})`,!0})}float(t,e,i="",n=0){let r=performance.now(),a=this.floats.filter(l=>l.a===t&&r-l.t<500).length,o=yn("div","float "+i);o.textContent=e,o.style.opacity=0,this.world.append(o),this.floats.push({a:t,e:o,t:r+n*1e3,life:1250,row:a})}chip(t,e,i){let n=this.chips.get(t);n||(n=yn("div"),this.world.append(n),this.chips.set(t,n)),n.className="chip "+i,n.innerHTML=e,this.tags.get(t)?.classList.add("mute")}noChips(){for(let[t,e]of this.chips)e.remove(),this.tags.get(t)?.classList.remove("mute");this.chips.clear()}cover(t,e,i,n,r){this.noCover(),n.forEach((a,o)=>{if(!a)return;let[l,c]=[[0,-1],[1,0],[0,1],[-1,0]][o],h=yn("div",`shield ${a===2?"full":"half"} ${r?"bad":""}`,Ge(a===2?"shield":"halfshield"));this.world.append(h),this.shields.push({e:h,p:[t+.5+l*.45,i+.55,e+.5+c*.45]})})}noCover(){for(let t of this.shields)t.e.remove();this.shields=[]}actions(t){let e=this.game,i=e.F,n=Re[t.kind];if(t.state!=="ok"){this.acts.innerHTML="";return}let r=i.savable(t),a=[["fire","Fire","fire",`${t.ammo}/${ai[n.weapon].ammo}`]];r.length&&a.push(["steady","Save","patch",""]);for(let o of n.powers){let l=Ie[o];a.push([o,l.name,l.icon,t.cd[o]>0?`${t.cd[o]}`:l.uses?`x${t.uses[o]}`:""])}a.push(["overwatch","Overwatch","eye",""]),t.ammo<ai[n.weapon].ammo&&a.push(["reload","Reload","reload",""]),a.length<7&&a.push(["brace","Brace","brace",""]),this.acts.innerHTML=a.map(([o,l,c,h])=>`<button class="act ${i.can(t,o)&&(o!=="fire"||i.targets(t).length>0)?"":"no"} ${e.mode===o?"cur":""} ${n.powers.includes(o)?"pw":""} ${o==="reload"&&!t.ammo?"nag":""}" data-act="${o}" style="--c:${n.color}">${Ge(c)}<span>${l}</span>${h?`<small class="${t.cd[o]>0?"cd":""}">${h}</small>`:""}</button>`).join(""),this.endB.classList.toggle("ready",i.up.every(o=>o.ap<1))}say(t,e){let i=this.game,n=t?i.F.unit(t):null,r=n?n.kind:"control",a=td[r]?.[e]||n&&td.any[e];if(!a)return;let o=performance.now();if(!["mate_down","mate_dead","see_atlas","see_clutch","clutch_dead","bolt","after","red","civ_dead"].includes(e)&&(o<(this.quiet||0)||["kill","miss","hurt"].includes(e)&&Math.random()<.45))return;this.quiet=o+2600;let c;do c=a[Math.floor(Math.random()*a.length)];while(a.length>1&&c===this.last[r+e]);this.last[r+e]=c;let h=i.F.squad.filter(u=>u.state!=="ok").pop();c=c.replace("{who}",h?Re[h.kind].callsign:"They"),c==="..."&&(c="(silence)"),this.line(n,c)}line(t,e){let i=t&&Re[t.kind],n=yn("div","msg",`<div class="pic">${i?fs(t.kind,i.color):Ge("radio")}</div><p><b>${i?i.callsign:"Control"}</b>${e}</p>`);for(n.style.setProperty("--c",i?i.color:"#8fa0c8");this.radio.children.length>1;)this.radio.firstChild.remove();this.radio.append(n),setTimeout(()=>n.classList.add("out"),3300+e.length*25),setTimeout(()=>n.remove(),3700+e.length*25)}banner(t,e=""){let i=this.bannerEl;i.className="banner",i.offsetWidth,i.innerHTML=`<span>${t}</span>`,i.className="banner go "+e}turn(t,e){this.banner(t==="moth"?"Their move":`Turn ${e}`,t==="moth"?"bad":""),this.root.classList.toggle("theirs",t==="moth")}jolt(){let t=this.flashEl;t.className="flash",t.offsetWidth,t.className="flash go"}show(t,e=""){this.panel.innerHTML=t,this.panel.className="panel on "+e,this.hint.classList.remove("on")}hide(){this.panel.className="panel"}aim(t,e,i,n){let r=kn[e.kind],a=e.armour||0,o=Math.max(1,i.dmg[0]-a),l=Math.max(1,i.dmg[1]-a);this.show(`<button class="x" data-do="cancel" aria-label="Back">${Ge("x")}</button><div class="what"><strong>${r.name}</strong><span>${i.flanked?"No cover from you":i.cover===2?"Behind high cover":i.cover===1?"Behind low cover":r.tip}</span><div class="why">${i.parts.map(([c,h])=>`<i class="${h<0?"neg":""}">${c} ${h>0&&c!=="Aim"?"+":""}${h}</i>`).join("")}</div></div><div class="nums"><div><b>${i.hit}%</b><span>hit</span></div><div><b>${o===l?o:o+"-"+l}</b><span>damage</span></div><div><b>${i.crit}%</b><span>critical</span></div></div>${n>1?`<button class="nxt" data-do="next" aria-label="Next target">${Ge("next")}</button>`:""}<button class="go fire" data-do="go">Fire</button>`,"aim")}ask(t,e,i="Do it",n=!0,r=""){this.show(`<button class="x" data-do="cancel" aria-label="Back">${Ge("x")}</button><div class="what"><strong>${t}</strong><span>${e}</span></div>${n?`<button class="go ${r}" data-do="go">${i}</button>`:""}`)}tip(t){let e=hp.find(i=>i.id===t);!e||this.done.has(t)||this.panel.classList.contains("on")||(this.hint.innerHTML=e.text,this.hint.classList.add("on"),this.tipId=t)}tipDone(t){this.done.has(t)||(this.done.add(t),localStorage.setItem("safe/hints",JSON.stringify([...this.done])),this.tipId===t&&this.hint.classList.remove("on"))}};var fp=new P(0,-1,0),zn=()=>new P,Bn=zn(),nd=zn(),pp=zn(),Ql=zn(),mp=new Ye,Mv=new Ye;function sd(s,t,e,i,n,r,a){Bn.subVectors(i,e);let o=Bn.length(),l=(n+r)*.999;o>l&&(Bn.multiplyScalar(l/o),o=l),o=Math.max(o,Math.abs(n-r)+.01),Bn.normalize();let c=(n*n-r*r+o*o)/(2*o),h=Math.sqrt(Math.max(0,n*n-c*c));Ql.copy(a).addScaledVector(Bn,-a.dot(Bn)).normalize(),nd.copy(Bn).multiplyScalar(c).addScaledVector(Ql,h),pp.copy(Bn).multiplyScalar(o).sub(nd).normalize(),s.quaternion.setFromUnitVectors(fp,nd.normalize()),mp.setFromUnitVectors(fp,pp),t.quaternion.copy(Mv.copy(s.quaternion).invert().multiply(mp))}var rd=["hips","spine","head","armL","foreL","armR","foreR","legL","shinL","legR","shinR","gun","wingL","wingR","earL","earR"],Sv=Object.fromEntries(rd.map((s,t)=>[s,t])),Hn=class{constructor(t,e){this.d=t={hip:.6,thigh:.3,shin:.3,spine:.44,neck:.12,shoulder:.21,stance:.1,arm:.21,fore:.21,...t},this.root=new pe,this.tip=new pe,this.root.add(this.tip);let i=this.bone={};for(let c of rd)i[c]=new Cn;this.tip.add(i.hips),i.hips.position.y=t.hip,i.hips.add(i.spine,i.legL,i.legR),i.spine.position.y=.04,i.spine.add(i.head,i.armL,i.armR,i.gun,i.wingL,i.wingR),i.head.position.set(0,t.spine+t.neck,t.headZ||0),i.head.add(i.earL,i.earR),i.earL.position.set(...t.ear||[.1,.15,0]),i.earR.position.set(-(t.ear?.[0]??.1),t.ear?.[1]??.15,t.ear?.[2]??0),i.armL.position.set(t.shoulder,t.spine-.05,0),i.armR.position.set(-t.shoulder,t.spine-.05,0),i.foreL.position.y=i.foreR.position.y=-t.arm,i.armL.add(i.foreL),i.armR.add(i.foreR),i.legL.position.x=t.stance,i.legR.position.x=-t.stance,i.shinL.position.y=i.shinR.position.y=-t.thigh,i.legL.add(i.shinL),i.legR.add(i.shinR),i.wingL.position.set(.09,t.spine-.06,-.12),i.wingR.position.set(-.09,t.spine-.06,-.12),this.root.updateMatrixWorld(!0);let n=rd.map(c=>i[c]),r=new ri(n);e((c,h,u,d={})=>r.add(h,u,{...d,bone:Sv[c]}));let a=r.geometry(),o=new ts(n),l=(c,h)=>{let u=new jn(a,c);return u.frustumCulled=!1,u.castShadow=h,u.receiveShadow=h,this.tip.add(u),u.bind(o,new qt),u};this.body=l(t.mat||De.body,!0),this.line=l(De.inkBody,!1),this.pose=this.rest(),this.goal=this.rest(),this.t=Math.random()*9,this.gait=0,this.mode="idle",this.speed=10}rest(){let t=this.d;return{hip:t.hip,sway:0,back:0,lean:0,twist:0,roll:0,hx:0,hy:0,fL:[t.stance*1.2,.02],fR:[-t.stance*1.2,-.02],fLy:0,fRy:0,gun:[0,.2,.2],gr:[0,0,0],hL:[.05,.2,.2],hR:[-.08,.2,.2],tipX:0,tipY:0,wing:0,ear:0}}set(t){this.goal={...this.rest(),...t}}snap(t){t&&this.set(t),this.pose=JSON.parse(JSON.stringify(this.goal))}solve(t){let e=this.pose,i=this.goal,n=1-Math.exp(-t*this.speed);for(let u in i)if(Array.isArray(i[u]))for(let d=0;d<i[u].length;d++)e[u][d]+=(i[u][d]-e[u][d])*n;else e[u]+=(i[u]-e[u])*n;let r=this.bone,a=this.d;r.hips.position.set(e.sway,e.hip,e.back),r.hips.rotation.set(0,e.twist*.35,e.roll),r.spine.rotation.set(e.lean,e.twist,0),r.head.rotation.set(e.hx-e.lean*.7,e.hy-e.twist*.8,-e.roll);let o=e.hip,l=zn().set(0,0,1);for(let[u,d,p,g,x]of[[1,r.legL,r.shinL,e.fL,e.fLy],[-1,r.legR,r.shinR,e.fR,e.fRy]]){let m=zn().set(g[0]-e.sway,x+0-o,g[1]-e.back);sd(d,p,d.position,m,a.thigh,a.shin,l.set(u*.18,.1,1))}r.gun.position.set(...e.gun),r.gun.rotation.set(...e.gr),r.gun.updateMatrix();let c=zn().set(...e.hL),h=zn().set(...e.hR);a.grip&&!this.free&&(h.set(...a.grip[0]).applyMatrix4(r.gun.matrix),c.set(...a.grip[1]).applyMatrix4(r.gun.matrix),this.freeL&&c.set(...e.hL)),sd(r.armL,r.foreL,r.armL.position,c,a.arm,a.fore,Ql.set(.7,-.9,-.35).clone()),sd(r.armR,r.foreR,r.armR.position,h,a.arm,a.fore,Ql.set(-.7,-.9,-.35).clone()),r.wingL.rotation.set(.1,-.25-e.wing,0),r.wingR.rotation.set(.1,.25+e.wing,0),r.earL.rotation.set(e.ear,0,-.12),r.earR.rotation.set(e.ear,0,.12),this.tip.rotation.x=e.tipX,this.tip.position.y=e.tipY}};var ir="#2b3044",ad="#3b4260",ps="#4d5677",Mn="#191c2a",Kl="#7d86a3",oi="#12141f",bv={shotgun:{grip:[[0,-.05,-.02],[0,-.03,.27]],tip:.55,make(s,t){s("gun",C(.075,.1,.36,.015),"#2a2d3d",{p:[0,.02,.05]}),s("gun",se(.032,.032,.42,8),Kl,{p:[0,.05,.36],r:[Math.PI/2,0,0]}),s("gun",C(.085,.07,.17,.02),t,{p:[0,0,.27]}),s("gun",C(.06,.12,.16,.02),"#2a2d3d",{p:[0,-.02,-.18],r:[.2,0,0]}),s("gun",C(.05,.12,.06,.01),oi,{p:[0,-.07,-.02]}),s("gun",C(.06,.05,.05,.01),"#fff",{p:[0,-.01,.53],glow:.7})}},rifle:{grip:[[0,-.05,-.04],[0,-.03,.28]],tip:.86,make(s,t){s("gun",C(.065,.1,.44,.015),"#38405c",{p:[0,.02,.06]}),s("gun",se(.02,.024,.62,8),Kl,{p:[0,.035,.5],r:[Math.PI/2,0,0]}),s("gun",se(.035,.035,.12,8),oi,{p:[0,.035,.82],r:[Math.PI/2,0,0]}),s("gun",se(.036,.036,.2,10),oi,{p:[0,.115,.06],r:[Math.PI/2,0,0]}),s("gun",se(.03,.03,.01,10),t,{p:[0,.115,.165],r:[Math.PI/2,0,0],glow:1}),s("gun",C(.055,.13,.22,.02),"#6a4630",{p:[0,-.02,-.24],r:[.15,0,0]}),s("gun",C(.045,.12,.05,.01),oi,{p:[0,-.07,-.04]}),s("gun",C(.05,.12,.07,.01),oi,{p:[0,-.07,.12]}),s("gun",C(.07,.03,.2,.01),t,{p:[0,-.03,.26]})}},lmg:{grip:[[0,-.05,-.05],[0,-.06,.26]],tip:.68,make(s,t){s("gun",C(.11,.14,.46,.02),"#2f3450",{p:[0,.02,.05]}),s("gun",C(.09,.09,.28,.02),Kl,{p:[0,.03,.38]}),s("gun",se(.035,.035,.24,8),oi,{p:[0,.03,.58],r:[Math.PI/2,0,0]}),s("gun",C(.15,.15,.16,.03),t,{p:[.03,-.1,.1]}),s("gun",C(.08,.13,.18,.02),oi,{p:[0,0,-.24]}),s("gun",C(.03,.06,.2,.01),oi,{p:[0,.12,.05]})}},smg:{grip:[[0,-.05,-.03],[0,-.05,.19]],tip:.46,make(s,t){s("gun",C(.075,.1,.32,.015),"#e2e7f2",{p:[0,.02,.05]}),s("gun",se(.026,.026,.2,8),Kl,{p:[0,.03,.32],r:[Math.PI/2,0,0]}),s("gun",C(.05,.2,.07,.01),oi,{p:[0,-.11,.1]}),s("gun",C(.05,.09,.16,.01),oi,{p:[0,.01,-.17]}),s("gun",C(.08,.025,.2,.005),t,{p:[0,.05,.05],glow:.6})}}};function wv(s,t,e={}){let i=e.wide||1,n=[i,1,i];s("hips",C(.27*i,.19,.2*i,.06),ir,{p:[0,0,0]}),s("hips",C(.3*i,.055,.225*i,.02),Mn,{p:[0,.075,0],shade:0}),s("hips",C(.07,.06,.02,.01),t,{p:[0,.075,.115*i],shade:0});for(let r of[-1,1])s("hips",C(.07,.1,.12,.02),Mn,{p:[r*.16*i,.03,.02]});s("spine",C(.31*i,.42,.21*i,.07,[1.12,1]),ir,{p:[0,.22,0]}),s("spine",C(.31*i,.23,.1,.05,[1.06,.9]),ps,{p:[0,.29,.085*i]}),s("spine",C(.3*i,.27,.1,.05),ps,{p:[0,.27,-.085*i]}),s("spine",C(.05,.2,.02,.008),t,{p:[.085*i,.3,.14*i],r:[-.05,0,0],shade:0,glow:.15});for(let r=0;r<3;r++)s("spine",C(.07,.09,.05,.015),Mn,{p:[-.09+r*.085,.13,.12*i]});s("spine",se(.07,.08,.1,10),Mn,{p:[0,.46,0]}),s("spine",C(.2*i,.2,.09,.03),Mn,{p:[0,.3,-.16*i]}),s("spine",C(.09,.07,.02,.01),t,{p:[0,.33,-.21*i],glow:.5,shade:0});for(let r of["L","R"]){let a=r==="L"?1:-1;s("arm"+r,Ne(.062*i,.13),ir,{p:[0,-.1,0]}),s("arm"+r,C(.15*i,.14,.17*i,.045),r==="L"?t:ps,{p:[a*.025,-.01,0]}),s("fore"+r,Ne(.058*i,.1),ad,{p:[0,-.09,0]}),s("fore"+r,C(.115*i,.13,.12*i,.03),ps,{p:[0,-.1,0]}),s("fore"+r,C(.118*i,.025,.123*i,.005),t,{p:[0,-.055,0],shade:0}),s("fore"+r,ae(.068*i,8,7),e.glove||Mn,{p:[0,-.215,.01]}),s("leg"+r,Ne(.085*i,.17),ir,{p:[0,-.13,0]}),s("leg"+r,C(.14*i,.16,.09,.03),ad,{p:[a*.01,-.13,.05]}),s("shin"+r,Ne(.07*i,.15),ir,{p:[0,-.1,0]}),s("shin"+r,C(.135*i,.13,.08,.03),ps,{p:[0,0,.065]}),s("shin"+r,C(.155*i,.17,.17*i,.04),Mn,{p:[0,-.18,0]}),s("shin"+r,C(.16*i,.09,.27*i,.035),oi,{p:[0,-.255,.045]}),s("shin"+r,C(.158*i,.025,.175*i,.005),t,{p:[0,-.115,0],shade:0})}}function od(s,t){s("head",ae(.165,14,11),t.skin,{p:[0,.1,.005],s:[.95,1.04,.95],shade:.12}),s("head",C(.17,.09,.15,.04,[1.2,1.1]),t.skin,{p:[0,-.02,.03],shade:0});for(let e of[-1,1])s("head",C(.042,.06,.02,.012),"#fff",{p:[e*.062,.085,.148],r:[0,e*.3,0],noInk:!0,shade:0,glow:.08}),s("head",C(.026,.05,.02,.008),t.eyes,{p:[e*.058,.083,.155],r:[0,e*.3,0],noInk:!0,shade:0}),s("head",C(.065,.018,.02,.005),t.brow,{p:[e*.062,.137,.15],r:[0,e*.3,e*(t.angry?.42:.1)],noInk:!0,shade:0}),s("head",ae(.03,8,6),t.skin,{p:[e*.158,.08,0]});s("head",C(.05,.012,.01,.003),"#8d4a48",{p:[.008,-.005,.135],r:[0,0,t.angry?.12:-.14],noInk:!0}),s("head",C(.022,.035,.03,.01),t.skin,{p:[0,.05,.165],noInk:!0})}var Ev={rabbit(s,t){od(s,{skin:"#f0c4a6",eyes:"#6b2230",brow:"#3a2430",angry:!0});let e="#e9dccb",i="#c9b49f";s("head",ae(.182,12,9),e,{p:[0,.135,-.03],s:[1,.98,.98]}),s("head",zi([[-.17,.05],[-.19,-.05],[-.13,0],[-.09,-.05],[-.03,.01],[.04,-.045],[.1,.02],[.14,-.02],[.18,-.06],[.17,.06],[0,.11]],.07),e,{p:[0,.2,.125],r:[-.25,0,0]});for(let n of[-1,1])s("head",C(.07,.24,.13,.03,[1,1]),i,{p:[n*.16,.05,-.035],r:[0,0,n*.1]}),s("head",C(.06,.09,.1,.02),"#ff4d5e",{p:[n*.172,-.08,-.03],shade:0}),s("head",se(.055,.055,.05,10),oi,{p:[n*.185,.09,0],r:[0,0,Math.PI/2]}),s("ear"+(n>0?"L":"R"),C(.035,.29,.075,.015,[.7,.45]),ad,{p:[n*.02,.12,-.1],r:[-.75,0,-n*.14]}),s("ear"+(n>0?"L":"R"),C(.04,.17,.03,.01,[.7,.6]),t,{p:[n*.02,.14,-.085],r:[-.75,0,-n*.14],glow:.35});s("head",tr(.185,.018,14,Math.PI),oi,{p:[0,.09,0],r:[0,0,0]}),s("head",C(.09,.015,.015,.004),oi,{p:[.13,-.01,.1],r:[0,.9,0]}),s("hips",ae(.05,8,6),"#f4eee8",{p:[0,.05,-.135]})},frog(s,t){od(s,{skin:"#f2cdb0",eyes:"#2f6b2a",brow:"#6b4a2c"});let e="#b98348";s("head",ae(.178,12,9),e,{p:[0,.135,-.03],s:[1,.96,.98]}),s("head",C(.31,.09,.14,.04,[.9,.8]),e,{p:[.02,.235,.08],r:[.1,0,-.14]}),s("head",C(.1,.12,.08,.03),"#cf9a5c",{p:[.1,.22,.12],r:[.1,0,-.5]});for(let i of[-1,1])s("head",C(.05,.12,.12,.02),e,{p:[i*.155,.09,-.03]}),s("head",se(.078,.085,.075,14),oi,{p:[i*.09,.275,.095],r:[1.05,0,-i*.12]}),s("head",ae(.068,12,8),t,{p:[i*.093,.295,.13],s:[1,.9,.9],glow:.5,shade:0});s("head",tr(.183,.022,16),Mn,{p:[0,.2,-.015],r:[Math.PI/2-.35,0,0]}),s("spine",C(.22,.08,.2,.03),"#e8e6ea",{p:[0,.46,0]}),s("spine",C(.16,.1,.05,.02),t,{p:[0,.42,.105]})},three(s,t){s("head",ae(.2,14,11),ps,{p:[0,.1,0],s:[1,1.04,1.04]}),s("head",C(.36,.1,.36,.05,[.7,.75]),ps,{p:[0,.22,-.01]}),s("head",C(.32,.11,.1,.04),t,{p:[0,.1,.155],glow:.55,shade:0}),s("head",C(.24,.12,.12,.04),ir,{p:[0,-.02,.13]});for(let e of[-1,1])s("head",se(.07,.07,.06,10),Mn,{p:[e*.2,.08,0],r:[0,0,Math.PI/2]});s("head",C(.06,.05,.3,.02),t,{p:[0,.29,-.01],shade:0});for(let e of[-1,1])s("spine",C(.17,.12,.24,.05),t,{p:[e*.24,.43,0],r:[0,0,-e*.25]})},four(s,t){s("head",ae(.19,14,11),"#dfe5f0",{p:[0,.1,0],s:[1,1.05,1.02]}),s("head",zi([[-.14,.05],[-.15,-.02],[-.06,-.08],[.06,-.08],[.15,-.02],[.14,.05]],.08),t,{p:[0,.11,.145],glow:.55,shade:0}),s("head",C(.16,.08,.1,.03),"#aab4c8",{p:[0,-.03,.12]}),s("head",C(.03,.16,.03,.01),oi,{p:[-.17,.25,-.05]}),s("head",ae(.025,6,5),t,{p:[-.17,.34,-.05],glow:1.2}),s("spine",C(.24,.28,.12,.04),"#dfe5f0",{p:[0,.27,-.2]}),s("spine",C(.12,.035,.02,.005),t,{p:[0,.3,-.265],glow:.9,shade:0}),s("spine",C(.035,.12,.02,.005),t,{p:[0,.3,-.265],glow:.9,shade:0})}};function gp(s,t){let e=bv[t.weapon],i=s==="three"?1.16:s==="rabbit"?.94:1,n=s==="three"?1.05:s==="rabbit"?.95:1,r=new Hn({shoulder:.2*i,grip:e.grip,ear:[.15,.2,-.04]},a=>{wv(a,t.color,{wide:i}),Ev[s](a,t.color),e.make(a,t.color)});return r.tip.scale.setScalar(n),r.tipLen=e.tip,r.kind=s,r.top=1.55*n,r}var Tv=["#8a5a6b","#4f7a78","#a8763f","#5b6aa0","#6f8a4f","#9a4f4f"];function xp(s){let t=Tv[s%6],e=["#e8b594","#8d5a3c","#c98f68","#f0c8ac"][s%4],i=["#2a1f24","#6b4530","#b9b2ba","#15131c"][s*3%4],n=new Hn({shoulder:.18},r=>{r("hips",C(.28,.24,.22,.06),t),r("spine",C(.3,.42,.22,.08,[1.1,1]),t,{p:[0,.2,0]}),r("spine",se(.11,.13,.09,10),"#e8e2dc",{p:[0,.44,0]}),od(r,{skin:e,eyes:"#2a2433",brow:i}),r("head",ae(.18,12,9),i,{p:[0,.14,-.035]}),r("head",C(.3,.08,.12,.04),i,{p:[0,.23,.08]});for(let a of["L","R"])r("arm"+a,Ne(.065,.13),t,{p:[0,-.1,0]}),r("fore"+a,Ne(.058,.12),t,{p:[0,-.09,0]}),r("fore"+a,ae(.055,8,6),e,{p:[0,-.21,0]}),r("leg"+a,Ne(.08,.17),"#2f3348",{p:[0,-.13,0]}),r("shin"+a,Ne(.068,.17),"#2f3348",{p:[0,-.12,0]}),r("shin"+a,C(.13,.08,.24,.03),"#1a1a24",{p:[0,-.26,.04]})});return n.top=1.1,n.kind="civ",n}var Sn="#d8cdb8",hd="#a89a94",dd="#7d6f78",Ai="#4a3f58",sn="#2a2236",ud="#ffb347",_a=(s,t)=>zi([[0,.05],[.18,.2],[.5,.28],[.72,.18],[.7,-.06],[.6,-.2],[.62,-.42],[.46,-.62],[.36,-.52],[.26,-.74],[.12,-.56],[.03,-.2]].map(([e,i])=>[e*s*t,i*s]),.02);function _p(s,t,e={}){s("head",ae(.17*t,12,9),dd,{p:[0,.06*t,0],s:[1,.95,1]}),s("head",C(.17*t,.17*t,.1*t,.03,[1.3,1]),Sn,{p:[0,.03*t,.13*t],r:[.15,0,0],shade:.4});for(let i of[-1,1]){s("head",ae(.085*t,12,9),e.eye||ud,{p:[i*.115*t,.09*t,.1*t],glow:1,shade:.3}),s("head",C(.03*t,.13*t,.03*t,.01),sn,{p:[i*.045*t,-.09*t,.17*t],r:[.3,0,i*.25]});let n="ear"+(i>0?"L":"R");s(n,C(.018,.34*t,.018,.004),sn,{p:[i*.04*t,.14*t,.02],r:[.35,0,-i*.35]});for(let r=0;r<6;r++)for(let a of[-1,1])s(n,C(.075*t,.014,.012,.003),hd,{p:[i*.04*t+i*r*.017*t+a*.034*t,(.05+r*.045)*t,0+r*.012*t],r:[0,0,a*.5-i*.3],noInk:!0})}}function Av(){let s=new Hn({hip:.62,thigh:.33,shin:.33,spine:.4,shoulder:.17,arm:.25,fore:.27,stance:.09,headZ:.07,ear:[.06,.16,.03]},t=>{t("hips",ae(.13,10,8),Ai,{s:[1,1.1,1]});for(let e=0;e<4;e++)t("hips",ae(.13-e*.022,9,7),e%2?dd:Ai,{p:[0,-.02-e*.075,-.1-e*.07],s:[1,.9,1]});t("spine",C(.24,.38,.2,.08,[1.2,1.1]),Ai,{p:[0,.2,0]});for(let e=0;e<3;e++)t("spine",C(.2-e*.03,.045,.04,.015),Sn,{p:[0,.27-e*.08,.115]});for(let e=0;e<13;e++){let i=e/13*Math.PI*2;t("spine",Ti(.085),e%2?hd:"#c4b7ae",{p:[Math.cos(i)*.15,.4+Math.sin(i*3)*.02,Math.sin(i)*.12],r:[i,i,0],s:[1,1.35,1]})}_p(t,1);for(let[e,i]of[["L",1],["R",-1]]){t("arm"+e,Ne(.04,.2,7),Ai,{p:[0,-.12,0]}),t("fore"+e,Ne(.034,.2,7),sn,{p:[0,-.12,0]});for(let n of[-.03,.03])t("fore"+e,C(.022,.13,.022,.006,[1,1]),Sn,{p:[0,-.3,n],r:[n*5,0,0]});t("leg"+e,Ne(.052,.22,7),Ai,{p:[0,-.15,0]}),t("shin"+e,Ne(.038,.24,7),sn,{p:[0,-.15,0]}),t("shin"+e,C(.07,.05,.2,.02),Sn,{p:[0,-.31,.05]}),t("wing"+e,_a(.95,i),"#9c8a86",{p:[0,0,-.03],shade:.45}),t("wing"+e,_a(.7,i),"#6b5a6b",{p:[i*.04,-.03,-.045],shade:.2,noInk:!0}),t("wing"+e,se(.09,.09,.012,14),sn,{p:[i*.43,.03,-.062],r:[Math.PI/2,0,0],noInk:!0}),t("wing"+e,se(.05,.05,.014,12),ud,{p:[i*.43,.03,-.066],r:[Math.PI/2,0,0],glow:.7,noInk:!0}),t("wing"+e,se(.09,.09,.05,14),"#d8a05c",{p:[i*.43,.03,-.03],r:[Math.PI/2,0,0],noInk:!0,glow:.15})}});return s.free=!0,s.kind="duster",s.top=1.5,s}function Rv(){let s=new Hn({hip:.78,thigh:.4,shin:.4,spine:.72,shoulder:.42,arm:.46,fore:.5,stance:.2,headZ:.2,neck:-.02,ear:[.08,.2,.03]},t=>{t("hips",C(.46,.34,.38,.12),Ai);for(let e=0;e<4;e++)t("hips",ae(.24-e*.04,10,8),e%2?dd:Ai,{p:[0,-.04-e*.1,-.2-e*.11]});t("spine",C(.62,.72,.46,.16,[1.35,1.2]),Ai,{p:[0,.36,0]});for(let e=0;e<4;e++)t("spine",C(.56-e*.06,.13,.1,.04),Sn,{p:[0,.58-e*.15,.24-e*.015],r:[-.1,0,0],shade:.4});for(let e=0;e<20;e++){let i=e/20*Math.PI*2;t("spine",Ti(.16),e%2?hd:"#c4b7ae",{p:[Math.cos(i)*.36,.72+Math.sin(i*3)*.04,Math.sin(i)*.24],r:[i,i,0],s:[1,1.3,1]})}_p(t,1.35,{eye:"#ff7a4a"});for(let[e,i]of[["L",1],["R",-1]]){t("arm"+e,Ne(.13,.3,9),Ai,{p:[0,-.2,0]}),t("arm"+e,C(.36,.3,.38,.1),Sn,{p:[i*.05,0,0],shade:.4});for(let n=0;n<3;n++)t("arm"+e,C(.07,.2,.07,.02,[.1,.1]),"#efe6d2",{p:[i*(.12+n*.03),.18-n*.06,-.1+n*.1],r:[0,0,-i*(.3+n*.2)]});t("fore"+e,C(.26,.46,.28,.08,[.75,.75]),Ai,{p:[0,-.24,0]}),t("fore"+e,C(.3,.3,.32,.08),Sn,{p:[0,-.26,0],shade:.45});for(let n of[-.1,0,.1])t("fore"+e,C(.07,.24,.07,.02,[1.6,1.6]),"#efe6d2",{p:[0,-.57,n],r:[n,0,0]});t("leg"+e,Ne(.13,.24,9),Ai,{p:[0,-.18,0]}),t("shin"+e,Ne(.1,.24,9),sn,{p:[0,-.16,0]}),t("shin"+e,C(.2,.22,.12,.04),Sn,{p:[0,-.02,.09]}),t("shin"+e,C(.24,.1,.38,.04),Sn,{p:[0,-.36,.07]}),t("wing"+e,_a(1.75,i),"#a5614a",{p:[0,0,-.14],shade:.5}),t("wing"+e,_a(1.35,i),"#d8a05c",{p:[i*.06,-.05,-.16],shade:.35,noInk:!0}),t("wing"+e,_a(1.05,i),"#6b3a4a",{p:[i*.1,-.08,-.175],shade:.2,noInk:!0});for(let[n,r,a,o]of[[.17,sn,0,-.185],[.11,"#ff7a4a",.8,-.19],[.05,sn,0,-.195]])t("wing"+e,se(n,n,.012,16),r,{p:[i*.68,.05,o],r:[Math.PI/2,0,0],glow:a,noInk:!0})}});return s.free=!0,s.kind="atlas",s.top=2.15,s}var ld=class{constructor(){this.root=new pe,this.tip=new pe,this.root.add(this.tip);let t=6,e=Array.from({length:t},()=>new Cn);e.forEach((o,l)=>{o.position.set(0,.2,.36-l*.16),this.tip.add(o)}),this.bones=e,this.root.updateMatrixWorld(!0);let i=new ri(e),n=[.17,.2,.21,.19,.15,.1];for(let o=0;o<t;o++){i.add(ae(n[o],12,9),o%2?"#cdbfb0":"#e0d5c4",{bone:o,s:[1.08,.95,.8],shade:.5}),i.add(C(n[o]*1.3,.06,.1,.02),Ai,{bone:o,p:[0,n[o]*.82,0]});for(let l of[-1,1]){i.add(C(.035,.2,.035,.008,[1.8,1.8]),sn,{bone:o,p:[l*n[o]*1,-.1,0],r:[0,0,l*.5]}),o<5&&i.add(ae(.035,7,5),"#c77dff",{bone:o,p:[l*n[o]*.95,.04,.02],glow:.8,noInk:!0});for(let c=0;c<2;c++)i.add(C(.012,.16,.012,.002),sn,{bone:o,p:[l*(.05+c*.05),n[o]+.04,-.02],r:[-.4,0,-l*.4],noInk:!0})}}i.add(C(.26,.2,.14,.05),"#5b3a3f",{bone:0,p:[0,.03,.12]});for(let o of[-1,1]){i.add(zi([[0,0],[.09,.05],[.1,.16],[.02,.27],[.04,.14],[-.02,.05]].map(([l,c])=>[l*o,c]),.05),"#f0e6cf",{bone:0,p:[o*.06,-.02,.16],r:[Math.PI/2,0,0]});for(let l=0;l<2;l++)i.add(ae(.03,7,6),ud,{bone:0,p:[o*(.055+l*.05),.09-l*.03,.18],glow:1.4,noInk:!0})}let r=i.geometry(),a=new ts(e);for(let[o,l]of[[De.body,!0],[De.inkBody,!1]]){let c=new jn(r,o);c.frustumCulled=!1,c.castShadow=l,c.receiveShadow=l,this.tip.add(c),c.bind(a,new qt),l?this.body=c:this.line=c}this.t=Math.random()*9,this.kind="grub",this.top=.75,this.go=0,this.rear=0,this.want=0}solve(t){this.t+=t*(this.go?17:2.4),this.rear+=(this.want-this.rear)*(1-Math.exp(-t*12)),this.bones.forEach((e,i)=>{let n=Math.sin(this.t-i*.95)*(this.go?.075:.018),r=Math.max(0,1-i/2.6)*this.rear;e.position.set(Math.sin(this.t*.5-i*.7)*(this.go?.05:.02),.19+n+r*.34,.36-i*.16-r*.1),e.rotation.x=-r*.9+n*2})}},cd=class{constructor(){this.root=new pe,this.tip=new pe,this.root.add(this.tip);let t=new ri;t.add(ae(.52,16,12),"#d5c9e2",{p:[0,.72,0],s:[1,1.5,.95],shade:.5});for(let i=0;i<9;i++){let n=i/9*Math.PI*2;t.add(Ne(.07,.9),"#bfb2d0",{p:[Math.cos(n)*.46,.55,Math.sin(n)*.42],r:[Math.sin(n)*.35,0,-Math.cos(n)*.35],shade:.5})}t.add(zi([[-.1,.5],[-.2,.1],[-.07,-.42],[.05,-.45],[.18,.05],[.08,.48]],.1),"#e07dff",{p:[0,.78,.47],glow:1.3,noInk:!0});for(let i=0;i<8;i++)t.add(ae(.1+i%3*.04,9,7),i%2?"#c77dff":"#cfc4dc",{p:[Math.cos(i*2.4)*.6,.2+i%4*.28,Math.sin(i*2.4)*.45],glow:i%2?.6:.05});let e=t.mesh({mat:De.body});this.tip.add(e),this.body=e.body,this.line=e.line,this.t=0,this.kind="clutch",this.top=1.7}solve(t){this.t+=t;let e=1+Math.sin(this.t*1.6)*.025;this.tip.scale.set(e,2-e,e)}},vp=s=>s==="grub"?new ld:s==="duster"?Av():s==="atlas"?Rv():new cd;var va=new qt,fd=new Ye,Cv=new P,pd=new P,yp=new Gt,Iv=new P(0,0,1),jl=new P,tc=class{constructor(t,e,i,n){this.m=new Cr(e,i,n),this.m.frustumCulled=!1,this.m.count=n,this.n=n,this.k=0,this.list=Array(n).fill(null),va.makeScale(0,0,0);for(let r=0;r<n;r++)this.m.setMatrixAt(r,va),this.m.setColorAt(r,yp.set("#fff"));t.add(this.m)}add(t){let e=this.k=(this.k+1)%this.n;this.list[e]={t:0,life:.6,v:[0,0,0],g:0,s:.1,drag:0,r:Math.random()*7,...t,p:[...t.p]},this.m.setColorAt(e,yp.set(t.c||"#fff")),this.m.instanceColor.needsUpdate=!0,this.live=!0}tick(t){if(!this.live)return;let e=!1;for(let i=0;i<this.n;i++){let n=this.list[i];if(!n)continue;if(n.t+=t,n.t<0){e=!0;continue}let r=n.t/n.life;if(r>=1){this.list[i]=null,va.makeScale(0,0,0),this.m.setMatrixAt(i,va);continue}e=!0;let a=Math.exp(-n.drag*t);for(let l=0;l<3;l++)n.v[l]*=a,n.p[l]+=n.v[l]*t;n.v[1]-=n.g*t,n.floor!==void 0&&n.p[1]<n.floor&&(n.p[1]=n.floor,n.v[1]*=-.35,n.v[0]*=.6,n.v[2]*=.6);let o=n.s*(n.grow?Math.sin(Math.min(1,r*1.15+.12)*Math.PI):1-r*r);if(n.long){jl.set(...n.v);let l=jl.length();fd.setFromUnitVectors(Iv,jl.normalize()),pd.set(o,o,Math.min(1.4,l*.05)+o)}else fd.setFromAxisAngle(jl.set(.4,.8,.45).normalize(),n.r+n.t*(n.spin||0)),pd.set(o,o*(n.flat||1),o);this.m.setMatrixAt(i,va.compose(Cv.set(...n.p),fd,pd))}this.m.instanceMatrix.needsUpdate=!0,this.live=e}},me=(s=1)=>(Math.random()-.5)*2*s,ec=class{constructor(t,e){this.st=t;let i=e,n=Ti(1,1).clone();this.g=new pe,i.add(this.g),n.setAttribute("glow",new zt(new Float32Array(n.attributes.position.count),1)),n.setAttribute("color",new zt(new Float32Array(n.attributes.position.count*3).fill(1),3)),this.puffs=new tc(i,n,De.body,170),this.sparks=new tc(i,new pn(1,1,1),new di({blending:Oi,transparent:!0,depthWrite:!1,toneMapped:!1}),170),this.temp=[]}hold(t,e,i){return this.g.add(t),this.temp.push({m:t,t:0,life:e,f:i}),t}glow(t,e=1){return new di({color:t,transparent:!0,opacity:e,blending:Oi,depthWrite:!1,side:hi,toneMapped:!1})}tick(t){this.puffs.tick(t),this.sparks.tick(t),this.temp=this.temp.filter(e=>{e.t+=t;let i=e.t/e.life;return i>=1?(this.g.remove(e.m),e.m.traverse?.(n=>{n.geometry?.dispose?.()}),!1):(e.f(e.m,i),!0)})}flash(t,e=16767392,i=30){let n=this.st.flash;n.color.set(e),n.position.set(...t),n.intensity=i}muzzle(t,e,i="#ffd9a0"){this.flash(t,i,34);for(let n=0;n<7;n++)this.sparks.add({p:t,v:[e[0]*(5+Math.random()*7)+me(1.6),e[1]*5+me(1.3),e[2]*(5+Math.random()*7)+me(1.6)],c:i,s:.035,life:.14,long:!0,drag:5});for(let n=0;n<2;n++)this.puffs.add({p:t,v:[e[0]+me(.3),.5,e[2]+me(.3)],c:"#a8acc0",s:.09,life:.5,grow:!0,drag:2})}tracer(t,e,i="#ffe6b0",n=.022){let r=Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),a=new ne(new pn(n,n,1),this.glow(i));a.lookAt(e[0]-t[0],e[1]-t[1],e[2]-t[2]);let o=[0,1,2].map(l=>(e[l]-t[l])/r);return this.hold(a,.13,(l,c)=>{let h=Math.min(1,c*1.7),u=Math.max(0,c*1.7-.7),d=(h+u)/2;l.position.set(t[0]+(e[0]-t[0])*d,t[1]+(e[1]-t[1])*d,t[2]+(e[2]-t[2])*d),l.scale.set(1,1,Math.max(.05,(h-u)*r))}),o}impact(t,e="#ffd9a0",i=9){for(let n=0;n<i;n++)this.sparks.add({p:t,v:[me(3.4),Math.random()*3.6,me(3.4)],c:e,s:.028,life:.32+Math.random()*.2,long:!0,g:9,drag:1})}ichor(t,e=1){for(let i=0;i<9*e;i++)this.puffs.add({p:[t[0]+me(.12),t[1]+me(.15),t[2]+me(.12)],v:[me(2.2),1+Math.random()*2.6,me(2.2)],c:["#e07dff","#cfc4dc","#8a5aa8"][i%3],s:.055+Math.random()*.05,life:.65,g:8,floor:.03})}blood(t){for(let e=0;e<8;e++)this.puffs.add({p:t,v:[me(1.8),1+Math.random()*2,me(1.8)],c:"#a81f33",s:.045+Math.random()*.03,life:.6,g:9,floor:.02})}dust(t,e=12,i=["#cfc4b8","#a89a94","#8a7a86"],n=.16,r=1){for(let a=0;a<e;a++)this.puffs.add({p:[t[0]+me(.25),t[1]+Math.random()*.4,t[2]+me(.25)],v:[me(1.5),(.4+Math.random()*1.5)*r,me(1.5)],c:i[a%i.length],s:n*(.6+Math.random()*.8),life:.7+Math.random()*.6,grow:!0,drag:2.4})}ring(t,e,i,n=.5){let r=new ne(new mn(.82,1,48).rotateX(-Math.PI/2),this.glow(i));r.position.set(t[0],t[1]+.06,t[2]),this.hold(r,n,(a,o)=>{let l=1-(1-o)**3;a.scale.setScalar(Math.max(.01,e*l)),a.material.opacity=1-o})}thump(t,e){this.flash([t[0],.8,t[2]],16734810,40),this.ring(t,e,"#ff4d5e",.55),this.ring(t,e*.7,"#ffd0c0",.4);for(let i=0;i<28;i++){let n=i/28*Math.PI*2;this.puffs.add({p:[t[0]+Math.cos(n)*.4,t[1]+.05,t[2]+Math.sin(n)*.4],v:[Math.cos(n)*6,.8+Math.random(),Math.sin(n)*6],c:i%2?"#8f8a9c":"#5c5a70",s:.13+Math.random()*.09,life:.75,grow:!0,drag:5})}for(let i=0;i<14;i++){let n=Math.random()*7;this.puffs.add({p:[t[0],t[1]+.1,t[2]],v:[Math.cos(n)*3,3+Math.random()*3,Math.sin(n)*3],c:"#4a4d60",s:.07+Math.random()*.06,life:.9,g:12,floor:.04})}this.st.shake=.5}boom(t,e){this.flash([t[0],1.2,t[2]],16752704,90),this.ring(t,e*1.15,"#ffb26b",.4);for(let i=0;i<26;i++)this.puffs.add({t:-i*.006,p:[t[0]+me(.3),t[1]+.2,t[2]+me(.3)],v:[me(4.4),1+Math.random()*3.4,me(4.4)],c:["#ffe0a0","#ff9a3c","#e0522f","#4a4656","#36344a"][Math.min(4,Math.floor(i/5))],s:.24+Math.random()*.24,life:.5+i*.028,grow:!0,drag:3.6});for(let i=0;i<22;i++)this.sparks.add({p:[t[0],t[1]+.3,t[2]],v:[me(9),2+Math.random()*7,me(9)],c:"#ffc46b",s:.04,life:.6,long:!0,g:12,drag:1});this.st.shake=.7}bolt(t,e,i="#8fdcff"){let n=new pe,r=this.glow(i),a=this.glow("#ffffff");this.hold(n,.42,(o,l)=>{let c=Math.floor(l*9);if(o.f!==c&&(o.f=c,o.clear(),c%4!==3))for(let[h,u,d]of[[r,.05,.3],[a,.018,.22]]){let p=t,g=8;for(let x=1;x<=g;x++){let m=x/g,f=x===g?0:d,v=[0,1,2].map(T=>t[T]+(e[T]-t[T])*m+me(f)),M=Math.hypot(v[0]-p[0],v[1]-p[1],v[2]-p[2]),y=new ne(C(1,1,1,0),h);y.position.set((v[0]+p[0])/2,(v[1]+p[1])/2,(v[2]+p[2])/2),y.scale.set(u,u,M),y.lookAt(...v),o.add(y),p=v}}}),this.flash(e,8374527,45),this.impact(e,i,8)}streak(t,e){for(let i=0;i<2;i++)this.sparks.add({p:[t[0]+me(.15),t[1]+.2+Math.random()*1,t[2]+me(.15)],v:[0,.2,0],c:e,s:.06,life:.4})}mend(t,e="#8dffb0"){for(let i=0;i<16;i++){let n=i/16*7;this.sparks.add({t:-i*.025,p:[t[0]+Math.cos(n)*.35,t[1]+.1,t[2]+Math.sin(n)*.35],v:[0,1.7,0],c:e,s:.045,life:.7})}this.ring(t,.8,e,.6)}rubble(t,e,i,n){for(let r=0;r<14;r++)this.puffs.add({p:[t[0]+me(e/2),.3+Math.random()*.3,t[2]+me(i/2)],v:[me(2.6),1.5+Math.random()*3,me(2.6)],c:n[r%n.length],s:.09+Math.random()*.08,life:1.1,g:11,floor:.05,spin:8});this.dust(t,8)}};function Mp(s,t){let e=new ri;for(let i=0;i<9*s*t;i++)e.add(i%3?Ti(.06+Math.random()*.07):C(.22,.05,.1,.01),["#7d7a88","#5e5b6b","#8a6f58"][i%3],{p:[me(s/2-.1),.04,me(t/2-.1)],r:[Math.random(),Math.random()*7,Math.random()]});return e.mesh()}function Sp(){let s=new pe,t=new ii({transparent:!0,depthWrite:!1,side:hi,blending:Oi,uniforms:{uTime:si.uTime,uK:{value:0}},vertexShader:"varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"uniform float uTime, uK; varying vec2 vU; float hex(vec2 p) { p = abs(p); return max(dot(p, vec2(0.5, 0.866)), p.x); } void main() { vec2 p = vU * vec2(4.2, 6.0), r = vec2(1.0, 1.732), h = r * 0.5, a = mod(p, r) - h, b = mod(p - h, r) - h; vec2 q = dot(a, a) < dot(b, b) ? a : b; float e = smoothstep(0.40, 0.49, hex(q)), edge = smoothstep(0.44, 0.5, max(abs(vU.x - 0.5), abs(vU.y - 0.5))), w = 0.6 + 0.4 * sin(uTime * 3.0 + vU.y * 9.0); vec3 c = vec3(1.0, 0.68, 0.2); gl_FragColor = vec4(c * (0.16 + e * 0.6 * w + edge * 1.1), 0.9) * step(vU.y, uK); }"});for(let e of[-.1,.1]){let i=new ne(new ui(1,1.4),t);i.position.set(0,.7,e),s.add(i)}return s.mat=t,s}var Lv=s=>s*s*(3-2*s),Pv=(s,t)=>{let e=(t-s)%(Math.PI*2);return e>Math.PI&&(e-=Math.PI*2),e<-Math.PI&&(e+=Math.PI*2),e},bp=(s=0)=>({gun:[-.07,.37-s*.02,.2],gr:[0,0,0],lean:.1,twist:.12,fL:[.13,.17],fR:[-.14,-.15],hip:.55}),ya={gun:[-.02,.17,.2],gr:[.55,.85,0],fL:[.12,.05],fR:[-.12,-.05],hip:.59},ic={gun:[-.03,.26,.2],gr:[.1,.45,0],fL:[.14,.17],fR:[-.13,-.17],hip:.38,lean:.24},md=class{constructor(t,e){this.play=t,this.id=e.id,this.side=e.side,this.kind=e.kind,this.rig=e.side==="squad"?gp(e.kind,Re[e.kind]):e.side==="civ"?xp(e.id):vp(e.kind),this.g=this.rig.root,t.world.add(this.g),this.rig.body&&this.rig.line&&Jf(this.rig.body,this.rig.line,e.side==="squad"?Re[e.kind].color:e.side==="civ"?"#ffffff":"#e0405a"),this.x=e.x+.5,this.z=e.z+.5,this.y=t.floor(e.x,e.z),this.a=this.face=e.side==="squad"?Math.PI:e.side==="civ"?(e.look||0)*1.57:Math.random()*1.5-.7,this.hp=e.hp,this.max=e.max,this.state=e.state,this.on=!0,this.fade=1,this.stride=0,this.ow=e.ow,this.brace=e.brace,this.stun=e.stun,this.pop=0,this.rest(!0)}get top(){return this.y+this.rig.top+(this.rig.pose&&this.state==="ok"?this.rig.pose.hip-this.rig.d.hip:this.state==="down"?-1:0)}chest(){return[this.x,this.y+(this.kind==="grub"?.35:this.kind==="atlas"?1.3:this.rig.pose?this.rig.pose.hip+.3:.8),this.z]}rest(t){let e=this.rig;if(this.kind==="grub"||this.kind==="clutch"){this.kind==="grub"&&(e.go=0,e.want=this.awake?.35:0);return}let i;this.state==="down"?i={tipX:-1.45,tipY:.16,hip:.6,hL:[.3,.1,.08],hR:[-.02,.05,.16],fL:[.12,.1],fR:[-.16,.12],gun:[-.25,-.1,.1],gr:[1.4,0,.4]}:this.side==="squad"?i=this.ow?bp():this.brace?{...ic,hip:.34,lean:.42,hx:.2}:this.low?ic:ya:this.side==="civ"?i={hip:.3,lean:.55,hx:.35,hL:[.09,.42,.13],hR:[-.09,.42,.13],fL:[.12,.12],fR:[-.12,-.05]}:this.kind==="duster"?i={hL:[.27,.06,.26],hR:[-.27,.06,.26],lean:.28,hip:this.low?.4:.56,fL:[.12,.13],fR:[-.12,-.13],wing:this.awake?0:.5}:i={hL:[.62,-.06,.4],hR:[-.62,-.06,.4],lean:.38,hip:.68,wing:.05,fL:[.27,.2],fR:[-.27,-.16]},e.free=this.side!=="squad"||this.state==="down",e.speed=9,t?e.snap(i):e.set(i)}aimAt(t,e){this.face=Math.atan2(t-this.x,e-this.z)}run(t,e){let i=this.rig;if(this.kind==="grub"){i.go=1,i.want=0;return}if(!i.set)return;this.stride+=t*e*(this.kind==="atlas"?1.7:2.5);let n=this.stride,r=i.d,a=r.thigh*.95,o=d=>[Math.sin(n+d)*a,Math.max(0,Math.cos(n+d))*r.thigh*.55],l=o(0),c=o(Math.PI),h=r.hip*.93+Math.abs(Math.sin(n))*.045;i.speed=24;let u={hip:h,lean:.32,fL:[r.stance*.8,l[0]],fR:[-r.stance*.8,c[0]],fLy:l[1],fRy:c[1],twist:Math.sin(n)*.16,roll:Math.cos(n)*.03,ear:.25};if(this.side==="squad")u.gun=[0,.2,.19],u.gr=[.25,1.05+Math.sin(n)*.12,.1];else if(this.side==="civ")u.hL=[.2,.15-c[0]*.3,c[0]*.8+.1],u.hR=[-.2,.15-l[0]*.3,l[0]*.8+.1];else{let d=this.kind==="atlas"?2:1;u.hL=[.3*d,0,.2*d+c[0]],u.hR=[-.3*d,0,.2*d+l[0]],u.lean=.45}i.set(u)}fly(){let t=this.rig;t.speed=16,t.set({hip:.72,lean:.75,fL:[.09,-.32],fR:[-.09,-.4],fLy:.3,fRy:.26,hL:[.24,0,.34],hR:[-.24,0,.34],wing:Math.sin(this.play.t*34)*.75})}tick(t){this.a+=Pv(this.a,this.face)*(1-Math.exp(-t*13)),this.fade+=((this.on?1:0)-this.fade)*(1-Math.exp(-t*11));let e=this.fade;if(this.g.visible=e>.03&&this.state!=="dead"&&this.state!=="gone",!this.g.visible)return;this.g.position.set(this.x,this.y+(this.lift||0),this.z),this.g.rotation.y=this.a,this.pop*=Math.exp(-t*9),this.g.scale.set(e*(1+this.pop*.5),e*(1-this.pop*.6),e*(1+this.pop*.5));let i=this.rig;if(i.pose&&(i.t+=t,!this.moving&&this.state==="ok")){let n=Math.sin(i.t*2.1);i.goal.hip+=n*9e-4,i.goal.hx=n*.025,i.goal.ear=Math.sin(i.t*1.3)*.04,this.side==="civ"&&(i.goal.roll=Math.sin(i.t*19)*.012)}i.solve(t)}},nc=class{constructor(t,e,i,n,r){Object.assign(this,{st:t,city:e,F:i,hud:n,snd:r,actors:new Map,tweens:[],t:0,rate:1,slow:1,panes:new Map,world:new pe}),t.scene.add(this.world),this.fx=new ec(t,this.world);for(let a of i.s.units)this.actor(a);for(let a of i.s.f.gone)this.breakProp(a,!0);for(let a of i.s.barriers)this.raise(a.cells);this.sync(!0),t.see(i.s.vis,i.s.seen,!0)}dispose(){this.stop=!0,this.st.scene.remove(this.world),this.world.traverse(t=>{t.isSkinnedMesh&&t.geometry.dispose()});for(let t of this.city.props)t.visible=!0,t.broken=!1}floor(t,e){return Math.max(0,this.F.field.standAt(t,e))}actor(t){let e=this.actors.get(t.id);return e||(e=new md(this,t),this.actors.set(t.id,e)),e}of(t){return this.actors.get(t)}sync(t){let e=this.F,i=e.inView();for(let n of e.s.units){let r=this.actor(n);if(r.state=n.state,r.hp=n.hp,r.ow=n.ow,r.brace=n.brace,r.stun=n.stun,r.bleed=n.bleed,r.steady=n.steady,r.awake=n.awake,r.moving=!1,!(n.state==="dead"||n.state==="gone")){if(r.x=n.x+.5,r.z=n.z+.5,r.y=this.floor(n.x,n.z),r.on=n.side==="moth"?e.visible(n):n.side==="civ"?!!e.s.seen[e.field.i(n.x,n.z)]:!0,r.low=e.field.covers(n.x,n.z).some(a=>a===1)&&!e.field.covers(n.x,n.z).some(a=>a===2),t&&(r.fade=r.on?1:0),n.side==="squad"&&n.state==="ok"){let a=i.filter(o=>e.sees(n,o)).sort((o,l)=>Math.hypot(o.x-n.x,o.z-n.z)-Math.hypot(l.x-n.x,l.z-n.z))[0];a&&r.aimAt(a.x+.5,a.z+.5)}else if(n.side==="moth"&&n.awake&&e.up.length){let a=[...e.up].sort((o,l)=>Math.hypot(o.x-n.x,o.z-n.z)-Math.hypot(l.x-n.x,l.z-n.z))[0];r.aimAt(a.x+.5,a.z+.5)}r.rest(t)}}this.st.see(e.s.vis,e.s.seen),this.hud.sync()}tween(t,e){return new Promise(i=>{if(t<=0)return e?.(1),i();this.tweens.push({t:0,dur:t,f:e,ok:i})})}wait(t){return this.tween(t)}tick(t){let e=t*this.rate*this.slow;this.t+=e;let i=this.tweens;this.tweens=[];for(let n of i){n.t+=e;let r=Math.min(1,n.t/n.dur);n.f?.(r,e),r>=1?n.ok():this.tweens.push(n)}for(let n of this.actors.values())n.tick(e);this.fx.tick(e);for(let n of this.panes.values())n.rise<1&&(n.rise=Math.min(1,n.rise+e*3),n.mat.uniforms.uK.value=n.rise);this.playing&&(this.st.busy=.2)}async cam(t,e,i={}){let n=this.st.view,r=Math.hypot(n.x-t,n.z-e);r<(i.slack??2.2)&&!i.dist||(this.st.look(t,e,i),await this.wait(Math.min(.55,.16+r*.03)))}raise(t){let[e,i]=[t[0],t[t.length-1]],n=e[0]===i[0]&&t.length>1;for(let[r,a]of t){let o=Sp();o.position.set(r+.5,0,a+.5),o.rotation.y=n?Math.PI/2:0,o.rise=0,this.world.add(o),this.panes.set(r+","+a,o)}}breakProp(t,e){let i=this.city.props[t],n=this.F.level.props[t];if(!i||i.broken)return;i.broken=!0,i.visible=!1;let r=Mp(n.w,n.d);r.position.copy(i.position),this.world.add(r),e||(this.fx.rubble([i.position.x,.3,i.position.z],n.w,n.d,n.kind==="planter"?["#33573f","#8b8795"]:n.kind==="barrier"?["#a9a6b0","#e0522f"]:["#a5774a","#7d7a88","#5e5b6b"]),this.snd.crash())}async play(t){this.playing=!0;for(let e=0;e<t.length;e++){let i=t[e];if(this.stop)return;await this["on_"+i.t]?.(i,t,e)}this.playing=!1,this.st.speed=7,this.sync()}async on_vis(t){this.st.see(t.vis,this.F.s.seen)}async on_say(t){this.hud.say(t.who,t.key)}async on_turn(t){this.hud.turn(t.side,t.turn),this.snd.turn(t.side),await this.wait(t.side==="moth"?.75:.45)}async on_focus(t){let e=this.of(t.id);e.on&&await this.cam(e.x,e.z,{slack:3})}async on_reveal(t){let e=t.ids.map(a=>this.of(a)),i=e.filter(a=>this.F.unit(a.id));for(let a of e)a.awake=!0,a.on=!0;let n=i.reduce((a,o)=>a+o.x,0)/i.length,r=i.reduce((a,o)=>a+o.z,0)/i.length;this.st.speed=5,this.snd.contact(),this.hud.banner(e[0].kind==="clutch"?"Clutch located":"Contact","bad");for(let a of e)a.rest();this.st.look(n,r,{dist:Math.min(this.st.goal.dist,17)});for(let a of e)a.rig.set&&(a.pop=.4);await this.wait(1.05),this.st.speed=7}async on_move(t){let e=this.of(t.id),i=t.path,n=e.side==="moth",r=t.seen.some(Boolean),a=i.length;if(n&&!r){let d=i[i.length-1];e.x=d[0]+.5,e.z=d[1]+.5,e.y=this.floor(...d),e.on=!1;return}let o=t.how==="fly",l=t.how==="bolt",c=l?11:o?6.4:e.kind==="grub"?6:e.kind==="atlas"?4.2:5.2;e.moving=!0;let h=0;if(n){let d=i[Math.floor(i.length/2)];this.cam(d[0]+.5,d[1]+.5,{slack:4})}else if(e.side==="squad"){let d=i[i.length-1];this.st.speed=3.2,this.st.look(d[0]+.5,d[1]+.5)}l&&this.snd.whoosh();for(let d=1;d<i.length;d++){let[p,g]=i[d-1],[x,m]=i[d],f=this.floor(p,g),v=this.floor(x,m),M=Math.hypot(x-p,m-g),y=Math.abs(v-f)>.4||this.F.field.wall(p,g,[[0,-1],[1,0],[0,1],[-1,0]].findIndex(T=>T[0]===x-p&&T[1]===m-g)&3)===.7&&M===1;if(n&&(e.on=t.seen[d]||t.seen[d-1]),e.aimAt(x+.5,m+.5),await this.tween(M/c+(y?.12:0),(T,b)=>{e.x=p+.5+(x-p)*T,e.z=g+.5+(m-g)*T,e.y=f+(v-f)*Lv(T),e.lift=y?Math.sin(T*Math.PI)*.6:o?Math.min(.35,(e.lift||0)+b*2):0,o?e.fly():e.run(b||.016,c),l&&this.fx.streak([e.x,e.y,e.z],"#ff4d5e"),!o&&(h+=(b||0)*c)>1.05&&e.on&&(h=0,this.snd.step(e.kind),this.st.view.dist<40&&this.fx.puffs.add({p:[e.x,e.y+.04,e.z],v:[0,.3,0],c:"#7f86a8",s:.07,life:.35,grow:!0}))}),t.vis[d-1]){this.st.see(t.vis[d-1],this.F.s.seen);let T=new Set(t.foes[d-1]);for(let b of this.actors.values())b.side==="moth"&&b.state==="ok"&&(b.on=T.has(b.id))}}e.lift=0,e.moving=!1;let u=i[i.length-1];e.low=this.F.field.covers(...u).includes(1),e.rest(),this.st.speed=7,n&&(e.on=t.seen[t.seen.length-1])}async on_react(t){let e=this.of(t.id);this.hud.float(e,"Overwatch",e.side==="squad"?"good":"bad"),this.snd.click(),this.slow=.45,await this.wait(.22),this.slow=1,e.ow=!1}gunTip(t){let e=new P(0,.03,t.rig.tipLen||.5);return t.rig.bone.gun.updateWorldMatrix(!0,!1),e.applyMatrix4(t.rig.bone.gun.matrixWorld).toArray()}async on_shot(t,e,i){let n=this.of(t.from),r=this.of(t.to),a=n.side==="squad",o=ai[(a?Re:kn)[n.kind].weapon],l=e.slice(i+1,i+4).some(f=>(f.t==="dead"||f.t==="down")&&f.id===r.id);n.on=!0;let c=(n.x+r.x)/2,h=(n.z+r.z)/2,u=Math.hypot(n.x-r.x,n.z-r.z),d=this.st.goal.dist,p=innerWidth<innerHeight;n.aimAt(r.x,r.z),n.rig.set&&(n.rig.speed=13,n.rig.free=!a,n.rig.set(a?bp():{hL:[.14,.3,.46],hR:[-.14,.3,.46],lean:.05,hip:.6,wing:.55,fL:[.13,.16],fR:[-.13,-.16]})),this.st.speed=6,this.st.look(a?c*.4+r.x*.6:c,a?h*.4+r.z*.6:h,{dist:Math.max(a&&l?11:13,Math.min(d,u*(p?2.5:1.9)+5))}),await this.wait(t.reaction?.22:.42);let g=o.shots,x=r.chest(),m=()=>{let f=(Math.random()<.5?-1:1)*(.45+Math.random()*.3),v=(x[2]-n.z)/u,M=-(x[0]-n.x)/u;return[x[0]+v*f+(x[0]-n.x)/u*3,x[1]+Math.random()*.5,x[2]+M*f+(x[2]-n.z)/u*3]};for(let f=0;f<g;f++){let v=a?this.gunTip(n):[n.x+Math.sin(n.a)*.45,n.chest()[1]+.12,n.z+Math.cos(n.a)*.45],M=t.hit?x.map(y=>y+(Math.random()-.5)*.12):m();if(this.snd.shot(o.sound),a){let y=o===ai.shotgun?6:1;for(let T=0;T<y;T++)this.fx.tracer(v,y>1?M.map(b=>b+(Math.random()-.5)*.5):M,n.kind==="four"?"#9fdcff":n.kind==="frog"?"#c8ffa0":"#ffe0a0",o===ai.rifle?.035:.02);this.fx.muzzle(v,[Math.sin(n.a),.02,Math.cos(n.a)]),n.rig.pose.gun[2]-=o===ai.shotgun||o===ai.rifle?.13:.05,n.rig.pose.gr[0]-=.14,this.st.shake=Math.max(this.st.shake,o===ai.shotgun?.22:.1),g>1&&await this.wait(.075)}else this.fx.flash(v,16757575,16),await this.tween(Math.min(.42,.12+u*.028),y=>{for(let T=0;T<2;T++){let b=Math.sin(y*20+T*3)*.12,_=[0,1,2].map(E=>v[E]+(M[E]-v[E])*y+(E!==1?b:Math.abs(b)));this.fx.sparks.add({p:_,c:T?"#ffb347":"#c77dff",s:.07,life:.35}),this.fx.puffs.add({p:_,v:[0,.2,0],c:"#b8a89a",s:.07,life:.4,grow:!0})}})}t.hit?(l&&a&&(this.slow=.3,setTimeout(()=>{this.slow=1},420)),this.fx.impact(x,a?"#ffd9a0":"#ffb347")):(this.hud.float(r,"Miss","miss"),this.snd.miss(),await this.wait(.4)),await this.wait(a?.12:.2),this.st.goal.dist=d,n.low=this.F.field.covers(Math.floor(n.x),Math.floor(n.z)).includes(1),setTimeout(()=>{!n.moving&&n.state==="ok"&&n.rest()},350)}async on_bite(t){let e=this.of(t.from),i=this.of(t.to),n=e.x,r=e.z;e.on=!0,e.aimAt(i.x,i.z),await this.cam((n+i.x)/2,(r+i.z)/2,{slack:1.5,dist:Math.min(14,this.st.goal.dist)});let a=Math.max(18,this.st.goal.dist);e.kind==="grub"?e.rig.want=1:(e.rig.speed=9,e.rig.set({hL:[.75,.75,.3],hR:[-.75,.75,.3],lean:-.15,hip:.76,wing:.7,fL:[.28,.28],fR:[-.28,-.2]})),this.snd.growl(e.kind),await this.wait(e.kind==="grub"?.3:.45),e.rig.set&&(e.rig.speed=26,e.rig.set({hL:[.2,-.1,.85],hR:[-.2,-.1,.85],lean:.65,hip:.66,wing:.2,fL:[.28,.35],fR:[-.28,-.25]})),await this.tween(.12,o=>{e.x=n+(i.x-n)*.42*o,e.z=r+(i.z-r)*.42*o}),t.hit?(this.snd.bite(),this.fx.impact(i.chest(),"#fff",6),this.st.shake=e.kind==="atlas"?.4:.18):(this.hud.float(i,"Dodged","miss"),this.snd.miss()),this.tween(.25,o=>{e.x=n+(i.x-n)*.42*(1-o),e.z=r+(i.z-r)*.42*(1-o)}).then(()=>e.rest()),await this.wait(.15),this.st.goal.dist=a}async on_hurt(t){let e=this.of(t.id);e.hp=t.hp,this.hud.float(e,"-"+t.dmg,t.crit?"crit":e.side==="moth"?"dmg":"ouch"),t.crit&&this.hud.float(e,"Critical","critword",.12),e.pop=.55,e.side==="moth"?(this.fx.ichor(e.chest()),this.snd.squelch()):(this.fx.blood(e.chest()),this.snd.hurt(),e.side==="squad"&&this.hud.jolt()),e.rig.pose&&e.state==="ok"&&(e.rig.pose.lean-=.5,e.rig.pose.hx-=.3),this.hud.bars(),await this.wait(.34)}async on_stun(t){let e=this.of(t.id);e.stun=!0,this.hud.float(e,"Staggered","good",.15)}async on_down(t){let e=this.of(t.id);e.state="down",this.st.look(e.x,e.z,{dist:13}),this.snd.down(),this.slow=.5,e.rest(),e.rig.speed=6,this.hud.banner(`${Re[e.kind].callsign} is down`,"bad"),await this.wait(.7),this.slow=1,this.st.goal.dist=21,await this.wait(.3),this.hud.sync()}async on_bleed(t){let e=this.of(t.id);e.bleed=t.left,await this.cam(e.x,e.z),this.hud.float(e,`Bleeding out: ${t.left}`,"ouch"),await this.wait(.6)}async on_dead(t){let e=this.of(t.id);if(e.side==="squad"){this.st.look(e.x,e.z,{dist:11}),this.snd.toll(),this.hud.banner(`${Re[e.kind].callsign} is dead`,"dead"),await this.wait(1.7),e.state="dead",this.st.goal.dist=21,this.hud.sync();return}if(e.side==="civ"){this.fx.blood(e.chest()),this.hud.banner("Civilian lost","bad"),e.state="dead",await this.wait(.6);return}let i=[e.x,e.y+.3,e.z],n=e.kind==="atlas"||e.kind==="clutch";if(this.snd.death(e.kind),e.kind==="clutch"){for(let r=0;r<7;r++)this.fx.ichor([e.x+(Math.random()-.5),.9,e.z+(Math.random()-.5)],2),this.st.shake=.25,await this.wait(.12);this.fx.boom(i,2)}e.rig.set?(e.rig.speed=12,e.rig.set({hip:e.rig.d.hip*.3,lean:1,hx:.5,fL:[.25,.3],fR:[-.25,-.3],hL:[.35,-.2,.3],hR:[-.35,-.2,.3],wing:-.4})):e.rig.bones&&(e.rig.want=-.3),await this.tween(n?.4:.22,r=>{e.fade=1-r*.45}),this.fx.dust(i,n?26:13,void 0,n?.32:.18),this.fx.ichor(i,n?2:1),e.state="dead",n&&(this.st.shake=.35),await this.wait(.3)}async on_smash(t){this.breakProp(t.prop),await this.wait(.06)}async on_leap(t){let e=this.of(t.id),[i,n]=t.from,[r,a]=t.to,o=this.floor(r,a),l=e.y,c=Math.hypot(r-i,a-n);e.moving=!0,e.aimAt(r+.5,a+.5),e.rig.speed=16,e.rig.set({...ic,hip:.3,lean:.5}),await this.cam((i+r)/2+.5,(n+a)/2+.5,{slack:3}),await this.wait(.2),this.snd.leap(),this.fx.dust([e.x,e.y,e.z],9,["#9aa0b8"],.14,.4),this.fx.ring([e.x,e.y,e.z],.9,"#7ee04a",.4),e.rig.set({hip:.62,lean:.45,fL:[.13,-.1],fR:[-.13,-.25],fLy:.28,fRy:.2,gun:[-.02,.22,.2],gr:[.1,.6,0]}),await this.tween(.34+c*.035,u=>{e.x=i+.5+(r-i)*u,e.z=n+.5+(a-n)*u,e.y=l+(o-l)*u,e.lift=Math.sin(u*Math.PI)*(1.5+c*.2),this.fx.streak([e.x,e.y+e.lift,e.z],"#7ee04a")}),e.lift=0,e.y=o,e.pop=.5,e.rig.set({...ic,hip:.3}),this.snd.land(),this.fx.dust([e.x,e.y,e.z],9,["#9aa0b8"],.14,.4),this.st.shake=.16,this.st.see(t.vis,this.F.s.seen);let h=new Set(t.foes);for(let u of this.actors.values())u.side==="moth"&&u.state==="ok"&&(u.on=h.has(u.id));await this.wait(.28),e.moving=!1,e.rest()}async on_thump(t){let e=this.of(t.id);await this.cam(e.x,e.z,{slack:1.5,dist:14}),e.rig.speed=15,e.rig.set({hip:.62,lean:-.15,fL:[.12,.25],fLy:.42,fR:[-.1,-.05],gun:[0,.3,.18],gr:[-.6,.6,0]}),await this.wait(.3),e.rig.speed=34,e.rig.set({hip:.42,lean:.4,fL:[.17,.26],fR:[-.14,-.16],gun:[0,.18,.2],gr:[.4,.7,0]}),await this.wait(.06),this.fx.thump([e.x,e.y,e.z],re.thumpRadius),this.snd.thump(),await this.wait(.3),this.st.goal.dist=20}async on_frag(t){let e=this.of(t.id),i=[t.x+.5,this.floor(t.x,t.z)+.15,t.z+.5],n=[e.x,e.y+1.1,e.z];e.aimAt(i[0],i[2]),await this.cam((e.x+i[0])/2,(e.z+i[2])/2),e.rig.speed=12,e.rig.freeL=!0,e.rig.set({...ya,hL:[.3,.6,-.15],twist:.5}),await this.wait(.22),e.rig.speed=26,e.rig.set({...ya,hL:[.15,.4,.5],twist:-.35,lean:.3}),this.snd.throw();let r=new ne(new is(.09,1),this.fx.glow("#ffb02e"));this.world.add(r),await this.tween(.5,a=>{r.position.set(n[0]+(i[0]-n[0])*a,n[1]+(i[1]-n[1])*a+Math.sin(a*Math.PI)*2,n[2]+(i[2]-n[2])*a)}),await this.wait(.16),this.world.remove(r),e.rig.freeL=!1,this.fx.boom(i,re.fragRadius),this.snd.boom(),await this.wait(.3),e.rest()}async on_arc(t){let e=this.of(t.id),i=t.ids.map(r=>this.of(r));e.aimAt(i[0].x,i[0].z),await this.cam((e.x+i[0].x)/2,(e.z+i[0].z)/2),e.rig.speed=14,e.rig.freeL=!0,e.rig.set({...ya,hL:[.06,.42,.5],lean:.05,fL:[.13,.17],fR:[-.14,-.14]}),await this.wait(.26);let n=[e.x+Math.sin(e.a)*.4,e.y+1.05,e.z+Math.cos(e.a)*.4];for(let r of i)this.snd.zap(),this.fx.bolt(n,r.chest()),n=r.chest(),await this.wait(.12);await this.wait(.2),e.rig.freeL=!1,e.rest()}async on_barrier(t){let e=this.of(t.by),i=t.cells[Math.floor(t.cells.length/2)];e.aimAt(i[0]+.5,i[1]+.5),await this.cam(i[0]+.5,i[1]+.5),e.rig.speed=13,e.rig.freeL=!0,e.rig.set({...ya,hL:[.1,.35,.48]}),await this.wait(.2),this.raise(t.cells),this.snd.shield(),this.fx.flash([i[0]+.5,1,i[1]+.5],16756782,30),this.st.see(t.vis,this.F.s.seen),await this.wait(.5),e.rig.freeL=!1,e.rest()}async on_barrierEnd(t){for(let[e,i]of t.cells){let n=e+","+i,r=this.panes.get(n);r&&(this.world.remove(r),this.panes.delete(n),this.fx.impact([e+.5,.8,i+.5],"#ffb02e",6))}}async on_heal(t){let e=this.of(t.id);await this.cam(e.x,e.z),t.by!==t.id&&this.of(t.by).aimAt(e.x,e.z),this.snd.heal(),this.fx.mend([e.x,e.y,e.z]),this.hud.float(e,"+"+(t.hp-Math.max(0,e.hp)),"good"),e.hp=t.hp,t.up&&(e.state="ok",e.rest(),e.rig.speed=4),this.st.see(t.vis,this.F.s.seen),this.hud.bars(),await this.wait(.7)}async on_status(t){let e=this.of(t.id),i={overwatch:["Overwatch","good"],brace:["Braced","good"],reload:["Reloaded","good"],after:["Another action","good"],steady:["Steadied","good"],red:["Seeing red: 1 action back","red"],refund:["Stopped: 1 action back","good"]}[t.what];!i||!e.on||(e.side==="moth"&&t.what==="overwatch"&&(e.ow=!0,await this.cam(e.x,e.z,{slack:4})),this.hud.float(e,i[0],e.side==="moth"?"bad":i[1]),t.what==="reload"?this.snd.reload():t.what==="after"||t.what==="steady"?(this.of(t.by).aimAt(e.x,e.z),this.snd.heal(),this.fx.mend([e.x,e.y,e.z],"#c8ff9a")):this.snd.click(),t.what==="overwatch"&&(e.ow=!0),t.what==="brace"&&(e.brace=!0),e.rest(),await this.wait(.28))}async on_spawn(t){let e=this.F.unit(t.id),i=this.actor({...e,x:t.x,z:t.z});i.on=t.seen,i.fade=0,i.awake=!0,t.seen&&(await this.cam(i.x,i.z),this.snd.hatch(),this.fx.ichor([i.x,.4,i.z],2),await this.wait(.5))}async on_rescue(t){let e=this.of(t.id),i=t.path;this.hud.float(e,"Go!","good"),this.snd.saved(),e.moving=!0,(async()=>{for(let n=1;n<i.length;n++){let[r,a]=i[n-1],[o,l]=i[n],c=Math.hypot(o-r,l-a);e.aimAt(o+.5,l+.5),await this.tween(c/4.8,(h,u)=>{e.x=r+.5+(o-r)*h,e.z=a+.5+(l-a)*h,e.run(u||.016,4.8),n>i.length-4&&(e.on=!1)})}e.state="gone"})(),await this.wait(.7)}async on_over(t){this.st.look(this.st.view.x,this.st.view.z,{dist:26}),await this.wait(1.2)}};var ms=(s,t=1,e=!1)=>new di({color:s,transparent:!0,opacity:t,depthWrite:!1,side:hi,toneMapped:!1,blending:e?Oi:Un,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),sc=class{constructor(t,e){this.f=e,this.g=new pe,t.scene.add(this.g),this.parts={},this.t=0}y(t,e){return Math.max(0,this.f.standAt(t,e))+.05}put(t,e){return this.drop(t),e&&(e.renderOrder=3,e.traverse(i=>{i.renderOrder=3}),this.g.add(e),this.parts[t]=e),e}drop(...t){for(let e of t)this.parts[e]&&(this.g.remove(this.parts[e]),this.parts[e].traverse(i=>i.geometry?.dispose()),delete this.parts[e])}clear(){this.drop(...Object.keys(this.parts).filter(t=>!t.startsWith("ring")))}area(t,e,i,n={}){let r=new Set(e),a=this.f.w,o=[],l=[],c=n.w||.05,h=.5-c,u=(g,x,m,f,v,M)=>g.push(x,M,m,f,M,m,f,M,v,x,M,m,f,M,v,x,M,v);for(let g of r){let x=g%a,m=Math.floor(g/a),f=this.y(x,m),v=x+.5,M=m+.5,y=(I,R)=>I>=0&&I<a&&r.has(R*a+I)&&Math.abs(this.y(I,R)-f)<.4,T=y(x,m-1),b=y(x,m+1),_=y(x-1,m),E=y(x+1,m);u(l,x,m,x+1,m+1,f-.01),T||u(o,v-(_?.5:h+c),M-.5,v+(E?.5:h+c),M-h,f),b||u(o,v-(_?.5:h+c),M+h,v+(E?.5:h+c),M+.5,f),_||u(o,v-.5,M-.5,v-h,M+.5,f),E||u(o,v+h,M-.5,v+.5,M+.5,f)}let d=new pe,p=(g,x)=>{let m=new Ae;m.setAttribute("position",new zt(g,3)),d.add(new ne(m,x))};return p(l,ms(i,n.wash??.07)),p(o,ms(i,n.k??.85)),this.put(t,d)}ring(t,e,i=.42,n=.9){let r=new pe;return r.add(new ne(new mn(i-.055,i,40).rotateX(-Math.PI/2),ms(e,n))),this.put(t,r)}pick(t){let e=this.ring("ringPick",t,.52,1);for(let i=0;i<4;i++){let n=new ne(new Ln(.1,3).rotateX(-Math.PI/2),ms(t));n.position.set(Math.cos(i*Math.PI/2)*.64,0,Math.sin(i*Math.PI/2)*.64),n.rotation.y=-i*Math.PI/2+Math.PI,e.add(n)}return e}path(t,e){let i=new pe,n=ms(e,.95),r=t.map(([l,c])=>new P(l+.5,this.y(l,c)+.03,c+.5));for(let l=1;l<r.length;l++){let c=r[l-1],h=r[l],u=c.distanceTo(h),d=Math.max(1,Math.round(u/.33));for(let p=0;p<d;p++){let g=new ne(new Ln(.055,8).rotateX(-Math.PI/2),n);g.position.lerpVectors(c,h,(p+.5)/d),g.position.y=Math.max(c.y,h.y)*(Math.abs(c.y-h.y)>.3?(p/d<.5?c.y:h.y)/Math.max(c.y,h.y):1),i.add(g)}}let a=r[r.length-1],o=new pe;return o.add(new ne(new mn(.34,.42,4,1,Math.PI/4).rotateX(-Math.PI/2),n),new ne(new Ln(.12,4).rotateX(-Math.PI/2),n)),o.position.copy(a),i.add(o),i.tip=o,this.put("path",i)}disc(t,e,i,n,r,a=0){let o=new pe;return o.add(new ne(new mn(n-.07,n,56).rotateX(-Math.PI/2),ms(r,.95)),new ne(new Ln(n,48).rotateX(-Math.PI/2),ms(r,.14))),o.position.set(e+.5,a+.07,i+.5),this.put(t,o)}tick(t){this.t+=t;let e=this.parts.path;e&&e.tip.scale.setScalar(1+Math.sin(this.t*6)*.07);let i=this.parts.ringPick;i&&(i.rotation.y=this.t*.5)}};var nr=(s,t)=>`${s} ${t}${s===1?"":"s"}`,rc=class{constructor({stage:t,city:e,fight:i,hud:n,snd:r,over:a}){Object.assign(this,{st:t,F:i,hud:n,snd:r,over:a,mode:"move",sel:null,busy:!1}),this.play=new nc(t,e,i,n,r),this.play.rate=localStorage.getItem("safe/fast")==="on"?1.7:1,this.marks=new sc(t,i.field),n.attach(this),this.save()}save(){this.F.s.over?localStorage.removeItem("safe/fight"):localStorage.setItem("safe/fight",JSON.stringify(this.F.s))}dispose(){this.play.dispose(),this.st.scene.remove(this.marks.g),this.gone=!0}start(){let t=this.F.up.find(e=>e.ap>0)||this.F.up[0];this.pick(t,!0),this.mood(),this.hud.tip("move")}mood(){this.snd.mood(this.F.moths.some(t=>t.awake&&t.kind!=="clutch")?Math.min(1,.55+this.F.inView().length*.12):.12)}pick(t,e){!t||t.state!=="ok"||(this.sel=t,this.mode="move",this.clear(),this.st.look(t.x+.5,t.z+.5,e?{dist:this.st.wide?19:22}:{}),this.refresh())}next(){let t=this.F.squad,e=t.indexOf(this.sel);for(let i=1;i<=t.length;i++){let n=t[(e+i)%t.length];if(n.state==="ok"&&n.ap>0)return this.pick(n)}this.refresh()}clear(){this.spot=this.target=null,this.marks.clear(),this.hud.hide(),this.hud.noChips(),this.hud.noCover()}cancel(){this.mode="move",this.clear(),this.refresh(),this.snd.tap()}refresh(){let t=this.sel,e=this.F;if(!t||this.busy||this.gone)return;if(this.hud.sync(),this.hud.actions(t),t.state!=="ok"){this.marks.drop("ringPick");return}if(this.marks.pick(he(t).color).position.set(t.x+.5,this.play.floor(t.x,t.z)+.05,t.z+.5),this.mode==="move")if(this.reach=e.range(t),t.ap>0){let n=[],r=[];for(let[a,o]of this.reach.cost)(o<=he(t).move+.01?n:r).push(a);t.ap>1&&this.marks.area("two",[...n,...r],"#ffb23e",{k:.7,wash:.03,w:.04}),this.marks.area("one",n,"#58c8ff",{wash:.09})}else this.marks.drop("one","two")}setMode(t){let e=this.sel,i=this.F;if(this.busy||!e)return;if(this.mode===t)return this.cancel();if(!i.can(e,t)){this.snd.no();let r=Ie[t];this.hud.ask(r?.name||{fire:"Fire",overwatch:"Overwatch",brace:"Brace",reload:"Reload"}[t],e.cd[t]>0?`Ready in ${nr(e.cd[t],"turn")}. ${r.text}`:e.ammo<1&&(t==="fire"||t==="overwatch")?"Out of ammo. Reload first.":e.ap<1?"No actions left this turn.":r?r.text:"Not now.","",!1);return}this.snd.tap(),this.clear(),this.mode=t;let n=Ie[t];if(t==="fire"){let r=i.targets(e);if(!r.length){this.mode="move",this.snd.no(),this.refresh(),this.hud.ask("Nothing in sight","Nobody to shoot from here.","",!1);return}this.list=r.sort((a,o)=>i.odds(e,o).hit-i.odds(e,a).hit),this.aim(this.list[0])}else if(t==="overwatch")this.hud.ask("Overwatch","Ends the turn. Shoots the first thing that moves where you can see it.","Hold");else if(t==="brace")this.hud.ask("Brace","Ends the turn. Takes another 20 off the aim of anything shooting at them until their next turn. Only works in cover.","Brace");else{if(t==="reload")return this.mode="move",this.act(()=>i.reload(e));if(t==="steady")this.target=i.savable(e)[0],this.hud.ask(`Save ${he(this.target).callsign}`,"Stops the bleeding. They stay down until the fight is over.","Save");else if(n.target==="self"){this.marks.disc("zone",e.x,e.z,re[n.radius],"#ff4d5e",this.play.floor(e.x,e.z));let r=i.blast(e.x,e.z,re[n.radius]);for(let a of r)i.visible(a)&&this.hud.chip(a.id,`-${Math.max(1,n.dmg-(a.armour||0))}`,"hit");this.hud.ask(n.name,r.length?`Catches ${nr(r.length,"moth")}. ${n.text}`:`Nothing close enough yet. ${n.text}`,n.name)}else if(n.target==="move")this.reach=i.range(e),this.marks.area("one",[...this.reach.cost].filter(([,r])=>r<=he(e).move+.01).map(([r])=>r),"#ff4d5e",{wash:.12}),this.hud.ask(n.name,`Pick a tile. ${n.text}`,"",!1);else if(n.target==="leap")this.spots=i.leapSpots(e),this.marks.area("one",this.spots.map(([r,a])=>i.field.i(r,a)),"#7ee04a",{wash:.1}),this.hud.ask(n.name,`Pick a tile. ${n.text}`,"",!1);else if(n.target==="tile"){this.marks.disc("range",e.x,e.z,n.range,"#ffb02e"),this.hud.ask(n.name,`Pick a tile. ${n.text}`,"",!1);let r=i.inView().filter(a=>Ve(a,e)<=n.range).sort((a,o)=>Ve(a,e)-Ve(o,e))[0];r&&t==="frag"&&this.tapTile(r.x,r.z)}else{if(this.list=i.powerTargets(e,t),!this.list.length){this.mode="move",this.refresh(),this.hud.ask(n.name,`Nobody to use it on from here. ${n.text}`,"",!1),this.snd.no();return}for(let r of this.list)this.hud.chip(r.id,n.name,"pick");this.choose(this.list[0])}}this.hud.actions(e)}choose(t){let e=this.mode,i=Ie[e],n=this.F;if(this.target=t,this.ringOn(t,e==="arc"?"#45b8ff":"#8dffb0"),this.st.look(t.x+.5,t.z+.5),e==="arc"){this.hud.noChips();let r=n.arcChain(t);for(let a of r)this.hud.chip(a.id,"-2","hit");this.hud.ask(i.name,`Hits ${nr(r.length,"moth")} and staggers ${r.length>1?"them":"it"}. Never misses.`,"Arc")}else this.hud.ask(`${i.name}: ${t===this.sel?"themselves":he(t).callsign}`,i.text,i.name)}ringOn(t,e){this.marks.ring("mark",e,.5).position.set(t.x+.5,this.play.floor(t.x,t.z)+.06,t.z+.5)}aim(t){let e=this.sel,i=this.F,n=i.odds(e,t);this.target=t,this.ringOn(t,"#ff4d5e"),this.st.look(e.x*.35+t.x*.65+.5,e.z*.35+t.z*.65+.5),this.play.of(e.id).aimAt(t.x+.5,t.z+.5);for(let r of this.list)this.hud.chip(r.id,`${i.odds(e,r).hit}%`,"odds "+(r===t?"cur ":"")+(i.odds(e,r).flanked?"flank":""));this.hud.aim(e,t,n,this.list.length),this.hud.tipDone("fire")}tapUnit(t){if(this.busy)return;let e=this.mode,i=this.F,n=this.sel;if(e==="fire"&&this.list.includes(t))return this.snd.tap(),t===this.target?void 0:this.aim(t);if(["after","patch","arc"].includes(e)&&this.list.includes(t))return this.snd.tap(),this.choose(t);if(Ie[e]?.target==="tile")return this.tapTile(t.x,t.z);if(t.side==="squad"&&t.state==="ok")return this.snd.tap(),this.pick(t);if(t.side==="squad"&&t.state==="down"&&n&&i.can(n,"steady")&&i.savable(n).includes(t))return this.setMode("steady");if(t.side==="moth"&&n){i.can(n,"fire")&&i.targets(n).includes(t)?(this.setMode("fire"),this.mode==="fire"&&this.aim(t)):(this.clear(),this.mode="move",this.refresh(),this.ringOn(t,"#ff4d5e"),this.hud.ask(he(t).name,`${nr(t.hp,"health")}. ${he(t).tip}${n.ap<1?"":n.ammo<1?" Out of ammo.":" Not in sight from here."}`.replace("healths","health"),"",!1));return}t.side==="civ"&&(this.clear(),this.mode="move",this.refresh(),this.hud.ask("Civilian","Get somebody next to them and they will run for the van.","",!1))}tapTile(t,e){if(this.busy)return;let i=this.sel,n=this.F,r=n.field,a=r.i(t,e),o=this.mode;if(!i)return;let l=this.spot&&this.spot[0]===t&&this.spot[1]===e;if(o==="move"||o==="bolt"||o==="leap"){if(!(o==="leap"?this.spots.some(f=>f[0]===t&&f[1]===e):this.reach.cost.has(a)&&a!==this.reach.start&&(o==="move"?i.ap>=(this.reach.cost.get(a)<=he(i).move+.01?1:2):this.reach.cost.get(a)<=he(i).move+.01))){o==="move"&&(this.clear(),this.refresh()),this.snd.no();return}if(l)return this.go();this.spot=[t,e],this.snd.tap(),this.hud.noChips();let h=o==="bolt"?"#ff4d5e":o==="leap"?"#7ee04a":this.reach.cost.get(a)<=he(i).move+.01?"#58c8ff":"#ffb23e";this.marks.path(o==="leap"?[[i.x,i.z],[t,e]]:this.reach.path(a),h);let u=r.covers(t,e),d=n.inView(),p=d.filter(f=>f.awake&&he(f).cover&&r.sees(f.x,f.z,t,e)&&!r.coverFrom(t,e,f.x,f.z)).length;this.hud.cover(t,e,this.play.floor(t,e),u,p>0);let g=0;for(let f of d)if(Math.hypot(f.x-t,f.z-e)<=vn(i).range&&r.sees(t,e,f.x,f.z)){let v=n.odds(i,f,{x:t,z:e});g++,this.hud.chip(f.id,`${v.hit}%`,"odds "+(v.flanked?"flank":""))}let x=Math.max(...u),m=r.standAt(t,e)>1;this.hud.ask(o==="move"?this.reach.cost.get(a)<=he(i).move+.01?"Move: 1 action":"Run: 2 actions":Ie[o].name,[m?"High ground.":"",x===2?"High cover.":x===1?"Low cover.":"Out in the open.",p?`${nr(p,"moth")} would have a clear shot.`:"",g?"Numbers show your chance to hit from there.":""].filter(Boolean).join(" "),o==="move"?"Move":Ie[o].name);return}if(Ie[o]?.target==="tile"){let c=Ie[o];if(Ve(i,{x:t,z:e})>c.range+.01){this.snd.no();return}if(l)return this.go();if(this.spot=[t,e],this.snd.tap(),this.hud.noChips(),o==="frag"){this.marks.disc("zone",t,e,re[c.radius],"#ff8a3c",this.play.floor(t,e));let h=n.blast(t,e,re[c.radius],!0).filter(d=>d.side!=="moth"||n.visible(d)),u=h.filter(d=>d.side!=="moth").length;for(let d of h)this.hud.chip(d.id,"-3",d.side==="moth"?"hit":"oops");this.hud.ask(c.name,u?`Careful: this hits ${u} of ours.`:h.length?`Hits ${nr(h.length,"moth")}, and destroys low cover.`:"Destroys low cover. Nothing in the blast.","Throw",!0,u?"warn":"")}else{let h=n.barrierTiles(i,t,e);if(!h.length){this.snd.no();return}this.marks.area("zone",h.map(([u,d])=>r.i(u,d)),"#ffb02e",{wash:.35}),this.hud.ask(c.name,c.text,"Raise it")}return}o!=="move"&&this.cancel()}go(){let t=this.F,e=this.sel,i=this.mode,n=this.target,r=this.spot;if(this.busy)return;if(i==="move")return r?(this.hud.tipDone("move"),this.act(()=>t.move(e,...r))):void 0;if(i==="fire")return this.act(()=>t.shoot(e,n));if(i==="overwatch")return this.hud.tipDone("watch"),this.act(()=>t.overwatch(e));if(i==="brace")return this.act(()=>t.brace(e));if(i==="steady")return this.act(()=>t.steady(e,n));let a=Ie[i];if(a.target==="self")return this.act(()=>t.power(e,i));let o=["tile","move","leap"].includes(a.target)?r:n;if(o)return this.act(()=>t.power(e,i,o))}nextTarget(){if(this.mode!=="fire")return;let t=this.list.indexOf(this.target);this.snd.tap(),this.aim(this.list[(t+1)%this.list.length])}async act(t){let e=t();if(!e.length)return this.snd.no(),this.cancel();if(this.save(),this.busy=!0,this.mode="move",this.clear(),this.marks.drop("ringPick"),this.hud.root.classList.add("busy"),this.mood(),await this.play.play(e),this.gone)return;if(this.busy=!1,this.hud.root.classList.remove("busy"),this.mood(),this.F.s.over)return this.over(this.F);let i=this.sel;i.state==="ok"&&(i.ap>0||he(i).powers.includes("bolt")&&this.F.can(i,"bolt")&&i.red)?this.refresh():this.next(),this.sel.state!=="ok"&&this.pick(this.F.up[0]),this.hud.sync();let n=this.F.inView().some(r=>r.awake)?["cover","fire","watch"]:this.F.up.every(r=>r.ap<1)?["end"]:["two","cover"];for(let r of n)if(!this.hud.done.has(r)){this.hud.tip(r),(r==="two"||r==="cover")&&setTimeout(()=>this.hud.tipDone(r),9e3);break}}async end(){if(this.busy||(this.hud.tipDone("end"),this.snd.tap(),await this.act(()=>this.F.endTurn()),this.gone||this.F.s.over))return;let t=this.sel?.state==="ok"?this.sel:this.F.up[0];this.pick(t),this.hud.tip("two")}tap(t,e){if(this.busy)return;let i=this.st,n=null,r=1e9;for(let l of this.F.s.units){if(l.state!=="ok"&&l.state!=="down")continue;let c=this.play.of(l.id);if(!c?.on)continue;let h=i.screen(c.x,c.y+(c.top-c.y)*.5,c.z),u=i.screen(c.x,c.y,c.z),d=Math.min(Math.hypot(h.x-t,h.y-e),Math.hypot(u.x-t,u.y-e)+6),p=Math.max(24,620/i.view.dist);d<p&&d<r&&(r=d,n=l)}let a=this.tileAt(t,e),o=["move","bolt","leap"].includes(this.mode)&&this.spot&&a&&a[0]===this.spot[0]&&a[1]===this.spot[1];if(n&&!o&&!(n===this.sel&&this.mode!=="patch"&&a&&(a[0]!==n.x||a[1]!==n.z)))return this.tapUnit(n);a?this.tapTile(...a):this.cancel()}tileAt(t,e){let i=this.F.field,n=this.st;for(let r of[1.7,1.6,0]){let a=n.pick(t,e,r);if(!a)continue;let o=Math.floor(a.x),l=Math.floor(a.z);if(i.inside(o,l)&&(r===0||Math.abs(i.standAt(o,l)-r)<.05))return[o,l]}return null}tick(t){this.play.tick(t),this.marks.tick(t),this.hud.place()}};var Dv='<svg viewBox="0 0 120 140" aria-hidden="true"><path d="M60 4 L112 20 V72 Q110 112 60 136 Q10 112 8 72 V20Z" fill="#161c31" stroke="#f4f0e8" stroke-width="5"/><path d="M60 14 L103 27 V72 Q101 104 60 125 Q19 104 17 72 V27Z" fill="none" stroke="#ffb02e" stroke-width="2.6" stroke-dasharray="7 4.500" stroke-linecap="round"/><path d="M60 34 L84 44 V70 Q83 90 60 102 Q37 90 36 70 V44Z" fill="#f4f0e8"/><path d="M60 34 V102 Q37 90 36 70 V44Z" fill="#ffb02e"/><path d="M48 68 H72 M60 56 V80" stroke="#161c31" stroke-width="7"/></svg>',ac=class{constructor(t,e){this.root=t,this.snd=e}open(t,e,i){this.close();let n=yn("section","screen "+t,e);return this.root.append(n),this.now=n,n.addEventListener("click",r=>{let a=r.target.closest("[data-go]");a&&(this.snd.wake(),this.snd.click(),i(a.dataset.go,a))}),n}close(){this.now?.remove(),this.now=null}title(t,e,i){this.open("title",`<div class="logo">${Dv}<h1>S.A.F.E.</h1><p>The city sleeps. They don't.</p></div><nav>${t?'<button class="big" data-go="resume">Continue the fight</button><button class="big ghost" data-go="new">New deployment</button>':'<button class="big" data-go="new">Deploy</button>'}<button class="big ghost" data-go="squad">The squad</button></nav><footer>Phase 1: one fight, placeholder art. Build ${i}</footer>`,e)}squad(t,e){let i=!1,n=0,r=Object.keys(Re),a=this.open("brief","",(l,c)=>{l==="tab"?(n=+c.dataset.k,o()):l==="look"?(i=c.dataset.off==="1",o()):t(l)}),o=()=>{let l=Re[r[n]],c=ai[l.weapon];a.style.setProperty("--c",l.color),a.innerHTML=`<header><button class="sq" data-go="back" aria-label="Back">${Ge("x")}</button><h2>${e?"Bellwether Street":"The squad"}</h2></header>${e?'<p class="orders">A clutch has taken root in the station and the street outside is full of moths. Go in from the south, destroy the clutch and clear the street. Three people are still out there. Reach them if you can.</p>':""}
      <div class="tabs">${r.map((h,u)=>`<button data-go="tab" data-k="${u}" class="${u===n?"on":""}" style="--c:${Re[h].color}"><div class="pic">${fs(h,Re[h].color)}</div><span>${Re[h].callsign}</span></button>`).join("")}</div>
      <div class="file"><div class="art">${fs(r[n],l.color,i&&l.cast)}${l.cast?`<div class="looks"><button data-go="look" data-off="0" class="${i?"":"on"}">Uniform</button><button data-go="look" data-off="1" class="${i?"on":""}">Off duty</button></div>`:""}</div>
      <div class="info"><h3>${l.callsign}</h3><p class="sub">${l.full===l.callsign?"":l.full+"  \xB7  "}${l.role}</p><p>${l.bio}</p><dl><div><dt>Health</dt><dd>${l.hp}</dd></div><div><dt>Aim</dt><dd>${l.aim}</dd></div><div><dt>Move</dt><dd>${l.move}</dd></div></dl><p class="kit"><b>${c.name}</b> ${c.dmg.join("-")} damage</p>${l.powers.map(h=>`<p class="kit">${Ge(Ie[h].icon)}<span><b>${Ie[h].name}</b> ${Ie[h].text}</span></p>`).join("")}<p class="kit">${Ge("armour")}<span><b>${l.passive.name}</b> ${l.passive.text}</span></p></div></div>${e?'<div class="foot"><button class="big" data-go="deploy">Deploy</button></div>':'<div class="pad"></div>'}`};o()}menu(t,e){let i=()=>{this.open("menu",`<div class="box"><h2>Paused</h2><button class="big" data-go="back">Back to the fight</button><button class="big ghost" data-go="sound">Sound: ${e.on?"on":"off"}</button><button class="big ghost" data-go="fast">Speed: ${localStorage.getItem("safe/fast")==="on"?"fast":"normal"}</button><button class="big ghost" data-go="hints">Show the tips again</button><button class="big ghost" data-go="quit">Leave (the fight is saved)</button><p>Drag to move the view. Pinch to zoom, twist to turn.</p></div>`,n=>{t(n),["sound","fast","hints"].includes(n)&&i()})};i()}after(t,e){let i=t.s.over==="win",n=t.s.stats,r=t.squad.filter(a=>a.state==="dead");this.open("after "+(i?"won":"lost"),`<h2>${i?r.length?"Street clear":"Everybody home":"Squad lost"}</h2><p class="lede">${i?r.length?`The clutch is ash. ${r.length===1?`${Re[r[0].kind].callsign} is not coming back.`:`${r.length} of ours are not coming back.`}`:"The clutch is ash and four people walked back to the van.":"Bellwether Street belongs to them now."}</p>
      <div class="roll">${t.squad.map(a=>`<div class="${a.state==="dead"?"kia":""}" style="--c:${Re[a.kind].color}"><div class="pic">${fs(a.kind,Re[a.kind].color)}</div><b>${Re[a.kind].callsign}</b><span>${a.state==="dead"?"Killed in action":a.state==="down"?"Wounded":a.hp<a.max?`Hurt, ${a.hp} of ${a.max}`:"Unhurt"}</span><small>${a.kills} killed, ${a.dealt} damage</small></div>`).join("")}</div>
      <dl><div><dt>Turns</dt><dd>${t.s.turn}</dd></div><div><dt>Moths killed</dt><dd>${n.kills}</dd></div><div><dt>Civilians safe</dt><dd>${n.saved} of 3</dd></div></dl><button class="big" data-go="again">Deploy again</button><button class="big ghost" data-go="title">Title screen</button>`,e)}};var oc=class{constructor(){this.on=localStorage.getItem("safe/sound")!=="off",this.heat=0}wake(){if(!this.c){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.c=new t,this.build()}this.c.state!=="running"&&this.c.resume().catch(()=>{})}mute(t){this.on=t,localStorage.setItem("safe/sound",t?"on":"off"),this.c&&this.out.gain.setTargetAtTime(t?.9:0,this.c.currentTime,.05)}build(){let t=this.c,e=this.out=t.createGain(),i=t.createDynamicsCompressor();e.gain.value=this.on?.9:0,i.threshold.value=-14,i.ratio.value=6,e.connect(i),i.connect(t.destination);let n=this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate),r=n.getChannelData(0);for(let l=0;l<r.length;l++)r[l]=Math.random()*2-1;let a=t.createBuffer(2,t.sampleRate*1.6,t.sampleRate);for(let l=0;l<2;l++){let c=a.getChannelData(l);for(let h=0;h<c.length;h++)c[h]=(Math.random()*2-1)*(1-h/c.length)**3.2}this.room=t.createConvolver(),this.room.buffer=a;let o=t.createGain();o.gain.value=.32,this.room.connect(o),o.connect(e),this.rain(),this.music()}g(t,e){let i=this.c.createGain();return i.gain.value=t,i.connect(e||this.out),i}hiss({f:t=[1e3,1e3],q:e=.8,d:i=.2,v:n=.3,a:r=.002,type:a="lowpass",at:o=0,room:l=.4,pitch:c=1}){if(!this.c||!this.on)return;let h=this.c,u=h.currentTime+o,d=h.createBufferSource(),p=h.createBiquadFilter(),g=this.g(0);if(d.buffer=this.noise,d.playbackRate.value=c,p.type=a,p.Q.value=e,p.frequency.setValueAtTime(t[0],u),p.frequency.exponentialRampToValueAtTime(Math.max(20,t[1]),u+i),g.gain.setValueAtTime(0,u),g.gain.linearRampToValueAtTime(n,u+r),g.gain.exponentialRampToValueAtTime(8e-4,u+i),d.connect(p),p.connect(g),l){let x=this.g(l,this.room);g.connect(x)}d.start(u,Math.random()),d.stop(u+i+.05)}tone({f:t=[200,200],d:e=.2,v:i=.3,a:n=.004,type:r="sine",at:a=0,room:o=.3}){if(!this.c||!this.on)return;let l=this.c,c=l.currentTime+a,h=l.createOscillator(),u=this.g(0);if(h.type=r,h.frequency.setValueAtTime(t[0],c),h.frequency.exponentialRampToValueAtTime(Math.max(15,t[1]),c+e),u.gain.setValueAtTime(0,c),u.gain.linearRampToValueAtTime(i,c+n),u.gain.exponentialRampToValueAtTime(8e-4,c+e),h.connect(u),o){let d=this.g(o,this.room);u.connect(d)}h.start(c),h.stop(c+e+.05)}rain(){let t=this.c,e=t.createBufferSource(),i=t.createBiquadFilter(),n=t.createBiquadFilter();e.buffer=this.noise,e.loop=!0,i.type="lowpass",i.frequency.value=5200,n.type="highpass",n.frequency.value=700,e.connect(i),i.connect(n),n.connect(this.g(.028)),e.start()}music(){let t=this.c,e=this.bed=this.g(.5),i=[55,55,51.9,49],n=60/84,r=0,a=t.currentTime+.3,o=(u,d,p,g)=>{for(let x of[-5,4]){let m=t.createOscillator(),f=t.createBiquadFilter(),v=t.createGain();m.type="sawtooth",m.frequency.value=u,m.detune.value=x,f.type="lowpass",f.frequency.setValueAtTime(160+this.heat*240,d),f.frequency.linearRampToValueAtTime(260+this.heat*520,d+p*.5),f.frequency.linearRampToValueAtTime(140,d+p),v.gain.setValueAtTime(0,d),v.gain.linearRampToValueAtTime(g,d+p*.3),v.gain.linearRampToValueAtTime(0,d+p),m.connect(f),f.connect(v),v.connect(e),m.start(d),m.stop(d+p+.1)}},l=(u,d,p,g)=>{let x=t.createOscillator(),m=t.createGain();x.frequency.setValueAtTime(d*2.2,u),x.frequency.exponentialRampToValueAtTime(d,u+.07),m.gain.setValueAtTime(p,u),m.gain.exponentialRampToValueAtTime(.001,u+g),x.connect(m),m.connect(e),x.start(u),x.stop(u+g+.05)},c=(u,d)=>{let p=t.createBufferSource(),g=t.createBiquadFilter(),x=t.createGain();p.buffer=this.noise,g.type="highpass",g.frequency.value=6500,x.gain.setValueAtTime(d,u),x.gain.exponentialRampToValueAtTime(.001,u+.045),p.connect(g),g.connect(x),x.connect(e),p.start(u,Math.random()),p.stop(u+.06)},h=(u,d,p)=>{let g=t.createOscillator(),x=t.createGain();g.type="triangle",g.frequency.value=d,x.gain.setValueAtTime(0,u),x.gain.linearRampToValueAtTime(p,u+.01),x.gain.exponentialRampToValueAtTime(6e-4,u+2.6),g.connect(x),x.connect(e),x.connect(this.g(.5,this.room)),g.start(u),g.stop(u+2.7)};setInterval(()=>{if(t.state!=="running"){a=t.currentTime+.2;return}for(;a<t.currentTime+1;){let u=i[Math.floor(r/2)%4],d=n*4,p=this.heat;if(o(u,a,d*1.15,.11),o(u*1.5,a,d*1.15,.05+p*.03),r%4===3&&o(u*2.4,a,d,.03),r%2===0&&(h(a+n,u*[8,9.6,7.13,12][(r>>1)%4],.035),h(a+n*2.5,u*[9.6,8,12,7.13][(r>>1)%4],.022)),p>.3){for(let g=0;g<8;g++)([1,0,0,1,0,0,1,0][g]||p>.8&&g===4)&&l(a+g*n/2,46,.42*p,.3);for(let g=0;g<16;g++)c(a+g*n/4,(g%4===0?.05:.018)*p)}a+=d,r++}},250)}mood(t){this.heat=t}shot(t){t==="shotgun"?(this.hiss({f:[5200,260],d:.42,v:.85,room:.8}),this.tone({f:[150,38],d:.26,v:.7}),this.hiss({f:[2400,1800],type:"bandpass",q:3,d:.05,v:.22,at:.42}),this.hiss({f:[1700,1500],type:"bandpass",q:3,d:.06,v:.24,at:.54})):t==="rifle"?(this.hiss({f:[9e3,700],d:.3,v:.8,room:1}),this.tone({f:[240,48],d:.16,v:.6}),this.hiss({f:[3e3,400],d:.9,v:.09,at:.05,room:1})):t==="lmg"?(this.hiss({f:[4200,500],d:.13,v:.55,room:.5,pitch:.9+Math.random()*.2}),this.tone({f:[170,60],d:.09,v:.4})):t==="smg"?(this.hiss({f:[6500,1100],d:.09,v:.42,room:.4}),this.tone({f:[520,160],d:.07,v:.16,type:"square"})):(this.hiss({f:[900,3200],type:"bandpass",q:1.4,d:.45,v:.4,a:.06}),this.tone({f:[320,130],d:.4,v:.12,type:"sawtooth"}))}boom(){this.hiss({f:[2600,60],d:1.3,v:1,room:1}),this.tone({f:[110,24],d:.8,v:.9})}thump(){this.tone({f:[120,26],d:.7,v:1}),this.hiss({f:[1600,70],d:.7,v:.7,room:.9})}zap(){this.hiss({f:[7e3,2600],type:"bandpass",q:1.2,d:.25,v:.5}),this.tone({f:[1400,90],d:.22,v:.16,type:"sawtooth"})}shield(){this.tone({f:[180,520],d:.5,v:.2,type:"triangle"}),this.tone({f:[270,780],d:.6,v:.12,type:"triangle",at:.06})}whoosh(){this.hiss({f:[400,3600],type:"bandpass",q:.9,d:.5,v:.4,a:.12})}leap(){this.hiss({f:[300,2400],type:"bandpass",q:1,d:.35,v:.4,a:.05}),this.tone({f:[110,320],d:.22,v:.25,type:"triangle"})}land(){this.tone({f:[130,42],d:.2,v:.55}),this.hiss({f:[900,200],d:.16,v:.3})}throw(){this.hiss({f:[700,1600],type:"bandpass",q:1.5,d:.2,v:.2,a:.04})}step(t){if(t==="atlas"){this.tone({f:[80,34],d:.16,v:.4});return}this.hiss({f:[t==="grub"?2600:900,300],d:.06,v:t==="grub"?.05:.09,room:.15})}crash(){this.hiss({f:[3200,240],d:.4,v:.5}),this.tone({f:[140,50],d:.18,v:.35})}hurt(){this.hiss({f:[1200,200],d:.14,v:.5}),this.tone({f:[190,80],d:.16,v:.35})}squelch(){this.hiss({f:[700,160],q:5,d:.16,v:.55}),this.hiss({f:[1800,500],q:3,type:"bandpass",d:.09,v:.25,at:.04})}bite(){this.hiss({f:[2600,300],d:.11,v:.6}),this.tone({f:[130,50],d:.14,v:.5})}miss(){this.hiss({f:[3800,1400],type:"bandpass",q:4,d:.26,v:.14})}growl(t){let e=t==="atlas"?48:95;this.tone({f:[e*1.7,e],d:.5,v:.35,a:.08,type:"sawtooth"}),this.hiss({f:[500,220],q:4,type:"bandpass",d:.5,v:.35,a:.08})}death(t){let e=t==="atlas"||t==="clutch"?.55:1.15;this.tone({f:[620*e,90*e],d:.6,v:.17,type:"sawtooth"}),this.hiss({f:[2400,200],d:.6,v:.32,a:.03})}hatch(){this.hiss({f:[300,1500],q:6,d:.5,v:.4,a:.2})}contact(){this.tone({f:[98,92],d:1.5,v:.42,type:"sawtooth"}),this.tone({f:[104,97],d:1.5,v:.32,type:"sawtooth"}),this.hiss({f:[4200,500],d:.9,v:.2,a:.1}),this.tone({f:[1180,1160],d:.9,v:.045})}down(){this.tone({f:[220,70],d:1,v:.35,type:"triangle"}),this.tone({f:[58,40],d:1.1,v:.5})}toll(){for(let[t,e]of[[110,.35],[164,.16],[261,.1],[329,.06]])this.tone({f:[t,t*.995],d:3.2,v:e,type:"triangle",room:1})}heal(){[392,523,659].forEach((t,e)=>this.tone({f:[t,t],d:.5,v:.1,at:e*.07,type:"triangle"}))}saved(){[440,554,659].forEach((t,e)=>this.tone({f:[t,t],d:.4,v:.09,at:e*.09,type:"triangle"}))}reload(){this.hiss({f:[2600,1900],type:"bandpass",q:4,d:.05,v:.35,room:.1}),this.hiss({f:[1500,1200],type:"bandpass",q:4,d:.07,v:.4,at:.16,room:.1})}click(){this.tone({f:[820,640],d:.05,v:.1,type:"square",room:0})}tap(){this.tone({f:[420,360],d:.045,v:.1,type:"triangle",room:0})}no(){this.tone({f:[170,130],d:.12,v:.16,type:"square",room:0})}turn(t){t==="moth"?(this.tone({f:[73,69],d:.9,v:.35,type:"sawtooth"}),this.hiss({f:[900,300],d:.7,v:.12,a:.2})):(this.tone({f:[294,294],d:.16,v:.09,type:"triangle"}),this.tone({f:[440,440],d:.3,v:.09,type:"triangle",at:.11}))}siren(){if(!(!this.c||!this.on))for(let t=0;t<3;t++)this.tone({f:[280,560],d:1.5,v:.13,a:.2,type:"sawtooth",at:t*3,room:1}),this.tone({f:[560,280],d:1.7,v:.12,a:.05,type:"sawtooth",at:t*3+1.4,room:1})}win(){[196,247,294,392,494].forEach((t,e)=>this.tone({f:[t,t],d:1.6-e*.1,v:.12,at:e*.13,type:"triangle",room:.8}))}lose(){[220,207,174,147].forEach((t,e)=>this.tone({f:[t,t*.98],d:1.6,v:.16,at:e*.38,type:"triangle",room:1}))}};var Nv=window.BUILD||"dev",xs=s=>document.getElementById(s),Vn=xs("c"),qe=new oc,Ep=new Jl(xs("hud"),qe),bn=new ac(xs("screens"),qe),Qt,Ma,ge=null,ba=!0,Vi=!1,Uv=document.querySelector(".dock"),Fv=document.querySelector(".top"),vd=()=>{Qt.wantLift=ge&&!ba?Math.max(0,(Uv.offsetHeight*(Qt.wide?.8:1)-Fv.offsetHeight)/2):0},gd=()=>{Qt&&(Qt.resize(),vd())};function Sa(){ge?.dispose(),ge=null,ba=!0,Vi=!1,document.body.className="attract",Qt.want.fill(1),qe.mood(0),vd(),Object.assign(Qt.goal,{x:9.5,z:15,dist:innerWidth>innerHeight?34:40,tilt:.62});let s=null;try{s=JSON.parse(localStorage.getItem("safe/fight")),s?.v!==1&&(s=null)}catch{s=null}bn.title(!!s,t=>{t==="resume"?cc(new us(hs,s)):t==="new"?bn.squad(e=>{e==="deploy"?(qe.siren(),cc(us.begin(hs,Tp()))):Sa()},!0):bn.squad(()=>Sa(),!1)},Nv)}var Tp=()=>+new URLSearchParams(location.search).get("seed")||Math.random()*4e9>>>0;function cc(s){ge?.dispose(),bn.close(),ba=!1,Vi=!1,document.body.className="fight",Object.assign(Qt.goal,{tilt:.92,yaw:.42}),ge=new rc({stage:Qt,city:Ma,fight:s,hud:Ep,snd:qe,over:async t=>{t.s.over==="win"?qe.win():qe.lose(),qe.mood(0),document.body.className="done",bn.after(t,e=>e==="again"?(qe.siren(),cc(us.begin(hs,Tp()))):Sa())}}),window.game=ge,window.deploy=t=>cc(us.begin(hs,t)),gd(),ge.start()}var Ri=new Map,sr=0,xd=null,gs=null,Ap=(s,t)=>({x:(s.x+t.x)/2,y:(s.y+t.y)/2,d:Math.hypot(s.x-t.x,s.y-t.y),a:Math.atan2(t.y-s.y,t.x-s.x)});function wp(s,t,e,i){let n=Qt.pick(s,t),r=Qt.pick(e,i);if(!n||!r)return;let a=Qt.goal;Qt.look(a.x+n.x-r.x,a.z+n.z-r.z),Qt.view.x=a.x,Qt.view.z=a.z}Vn.addEventListener("pointerdown",s=>{if(qe.wake(),!ba){try{Vn.setPointerCapture(s.pointerId)}catch{}Ri.set(s.pointerId,{x:s.clientX,y:s.clientY,b:s.button}),Ri.size===1?(sr=0,xd={x:s.clientX,y:s.clientY}):(sr=99,gs=Ap(...Ri.values()))}});Vn.addEventListener("pointermove",s=>{let t=Ri.get(s.pointerId);if(!t)return;let e=t.x,i=t.y;if(t.x=s.clientX,t.y=s.clientY,Ri.size===1){if(sr=Math.max(sr,Math.hypot(t.x-xd.x,t.y-xd.y)),sr<9)return;if(t.b===2){Qt.goal.yaw=Qt.view.yaw-=(t.x-e)*.008;return}wp(e,i,t.x,t.y)}else if(Ri.size===2){let n=Ap(...Ri.values()),r=Qt.goal;r.dist=Qt.view.dist=Math.max(9,Math.min(38,r.dist*gs.d/Math.max(20,n.d)));let a=n.a-gs.a;a>Math.PI&&(a-=Math.PI*2),a<-Math.PI&&(a+=Math.PI*2),r.yaw=Qt.view.yaw+=a,wp(gs.x,gs.y,n.x,n.y),gs=n}});var Rp=s=>{Ri.get(s.pointerId)&&(Ri.delete(s.pointerId),Ri.size===1&&(gs=null),s.type==="pointerup"&&Ri.size===0&&sr<9&&ge&&!Vi&&ge.tap(s.clientX,s.clientY))};Vn.addEventListener("pointerup",Rp);Vn.addEventListener("pointercancel",Rp);Vn.addEventListener("wheel",s=>{ge&&(s.preventDefault(),Qt.goal.dist=Math.max(9,Math.min(38,Qt.goal.dist*Math.exp(s.deltaY*.001))))},{passive:!1});for(let s of["gesturestart","gesturechange","contextmenu","dblclick"])document.addEventListener(s,t=>t.preventDefault(),{passive:!1});for(let s of["touchend","pointerup","keydown"])addEventListener(s,()=>qe.wake(),{capture:!0,passive:!0});var Ov={menu:Cp,turnL(){Qt.goal.yaw+=Math.PI/4,qe.tap()},centre(){let s=ge.sel;s&&Qt.look(s.x+.5,s.z+.5,{yaw:.42,dist:Qt.wide?19:22}),qe.tap()},end(){ge.end()},cancel(){ge.cancel()},go(){ge.go()},next(){ge.nextTarget()}};xs("hud").addEventListener("click",s=>{let t=s.target.closest("button");if(!(!t||!ge||Vi)){if(t.dataset.do)return Ov[t.dataset.do]?.();if(!ge.busy){if(t.dataset.act)return ge.setMode(t.dataset.act);if(t.dataset.unit){let e=ge.F.unit(+t.dataset.unit);if(["patch","after"].includes(ge.mode)&&ge.list?.includes(e))return ge.choose(e);qe.tap(),e.state==="ok"?ge.pick(e):Qt.look(e.x+.5,e.z+.5)}}}});function Cp(){Vi||!ge||(Vi=!0,bn.menu(s=>{if(s==="back")bn.close(),Vi=!1;else if(s==="sound")qe.mute(!qe.on);else if(s==="fast"){let t=localStorage.getItem("safe/fast")==="on";localStorage.setItem("safe/fast",t?"off":"on"),ge.play.rate=t?1:1.7}else s==="hints"?(Ep.done.clear(),localStorage.removeItem("safe/hints")):s==="quit"&&(bn.close(),Sa())},qe))}addEventListener("keydown",s=>{if(!ge||Vi){s.key==="Escape"&&Vi&&(bn.close(),Vi=!1);return}let t=s.key;t==="Escape"?ge.mode!=="move"||ge.spot?ge.cancel():Cp():t==="Enter"||t===" "?ge.go():t==="Tab"?(s.preventDefault(),ge.busy||ge.next()):t==="q"||t==="e"?Qt.goal.yaw+=(t==="q"?1:-1)*Math.PI/4:/^[1-7]$/.test(t)&&document.querySelectorAll(".act")[t-1]?.click()});addEventListener("resize",()=>{gd(),setTimeout(gd,250)});document.addEventListener("visibilitychange",()=>{_d=performance.now(),Ri.clear(),document.hidden&&qe.c?.suspend?.()});var _d=performance.now(),lc=0,Ip=!1;function Lp(s){if(requestAnimationFrame(Lp),!Ip)return;let t=(s-_d)/1e3;_d=s;let e=Math.min(.05,t);t<.2&&(lc=lc*.97+t*.03,lc>.036&&Qt.t>6&&(Qt.sharp||2)>1.1&&(Qt.sharp=Math.max(1,(Qt.sharp||Math.min(2,devicePixelRatio))-.35),lc=.02,Qt.resize())),ba&&(Qt.goal.yaw=.42+Math.sin(Qt.t*.09)*.3),Qt.frame%6===0&&vd(),Vi||ge?.tick(e),Qt.tick(e)}async function kv(){let s=xs("note");try{await Promise.all(['700 20px "Barlow Condensed"','600 20px "Barlow Condensed"','500 20px "Barlow Condensed"','20px "Saira Stencil One"'].map(t=>document.fonts.load(t).catch(()=>{}))),s.textContent="Building the street",await new Promise(t=>setTimeout(t,30)),Qt=new Bl(Vn,hs),Ma=op(hs),Qt.scene.add(Ma.group),Qt.houses=Ma.houses,Qt.glows(Ma.glows),Object.assign(Qt.view,{x:9.5,z:15,dist:46,tilt:.55}),Ip=!0,requestAnimationFrame(Lp),Sa(),xs("cover").classList.add("off"),setTimeout(()=>xs("cover").remove(),700),Vn.addEventListener("webglcontextlost",t=>{t.preventDefault(),location.reload()})}catch(t){console.error(t),s.textContent="This phone's browser couldn't start the 3D view. Reload the page to try again. ("+(t.message||t)+")"}}kv();
