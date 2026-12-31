(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var or=1e3,Tc=1001,Ec=1002,ul=1003,i=1004,a=1005,o=1006,s=1007,c=1008,l=1009,u=1010,d=1011,f=1012,p=1013,m=1014,h=1015,g=1016,_=1017,v=1018,y=1020,b=35902,x=35899,S=1021,C=1022,w=1023,T=1026,E=1027,D=1028,O=1029,ee=1030,k=1031,te=1033,ne=33776,A=33777,j=33778,re=33779,ie=35840,ae=35841,M=35842,oe=35843,se=36196,ce=37492,le=37496,ue=37488,de=37489,fe=37490,pe=37491,me=37808,he=37809,ge=37810,_e=37811,ve=37812,ye=37813,be=37814,xe=37815,Se=37816,Ce=37817,we=37818,Te=37819,Ee=37820,et=37821,tt=36492,nt=36494,rt=36495,it=36283,at=36284,ot=36285,st=36286,ct=2300,lt=2301,ut=2302,dt=2303,N=2400,ft=2401,pt=2402,mt=3200,ht=`srgb`,P=`srgb-linear`,gt=`linear`,F=`srgb`,_t=7680,vt=35044,yt=2e3;function bt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var xt={};function St(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Ct(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function I(...e){e=Ct(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function L(...e){e=Ct(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function wt(...e){let t=e.join(` `);t in xt||(xt[t]=!0,I(...e))}var Tt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Et=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},en=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),tn=1234567,nn=Math.PI/180,rn=180/Math.PI;function an(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(en[e&255]+en[e>>8&255]+en[e>>16&255]+en[e>>24&255]+`-`+en[t&255]+en[t>>8&255]+`-`+en[t>>16&15|64]+en[t>>24&255]+`-`+en[n&63|128]+en[n>>8&255]+`-`+en[n>>16&255]+en[n>>24&255]+en[r&255]+en[r>>8&255]+en[r>>16&255]+en[r>>24&255]).toLowerCase()}function R(e,t,n){return Math.max(t,Math.min(n,e))}function on(e,t){return(e%t+t)%t}function sn(e,t,n){return(1-n)*e+n*t}function cn(e){return 2**Math.floor(Math.log2(e))}function ln(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function un(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=ln(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function dn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=ln(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var z={DEG2RAD:nn,RAD2DEG:rn,generateUUID:an,clamp:R,euclideanModulo:on,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:sn,damp:function(e,t,n,r){return sn(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(on(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(tn=e);let t=tn+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*nn},radToDeg:function(e){return e*rn},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:cn,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:I(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:dn,denormalize:un},B=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(R(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:I(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(R(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(mn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(mn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this.z=R(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this.z=R(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return pn.copy(this).projectOnVector(e),this.sub(pn)}reflect(e){return this.sub(pn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(R(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},pn=new V,mn=new fn,H=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return wt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(hn.makeScale(e,t)),this}rotate(e){return wt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(hn.makeRotation(-e)),this}translate(e,t){return wt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(hn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},hn=new H,gn=new H().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_n=new H().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),vn=function(){let e={enabled:!0,workingColorSpace:P,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=yn(e.r),e.g=yn(e.g),e.b=yn(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=bn(e.r),e.g=bn(e.g),e.b=bn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?gt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[P]:{primaries:t,whitePoint:r,transfer:gt,toXYZ:gn,fromXYZ:_n,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ht},outputColorSpaceConfig:{drawingBufferColorSpace:ht}},[ht]:{primaries:t,whitePoint:r,transfer:F,toXYZ:gn,fromXYZ:_n,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ht}}}),e}();function yn(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function bn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var xn,Sn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{xn===void 0&&(xn=bt(`canvas`)),xn.width=e.width,xn.height=e.height;let t=xn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=xn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=bt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=yn(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(yn(t[e]/255)*255):t[e]=yn(t[e]);return{data:t,width:e.width,height:e.height}}return I(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Cn=0,wn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Cn++}),this.uuid=an(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Tn(r[t].image)):e.push(Tn(r[t]))}else e=Tn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Tn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Sn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(I(`Texture: Unable to serialize Texture.`),{})}var En=0,er=new V,tr=class e extends Et{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Tc,i=Tc,a=o,s=c,u=w,d=l,f=e.DEFAULT_ANISOTROPY,p=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:En++}),this.uuid=an(),this.name=``,this.source=new wn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=s,this.anisotropy=f,this.format=u,this.internalFormat=null,this.type=d,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new H,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=p,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(er).x}get height(){return this.source.getSize(er).y}get depth(){return this.source.getSize(er).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){I(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?I(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case or:e.x-=Math.floor(e.x);break;case Tc:e.x=e.x<0?0:1;break;case Ec:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case or:e.y-=Math.floor(e.y);break;case Tc:e.y=e.y<0?0:1;break;case Ec:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};tr.DEFAULT_IMAGE=null,tr.DEFAULT_MAPPING=300,tr.DEFAULT_ANISOTROPY=1;var nr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=R(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this.z=R(this.z,e.z,t.z),this.w=R(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this.z=R(this.z,e,t),this.w=R(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},rr=class extends Et{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:o,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new nr(0,0,e,t),this.scissorTest=!1,this.viewport=new nr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new tr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:o,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new wn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ir=class extends rr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ar=class extends tr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ul,this.minFilter=ul,this.wrapR=Tc,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},e=class extends tr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ul,this.minFilter=ul,this.wrapR=Tc,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},sr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/cr.setFromMatrixColumn(e,0).length(),i=1/cr.setFromMatrixColumn(e,1).length(),a=1/cr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ur,e,dr)}lookAt(e,t,n){let r=this.elements;return mr.subVectors(e,t),mr.lengthSq()===0&&(mr.z=1),mr.normalize(),fr.crossVectors(n,mr),fr.lengthSq()===0&&(Math.abs(n.z)===1?mr.x+=1e-4:mr.z+=1e-4,mr.normalize(),fr.crossVectors(n,mr)),fr.normalize(),pr.crossVectors(mr,fr),r[0]=fr.x,r[4]=pr.x,r[8]=mr.x,r[1]=fr.y,r[5]=pr.y,r[9]=mr.y,r[2]=fr.z,r[6]=pr.z,r[10]=mr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],ee=r[2],k=r[6],te=r[10],ne=r[14],A=r[3],j=r[7],re=r[11],ie=r[15];return i[0]=a*x+o*T+s*ee+c*A,i[4]=a*S+o*E+s*k+c*j,i[8]=a*C+o*D+s*te+c*re,i[12]=a*w+o*O+s*ne+c*ie,i[1]=l*x+u*T+d*ee+f*A,i[5]=l*S+u*E+d*k+f*j,i[9]=l*C+u*D+d*te+f*re,i[13]=l*w+u*O+d*ne+f*ie,i[2]=p*x+m*T+h*ee+g*A,i[6]=p*S+m*E+h*k+g*j,i[10]=p*C+m*D+h*te+g*re,i[14]=p*w+m*O+h*ne+g*ie,i[3]=_*x+v*T+y*ee+b*A,i[7]=_*S+v*E+y*k+b*j,i[11]=_*C+v*D+y*te+b*re,i[15]=_*w+v*O+y*ne+b*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,ee=_*O-v*D+y*E+b*T-x*w+S*C;if(ee===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/ee;return e[0]=(o*O-s*D+c*E)*k,e[1]=(r*D-n*O-i*E)*k,e[2]=(m*S-h*x+g*b)*k,e[3]=(d*x-u*S-f*b)*k,e[4]=(s*T-a*O-c*w)*k,e[5]=(t*O-r*T+i*w)*k,e[6]=(h*y-p*S-g*v)*k,e[7]=(l*S-d*y+f*v)*k,e[8]=(a*D-o*T+c*C)*k,e[9]=(n*T-t*D-i*C)*k,e[10]=(p*x-m*y+g*_)*k,e[11]=(u*y-l*x-f*_)*k,e[12]=(o*w-a*E-s*C)*k,e[13]=(t*E-n*w+r*C)*k,e[14]=(m*v-p*b-h*_)*k,e[15]=(l*b-u*v+d*_)*k,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=cr.set(r[0],r[1],r[2]).length(),o=cr.set(r[4],r[5],r[6]).length(),s=cr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),lr.copy(this);let c=1/a,l=1/o,u=1/s;return lr.elements[0]*=c,lr.elements[1]*=c,lr.elements[2]*=c,lr.elements[4]*=l,lr.elements[5]*=l,lr.elements[6]*=l,lr.elements[8]*=u,lr.elements[9]*=u,lr.elements[10]*=u,t.setFromRotationMatrix(lr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=yt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=yt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},cr=new V,lr=new sr,ur=new V(0,0,0),dr=new V(1,1,1),fr=new V,pr=new V,mr=new V,hr=new sr,gr=new fn,_r=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(R(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-R(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(R(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-R(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(R(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-R(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:I(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return hr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(hr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return gr.setFromEuler(this),this.setFromQuaternion(gr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};_r.DEFAULT_ORDER=`XYZ`;var vr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},yr=0,br=new V,xr=new fn,Sr=new sr,Cr=new V,wr=new V,Tr=new V,Er=new fn,ei=new V(1,0,0),ti=new V(0,1,0),ni=new V(0,0,1),ri={type:`added`},ii={type:`removed`},ai={type:`childadded`,child:null},oi={type:`childremoved`,child:null},si=!0,ci=!0,li=class e extends Et{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:yr++}),this.uuid=an(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new _r,r=new fn,i=new V(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new sr},normalMatrix:{value:new H}}),this.matrix=new sr,this.matrixWorld=new sr,this.matrixAutoUpdate=si,this.matrixWorldAutoUpdate=ci,this.matrixWorldNeedsUpdate=!1,this.layers=new vr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return xr.setFromAxisAngle(e,t),this.quaternion.multiply(xr),this}rotateOnWorldAxis(e,t){return xr.setFromAxisAngle(e,t),this.quaternion.premultiply(xr),this}rotateX(e){return this.rotateOnAxis(ei,e)}rotateY(e){return this.rotateOnAxis(ti,e)}rotateZ(e){return this.rotateOnAxis(ni,e)}translateOnAxis(e,t){return br.copy(e).applyQuaternion(this.quaternion),this.position.add(br.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ei,e)}translateY(e){return this.translateOnAxis(ti,e)}translateZ(e){return this.translateOnAxis(ni,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Sr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Cr.copy(e):Cr.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),wr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Sr.lookAt(wr,Cr,this.up):Sr.lookAt(Cr,wr,this.up),this.quaternion.setFromRotationMatrix(Sr),r&&(Sr.extractRotation(r.matrixWorld),xr.setFromRotationMatrix(Sr),this.quaternion.premultiply(xr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?L(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ri),ai.child=e,this.dispatchEvent(ai),ai.child=null):L(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ii),oi.child=e,this.dispatchEvent(oi),oi.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Sr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Sr.multiply(e.parent.matrixWorld)),e.applyMatrix4(Sr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ri),ai.child=e,this.dispatchEvent(ai),ai.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,e,Tr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,Er,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return wt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),si}static set DEFAULT_MATRIX_AUTO_UPDATE(e){wt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),si=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return wt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ci}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){wt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ci=e}};li.DEFAULT_UP=new V(0,1,0);var ui=class extends li{constructor(){super(),this.isGroup=!0,this.type=`Group`}},di={type:`move`},fi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ui,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ui,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ui,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(di)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ui;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},pi={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},mi={h:0,s:0,l:0},hi={h:0,s:0,l:0};function gi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ht){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,vn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=vn.workingColorSpace){return this.r=e,this.g=t,this.b=n,vn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=vn.workingColorSpace){if(e=on(e,1),t=R(t,0,1),n=R(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=gi(i,r,e+1/3),this.g=gi(i,r,e),this.b=gi(i,r,e-1/3)}return vn.colorSpaceToWorking(this,r),this}setStyle(e,t=ht){function n(t){t!==void 0&&parseFloat(t)<1&&I(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:I(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);I(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ht){let n=pi[e.toLowerCase()];return n===void 0?I(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=yn(e.r),this.g=yn(e.g),this.b=yn(e.b),this}copyLinearToSRGB(e){return this.r=bn(e.r),this.g=bn(e.g),this.b=bn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ht){return vn.workingToColorSpace(_i.copy(this),e),Math.round(R(_i.r*255,0,255))*65536+Math.round(R(_i.g*255,0,255))*256+Math.round(R(_i.b*255,0,255))}getHexString(e=ht){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=vn.workingColorSpace){vn.workingToColorSpace(_i.copy(this),t);let n=_i.r,r=_i.g,i=_i.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=vn.workingColorSpace){return vn.workingToColorSpace(_i.copy(this),t),e.r=_i.r,e.g=_i.g,e.b=_i.b,e}getStyle(e=ht){vn.workingToColorSpace(_i.copy(this),e);let t=_i.r,n=_i.g,r=_i.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(mi),this.setHSL(mi.h+e,mi.s+t,mi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(mi),e.getHSL(hi),mi.s===0&&(mi.h=hi.h),hi.s===0&&(hi.h=mi.h);let n=sn(mi.h,hi.h,t),r=sn(mi.s,hi.s,t),i=sn(mi.l,hi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},_i=new U;U.NAMES=pi;var vi=class extends li{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _r,this.environmentIntensity=1,this.environmentRotation=new _r,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},yi=new V,bi=new V,xi=new V,Si=new V,Ci=new V,wi=new V,Ti=new V,Ei=new V,ea=new V,ta=new V,na=new nr,ra=new nr,ia=new nr,aa=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),yi.subVectors(e,t),r.cross(yi);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){yi.subVectors(r,t),bi.subVectors(n,t),xi.subVectors(e,t);let a=yi.dot(yi),o=yi.dot(bi),s=yi.dot(xi),c=bi.dot(bi),l=bi.dot(xi),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Si)!==null&&Si.x>=0&&Si.y>=0&&Si.x+Si.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Si)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Si.x),s.addScaledVector(a,Si.y),s.addScaledVector(o,Si.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return na.setScalar(0),ra.setScalar(0),ia.setScalar(0),na.fromBufferAttribute(e,t),ra.fromBufferAttribute(e,n),ia.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(na,i.x),a.addScaledVector(ra,i.y),a.addScaledVector(ia,i.z),a}static isFrontFacing(e,t,n,r){return yi.subVectors(n,t),bi.subVectors(e,t),yi.cross(bi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return yi.subVectors(this.c,this.b),bi.subVectors(this.a,this.b),yi.cross(bi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Ci.subVectors(r,n),wi.subVectors(i,n),Ei.subVectors(e,n);let s=Ci.dot(Ei),c=wi.dot(Ei);if(s<=0&&c<=0)return t.copy(n);ea.subVectors(e,r);let l=Ci.dot(ea),u=wi.dot(ea);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Ci,a);ta.subVectors(e,i);let f=Ci.dot(ta),p=wi.dot(ta);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(wi,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ti.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ti,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Ci,a).addScaledVector(wi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},oa=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ca.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ca.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ca.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,ca):ca.fromBufferAttribute(r,t),ca.applyMatrix4(e.matrixWorld),this.expandByPoint(ca);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),la.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),la.copy(e.boundingBox)),la.applyMatrix4(e.matrixWorld),this.union(la)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,ca),ca.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ga),_a.subVectors(this.max,ga),ua.subVectors(e.a,ga),da.subVectors(e.b,ga),fa.subVectors(e.c,ga),!xa(ba,ua,da,fa,_a)))return!1;pa.subVectors(da,ua),ma.subVectors(fa,da),ha.subVectors(ua,fa);let t=[0,-pa.z,pa.y,0,-ma.z,ma.y,0,-ha.z,ha.y,pa.z,0,-pa.x,ma.z,0,-ma.x,ha.z,0,-ha.x,-pa.y,pa.x,0,-ma.y,ma.x,0,-ha.y,ha.x,0];return xa(t,ua,da,fa,_a)?(va.crossVectors(pa,ma),t=[va.x,va.y,va.z],xa(t,ua,da,fa,_a)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ca).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ca).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(sa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),sa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),sa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),sa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),sa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),sa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),sa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),sa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(sa)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},sa=[new V,new V,new V,new V,new V,new V,new V,new V],ca=new V,la=new oa,ua=new V,da=new V,fa=new V,pa=new V,ma=new V,ha=new V,ga=new V,_a=new V,va=new V,ya=new V,ba=[1,0,0,0,1,0,0,0,1];function xa(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ya.fromArray(e,a);let o=i.x*Math.abs(ya.x)+i.y*Math.abs(ya.y)+i.z*Math.abs(ya.z),s=t.dot(ya),c=n.dot(ya),l=r.dot(ya);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Sa=new V,Ca=new B,wa=0,Ta=class extends Et{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:wa++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=vt,this.updateRanges=[],this.gpuType=h,this.version=0,this._normalizationScale=e===void 0?void 0:ln(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ca.fromBufferAttribute(this,t),Ca.applyMatrix3(e),this.setXY(t,Ca.x,Ca.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Sa.fromBufferAttribute(this,t),Sa.applyMatrix3(e),this.setXYZ(t,Sa.x,Sa.y,Sa.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Sa.fromBufferAttribute(this,t),Sa.applyMatrix4(e),this.setXYZ(t,Sa.x,Sa.y,Sa.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Sa.fromBufferAttribute(this,t),Sa.applyNormalMatrix(e),this.setXYZ(t,Sa.x,Sa.y,Sa.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Sa.fromBufferAttribute(this,t),Sa.transformDirection(e),this.setXYZ(t,Sa.x,Sa.y,Sa.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?un(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?dn(e,this.array):Math.round(e*t)}},Ea=class extends Ta{constructor(e,t,n){super(new Uint16Array(e),t,n)}},eo=class extends Ta{constructor(e,t,n){super(new Uint32Array(e),t,n)}},to=class extends Ta{constructor(e,t,n){super(new Float32Array(e),t,n)}},no=new oa,ro=new V,io=new V,ao=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?no.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ro.subVectors(e,this.center);let t=ro.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ro,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(io.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ro.copy(e.center).add(io)),this.expandByPoint(ro.copy(e.center).sub(io)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},oo=0,so=new sr,co=new li,lo=new V,uo=new oa,fo=new oa,po=new V,mo=new V,ho=new V,go=class e extends Et{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:oo++}),this.uuid=an(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?eo:Ea)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new H().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return so.makeRotationFromQuaternion(e),this.applyMatrix4(so),this}rotateX(e){return so.makeRotationX(e),this.applyMatrix4(so),this}rotateY(e){return so.makeRotationY(e),this.applyMatrix4(so),this}rotateZ(e){return so.makeRotationZ(e),this.applyMatrix4(so),this}translate(e,t,n){return so.makeTranslation(e,t,n),this.applyMatrix4(so),this}scale(e,t,n){return so.makeScale(e,t,n),this.applyMatrix4(so),this}lookAt(e){return co.lookAt(e),co.updateMatrix(),this.applyMatrix4(co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(lo).negate(),this.translate(lo.x,lo.y,lo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new to(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&I(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new oa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)L(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];uo.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(this.boundingBox.min,uo.min),ho.addVectors(this.boundingBox.max,uo.max),this.boundingBox.expandByPoint(mo),this.boundingBox.expandByPoint(ho)):(this.boundingBox.expandByPoint(uo.min),this.boundingBox.expandByPoint(uo.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&L(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ao);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)L(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(uo.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];fo.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(uo.min,fo.min),ho.addVectors(uo.max,fo.max),uo.expandByPoint(mo),uo.expandByPoint(ho)):(uo.expandByPoint(fo.min),uo.expandByPoint(fo.max))}uo.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)po.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(po));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)po.fromBufferAttribute(a,t),o&&(lo.fromBufferAttribute(e,t),po.add(lo)),r=Math.max(r,n.distanceToSquared(po))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&L(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){L(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Ta(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new V,s[e]=new V;let l=new V,u=new V,d=new V,f=new B,p=new B,m=new B,h=new V,g=new V;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new V,b=new V,x=new V,S=new V;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Ta(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)po.fromBufferAttribute(e,t),po.normalize(),e.setXYZ(t,po.x,po.y,po.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Ta(a,r,i)}if(this.index===null)return I(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},_o=new V,vo=new V,yo=new H,bo=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=_o.subVectors(n,t).cross(vo.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(_o),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||yo.getNormalMatrix(e),r=this.coplanarPoint(_o).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},xo=0,So=class extends Et{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xo++}),this.uuid=an(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_t,this.stencilZFail=_t,this.stencilZPass=_t,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){I(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?I(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new U().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new bo().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new B().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Co=new V,wo=new V,To=new V,Eo=new V,es=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Co)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Co.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Co.copy(this.origin).addScaledVector(this.direction,t),Co.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){wo.copy(e).add(t).multiplyScalar(.5),To.copy(t).sub(e).normalize(),Eo.copy(this.origin).sub(wo);let i=e.distanceTo(t)*.5,a=-this.direction.dot(To),o=Eo.dot(this.direction),s=-Eo.dot(To),c=Eo.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(wo).addScaledVector(To,d),f}intersectSphere(e,t){if(e.radius<0)return null;Co.subVectors(e.center,this.origin);let n=Co.dot(this.direction),r=Co.dot(Co)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Co)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,ee,k,te,ne,A;if(y>=b&&y>=x?(w=s,D=u,k=p,A=g,s>=0?(S=c,C=l,T=d,E=f,O=m,ee=h,te=_,ne=v):(S=l,C=c,T=f,E=d,O=h,ee=m,te=v,ne=_)):b>=x?(w=c,D=d,k=m,A=_,c>=0?(S=l,C=s,T=f,E=u,O=h,ee=p,te=v,ne=g):(S=s,C=l,T=u,E=f,O=p,ee=h,te=g,ne=v)):(w=l,D=f,k=h,A=v,l>=0?(S=s,C=c,T=u,E=d,O=p,ee=m,te=g,ne=_):(S=c,C=s,T=d,E=u,O=m,ee=p,te=_,ne=g)),w===0)return null;let j=S/w,re=C/w,ie=1/w,ae=T-j*D,M=E-re*D,oe=O-j*k,se=ee-re*k,ce=te-j*A,le=ne-re*A,ue=ce*se-le*oe,de=ae*le-M*ce,fe=oe*M-se*ae;if(r){if(ue<0||de<0||fe<0)return null}else if((ue<0||de<0||fe<0)&&(ue>0||de>0||fe>0))return null;let pe=ue+de+fe;if(pe===0)return null;let me=ie*(ue*D+de*k+fe*A);return(pe>0?me<0:me>0)?null:this.at(me/pe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ts=class extends So{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _r,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ns=new sr,rs=new es,is=new ao,as=new V,os=new V,ss=new V,cs=new V,ls=new V,us=new V,ds=new V,fs=new B,ps=new B,ms=new B,hs=new nr,gs=new nr,_s=new V,vs=new V,W=class extends li{constructor(e=new go,t=new ts){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){gs.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(hs.fromBufferAttribute(a[e],t),o?gs.addScaledVector(hs,r):gs.addScaledVector(hs.sub(n),r))}n.add(gs)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),is.copy(n.boundingSphere),is.applyMatrix4(i),rs.copy(e.ray).recast(e.near),is.containsPoint(rs.origin)===!1&&(rs.intersectSphere(is,as)===null||rs.origin.distanceToSquared(as)>(e.far-e.near)**2)||(ns.copy(i).invert(),rs.copy(e.ray).applyMatrix4(ns),(n.boundingBox===null||rs.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,rs)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=ys(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=ys(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=ys(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=ys(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ys(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,os),e.getVertexAttribute(`position`,c,ss),e.getVertexAttribute(`position`,l,cs);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;vs.copy(s),vs.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(vs);return c<n.near||c>n.far?null:{distance:c,point:vs.clone(),object:e}}(e,t,n,r,os,ss,cs,_s);if(u){let t=new V;aa.getBarycoord(_s,os,ss,cs,t),i&&(e.getVertexAttribute(`uv`,s,fs),e.getVertexAttribute(`uv`,c,ps),e.getVertexAttribute(`uv`,l,ms),u.uv=new B().addScaledVector(fs,t.x).addScaledVector(ps,t.y).addScaledVector(ms,t.z)),a&&(e.getVertexAttribute(`uv1`,s,fs),e.getVertexAttribute(`uv1`,c,ps),e.getVertexAttribute(`uv1`,l,ms),u.uv1=new B().addScaledVector(fs,t.x).addScaledVector(ps,t.y).addScaledVector(ms,t.z)),o&&(e.getVertexAttribute(`normal`,s,ls),e.getVertexAttribute(`normal`,c,us),e.getVertexAttribute(`normal`,l,ds),u.normal=new V().addScaledVector(ls,t.x).addScaledVector(us,t.y).addScaledVector(ds,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new V,materialIndex:0};aa.getNormal(os,ss,cs,n.normal),u.face=n,u.barycoord=t}return u}var bs=class extends tr{constructor(e=null,t=1,n=1,r,i,a,o,s,c=ul,l=ul,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xs=class extends Ta{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ss=new sr,Cs=new sr,ws=[],Ts=new oa,Es=new sr,ec=new W,tc=new ao,nc=class extends W{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Es)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new oa),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ss),Ts.copy(e.boundingBox).applyMatrix4(Ss),this.boundingBox.union(Ts)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ao),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ss),tc.copy(e.boundingSphere).applyMatrix4(Ss),this.boundingSphere.union(tc)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ec.geometry=this.geometry,ec.material=this.material,ec.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),tc.copy(this.boundingSphere),tc.applyMatrix4(n),e.ray.intersectsSphere(tc)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Ss),Cs.multiplyMatrices(n,Ss),ec.matrixWorld=Cs,ec.raycast(e,ws);for(let e=0,n=ws.length;e<n;e++){let n=ws[e];n.instanceId=i,n.object=this,t.push(n)}ws.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new xs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new bs(new Float32Array(r*this.count),r,this.count,D,h));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},rc=new ao,ic=new B(.5,.5),ac=new V,oc=class{constructor(e=new bo,t=new bo,n=new bo,r=new bo,i=new bo,a=new bo){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),rc.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),rc.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(rc)}intersectsSprite(e){return rc.center.set(0,0,0),rc.radius=.7071067811865476+ic.distanceTo(e.center),rc.applyMatrix4(e.matrixWorld),this.intersectsSphere(rc)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(ac.x=r.normal.x>0?e.max.x:e.min.x,ac.y=r.normal.y>0?e.max.y:e.min.y,ac.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ac)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},sc=new sr,cc=class e{constructor(){this.coordinateSystem=yt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];sc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new oc),n[e].setFromProjectionMatrix(sc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new oc),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},lc=class extends So{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},uc=new sr,dc=new es,fc=new ao,pc=new V,mc=class extends li{constructor(e=new go,t=new lc){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),fc.copy(n.boundingSphere),fc.applyMatrix4(r),fc.radius+=i,e.ray.intersectsSphere(fc)===!1)return;uc.copy(r).invert(),dc.copy(e.ray).applyMatrix4(uc);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);pc.fromBufferAttribute(l,n),hc(pc,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)pc.fromBufferAttribute(l,a),hc(pc,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function hc(e,t,n,r,i,a,o){let s=dc.distanceSqToPoint(e);if(s<n){let n=new V;dc.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var gc=class extends tr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},_c=class extends tr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},vc=class extends tr{constructor(e,t,n=m,r,i,a,o=ul,s=ul,c,l=T,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new wn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},yc=class extends vc{constructor(e,t=m,n=301,r,i,a=ul,o=ul,s,c=T){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},bc=class extends tr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},xc=class e extends go{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new to(c,3)),this.setAttribute(`normal`,new to(l,3)),this.setAttribute(`uv`,new to(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Sc=class e extends go{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new to(u,3)),this.setAttribute(`normal`,new to(d,3)),this.setAttribute(`uv`,new to(f,2));function _(n){let i=p,a=new B,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Cc=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){I(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new B:new V);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new V,r=[],i=[],a=[],o=new V,s=new sr;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new V)}i[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(R(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(R(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},wc=class extends Cc{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new B){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},t=class extends wc{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function n(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var el=new V,tl=new V,nl=new n,rl=new n,il=new n,al=class extends Cc{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new V){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(tl.subVectors(n[0],n[1]).add(n[0]),s=tl);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(el.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=el),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),nl.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),rl.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),il.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(nl.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),rl.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),il.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(nl.calc(o),rl.calc(o),il.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ol(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function sl(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function cl(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var ll=class extends Cc{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(cl(e,n.x,r.x,i.x,a.x),cl(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},r=class extends Cc{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(cl(e,n.x,r.x,i.x,a.x),cl(e,n.y,r.y,i.y,a.y),cl(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},dl=class extends Cc{constructor(e=new B,t=new B){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new B){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},fl=class extends Cc{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new V){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},pl=class extends Cc{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=this.v0,r=this.v1,i=this.v2;return t.set(sl(e,n.x,r.x,i.x),sl(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ml=class extends Cc{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2;return t.set(sl(e,n.x,r.x,i.x),sl(e,n.y,r.y,i.y),sl(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hl=class extends Cc{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new B){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(ol(a,o.x,s.x,c.x,l.x),ol(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this}},gl=Object.freeze({__proto__:null,ArcCurve:t,CatmullRomCurve3:al,CubicBezierCurve:ll,CubicBezierCurve3:r,EllipseCurve:wc,LineCurve:dl,LineCurve3:fl,QuadraticBezierCurve:pl,QuadraticBezierCurve3:ml,SplineCurve:hl}),_l=class extends Cc{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new gl[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new gl[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},vl=class extends _l{constructor(e){super(),this.type=`Path`,this.currentPoint=new B,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new dl(this.currentPoint.clone(),new B(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new pl(this.currentPoint.clone(),new B(e,t),new B(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new ll(this.currentPoint.clone(),new B(e,t),new B(n,r),new B(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new hl([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new wc(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},yl=class extends vl{constructor(e){super(e),this.uuid=an(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new vl().fromJSON(n))}return this}};function bl(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=xl(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=xl(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(au(o))}i.sort(tu);for(let e=0;e<i.length;e++)n=nu(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return Cl(a,o,n,s,c,l,0),o}function xl(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=gu(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=gu(i/r|0,e[i],e[i+1],a);return a&&uu(a,a.next)&&(_u(a),a=a.next),a}function Sl(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(uu(n,n.next)||lu(n.prev,n,n.next)===0)){if(_u(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Cl(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=iu(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?Tl(e,r,i,a):wl(e))t.push(c.i,e.i,l.i),_u(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=El(Sl(e),t),Cl(e,t,n,r,i,a,2)):o===2&&eu(e,t,n,r,i,a):Cl(Sl(e),t,n,r,i,a,1);break}}}function wl(e){let t=e.prev,n=e.next;if(lu(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&su(r,o,i,s,a,c,p.x,p.y)&&lu(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Tl(e,t,n,r){let i=e.prev,a=e.next;if(lu(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=iu(f,p,t,n,r),_=iu(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&su(o,l,s,u,c,d,v.x,v.y)&&lu(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&su(o,l,s,u,c,d,y.x,y.y)&&lu(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&su(o,l,s,u,c,d,v.x,v.y)&&lu(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&su(o,l,s,u,c,d,y.x,y.y)&&lu(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function El(e,t){let n=e;do{let r=n.prev,i=n.next.next;!uu(r,i)&&du(r,n,n.next,i)&&mu(r,i)&&mu(i,r)&&(t.push(r.i,n.i,i.i),_u(n),_u(n.next),n=e=i),n=n.next}while(n!==e);return Sl(n)}function eu(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&cu(o,e)){let s=hu(o,e);o=Sl(o,o.next),s=Sl(s,s.next),Cl(o,t,n,r,i,a,0),Cl(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function tu(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function nu(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(uu(e,n))return n;do{if(uu(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&ou(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);mu(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&ru(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=hu(n,e);return Sl(r,r.next),Sl(n,n.next)}function ru(e,t){return lu(e.prev,e,t.prev)<0&&lu(t.next,e,e.next)<0}function iu(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function au(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function ou(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function su(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&ou(e,t,n,r,i,a,o,s)}function cu(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&du(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(mu(e,t)&&mu(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(lu(e.prev,e,t.prev)||lu(e,t.prev,t))||uu(e,t)&&lu(e.prev,e,e.next)>0&&lu(t.prev,t,t.next)>0)}function lu(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function uu(e,t){return e.x===t.x&&e.y===t.y}function du(e,t,n,r){let i=pu(lu(e,t,n)),a=pu(lu(e,t,r)),o=pu(lu(n,r,e)),s=pu(lu(n,r,t));return!!(i!==a&&o!==s||i===0&&fu(e,n,t)||a===0&&fu(e,r,t)||o===0&&fu(n,e,r)||s===0&&fu(n,t,r))}function fu(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function pu(e){return e>0?1:e<0?-1:0}function mu(e,t){return lu(e.prev,e,e.next)<0?lu(e,t,e.next)>=0&&lu(e,e.prev,t)>=0:lu(e,t,e.prev)<0||lu(e,e.next,t)<0}function hu(e,t){let n=vu(e.i,e.x,e.y),r=vu(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function gu(e,t,n,r){let i=vu(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function _u(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function vu(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var yu=class{static triangulate(e,t,n=2){return bl(e,t,n)}},bu=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];xu(e),Su(n,e);let a=e.length;t.forEach(xu);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Su(n,t[e]);let o=yu.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function xu(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Su(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Cu=class e extends go{constructor(e=new yl([new B(.5,.5),new B(-.5,.5),new B(-.5,-.5),new B(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new to(r,3)),this.setAttribute(`uv`,new to(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?wu:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new V,b=new V,x=new V}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;bu.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];bu.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||L(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let ee=C.length;function k(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new B(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new B(r/a,i/a)}let te=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),te[e]=k(D[e],D[n],D[r]);let ne=[],A,j=te.concat();for(let e=0,t=E;e<t;e++){let t=w[e];A=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),A[e]=k(t[e],t[r],t[i]);ne.push(A),j=j.concat(A)}let re;if(p===0)re=bu.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],te[t],a);oe(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];A=ne[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],A[e],a);oe(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}re=bu.triangulateShape(e,t)}let ie=re.length,ae=d+f;for(let e=0;e<ee;e++){let t=l?O(C[e],j[e],ae):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),oe(x.x,x.y,x.z)):oe(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<ee;t++){let n=l?O(C[t],j[t],ae):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),oe(x.x,x.y,x.z)):oe(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],te[e],r);oe(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];A=ne[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],A[e],r);_?oe(i.x,i.y+g[s-1].y,g[s-1].x+n):oe(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=ee*e;for(let e=0;e<ie;e++){let n=re[e];se(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=ee*e;for(let e=0;e<ie;e++){let n=re[e];se(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<ie;e++){let t=re[e];se(t[2],t[1],t[0])}for(let e=0;e<ie;e++){let t=re[e];se(t[0]+ee*s,t[1]+ee*s,t[2]+ee*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;M(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];M(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function M(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=ee*e,a=ee*(e+1);ce(t+r+n,t+i+n,t+i+a,t+r+a)}}}function oe(e,t,n){a.push(e),a.push(t),a.push(n)}function se(e,t,i){le(e),le(t),le(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ue(o[0]),ue(o[1]),ue(o[2])}function ce(e,t,i,a){le(e),le(t),le(a),le(t),le(i),le(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ue(s[0]),ue(s[1]),ue(s[3]),ue(s[1]),ue(s[2]),ue(s[3])}function le(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ue(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new gl[i.type]().fromJSON(i)),new e(r,t.options)}},wu={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new B(a,o),new B(s,c),new B(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new B(o,1-c),new B(l,1-d),new B(f,1-m),new B(h,1-_)]:[new B(s,1-c),new B(u,1-d),new B(p,1-m),new B(g,1-_)]}},Tu=class e extends go{constructor(e=[new B(0,-.5),new B(.5,0),new B(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=R(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new V,d=new B,f=new V,p=new V,m=new V,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new to(a,3)),this.setAttribute(`uv`,new to(o,2)),this.setAttribute(`normal`,new to(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},Eu=class e extends go{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new to(p,3)),this.setAttribute(`normal`,new to(m,3)),this.setAttribute(`uv`,new to(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ed=class e extends go{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new V,p=new B;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r+n+1,a=r+n+2,s=r+1;o.push(r,i,s),o.push(i,a,s)}}this.setIndex(o),this.setAttribute(`position`,new to(s,3)),this.setAttribute(`normal`,new to(c,3)),this.setAttribute(`uv`,new to(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},td=class e extends go{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new to(p,3)),this.setAttribute(`normal`,new to(m,3)),this.setAttribute(`uv`,new to(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},nd=class e extends go{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new V,f=new V,p=new V;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new to(c,3)),this.setAttribute(`normal`,new to(l,3)),this.setAttribute(`uv`,new to(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},rd=class e extends go{constructor(e=new ml(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new V,s=new V,c=new B,l=new V,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new to(u,3)),this.setAttribute(`normal`,new to(d,3)),this.setAttribute(`uv`,new to(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new gl[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function id(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(od(i))i.isRenderTargetTexture?(I(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(od(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ad(e){let t={};for(let n=0;n<e.length;n++){let r=id(e[n]);for(let e in r)t[e]=r[e]}return t}function od(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function sd(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:vn.workingColorSpace}var cd={clone:id,merge:ad},ld=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ud=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,dd=class extends So{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ld,this.fragmentShader=ud,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=id(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new U().setHex(r.value);break;case`v2`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new nr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new sr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},fd=class extends dd{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},pd=class extends So{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new U(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _r,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},md=class extends So{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _r,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},hd=class extends So{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=mt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},gd=class extends So{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function _d(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function vd(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var yd=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},bd=class extends yd{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:N,endingEnd:N}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ft:i=e,o=2*t-n;break;case pt:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ft:a=e,s=2*n-t;break;case pt:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},xd=class extends yd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Sd=class extends yd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Cd=class extends yd{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Ed(n,t,g,y,r);i[p]=wd(x,o,_,b,m)}return i}};function wd(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Td(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Ed(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=wd(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Td(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var ef=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=_d(t,this.TimeBufferType),this.values=_d(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:_d(e.times,Array),values:_d(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),vd(e.settings)&&(n.settings={inTangents:_d(e.settings.inTangents,Array),outTangents:_d(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Sd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new xd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new bd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Cd(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ct:t=this.InterpolantFactoryMethodDiscrete;break;case lt:t=this.InterpolantFactoryMethodLinear;break;case ut:t=this.InterpolantFactoryMethodSmooth;break;case dt:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return I(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ct;case this.InterpolantFactoryMethodLinear:return lt;case this.InterpolantFactoryMethodSmooth:return ut;case this.InterpolantFactoryMethodBezier:return dt}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;vd(this.settings)&&(tf(this.settings.inTangents,e),tf(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;vd(this.settings)&&(nf(this.settings.inTangents,e),nf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(L(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(L(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){L(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){L(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){L(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ut,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,vd(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function tf(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function nf(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}ef.prototype.ValueTypeName=``,ef.prototype.TimeBufferType=Float32Array,ef.prototype.ValueBufferType=Float32Array,ef.prototype.DefaultInterpolation=lt;var rf=class extends ef{constructor(e,t,n){super(e,t,n)}};rf.prototype.ValueTypeName=`bool`,rf.prototype.ValueBufferType=Array,rf.prototype.DefaultInterpolation=ct,rf.prototype.InterpolantFactoryMethodLinear=void 0,rf.prototype.InterpolantFactoryMethodSmooth=void 0;var af=class extends ef{constructor(e,t,n,r){super(e,t,n,r)}};af.prototype.ValueTypeName=`color`;var of=class extends ef{constructor(e,t,n,r){super(e,t,n,r)}};of.prototype.ValueTypeName=`number`;var sf=class extends yd{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)fn.slerpFlat(i,0,a,c-o,a,c,s);return i}},cf=class extends ef{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new sf(this.times,this.values,this.getValueSize(),e)}};cf.prototype.ValueTypeName=`quaternion`,cf.prototype.InterpolantFactoryMethodSmooth=void 0;var lf=class extends ef{constructor(e,t,n){super(e,t,n)}};lf.prototype.ValueTypeName=`string`,lf.prototype.ValueBufferType=Array,lf.prototype.DefaultInterpolation=ct,lf.prototype.InterpolantFactoryMethodLinear=void 0,lf.prototype.InterpolantFactoryMethodSmooth=void 0;var uf=class extends ef{constructor(e,t,n,r){super(e,t,n,r)}};uf.prototype.ValueTypeName=`vector`;var df=class extends li{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ff=class extends df{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(li.DEFAULT_UP),this.updateMatrix(),this.groundColor=new U(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},pf=new sr,mf=new V,hf=new V,gf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new B(512,512),this.mapType=l,this.map=null,this.mapPass=null,this.matrix=new sr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new oc,this._frameExtents=new B(1,1),this._viewportCount=1,this._viewports=[new nr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;mf.setFromMatrixPosition(e.matrixWorld),t.position.copy(mf),hf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(hf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){pf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(pf,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(pf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},_f=new V,vf=new fn,yf=new V,bf=class extends li{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new sr,this.projectionMatrix=new sr,this.projectionMatrixInverse=new sr,this.coordinateSystem=yt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(_f,vf,yf),yf.x===1&&yf.y===1&&yf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_f,vf,yf.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(_f,vf,yf),yf.x===1&&yf.y===1&&yf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_f,vf,yf.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},xf=new V,Sf=new B,Cf=new B,wf=class extends bf{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=rn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return rn*2*Math.atan(Math.tan(nn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){xf.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(xf.x,xf.y).multiplyScalar(-e/xf.z),xf.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(xf.x,xf.y).multiplyScalar(-e/xf.z)}getViewSize(e,t){return this.getViewBounds(e,Sf,Cf),t.subVectors(Cf,Sf)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(nn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Tf=class extends gf{constructor(){super(new wf(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=rn*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Ef=class extends df{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(li.DEFAULT_UP),this.updateMatrix(),this.target=new li,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new Tf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},ep=class extends gf{constructor(){super(new wf(90,1,.5,500)),this.isPointLightShadow=!0}},tp=class extends df{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new ep}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},np=class extends bf{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},rp=class extends gf{constructor(){super(new np(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ip=class extends df{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(li.DEFAULT_UP),this.updateMatrix(),this.target=new li,this.shadow=new rp}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},ap=-90,op=1,sp=class extends li{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new wf(ap,op,e,t);r.layers=this.layers,this.add(r);let i=new wf(ap,op,e,t);i.layers=this.layers,this.add(i);let a=new wf(ap,op,e,t);a.layers=this.layers,this.add(a);let o=new wf(ap,op,e,t);o.layers=this.layers,this.add(o);let s=new wf(ap,op,e,t);s.layers=this.layers,this.add(s);let c=new wf(ap,op,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},cp=class extends wf{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},lp=RegExp(`[\\[\\]\\.:\\/]`,`g`),up=`[^\\[\\]\\.:\\/]`,dp=`((?:WC+[\\/:])*)`.replace(`WC`,up),fp=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,up),pp=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,up),mp=RegExp(`^`+dp+`([^\\[\\]:\\/]+)?`+fp+pp+`$`),hp=[`material`,`materials`,`bones`,`map`],gp=[`__proto__`,`constructor`,`prototype`],_p=class{constructor(e,t,n){let r=n||vp.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},vp=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(lp,``)}static parseTrackName(e){let t=mp.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);hp.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){I(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(gp.includes(r)||gp.includes(n.objectIndex)||gp.includes(i)||gp.includes(a)){L(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){L(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){L(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){L(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){L(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){L(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){L(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){L(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};vp.Composite=_p,vp.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},vp.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},vp.prototype.GetterByBindingType=[vp.prototype._getValue_direct,vp.prototype._getValue_array,vp.prototype._getValue_arrayElement,vp.prototype._getValue_toArray],vp.prototype.SetterByBindingTypeAndVersioning=[[vp.prototype._setValue_direct,vp.prototype._setValue_direct_setNeedsUpdate,vp.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[vp.prototype._setValue_array,vp.prototype._setValue_array_setNeedsUpdate,vp.prototype._setValue_array_setMatrixWorldNeedsUpdate],[vp.prototype._setValue_arrayElement,vp.prototype._setValue_arrayElement_setNeedsUpdate,vp.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[vp.prototype._setValue_fromArray,vp.prototype._setValue_fromArray_setNeedsUpdate,vp.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var yp=new sr,bp=class{constructor(e,t,n=0,r=1/0){this.ray=new es(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new vr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):L(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return yp.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(yp),this}intersectObject(e,t=!0,n=[]){return Sp(e,this,n,t),n.sort(xp),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)Sp(e[r],this,n,t);return n.sort(xp),n}};function xp(e,t){return e.distance-t.distance}function Sp(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)Sp(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var Cp=new V,wp=new V,Tp=new V,Ep=new V,em=new V,tm=new V,nm=new V,rm=class{constructor(e=new V,t=new V){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){Cp.subVectors(e,this.start),wp.subVectors(this.end,this.start);let n=wp.dot(wp);if(n===0)return 0;let r=wp.dot(Cp)/n;return t&&(r=R(r,0,1)),r}closestPointToPoint(e,t,n){let r=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=tm,n=nm){let r=1e-8*1e-8,i,a,o=this.start,s=e.start,c=this.end,l=e.end;Tp.subVectors(c,o),Ep.subVectors(l,s),em.subVectors(o,s);let u=Tp.dot(Tp),d=Ep.dot(Ep),f=Ep.dot(em);if(u<=r&&d<=r)return t.copy(o),n.copy(s),t.distanceToSquared(n);if(u<=r)i=0,a=f/d,a=R(a,0,1);else{let e=Tp.dot(em);if(d<=r)a=0,i=R(-e/u,0,1);else{let t=Tp.dot(Ep),n=u*d-t*t;i=n===0?0:R((t*f-e*d)/n,0,1),(a=(t*i+f)/d)<0?(a=0,i=R(-e/u,0,1)):a>1&&(a=1,i=R((t-e)/u,0,1))}}return t.copy(o).addScaledVector(Tp,i),n.copy(s).addScaledVector(Ep,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function im(e,t,n,r){let i=function(e){switch(e){case l:case u:return{byteLength:1,components:1};case f:case d:case g:return{byteLength:2,components:1};case _:case v:return{byteLength:2,components:4};case m:case p:case h:return{byteLength:4,components:1};case b:case x:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case S:return e*t;case D:case O:return e*t/i.components*i.byteLength;case ee:case k:return e*t*2/i.components*i.byteLength;case C:return e*t*3/i.components*i.byteLength;case w:case te:return e*t*4/i.components*i.byteLength;case ne:case A:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case j:case re:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ae:case oe:return Math.max(e,16)*Math.max(t,8)/4;case ie:case M:return Math.max(e,8)*Math.max(t,8)/2;case se:case ce:case ue:case de:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case le:case fe:case pe:case me:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case he:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ge:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case _e:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case be:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case xe:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case we:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Te:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ee:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case et:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case tt:case nt:case rt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case it:case at:return Math.ceil(e/4)*Math.ceil(t/4)*8;case ot:case st:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?I(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function am(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function om(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var sm={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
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
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,common:`#define PI 3.141592653589793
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
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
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
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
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
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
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
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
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
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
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
}`,lights_fragment_begin:`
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
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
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
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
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
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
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
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
}`,distance_vert:`#define DISTANCE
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
}`,distance_frag:`#define DISTANCE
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
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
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
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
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
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},cm=class extends ir{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new gc(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new xc(5,5,5),i=new dd({name:`CubemapFromEquirect`,uniforms:id(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new W(r,i),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=o),new sp(1,10,this).update(e,a),t.minFilter=s,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},lm=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new sp(1,10,null),this._boxMesh=new W(new xc(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=pm(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=fm(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=fm(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function um(e,t,n){return new cm(e,{minFilter:c,generateMipmaps:t,type:g,colorSpace:P,depthBuffer:n})}function dm(e,t,n){return new dd({name:e,uniforms:t,vertexShader:sm.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function fm(e){return dm(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function pm(e){return dm(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var mm=256,hm=256,gm=512,_m=class{constructor(e){this._cubeMapGenerator=new lm(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(cn(6/i),16),mm),s=Math.min(2*a,hm),c=2/s,l=2/a,u=Math.max(Math.sqrt(Math.max(i*i-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=um(a,!1,!1),n.texture.minFilter=o);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=dm(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`));let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(d.width/s),f.sourceSize.value=s,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(cn(n),hm),gm);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=um(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},G={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new H}},envmap:{envMap:{value:null},envMapRotation:{value:new H},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new H}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new H}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new H},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new H},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new H},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new H}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new H}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new H}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0},uvTransform:{value:new H}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}}},vm={basic:{uniforms:ad([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:sm.meshbasic_vert,fragmentShader:sm.meshbasic_frag},lambert:{uniforms:ad([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new U(0)},envMapIntensity:{value:1}}]),vertexShader:sm.meshlambert_vert,fragmentShader:sm.meshlambert_frag},phong:{uniforms:ad([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:sm.meshphong_vert,fragmentShader:sm.meshphong_frag},standard:{uniforms:ad([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:sm.meshphysical_vert,fragmentShader:sm.meshphysical_frag},toon:{uniforms:ad([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new U(0)}}]),vertexShader:sm.meshtoon_vert,fragmentShader:sm.meshtoon_frag},matcap:{uniforms:ad([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:sm.meshmatcap_vert,fragmentShader:sm.meshmatcap_frag},points:{uniforms:ad([G.points,G.fog]),vertexShader:sm.points_vert,fragmentShader:sm.points_frag},dashed:{uniforms:ad([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:sm.linedashed_vert,fragmentShader:sm.linedashed_frag},depth:{uniforms:ad([G.common,G.displacementmap]),vertexShader:sm.depth_vert,fragmentShader:sm.depth_frag},normal:{uniforms:ad([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:sm.meshnormal_vert,fragmentShader:sm.meshnormal_frag},sprite:{uniforms:ad([G.sprite,G.fog]),vertexShader:sm.sprite_vert,fragmentShader:sm.sprite_frag},background:{uniforms:{uvTransform:{value:new H},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:sm.background_vert,fragmentShader:sm.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new H}},vertexShader:sm.backgroundCube_vert,fragmentShader:sm.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:sm.cube_vert,fragmentShader:sm.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:sm.equirect_vert,fragmentShader:sm.equirect_frag},distance:{uniforms:ad([G.common,G.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:sm.distance_vert,fragmentShader:sm.distance_frag},shadow:{uniforms:ad([G.lights,G.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:sm.shadow_vert,fragmentShader:sm.shadow_frag}};vm.physical={uniforms:ad([vm.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new H},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new H},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new H},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new H},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new H},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new H},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new H},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new H},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new H},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new H},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new H},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new H},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new H}}]),vertexShader:sm.meshphysical_vert,fragmentShader:sm.meshphysical_frag};var ym={r:0,b:0,g:0},bm=new sr,xm=new H;xm.set(-1,0,0,0,1,0,0,0,1);function Sm(e,t,n,r,i,a){let o=new U(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new _m(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(ym,sd(e)),n.buffers.color.setClear(ym.r,ym.g,ym.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new W(new xc(1,1,1),new dd({name:`BackgroundCubeMaterial`,uniforms:id(vm.backgroundCube.uniforms),vertexShader:vm.backgroundCube.vertexShader,fragmentShader:vm.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(bm.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(xm),l.material.toneMapped=vn.getTransfer(i.colorSpace)!==F,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new W(new Eu(2,2),new dd({name:`BackgroundMaterial`,uniforms:id(vm.background.uniforms),vertexShader:vm.background.vertexShader,fragmentShader:vm.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=vn.getTransfer(i.colorSpace)!==F,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function Cm(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function wm(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Tm(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(I(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&I(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&I(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function Em(e){let t=this,n=null,r=0,i=!1,a=!1,o=new bo,s=new H,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var eh=256,th=3,nh=20,rh=256,ih=16,ah=3,oh=new V,sh=new U,ch=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new lm(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=oh}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(sh));let h=new sp(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(eh,cn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?eh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=um(e,!1,!1),n=Math.log2(e)-th;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=um(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=dm(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${rh}u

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
	`),this._integrationMaterial=dm(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ih}},`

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
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/ih);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-ah)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(rh*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=dm(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${nh}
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
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function lh(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new ch(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new ch(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new cm(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function uh(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&wt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function dh(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?eo:Ea)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function fh(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function ph(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:L(`WebGLInfo: Unknown draw mode:`,r)}}}}function mh(e,t,n){let r=new WeakMap,i=new nr;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let g=new Float32Array(p*m*4*u),_=new ar(g,p,m,u);_.type=h,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}d={count:u,texture:_,size:new B(p,m)},r.set(o,d),o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function hh(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var gh={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function _h(e,t,n,r,i,a){let o=new ir(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new go;u.setAttribute(`position`,new to([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new to([0,2,0,0,2,0],2));let d=new fd({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new W(u,d),p=new np(-1,1,1,-1,0,1),m=null,h=null,_=!1,v,b=null,x=[],S=!1,C=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new ir(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}),c=new ir(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new vc(t,n),a===!0&&(l.format=E,l.type=y)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(_||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e){e.toneMapping=v,_=!0;let t=performance.now(),n=(t-C)/1e3;C=t;let r=o,i=s;for(let t=0;t<x.length;t++){let a=x[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},vn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=gh[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(b),e.render(f,p),b=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var vh=new tr,yh=new vc(1,1),bh=new yc(1),xh=new ar,Sh=new e,Ch=new gc,wh=[],Th=[],Eh=new Float32Array(16),eg=new Float32Array(9),tg=new Float32Array(4);function ng(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=wh[i];if(a===void 0&&(a=new Float32Array(i),wh[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function rg(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ig(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ag(e,t){let n=Th[t];n===void 0&&(n=new Int32Array(t),Th[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function og(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function sg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(rg(n,t))return;e.uniform2fv(this.addr,t),ig(n,t)}}function cg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(rg(n,t))return;e.uniform3fv(this.addr,t),ig(n,t)}}function lg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(rg(n,t))return;e.uniform4fv(this.addr,t),ig(n,t)}}function ug(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(rg(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ig(n,t)}else{if(rg(n,r))return;tg.set(r),e.uniformMatrix2fv(this.addr,!1,tg),ig(n,r)}}function dg(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(rg(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ig(n,t)}else{if(rg(n,r))return;eg.set(r),e.uniformMatrix3fv(this.addr,!1,eg),ig(n,r)}}function fg(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(rg(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ig(n,t)}else{if(rg(n,r))return;Eh.set(r),e.uniformMatrix4fv(this.addr,!1,Eh),ig(n,r)}}function pg(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function mg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(rg(n,t))return;e.uniform2iv(this.addr,t),ig(n,t)}}function hg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(rg(n,t))return;e.uniform3iv(this.addr,t),ig(n,t)}}function gg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(rg(n,t))return;e.uniform4iv(this.addr,t),ig(n,t)}}function _g(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function vg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(rg(n,t))return;e.uniform2uiv(this.addr,t),ig(n,t)}}function yg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(rg(n,t))return;e.uniform3uiv(this.addr,t),ig(n,t)}}function bg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(rg(n,t))return;e.uniform4uiv(this.addr,t),ig(n,t)}}function xg(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Sg(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?xg(yh):vh,n.setTexture2D(t||a,i)}function Cg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Sh,i)}function wg(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?xg(bh):Ch,n.setTextureCube(t||a,i)}function Tg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||xh,i)}function Eg(e,t){e.uniform1fv(this.addr,t)}function e_(e,t){let n=ng(t,this.size,2);e.uniform2fv(this.addr,n)}function t_(e,t){let n=ng(t,this.size,3);e.uniform3fv(this.addr,n)}function n_(e,t){let n=ng(t,this.size,4);e.uniform4fv(this.addr,n)}function r_(e,t){let n=ng(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function i_(e,t){let n=ng(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function a_(e,t){let n=ng(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function o_(e,t){e.uniform1iv(this.addr,t)}function s_(e,t){e.uniform2iv(this.addr,t)}function c_(e,t){e.uniform3iv(this.addr,t)}function l_(e,t){e.uniform4iv(this.addr,t)}function u_(e,t){e.uniform1uiv(this.addr,t)}function d_(e,t){e.uniform2uiv(this.addr,t)}function f_(e,t){e.uniform3uiv(this.addr,t)}function p_(e,t){e.uniform4uiv(this.addr,t)}function m_(e,t,n){let r=this.cache,i=t.length,a=ag(n,i),o;rg(r,a)||(e.uniform1iv(this.addr,a),ig(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?xg(yh):vh;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function h_(e,t,n){let r=this.cache,i=t.length,a=ag(n,i);rg(r,a)||(e.uniform1iv(this.addr,a),ig(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Sh,a[e])}function g_(e,t,n){let r=this.cache,i=t.length,a=ag(n,i),o;rg(r,a)||(e.uniform1iv(this.addr,a),ig(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?xg(bh):Ch;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function __(e,t,n){let r=this.cache,i=t.length,a=ag(n,i);rg(r,a)||(e.uniform1iv(this.addr,a),ig(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||xh,a[e])}var v_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return og;case 35664:return sg;case 35665:return cg;case 35666:return lg;case 35674:return ug;case 35675:return dg;case 35676:return fg;case 5124:case 35670:return pg;case 35667:case 35671:return mg;case 35668:case 35672:return hg;case 35669:case 35673:return gg;case 5125:return _g;case 36294:return vg;case 36295:return yg;case 36296:return bg;case 35678:case 36198:case 36298:case 36306:case 35682:return Sg;case 35679:case 36299:case 36307:return Cg;case 35680:case 36300:case 36308:case 36293:return wg;case 36289:case 36303:case 36311:case 36292:return Tg}}(t.type)}},y_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return Eg;case 35664:return e_;case 35665:return t_;case 35666:return n_;case 35674:return r_;case 35675:return i_;case 35676:return a_;case 5124:case 35670:return o_;case 35667:case 35671:return s_;case 35668:case 35672:return c_;case 35669:case 35673:return l_;case 5125:return u_;case 36294:return d_;case 36295:return f_;case 36296:return p_;case 35678:case 36198:case 36298:case 36306:case 35682:return m_;case 35679:case 36299:case 36307:return h_;case 35680:case 36300:case 36308:case 36293:return g_;case 36289:case 36303:case 36311:case 36292:return __}}(t.type)}},b_=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},x_=/(\w+)(\])?(\[|\.)?/g;function S_(e,t){e.seq.push(t),e.map[t.id]=t}function C_(e,t,n){let r=e.name,i=r.length;for(x_.lastIndex=0;;){let a=x_.exec(r),o=x_.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){S_(n,l===void 0?new v_(s,e,t):new y_(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new b_(s),S_(n,e)),n=e}}}var w_=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);C_(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function T_(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var E_=37297,e1=0,t1=new H;function n1(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var r1={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},i1=new V;function a1(e){return e!==``}function o1(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function s1(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var c1=/^[ \t]*#include +<([\w\d./]+)>/gm;function l1(e){return e.replace(c1,u1)}function u1(e,t){let n=sm[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return l1(n)}var d1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function f1(e){return e.replace(d1,p1)}function p1(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function m1(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var h1={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},g1={302:`ENVMAP_MODE_REFRACTION`},_1={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function v1(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return h1[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:g1[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:_1[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(a1).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(a1).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(a1).join(`
`)).length>0&&(g+=`
`)):(h=[m1(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(a1).join(`
`),g=[m1(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:sm.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=r1[t];return n===void 0?(I(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,sm.colorspace_pars_fragment,function(e,t){let n=function(e){vn._getMatrix(t1,vn.workingColorSpace,e);let t=`mat3( ${t1.elements.map(e=>e.toFixed(4))} )`;switch(vn.getTransfer(e)){case gt:return[t,`LinearTransferOETF`];case F:return[t,`sRGBTransferOETF`];default:return I(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(vn.getLuminanceCoefficients(i1),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${i1.x.toFixed(4)}, ${i1.y.toFixed(4)}, ${i1.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(a1).join(`
`)),o=l1(o),o=o1(o,n),o=s1(o,n),s=l1(s),s=o1(s,n),s=s1(s,n),o=f1(o),s=f1(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=T_(i,i.VERTEX_SHADER,v),x=T_(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=n1(i,b,`vertex`),n=n1(i,x,`fragment`);L(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):I(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new w_(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,E_)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=e1++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var y1=0,b1=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new x1(e),t.set(e,n)),n}},x1=class{constructor(e){this.id=y1++,this.code=e,this.usedTimes=0}};function S1(e,t,n,r,i,a){let o=new vr,s=new b1,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&I(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,ee,k;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=vm[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),ee=e.id,k=t.id}let te=e.getRenderTarget(),ne=e.state.buffers.depth.getReversed(),A=m.isInstancedMesh===!0,j=m.isBatchedMesh===!0,re=!!i.map,ie=!!i.matcap,ae=!!x,M=ae&&x.isPMREMTexture===!0,oe=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,le=!!i.normalMap,ue=!!i.displacementMap,de=!!i.emissiveMap,fe=!!i.metalnessMap,pe=!!i.roughnessMap,me=i.anisotropy>0,he=i.clearcoat>0,ge=i.diffuseRoughness>0,_e=i.dispersion>0,ve=i.retroreflectivity>0,ye=i.iridescence>0,be=i.sheen>0,xe=i.transmission>0,Se=me&&!!i.anisotropyMap,Ce=he&&!!i.clearcoatMap,we=he&&!!i.clearcoatNormalMap,Te=he&&!!i.clearcoatRoughnessMap,Ee=ge&&!!i.diffuseRoughnessMap,et=ye&&!!i.iridescenceMap,tt=ye&&!!i.iridescenceThicknessMap,nt=be&&!!i.sheenColorMap,rt=be&&!!i.sheenRoughnessMap,it=!!i.specularMap,at=!!i.specularColorMap,ot=!!i.specularIntensityMap,st=xe&&!!i.transmissionMap,ct=xe&&!!i.thicknessMap,lt=!!i.gradientMap,ut=!!i.alphaMap,dt=i.alphaTest>0,N=!!i.alphaHash,ft=!!i.extensions,pt=0;i.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(pt=e.toneMapping);let mt=M?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ht={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:ee,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:j,batchingColor:j&&m._colorsTexture!==null,instancing:A,instancingColor:A&&m.instanceColor!==null,instancingMorph:A&&m.morphTexture!==null,outputColorSpace:te===null?e.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:vn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:re,matcap:ie,envMap:ae,envMapMode:ae&&x.mapping,envMapPMREM:M,envMapMaxLod:M?mt.length-1:null,envMapSize:M?mt[0].width:null,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:le,displacementMap:ue,emissiveMap:de,normalMapObjectSpace:le&&i.normalMapType===1,normalMapTangentSpace:le&&i.normalMapType===0,packedNormalMap:le&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:fe,roughnessMap:pe,anisotropy:me,anisotropyMap:Se,clearcoat:he,clearcoatMap:Ce,clearcoatNormalMap:we,clearcoatRoughnessMap:Te,diffuseRoughness:ge,diffuseRoughnessMap:Ee,dispersion:_e,retroreflection:ve,iridescence:ye,iridescenceMap:et,iridescenceThicknessMap:tt,sheen:be,sheenColorMap:nt,sheenRoughnessMap:rt,specularMap:it,specularColorMap:at,specularIntensityMap:ot,transmission:xe,transmissionMap:st,thicknessMap:ct,gradientMap:lt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ut,alphaTest:dt,alphaHash:N,combine:i.combine,mapUv:re&&p(i.map.channel),aoMapUv:oe&&p(i.aoMap.channel),lightMapUv:se&&p(i.lightMap.channel),bumpMapUv:ce&&p(i.bumpMap.channel),normalMapUv:le&&p(i.normalMap.channel),displacementMapUv:ue&&p(i.displacementMap.channel),emissiveMapUv:de&&p(i.emissiveMap.channel),metalnessMapUv:fe&&p(i.metalnessMap.channel),roughnessMapUv:pe&&p(i.roughnessMap.channel),anisotropyMapUv:Se&&p(i.anisotropyMap.channel),clearcoatMapUv:Ce&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:we&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Te&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Ee&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:et&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:tt&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:nt&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:rt&&p(i.sheenRoughnessMap.channel),specularMapUv:it&&p(i.specularMap.channel),specularColorMapUv:at&&p(i.specularColorMap.channel),specularIntensityMapUv:ot&&p(i.specularIntensityMap.channel),transmissionMapUv:st&&p(i.transmissionMap.channel),thicknessMapUv:ct&&p(i.thicknessMap.channel),alphaMapUv:ut&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(le||me),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(re||ut),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&le===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ne,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:pt,decodeVideoTexture:re&&i.map.isVideoTexture===!0&&vn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:de&&i.emissiveMap.isVideoTexture===!0&&vn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ft&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ft&&i.extensions.multiDraw===!0||j)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ht.vertexUv1s=c.has(1),ht.vertexUv2s=c.has(2),ht.vertexUv3s=c.has(3),c.clear(),ht},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=vm[t];n=cd.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new v1(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function C1(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function w1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function T1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function E1(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||w1),r.length>1&&r.sort(t||T1),i.length>1&&i.sort(t||T1)}}}function e0(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new E1,e.set(t,[i])):n>=r.length?(i=new E1,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function t0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new V,color:new U};break;case`SpotLight`:n={position:new V,direction:new V,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}var n0=0;function r0(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function i0(e){let t=new t0,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new V,a=new sr,o=new sr;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(r0);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=G.LTC_FLOAT_1,r.rectAreaLTC2=G.LTC_FLOAT_2):(r.rectAreaLTC1=G.LTC_HALF_1,r.rectAreaLTC2=G.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=n0++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function a0(e){let t=new i0(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function o0(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new a0(e),t.set(n,[a])):r>=i.length?(a=new a0(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var s0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,c0=`uniform sampler2D shadow_pass;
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
}`,l0=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],u0=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],d0=new sr,f0=new V,p0=new V;function m0(e,t,n){let r=new oc,i=new B,a=new B,s=new nr,c=new hd,l=new gd,u={},d=n.maxTextureSize,f={0:1,1:0,2:2},p=new dd({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:s0,fragmentShader:c0}),_=p.clone();_.defines.HORIZONTAL_PASS=1;let v=new go;v.setAttribute(`position`,new Ta(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new W(v,p),b=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let x=this.type;this.render=function(t,n,c){if(b.enabled===!1||b.autoUpdate===!1&&b.needsUpdate===!1||t.length===0)return;this.type===2&&(I(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let l=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.depth.getReversed()===!0?p.buffers.color.setClear(0,0,0,0):p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let _=x!==this.type;_&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let l=0,u=t.length;l<u;l++){let u=t[l],f=u.shadow;if(f===void 0){I(`WebGLShadowMap:`,u,`has no shadow.`);continue}if(f.autoUpdate===!1&&f.needsUpdate===!1)continue;i.copy(f.mapSize);let v=f.getFrameExtents();i.multiply(v),a.copy(f.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(a.x=Math.floor(d/v.x),i.x=a.x*v.x,f.mapSize.x=a.x),i.y>d&&(a.y=Math.floor(d/v.y),i.y=a.y*v.y,f.mapSize.y=a.y));let y=e.state.buffers.depth.getReversed();if(f.camera._reversedDepth=y,f.map===null||_===!0){if(f.map!==null&&(f.map.depthTexture!==null&&(f.map.depthTexture.dispose(),f.map.depthTexture=null),f.map.dispose()),this.type===3){if(u.isPointLight){I(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}f.map=new ir(i.x,i.y,{format:ee,type:g,minFilter:o,magFilter:o,generateMipmaps:!1}),f.map.texture.name=u.name+`.shadowMap`,f.map.depthTexture=new vc(i.x,i.y,h),f.map.depthTexture.name=u.name+`.shadowMapDepth`,f.map.depthTexture.format=T,f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=ul,f.map.depthTexture.magFilter=ul}else u.isPointLight?(f.map=new cm(i.x),f.map.depthTexture=new yc(i.x,m)):(f.map=new ir(i.x,i.y),f.map.depthTexture=new vc(i.x,i.y,m)),f.map.depthTexture.name=u.name+`.shadowMap`,f.map.depthTexture.format=T,this.type===1?(f.map.depthTexture.compareFunction=y?518:515,f.map.depthTexture.minFilter=o,f.map.depthTexture.magFilter=o):(f.map.depthTexture.compareFunction=null,f.map.depthTexture.minFilter=ul,f.map.depthTexture.magFilter=ul);f.camera.updateProjectionMatrix()}f.map.isWebGLCubeRenderTarget!==!0&&(f.map.width!==i.x||f.map.height!==i.y)&&f.map.setSize(i.x,i.y);let b=f.map.isWebGLCubeRenderTarget?6:f.getViewportCount();u.isPointLight!==!0&&f.updateMatrices(u,c);let x=f.camera.layers.mask&0xfffffffe?f.camera.layers:c.layers;for(let t=0;t<b;t++){let i=f.getCamera(t);if(u.isPointLight){let e=f.camera,n=f.matrix,r=u.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),f0.setFromMatrixPosition(u.matrixWorld),e.position.copy(f0),p0.copy(e.position),p0.add(l0[t]),e.up.copy(u0[t]),e.lookAt(p0),e.updateMatrixWorld(),n.makeTranslation(-f0.x,-f0.y,-f0.z),d0.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),f._frustum.setFromProjectionMatrix(d0,e.coordinateSystem,e.reversedDepth)}if(f.map.isWebGLCubeRenderTarget)e.setRenderTarget(f.map,t),e.clear();else{t===0&&(e.setRenderTarget(f.map),e.clear());let n=f.getViewport(t);s.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),p.viewport(s)}r=f.getFrustum(t),w(n,c,i,u,x,this.type)}f.isPointLightShadow!==!0&&this.type===3&&S(f,c),f.needsUpdate=!1}x=this.type,b.needsUpdate=!1,e.setRenderTarget(l,u,f)};function S(n,r){let a=t.update(y);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,_.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,_.needsUpdate=!0),n.mapPass===null?n.mapPass=new ir(i.x,i.y,{format:ee,type:g}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,y,null),_.uniforms.shadow_pass.value=n.mapPass.texture,_.uniforms.resolution.value.set(n.map.width,n.map.height),_.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,_,y,null)}function C(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?l:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=u[e];r===void 0&&(r={},u[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function w(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=C(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=C(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)w(l[e],i,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in u){let n=u[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function h0(e,t){let n=new function(){let t=!1,n=new nr,r=null,i=new nr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Tt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,te=0,ne=e.getParameter(e.VERSION);ne.indexOf(`WebGL`)===-1?ne.indexOf(`OpenGL ES`)!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),k=te>=2):(te=parseFloat(/^WebGL (\d)/.exec(ne)[1]),k=te>=1);let A=null,j={},re=e.getParameter(e.SCISSOR_BOX),ie=e.getParameter(e.VIEWPORT),ae=new nr().fromArray(re),M=new nr().fromArray(ie);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ce(e.DEPTH_TEST),r.setFunc(3),pe(!1),me(1),ce(e.CULL_FACE),fe(0);function ce(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function le(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ue={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ue[103]=e.MIN,ue[104]=e.MAX;let de={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function fe(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(le(e.BLEND),p=!1);else if(p===!1&&(ce(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:L(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:L(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:L(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:L(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ue[n],ue[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(de[r],de[i],de[o],de[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function pe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function me(t){t===0?le(e.CULL_FACE):(ce(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function he(t,n,i){t?(ce(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):le(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ce,disable:le,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:fe,setMaterial:function(t,a){t.side===2?le(e.CULL_FACE):ce(e.CULL_FACE);let o=t.side===1;a&&(o=!o),pe(o),t.blending===1&&t.transparent===!1?fe(0):fe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),he(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:pe,setCullFace:me,setLineWidth:function(t){t!==E&&(k&&e.lineWidth(t),E=t)},setPolygonOffset:he,setScissorTest:function(t){t?ce(e.SCISSOR_TEST):le(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+ee-1),A!==t&&(e.activeTexture(t),A=t)},bindTexture:function(t,n,r){r===void 0&&(r=A===null?e.TEXTURE0+ee-1:A);let i=j[r];i===void 0&&(i={type:void 0,texture:void 0},j[r]=i),(i.type!==t||i.texture!==n)&&(A!==r&&(e.activeTexture(r),A=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=j[A];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},scissor:function(t){ae.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ae.copy(t))},viewport:function(t){M.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),M.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},A=null,j={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ae.set(0,0,e.canvas.width,e.canvas.height),M.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function g0(e,t,n,r,l,u,d){let f=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,p=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),m=new B,h=new WeakMap,g=new Set,_,v=new WeakMap,y=new Set,b=new FinalizationRegistry(e=>y.delete(e)),x=!1;try{x=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function S(e,t){return x?new OffscreenCanvas(e,t):bt(`canvas`)}function C(e,t,n){let r=1,i=Ce(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);_===void 0&&(_=S(n,a));let o=t?S(n,a):_;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),I(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&I(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function w(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function T(t){e.generateMipmap(t)}function D(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function O(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];I(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||I(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?gt:vn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function ee(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,I(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function k(e,t){return w(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function te(e){let t=new WeakRef(e);r.get(e).__ref=t,y.add(t),b.register(e,t,t)}function ne(e){let t=r.get(e).__ref;t!==void 0&&(y.delete(t),b.unregister(t))}function A(e){re(e.target)}function j(e){ie(e.target)}function re(e){e.removeEventListener(`dispose`,A),ne(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=v.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ae(e),Object.keys(i).length===0&&v.delete(n)}r.remove(e)}(e),e.isVideoTexture&&h.delete(e),e.isHTMLTexture&&g.delete(e)}function ie(t){t.removeEventListener(`dispose`,j),ne(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&re(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),d.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function ae(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=v.get(i);delete a[n.__cacheKey],d.memory.textures--}let M=0;function oe(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=d.render.frame;h.get(e)!==t&&(h.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)I(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)I(`WebGLRenderer: Texture marked for update but image is incomplete`);else{me(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function se(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?function(t,i,a){if(i.image.length!==6)return;let o=fe(t,i),s=i.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+a);let c=r.get(s);if(s.version!==c.__version||o===!0){n.activeTexture(e.TEXTURE0+a);let t=vn.getPrimaries(vn.workingColorSpace),r=i.colorSpace===``?null:vn.getPrimaries(i.colorSpace),d=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=i.isCompressedTexture||i.image[0].isCompressedTexture,p=i.image[0]&&i.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=C(i.image[e],!0,l.maxCubemapSize):m[e]=p?i.image[e].image:i.image[e],m[e]=Se(i,m[e]);let h=m[0],g=u.convert(i.format,i.colorSpace),_=u.convert(i.type),v=O(i.internalFormat,g,_,i.normalized,i.colorSpace),y=i.isVideoTexture!==!0,b=c.__version===void 0||o===!0,x=s.dataReady,S=k(i,h),D;if(de(e.TEXTURE_CUBE_MAP,i),i.isDepthTexture){if(v=ee(i.format===E,i.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){D=m[t].mipmaps;for(let r=0;r<D.length;r++){let a=D[r];i.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,_,a.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,g,_,a.data):g===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,a.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,a.data)}}}else{if(D=i.mipmaps,y&&b){D.length>0&&S++;let t=Ce(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<D.length;r++){let i=D[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<D.length;r++){let i=D[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}w(i)&&i.mipmapsAutoUpdate===!0&&T(e.TEXTURE_CUBE_MAP),c.__version=s.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ce={[or]:e.REPEAT,[Tc]:e.CLAMP_TO_EDGE,[Ec]:e.MIRRORED_REPEAT},le={[ul]:e.NEAREST,[i]:e.NEAREST_MIPMAP_NEAREST,[a]:e.NEAREST_MIPMAP_LINEAR,[o]:e.LINEAR,[s]:e.LINEAR_MIPMAP_NEAREST,[c]:e.LINEAR_MIPMAP_LINEAR},ue={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function de(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&wt(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=ul,s=s!==1003&&s!==1006&&a.mipmaps.length>0?i:ul),e.texParameteri(n,e.TEXTURE_WRAP_S,ce[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ce[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ce[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,le[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,le[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ue[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,l.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function fe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,A),te(n));let i=n.source,a=v.get(i);a===void 0&&(a={},v.set(i,a));let o=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},d.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ae(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function pe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function me(t,i,a){let o=e.TEXTURE_2D;(i.isDataArrayTexture||i.isCompressedArrayTexture)&&(o=e.TEXTURE_2D_ARRAY),i.isData3DTexture&&(o=e.TEXTURE_3D);let s=fe(t,i),c=i.source;n.bindTexture(o,t.__webglTexture,e.TEXTURE0+a);let d=r.get(c);if(c.version!==d.__version||s===!0){if(n.activeTexture(e.TEXTURE0+a),!(typeof ImageBitmap<`u`&&i.image instanceof ImageBitmap)){let t=vn.getPrimaries(vn.workingColorSpace),r=i.colorSpace===``?null:vn.getPrimaries(i.colorSpace),a=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment);let r=C(i.image,!1,l.maxTextureSize);r=Se(i,r);let f=u.convert(i.format,i.colorSpace),p=u.convert(i.type),m=O(i.internalFormat,f,p,i.normalized,i.colorSpace,i.isVideoTexture);de(o,i);let h,_=i.mipmaps,v=i.isVideoTexture!==!0,y=d.__version===void 0||s===!0,b=c.dataReady,x=k(i,r);if(i.isDepthTexture)m=ee(i.format===E,i.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,m,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,null));else if(i.isDataTexture){if(_.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)h=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data);i.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height),b&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=pe(n.start,r.width,4),c=pe(t.start,r.width,4);n.start<=i+1&&a===c&&pe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(i,r,f,p)):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,r.data)}else if(i.isCompressedTexture){if(i.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,_[0].width,_[0].height,r.depth);for(let t=0,a=_.length;t<a;t++)if(h=_[t],i.format!==1023){if(f!==null){if(v){if(b){if(i.layerUpdates.size>0){let r=im(h.width,h.height,i.format,i.type);for(let a of i.layerUpdates){let i=h.data.subarray(a*r/h.data.BYTES_PER_ELEMENT,(a+1)*r/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,a,h.width,h.height,1,f,i)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,h.data,0,0)}else I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,f,p,h.data);i.layerUpdates.size>0&&i.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)h=_[t],i.format===1023?v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data):f===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(i.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,r.width,r.height,r.depth),b){if(i.layerUpdates.size>0){let t=im(r.width,r.height,i.format,i.type);for(let a of i.layerUpdates){let i=r.data.subarray(a*t/r.data.BYTES_PER_ELEMENT,(a+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,r.width,r.height,1,f,p,i)}i.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,r.width,r.height,r.depth,0,f,p,r.data)}else if(i.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,x,m,r.width,r.height,r.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)):n.texImage3D(e.TEXTURE_3D,0,m,r.width,r.height,r.depth,0,f,p,r.data);else if(i.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<x;r++)n.texImage2D(e.TEXTURE_2D,r,m,t,i,0,f,p,null),t>>=1,i>>=1}}}else if(i.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let a=e.canvas,o;if(a.getAttribute(`content`)!==`drawable`&&a.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==a){a.appendChild(r),g.add(i),a.onpaint=e=>{let t=e.changedElements;for(let e of g)t.includes(e.image)&&(e.needsUpdate=!0)},a.requestPaint();return}try{o=a.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;a.requestPaint();return}let s=Math.ceil(o.width),c=Math.ceil(o.height);if(s===0||c===0)return;(y||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(v&&y){let t=Ce(_[0]);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)h=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,f,p,h):n.texImage2D(e.TEXTURE_2D,t,m,f,p,h);i.generateMipmaps=!1}else if(v){if(y){let t=Ce(r);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,f,p,r)}else n.texImage2D(e.TEXTURE_2D,0,m,f,p,r);w(i)&&i.mipmapsAutoUpdate===!0&&T(o),d.__version=c.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function he(t,i,a,o,s,c){let l=u.convert(a.format,a.colorSpace),d=u.convert(a.type),p=O(a.internalFormat,l,d,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>c),r=Math.max(1,i.height>>c);s===e.TEXTURE_3D||s===e.TEXTURE_2D_ARRAY?n.texImage3D(s,c,p,t,r,i.depth,0,l,d,null):n.texImage2D(s,c,p,t,r,0,l,d,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),xe(i)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,o,s,h.__webglTexture,0,be(i)):(s===e.TEXTURE_2D||s>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&s<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,o,s,h.__webglTexture,c),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ge(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=ee(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;xe(n)?f.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,be(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,be(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=u.convert(a.format,a.colorSpace),s=u.convert(a.type),c=O(a.internalFormat,o,s,a.normalized,a.colorSpace);xe(n)?f.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,be(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,be(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function _e(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let c=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&c.width===i.width&&c.height===i.height||(c.width=i.width,c.height=i.height,i.depthTexture.needsUpdate=!0),o?se(i.depthTexture,0):oe(i.depthTexture,0);let l=s.__webglTexture,u=be(i),d=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)xe(i)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,p,d,l,0);else if(i.depthTexture.format===1027)xe(i)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,p,d,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ve(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)_e(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?_e(i.__webglFramebuffer[0],t,0):_e(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ge(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ge(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ye=[];function be(e){return Math.min(l.maxSamples,e.samples)}function xe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Se(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(vn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&I(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):L(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(m.width=e.naturalWidth||e.width,m.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(m.width=e.displayWidth,m.height=e.displayHeight):(m.width=e.width,m.height=e.height),m}this.allocateTextureUnit=function(){let e=M;return e>=l.maxTextures&&I(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+l.maxTextures),M+=1,e},this.resetTextureUnits=function(){M=0},this.getTextureUnits=function(){return M},this.setTextureUnits=function(e){M=e},this.setTexture2D=oe,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?me(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?me(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=se,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&he(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ve(t)},this.setupRenderTarget=function(t){let i=t.texture,a=r.get(t),o=r.get(i);t.addEventListener(`dispose`,j),te(t);let s=t.textures,c=t.isWebGLCubeRenderTarget===!0,l=s.length>1;if(l||(o.__webglTexture===void 0&&(o.__webglTexture=e.createTexture()),o.__version=i.version,d.memory.textures++),c){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(l)for(let t=0,n=s.length;t<n;t++){let n=r.get(s[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),d.memory.textures++)}if(t.samples>0&&xe(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<s.length;n++){let r=s[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=u.convert(r.format,r.colorSpace),o=u.convert(r.type),c=O(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),l=be(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),ge(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(c){n.bindTexture(e.TEXTURE_CUBE_MAP,o.__webglTexture),de(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)he(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else he(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);w(i)?T(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(l){for(let i=0,o=s.length;i<o;i++){let o=s[i],c=r.get(o),l=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(l=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(l,c.__webglTexture),de(l,o),he(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,l,0),w(o)&&T(l)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,o.__webglTexture),de(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)he(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else he(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);w(i)?T(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ve(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(w(a)&&a.mipmapsAutoUpdate===!0){let t=D(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),T(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(xe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),u=i.length>1;if(u)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),u){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),p===!0&&(ye.length=0,ye.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ye.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ye))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),u)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&p){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=he,this.useMultisampledRTT=xe,this.dispose=function(){for(let e of y){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ie(t):re(t))}y.clear(),g.clear()}}function _0(e,t){return{convert:function(n,r=``){let i,a=vn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var v0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,y0=`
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

}`,b0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new bc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new dd({vertexShader:v0,fragmentShader:y0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new W(new Eu(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},x0=class extends Et{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,u=null,d=null,f=null,p=null,h=null,g=typeof XRWebGLBinding<`u`,_=new b0,v={},b=t.getContextAttributes(),x=null,S=null,C=[],D=[],O=new B,ee=null,k=null,te=new wf;te.viewport=new nr;let ne=new wf;ne.viewport=new nr;let A=[te,ne],j=new cp,re=null,ie=null;function ae(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,ae),r.removeEventListener(`selectstart`,ae),r.removeEventListener(`selectend`,ae),r.removeEventListener(`squeeze`,ae),r.removeEventListener(`squeezestart`,ae),r.removeEventListener(`squeezeend`,ae),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,oe);for(let e=0;e<C.length;e++){let t=D[e];t!==null&&(D[e]=null,C[e].disconnect(t))}re=null,ie=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(ee),e.setSize(O.width,O.height,!1),k!==null){let e=k.camera;e.fov=k.fov,e.zoom=k.zoom,e.updateProjectionMatrix(),k=null}n.dispatchEvent({type:`sessionend`})}function oe(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function se(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new fi,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new fi,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new fi,C[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(u){if((r=u)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,ae),r.addEventListener(`selectstart`,ae),r.addEventListener(`selectend`,ae),r.addEventListener(`squeeze`,ae),r.addEventListener(`squeezestart`,ae),r.addEventListener(`squeezeend`,ae),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,oe),b.xrCompatible!==!0&&await t.makeXRCompatible(),ee=e.getPixelRatio(),e.getSize(O),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?E:T,a=b.stencil?y:m);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new ir(f.textureWidth,f.textureHeight,{format:w,type:l,depthTexture:new vc(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new ir(p.framebufferWidth,p.framebufferHeight,{format:w,type:l,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),le.setContext(r),le.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),j.near=ne.near=te.near=t,j.far=ne.far=te.far=n,(re!==j.near||ie!==j.far)&&(r.updateRenderState({depthNear:j.near,depthFar:j.far}),re=j.near,ie=j.far),j.layers.mask=e.layers.mask|6,te.layers.mask=j.layers.mask&-5,ne.layers.mask=j.layers.mask&-3;let i=e.parent,a=j.cameras;se(j,i);for(let e=0;e<a.length;e++)se(a[e],i);j.projectionMatrix.copy(te.projectionMatrix),j.projectionMatrixInverse.copy(te.projectionMatrixInverse),k===null&&e.isPerspectiveCamera&&(k={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=rn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,j,i)},this.getCamera=function(){return j},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(j)},this.getCameraTexture=function(e){return v[e]};let ce=null,le=new am;le.setAnimationLoop(function(t,i){if(u=i.getViewerPose(c||a),h=i,u!==null){let t=u.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==j.cameras.length&&(j.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=A[n];o===void 0&&(o=new wf,o.layers.enable(n),o.viewport=new nr,A[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(j.matrix.copy(o.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale)),i===!0&&j.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new bc,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=D[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ce&&ce(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}),this.setAnimationLoop=function(e){ce=e},this.dispose=function(){}}},S0=new sr,C0=new H;C0.set(-1,0,0,0,1,0,0,0,1);function w0(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(S0.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(C0),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,sd(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function T0(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?I(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):I(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var E0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ev=null,tv=class{constructor(e={}){let{canvas:t=function(){let e=bt(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:s=!1,premultipliedAlpha:u=!0,preserveDrawingBuffer:d=!1,powerPreference:p=`default`,failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:b=!1,outputBufferType:x=l}=e;this.isWebGLRenderer=!0;let S;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=n.getContextAttributes().alpha}else S=a;let C=x,w=new Set([te,k,O]),T=new Set([l,m,f,y,_,v]),E=new Uint32Array(4),D=new Int32Array(4),ne={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,j=null,re=[],ie=[],ae=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,oe=!1,se=null,ce=null,le=null,ue=null;this._outputColorSpace=ht;let de=0,fe=0,pe=null,me=-1,he=null,ge=new nr,_e=new nr,ve=null,ye=new U(0),be=0,xe=t.width,Se=t.height,Ce=1,we=null,Te=null,Ee=new nr(0,0,xe,Se),et=new nr(0,0,xe,Se),tt=!1,nt=new oc,rt=new cc,it=!1,at=!1,ot=new sr,st=new V,ct=new nr,lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ut=!1;function dt(){return pe===null?Ce:1}let N=n;function ft(e,n){return t.getContext(e,n)}let pt,mt,P,gt,F,_t,vt,xt,Ct,wt,Tt,Et,en,tn,nn,rn,an,R,on,sn,cn,ln,un;try{let e={alpha:!0,depth:r,stencil:i,antialias:s,premultipliedAlpha:u,preserveDrawingBuffer:d,powerPreference:p,failIfMajorPerformanceCaveat:h};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,B,!1),t.addEventListener(`webglcontextrestored`,fn,!1),t.addEventListener(`webglcontextcreationerror`,pn,!1),N===null){let t=`webgl2`;if((N=ft(t,e))===null)throw ft(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}dn()}catch(e){throw t.removeEventListener(`webglcontextlost`,B,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),L(`WebGLRenderer: `+e.message),e}function dn(){pt=new uh(N),pt.init(),cn=new _0(N,pt),mt=new Tm(N,pt,e,cn),P=new h0(N,pt),mt.reversedDepthBuffer&&b&&P.buffers.depth.setReversed(!0),ce=N.createFramebuffer(),le=N.createFramebuffer(),ue=N.createFramebuffer(),gt=new ph(N),F=new C1,_t=new g0(N,pt,P,F,mt,cn,gt),vt=new lh(M),xt=new om(N),ln=new Cm(N,xt),Ct=new dh(N,xt,gt,ln),wt=new hh(N,Ct,xt,ln,gt),R=new mh(N,mt,_t),nn=new Em(F),Tt=new S1(M,vt,pt,mt,ln,nn),Et=new w0(M,F),en=new e0,tn=new o0(pt),an=new Sm(M,vt,P,wt,S,u),rn=new m0(M,wt,mt),un=new T0(N,gt,mt,P),on=new wm(N,pt,gt),sn=new fh(N,pt,gt),gt.programs=Tt.programs,M.capabilities=mt,M.extensions=pt,M.properties=F,M.renderLists=en,M.shadowMap=rn,M.state=P,M.info=gt}C!==1009&&(ae=new _h(C,t.width,t.height,s,r,i));let z=new x0(M,N);function B(e){e.preventDefault(),St(`WebGLRenderer: Context Lost.`),oe=!0}function fn(){St(`WebGLRenderer: Context Restored.`),oe=!1;let e=gt.autoReset,t=rn.enabled,n=rn.autoUpdate,r=rn.needsUpdate,i=rn.type;dn(),gt.autoReset=e,rn.enabled=t,rn.autoUpdate=n,rn.needsUpdate=r,rn.type=i}function pn(e){L(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mn(e){let t=e.target;t.removeEventListener(`dispose`,mn),function(e){(function(e){let t=F.get(e).programs;t!==void 0&&(t.forEach(function(e){Tt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&Tt.releaseShaderCache(e)})(e),F.remove(e)}(t)}function H(e,t,n,r){se!==null&&e.isNodeMaterial&&se.setObject(r,e),it===!0&&nn.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,En(e,t,r),e.side=0,e.needsUpdate=!0,En(e,t,r),e.side=2):En(e,t,r)}this.xr=z,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let e=pt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=pt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return Ce},this.setPixelRatio=function(e){e!==void 0&&e!==Ce&&(Ce=e,this.setSize(xe,Se,!1))},this.getSize=function(e){return e.set(xe,Se)},this.setSize=function(e,n,r=!0){z.isPresenting?I(`WebGLRenderer: Can't change size while VR device is presenting.`):(xe=e,Se=n,t.width=Math.floor(e*Ce),t.height=Math.floor(n*Ce),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ae!==null&&ae.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(xe*Ce,Se*Ce).floor()},this.setDrawingBufferSize=function(e,n,r){xe=e,Se=n,Ce=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),ae!==null&&ae.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(C===1009)L(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){I(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ae.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ge)},this.getViewport=function(e){return e.copy(Ee)},this.setViewport=function(e,t,n,r){e.isVector4?Ee.set(e.x,e.y,e.z,e.w):Ee.set(e,t,n,r),P.viewport(ge.copy(Ee).multiplyScalar(dt()).round())},this.getScissor=function(e){return e.copy(et)},this.setScissor=function(e,t,n,r){e.isVector4?et.set(e.x,e.y,e.z,e.w):et.set(e,t,n,r),P.scissor(_e.copy(et).multiplyScalar(dt()).round())},this.getScissorTest=function(){return tt},this.setScissorTest=function(e){P.setScissorTest(tt=e)},this.setOpaqueSort=function(e){we=e},this.setTransparentSort=function(e){Te=e},this.getClearColor=function(e){return e.copy(an.getClearColor())},this.setClearColor=function(){an.setClearColor(...arguments)},this.getClearAlpha=function(){return an.getClearAlpha()},this.setClearAlpha=function(){an.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(pe!==null){let t=pe.texture.format;e=w.has(t)}if(e){let e=pe.texture.type,t=T.has(e),n=an.getClearColor(),r=an.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(E[0]=i,E[1]=a,E[2]=o,E[3]=r,N.clearBufferuiv(N.COLOR,0,E)):(D[0]=i,D[1]=a,D[2]=o,D[3]=r,N.clearBufferiv(N.COLOR,0,D))}else r|=N.COLOR_BUFFER_BIT}t&&(r|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&N.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),se=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,B,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),ae!==null&&ae.dispose(),an.dispose(),en.dispose(),tn.dispose(),_t.dispose(),F.dispose(),vt.dispose(),wt.dispose(),Ct.dispose(),ln.dispose(),un.dispose(),Tt.dispose(),z.dispose(),z.removeEventListener(`sessionstart`,gn),z.removeEventListener(`sessionend`,_n),yn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=lt);let s=i.isMesh&&i.matrixWorld.determinantAffine()<0,c=function(e,t,n,r,i){t.isScene!==!0&&(t=lt),_t.resetTextureUnits();let a=t.fog,s=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,c=pe===null?M.outputColorSpace:pe.isXRRenderTarget===!0?pe.texture.colorSpace:vn.workingColorSpace,l=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,u=vt.get(r.envMap||s,l),d=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,f=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),p=!!n.morphAttributes.position,m=!!n.morphAttributes.normal,h=!!n.morphAttributes.color,_=0;r.toneMapped&&(pe===null||pe.isXRRenderTarget===!0)&&(_=M.toneMapping);let v=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,y=v===void 0?0:v.length,b=F.get(r),x=j.state.lights;if(it===!0&&(at===!0||e!==he)){let t=e===he&&r.id===me;nn.setState(r,e,t)}let S=!1,C=!1;r.version===b.__version?b.needsLights&&b.lightsStateVersion!==x.state.version||i.isBatchedMesh&&b.batching===!1||!i.isBatchedMesh&&b.batching===!0||i.isBatchedMesh&&b.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&b.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&b.instancing===!1||!i.isInstancedMesh&&b.instancing===!0||i.isSkinnedMesh&&b.skinning===!1||!i.isSkinnedMesh&&b.skinning===!0||i.isInstancedMesh&&b.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&b.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&b.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&b.instancingMorph===!1&&i.morphTexture!==null?S=!0:b.envMap===u?r.fog===!0&&b.fog!==a||b.numClippingPlanes!==void 0&&(b.numClippingPlanes!==nn.numPlanes||b.numIntersection!==nn.numIntersection)?S=!0:b.vertexAlphas===d&&b.vertexTangents===f&&b.morphTargets===p&&b.morphNormals===m&&b.morphColors===h&&b.morphTargetsCount===y&&b.numLightProbeGrids===Tn(j.state.lightProbeGridArray)?(b.outputColorSpace!==c||b.toneMapping!==_)&&(C=!0):S=!0:S=!0:(S=!0,b.__version=r.version);let w=b.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=F.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=En(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,c,_):En(r,t,i),se&&r.isNodeMaterial&&se.onUpdateProgram(r,w,b));let T=!1,E=!1,D=!1,O=w.getUniforms(),k=b.uniforms;if(P.useProgram(w.program)&&(D=E=T=!0),r.id!==me&&(me=r.id,E=!0),T||he!==e){P.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),O.setValue(N,`projectionMatrix`,e.projectionMatrix),O.setValue(N,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(N,st.setFromMatrixPosition(e.matrixWorld)),mt.logarithmicDepthBuffer&&O.setValue(N,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(N,`isOrthographic`,e.isOrthographicCamera===!0),he!==e&&(he=e,D=E=!0)}if(b.needsLights&&(x.state.sunShadowMap.length>0&&O.setValue(N,`sunShadowMap`,x.state.sunShadowMap,_t),x.state.directionalShadowMap.length>0&&O.setValue(N,`directionalShadowMap`,x.state.directionalShadowMap,_t),x.state.spotShadowMap.length>0&&O.setValue(N,`spotShadowMap`,x.state.spotShadowMap,_t),x.state.pointShadowMap.length>0&&O.setValue(N,`pointShadowMap`,x.state.pointShadowMap,_t)),i.isSkinnedMesh){O.setOptional(N,i,`bindMatrix`),O.setOptional(N,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(N,`boneTexture`,e.boneTexture,_t))}i.isBatchedMesh&&(O.setOptional(N,i,`batchingTexture`),O.setValue(N,`batchingTexture`,i._matricesTexture,_t),O.setOptional(N,i,`batchingIdTexture`),O.setValue(N,`batchingIdTexture`,i._indirectTexture,_t),O.setOptional(N,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(N,`batchingColorTexture`,i._colorsTexture,_t));let te=n.morphAttributes;if((te.position!==void 0||te.normal!==void 0||te.color!==void 0)&&R.update(i,n,w),(E||b.receiveShadow!==i.receiveShadow)&&(b.receiveShadow=i.receiveShadow,O.setValue(N,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(k.envMapIntensity.value=t.environmentIntensity),k.dfgLUT!==void 0&&(k.dfgLUT.value=(ev===null&&(ev=new bs(E0,16,16,ee,g),ev.name=`DFG_LUT`,ev.minFilter=o,ev.magFilter=o,ev.wrapS=Tc,ev.wrapT=Tc,ev.generateMipmaps=!1,ev.needsUpdate=!0),ev)),E){if(O.setValue(N,`toneMappingExposure`,M.toneMappingExposure),b.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(k,D),a&&r.fog===!0&&Et.refreshFogUniforms(k,a),Et.refreshMaterialUniforms(k,r,Ce,Se,j.state.transmissionRenderTarget[e.id]),b.needsLights&&b.numLightProbeGrids>0){let e=ne,t=0;for(let n of j.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;k.probesSH.value=e.textures,k.probesMin.value=e.min,k.probesMax.value=e.max,k.probesResolution.value=e.resolution,k.probesIntensity.value=e.intensity}w_.upload(N,er(b),k,_t)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(w_.upload(N,er(b),k,_t),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(N,`center`,i.center),O.setValue(N,`modelViewMatrix`,i.modelViewMatrix),O.setValue(N,`normalMatrix`,i.normalMatrix),O.setValue(N,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];un.update(n,w),un.bind(n,w)}}return w}(e,t,n,r,i);P.setMaterial(r,s);let l=n.index,u=1;if(r.wireframe===!0){if((l=Ct.getWireframeAttribute(n))===void 0)return;u=2}let d=n.drawRange,f=n.attributes.position,p=d.start*u,m=(d.start+d.count)*u;a!==null&&(p=Math.max(p,a.start*u),m=Math.min(m,(a.start+a.count)*u)),l===null?f!=null&&(p=Math.max(p,0),m=Math.min(m,f.count)):(p=Math.max(p,0),m=Math.min(m,l.count));let h=m-p;if(h<0||h===1/0)return;ln.setup(i,r,c,n,l);let _,v=on;if(l!==null&&(_=xt.get(l),(v=sn).setIndex(_)),i.isMesh)r.wireframe===!0?(P.setLineWidth(r.wireframeLinewidth*dt()),v.setMode(N.LINES)):v.setMode(N.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),P.setLineWidth(e*dt()),i.isLineSegments?v.setMode(N.LINES):i.isLineLoop?v.setMode(N.LINE_LOOP):v.setMode(N.LINE_STRIP)}else i.isPoints?v.setMode(N.POINTS):i.isSprite&&v.setMode(N.TRIANGLES);if(i.isBatchedMesh){if(pt.get(`WEBGL_multi_draw`))v.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=l?xt.get(l).bytesPerElement:1,o=F.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(N,`_gl_DrawID`,r),v.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)v.renderInstances(p,h,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);v.renderInstances(p,h,t)}else v.render(p,h)},this.compile=function(e,t,n=null){n===null&&(n=e),se!==null&&se.renderStart(e,t,n),j=tn.get(n),j.init(t),ie.push(j),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),j.setupLights(),se!==null&&se.updateLights(j.state.lightsArray),at=this.localClippingEnabled,(it=nn.init(this.clippingPlanes,at))===!0&&nn.setGlobalState(this.clippingPlanes,t),se!==null&&rn.render(j.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];H(o,n,t,e),r.add(o)}else H(i,n,t,e),r.add(i)}}),j=ie.pop(),se!==null&&se.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=F.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}pt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let hn=null;function gn(){yn.stop()}function _n(){yn.start()}let yn=new am;function bn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)j.pushLight(e),e.castShadow&&j.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?rt:nt;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ct.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ot);let i=wt.update(e),a=e.material;a.visible&&A.push(e,i,a,n,ct.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?rt:nt;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=wt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ct.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ct.copy(e.boundingSphere.center)),ct.applyMatrix4(e.matrixWorld).applyMatrix4(ot)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&A.push(e,i,c,n,ct.z,s,t)}}else a.visible&&A.push(e,i,a,n,ct.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)bn(i[e],t,n,r)}function xn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;j.setupLightsView(n),it===!0&&nn.setGlobalState(M.clippingPlanes,n),r&&P.viewport(ge.copy(r)),i.length>0&&Cn(i,t,n),a.length>0&&Cn(a,t,n),o.length>0&&Cn(o,t,n),P.buffers.depth.setTest(!0),P.buffers.depth.setMask(!0),P.buffers.color.setMask(!0),P.setPolygonOffset(!1)}function Sn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(j.state.transmissionRenderTarget[r.id]===void 0){let e=pt.has(`EXT_color_buffer_half_float`)||pt.has(`EXT_color_buffer_float`);j.state.transmissionRenderTarget[r.id]=new ir(1,1,{generateMipmaps:!0,type:e?g:l,minFilter:c,samples:Math.max(4,mt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:vn.workingColorSpace})}let a=j.state.transmissionRenderTarget[r.id],o=r.viewport||ge;a.setSize(o.z*M.transmissionResolutionScale,o.w*M.transmissionResolutionScale);let s=M.getRenderTarget(),u=M.getActiveCubeFace(),d=M.getActiveMipmapLevel();M.setRenderTarget(a),M.getClearColor(ye),(be=M.getClearAlpha())<1&&M.setClearColor(0xffffff,.5),M.clear(),ut&&an.render(n);let f=M.toneMapping;M.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),j.setupLightsView(r),it===!0&&nn.setGlobalState(M.clippingPlanes,r),Cn(e,n,r),_t.updateMultisampleRenderTarget(a),_t.updateRenderTargetMipmap(a),pt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,wn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(_t.updateMultisampleRenderTarget(a),_t.updateRenderTargetMipmap(a))}M.setRenderTarget(s,u,d),M.setClearColor(ye,be),p!==void 0&&(r.viewport=p),M.toneMapping=f}function Cn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&wn(o,t,n,s,l,c)}}function wn(e,t,n,r,i,a){se!==null&&i.isNodeMaterial&&se.setObject(e,i),e.onBeforeRender(M,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(M,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=2):M.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(M,t,n,r,i,a)}function Tn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function En(e,t,n){t.isScene!==!0&&(t=lt);let r=F.get(e),i=j.state.lights,a=j.state.shadowsArray,o=i.state.version,s=Tt.getParameters(e,i.state,a,t,n,j.state.lightProbeGridArray),c=Tt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=vt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return tr(e,s),d}else s.uniforms=Tt.getUniforms(e),se!==null&&e.isNodeMaterial&&se.build(e,n,s),e.onBeforeCompile(s,M),d=Tt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=nn.uniform),tr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Tn(j.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function er(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=w_.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function tr(e,t){let n=F.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function rr(e){let t=F.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=mt.textureFormatReadable(e.format),t.__typeReadable=mt.textureTypeReadable(e.type)),t}yn.setAnimationLoop(function(e){hn&&hn(e)}),typeof self<`u`&&yn.setContext(self),this.setAnimationLoop=function(e){hn=e,z.setAnimationLoop(e),e===null?yn.stop():yn.start()},z.addEventListener(`sessionstart`,gn),z.addEventListener(`sessionend`,_n),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){L(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(oe===!0)return;se!==null&&se.renderStart(e,t);let n=z.enabled===!0&&z.isPresenting===!0,r=ae!==null&&(pe===null||n)&&ae.begin(M,pe);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),z.enabled===!0&&z.isPresenting===!0&&(ae===null||ae.isCompositing()===!1)&&(z.cameraAutoUpdate===!0&&z.updateCamera(t),t=z.getCamera()),e.isScene===!0&&e.onBeforeRender(M,e,t,pe),j=tn.get(e,ie.length),j.init(t),j.state.textureUnits=_t.getTextureUnits(),ie.push(j),ot.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?rt.setFromArrayCamera(t):nt.setFromProjectionMatrix(ot,yt,t.reversedDepth),at=this.localClippingEnabled,it=nn.init(this.clippingPlanes,at),A=en.get(e,re.length),A.init(),re.push(A),this.info.render.frame++,z.enabled===!0&&z.isPresenting===!0){let e=M.xr.getDepthSensingMesh();e!==null&&bn(e,t,-1/0,M.sortObjects)}bn(e,t,0,M.sortObjects),A.finish(),se!==null&&se.updateLights(j.state.lightsArray),M.sortObjects===!0&&A.sort(we,Te),(ut=z.enabled===!1||z.isPresenting===!1||z.hasDepthSensing()===!1)&&an.addToRenderList(A,e),this.info.autoReset===!0&&this.info.reset(),it===!0&&nn.beginShadows();let i=j.state.shadowsArray;if(rn.render(i,e,t),it===!0&&nn.endShadows(),(r&&ae.hasRenderPass())===!1){let n=A.opaque,r=A.transmissive;if(j.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Sn(n,r,e,i[t]);ut&&an.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];xn(A,e,n,n.viewport)}}else r.length>0&&Sn(n,r,e,t),ut&&an.render(e),xn(A,e,t)}pe!==null&&fe===0&&(_t.updateMultisampleRenderTarget(pe),_t.updateRenderTargetMipmap(pe)),r&&ae.end(M),e.isScene===!0&&e.onAfterRender(M,e,t),ln.resetDefaultState(),me=-1,he=null,ie.pop(),ie.length>0?(j=ie[ie.length-1],_t.setTextureUnits(j.state.textureUnits),it===!0&&nn.setGlobalState(M.clippingPlanes,j.state.camera)):j=null,re.pop(),A=re.length>0?re[re.length-1]:null,se!==null&&se.renderEnd()},this.getActiveCubeFace=function(){return de},this.getActiveMipmapLevel=function(){return fe},this.getRenderTarget=function(){return pe},this.setRenderTargetTextures=function(e,t,n){let r=F.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),F.get(e.texture).__webglTexture=t,F.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=F.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){pe=e,de=t,fe=n;let r=null,i=!1,a=!1;if(e){let o=F.get(e);if(o.__useDefaultFramebuffer!==void 0){P.bindFramebuffer(N.FRAMEBUFFER,o.__webglFramebuffer),ge.copy(e.viewport),_e.copy(e.scissor),ve=e.scissorTest,P.viewport(ge),P.scissor(_e),P.setScissorTest(ve),me=-1;return}if(o.__webglFramebuffer===void 0)_t.setupRenderTarget(e);else if(o.__hasExternalTextures)_t.rebindTextures(e,F.get(e.texture).__webglTexture,F.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&F.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);_t.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=F.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&_t.useMultisampledRTT(e)===!1?F.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ge.copy(e.viewport),_e.copy(e.scissor),ve=e.scissorTest}else ge.copy(Ee).multiplyScalar(Ce).round(),_e.copy(et).multiplyScalar(Ce).round(),ve=tt;if(n!==0&&(r=ce),P.bindFramebuffer(N.FRAMEBUFFER,r)&&P.drawBuffers(e,r),P.viewport(ge),P.scissor(_e),P.setScissorTest(ve),i){let r=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=F.get(e.textures[r]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,t.__webglTexture,n)}me=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=P.getBoundFramebuffer(N.READ_FRAMEBUFFER);P.bindFramebuffer(N.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let u=rr(o);if(u.__formatReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&N.readPixels(t,n,r,i,cn.convert(c),cn.convert(l),a)}finally{P.bindFramebuffer(N.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=P.getBoundFramebuffer(N.READ_FRAMEBUFFER);P.bindFramebuffer(N.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let f=rr(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,p),N.bufferData(N.PIXEL_PACK_BUFFER,a.byteLength,N.STREAM_READ),N.readPixels(t,n,r,i,cn.convert(u),cn.convert(d),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),P.bindFramebuffer(N.READ_FRAMEBUFFER,o);let m=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(N,m,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,p),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,a),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(p),N.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;_t.setTexture2D(e,0),P.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,n,0,0,o,s,i,a),P.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=cn.convert(t.format),_=cn.convert(t.type),v;t.isData3DTexture?(_t.setTexture3D(t,0),v=N.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(_t.setTexture2DArray(t,0),v=N.TEXTURE_2D_ARRAY):(_t.setTexture2D(t,0),v=N.TEXTURE_2D),P.activeTexture(N.TEXTURE0),P.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,t.flipY),P.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),P.pixelStorei(N.UNPACK_ALIGNMENT,t.unpackAlignment);let y=P.getParameter(N.UNPACK_ROW_LENGTH),b=P.getParameter(N.UNPACK_IMAGE_HEIGHT),x=P.getParameter(N.UNPACK_SKIP_PIXELS),S=P.getParameter(N.UNPACK_SKIP_ROWS),C=P.getParameter(N.UNPACK_SKIP_IMAGES);P.pixelStorei(N.UNPACK_ROW_LENGTH,h.width),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,h.height),P.pixelStorei(N.UNPACK_SKIP_PIXELS,l),P.pixelStorei(N.UNPACK_SKIP_ROWS,u),P.pixelStorei(N.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=F.get(e),r=F.get(t),h=F.get(n.__renderTarget),g=F.get(r.__renderTarget);P.bindFramebuffer(N.READ_FRAMEBUFFER,h.__webglFramebuffer),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(e).__webglTexture,i,d+n),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(t).__webglTexture,a,m+n)),N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.DEPTH_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||F.has(e)){let n=F.get(e),r=F.get(t);P.bindFramebuffer(N.READ_FRAMEBUFFER,le),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,ue);for(let e=0;e<c;e++)w?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,n.__webglTexture,i),T?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,r.__webglTexture,a),i===0?T?N.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):N.copyTexSubImage2D(v,a,f,p,l,u,o,s):N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.COLOR_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?N.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h);P.pixelStorei(N.UNPACK_ROW_LENGTH,y),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,b),P.pixelStorei(N.UNPACK_SKIP_PIXELS,x),P.pixelStorei(N.UNPACK_SKIP_ROWS,S),P.pixelStorei(N.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&N.generateMipmap(v),P.unbindTexture()},this.initRenderTarget=function(e){F.get(e).__webglFramebuffer===void 0&&_t.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?_t.setTextureCube(e,0):e.isData3DTexture?_t.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?_t.setTexture2DArray(e,0):_t.setTexture2D(e,0),P.unbindTexture()},this.resetState=function(){de=0,fe=0,pe=null,P.reset(),ln.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return yt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=vn._getDrawingBufferColorSpace(e),t.unpackColorSpace=vn._getUnpackColorSpace()}},nv=class extends vi{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new xc;e.deleteAttribute(`uv`);let t=new pd({side:1}),n=new pd,r=new tp(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new W(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new nc(e,n,6),o=new li;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new W(e,rv(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new W(e,rv(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new W(e,rv(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new W(e,rv(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new W(e,rv(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new W(e,rv(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function rv(e){return new md({color:0,emissive:0xffffff,emissiveIntensity:e})}function iv(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new go;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=av(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=av(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function av(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?h:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new Ta(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);var ov=null,K=(e,t=.85,n=null)=>new pd({color:e,roughness:t,map:n}),q=(e,t=.3,n=0,r=.7)=>new pd({color:e,roughness:t,metalness:n,envMap:ov,envMapIntensity:r}),sv=1,J=(e,t=5)=>sv===1?e:Math.max(t,Math.round(e*sv)),cv=(e,t=!1)=>new al(e.map(e=>new V(...e)),t,`centripetal`),lv=(e,t,n=60,r=8,i=!1)=>new rd(cv(e,i),J(n,4),t,J(r,4),i);function uv(e,t,n=4e-4,r=[]){let i=new yl;e.forEach(([e,t],n)=>n?i.lineTo(e,-t):i.moveTo(e,-t)),i.holes.push(...r);let a=new Cu(i,{depth:t,bevelEnabled:n>0,bevelSize:n,bevelThickness:n,bevelSegments:J(2,1),curveSegments:J(16,3)});return a.rotateX(-Math.PI/2),a}var Y=class{#e=new Map;#t=[];solid(e,t,n=[0,0,0]){let r=new sr().makeRotationFromEuler(new _r(...n)).setPosition(...t),i=new Float32Array(24);for(let t=0;t<8;t++)new V(((t&1)-.5)*e[0],((t>>1&1)-.5)*e[1],((t>>2&1)-.5)*e[2]).applyMatrix4(r).toArray(i,t*3);return this.#t.push(i),this}add(e,t,n=[0,0,0],r=[0,0,0]){let i=e.index?e.toNonIndexed():e.clone();for(let e of Object.keys(i.attributes))[`position`,`normal`,`uv`].includes(e)||i.deleteAttribute(e);i.applyMatrix4(new sr().makeRotationFromEuler(new _r(...r)).setPosition(...n));let a=this.#e.get(t)??[];return a.push(i),this.#e.set(t,a),this}box(e,t,n,r){return this.add(new xc(...e),t,n,r)}ball(e,t,n,r,i=24){let a=new td(1,J(i,7),J(Math.round(i*.7)));return a.scale(...e),a.computeVertexNormals(),this.add(a,t,n,r)}rod(e,t,n,r,i,a=16){return this.add(new Sc(e,e,t,J(a,6)),n,r,i)}turned(e,t,n,r){let i=new Tu((e[0][1]<=e.at(-1)[1]?e:[...e].reverse()).map(([e,t])=>new B(e,t)),J(32,9));return this.add(i,t,n,r)}build(){let e=new ui;for(let[t,n]of this.#e){let r=new W(iv(n),t);r.castShadow=r.receiveShadow=!0,e.add(r)}return e.userData.solids=this.#t,e}},dv=2.5,fv={kind:`window`,width:2,bottom:.82,height:1.36},pv={kind:`doorway`,at:1.3,width:.86,bottom:0,height:2.02},mv=[{name:`bedroom`,x0:-2.2,x1:2.2,z0:-2.5,z1:2.5,thick:{front:.28,back:.28,left:.28,right:.07},openings:{front:[{...fv,at:.1}],right:[pv]},light:.1},{name:`living`,x0:2.34,x1:7.34,z0:-2.5,z1:4.1,thick:{front:.28,back:.28,left:.07,right:.28},openings:{front:[{...fv,at:4.7}],left:[pv],right:[{kind:`window`,at:2.75,width:1.2,bottom:1.08,height:1.05}]},light:4.7}],hv=e=>e===`left`||e===`right`,gv=.06;function _v(e){let t=[];for(let n of[`front`,`back`,`left`,`right`]){let r=e.thick[n],i=hv(n),a=i?e.z0-gv:e.x0-e.thick.left,o=i?e.z1+gv:e.x1+e.thick.right,s={front:e.z0-r/2,back:e.z1+r/2,left:e.x0-r/2,right:e.x1+r/2}[n],c=(a,o,c,l,u=0)=>{if(o-a<.001||l-c<.001)return;let d=(a+o)/2,f=(c+l)/2,p=s+(n===`front`||n===`left`?u:-u);t.push({room:e,side:n,kind:`wall`,size:i?[r,l-c,o-a]:[o-a,l-c,r],at:i?[p,f,d]:[d,f,p]})},l=a;for(let{at:t,width:r,bottom:i,height:a}of e.openings[n]??[])c(l,t-r/2,0,dv),c(t-r/2-gv,t+r/2+gv,0,i,.001),c(t-r/2-gv,t+r/2+gv,i+a,dv,.001),l=t+r/2;c(l,o,0,dv)}return t}function vv(e){let t=[];for(let n of[`front`,`back`,`left`,`right`]){let r=hv(n),i=r?e.z0:e.x0,a=r?e.z1:e.x1,o=(e.openings[n]??[]).filter(e=>e.kind===`doorway`).map(e=>[e.at-e.width/2-.075,e.at+e.width/2+.075]);e.name===`living`&&n===`left`&&o.push([xv.z-xv.width/2,xv.z+xv.width/2]),e.name===`living`&&n===`right`&&o.push([Sv.z0,Sv.z1]),e.name===`living`&&n===`front`&&o.push([bv.x-bv.width/2-.075,bv.x+bv.width/2+.075]),e.name===`living`&&n===`back`&&o.push([Sv.x0,e.x1]);for(let[r,a]of o.sort((e,t)=>e[0]-t[0]))r-i>.01&&t.push({side:n,from:i,to:r,room:e}),i=a;a-i>.01&&t.push({side:n,from:i,to:a,room:e})}return t}var yv=mv[1],bv={x:6.6,width:.84,height:2},xv={z:-.75,width:1.36,depth:.34,mantel:1.14,fire:{width:.56,height:.66}},Sv={x0:yv.x1-.6,x1:yv.x1,z0:1.35,z1:yv.z1,height:.9,sink:2.75},Cv=[{x:.1,width:1.4},{x:4.7,width:1.4}];function wv(){let e=[],t=(t,n,r,i,a,o,s)=>e.push({kind:t,size:[r-n,a-i,s-o],at:[(n+r)/2,(i+a)/2,(o+s)/2]});t(`floor`,-3.5,8.5,-1,0,-3.5,5.5),t(`fixture`,-3.5,8.5,dv,3,-3.5,5.5);for(let n of mv){e.push(..._v(n));for(let{side:e,from:r,to:i}of vv(n)){let a=.026;e===`front`&&t(`fixture`,r,i,0,.155,n.z0,n.z0+a),e===`back`&&t(`fixture`,r,i,0,.155,n.z1-a,n.z1),e===`left`&&t(`fixture`,n.x0,n.x0+a,0,.155,r,i),e===`right`&&t(`fixture`,n.x1-a,n.x1,0,.155,r,i)}for(let{at:e,width:r,bottom:i,height:a}of n.openings.front??[])t(`fixture`,e-r/2-.06,e+r/2+.06,i-.03,i+.0055,n.z0-.23,n.z0+.07),t(`fixture`,e-r/2,e+r/2,i,i+a,n.z0-.26,n.z0-.1);for(let{kind:e,at:r,width:i,bottom:a,height:o}of n.openings.right??[])e===`window`&&(t(`fixture`,n.x1-.07,n.x1+.23,a-.03,a+.0055,r-i/2-.06,r+i/2+.06),t(`fixture`,n.x1+.1,n.x1+.26,a,a+o,r-i/2,r+i/2))}for(let{x:e,width:n}of Cv)t(`fixture`,e-n/2,e+n/2,.2,.71,-2.5,-2.38);t(`fixture`,bv.x-.5,bv.x+.5,0,bv.height+.07,yv.z0,yv.z0+.034);{let{z:n,width:r,depth:i,mantel:a,fire:o}=xv,s=yv.x0,c=(t,n,r,a)=>e.push({kind:`wall`,size:[i,n-t,a-r],at:[s+i/2,(t+n)/2,(r+a)/2]});c(o.height,dv,n-r/2,n+r/2),c(0,o.height,n-r/2,n-o.width/2),c(0,o.height,n+o.width/2,n+r/2),t(`fixture`,s+i,s+i+.19,a-.045,a,n-r/2-.05,n+r/2+.05),t(`fixture`,s+i,s+i+.36,0,.03,n-.52,n+.52)}{let{x0:e,x1:n,z0:r,z1:i,height:a,sink:o}=Sv;t(`fixture`,e+.02,n,0,a-.19,r+.01,i),t(`fixture`,e-.015,n,a-.19,a,r,o-.27),t(`fixture`,e-.015,n,a-.19,a,o+.27,i),t(`fixture`,e-.015,e+.1,a-.19,a,o-.27,o+.27),t(`fixture`,n-.12,n,a-.19,a,o-.27,o+.27)}return e}var Tv=(e,t)=>[{line:[[0,-t/2],[0,t/2]],half:[e/2,e/2]}],Ev={sock:{name:`Sock`,kind:`common`,footprint:{cols:1,rows:1},size:[.17,.006,.25],model:`sock`,cloth:{strips:[{line:[[-.045,-.125],[-.045,-.06],[-.045,0],[-.038,.044],[-.011,.075],[.032,.087],[.075,.087],[.108,.085]],half:[.039,.038,.037,.039,.041,.038,.034,.019]}],thickness:.006,drape:1.2,crumple:.009},variations:[{look:`grey`,detail:`Grey`},{look:`navy`,detail:`Navy and red`},{look:`stripe`,detail:`Green stripes`},{look:`oatmeal`,detail:`Oatmeal stripes`}]},teaTowel:{name:`Tea towel`,kind:`common`,footprint:{cols:1,rows:1},size:[.27,.003,.36],model:`teaTowel`,cloth:{strips:Tv(.27,.36),thickness:.003,drape:1.1,crumple:.018},variations:[{look:`check`,detail:`Red check`},{look:`stripe`,detail:`Blue stripes`},{look:`lighthouse`,detail:`Lighthouse`}]},letter:{name:`Letter`,kind:`common`,footprint:{cols:1,rows:1},size:[.15,.002,.108],model:`letter`,cloth:{strips:Tv(.15,.108),thickness:.002,drape:.35,crumple:.0015},variations:[{look:`letter`,detail:`Handwritten`},{look:`bill`,name:`Bill`,detail:`Gas and electricity`},{look:`postcard`,name:`Postcard`,detail:`Seaside`}]},jumper:{name:`Jumper`,kind:`common`,footprint:{cols:2,rows:2},size:[.46,.009,.36],model:`jumper`,cloth:{strips:[{line:[[0,-.185],[0,-.165],[0,-.12],[0,-.05],[0,.18]],half:[.056,.066,.13,.136,.134],patch:[0,.7]},{line:[[-.136,-.062],[-.168,-.06],[-.199,-.041],[-.213,.004],[-.215,.066],[-.213,.136]],half:[.058,.051,.045,.042,.038,.032],patch:[.72,1],sewn:{side:`left`,from:.17,to:.5}},{line:[[.136,-.062],[.168,-.06],[.199,-.041],[.213,.004],[.218,.066],[.221,.126]],half:[.058,.051,.045,.042,.038,.032],patch:[.72,1],sewn:{side:`right`,from:.17,to:.5}}],thickness:.009,drape:.95,crumple:.017},variations:[{look:`fairisle`,detail:`Fair Isle`},{look:`navy`,detail:`Blue`},{look:`mustard`,detail:`Mustard`}]},newspaper:{name:`Newspaper`,kind:`common`,footprint:{cols:1,rows:2},size:[.25,.004,.33],model:`newspaper`,cloth:{strips:Tv(.25,.33),thickness:.004,drape:.45,crumple:.004},variations:[{look:`front`,detail:`The Morning Ledger`}]},cutlery:{name:`Fork`,kind:`common`,footprint:{cols:1,rows:2},size:[.024,.012,.17],model:`cutlery`,variations:[{look:`fork`},{look:`spoon`,name:`Spoon`},{look:`knife`,name:`Table knife`}]},charger:{name:`Phone charger`,kind:`common`,footprint:{cols:1,rows:1},size:[.082,.03,.082],model:`charger`,variations:[{look:`white`,detail:`White`},{look:`black`,detail:`Black`}]},glasses:{name:`Reading glasses`,kind:`common`,footprint:{cols:1,rows:2},size:[.052,.022,.135],model:`glasses`,variations:[{look:`tortoiseshell`,detail:`Tortoiseshell`},{look:`black`,detail:`Black`}]},tin:{name:`Tin`,kind:`supply`,footprint:{cols:1,rows:1},size:[.074,.074,.082],model:`tin`,rests:[{turn:[90,0,0]},{turn:[0,0,0]}],variations:[{look:`peaches`,detail:`Peaches`},{look:`tomatoes`,detail:`Tomatoes`},{look:`rice`,detail:`Rice pudding`}]},batteries:{name:`Batteries`,kind:`supply`,footprint:{cols:1,rows:1},size:[.062,.017,.074],model:`batteries`,variations:[{look:`aa`,detail:`Four AA`}]},bandage:{name:`Bandage`,kind:`supply`,footprint:{cols:1,rows:1},size:[.048,.048,.076],model:`bandage`,rests:[{turn:[90,0,0]},{turn:[0,0,0]}],variations:[{look:`crepe`}]},tinOpener:{name:`Tin opener`,kind:`tool`,footprint:{cols:1,rows:2},size:[.056,.036,.168],model:`tinOpener`,variations:[{look:`green`,detail:`Green`},{look:`red`,detail:`Red`}]},crowbar:{name:`Crowbar`,kind:`tool`,footprint:{cols:1,rows:4},size:[.07,.02,.345],model:`crowbar`,variations:[{look:`blue`,detail:`Blue`}]},figure:{name:`Toy diver`,kind:`fun`,footprint:{cols:1,rows:1},size:[.056,.026,.084],model:`figure`,rests:[{turn:[90,0,0]},{turn:[0,0,0]}],variations:[{look:`orange`,detail:`Orange suit`},{look:`yellow`,detail:`Yellow suit`}]},photo:{name:`Wedding photo`,kind:`fun`,footprint:{cols:2,rows:2},size:[.138,.016,.172],model:`photo`,rests:[{turn:[78,0,0],model:`photoStanding`},{turn:[0,0,0]}],hangs:[90,0,0],variations:[{look:`church`}]},bear:{name:`Teddy bear`,kind:`fun`,footprint:{cols:2,rows:2},size:[.166,.075,.172],model:`bear`,rests:[{turn:[0,0,0],model:`bearSitting`,label:`Sit up`},{turn:[0,0,0]}],variations:[{look:`honey`,detail:`Honey`},{look:`brown`,detail:`Brown`}]}},ey=[{turn:[90,0,0]},{turn:[0,0,0]}],ty={mug:{name:`Mug`,kind:`fun`,footprint:{cols:2,rows:1},size:[.112,.092,.084],model:`mug`,variations:[{look:`blue`,detail:`Blue`},{look:`white`,detail:`White`},{look:`stripe`,detail:`Striped`}]},book:{name:`Book`,kind:`fun`,footprint:{cols:2,rows:3},size:[.142,.034,.212],model:`book`,rests:[{turn:[0,0,0]},{turn:[90,0,0]},{turn:[90,90,0],label:`Spine out`}],variations:[{look:`red`,detail:`Red`},{look:`green`,detail:`Green`},{look:`navy`,detail:`Navy`},{look:`cream`,detail:`Cream`}]},gnome:{name:`Garden gnome`,kind:`fun`,footprint:{cols:2,rows:3},size:[.135,.12,.26],model:`gnome`,rests:ey,variations:[{look:`red`,detail:`Red hat`},{look:`blue`,detail:`Blue hat`},{look:`green`,detail:`Green hat`}]},bottle:{name:`Water`,kind:`supply`,footprint:{cols:1,rows:3},size:[.078,.078,.26],model:`bottle`,rests:ey,variations:[{look:`still`,detail:`1 litre`}]},vase:{name:`Vase`,kind:`fun`,footprint:{cols:2,rows:3},size:[.14,.14,.25],model:`vase`,rests:ey,variations:[{look:`blue`,detail:`Blue`},{look:`white`,detail:`White`}]},plant:{name:`Pot plant`,kind:`fun`,footprint:{cols:3,rows:5},size:[.26,.26,.44],model:`plant`,rests:ey,variations:[{look:`dead`,detail:`Dead`}]},tableLamp:{name:`Table lamp`,kind:`fun`,footprint:{cols:3,rows:5},size:[.26,.26,.43],model:`tableLamp`,rests:ey,variations:[{look:`green`,detail:`Green`},{look:`brass`,detail:`Brass`}]},globe:{name:`Globe`,kind:`fun`,footprint:{cols:3,rows:4},size:[.27,.25,.36],model:`globe`,rests:ey,variations:[{look:`old`}]},radio:{name:`Radio`,kind:`fun`,footprint:{cols:3,rows:2},size:[.25,.085,.17],model:`radio`,rests:ey,variations:[{look:`red`,detail:`Red`},{look:`cream`,detail:`Cream`}]},record:{name:`Record`,kind:`fun`,footprint:{cols:4,rows:4},size:[.315,.007,.315],model:`record`,rests:[{turn:[0,0,0]},{turn:[82,0,0]}],variations:[{look:`brass`,detail:`Brass band`},{look:`piano`,detail:`Piano`},{look:`choir`,detail:`Choir`}]},recordPlayer:{name:`Record player`,kind:`fun`,footprint:{cols:5,rows:4},size:[.43,.15,.35],model:`recordPlayer`,variations:[{look:`teak`,detail:`Teak`}]},kettle:{name:`Kettle`,kind:`fun`,footprint:{cols:3,rows:2},size:[.225,.215,.165],model:`kettle`,variations:[{look:`steel`,detail:`Steel`}]},cushion:{name:`Cushion`,kind:`fun`,footprint:{cols:4,rows:4},size:[.36,.14,.36],model:`cushion`,rests:[{turn:[70,0,0]},{turn:[0,0,0]}],variations:[{look:`mustard`,detail:`Mustard`},{look:`check`,detail:`Red check`},{look:`green`,detail:`Green`}]},cone:{name:`Traffic cone`,kind:`fun`,footprint:{cols:4,rows:5},size:[.29,.29,.45],model:`cone`,rests:ey,variations:[{look:`orange`,detail:`Orange`}]},picture:{name:`Picture`,kind:`fun`,footprint:{cols:5,rows:4},size:[.44,.022,.35],model:`picture`,rests:[{turn:[80,0,0]},{turn:[0,0,0]}],hangs:[90,0,0],variations:[{look:`ship`,detail:`Ship`},{look:`hills`,detail:`Hills`},{look:`flowers`,detail:`Flowers`}]},mirror:{name:`Mirror`,kind:`fun`,footprint:{cols:5,rows:5},size:[.44,.03,.44],model:`mirror`,rests:[{turn:[80,0,0]},{turn:[0,0,0]}],hangs:[90,0,0],variations:[{look:`round`,detail:`Round`}]},wallClock:{name:`Wall clock`,kind:`fun`,footprint:{cols:3,rows:3},size:[.26,.04,.26],model:`wallClock`,rests:[{turn:[80,0,0]},{turn:[0,0,0]}],hangs:[90,0,0],variations:[{look:`white`,detail:`White`},{look:`red`,detail:`Red`}]},roadSign:{name:`Road sign`,kind:`fun`,footprint:{cols:6,rows:5},size:[.5,.012,.44],model:`roadSign`,rests:[{turn:[80,0,0]},{turn:[0,0,0]}],hangs:[90,0,0],variations:[{look:`giveWay`,detail:`Give way`},{look:`deer`,detail:`Wild animals`}]},stagHead:{name:`Stag’s head`,kind:`fun`,footprint:{cols:6,rows:5},size:[.5,.36,.62],byHand:!0,model:`stagHead`,rests:[{turn:[0,0,0]}],hangs:[90,0,0],variations:[{look:`red`}]}},ny={sofa:{name:`Sofa`,kind:`furniture`,footprint:{cols:7,rows:3},size:[1.72,.82,.84],model:`sofa`,backed:!0,variations:[{look:`green`,detail:`Green`},{look:`brown`,detail:`Brown`}]},armchair:{name:`Armchair`,kind:`furniture`,footprint:{cols:4,rows:3},size:[.84,.92,.82],model:`armchair`,variations:[{look:`rust`,detail:`Rust`},{look:`green`,detail:`Green`}]},bookcase:{name:`Bookcase`,kind:`furniture`,footprint:{cols:3,rows:6},size:[.82,1.72,.29],model:`bookcase`,backed:!0,variations:[{look:`pine`,detail:`Pine`},{look:`white`,detail:`White`}]},chest:{name:`Chest of drawers`,kind:`furniture`,footprint:{cols:4,rows:3},size:[.71,.74,.51],model:`chest`,drawers:3,backed:!0,variations:[{look:`oak`,detail:`Oak`},{look:`painted`,detail:`Painted`}]},cabinet:{name:`Low chest`,kind:`furniture`,footprint:{cols:3,rows:2},size:[.71,.35,.51],model:`cabinet`,drawers:1,backed:!0,variations:[{look:`oak`,detail:`One drawer`}]},wardrobe:{name:`Wardrobe`,kind:`furniture`,footprint:{cols:4,rows:6},size:[.98,1.88,.56],model:`wardrobe`,backed:!0,variations:[{look:`walnut`,detail:`Walnut`}]},diningTable:{name:`Table`,kind:`furniture`,footprint:{cols:5,rows:3},size:[1.25,.75,.76],model:`diningTable`,variations:[{look:`pine`,detail:`Pine`}]},chair:{name:`Chair`,kind:`furniture`,footprint:{cols:2,rows:2},size:[.43,.9,.47],model:`chair`,variations:[{look:`pine`,detail:`Pine`},{look:`painted`,detail:`Painted`}]},coffeeTable:{name:`Coffee table`,kind:`furniture`,footprint:{cols:4,rows:2},size:[.98,.41,.5],model:`coffeeTable`,variations:[{look:`teak`,detail:`Teak`}]},floorLamp:{name:`Standard lamp`,kind:`furniture`,footprint:{cols:2,rows:5},size:[.42,1.56,.42],model:`floorLamp`,variations:[{look:`cream`,detail:`Cream`}]},longcase:{name:`Grandfather clock`,kind:`furniture`,footprint:{cols:2,rows:7},size:[.5,1.98,.29],model:`longcase`,backed:!0,variations:[{look:`mahogany`,detail:`Mahogany`}]},television:{name:`Television`,kind:`furniture`,footprint:{cols:3,rows:2},size:[.56,.46,.43],model:`television`,variations:[{look:`old`,detail:`Old`}]},mattress:{name:`Mattress`,kind:`furniture`,footprint:{cols:4,rows:7},size:[1,.34,1.92],model:`mattress`,walkOn:!0,variations:[{look:`striped`,detail:`Single`}]},rug:{name:`Rug`,kind:`furniture`,footprint:{cols:2,rows:6},size:[1.35,.012,2.1],model:`rug`,under:!0,walkOn:!0,variations:[{look:`red`,detail:`Red`},{look:`blue`,detail:`Blue`}]}},ry={...Ev,...ty,...ny};Object.keys(ry);var iy=Object.keys(Ev),ay=e=>ry[e],oy=e=>ay(e).kind!==`furniture`&&!ay(e).byHand,sy=[{turn:[0,0,0]}],cy=e=>ay(e).rests??sy,ly={backpack:{cols:6,rows:5},hikingRucksack:{cols:7,rows:6},hatchback:{cols:8,rows:6},van:{cols:11,rows:8},horsebox:{cols:10,rows:6}},uy={maxPixelRatio:2,shadowMapSize:2048,fovLandscape:56,fovPortrait:76,exposure:1,nearPixels:58,steadyFps:50,lowestScale:.62},dy={eyeHeight:1.6,radius:.27,walkSpeed:1.45,runSpeed:3.1,carrySpeed:.95,reach:2.3,placeReach:2.7,bobHeight:.013},fy={stickRadius:54,stickDeadZone:.14,runAt:.97,lookRadiansPerPixel:.0046,tapPixels:10,tapMilliseconds:320,aimAssistMetres:.022,aimAssistPixels:34},X={width:.6,depth:.44,height:.15,square:.09,openSeconds:.62,closeSeconds:.42,crouchSeconds:.45,crouchBack:1.25,crouchRoom:.6,ajar:.014,tug:.34,flick:.75,flickCarry:.36,leaveSpeed:1.5,forgive:.05,aboveThumb:.055},py={searchMilliseconds:1.5,squash:.008,squashShare:.09,wallPull:.34,turnStep:45,turnRadiansPerPixel:.012,hover:.012},my={drawers:3,under:[1,3],over:[10,13],commonWeights:{sock:9,teaTowel:4,letter:5,jumper:3,newspaper:2,cutlery:3,charger:1.5,glasses:1}},hy=(e,t)=>t?{cols:e.rows,rows:e.cols}:e;function gy(e,t,n){let r=hy(t,n.turned);return e.filter(e=>{let t=hy(e.footprint,e.turned);return n.col<e.col+t.cols&&e.col<n.col+r.cols&&n.row<e.row+t.rows&&e.row<n.row+r.rows})}var _y=(e,t,n,r)=>function(e,t,n){let{cols:r,rows:i}=hy(t,n.turned);return n.col>=0&&n.row>=0&&n.col+r<=e.cols&&n.row+i<=e.rows}(e,n,r)&&gy(t,n,r).length===0,vy=.8;function yy(e,t,n,r,i,a){let{cols:o,rows:s}=hy(t,n);if(o>e.cols||s>e.rows)return[];let c=Math.min(Math.max(r-o/2,0),e.cols-o),l=Math.min(Math.max(i-s/2,0),e.rows-s),u=[];for(let t=0;t<=e.cols-o;t++)for(let r=0;r<=e.rows-s;r++){let e=Math.hypot(t-c,r-l);e<=a&&u.push({spot:{col:t,row:r,turned:n},away:e})}return u.sort((e,t)=>e.away-t.away).map(({spot:e})=>e)}function by(e,t,n,r){for(let i of[n.turned,!n.turned]){let{cols:a,rows:o}=hy(n.footprint,i),s=yy(e,n.footprint,i,r.col+a/2,r.row+o/2,1/0).find(r=>_y(e,t,n.footprint,r));if(s)return s}return null}var xy=2.6,Sy=(e,t)=>`${e}/${t}`,Cy=class e{#e=new Map;#t=1;onChange=()=>{};add(e,t,n){let r=`${e}-${this.#t++}`;this.#e.set(r,{id:r,type:e,variation:t,location:n});try{this.#n([r])}catch(e){throw this.#e.delete(r),e}return this.onChange(),this.get(r)}discard(e){this.#e.delete(e),this.onChange()}has(e){return this.#e.has(e)}get(e){let t=this.#e.get(e);if(!t)throw Error(`No item ${e}`);return t}all(){return[...this.#e.values()]}move(e){let t=Object.keys(e).map(e=>this.get(e));for(let n of t)this.#e.set(n.id,{...n,location:e[n.id]});try{this.#n(Object.keys(e))}catch(e){for(let e of t)this.#e.set(e.id,e);throw e}this.onChange()}inHands(){for(let e of this.#e.values())if(e.location.place===`hands`)return e;return null}inWorld(){return this.all().filter(e=>e.location.place===`world`)}inContainer(e){return this.all().filter(({location:t})=>t.place===`container`&&t.container===e)}packedIn(e){return this.all().flatMap(({id:t,type:n,location:r})=>r.place===`grid`&&r.space===e?[{id:t,footprint:ay(n).footprint,col:r.col,row:r.row,turned:r.turned}]:[])}#n(e){for(let t of e){let{type:e,location:n}=this.get(t);if(n.place===`hands`){let e=this.all().filter(e=>e.location.place===`hands`);if(e.length>1)throw Error(`Hands are full: ${e.map(e=>e.id).join(`, `)}`)}else if(n.place!==`world`){if(!oy(e))throw Error(`${t} is too big, and only ever goes in a room or your hands`);if(n.place===`container`){let[e,r]=n.container.split(`/`),i=this.#e.has(e)?ay(this.get(e).type).drawers??0:0;if(!(Number(r)<i))throw Error(`There's no ${n.container} to put ${t} in`)}else if(!_y(ly[n.space],this.packedIn(n.space).filter(e=>e.id!==t),ay(e).footprint,n))throw Error(`${t} doesn't fit there`)}}}save(){return{next:this.#t,items:this.all()}}static load({next:t,items:n}){let r=new e;for(let e of n)r.#e.set(e.id,e);return r.#t=t,r.#n(n.map(({id:e})=>e)),r}},wy=class{onTap;stick={x:0,y:0};running=!1;#e=new Map;#t={x:0,y:0};#n=document.querySelector(`#stick`);#r=document.querySelector(`#stick i`);constructor(e){this.onTap=e}down(e,t,n,r){let i=[...this.#e.values()].some(e=>e.role===`stick`),a=t<r/2&&!i?`stick`:`look`;this.#e.set(e,{startX:t,startY:n,x:t,y:n,at:performance.now(),role:a,far:!1})}move(e,t,n){let r=this.#e.get(e);r&&(Math.hypot(t-r.startX,n-r.startY)>fy.tapPixels&&(r.far=!0),r.role===`look`?(this.#t.x+=t-r.x,this.#t.y+=n-r.y):r.far&&this.#i(r,t,n),r.x=t,r.y=n)}up(e){let t=this.#e.get(e);t&&(this.#e.delete(e),t.role===`stick`&&this.#a(),!t.far&&performance.now()-t.at<fy.tapMilliseconds&&this.onTap(t.x,t.y))}clear(){this.#e.clear(),this.#t.x=this.#t.y=0,this.#a()}takeTurn(){let e={...this.#t};return this.#t.x=this.#t.y=0,e}#i(e,t,n){let r=(t-e.startX)/fy.stickRadius,i=(n-e.startY)/fy.stickRadius,a=Math.hypot(r,i),o=Math.max(0,(Math.min(a,1)-fy.stickDeadZone)/(1-fy.stickDeadZone));this.stick.x=a?r/a*o:0,this.stick.y=a?-i/a*o:0,this.running=a>=fy.runAt,this.#n.hidden=!1,this.#n.classList.toggle(`run`,this.running),this.#n.style.transform=`translate(${e.startX}px, ${e.startY}px)`;let s=a>1?1/a:1;this.#r.style.transform=`translate(${r*s*fy.stickRadius}px, ${i*s*fy.stickRadius}px)`}#a(){this.stick.x=this.stick.y=0,this.running=!1,this.#n.hidden=!0}},Ty=e=>{let t=0,n=0;for(let r of e)t+=r[0]/e.length,n+=r[1]/e.length;return[t,n]};function Ey(e,t,n){let[r,i]=Ty(e),a=1/0,o=0,s=0,c=!0,l=1/0,u=0,d=0;for(let f=0;f<e.length;f++){let[p,m]=e[f],[h,g]=e[(f+1)%e.length],_=h-p,v=g-m,y=Math.hypot(_,v);if(y<1e-6)continue;let b=v/y,x=-_/y;(r-p)*b+(i-m)*x>0&&(b=-b,x=-x);let S=(t-p)*b+(n-m)*x;S>0&&(c=!1),-S<l&&(l=-S,u=b,d=x);let C=Math.min(Math.max(((t-p)*_+(n-m)*v)/(y*y),0),1),w=t-(p+_*C),T=n-(m+v*C),E=Math.hypot(w,T);E<a&&(a=E,o=E>1e-6?w/E:b,s=E>1e-6?T/E:x)}return c?{away:-l,nx:u,nz:d}:{away:a,nx:o,nz:s}}function e2(e){let t=[...e].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),n=e=>{let t=[];for(let n of e){for(;t.length>1;){let[e,r]=t[t.length-2],[i,a]=t[t.length-1];if((i-e)*(n[1]-r)-(a-r)*(n[0]-e)>1e-9)break;t.pop()}t.push(n)}return t.slice(0,-1)};return[...n(t),...n(t.reverse())]}var t2=.014,n2=.036,r2=.036,i2=.008,a2=.046,o2={width:.44,depth:.32};function s2(e,t,n=.006){let r=0,i=0;for(let t=0;t<e.length;t+=3)r=Math.max(r,Math.abs(e[t])),i=Math.max(i,Math.abs(e[t+2]));let a=Math.max(1,Math.ceil(r*2/n)),o=Math.max(1,Math.ceil(i*2/n)),s=new Float32Array(a*o).fill(-1/0),c=new Float32Array(a*o).fill(1/0),l=(e,t,n)=>{let r=Math.min(Math.max(t,0),o-1)*a+Math.min(Math.max(e,0),a-1);s[r]=Math.max(s[r],n),c[r]=Math.min(c[r],n)},u=e=>e/n+a/2,d=e=>e/n+o/2,f=t?t.length:e.length/3;for(let n=0;n<f;n+=3){let[r,i,a]=[0,1,2].map(e=>(t?t[n+e]:n+e)*3),o=u(e[r]),s=d(e[r+2]),c=u(e[i]),f=d(e[i+2]),p=u(e[a]),m=d(e[a+2]),h=e[r+1],g=e[i+1],_=e[a+1];l(Math.floor(o),Math.floor(s),h),l(Math.floor(c),Math.floor(f),g),l(Math.floor(p),Math.floor(m),_);let v=(c-o)*(m-s)-(p-o)*(f-s);if(!(Math.abs(v)<1e-6))for(let e=Math.floor(Math.min(s,f,m));e<=Math.max(s,f,m);e++)for(let t=Math.floor(Math.min(o,c,p));t<=Math.max(o,c,p);t++){let n=t+.5,r=e+.5,i=((n-o)*(m-s)-(p-o)*(r-s))/v,a=((c-o)*(r-s)-(n-o)*(f-s))/v;i>=-.001&&a>=-.001&&i+a<=1.001&&l(t,e,h+(g-h)*i+(_-h)*a)}}let p=new Float32Array(a*o).fill(-1/0),m=new Float32Array(a*o).fill(1/0);for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=e*a+t;for(let r=Math.max(e-1,0);r<=Math.min(e+1,o-1);r++)for(let e=Math.max(t-1,0);e<=Math.min(t+1,a-1);e++)p[n]=Math.max(p[n],s[r*a+e]),m[n]=Math.min(m[n],c[r*a+e])}return{cell:n,nx:a,nz:o,top:s,bottom:c,high:p,low:m,halfX:r,halfZ:i,radius:Math.hypot(r,i)}}function Z(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var Q=(e,t,n)=>t+(n-t)*e();function c2(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`);if(!i)throw Error(`2D canvas unavailable`);return n(i),r}function l2(e,t,n=!0){let r=new _c(e);return r.wrapS=r.wrapT=or,r.repeat.set(1/t[0],1/t[1]),r.anisotropy=8,n&&(r.colorSpace=ht),r}function u2(e){let t=new _c(e);return t.colorSpace=ht,t.anisotropy=8,t}function d2(e,t,n){let{width:r,height:i}=e.canvas,a=c2(Math.round(r/t),Math.round(i/t),e=>{e.scale(e.canvas.width/r,e.canvas.height/i),n(e)});e.imageSmoothingQuality=`high`,e.drawImage(a,0,0,r,i)}function f2(e,t,n,r){let{width:i,height:a}=e.canvas;for(let o=0;o<n;o++){e.fillStyle=t()<.5?`rgba(0,0,0,${r*t()})`:`rgba(255,250,235,${r*t()})`;let n=Q(t,1,3);e.fillRect(t()*i,t()*a,n,n)}}var p2=new Map;function m2(e,t){let n=p2.get(e);return n||p2.set(e,n=t()),n}function h2(e,t,n,r,i){let{width:a,height:o}=e.canvas,s=a/n,c=o/r;for(let a=0;a<=r;a++)for(let r=0;r<n;r++){let n=r*s,o=a*c;e.fillStyle=i(r,a),e.fillRect(n,o-c,s+1,c+1),e.strokeStyle=`rgba(20,16,12,${Q(t,.2,.34)})`,e.lineWidth=Math.max(1,s*.13),e.beginPath(),e.moveTo(n,o-c*1.1),e.lineTo(n+s/2,o),e.lineTo(n+s,o-c*1.1),e.stroke(),e.strokeStyle=`rgba(255,248,232,0.13)`,e.beginPath(),e.moveTo(n+s*.25,o-+c),e.lineTo(n+s*.5,o-c*.34),e.lineTo(n+s*.75,o-+c),e.stroke()}}var g2={grey:{base:`#77777a`,toe:`#58585c`,band:null},navy:{base:`#36405a`,toe:`#8b3f38`,band:null},stripe:{base:`#b9ad95`,toe:`#4e6259`,band:`#4e6259`},oatmeal:{base:`#b7a88c`,toe:`#b7a88c`,band:`#96866a`}};function _2(e,t,n,r,i,a){e.beginPath(),e.moveTo(n,r);for(let o=0;o<i;){let s=Q(t,3,8);for(let c=0;c<s&&o<i;c++){let i=t()<.25?1.7:.7,s=a*Q(t,.4,.62);e.quadraticCurveTo(n+o+s*.2,r-a*i,n+o+s*.55,r-a*.1),e.quadraticCurveTo(n+o+s*.8,r+a*.12,n+o+s,r-a*.22),o+=s}o+=a*.8,e.moveTo(n+o,r)}e.stroke()}var v2={fairisle:{base:`#b8a88a`,pattern:`#7c3f36`,second:`#3f5a5c`,cuff:`#a39372`},navy:{base:`#323c52`,pattern:`#323c52`,second:`#323c52`,cuff:`#2a3347`},mustard:{base:`#a37f3c`,pattern:`#a37f3c`,second:`#a37f3c`,cuff:`#8f6d30`}},y2={sock:{paint:function(e){let{base:t,toe:n,band:r}=g2[e]??g2.grey,i=Z(101);return u2(c2(192,768,e=>{h2(e,i,24,84,(e,i)=>{let a=i/84;return a<.14?t:a>.86?n:r&&a<.62&&Math.floor(i/5)%3==0?r:t});for(let t=0;t<192;t+=12)e.fillStyle=`rgba(18,14,10,0.34)`,e.fillRect(t,0,5,768*.14);e.fillStyle=n,e.globalAlpha=.85,e.beginPath(),e.ellipse(0,768*.6,92,74,0,0,Math.PI*2),e.fill(),e.globalAlpha=1,f2(e,i,5e3,.14)}))},rough:1},teaTowel:{paint:function(e){let t=Z(103);return u2(c2(384,512,n=>{let{width:r,height:i}=n.canvas;if(n.fillStyle=e===`check`?`#d6cfbf`:e===`stripe`?`#cfcabb`:`#d9d2c0`,n.fillRect(0,0,r,i),e===`check`){n.fillStyle=`rgba(146,60,52,0.5)`;for(let e=8;e<r;e+=48)n.fillRect(e,0,24,i);for(let e=8;e<i;e+=48)n.fillRect(0,e,r,24)}else if(e===`stripe`){n.fillStyle=`rgba(60,82,112,0.8)`;for(let e of[34,48,62,r-70,r-56,r-42])n.fillRect(e,0,8,i);n.fillRect(0,34,r,10),n.fillRect(0,i-44,r,10)}else{let{width:e,height:t}=n.canvas;n.strokeStyle=`#46606c`,n.lineWidth=5,n.strokeRect(30,30,e-60,t-60),n.fillStyle=`#8aa3a6`,n.fillRect(48,270,e-96,90),n.strokeStyle=`#d9d2c0`,n.lineWidth=3;for(let t=286;t<350;t+=18){n.beginPath();for(let r=48;r<=e-48;r+=8)n.lineTo(r,t+Math.sin(r*.16+t)*3);n.stroke()}n.fillStyle=`#6d7156`,n.beginPath(),n.ellipse(215,292,104,34,0,Math.PI,0),n.fill(),n.fillStyle=`#efe9da`,n.beginPath(),n.moveTo(188,264),n.lineTo(197,124),n.lineTo(227,124),n.lineTo(236,264),n.fill(),n.fillStyle=`#a34a3c`;for(let[e,t,r]of[[150,28,18],[206,28,22]])n.fillRect(212-r,e,r*2,t);n.fillStyle=`#46606c`,n.fillRect(192,116,40,9),n.fillRect(201,94,22,22),n.beginPath(),n.arc(212,94,13,Math.PI,0),n.fill(),n.textAlign=`center`,n.font=`italic 27px Georgia, serif`,n.fillText(`A Present`,e/2,404),n.fillText(`from the Coast`,e/2,438)}(function(e,t,n){let{width:r,height:i}=e.canvas;for(let a=0;a<r;a+=3)e.fillStyle=`rgba(30,24,18,${n*t()})`,e.fillRect(a,0,1.4,i);for(let a=0;a<i;a+=3)e.fillStyle=`rgba(255,250,238,${n*t()})`,e.fillRect(0,a,r,1.4)})(n,t,.11),n.strokeStyle=`rgba(70,58,44,0.4)`,n.setLineDash([5,4]),n.strokeRect(9,9,r-18,i-18)}))},rough:1},letter:{paint:function(e){let t=Z(e===`bill`?109:107);return u2(c2(512,358,n=>{let{width:r,height:i}=n.canvas;if(e===`postcard`){let e=n.createLinearGradient(0,0,0,i);e.addColorStop(0,`#7ea2b4`),e.addColorStop(.5,`#d9d3bd`),n.fillStyle=e,n.fillRect(0,0,r,i),n.fillStyle=`#5b8791`,n.fillRect(0,170,r,90),n.fillStyle=`#cdb68a`,n.beginPath(),n.moveTo(0,262),n.quadraticCurveTo(250,206,r,250),n.lineTo(r,i),n.lineTo(0,i),n.fill(),n.fillStyle=`#7b8a66`,n.beginPath(),n.moveTo(300,172),n.quadraticCurveTo(400,86,r,104),n.lineTo(r,172),n.fill();for(let e=0;e<9;e++){let r=40+e*46+Q(t,-9,9),i=286+Q(t,-18,26);n.fillStyle=[`#a94f43`,`#d3a348`,`#4b6f80`][e%3],n.beginPath(),n.moveTo(r,i-20),n.lineTo(r+20,i),n.lineTo(r-18,i),n.fill()}n.strokeStyle=`#efe9da`,n.lineWidth=20,n.strokeRect(0,0,r,i),n.fillStyle=`#efe9da`,n.font=`italic 34px Georgia, serif`,n.fillText(`Greetings`,38,70),f2(n,t,3e3,.08)}else if(n.fillStyle=e===`bill`?`#b39a72`:`#d9d0bb`,n.fillRect(0,0,r,i),f2(n,t,5e3,.07),n.strokeStyle=`rgba(60,46,30,0.22)`,n.lineWidth=2,n.beginPath(),n.moveTo(0,0),n.lineTo(r/2,i*.54),n.lineTo(r,0),n.stroke(),e===`bill`){n.fillStyle=`#ded8c8`,n.beginPath(),n.roundRect(48,170,232,112,10),n.fill(),n.fillStyle=`rgba(40,38,36,0.72)`;for(let[e,t]of[[192,128],[212,168],[232,112],[252,84]])n.fillRect(66,e,t,7);n.fillStyle=`#7b3a30`,n.font=`bold 21px Helvetica, Arial, sans-serif`,n.fillText(`PRIVATE`,48,62),n.fillRect(r-128,36,86,50),n.fillStyle=`#b39a72`,n.fillRect(r-122,42,74,38)}else{n.strokeStyle=`#2f3a5c`,n.lineWidth=3;for(let[e,r]of[190,230,160,120].entries())_2(n,t,150+e*9,182+e*36,r,20);n.fillStyle=`#efe9dc`,n.fillRect(r-104,26,74,90),n.fillStyle=`#8a4a4c`,n.fillRect(r-98,32,62,78),n.fillStyle=`rgba(239,233,220,0.75)`,n.beginPath(),n.ellipse(r-67,66,17,23,0,0,Math.PI*2),n.fill(),n.strokeStyle=`rgba(30,28,28,0.5)`,n.lineWidth=2.5;for(let e of[30,23])n.beginPath(),n.arc(r-122,74,e,0,Math.PI*2),n.stroke()}}))},rough:.8},jumper:{paint:function(e){let{base:t,pattern:n,second:r,cuff:i}=v2[e]??v2.navy,a=Z(113),o=e!==`fairisle`,s=(e,t,n,r)=>{e.fillStyle=`rgba(14,10,8,0.28)`;for(let i=0;i<t;i+=14)e.fillRect(i,n,6,r)},c=(e,t,n,r)=>{for(let i=n;i<r;i+=6){let n=Math.sin(i*.055)*15;e.fillStyle=`rgba(12,10,8,0.2)`,e.fillRect(t+n-9,i,6,6),e.fillRect(t-n-9,i,6,6),e.fillStyle=`rgba(255,246,226,0.1)`,e.fillRect(t+n,i,7,6),e.fillRect(t-n,i,7,6)}},l=(e,i,a)=>{let o=Math.abs(e%12-6),s=i-a;if(s>=0&&s<5||s>=20&&s<25)return(o+s)%4==0?r:t;let c=Math.abs(s-12)+o;return s>6&&s<18&&c<6&&c>2?n:t},u=c2(560,640,e=>{if(h2(e,a,48,64,(e,t)=>t<5||t>58?i:l(e,t,11)),o)for(let t of[94,280,466])c(e,t,60,580);s(e,560,0,46),s(e,560,586,54)}),d=c2(240,640,e=>{h2(e,a,24,64,(e,t)=>t>55?i:l(e,t,20)),o&&c(e,120,0,550),s(e,240,556,84)});return u2(c2(800,640,e=>{e.fillStyle=t,e.fillRect(0,0,800,640),e.drawImage(u,0,0),e.drawImage(d,568,0,232,640),f2(e,a,12e3,.12)}))},rough:1},newspaper:{paint:()=>function(){let e=Z(127);return u2(c2(640,844,t=>{let{width:n,height:r}=t.canvas;t.fillStyle=`#cdc6b2`,t.fillRect(0,0,n,r),t.fillStyle=`#2b2927`,t.textAlign=`center`,t.font=`bold 60px Georgia, serif`,t.fillText(`The Morning Ledger`,n/2,76,n-60),t.fillRect(30,94,n-60,3),t.fillRect(30,118,n-60,1.5),t.font=`bold 84px Georgia, serif`,t.fillText(`STAY INDOORS`,n/2,206,n-60),t.font=`30px Georgia, serif`,t.fillText(`Schools and stations closed until further notice`,n/2,250,n-70);let i=t.createLinearGradient(0,280,0,520);i.addColorStop(0,`#aaa598`),i.addColorStop(1,`#5c5953`),t.fillStyle=i,t.fillRect(232,280,376,240),t.fillStyle=`#4b4844`,t.beginPath(),t.moveTo(232,330),t.lineTo(372,400),t.lineTo(372,440),t.lineTo(232,490),t.moveTo(608,316),t.lineTo(456,398),t.lineTo(456,440),t.lineTo(608,500),t.fill(),t.fillStyle=`#8d887d`,t.beginPath(),t.moveTo(404,432),t.lineTo(424,432),t.lineTo(530,520),t.lineTo(300,520),t.fill();let a=(n,r,i,a)=>{for(let o=r;o<i;o+=9)t.fillStyle=`rgba(44,42,40,${Q(e,.42,.62)})`,t.fillRect(n,o,e()<.12?a*Q(e,.3,.8):a,3.6)};a(32,284,820,182),a(232,540,820,182),a(428,540,620,180);for(let n=0;n<10;n++)for(let r=0;r<10;r++){let i=n%2==1&&r%2==1||e()<.08;t.fillStyle=i?`#2b2927`:`#ddd7c5`,t.fillRect(430+r*17,640+n*17,16,16),!i&&n<5&&e()<.75&&(t.fillStyle=`#34456e`,t.font=`14px Georgia, serif`,t.fillText(`ETAOINSRHLD`[Math.floor(e()*11)],438+r*17,653+n*17))}t.fillStyle=`rgba(70,58,40,0.13)`,t.fillRect(0,r/2-2,n,4),f2(t,e,7e3,.06)}))}(),rough:.92}},b2=new V;function x2(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;b2.copy(t),b2[r]=0,b2.normalize();let l=.5*o/(o+s),u=1-b2.angleTo(e)/c;return Math.sign(b2[n])===1?u*l:s/(o+s)+l+l*(1-u)}var S2=class e extends xc{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new V,c=new V,l=new V(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new V,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=x2(m,c,`z`,`y`,i,n),f[a+1]=1-x2(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-x2(m,c,`z`,`y`,i,n),f[a+1]=1-x2(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-x2(m,c,`x`,`z`,i,e),f[a+1]=x2(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-x2(m,c,`x`,`z`,i,e),f[a+1]=1-x2(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-x2(m,c,`x`,`y`,i,e),f[a+1]=1-x2(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=x2(m,c,`x`,`y`,i,e),f[a+1]=1-x2(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},C2=.022,w2=.02,T2=.01,E2=.085,e4=.018,t4={width:X.width+.064+.008,depth:X.depth+.04,pitch:X.height+T2+e4+.018},n4=e=>E2+t4.pitch*e+e4+.03;function r4(e,t,n,r){return m2(`grain-${e}`,()=>{let i=Z(t),a=e===`painted`;return u2(c2(1024,512,e=>{e.fillStyle=n,e.fillRect(0,0,1024,512);for(let t=0;t<210;t++){let t=i()*512,n=Q(i,2,16),o=i()*6.3,s=Q(i,.002,.006),c=Q(i,.05,.22)*(a?.35:1);e.strokeStyle=i()<.78?`rgba(${r},${c})`:`rgba(255,214,160,0.07)`,e.lineWidth=Q(i,.6,3.4),e.beginPath();for(let r=0;r<=1024;r+=24)e.lineTo(r,t+Math.sin(r*s+o)*n);e.stroke()}f2(e,i,7e3,.09)}))})}function i4(e,t=`oak`){let n=new pd({map:t===`painted`?r4(`painted`,171,`#7f8f86`,`58,70,62`):r4(`oak`,163,`#7a573d`,`44,25,13`),roughness:.5}),r=new pd({map:r4(`pale`,167,`#b39468`,`92,62,34`),roughness:.85}),i=new pd({color:`#1d130c`,roughness:1}),{width:a,depth:o,pitch:s}=t4,c=n4(e),l=new ui,u=new Y;u.box([a+.03,.024,o+.03],n,[0,c-.012,o/2+.006]),u.box([a+.012,.012,o+.014],n,[0,c-.03,o/2+.004]);for(let e of[-1,1]){u.box([C2,c-E2-.03,o],n,[e*(a/2-C2/2),E2+(c-E2-.03)/2,o/2],[0,0,0]);for(let t of[.03,o-.022])u.box([.04,E2,.04],n,[e*(a/2-.02),E2/2,t])}for(let t=0;t<=e;t++)u.box([a-C2*2,e4,.03],n,[0,E2+t*s+e4/2,o-.016]);return u.box([a-C2*2,c-E2-.03,.008],i,[0,E2+(c-E2-.03)/2,.004]),u.box([a-C2*2,.006,o-.03],i,[0,.09100000000000001,o/2-.014]),l.add(u.build()),{group:l,drawers:Array.from({length:e},(t,i)=>{let c=E2+(e-1-i)*s+e4+.004,u=c+T2,d=new ui,f=X.width,p=X.depth,m=X.height,h=new Y;for(let e of[-1,1])h.box([T2,m-.012,p+T2],r,[e*(f/2+T2/2),u+(m-.012)/2,0]);h.box([f+T2*2,m-.03,T2],r,[0,u+(m-.03)/2,-p/2-T2/2]),h.box([f+T2*2,T2*.8,p],r,[0,c+T2*.35,0]);let g=new Eu(f,p,40,30);g.rotateX(-Math.PI/2);let _=new Ta(new Float32Array(g.getAttribute(`position`).count*3).fill(1),3);g.setAttribute(`color`,_);let v=r.clone();v.vertexColors=!0;let y=new W(g,v);y.position.y=u,y.receiveShadow=!0,y.userData.inside=!0;let b=s-e4-.006,x=new W(new xc(a-C2*2-.006,b,w2),n);x.position.set(0,c+b/2-.002,p/2+w2/2),x.castShadow=x.receiveShadow=!0;let S=x.geometry.getAttribute(`uv`);for(let e=0;e<S.count;e++)S.setY(e,S.getY(e)*.3+i*.31);for(let e of[-1,1])h.turned([[0,.034],[.012,.033],[.0175,.027],[.0165,.02],[.009,.013],[.0085,.005],[.0125,0]].map(([e,t])=>[e,t]),n,[e*f*.29,c+b/2,p/2+w2],[Math.PI/2,0,0]);return d.add(h.build(),y,x),d.position.z=o-w2-p/2+.004,l.add(d),{group:d,front:x,floor:u,shade(e){let t=g.getAttribute(`position`);for(let n=0;n<t.count;n++){let r=e.light(t.getX(n),0,t.getZ(n));_.setXYZ(n,r,r,r)}_.needsUpdate=!0}}})}}var a4=t4.depth-w2-X.depth/2+.004,o4=X.depth+.012;function s4(){let e=Z(31);return l2(c2(256,256,t=>{t.fillStyle=`#cfc8b4`,t.fillRect(0,0,256,256);for(let e=0;e<256;e+=64)t.fillStyle=`rgba(74,88,110,0.75)`,t.fillRect(e+14,0,7,256),t.fillStyle=`rgba(74,88,110,0.5)`,t.fillRect(e+8,0,2,256),t.fillRect(e+25,0,2,256);f2(t,e,3e3,.08)}),[.2,.2])}function c4(){let e=Z(37);return l2(c2(256,256,t=>{t.fillStyle=`#6d4a3c`,t.fillRect(0,0,256,256);for(let[e,n,r]of[[20,60,`rgba(46,52,50,0.5)`],[128,14,`rgba(196,172,124,0.5)`],[168,44,`rgba(46,52,50,0.38)`]])t.fillStyle=r,t.fillRect(e,0,n,256),t.fillRect(0,e,256,n);f2(t,e,9e3,.16)}),[.34,.34])}function l4(){let e=Z(41);return l2(c2(256,256,t=>{t.fillStyle=`#8d8774`,t.fillRect(0,0,256,256);for(let n=0;n<2;n++)for(let r=0;r<2;r++){let i=Q(e,-7,7);t.fillStyle=`rgb(${190+i}, ${180+i}, ${152+i})`,t.fillRect(n*128+2,r*128+2,124,124),t.fillStyle=`rgba(255,250,232,0.16)`,t.fillRect(n*128+8,r*128+8,112,40)}f2(t,e,1600,.07)}),[.17,.17])}var u4={oak:{base:`#7a573d`,dark:`44,25,13`,rough:.5},pine:{base:`#ab8655`,dark:`112,70,32`,rough:.55},walnut:{base:`#5b4130`,dark:`26,15,9`,rough:.42},mahogany:{base:`#5a2f22`,dark:`24,9,6`,rough:.36},teak:{base:`#86583a`,dark:`58,30,14`,rough:.48},white:{base:`#cfc9b9`,dark:`120,112,96`,rough:.5},painted:{base:`#7c8d84`,dark:`62,74,66`,rough:.55},pale:{base:`#b39468`,dark:`92,62,34`,rough:.85}};function d4(e){let{base:t,dark:n,rough:r}=u4[e]??u4.oak,i=e===`white`||e===`painted`;return new pd({map:m2(`wood-${e}`,()=>{let r=Z(163+e.length*7);return l2(c2(1024,512,e=>{e.fillStyle=t,e.fillRect(0,0,1024,512);for(let t=0;t<(i?46:230);t++){let t=r()*512,a=Q(r,1,11),o=r()*6.3,s=Math.ceil(r()*3);e.strokeStyle=r()<.78?`rgba(${n},${Q(r,.05,i?.09:.22)})`:`rgba(255,222,174,0.07)`,e.lineWidth=Q(r,.6,3),e.beginPath();for(let n=0;n<=1024;n+=32)e.lineTo(n,t+Math.sin(n/1024*Math.PI*2*s+o)*a);e.stroke()}f2(e,r,7e3,i?.06:.09)}),[1.1,.42])}),roughness:r})}function f4(e,t=.97){return new pd({color:e,map:m2(`weave`,()=>{let e=Z(211);return l2(c2(256,256,t=>{t.fillStyle=`#e2ded4`,t.fillRect(0,0,256,256);for(let n=0;n<256;n+=4)for(let r=0;r<256;r+=4)t.fillStyle=(r/4+n/4)%2==0?`rgba(255,252,244,${Q(e,.05,.5)})`:`rgba(30,24,18,${Q(e,.06,.3)})`,t.fillRect(r,n,4,4)}),[.13,.13])}),roughness:t})}function p4(e,t,n=0){let r=e.getAttribute(`position`),i=e.getAttribute(`normal`),a=e.getAttribute(`uv`),o=n*.377%1;for(let e=0;e<r.count;e++){let[n,s,c]=[Math.abs(i.getX(e)),Math.abs(i.getY(e)),Math.abs(i.getZ(e))],l={x:r.getX(e),y:r.getY(e),z:r.getZ(e)},u=s>=n&&s>=c?[`x`,`z`]:n>=c?[`z`,`y`]:[`x`,`y`],[d,f]=u[1]===t?[u[1],u[0]]:u;a.setXY(e,l[d]+o,l[f]+o*1.7)}return e}var m4=0;function h4(e,t,n,r,i){let a=Math.max(...t),o=t[0]===a?`x`:t[1]===a?`y`:`z`;e.add(p4(new xc(...t),o,m4++%23),n,r,i)}function g4(e,t,n,r,i,a,o=0){let s=new S2(...t,J(4,1),Math.min(n,Math.min(...t)/2-.001));if(o){let e=s.getAttribute(`position`),n=(e,t)=>Math.cos(Math.min(Math.abs(e)/t,1)*Math.PI/2);for(let r=0;r<e.count;r++){let[i,a,s]=[e.getX(r),e.getY(r),e.getZ(r)],[c,l,u]=[n(i,t[0]/2),n(a,t[1]/2),n(s,t[2]/2)];e.setXYZ(r,i+Math.sign(i)*o*l*u*.6,a+Math.sign(a)*o*c*u,s+Math.sign(s)*o*c*l*.6)}s.computeVertexNormals()}e.add(p4(s,`x`),r,i,a)}var _4={green:`#5d6a52`,brown:`#6b4a37`,rust:`#8a4a30`};function v4(e,t,n,r,i,a,o=[0,0,0]){e.add(new Sc(t,n,r,J(12,5)),i,a,o)}function y4(e,t){let{group:n}=i4(e,t);n.updateMatrixWorld(!0);let r=new Y;return n.traverse(e=>{e.isMesh&&!e.userData.inside&&r.add(e.geometry.clone().applyMatrix4(e.matrixWorld),e.material)}),r.build()}var b4={red:[`#7a3b30`,`#4d3a42`,`#c0a477`,`#2e2424`],blue:[`#46566b`,`#7d4a3c`,`#c2b48e`,`#262c36`]},x4={sofa:function(e){let t=f4(_4[e]??_4.green),n=d4(`walnut`),r=new Y;g4(r,[1.5,.2,.7],.03,t,[0,.24,0]);for(let e of[-1,1]){g4(r,[.735,.16,.62],.055,t,[e*.372,.405,.09],[.03,0,0],.016),g4(r,[.725,.42,.17],.065,t,[e*.372,.6,-.235],[-.2,0,0],.022),g4(r,[.15,.4,.74],.04,t,[e*.765,.335,.02]),r.add(p4(new Sc(.088,.088,.75,J(24,8)),`y`),t,[e*.772,.545,.02],[Math.PI/2,0,0]);for(let t of[-.33,.33])v4(r,.026,.018,.14,n,[e*.74,.07,t])}return g4(r,[1.62,.62,.15],.06,t,[0,.5,-.33],[-.12,0,0]),r.rod(.007,1.46,K(`#3b3a30`),[0,.335,.352],[0,0,Math.PI/2],8),r.solid([1.72,.43,.78],[0,.265,.02]).solid([1.6,.4,.2],[0,.62,-.3],[-.14,0,0]).solid([.18,.2,.75],[-.77,.535,.02]).solid([.18,.2,.75],[.77,.535,.02]).build()},armchair:function(e){let t=f4(_4[e]??_4.rust),n=d4(`walnut`),r=new Y;g4(r,[.66,.2,.64],.03,t,[0,.26,.02]),g4(r,[.52,.15,.58],.055,t,[0,.42,.08],[.04,0,0],.018),g4(r,[.6,.66,.16],.07,t,[0,.62,-.27],[-.2,0,0],.02);for(let e of[-1,1])g4(r,[.12,.3,.6],.045,t,[e*.33,.45,.04],[0,0,e*-.04],.008),g4(r,[.09,.4,.27],.04,t,[e*.31,.72,-.2],[-.2,e*-.18,0]),r.add(p4(new Sc(.068,.068,.6,J(20,8)),`y`),t,[e*.345,.6,.05],[Math.PI/2,0,0]),v4(r,.024,.015,.17,n,[e*.28,.085,.29],[-.08,0,e*.08]),v4(r,.022,.015,.17,n,[e*.27,.085,-.25],[.14,0,e*.08]);return r.solid([.8,.44,.7],[0,.265,.02]).solid([.62,.52,.18],[0,.68,-.27],[-.2,0,0]).solid([.14,.2,.62],[-.345,.57,.05]).solid([.14,.2,.62],[.345,.57,.05]).build()},bookcase:function(e){let t=d4(e===`white`?`white`:`pine`),n=new Y,[r,i,a,o]=[.82,1.72,.28,.02];for(let e of[-1,1])h4(n,[o,i-.02,a],t,[e*(r/2-o/2),(i-.02)/2,0]),n.solid([o,i-.02,a],[e*(r/2-o/2),(i-.02)/2,0]);for(let e of[.085,.45,.78,1.1,1.41])h4(n,[r-o*2,o,a-.012],t,[0,e-o/2,.002]),n.solid([r-o*2,o,a-.012],[0,e-o/2,.002]);return h4(n,[r+.03,.024,a+.012],t,[0,i-.012,.006]),n.solid([r+.03,.024,a+.012],[0,i-.012,.006]),h4(n,[r-o*2,.065,.016],t,[0,.0325,a/2-.022]),h4(n,[r-o*2,.045,.014],t,[0,i-.045,a/2-.014]),h4(n,[r-.01,i-.06,.006],t,[0,i/2,-a/2+.004]),n.solid([r-.01,i-.06,.008],[0,i/2,-a/2+.004]),n.build()},chest:e=>y4(3,e),cabinet:e=>y4(1,e),wardrobe:function(){let e=d4(`walnut`),t=q(`#9a7f49`,.36,.8,.8),n=new Y,[r,i]=[.92,.5];h4(n,[r,1.62,i],e,[0,.95,0]),h4(n,[r+.03,.1,i+.02],e,[0,.1,.004]),h4(n,[r+.03,.03,i+.03],e,[0,1.77,.006]),h4(n,[r+.06,.03,i+.05],e,[0,1.8,.01]);let a=new Sc(1.35,1.35,.03,J(24,8),1,!1,-.33,.66);a.rotateX(Math.PI/2),a.scale(1,1,1),n.add(p4(a,`x`),e,[0,1.875-1.35,.225]);for(let a of[-1,1]){let o=a*.222;h4(n,[.425,1.48,.018],e,[o,.95,i/2+.009]);for(let t of[-1,1])h4(n,[.06,1.48,.012],e,[o+t*.18,.95,i/2+.022]);for(let t of[.25,.94,1.65])h4(n,[.31,t===.94?.07:.08,.012],e,[o,t,i/2+.022]);n.ball([.013,.013,.013],t,[a*.036,.98,i/2+.046],void 0,14),n.rod(.006,.024,t,[a*.036,.98,i/2+.034],[Math.PI/2,0,0],8);for(let t of[-i/2+.04,i/2-.03])h4(n,[.05,.05,.05],e,[a*(r/2-.03),.025,t])}return n.box([.004,1.48,.004],K(`#1c120c`),[0,.95,i/2+.019]),n.solid([.98,1.815,.55],[0,.9075,.01]).build()},diningTable:function(){let e=d4(`pine`),t=new Y;for(let n of[-.253,0,.253])h4(t,[1.25,.028,.252],e,[0,.736,n]);for(let n of[-.3,.3])h4(t,[1.04,.09,.02],e,[0,.675,n]);for(let n of[-.53,.53])h4(t,[.02,.09,.58],e,[n,.675,0]);t.solid([1.25,.03,.76],[0,.735,0]);for(let n of[-.54,.54])for(let r of[-.31,.31])h4(t,[.06,.16,.06],e,[n,.642,r]),v4(t,.028,.018,.56,e,[n,.28,r]),t.solid([.05,.72,.05],[n,.36,r]);return t.build()},chair:function(e){let t=d4(e===`painted`?`painted`:`pine`),n=new Y;g4(n,[.42,.032,.4],.014,t,[0,.446,.02]);for(let e of[-1,1])v4(n,.019,.013,.44,t,[e*.17,.22,.17],[-.05,0,e*.05]),v4(n,.019,.013,.44,t,[e*.165,.22,-.15],[.07,0,e*.05]),v4(n,.012,.016,.44,t,[e*.175,.675,-.185],[-.13,0,e*-.03]),n.rod(.009,.32,t,[e*.176,.19,.01],[Math.PI/2,0,0],8);for(let e of[-.105,-.035,.035,.105])n.rod(.0075,.4,t,[e,.65,-.183],[-.13,0,0],8);g4(n,[.41,.075,.022],.01,t,[0,.862,-.212],[-.13,0,0]),n.rod(.009,.34,t,[0,.21,.01],[0,0,Math.PI/2],8),n.solid([.42,.034,.4],[0,.446,.02]).solid([.41,.44,.03],[0,.68,-.187],[-.13,0,0]);for(let e of[-.175,.175])for(let t of[-.155,.175])n.solid([.036,.43,.036],[e,.215,t]);return n.build()},coffeeTable:function(){let e=d4(`teak`),t=new Y;g4(t,[.98,.024,.5],.011,e,[0,.396,0]),h4(t,[.8,.014,.34],e,[0,.16,0]);for(let n of[-.42,.42])for(let r of[-.19,.19])v4(t,.02,.011,.39,e,[n,.195,r],[r>0?-.07:.07,0,n>0?.07:-.07]),t.solid([.04,.38,.04],[n,.19,r]);return t.solid([.98,.026,.5],[0,.396,0]).solid([.8,.014,.34],[0,.16,0]).build()},floorLamp:function(){let e=q(`#8d7443`,.38,.75,.7),t=f4(`#c9b88f`);t.side=2;let n=new Y;n.turned([[0,.042],[.03,.04],[.045,.026],[.14,.02],[.152,.01],[.152,0]],e,[0,0,0]),n.rod(.0105,1.26,e,[0,.66,0],void 0,14);for(let t of[.42,.98])n.ball([.021,.014,.021],e,[0,t,0],void 0,16);n.add(p4(new Sc(.125,.205,.27,J(36,10),1,!0),`y`),t,[0,1.405,0]);let r=K(`#8f7a4c`);for(let[e,t]of[[.205,1.27],[.125,1.54]])n.add(new nd(e,.004,J(6,4),J(40,10)),r,[0,t,0],[Math.PI/2,0,0]);return n.ball([.03,.04,.03],q(`#d8d4c8`,.2),[0,1.35,0],void 0,14),n.solid([.27,.03,.27],[0,.015,0]).solid([.03,1.25,.03],[0,.65,0]).solid([.31,.27,.31],[0,1.405,0]).build()},longcase:function(){let e=d4(`mahogany`),t=q(`#b0904e`,.3,.85,1),n=new Y;h4(n,[.46,.4,.25],e,[0,.24,0]),h4(n,[.49,.06,.28],e,[0,.03,0]),h4(n,[.48,.03,.27],e,[0,.45,0]),h4(n,[.33,.9,.2],e,[0,.91,0]),h4(n,[.23,.76,.014],e,[0,.91,.107]),h4(n,[.47,.03,.27],e,[0,1.37,0]),h4(n,[.42,.48,.23],e,[0,1.62,0]),h4(n,[.48,.035,.28],e,[0,1.875,0]);for(let t of[-1,1])h4(n,[.21,.035,.03],e,[t*.115,1.915,.11],[0,0,t*-.18]),n.rod(.014,.46,e,[t*.195,1.62,.112],void 0,10);n.ball([.022,.028,.022],t,[0,1.945,.11],void 0,16),n.box([.13,.5,.004],K(`#17100c`,.4),[0,.97,.115]),n.rod(.004,.36,t,[0,1.02,.119],void 0,6),n.add(new Sc(.043,.043,.008,J(28,8)),t,[.006,.81,.121],[Math.PI/2,0,0]);let r=new pd({map:m2(`longcase-dial`,()=>u2(c2(512,512,e=>{e.fillStyle=`#cbbd95`,e.fillRect(0,0,512,512),e.fillStyle=`#8d7340`;for(let[t,n]of[[52,52],[460,52],[52,460],[460,460]])for(let r=0;r<7;r++)e.beginPath(),e.ellipse(t+Math.cos(r)*18,n+Math.sin(r)*18,15,7,r,0,Math.PI*2),e.fill();e.fillStyle=`#e3dcc4`,e.beginPath(),e.arc(256,256,214,0,Math.PI*2),e.fill(),e.strokeStyle=`#2c241a`,e.lineWidth=3;for(let t of[212,196])e.beginPath(),e.arc(256,256,t,0,Math.PI*2),e.stroke();e.fillStyle=`#2c241a`,e.font=`bold 42px Georgia, serif`,e.textAlign=`center`,e.textBaseline=`middle`,[`XII`,`I`,`II`,`III`,`IIII`,`V`,`VI`,`VII`,`VIII`,`IX`,`X`,`XI`].forEach((t,n)=>{e.save(),e.translate(256,256),e.rotate(n/12*Math.PI*2),e.fillText(t,0,-168),e.restore()}),e.lineCap=`round`;for(let[t,n,r]of[[7.33/12,96,11],[20/60,150,7]])e.lineWidth=r,e.beginPath(),e.moveTo(256,256),e.lineTo(256+Math.sin(t*Math.PI*2)*n,256-Math.cos(t*Math.PI*2)*n),e.stroke();f2(e,Z(223),2600,.08)}))),roughness:.4});n.add(new Eu(.29,.29),r,[0,1.61,.1165]);for(let t of[-1,1])h4(n,[.02,.33,.012],e,[t*.155,1.61,.121]),h4(n,[.33,.02,.012],e,[0,1.61+t*.155,.121]);return n.solid([.48,1.9,.27],[0,.95,0]).build()},television:function(){let e=d4(`teak`),t=q(`#26221f`,.5,0,.4),n=q(`#8e8a80`,.35,.7,.8),r=new Y;g4(r,[.56,.42,.34],.018,e,[0,.25,.03]),r.box([.4,.3,.09],t,[0,.25,-.17]),r.box([.53,.385,.01],t,[0,.25,.2]);let i=new td(1,J(28,8),J(18,6),0,Math.PI*2,0,Math.PI/2);i.rotateX(Math.PI/2),i.scale(.188,.152,.022),i.computeVertexNormals(),r.add(i,q(`#39413c`,.1,.1,1.1),[-.058,.25,.204]);for(let e of[.35,.285])r.add(new Sc(.018,.021,.022,J(20,8)),n,[.2,e,.214],[Math.PI/2,0,0]);for(let e=0;e<6;e++)r.box([.07,.004,.004],n,[.2,.13+e*.016,.206]);for(let e of[-.23,.23])for(let n of[-.08,.14])v4(r,.014,.01,.042,t,[e,.021,n]);return r.solid([.56,.42,.36],[0,.25,.025]).solid([.4,.3,.09],[0,.25,-.17]).solid([.48,.05,.25],[0,.025,.03]).build()},mattress:function(){let e=new Y,t=Z(71),[n,r,i]=[.92,1.88,.2],a=new pd({map:m2(`ticking`,s4),roughness:.96});e.add(p4(new S2(n,i,r,J(6,1),.055),`x`),a,[0,i/2,0]);let o=new td(1,J(40,12),J(28,8)),s=o.getAttribute(`position`),c=(e,t)=>Math.sign(e)*Math.abs(e)**t;for(let e=0;e<s.count;e++){let t=c(s.getX(e),.62),n=c(s.getZ(e),.62),r=.42*Math.exp(-(t*t*4+n*n*5));s.setXYZ(e,t*.33,(s.getY(e)-(s.getY(e)>0?r:0))*.075,n*.21)}o.computeVertexNormals(),e.add(o,K(`#c9c4b4`,.95),[.02,i+.055,-r/2+.27],[0,.12,0]);let l=new Eu(1.46,1.1,J(90,24),J(70,18));l.rotateX(-Math.PI/2);let u=l.getAttribute(`position`),d=new Float32Array(u.count*2),f=Array.from({length:6},()=>({x:Q(t,-9,9),z:Q(t,4,15),phase:t()*6.3,height:Q(t,.003,.009)})),p=n/2+.012;for(let e=0;e<u.count;e++){let t=u.getX(e),n=u.getZ(e);d.set([t,n],e*2);let r=Math.max(0,Math.abs(t)-p),a=f.reduce((e,r)=>e+r.height*(1+Math.sin(t*r.x+n*r.z+r.phase)),0),o=.05*Math.exp(-(((n+.5)/.06)**2)),s=Math.sin(n*17+t*2)*.014*Math.min(1,r*8);u.setXYZ(e,Math.sign(t)*(Math.min(Math.abs(t),p)+r*.16+s+(r>0?a*.4:0)),Math.max(.006,i+.012-r+(r>0?0:a+o)),n+Math.sin(t*3.1)*.05)}return l.setAttribute(`uv`,new Ta(d,2)),l.computeVertexNormals(),e.add(l,new pd({map:m2(`blanket`,c4),roughness:1,side:2}),[0,0,.34]),e.solid([n,i+.012,r],[0,(i+.012)/2,0]).build()},rug:function(e){let[t,n,r,i]=b4[e]??b4.red,a=m2(`rug-${e}`,()=>u2(c2(768,1152,e=>{let a=Z(229);e.fillStyle=i,e.fillRect(0,0,768,1152);let o=(t,n)=>{e.fillStyle=n,e.fillRect(t,t,768-t*2,1152-t*2)};o(18,r),o(26,n),o(98,r),o(106,t);let s=(t,a,o,s)=>{for(let n=0;n<8;n++){let c=s+n/8*Math.PI*2;e.fillStyle=n%2?r:i,e.beginPath(),e.ellipse(t+Math.cos(c)*o*.55,a+Math.sin(c)*o*.55,o*.46,o*.17,c,0,Math.PI*2),e.fill()}e.fillStyle=n,e.beginPath(),e.arc(t,a,o*.26,0,Math.PI*2),e.fill()};for(let e=0;e<15;e++)s(62,62+e*73.4,25,0),s(706,62+e*73.4,25,0);for(let e=1;e<9;e++)s(62+e*71.6,62,25,0),s(62+e*71.6,1090,25,0);for(let[a,o]of[[320,150],[576,210],[832,150]]){for(let s=0;s<4;s++){e.fillStyle=[r,n,t,i][s];let c=o*(1-s*.2);e.beginPath();for(let t=0;t<8;t++){let n=t/8*Math.PI*2+Math.PI/8;e.lineTo(384+Math.cos(n)*c,a+Math.sin(n)*c*.86)}e.fill()}s(384,a,o*.36,.2)}for(let e of[176,592])for(let t=0;t<9;t++)s(e+(t%2?24:-24),190+t*97,30,t);for(let t=0;t<1152;t+=3)e.fillStyle=`rgba(${a()<.5?`0,0,0`:`255,240,214`},${a()*.09})`,e.fillRect(0,t,768,2);e.fillStyle=`rgba(190,170,140,0.13)`,e.beginPath(),e.ellipse(420,640,210,380,.2,0,Math.PI*2),e.fill(),f2(e,a,26e3,.17)}))),o=new Y,[s,c,l]=[1.35,2.02,.011],u=new Eu(s,c);u.rotateX(-Math.PI/2),o.add(u,new pd({map:a,roughness:1}),[0,l,0]);let d=K(`#6b6252`,1);o.box([s,l-.001,c],d,[0,l/2-5e-4,0]);let f=new pd({map:m2(`fringe`,()=>l2(c2(64,32,e=>{e.clearRect(0,0,64,32),e.fillStyle=`#b8ab8c`;for(let t=0;t<8;t++)e.fillRect(t*8+1,0,4.5,32)}),[.064,1])),roughness:1,alphaTest:.5,side:2});for(let e of[-1,1]){let t=new Eu(s,.04);t.rotateX(-Math.PI/2);let n=t.getAttribute(`position`),r=t.getAttribute(`uv`);for(let e=0;e<n.count;e++)r.setXY(e,n.getX(e),.5);o.add(t,f,[0,.004,e*(c/2+.02)],[e*.12,0,0])}return o.solid([s,l,c+.04],[0,l/2,0]).build()}};function S4(e){for(let t of e.children)t.geometry.rotateX(-Math.PI/2);for(let t of e.userData.solids)for(let e=0;e<t.length;e+=3){let n=t[e+1];t[e+1]=t[e+2],t[e+2]=-n}return e}var C4=(e,t,n,r)=>m2(e,()=>u2(c2(t,n,r))),w4={red:{cover:`#7d342c`,ink:`#d9bd7a`,title:`THE LONG FIELD`,by:`M. ORRELL`},green:{cover:`#41543f`,ink:`#d8cfa6`,title:`BRITISH MOTHS`,by:`H. J. PELL`},navy:{cover:`#2f3a50`,ink:`#cdbf95`,title:`TIDE TABLES`,by:`1978`},cream:{cover:`#c3b593`,ink:`#5b4632`,title:`PLAIN COOKING`,by:`E. MARSH`}},T4={brass:{ground:`#8a4c34`,ink:`#e4d3a4`,title:`BRASS AT THE BATHS`,under:`Colliery Band`},piano:{ground:`#3f4d57`,ink:`#d8d2be`,title:`NOCTURNES`,under:`for piano`},choir:{ground:`#6b6a4c`,ink:`#e6dcbb`,title:`EVENSONG`,under:`Cathedral Choir`}};function E4(e,t,n,r,i,a=0){let o=new Y;for(let i of[-1,1])h4(o,[e,.02,n],r,[0,.01,i*(t/2-n/2)]),h4(o,[n,.02,t-n*2],r,[i*(e/2-n/2),.01,0]);o.box([e-n,.006,t-n],K(`#6b5a43`,1),[0,.004,0]);let[s,c]=[e-n*2,t-n*2];return a&&o.add(new Eu(s,c),K(`#cfc7b2`,.95),[0,.0085,0],[-Math.PI/2,0,0]),o.add(new Eu(s-a*2,c-a*2),i,[0,.0095,0],[-Math.PI/2,0,0]),o.build()}var e3={mug:function(e){let t=q({blue:`#4f6a80`,white:`#d8d3c5`,stripe:`#d8d0bc`}[e]??`#4f6a80`,.28,0,.45);t.side=2;let n=new Y;if(n.turned([[0,.005],[.03,.006],[.036,.012],[.0368,.05],[.0375,.09],[.0395,.092],[.0412,.0895],[.0405,.05],[.0395,.01],[.036,.001],[0,0]],t,[0,0,0]),n.add(lv([[.039,.074,0],[.056,.076,0],[.066,.056,0],[.06,.032,0],[.0395,.022,0]],.0052,28,10),t),e===`stripe`)for(let[e,t,r]of[[.066,.016,`#7a5140`],[.036,.007,`#4c6470`]])n.add(new Sc(.0414,.0408,t,J(32,9),1,!0),q(r,.3,0,.4),[0,e,0]);return n.add(new Sc(.0368,.0368,.001,J(24,8)),K(`#3a2516`,.4),[0,.014,0]),n.build()},book:function(e){let{cover:t,ink:n,title:r,by:i}=w4[e]??w4.red,[a,o,s]=[.142,.034,.212],c=(r,i,a,o)=>new pd({map:C4(`book-${e}-${r}`,i,a,e=>{e.fillStyle=t,e.fillRect(0,0,i,a),e.fillStyle=n,e.strokeStyle=n,e.textAlign=`center`,o(e),f2(e,Z(311),i*8,.12)}),roughness:.82}),l=c(`front`,284,424,e=>{e.lineWidth=2.5,e.strokeRect(22,22,240,380),e.font=`bold 30px Georgia, serif`,r.split(` `).forEach((t,n,r)=>e.fillText(t,142,150+(n-(r.length-1)/2)*38)),e.font=`19px Georgia, serif`,e.fillText(i,142,350)}),u=c(`spine`,424,68,e=>{e.fillRect(20,6,3,56),e.fillRect(401,6,3,56),e.font=`bold 26px Georgia, serif`,e.textBaseline=`middle`,e.fillText(r,190,35),e.font=`15px Georgia, serif`,e.fillText(i,356,35)}),d=new pd({color:t,roughness:.85}),f=K(`#cdc2a4`,.95),p=new Y;p.box([a-.008,o-.007,s-.008],f,[.002,o/2,0]),p.box([a,.0032,s],d,[0,.0016,0]),p.box([a,.0032,s],d,[0,o-.0017,0]),p.box([.0034,o,s],d,[-a/2+.0017,o/2,0]);let m=new Eu(a,s);p.add(m,l,[0,o+1e-4,0],[-Math.PI/2,0,0]);let h=new Eu(s,o);return h.rotateY(-Math.PI/2),p.add(h,u,[-a/2-1e-4,o/2,0]),p.build()},gnome:function(e){let t=q({red:`#8d3429`,blue:`#3f5778`,green:`#4c6340`}[e]??`#8d3429`,.55,0,.3),n=q({red:`#4a607a`,blue:`#7e5a34`,green:`#8a4032`}[e]??`#4a607a`,.6,0,.25),r=q(`#c4977a`,.6,0,.25),i=q(`#c9c4b7`,.75,0,.2),a=q(`#332a23`,.6,0,.3),o=new Y;o.turned([[0,0],[.06,0],[.063,.008],[.055,.016],[0,.018]],K(`#5b6446`,.9),[0,0,0]);for(let e of[-1,1])o.ball([.02,.0155,.03],a,[e*.023,.026,.012],[0,e*.2,0],18),o.ball([.0165,.036,.0165],n,[e*.049,.102,.008],[-.35,0,e*.35],18),o.ball([.0115,.0115,.0115],r,[e*.046,.075,.03],void 0,14);o.turned([[0,.03],[.046,.03],[.051,.05],[.049,.08],[.038,.116],[.024,.135],[0,.14]],n,[0,0,0]),o.add(new nd(.0495,.0045,J(8,4),J(32,9)),a,[0,.068,0],[Math.PI/2,0,0]),o.box([.014,.012,.004],q(`#b0904e`,.35,.8,.8),[0,.068,.053]),o.ball([.031,.031,.029],r,[0,.152,.002],void 0,22),o.ball([.03,.036,.018],i,[0,.128,.022],[.15,0,0],22),o.ball([.0075,.0065,.008],r,[0,.155,.034],void 0,14);for(let e of[-1,1])o.ball([.0027,.0032,.0024],a,[e*.0112,.163,.0265],void 0,10),o.ball([.012,.0045,.006],i,[e*.0095,.147,.033],[0,0,e*-.3],12);return o.turned([[.036,.166],[.0345,.174],[.025,.2],[.013,.232],[.004,.254],[0,.257]],t,[0,0,-.002]),o.add(new nd(.034,.0045,J(8,4),J(28,9)),t,[0,.168,-.002],[Math.PI/2,0,0]),S4(o.build())},bottle:function(){let e=q(`#a9bdc0`,.12,0,.9);e.transparent=!0,e.opacity=.62;let t=new pd({roughness:.6,map:C4(`water-label`,512,128,e=>{e.fillStyle=`#d5d9d0`,e.fillRect(0,0,512,128),e.fillStyle=`#4c7284`;for(let t of[0,256])e.beginPath(),e.moveTo(t,96),e.lineTo(t+70,40),e.lineTo(t+112,74),e.lineTo(t+158,28),e.lineTo(t+256,96),e.fill();e.fillStyle=`#2d4654`,e.font=`bold 30px Helvetica, Arial, sans-serif`,e.textAlign=`center`,e.fillText(`STILL WATER`,128,121,230),e.fillText(`STILL WATER`,384,121,230)})}),n=new Y;return n.turned([[0,.004],[.03,0],[.037,.008],[.038,.05],[.0365,.056],[.038,.062],[.038,.16],[.036,.18],[.026,.212],[.0145,.232],[.0135,.246],[0,.247]],e,[0,0,0]),n.add(new Sc(.0384,.0384,.062,J(36,9),1,!0),t,[0,.112,0]),n.rod(.0155,.018,q(`#4c7284`,.5,0,.4),[0,.249,0],void 0,24),S4(n.build())},vase:function(e){let t=q(e===`white`?`#d3cdbd`:`#40597a`,.2,0,.65);t.side=2;let n=new Y;n.turned([[0,.004],[.034,0],[.04,.008],[.058,.05],[.068,.1],[.062,.145],[.038,.185],[.027,.21],[.03,.232],[.041,.25],[.0375,.2495],[.026,.232],[.023,.21],[0,.19]],t,[0,0,0]);let r=q(e===`white`?`#40597a`:`#cfc7b0`,.3,0,.5);for(let[e,t]of[[.0672,.115],[.064,.072],[.0285,.205]])n.add(new nd(e,.0016,J(6,4),J(44,9)),r,[0,t,0],[Math.PI/2,0,0]);return S4(n.build())},plant:function(){let e=K(`#94583c`,.95),t=K(`#3a2c22`,1),n=K(`#6d5434`,.95),r=K(`#7f6539`,.95);r.side=2;let i=new Y;i.turned([[0,0],[.052,0],[.072,.118],[.08,.119],[.083,.148],[.074,.149],[.07,.13],[0,.13]],e,[0,0,0]),i.add(new Sc(.071,.071,.004,J(24,8)),t,[0,.133,0]);let a=Z(331);for(let e=0;e<9;e++){let t=e/9*Math.PI*2+Q(a,-.3,.3),o=Q(a,.05,.11),s=Q(a,.17,.29),c=Q(a,.02,.09),[l,u]=[Math.cos(t),Math.sin(t)];i.add(lv([[l*.012,.132,u*.012],[l*o*.45,.132+s*.7,u*o*.45],[l*o,.132+s,u*o],[l*(o+.03),.132+s-c,u*(o+.03)]],.0021,14,5),n);for(let[e,n]of[[.62,.042],[1,.055]]){let d=new Eu(n*.42,n,J(4,1),J(6,2)),f=d.getAttribute(`position`);for(let e=0;e<f.count;e++){let[t,r]=[f.getX(e),f.getY(e)],i=r/n+.5;f.setXYZ(e,t*Math.sin(Math.PI*Math.min(.97,i+.06))*1.2,r-n/2,Math.abs(t)*.7+Math.sin(i*4)*.007)}d.computeVertexNormals();let p=e===1?o+.03:o*.5;i.add(d,r,[l*p,.132+(e===1?s-c:s*.72),u*p],[.35,-t+Math.PI/2+Q(a,-.5,.5),0])}}return S4(i.solid([.15,.15,.15],[0,.075,0]).solid([.17,.26,.17],[0,.28,0]).build())},tableLamp:function(e){let t=e===`brass`?q(`#93783f`,.32,.8,.8):q(`#4c6353`,.25,0,.6),n=q(`#93783f`,.32,.8,.8),r=f4(e===`brass`?`#b7a583`:`#cbbd99`);r.side=2;let i=new Y;i.turned([[0,0],[.062,0],[.064,.01],[.05,.018],[.03,.03],[.05,.07],[.056,.1],[.046,.14],[.02,.175],[.012,.19],[0,.192]],t,[0,0,0]),i.rod(.006,.1,n,[0,.23,0],void 0,10),i.rod(.0135,.04,K(`#d8d2c2`,.5),[0,.262,0],void 0,14),i.ball([.024,.032,.024],q(`#d8d4c8`,.2),[0,.305,0],void 0,14),i.add(new Sc(.076,.13,.165,J(40,10),1,!0),r,[0,.348,0]);let a=K(`#7d6a43`);return i.add(new nd(.13,.0024,J(6,4),J(44,10)),a,[0,.2655,0],[Math.PI/2,0,0]),i.add(new nd(.076,.0024,J(6,4),J(36,10)),a,[0,.4305,0],[Math.PI/2,0,0]),S4(i.solid([.12,.19,.12],[0,.095,0]).solid([.2,.17,.2],[0,.348,0]).build())},globe:function(){let e=C4(`globe`,1024,512,e=>{let t=Z(337);e.fillStyle=`#8a9d98`,e.fillRect(0,0,1024,512);let n=(n,r)=>{e.fillStyle=n;for(let[n,i,a,o]of r){e.beginPath();for(let r=0;r<=22;r++){let s=r/22*Math.PI*2,c=1+Math.sin(r*2.7+n)*.13+Q(t,-.06,.06);e.lineTo(n+Math.cos(s)*a*c,i+Math.sin(s)*o*c)}e.fill()}};n(`#b59a66`,[[190,130,92,46],[225,175,52,38],[250,215,20,22],[170,92,60,24],[330,74,34,26]]),n(`#a88d5d`,[[306,290,42,48],[300,350,24,54],[322,270,34,26]]),n(`#b3a071`,[[530,232,62,44],[556,300,40,62],[590,236,30,26]]),n(`#a5906a`,[[545,128,52,28],[500,118,10,16]]),n(`#b89c68`,[[700,122,130,52],[780,160,80,40],[706,200,24,34],[800,214,22,26],[640,180,36,24]]),n(`#b08a5a`,[[868,338,50,30],[846,268,30,9]]),n(`#c9c3ae`,[[512,505,540,22]]),e.strokeStyle=`rgba(60,54,40,0.3)`,e.lineWidth=1;for(let t=0;t<=1024;t+=1024/24)e.strokeRect(t,-1,.1,514);for(let t=0;t<=512;t+=512/12)e.strokeRect(-1,t,1026,.1);e.fillStyle=`rgba(112,78,34,0.12)`,e.fillRect(0,0,1024,512),f2(e,t,7e3,.1)}),t=q(`#ffffff`,.45,0,.3);t.map=e;let n=d4(`walnut`),r=q(`#a08447`,.3,.85,.9),i=new Y;i.turned([[0,.03],[.02,.03],[.032,.022],[.078,.016],[.084,.008],[.082,0],[0,0]],n,[0,0,0]),i.rod(.011,.05,n,[0,.05,0],void 0,14);let a=[0,.215,0],o=new td(.121,J(48,14),J(32,10));return i.add(o,t,a,[0,2.2,-.41]),i.add(new nd(.132,.0042,J(8,4),J(44,12),Math.PI),r,a,[0,0,Math.PI/2+Math.PI-.41]),i.rod(.0035,.276,r,a,[0,0,-.41],8),S4(i.solid([.13,.08,.13],[0,.04,0]).solid([.19,.2,.19],a).build())},radio:function(e){let t=q(e===`cream`?`#c3b897`:`#7e3a2f`,.45,0,.45),n=q(`#26221e`,.6,0,.3),r=q(`#a39d8f`,.35,.8,.8),i=new Y;g4(i,[.25,.145,.068],.014,t,[0,.076,0]);let a=C4(`radio-grille`,256,256,e=>{e.fillStyle=`#8d8776`,e.fillRect(0,0,256,256),e.fillStyle=`#211d19`;for(let t=6;t<256;t+=13)for(let n=6;n<256;n+=13)e.fillRect(t,n,7,7)});i.add(new Eu(.108,.108),new pd({map:a,roughness:.5,metalness:.4}),[-.058,.076,.0345]);let o=C4(`radio-dial`,384,160,e=>{e.fillStyle=`#d6cba8`,e.fillRect(0,0,384,160),e.fillStyle=`#2b251d`,e.font=`24px Helvetica, Arial, sans-serif`,[`FM 88`,`92`,`96`,`100`,`104`].forEach((t,n)=>e.fillText(t,14+n*76+(n?14:0),50)),[`MW 6`,`8`,`10`,`12`,`16`].forEach((t,n)=>e.fillText(t,14+n*76+(n?14:0),132)),e.fillRect(14,78,356,3),e.fillStyle=`#a63c2c`,e.fillRect(206,12,5,136)});i.add(new Eu(.096,.04),new pd({map:o,roughness:.35}),[.062,.11,.0345]);for(let e of[.034,.09])i.add(new Sc(.0145,.0155,.014,J(24,8)),r,[e,.052,.04],[Math.PI/2,0,0]);return i.add(lv([[-.105,.138,0],[-.1,.163,0],[0,.169,0],[.1,.163,0],[.105,.138,0]],.0052,30,8),n),i.rod(.0022,.2,r,[.02,.153,-.03],[0,0,Math.PI/2+.02],6),S4(i.build())},record:function(e){let{ground:t,ink:n,title:r,under:i}=T4[e]??T4.brass,a=C4(`sleeve-${e}`,640,640,a=>{let o=Z(347+e.length);if(a.fillStyle=t,a.fillRect(0,0,640,640),a.fillStyle=n,e===`brass`){a.strokeStyle=n;for(let e=0;e<6;e++)a.lineWidth=20-e*2,a.globalAlpha=.85-e*.1,a.beginPath(),a.arc(320,400,46+e*34,Math.PI*1.08,Math.PI*1.92),a.stroke();a.globalAlpha=1}else if(e===`piano`){for(let e=0;e<14;e++)a.fillRect(40+e*40,250,36,300);a.fillStyle=`#262a2e`;for(let e of[0,1,3,4,5,7,8,10,11,12])a.fillRect(66+e*40,250,24,180)}else for(let e=0;e<5;e++){let t=90+e*115,n=210-Math.abs(e-2)*42;a.beginPath(),a.moveTo(t-38,560),a.lineTo(t-38,560-n),a.quadraticCurveTo(t-34,510-n-26,t,490-n-26),a.quadraticCurveTo(t+34,510-n-26,t+38,560-n),a.lineTo(t+38,560),a.fill()}a.fillStyle=n,a.textAlign=`center`,a.font=`bold 48px Georgia, serif`,a.fillText(r,320,104,560),a.font=`italic 32px Georgia, serif`,a.fillText(i,320,156,540),a.strokeStyle=`rgba(240,226,196,0.14)`,a.lineWidth=9,a.beginPath(),a.arc(322,318,286,0,Math.PI*2),a.stroke(),f2(a,o,7e3,.12)}),o=new Y;return o.box([.315,.004,.315],K(t,.8),[0,.0022,0]),o.add(new Eu(.315,.315),new pd({map:a,roughness:.6}),[0,.0044,0],[-Math.PI/2,0,0]),o.add(new Sc(.15,.15,.002,J(48,12)),q(`#17171a`,.3,0,.6),[.012,.0022,0]),o.build()},recordPlayer:function(){let e=d4(`teak`),t=q(`#34312d`,.45,0,.4),n=q(`#a8a294`,.28,.85,.9),r=new Y;h4(r,[.43,.085,.35],e,[0,.055,0]);for(let e of[-.18,.18])for(let n of[-.14,.14])r.rod(.014,.014,t,[e,.007,n],void 0,12);r.box([.41,.004,.33],t,[0,.0985,0]),r.add(new Sc(.148,.148,.012,J(56,12)),n,[-.045,.108,0]);let i=C4(`grooves`,512,512,e=>{e.fillStyle=`#151517`,e.fillRect(0,0,512,512);for(let t=88;t<250;t+=2.4)e.strokeStyle=`rgba(160,160,170,${t%26<3?.22:.08})`,e.lineWidth=1,e.beginPath(),e.arc(256,256,t,0,Math.PI*2),e.stroke();e.fillStyle=`#9a4636`,e.beginPath(),e.arc(256,256,80,0,Math.PI*2),e.fill(),e.fillStyle=`#e0d2ab`,e.font=`bold 20px Georgia, serif`,e.textAlign=`center`,e.fillText(`SIDE TWO`,256,226)}),a=q(`#ffffff`,.3,0,.55);a.map=i,r.add(new Sc(.145,.145,.0018,J(56,12)),q(`#151517`,.3,0,.5),[-.045,.115,0]),r.add(new Eu(.29,.29).scale(.7071,.7071,1),a,[-.045,.1162,0],[-Math.PI/2,0,0]),r.rod(.003,.012,n,[-.045,.121,0],void 0,8),r.rod(.018,.03,n,[.16,.113,-.11],void 0,20),r.add(lv([[.16,.13,-.11],[.158,.131,.03],[.125,.128,.095],[.1,.122,.112]],.0036,24,8),n),r.box([.016,.009,.026],t,[.093,.121,.117],[0,-.7,0]);for(let e of[.07,.125])r.add(new Sc(.012,.013,.012,J(18,7)),n,[.184,.106,e]);return r.solid([.43,.1,.35],[0,.05,0]).solid([.21,.018,.21],[-.045,.108,0]).solid([.05,.036,.26],[.15,.118,0]).build()},kettle:function(){let e=q(`#9a978e`,.24,.92,1),t=q(`#24211e`,.5,0,.4),n=new Y;return n.turned([[0,0],[.074,0],[.081,.01],[.079,.05],[.066,.09],[.046,.115],[.03,.122],[0,.124]],e,[0,0,0]),n.add(new nd(.043,.0022,J(6,4),J(36,10)),e,[0,.1165,0],[Math.PI/2,0,0]),n.ball([.011,.01,.011],t,[0,.133,0],void 0,16),n.add(lv([[.066,.052,0],[.1,.07,0],[.122,.105,0]],.0125,20,12),e),n.add(lv([[-.052,.104,0],[-.062,.165,0],[0,.204,0],[.062,.165,0],[.052,.104,0]],.0052,40,8),e),n.add(lv([[-.04,.189,0],[0,.205,0],[.04,.189,0]],.0095,20,10),t),n.build()},cushion:function(e){let t=f4({mustard:`#a8843c`,check:`#9c5b4a`,green:`#66735a`}[e]??`#a8843c`);e===`check`&&(t.map=m2(`cushion-check`,()=>u2(c2(256,256,e=>{e.fillStyle=`#e6dcc4`,e.fillRect(0,0,256,256),e.fillStyle=`rgba(150,70,54,0.5)`;for(let t=0;t<4;t++)e.fillRect(t*64,0,32,256),e.fillRect(0,t*64,256,32);f2(e,Z(349),6e3,.13)}))),t.color.set(`#d8cdb6`));let n=new Y,r=new td(1,J(48,14),J(32,10)),i=r.getAttribute(`position`),a=r.getAttribute(`uv`),o=(e,t)=>Math.sign(e)*Math.abs(e)**t;for(let t=0;t<i.count;t++){let n=Math.atan2(i.getZ(t),i.getX(t)),r=Math.hypot(i.getX(t),i.getZ(t)),[s,c]=[Math.cos(n),Math.sin(n)],l=o(s,.36)*r,u=o(c,.36)*r,d=Math.min(Math.abs(l),Math.abs(u)),f=1-.07*(1-d)*r,p=1-.6*d**1.6;i.setXYZ(t,l*.18*f,i.getY(t)*.068*p+Math.sin(l*9+u*4)*.0016,u*.18*f),a.setXY(t,e===`check`?l*f*.49+.5:l*.18,e===`check`?u*f*.49+.5:u*.18)}return r.computeVertexNormals(),n.add(r,t,[0,.068,0]),n.solid([.2,.132,.2],[0,.068,0]).solid([.33,.034,.33],[0,.068,0]).build()},cone:function(){let e=q(`#b4532c`,.62,0,.25),t=q(`#cfcabd`,.4,0,.35),n=K(`#2b2825`,.9),r=new Y;g4(r,[.29,.03,.29],.008,n,[0,.015,0]);let i=e=>.112-(e-.03)/.42*.088;for(let[n,a,o]of[[.03,.15,e],[.15,.23,t],[.23,.3,e],[.3,.35,t],[.35,.45,e]])r.add(new Sc(i(a),i(n),a-n,J(32,9),1,!0),o,[0,(n+a)/2,0]);return r.add(new nd(.021,.004,J(8,4),J(24,8)),e,[0,.449,0],[Math.PI/2,0,0]),S4(r.build())},picture:function(e){let t=C4(`print-${e}`,640,480,t=>{let n=Z(353+e.length*3);if(e===`ship`){d2(t,3,e=>{let t=e.createLinearGradient(0,0,0,300);t.addColorStop(0,`#8d948c`),t.addColorStop(1,`#cdbf98`),e.fillStyle=t,e.fillRect(0,0,640,480);for(let t=0;t<16;t++)e.fillStyle=`rgba(${n()<.5?`226,214,178`:`92,98,96`},0.24)`,e.beginPath(),e.ellipse(n()*640,30+n()*170,Q(n,50,130),Q(n,12,34),0,0,Math.PI*2),e.fill();e.fillStyle=`#55685f`,e.fillRect(0,292,640,190)});for(let e=0;e<240;e++){let e=296+n()*184;t.strokeStyle=n()<.4?`rgba(214,212,188,0.36)`:`rgba(36,50,46,0.32)`,t.lineWidth=Q(n,1,3.4);let r=n()*640,i=Q(n,14,60)*((e-230)/180);t.beginPath(),t.moveTo(r,e),t.quadraticCurveTo(r+i/2,e-i*.13,r+i,e),t.stroke()}t.fillStyle=`#3b2a20`,t.beginPath(),t.moveTo(196,292),t.quadraticCurveTo(300,330,452,284),t.lineTo(430,332),t.lineTo(228,336),t.fill(),t.strokeStyle=`#3b2a20`,t.lineWidth=5;for(let[e,n]of[[254,110],[324,74],[392,118]]){t.beginPath(),t.moveTo(e,305),t.lineTo(e,n),t.stroke();for(let r=0;r<3;r++){let i=n+14+r*58,a=25+r*7;t.fillStyle=[`#d8cba6`,`#cbbd97`,`#bfae88`][r],t.beginPath(),t.moveTo(e-a,i),t.lineTo(e+a,i),t.quadraticCurveTo(e+a+15,i+27,e+a+4,i+50),t.lineTo(e-a+2,i+50),t.quadraticCurveTo(e-a+13,i+27,e-a,i),t.fill()}}}else if(e===`hills`){d2(t,2.4,e=>{let t=e.createLinearGradient(0,0,0,260);t.addColorStop(0,`#a5b3b3`),t.addColorStop(1,`#dcd3b8`),e.fillStyle=t,e.fillRect(0,0,640,480),[[`#8c9a97`,210,52],[`#7c8a72`,256,40],[`#7d8454`,306,34],[`#8d8244`,372,26]].forEach(([t,n,r],i)=>{e.fillStyle=t,e.beginPath(),e.moveTo(0,480);for(let t=0;t<=640;t+=16)e.lineTo(t,n-Math.sin(t*(.006+i*.0016)+i*2.1)*r-Math.sin(t*.021+i)*7);e.lineTo(640,480),e.fill()})}),t.strokeStyle=`rgba(78,70,52,0.7)`,t.lineWidth=2.4;for(let e=0;e<5;e++){t.beginPath();for(let n=0;n<=640;n+=20)t.lineTo(n,330+e*32+Math.sin(n*.01+e*1.4)*18);t.stroke()}for(let e=0;e<20;e++)t.fillStyle=`#d9d2bd`,t.beginPath(),t.ellipse(40+n()*560,350+n()*100,5,3.4,0,0,Math.PI*2),t.fill()}else{t.fillStyle=`#5b5347`,t.fillRect(0,0,640,480),d2(t,4,e=>{e.fillStyle=`rgba(120,108,84,0.7)`,e.fillRect(0,0,640,480),e.fillStyle=`rgba(44,36,28,0.7)`,e.fillRect(0,372,640,108)}),t.fillStyle=`#a9a08a`,t.beginPath(),t.moveTo(268,268),t.quadraticCurveTo(238,380,288,412),t.lineTo(352,412),t.quadraticCurveTo(402,380,372,268),t.fill();for(let e=0;e<46;e++){let r=n()*Math.PI*2,i=Math.sqrt(n())*140,a=320+Math.cos(r)*i*1.2,o=176+Math.sin(r)*i*.82,s=Q(n,13,30);if(n()<.4){t.fillStyle=[`#53603f`,`#66704a`,`#434f38`][e%3],t.beginPath(),t.ellipse(a,o,s*1.2,s*.4,r,0,Math.PI*2),t.fill();continue}let c=[`#b98a7c`,`#c9b27e`,`#a35c50`,`#d3c8b2`,`#8d7d97`][e%5];for(let n=0;n<7;n++){let r=n/7*Math.PI*2+e;t.fillStyle=c,t.globalAlpha=.82,t.beginPath(),t.ellipse(a+Math.cos(r)*s*.5,o+Math.sin(r)*s*.5,s*.5,s*.32,r,0,Math.PI*2),t.fill()}t.globalAlpha=1,t.fillStyle=`#6a5230`,t.beginPath(),t.arc(a,o,s*.2,0,Math.PI*2),t.fill()}}f2(t,n,6e3,.1)}),n=q(`#ffffff`,.35,0,.22);return n.map=t,E4(.44,.35,.024,d4(e===`ship`?`mahogany`:e===`hills`?`oak`:`walnut`),n,e===`hills`?.03:0)},mirror:function(){let e=new Y,t=q(`#94773c`,.4,.7,.8),n=q(`#b9c1be`,.04,1,1.15);e.add(new Sc(.21,.21,.01,J(64,14)),K(`#5b4a35`),[0,.006,0]),e.add(new nd(.202,.0165,J(14,5),J(72,16)),t,[0,.0165,0],[Math.PI/2,0,0]),e.add(new nd(.184,.004,J(8,4),J(72,16)),t,[0,.018,0],[Math.PI/2,0,0]);let r=new Sc(.186,.186,.002,J(64,14));return e.add(r,n,[0,.013,0]),e.build()},wallClock:function(e){let t=q(e===`red`?`#8a3a2e`:`#bdb6a4`,.35,0,.55),n=C4(`clock-face`,384,384,e=>{e.fillStyle=`#ddd6c2`,e.fillRect(0,0,384,384),e.fillStyle=`#27221c`,e.font=`bold 40px Helvetica, Arial, sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`;for(let t=1;t<=12;t++){let n=t/12*Math.PI*2;e.fillText(String(t),192+Math.sin(n)*134,194-Math.cos(n)*134)}for(let t=0;t<60;t++){let n=t/60*Math.PI*2;e.fillRect(192+Math.sin(n)*166-1.5,192-Math.cos(n)*166-1.5,3,3)}e.lineCap=`round`;for(let[t,n,r]of[[4.7/12,76,10],[.7,118,7]])e.lineWidth=r,e.strokeStyle=`#27221c`,e.beginPath(),e.moveTo(192,192),e.lineTo(192+Math.sin(t*Math.PI*2)*n,192-Math.cos(t*Math.PI*2)*n),e.stroke();f2(e,Z(359),1200,.07)}),r=q(`#ffffff`,.3,0,.3);r.map=n;let i=new Y;i.turned([[0,0],[.118,0],[.129,.01],[.13,.03],[.122,.039],[.115,.034],[.114,.02],[0,.02]],t,[0,0,0]);let a=new ed(0,.1135,J(48,14),1);return i.add(a,r,[0,.0212,0],[-Math.PI/2,0,0]),i.build()},roadSign:function(e){let t=C4(`sign-${e}`,640,562,t=>{if(t.fillStyle=`#9b3a2d`,t.fillRect(0,0,640,562),((n,r)=>{let[i,a,o]=[320,e===`giveWay`?190:372,288];t.fillStyle=r,t.lineJoin=`round`,t.beginPath();for(let n=0;n<3;n++){let r=n/3*Math.PI*2+(e===`giveWay`?Math.PI/2:-Math.PI/2);t.lineTo(i+Math.cos(r)*o,a+Math.sin(r)*o)}t.closePath(),t.fill()})(42,`#d8d2c1`),t.fillStyle=`#25211d`,e===`giveWay`)t.font=`bold 74px Helvetica, Arial, sans-serif`,t.textAlign=`center`,t.fillText(`GIVE`,320,150),t.fillText(`WAY`,320,226);else{t.beginPath(),t.ellipse(324,392,74,30,-.35,0,Math.PI*2),t.fill(),t.lineWidth=15,t.lineCap=`round`,t.strokeStyle=`#25211d`;let e=(...e)=>{t.beginPath(),e.forEach(([e,n])=>t.lineTo(e,n)),t.stroke()};e([384,366],[410,312]),e([376,382],[420,404],[452,384]),e([366,398],[404,430],[428,420]),e([264,414],[224,446],[192,440]),e([276,420],[250,466],[216,474]),t.beginPath(),t.ellipse(424,302,27,13,.35,0,Math.PI*2),t.fill(),t.lineWidth=7,e([410,294],[402,258],[388,240]),e([402,262],[416,240]),e([418,292],[424,256],[440,236])}let n=Z(367);for(let e=0;e<70;e++)t.fillStyle=`rgba(96,58,30,${Q(n,.05,.3)})`,t.beginPath(),t.arc(n()*640,n()*562,Q(n,1,9),0,Math.PI*2),t.fill();f2(t,n,6e3,.13)}),n=q(`#ffffff`,.5,.1,.35);n.map=t;let r=q(`#85837b`,.5,.8,.6),i=new Y,a=e===`giveWay`?1:-1,o=.024,s=[[-.20848,-.1925],[.25-o*1.73,-.1925],[0,.2165-o*2]],c=[];s.forEach(([e,t],n)=>{let r=[150,270,30][n];for(let n=0;n<=6;n++){let i=(r+n*20)*Math.PI/180;c.push([e+Math.cos(i)*o,(t+Math.sin(i)*o)*a])}});let l=uv(c,.003,0),u=l.getAttribute(`uv`),d=l.getAttribute(`position`);for(let e=0;e<u.count;e++)u.setXY(e,d.getX(e)/.5+.5,.5-d.getZ(e)/.44);i.add(l,n,[0,.007,0]),i.add(uv(c,.002,0),r,[0,.0045,0]);for(let e of[-.09,.05])i.box([.22,.005,.02],r,[0,.0025,e*a]);return i.build()},stagHead:function(){let e=K(`#75523a`,1),t=K(`#a58a69`,1),n=q(`#2a1f18`,.4,0,.4),r=q(`#a3906f`,.6,0,.25),i=d4(`oak`),a=new Y,o=[];for(let e=0;e<=20;e++){let t=e/20*Math.PI;o.push([Math.cos(t)*.125,-.07-Math.sin(t)*.07])}for(let e=0;e<=12;e++){let t=e/12;o.push([-.125*(1-t)**.62,-.07+t*.27])}for(let e=1;e<=12;e++){let t=1-e/12;o.push([.125*(1-t)**.62,-.07+t*.27])}let s=uv(o,.02,.003);s.rotateX(Math.PI/2),a.add(s,i,[0,-.02,0]);let c=(t,n,r,i)=>a.ball([r,i,r*.92],e,[0,n,t],[.55,0,0],26);c(.05,-.045,.082,.12),c(.1,-.015,.071,.115),c(.14,.035,.058,.1),a.ball([.05,.085,.035],t,[0,-.045,.115],[.5,0,0],20),a.ball([.05,.052,.068],e,[0,.105,.17],[.3,0,0],26),a.ball([.033,.034,.078],e,[0,.077,.238],[.42,0,0],24),a.ball([.028,.024,.034],t,[0,.043,.285],[.42,0,0],20),a.ball([.0165,.0125,.012],n,[0,.05,.314],void 0,16);for(let i of[-1,1]){a.ball([.0095,.0105,.009],n,[i*.043,.112,.196],void 0,14),a.ball([.05,.022,.009],e,[i*.088,.126,.135],[.2,i*.35,i*.35],18),a.ball([.036,.013,.005],t,[i*.09,.127,.143],[.2,i*.35,i*.35],14);let o=[[i*.022,.145,.152],[i*.06,.21,.128],[i*.135,.285,.115],[i*.185,.375,.125],[i*.17,.46,.15]];a.add(lv(o,.0092,40,9),r),a.add(new nd(.0125,.0052,J(7,4),J(16,7)),r,[i*.024,.15,.151],[Math.PI/2-.2,i*-.35,0]);for(let[e,t]of[[[.036,.172,.143],[.05,.222,.23]],[[.09,.242,.12],[.118,.29,.198]],[[.16,.32,.118],[.235,.372,.15]],[[.184,.4,.13],[.232,.462,.118]]])a.add(lv([[i*e[0],e[1],e[2]],[i*(e[0]*.4+t[0]*.6),e[1]*.55+t[1]*.45,e[2]*.4+t[2]*.6],[i*t[0],t[1],t[2]]],.0056,16,7),r)}return a.solid([.24,.34,.022],[0,-.005,.01]).solid([.15,.26,.2],[0,.03,.11]).solid([.08,.1,.14],[0,.07,.25]),a.solid([.44,.24,.05],[0,.35,.135]),S4(a.build())}},t3=[-Math.PI/2,0,0],n3={peaches:{paper:`#c98a3e`,ink:`#f0e6cc`,title:`PEACHES`,under:`HALVES IN SYRUP`,fruit:`#e2a65a`},tomatoes:{paper:`#8f3a30`,ink:`#efe2c6`,title:`TOMATOES`,under:`WHOLE PEELED PLUM`,fruit:`#c4523f`},rice:{paper:`#46627a`,ink:`#efe8d6`,title:`RICE`,under:`CREAMED PUDDING`,fruit:`#e8e0cb`}};function r3(e=``){let t=m2(`wedding`,()=>u2(c2(420,540,e=>{let t=Z(151);e.fillStyle=`#a7a488`,e.fillRect(0,0,420,540),d2(e,3,e=>{e.fillStyle=`#c9c4ac`,e.fillRect(0,0,420,90),e.fillStyle=`#9c927a`,e.fillRect(40,30,340,380);for(let n=0;n<16;n++)for(let r=0;r<9;r++)e.fillStyle=`rgba(${Q(t,90,180)},${Q(t,84,160)},${Q(t,64,130)},0.3)`,e.fillRect(40+r*38+n%2*19,30+n*24,34,21);e.fillStyle=`#4b3f33`,e.beginPath(),e.moveTo(128,410),e.lineTo(128,180),e.quadraticCurveTo(136,88,210,62),e.quadraticCurveTo(284,88,292,180),e.lineTo(292,410),e.fill(),e.fillStyle=`#8f8c72`,e.fillRect(0,404,420,140)}),d2(e,1.6,e=>{e.fillStyle=`#34343a`,e.beginPath(),e.moveTo(214,500),e.lineTo(218,262),e.quadraticCurveTo(262,226,306,262),e.lineTo(312,500),e.fill(),e.fillStyle=`#e0d8c4`,e.beginPath(),e.moveTo(250,244),e.lineTo(274,244),e.lineTo(262,316),e.fill(),e.fillStyle=`#6b4b52`,e.fillRect(258,250,8,58),e.fillStyle=`#c69f82`,e.beginPath(),e.ellipse(262,208,22,29,0,0,Math.PI*2),e.fill(),e.fillStyle=`#4a382c`,e.beginPath(),e.ellipse(262,190,25,18,0,Math.PI,0),e.fill(),e.fillStyle=`#e9e3d2`,e.beginPath(),e.moveTo(148,270),e.quadraticCurveTo(176,246,204,270),e.lineTo(204,344),e.quadraticCurveTo(262,440,250,512),e.lineTo(84,512),e.quadraticCurveTo(100,420,150,344),e.fill(),e.fillStyle=`rgba(240,236,224,0.66)`,e.beginPath(),e.moveTo(176,184),e.quadraticCurveTo(108,236,112,420),e.lineTo(152,400),e.lineTo(158,260),e.fill(),e.fillStyle=`#cda68a`,e.beginPath(),e.ellipse(177,222,19,26,0,0,Math.PI*2),e.fill(),e.fillStyle=`#6a4a34`,e.beginPath(),e.ellipse(177,206,22,16,0,Math.PI,0),e.fill();for(let n=0;n<26;n++)e.fillStyle=[`#b7626a`,`#e6d9c0`,`#6e7f56`][n%3],e.beginPath(),e.arc(196+Q(t,-20,20),352+Q(t,-15,18),Q(t,4,8),0,Math.PI*2),e.fill()}),e.fillStyle=`rgba(196,140,70,0.17)`,e.fillRect(0,0,420,540),f2(e,t,5e3,.07)}))),n=K(`#5a3b26`,.55),r=new Y,i=.138,a=.172,o=.0145;for(let e of[-1,1])r.add(new S2(o,.0145,a,J(3,1),.0036),n,[e*(i/2-o/2),.0075,0]),r.add(new S2(i,.0145,o,J(3,1),.0036),n,[0,.0075,e*(a/2-o/2)]);r.box([.128,.005,.16199999999999998],K(`#cfc6b0`,.9),[0,.003,0]),r.add(new Eu(i-o*2-.012,a-o*2-.012),K(`#ffffff`,.5,t),[0,.0058,0],t3);let s=q(`#eef2f2`,.04,0,1);return Object.assign(s,{transparent:!0,opacity:.1,depthWrite:!1}),r.add(new Eu(i-o*2,a-o*2),s,[0,.0094,0],t3),e===`standing`&&(r.box([.032,.0022,.1134],K(`#4b3b2c`,.9),[0,-.0332,.026],[.6256,0,0]),r.solid([i,.0145,a],[0,.0073,0]).solid([.032,.003,.1134],[0,-.0332,.026],[.6256,0,0])),r.build()}function i3(e){let t=e===`brown`?[`#7a5638`,`#b0906a`]:[`#b88a50`,`#d8bd8e`],n=(t,n)=>{let r=((t,n)=>m2(`fur-${e}-${t}`,()=>{let e=Z(157);return u2(c2(512,512,t=>{t.fillStyle=n,t.fillRect(0,0,512,512);for(let n=0;n<15e3;n++){let n=e()*512,r=e()*512,i=Math.sin(n*.02)+Math.cos(r*.025)+Q(e,-.8,.8),a=Q(e,5,13);t.strokeStyle=e()<.52?`rgba(44,26,12,${Q(e,.1,.3)})`:`rgba(255,236,200,${Q(e,.1,.32)})`,t.lineWidth=Q(e,.8,1.7),t.beginPath(),t.moveTo(n,r),t.lineTo(n+Math.cos(i)*a,r+Math.sin(i)*a),t.stroke()}}))}))(t,n),i=K(`#ffffff`,1,r);return i.bumpMap=r,i.bumpScale=2.4,i};return{coat:n(`coat`,t[0]),pale:n(`pale`,t[1])}}var a3={tin:function(e){let{paper:t,ink:n,title:r,under:i,fruit:a}=n3[e]??n3.peaches,o=m2(`tin-${e}`,()=>u2(c2(1024,330,e=>{e.fillStyle=t,e.fillRect(0,0,1024,330);for(let t of[0,512,1024]){e.fillStyle=n,e.textAlign=`center`,e.font=`bold 58px Georgia, serif`,e.fillText(r,t,92,300),e.font=`21px Helvetica, Arial, sans-serif`,e.fillText(i,t,126,270);for(let[n,r,i]of[[-48,216,46],[46,222,42],[0,246,44]])e.fillStyle=a,e.beginPath(),e.arc(t+n,r,i,0,Math.PI*2),e.fill(),e.strokeStyle=`rgba(50,26,14,0.32)`,e.lineWidth=4,e.stroke(),e.fillStyle=`rgba(255,246,224,0.3)`,e.beginPath(),e.ellipse(t+n-i*.3,r-i*.35,i*.3,i*.2,-.6,0,Math.PI*2),e.fill()}e.fillStyle=n,e.fillRect(0,14,1024,5),e.fillRect(0,311,1024,5),f2(e,Z(131),3500,.09)}))),s=q(`#a8a69f`,.34,.9,.6),c=q(`#ffffff`,.62,0,.18);c.map=o;let l=new Y;l.rod(.0355,.074,c,[0,.037,0],t3,48);for(let e of[-1,1]){let t=new nd(.035899999999999994,.0013,J(8,4),J(48,8));l.add(t,s,[0,.037,e*.0395]),l.rod(.035699999999999996,.0035,s,[0,.037,e*.0378],t3,48);for(let t of[.028,.02])l.add(new nd(t,7e-4,J(6,4),J(40,8)),s,[0,.037,e*.0396])}return l.build()},batteries:function(){let e=m2(`battery`,()=>u2(c2(256,256,e=>{e.fillStyle=`#23262a`,e.fillRect(0,0,256,256),e.fillStyle=`#a9773f`,e.fillRect(0,0,256,76),e.fillStyle=`#e6dfcf`,e.font=`bold 44px Helvetica, Arial, sans-serif`;for(let t of[-40,88,216])e.fillText(`AA`,t,150),e.fillRect(t,170,60,4)}))),t=q(`#ffffff`,.35,.2,.5);t.map=e;let n=q(`#a9a69f`,.3,.95,.65),r=K(`#7e2f2b`,.7),i=q(`#dfe6ea`,.12,0,1);Object.assign(i,{transparent:!0,opacity:.16,depthWrite:!1});let a=new Y;for(let e=0;e<4;e++){let r=(e-1.5)*.0148;a.rod(.0071,.047,t,[r,.0082,.01],[-Math.PI/2,e*.35,0],24),a.rod(.0066,.002,n,[r,.0082,.0345],t3,20),a.rod(.0066,.001,n,[r,.0082,-.0138],t3,20),a.rod(.0027,.0025,n,[r,.0082,-.0152],t3,14)}a.box([.062,.0014,.074],r,[0,7e-4,0]),a.box([.062,.0085,.017],r,[0,.0045,-.0285]);let o=m2(`battery-card`,()=>u2(c2(256,70,e=>{e.fillStyle=`#7e2f2b`,e.fillRect(0,0,256,70),e.fillStyle=`#ece4d2`,e.textAlign=`center`,e.font=`bold 34px Helvetica, Arial, sans-serif`,e.fillText(`LONG LIFE`,128,47)})));return a.add(new Eu(.06,.0164),K(`#ffffff`,.6,o),[0,.0089,-.0285],t3),a.add(new S2(.0605,.016,.055,J(3,1),.006),i,[0,.0086,.0092]),a.build()},bandage:function(){let e=m2(`crepe`,()=>u2(c2(256,256,e=>{e.fillStyle=`#d3c7ac`,e.fillRect(0,0,256,256);for(let t=0;t<256;t+=4)e.fillStyle=`rgba(110,88,58,${.1+.14*(t/4%2)})`,e.fillRect(0,t,256,1.6);f2(e,Z(137),6e3,.12)}))),t=m2(`crepe-end`,()=>u2(c2(128,128,e=>{e.fillStyle=`#cbbfa3`,e.fillRect(0,0,128,128),e.strokeStyle=`rgba(96,76,50,0.6)`,e.lineWidth=1.6,e.beginPath();for(let t=0;t<62;t+=.15)e.lineTo(64+Math.cos(t)*t,64+Math.sin(t)*t);e.stroke()}))),n=new Y,r=K(`#ffffff`,1,e);n.turned([[.0222,-.037],[.0236,-.0355],[.0238,0],[.0236,.0355],[.0222,.037]],r,[0,.0238,0],t3);let i=K(`#ffffff`,1,t);for(let e of[-1,1])n.rod(.0224,.001,i,[0,.0238,e*.0368],t3,32);return n.rod(.0242,.019,K(`#55705f`,.75),[0,.0238,.002],t3,32),n.box([.016,.0012,.004],K(`#e6dfce`,.8),[0,.0479,.002]),n.box([.004,.0012,.013],K(`#e6dfce`,.8),[0,.0479,.002]),n.box([.0014,8e-4,.07],K(`#a08f6d`,1),[.0135,.0436,0],[0,0,-.6]),n.rod(6e-4,.02,q(`#c9c6bd`,.25,1,1),[.0142,.0436,.022],[Math.PI/2,0,0],8),n.build()},tinOpener:function(e){let t=q(e===`red`?`#8a332c`:`#4c6b58`,.34,0,.5),n=q(`#9d9a93`,.34,.95,.6),r=new Y;for(let e of[-1,1]){let i=new S2(.0105,.011,.098,J(4,1),.005);r.add(i,t,[e*.0125,.009,.033],[0,e*.1,0]),r.box([.0085,.0032,.066],n,[e*.0052,.008+e*.0017,-.036],[0,e*.13,0])}r.rod(.0062,.0085,n,[0,.011,-.03],void 0,24),r.rod(.0036,.0105,n,[0,.012,-.03],void 0,6);let i=J(36,12),a=Array.from({length:i},(e,t)=>{let n=t/i*Math.PI*2,r=t%2?.0092:.0077;return[Math.cos(n)*r,Math.sin(n)*r]});r.add(uv(a,.0024),n,[-.004,.0136,-.06]),r.rod(.0082,.0014,n,[.0095,.0142,-.066],[.16,0,0],28),r.rod(.0026,.013,n,[-.004,.0215,-.06]);for(let e of[-1,1]){let t=J(24,8),i=Array.from({length:t},(n,r)=>{let i=r/t*Math.PI*2;return[e*(.014+Math.cos(i)*.0125),Math.sin(i)*(.0074+.0018*Math.cos(i))]});r.add(uv(i,.0022,5e-4),n,[-.004,.0262,-.06],[0,.34,e*.07])}return r.build()},crowbar:function(){let e=m2(`crowbar`,()=>u2(c2(512,128,e=>{let t=Z(139);e.fillStyle=`#3f5670`,e.fillRect(0,0,512,128);for(let n=0;n<190;n++){let n=t()<.6?t()<.5?t()*90:512-t()*90:t()*512;e.fillStyle=t()<.4?`rgba(120,74,46,${Q(t,.2,.6)})`:`rgba(150,146,138,${Q(t,.2,.7)})`,e.fillRect(n,t()*128,Q(t,2,18),Q(t,1,5))}f2(e,t,2500,.2)}))),t=q(`#ffffff`,.45,.35,.6);t.map=e;let n=q(`#827f79`,.42,.9,.6),r=new Y,i=.0095,a=[[.0145,i,.154],[.0145,i,.06],[.0145,i,-.06],[.0145,i,-.128],[.01,i,-.152],[-.006,i,-.163],[-.02,i,-.153],[-.0255,i,-.136]];r.add(lv(a,.0083,90,6),t);let o=uv([[-.0085,0],[.0085,0],[.0115,.03],[.0022,.034],[0,.012],[-.0022,.034],[-.0115,.03]],.0042,8e-4);r.add(o,n,[-.0252,.0065,-.14],[0,-.2,0]);let s=uv([[-.008,-.006],[.008,-.006],[.0118,.021],[-.0118,.021]],.004,.0012);return r.add(s,n,[.0145,.0065,.151]),r.build()},cutlery:function(e){let t=q(`#a9a69f`,.27,1,.62),n=new Y,r=[[.0034,-.008],[.0036,.03],[.0072,.068],[.0076,.08],[.0052,.0845],[0,.0855],[-.0052,.0845],[-.0076,.08],[-.0072,.068],[-.0036,.03],[-.0034,-.008]],i=e=>{let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++){let n=t.getZ(e);t.setY(e,t.getY(e)+.0055*Math.exp(-(((n+.012)/.03)**2))+(n<-.05?(-.05-n)*.09:0))}return e.computeVertexNormals(),e};if(e===`knife`)return n.add(uv([[.0052,.004],[.0082,-.02],[.0088,-.06],[.0062,-.079],[0,-.0845],[-.0056,-.08],[-.0056,.004]],.0012,4e-4),t,[0,.0032,0]),n.add(new S2(.0125,.0066,.084,J(4,1),.0031),t,[0,.0036,.043]),n.build();if(n.add(i(uv(r,.0018,6e-4)),t,[0,6e-4,0]),e===`spoon`){n.add(i(uv([[.0033,-.006],[.0052,-.03],[-.0052,-.03],[-.0033,-.006]],.0018,6e-4)),t,[0,6e-4,0]);let e=new Eu(1,1,32,14),r=e.getAttribute(`position`);for(let e=0;e<r.count;e++){let t=(r.getX(e)+.5)*Math.PI*2,n=r.getY(e)+.5,i=1-.17*Math.sin(t);r.setXYZ(e,Math.cos(t)*n*.0152*i,.0015+n**2.2*.0062,-.0515+Math.sin(t)*n*-.0268)}e.computeVertexNormals(),t.side=2,n.add(e,t)}else{let e=[-1.5,-.5,.5,1.5].map(e=>e*.0052),r=[[.0034,-.006],[.0068,-.024],[.0094,-.042]];for(let t of[...e].reverse())r.push([t+.0016,-.046],[t+.0011,-.0835],[t-.0011,-.0835],[t-.0016,-.046]);r.push([-.0094,-.042],[-.0068,-.024],[-.0034,-.006]),n.add(i(uv(r,.0015,5e-4)),t,[0,7e-4,0])}return n.build()},charger:function(e){let t=q(e===`black`?`#262525`:`#c2beb3`,.42,0,.25),n=q(`#b49a5c`,.3,.95,1),r=new Y,i=Z(149),a=Array.from({length:58},(e,t)=>{let n=t*.44,r=.029+.0055*Math.sin(t*1.9)+Q(i,-.0015,.0015);return[Math.cos(n)*r*1.12,.0035+t/58*.011+.002*Math.sin(t*2.7),Math.sin(n)*r]});r.add(lv(a,.0017,460,6),t),r.add(lv([[-.03,.016,.006],[-.014,.0205,.002],[.006,.0212,.008],[.021,.018,.024]],.0017,40,6),t),r.add(new S2(.036,.016,.036,J(4,1),.004),t,[-.004,.012,-.008],[0,.3,0]);for(let[e,t,i,a]of[[0,-.0085,.0042,.0082],[-.0082,.0075,.0064,.004],[.0082,.0075,.0064,.004]]){let o=Math.cos(.3),s=Math.sin(.3);r.box([i,.012,a],n,[-.004+e*o+t*s,.025,-.008-e*s+t*o],[0,.3,0])}return r.add(new S2(.0105,.0062,.02,J(3,1),.0022),t,[.0265,.0165,.0315],[0,.7,0]),r.box([.0068,.002,.007],q(`#bdbab2`,.25,1,1),[.0344,.0165,.0408],[0,.7,0]),r.build()},glasses:function(e){let t=q(e===`black`?`#1f1d1c`:`#4a2a17`,.28,0,.4),n=K(`#ddd6c4`,.8),r=q(`#dfe8ea`,.05,0,.8);Object.assign(r,{transparent:!0,opacity:.2,depthWrite:!1});let i=new Y;for(let e of[-1,1]){let n=Array.from({length:20},(t,n)=>{let r=n/20*Math.PI*2,i=1-.09*Math.cos(r*4);return[Math.cos(r)*.0195*i,.0165,e*.0345+Math.sin(r)*.0258*i]});i.add(lv(n,.0021,72,8,!0),t);let a=n.map(([t,,n])=>[t,n-e*.0345]);i.add(uv(a,.001,0),r,[0,.0162,e*.0345]),i.box([.006,.0055,.0062],t,[-.0105,.0148,e*.0632]);let o=[[-.0105,.0085+e*.0025,e*.063],[-.0095,.0078+e*.0025,0],[-.008,.0068+e*.0025,e*-.036],[.0065,.005+e*.0025,e*-.0585]];i.add(lv(o,.0021,40,8),t)}return i.add(lv([[-.0035,.0168,-.0105],[-.0085,.0178,0],[-.0035,.0168,.0105]],.0023,24,8),t),i.add(new S2(.0082,.0076,.0135,J(3,1),.0024),n,[-.0102,.0135,.0585]),i.build()},figure:function(e){let t=q(e===`yellow`?`#b8963c`:`#b8602f`,.5,0,.25),n=q(`#a98445`,.36,.6,.9),r=q(`#2c2a2a`,.4,0,.5),i=q(`#6f949b`,.12,0,1.2),a=new Y,o=.0118;a.ball([.0128,.0102,.0165],t,[0,o,5e-4]),a.ball([.0116,.0092,.0095],t,[0,.011,.0125]);for(let e of[-1,1])a.ball([.0056,.0056,.0066],t,[e*.0125,o,-.0085]),a.add(lv([[e*.0122,o,-.0082],[e*.0182,.0108,-5e-4],[e*.0205,.0093,.0085]],.0043,16,12),t),a.ball([.0046,.0044,.0052],r,[e*.0211,.008799999999999999,.0125]),a.add(new nd(.0043,.0011,J(8,4),J(20,8)),r,[e*.0208,.009,.0092],[0,e*.2,0]),a.add(lv([[e*.0055,.0108,.014],[e*.0074,.0103,.0235],[e*.0078,.01,.033]],.0053,16,12),t),a.add(new S2(.0115,.0165,.0095,J(3,1),.0032),r,[e*.0081,.0113,.0373]);a.box([.0262,.0165,.0034],r,[0,o,.0092]),a.box([.0068,.003,.0052],n,[0,.0206,.0092]),a.add(new nd(.0112,.0027,J(10,4),J(32,8)),n,[0,o,-.0128]),a.ball([.0128,.0125,.0128],n,[0,.012199999999999999,-.0245],void 0,32),a.add(new nd(.0062,.0014,J(8,4),J(28,8)),n,[0,.023,-.0247],[Math.PI/2,0,0]),a.ball([.006,.0022,.006],i,[0,.023,-.0247]);for(let e of[-.0021,.0021])a.box([8e-4,.001,.0118],n,[e,.0252,-.0247]);for(let e of[-1,1])a.add(new nd(.0038,.0011,J(8,4),J(20,8)),n,[e*.0118,.0153,-.0247],[0,Math.PI/2,0]);return e===`yellow`?(a.rod(.0032,.006,r,[0,.016,-.037],t3),a.ball([.0028,.0028,.0016],q(`#e8dfb8`,.2,0,1),[0,.016,-.0402])):a.add(lv([[.0098,.012799999999999999,-.032],[.0185,.0098,-.026],[.0165,.0068,-.012]],.0014,20,8),r),a.build()},photo:()=>r3(),photoStanding:()=>r3(`standing`),bear:function(e){let{coat:t,pale:n}=i3(e),r=K(`#2a1d18`,.55),i=q(`#140d0a`,.16,0,.5),a=K(`#3a2a22`,.9),o=K(`#8c3b34`,.9),s=new Y;s.ball([.041,.034,.043],t,[0,.034,.018],void 0,36),s.ball([.03,.012,.031],n,[0,.0585,.02],void 0,28),s.ball([.037,.0325,.034],t,[0,.037,-.046],void 0,36),s.ball([.0185,.0155,.0148],n,[0,.0625,-.0385],void 0,28);for(let e of[-1,1])s.ball([.0155,.0085,.0145],t,[e*.0325,.036,-.0715],[0,e*-.4,0],24),s.ball([.0098,.0048,.0092],n,[e*.0322,.0418,-.0705],[0,e*-.4,0],20),s.ball([.0172,.0168,.0335],t,[e*.0545,.0265,.0015],[.1,e*.95,0],28),s.ball([.0115,.0085,.0115],n,[e*.0742,.031,.0138],[0,0,e*-.5],20),s.ball([.0198,.02,.0335],t,[e*.0295,.0235,.056],[.1,e*.36,0],28),s.ball([.0165,.0185,.0085],n,[e*.0375,.0285,.0795],[-.4,e*.3,0],24),s.ball([.0036,.0028,.0036],i,[e*.0142,.0655,-.0535],void 0,16);s.ball([.0062,.0042,.0046],r,[0,.0772,-.0435],void 0,18),s.add(lv([[0,.0785,-.0398],[0,.0778,-.0345],[.0052,.0752,-.0305]],7e-4,18,5),a),s.add(lv([[0,.0778,-.0345],[-.0052,.0752,-.0305]],7e-4,10,5),a);for(let e=0;e<6;e++)s.rod(6e-4,.0062,o,[.0202+e*.0034,.0452-e*9e-4,-.0655+e*.0026],[Math.PI/2,.5,.4],6);return s.build()},bearSitting:function(e){let{coat:t,pale:n}=i3(e),r=K(`#2a1d18`,.55),i=q(`#140d0a`,.16,0,.5),a=K(`#3a2a22`,.9),o=new Y;o.ball([.041,.045,.035],t,[0,.043,-.006],[-.08,0,0],36),o.ball([.029,.033,.012],n,[0,.044,.0205],[-.1,0,0],28),o.ball([.037,.034,.0325],t,[0,.108,0],[.12,0,0],36),o.ball([.0185,.0148,.0155],n,[0,.0995,.026],void 0,28);for(let e of[-1,1])o.ball([.0155,.0145,.0085],t,[e*.032,.1345,-.001],[0,0,e*-.4],24),o.ball([.0098,.0092,.0048],n,[e*.0318,.1335,.0052],[0,0,e*-.4],20),o.ball([.0165,.034,.0165],t,[e*.047,.052,.012],[-.5,0,e*.42],28),o.ball([.0112,.0112,.0082],n,[e*.0572,.026,.0315],[.5,0,0],20),o.ball([.0195,.0195,.0345],t,[e*.0315,.0195,.041],[0,e*.36,0],28),o.ball([.0168,.018,.0085],n,[e*.0425,.0205,.0685],[0,e*.36,0],24),o.ball([.0036,.0036,.0028],i,[e*.0142,.1145,.029],void 0,16);o.ball([.0062,.0046,.0042],r,[0,.1045,.0408],void 0,18);for(let e of[-1,1])o.add(lv([[0,.1005,.0415],[0,.0955,.0413],[e*.0052,.0915,.039]],7e-4,14,5),a);return o.build()},...e3,...x4};function o3(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return(t>>>0)+1}var s3=new Map;function c3(e,t){let n=`${e}-${t}`,r=s3.get(n);if(!r){let i=y2[e];if(!i)throw Error(`No fabric for ${e}`);r=new pd({map:i.paint(t),roughness:i.rough,side:2,vertexColors:!0}),s3.set(n,r)}return r}var l3=Array.from({length:34},(e,t)=>{let n=1-(t+.5)/34*2,r=Math.sqrt(1-n*n),i=t*2.399963;return new V(Math.cos(i)*r,n,Math.sin(i)*r)});function u3(e){if(e.length<=72)return Float32Array.from(e);let t=new Set;for(let{x:n,y:r,z:i}of l3){let a=0,o=-1/0;for(let t=0;t<e.length;t+=3){let s=e[t]*n+e[t+1]*r+e[t+2]*i;s>o&&(o=s,a=t)}t.add(a)}return Float32Array.from([...t].flatMap(t=>[e[t],e[t+1],e[t+2]]))}var d3=e=>e.children.map(e=>e.geometry.getAttribute(`position`).array),f3=new Map;function p3(e,t,n=ay(e).model){let{variations:r,kind:i,size:a,model:o}=ay(e),{look:s}=r[t]??r[0],c=`${n}-${s}`,l=f3.get(c);if(l)return l;let u=a3[n];if(!u)throw Error(`No model for ${n}`);let d=u(s),f=new V(1/0,1/0,1/0),p=f.clone().negate(),m=new V;for(let e of d3(d))for(let t=0;t<e.length;t+=3)m.fromArray(e,t),f.min(m),p.max(m);let h=1;n===o?i!==`furniture`&&(h=a[2]/(p.z-f.z)):h=p3(e,t).fit.getMaxScaleOnAxis();let g=new sr().makeScale(h,h,h).multiply(new sr().makeTranslation(i===`furniture`?-(f.x+p.x)/2:0,-f.y,-(f.z+p.z)/2));for(let e of d.children)e.geometry.applyMatrix4(g);let _=d3(d),v=d.userData.solids,y=v.length?v.map(e=>{for(let t=0;t<e.length;t+=3)m.fromArray(e,t).applyMatrix4(g).toArray(e,t);return e}):[u3(_.flatMap(e=>[...e]))],b=null,x=null,S={key:c,fit:g,hulls:y,meshes:d.children.map(({geometry:e,material:t})=>({geometry:e,material:t})),rough:()=>b??=function(e,t){let n=sv;sv=e;try{return t()}finally{sv=n}}(.34,()=>u(s)).children.map(e=>e.geometry.applyMatrix4(g)),profile:()=>x??=s2(_.flatMap(e=>[...e]),null)};return f3.set(c,S),S}var m3=Math.PI/180,h3=new Map;function g3(e,t,n,r){let i=h3.get(e);if(i)return i;let a=new fn().setFromEuler(new _r(n[0]*m3,n[1]*m3,n[2]*m3,`YXZ`)),o=new V(1/0,1/0,1/0),s=o.clone().negate(),c=new V,l=t.map(e=>{let t=new Float32Array(e.length);for(let n=0;n<e.length;n+=3)c.fromArray(e,n).applyQuaternion(a).toArray(t,n),o.min(c),s.max(c);return t}),u=new V(-(o.x+s.x)/2,r?-(o.y+s.y)/2:-o.y,r?-o.z:-(o.z+s.z)/2);for(let e of l)for(let t=0;t<e.length;t+=3)c.fromArray(e,t).add(u).toArray(e,t);let d={key:e,turn:a,offset:u,hulls:l,low:o.add(u),high:s.add(u)};return h3.set(e,d),d}function _3(e,t){let{hangs:n}=ay(e);if(!n)return null;let r=p3(e,t);return g3(`${r.key}/wall`,r.hulls,n,!0)}var{cols:v3,rows:y3}=ly.backpack,b3=X.square,x3={width:v3*b3,length:y3*b3,depth:.085,rim:.026};function S3(e,t,n,r){let i=[];for(let[a,o,s]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let c=0;c<=8;c++){let l=(s+c/8)*Math.PI/2;i.push(new V(a*(e-n)+Math.cos(l)*n,r,o*(t-n)+Math.sin(l)*n))}return i}function C3(){let e=new ui,{width:t,length:n,depth:r,rim:i}=x3,a=new pd({map:function(){let e=Z(179);return l2(c2(256,256,t=>{t.fillStyle=`#56593f`,t.fillRect(0,0,256,256);for(let n=0;n<256;n+=4)for(let r=0;r<256;r+=4)t.fillStyle=(r+n)%8?`rgba(24,22,12,${e()*.3})`:`rgba(224,216,176,${e()*.16})`,t.fillRect(r,n,4,4);f2(t,e,4e3,.12)}),[.09,.09])}(),roughness:.96,side:2}),o=new pd({color:`#6f6853`,roughness:1,side:2}),s=new W(new Eu(t+.006,n+.006),new pd({map:function(){let e=Z(173);return u2(c2(v3*128,y3*128,t=>{let{width:n,height:r}=t.canvas;t.fillStyle=`#8a8168`,t.fillRect(0,0,n,r);for(let i=0;i<r;i+=4)t.fillStyle=`rgba(38,32,22,${.05+e()*.07})`,t.fillRect(0,i,n,2);for(let i=0;i<n;i+=4)t.fillStyle=`rgba(236,226,198,${.02+e()*.05})`,t.fillRect(i,0,2,r);let i=(e,n,r,i)=>{t.setLineDash([]),t.strokeStyle=`rgba(34,28,18,0.42)`,t.lineWidth=7,t.beginPath(),t.moveTo(e,n),t.lineTo(r,i),t.stroke(),t.setLineDash([9,6]),t.strokeStyle=`rgba(222,208,168,0.75)`,t.lineWidth=2.6,t.stroke()};for(let e=1;e<v3;e++)i(e*128,0,e*128,r);for(let e=1;e<y3;e++)i(0,e*128,n,e*128);for(let[e,i,a,o]of[[0,0,60,0],[n,0,n-60,0],[0,0,0,60],[0,r,0,r-60]]){let s=t.createLinearGradient(e,i,a,o);s.addColorStop(0,`rgba(20,16,10,0.5)`),s.addColorStop(1,`rgba(20,16,10,0)`),t.fillStyle=s,t.fillRect(0,0,n,r)}f2(t,e,9e3,.08)}))}(),roughness:1}));s.rotation.x=-Math.PI/2,s.receiveShadow=!0,e.add(s);let c=S3(t/2+.001,n/2+.001,.012,0),l=S3(t/2+.01,n/2+.01,.03,r),u=new Eu(1,1,c.length,1),d=u.getAttribute(`position`);for(let e=0;e<=c.length;e++){let t=e%c.length;d.setXYZ(e,l[t].x,l[t].y,l[t].z),d.setXYZ(e+c.length+1,c[t].x,c[t].y,c[t].z)}u.computeVertexNormals();let f=new W(u,o);f.receiveShadow=!0,e.add(f);let p=(e,t,n,r,i,a)=>{let o=new rd(new al(S3(e,t,n,0),!0,`centripetal`),220,i,10,!0),s=(e+t)*4,c=o.getAttribute(`uv`);for(let e=0;e<c.count;e++)c.setXY(e,c.getX(e)*s,c.getY(e)*i*6);return o.scale(1,a,1),o.computeVertexNormals(),o.translate(0,r,0),o},m=new W(p(t/2+i,n/2+i,.05,r-.012,.02,.85),a),h=new W(p(t/2+.0125,n/2+.0125,.032,r,.0055,.6),new pd({color:`#33352a`,roughness:.8})),g=l2(c2(64,32,e=>{e.fillStyle=`#1f1c17`,e.fillRect(0,0,64,32),e.fillStyle=`#b39a62`,e.fillRect(4,4,24,24),e.fillRect(36,4,24,24)}),[.011,.01]);g.wrapS=g.wrapT=or;let _=q(`#ffffff`,.4,.5,.45);_.map=g;let v=new W(p(t/2+.0062,n/2+.0062,.027,r+.0022,.0028,.7),_);for(let t of[m,h,v])t.castShadow=t.receiveShadow=!0,e.add(t);let y=new Y,b=(e,t,n)=>{let r=new rd(new al(e),40,t,10),i=r.getAttribute(`uv`);for(let e=0;e<i.count;e++)i.setXY(e,i.getX(e)*.5,i.getY(e)*.1);return r.scale(1,n,1),r.computeVertexNormals(),r},x=n/2+i;for(let e of[-1,1])y.add(b([new V(e*.09,.2,-x+.01),new V(e*.13,.18,-x-.02),new V(e*.2,.12,-x-.012)],.017,.3),a);let S=q(`#a98f58`,.35,.9,.6);return y.box([.0075,.003,.012],S,[t/2-.07,r+.005,n/2+.0062]),y.box([.006,.0022,.024],S,[t/2-.066,r+.0045,n/2+.024],[0,.25,0]),e.add(y.build()),e}var w3=()=>({x:0,y:0,z:0,angle:0,slopeX:0,slopeZ:0}),T3=class{id;profile;cloth;pose=w3();target=w3();vx=0;vz=0;spin=0;points;wanted;follow;moved=!0;constructor(e,t,n){this.id=e,this.profile=t,this.cloth=n,this.points=n&&new Float32Array(n.count*3),this.wanted=n&&new Float32Array(n.count*3),this.follow=n&&new Float32Array(n.count).fill(16)}ease(e,t){let n=0,r=1-Math.exp(-t*e);for(let e of[`x`,`y`,`z`,`angle`,`slopeX`,`slopeZ`]){let t=(this.target[e]-this.pose[e])*r;this.pose[e]+=t,n=Math.max(n,Math.abs(t))}if(this.points&&this.wanted&&this.follow)for(let t=0;t<this.follow.length;t++){let r=1-Math.exp(-this.follow[t]*e);for(let e=t*3;e<t*3+3;e++){let t=(this.wanted[e]-this.points[e])*r;this.points[e]+=t,n=Math.max(n,Math.abs(t))}}let i=n>4e-5;return i&&(this.moved=!0),i}arrive(){Object.assign(this.pose,this.target),this.points&&this.wanted&&this.points.set(this.wanted),this.moved=!0}shift(e,t,n=0){for(let r of[this.pose,this.target])r.x+=e,r.y+=n,r.z+=t;for(let r of[this.points,this.wanted])if(r)for(let i=0;i<r.length;i+=3)r[i]+=e,r[i+1]+=n,r[i+2]+=t;this.moved=!0}},E3=.0135;function e6({line:e,half:t},n){let r=[],i=n=>{let r=Math.min(Math.max(n,0),e.length-1);return{x:e[r][0],z:e[r][1],half:t[r]}},a=(e,t,n,r,i)=>.5*(2*t+(n-e)*i+(2*e-5*t+4*n-r)*i*i+(3*t-e-3*n+r)*i*i*i);for(let t=0;t<e.length-1;t++){let[e,n,o,s]=[i(t-1),i(t),i(t+1),i(t+2)];for(let t=0;t<12;t++){let i=t/12;r.push({x:a(e.x,n.x,o.x,s.x,i),z:a(e.z,n.z,o.z,s.z,i),half:a(e.half,n.half,o.half,s.half,i)})}}r.push(i(e.length-1));let o=[0];for(let e=1;e<r.length;e++)o.push(o[e-1]+Math.hypot(r[e].x-r[e-1].x,r[e].z-r[e-1].z));let s=o.at(-1),c=Array.from({length:n+1},(e,t)=>{let i=t/n*s,a=1;for(;a<r.length-1&&o[a]<i;)a++;let c=(i-o[a-1])/(o[a]-o[a-1]||1),l=r[a-1],u=r[a],d=Math.hypot(u.x-l.x,u.z-l.z)||1;return{x:l.x+(u.x-l.x)*c,z:l.z+(u.z-l.z)*c,half:l.half+(u.half-l.half)*c,sideX:(u.z-l.z)/d,sideZ:-(u.x-l.x)/d}});for(let e=0;e<4;e++){let e=c.map(({sideX:e,sideZ:t})=>[e,t]);for(let t=1;t<n;t++){let n=e[t-1][0]+2*e[t][0]+e[t+1][0],r=e[t-1][1]+2*e[t][1]+e[t+1][1],i=Math.hypot(n,r)||1;c[t].sideX=n/i,c[t].sideZ=r/i}}return{points:c,length:s}}function t6(e,t){let n=e*t,r=Math.min(Math.floor(n+1e-6),t-1),i=n-r,a=Math.abs(i)<1e-4&&r>0;return{at:((t-1-r)%2?1-i:i)-.5,layer:a?r-.5:r}}var n6=.006;function r6(e,t){let{cloth:n,footprint:r}=ay(t);return function(e,t,n){let r=[],i=[],a=[],o=[],s=[],c=e.strips.map(e=>{let n=e6(e,40),r=2*Math.max(...n.points.map(e=>e.half)),i=Math.max(1,Math.ceil(r/t.width-.02)),a=Math.max(1,Math.ceil(n.length/t.length-.02)),o=a*Math.max(2,Math.ceil(n.length/a/E3));return{strip:e,width:r,length:n.length,acrossFolds:i,alongFolds:a,along:o}}),l=c.reduce((e,t)=>e+t.acrossFolds*t.alongFolds,0),u=Math.min(Math.max(e.thickness,.0026),t.height/l),d=l*u,f=[],p={across:0,along:0};for(let{strip:e,width:t,length:l,acrossFolds:m,alongFolds:h,along:g}of c){d-=m*h*u;let{sewn:c}=e,_=c?Math.round(c.from*p.along):0,v=c?Math.round(c.to*p.along):0,y=c?v-_:m*Math.max(2,Math.ceil(t/m/E3)),b=e=>(c.side===`left`?_+e:v-e)*(p.across+1)+(c.side===`left`?0:p.across);c||Object.assign(p,{across:y,along:g});let{points:x}=e6(e,g),S=r.length/2,[C,w]=e.patch??[0,1],T=Array.from({length:m*h+1},()=>Q(n,-.0016,.0016));x.forEach((e,n)=>{for(let p=0;p<=y;p++){let _=p/y,v=(_*2-1)*e.half,E=e.x+e.sideX*v,D=e.z+e.sideZ*v,O=t6(_,m),ee=t6(n/g,h),k=ee.layer*m+O.layer,te=T[Math.floor(k)],ne=[O.at*(t/m)*(e.half/(t/2))*.97+te,d+k*u,ee.at*(l/h)*.97+te],A=n===0||n===g||p===0||p===y;if(c){let e=b(p),t=Math.min(1,n/4),a=t*t*(3-2*t),s=x[0];E+=(r[e*2]-(s.x+s.sideX*(_*2-1)*s.half))*(1-a),D+=(r[e*2+1]-(s.z+s.sideZ*(_*2-1)*s.half))*(1-a),n===0&&(ne=[i[e*3],i[e*3+1],i[e*3+2]],f.push(e,S+p),(A=p===0||p===y)||(o[e]=0))}if(r.push(E,D),i.push(...ne),a.push(C+_*(w-C),1-n/g),o.push(+!!A),n<g&&p<y){let e=S+n*(y+1)+p,t=e+y+1;s.push(e,t,e+1,t,t+1,e+1)}}})}let m=Array.from({length:4},()=>({x:Q(n,-16,16),z:Q(n,-16,16),phase:n()*6.3,toX:Q(n,-1,1),toZ:Q(n,-1,1)})),h=Array.from({length:5},()=>{let e=n()*Math.PI,t=Q(n,26,62);return{x:Math.cos(e)*t,z:Math.sin(e)*t,phase:n()*6.3,tall:Q(n,.25,.8)}}),g=r.length/2,_=new Float32Array(g),v=1-e.crumple*5;for(let t=0;t<g;t++){let n=r[t*2],i=r[t*2+1],a=0,o=0;for(let e of m){let t=Math.sin(n*e.x+i*e.z+e.phase);a+=t*e.toX,o+=t*e.toZ}for(let e of h){let r=Math.sin(n*e.x+i*e.z+e.phase+a*1.4);_[t]+=(1-Math.abs(r))**2*e.tall}_[t]=Math.tanh(_[t]*1.1)*e.crumple*.8,r[t*2]=n*v+a*e.crumple,r[t*2+1]=i*v+o*e.crumple}let y=new Float32Array(g*3);for(let t=0;t<g;t++)y[t*3]=r[t*2],y[t*3+1]=e.thickness,y[t*3+2]=r[t*2+1];return{spec:e,count:g,index:Uint16Array.from(s),uv:Float32Array.from(a),loose:Float32Array.from(r),crease:_,folded:Float32Array.from(i),seams:Uint16Array.from(f),edge:Uint8Array.from(o),profile:s2(y,s,.008)}}(n,{width:r.cols*X.square-n6*2,length:r.rows*X.square-n6*2,height:.056},Z(o3(e)))}var i6=new V(0,1,0),a6=new V,o6=new fn;function s6(e,t){let n=new go;n.setIndex(new Ta(e.index,1)),n.setAttribute(`position`,new Ta(new Float32Array(e.count*3),3)),n.setAttribute(`normal`,new Ta(new Float32Array(e.count*3),3)),n.setAttribute(`uv`,new Ta(e.uv,2)),n.setAttribute(`color`,new Ta(new Float32Array(e.count*3).fill(1),3));let r=new W(n,t);return r.castShadow=r.receiveShadow=!0,r.frustumCulled=!1,r}function c6(e,t){let n=e.getAttribute(`normal`);{let r=e.getAttribute(`position`).array,i=t.index,a=n.array;a.fill(0);for(let e=0;e<i.length;e+=3){let t=i[e]*3,n=i[e+1]*3,o=i[e+2]*3,s=r[o]-r[n],c=r[o+1]-r[n+1],l=r[o+2]-r[n+2],u=r[t]-r[n],d=r[t+1]-r[n+1],f=r[t+2]-r[n+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;a[t]+=p,a[t+1]+=m,a[t+2]+=h,a[n]+=p,a[n+1]+=m,a[n+2]+=h,a[o]+=p,a[o+1]+=m,a[o+2]+=h}for(let e=0;e<a.length;e+=3){let t=Math.sqrt(a[e]**2+a[e+1]**2+a[e+2]**2)||1;a[e]/=t,a[e+1]/=t,a[e+2]/=t}}let{seams:r}=t;for(let e=0;e<r.length;e+=2){let[t,i]=[r[e],r[e+1]];a6.set(n.getX(t)+n.getX(i),n.getY(t)+n.getY(i),n.getZ(t)+n.getZ(i)).normalize(),n.setXYZ(t,a6.x,a6.y,a6.z),n.setXYZ(i,a6.x,a6.y,a6.z)}n.needsUpdate=!0}var l6=class{object;body;#e=null;constructor(e,t,n){let{model:r,cloth:i,variations:a}=ay(t);if(!i){let r=p3(t,n);this.object=new ui;for(let{geometry:e,material:t}of r.meshes){let n=new W(e,t);n.castShadow=n.receiveShadow=!0,this.object.add(n)}this.body=new T3(e,r.profile(),null);return}let o=r6(e,t);this.object=this.#e=s6(o,c3(r,a[n].look)),this.body=new T3(e,o.profile,o)}dispose(){this.#e?.geometry.dispose()}sync(e){let{body:t}=this;if(t.moved=!1,!this.#e){let{x:e,y:n,z:r,angle:i,slopeX:a,slopeZ:o}=t.pose;this.object.position.set(e,n,r),a6.set(-a,1,-o).normalize(),this.object.quaternion.setFromUnitVectors(i6,a6).multiply(o6.setFromAxisAngle(i6,i));return}let{geometry:n}=this.#e,r=n.getAttribute(`position`),i=n.getAttribute(`color`),a=t.points;r.array.set(a);for(let t=0;t<a.length;t+=3){let n=e?e(a[t],a[t+1],a[t+2]):1;i.array[t]=i.array[t+1]=i.array[t+2]=n}r.needsUpdate=i.needsUpdate=!0,c6(n,t.cloth)}},u6=.01,d6=.004,f6=.028,p6=.014,m6=1.6,h6=class{width;depth;height;nx;nz;field;around;bodies=[];#e;#t;#n;#r;#i;#a=new Float32Array;#o=!0;#s=f6;constructor(e,t,n){this.width=e,this.depth=t,this.height=n,this.nx=Math.round(e/u6),this.nz=Math.round(t/u6);let r=this.nx*this.nz;this.field=new Float32Array(r),this.around=new Float32Array(r),this.#e=new Float32Array(r),this.#t=new Float32Array(r),this.#n=new Int32Array(r),this.#r=new Float32Array(r),this.#i=new Float32Array(r)}add(e){this.bodies.push(e),this.#o=!0}remove(e){let t=this.bodies.indexOf(e);if(t<0)return[];let n=new Set(this.#n.subarray(0,this.#l(e))),r=this.bodies.slice(t+1).filter(e=>{let t=this.#l(e),r=0;for(let e=0;e<t;e++)n.has(this.#n[e])&&r++;return r>3});return this.bodies.splice(t,1),this.#o=!0,r}tug(e,t,n,r,i){for(let a of e){let{target:e}=a,o=t-e.x,s=n-e.z,c=Math.hypot(o,s),l=X.tug*Math.max(0,1-c/.3);e.x+=r*l,e.z+=i*l,e.angle+=(s*r-o*i)*l*9}this.#o=!0}wake(){this.#o=!0}step(e){let t=!1;for(let n of this.bodies){if(!n.vx&&!n.vz&&!n.spin)continue;n.target.x+=n.vx*e,n.target.z+=n.vz*e,n.target.angle+=n.spin*e;let r=Math.exp(-7*e);n.vx*=r,n.vz*=r,n.spin*=r,Math.hypot(n.vx,n.vz)<.004&&Math.abs(n.spin)<.02?n.vx=n.vz=n.spin=0:t=!0}t&&(this.#o=!0),this.#s+=e,this.#o&&this.#s>=f6&&(this.settle(),this.#o=!1,this.#s=0);let n=t||this.#o;for(let t of this.bodies)t.ease(e,15)&&(n=!0);return n}settle(){this.field.fill(0);for(let e of this.bodies){this.#u(e);let t=this.#l(e);e.cloth?this.#f(e,t):this.#d(e,t)}this.#m(this.field,this.around,4)}settleNow(){this.settle();for(let e of this.bodies)e.arrive();this.#o=!1}topAt(e,t){for(let n=this.bodies.length-1;n>=0;n--)if(_6(this.bodies[n],e,t))return this.bodies[n];return null}pick(e,t,n){let r=this.topAt(e,t),i=r,a=r?v6(r)*.4:1/0;for(let o=1;o<=3;o++)for(let s=0;s<10;s++){let c=s/10*Math.PI*2,l=this.topAt(e+Math.cos(c)*n*o/3,t+Math.sin(c)*n*o/3);!l||l===r||v6(l)>=a||(i=l,a=v6(l))}return i}heightAt(e,t){return y6(this.#c(this.field,e,t),this.height)}clearance(e,t,n){let r=0;for(let i=0;i<9;i++){let a=i/8*Math.PI*2,o=i===8?0:n;r=Math.max(r,this.#c(this.field,e+Math.cos(a)*o,t+Math.sin(a)*o))}return y6(r,this.height)}rimAt(e,t,n=0){let r=Math.max(Math.abs(e)-this.width/2,t-this.depth/2)+n;return this.height+p6+Math.min(r,0)*m6}trailAt(e,t){let n=Math.abs(e)<this.width/2&&Math.abs(t)<this.depth/2;return Math.max(this.rimAt(e,t),n?this.heightAt(e,t):-1/0)}light(e,t,n){let r=Math.min(this.width/2-Math.abs(e),this.depth/2-Math.abs(n)),i=.3*Math.exp(-Math.max(r,0)/.035)*Math.max(0,1-t/this.height),a=Math.max(0,this.#c(this.around,e,n)-t);return Math.max(.28,1-a*17-i)}#c(e,t,n){let r=Math.min(Math.max((t+this.width/2)/u6-.5,0),this.nx-1.001),i=Math.min(Math.max((n+this.depth/2)/u6-.5,0),this.nz-1.001),a=Math.floor(r),o=Math.floor(i),s=r-a,c=i-o,l=o*this.nx+a;return(e[l]*(1-s)+e[l+1]*s)*(1-c)+(e[l+this.nx]*(1-s)+e[l+this.nx+1]*s)*c}#l(e){let{profile:t,target:n}=e,r=Math.cos(n.angle),i=Math.sin(n.angle),a=t.radius+u6,o=(e,t)=>Math.max(0,Math.floor((e-a+t)/u6)),s=(e,t,n)=>Math.min(n-1,Math.ceil((e+a+t)/u6)),c=s(n.x,this.width/2,this.nx),l=s(n.z,this.depth/2,this.nz),u=0;for(let e=o(n.z,this.depth/2);e<=l;e++){let a=(e+.5)*u6-this.depth/2-n.z;for(let s=o(n.x,this.width/2);s<=c;s++){let o=(s+.5)*u6-this.width/2-n.x,c=g6(t,o*r-a*i,o*i+a*r);c<0||t.high[c]===-1/0||(this.#n[u]=e*this.nx+s,this.#r[u]=t.high[c],this.#i[u]=t.low[c],u++)}}return u}#u(e){let{target:t,profile:n,cloth:r}=e,i=Math.abs(Math.cos(t.angle)),a=Math.abs(Math.sin(t.angle)),o=r?.72:1,s=Math.max(0,this.width/2-d6-(i*n.halfX+a*n.halfZ)*o),c=Math.max(0,this.depth/2-d6-(a*n.halfX+i*n.halfZ)*o);Math.abs(t.x)>s&&(t.x=Math.sign(t.x)*s,e.vx*=-.25),Math.abs(t.z)>c&&(t.z=Math.sign(t.z)*c,e.vz*=-.25)}#d(e,t){let{target:n}=e,r=0,i=0,a=0,o=0,s=0,c=0,l=0,u=e=>{let t=this.#n[e];return{at:t,dx:(t%this.nx+.5)*u6-this.width/2-n.x,dz:(Math.floor(t/this.nx)+.5)*u6-this.depth/2-n.z}};for(let e=0;e<t;e++)r+=this.field[this.#n[e]];let d=r/Math.max(t,1);for(let e=0;e<t;e++){let{at:t,dx:n,dz:r}=u(e),c=this.field[t]-d;i+=c*n,a+=c*r,o+=n*n,s+=r*r}o>t*2e-4&&(c=Math.min(Math.max(i/o,-.32),.32)),s>t*2e-4&&(l=Math.min(Math.max(a/s,-.32),.32));let f=0;for(let e=0;e<t;e++){let{at:t,dx:n,dz:r}=u(e);f=Math.max(f,this.field[t]-c*n-l*r-this.#i[e])}let p=y6(f+.005,this.height)/.005-y6(f,this.height)/.005,m=1/0;for(let e=0;e<t;e++){let{at:t,dx:n,dz:r}=u(e),i=c*n+l*r,a=f+i+this.#r[e];this.field[t]=Math.max(this.field[t],a),m=Math.min(m,y6(a,this.height)-i*p-this.#r[e])}n.y=Math.max(0,t?m:y6(f,this.height)),n.slopeX=c*p,n.slopeZ=l*p}#f(e,t){let n=e.cloth,r=e.wanted;this.#a.length<n.count&&(this.#a=new Float32Array(n.count));let i=this.#a,{target:a,profile:o}=e,{drape:s,thickness:c}=n.spec;this.#p(a.x,a.z,o.radius+.03,s);let l=Math.cos(a.angle),u=Math.sin(a.angle),d=this.width/2-d6,f=this.depth/2-d6;for(let e=0;e<n.count;e++){let t=n.loose[e*2],o=n.loose[e*2+1],s=a.x+t*l+o*u,p=a.z-t*u+o*l,m=Math.min(Math.max(s,-d),d),h=Math.min(Math.max(p,-f),f),g=Math.min(Math.abs(s-m)+Math.abs(p-h),.07),_=n.edge[e]?.0012:c+n.crease[e];r[e*3]=m-Math.sign(s-m)*g*.12;let v=this.#c(this.#e,m,h)+_+g*.6;r[e*3+1]=y6(v,this.height),i[e]=v,r[e*3+2]=h-Math.sign(p-h)*g*.12}e.follow.fill(15),a.y=y6(this.#c(this.#e,a.x,a.z),this.height),a.slopeX=a.slopeZ=0;for(let e=0;e<t;e++){let t=this.#n[e];this.field[t]=Math.max(this.field[t],this.#e[t]+c)}for(let e=0;e<n.count;e++){let t=Math.min(Math.floor((r[e*3]+this.width/2)/u6),this.nx-1),n=Math.min(Math.floor((r[e*3+2]+this.depth/2)/u6),this.nz-1),a=Math.max(n,0)*this.nx+Math.max(t,0);this.field[a]=Math.max(this.field[a],i[e])}}#p(e,t,n,r){let{nx:i,nz:a,field:o}=this,s=this.#e,c=Math.max(0,Math.floor((e-n+this.width/2)/u6)),l=Math.min(i-1,Math.ceil((e+n+this.width/2)/u6)),u=Math.max(0,Math.floor((t-n+this.depth/2)/u6)),d=Math.min(a-1,Math.ceil((t+n+this.depth/2)/u6)),f=this.#t;for(let e=Math.max(u-1,0);e<=Math.min(d+1,a-1);e++)for(let t=c;t<=l;t++){let n=e*i+t,r=o[n];t>0&&o[n-1]>r&&(r=o[n-1]),t<i-1&&o[n+1]>r&&(r=o[n+1]),f[n]=r}for(let e=u;e<=d;e++)for(let t=c;t<=l;t++){let n=e*i+t,r=f[n];e>0&&f[n-i]>r&&(r=f[n-i]),e<a-1&&f[n+i]>r&&(r=f[n+i]),s[n]=r}let p=r*u6,m=p*Math.SQRT2;for(let e=u;e<=d;e++)for(let t=c;t<=l;t++){let n=e*i+t,r=s[n];t>c&&(r=Math.max(r,s[n-1]-p)),e>u&&(r=Math.max(r,s[n-i]-p),t>c&&(r=Math.max(r,s[n-i-1]-m)),t<l&&(r=Math.max(r,s[n-i+1]-m))),s[n]=r}for(let e=d;e>=u;e--)for(let t=l;t>=c;t--){let n=e*i+t,r=s[n];t<l&&(r=Math.max(r,s[n+1]-p)),e<d&&(r=Math.max(r,s[n+i]-p),t<l&&(r=Math.max(r,s[n+i+1]-m)),t>c&&(r=Math.max(r,s[n+i-1]-m))),s[n]=r}}#m(e,t,n){let{nx:r,nz:i}=this,a=this.#t;for(let t=0;t<i;t++)for(let i=0;i<r;i++){let o=0;for(let a=-n;a<=n;a++)o+=e[t*r+Math.min(Math.max(i+a,0),r-1)];a[t*r+i]=o/(n*2+1)}for(let e=0;e<r;e++)for(let o=0;o<i;o++){let s=0;for(let t=-n;t<=n;t++)s+=a[Math.min(Math.max(o+t,0),i-1)*r+e];t[o*r+e]=s/(n*2+1)}}};function g6({cell:e,nx:t,nz:n},r,i){let a=Math.floor(r/e+t/2),o=Math.floor(i/e+n/2);return a<0||o<0||a>=t||o>=n?-1:o*t+a}function _6({profile:e,target:t},n,r){let i=n-t.x,a=r-t.z,o=Math.cos(t.angle),s=Math.sin(t.angle),c=g6(e,i*o-a*s,i*s+a*o);return c>=0&&e.top[c]!==-1/0}var v6=({profile:e})=>e.halfX*e.halfZ;function y6(e,t){let n=t*.5,r=t*.38;return e<=n?e:n+r*(1-Math.exp(-(e-n)/r))}var b6=ly.backpack,x6=X.square,S6=X.height-x3.depth,C6=`backpack`,w6=class{store;seed;heaps;camera;hooks;stage=new ui;#e=new ui;#t=new ui;#n=C3();#r=new Map;#i=new Map;#a=[];#o=new ts({transparent:!0,depthWrite:!1,toneMapped:!1});#s=new bp;#c=new Map;#l=null;#u=null;#d=null;#f=null;#p=[];#m=!0;constructor(e,t,n,r,i){this.store=e,this.seed=t,this.heaps=n,this.camera=r,this.hooks=i,this.stage.add(this.#e,this.#t),this.#t.add(this.#n),this.stage.visible=!1;for(let e=0;e<b6.cols*b6.rows;e++){let e=new W(new Eu(x6*.94,x6*.94),this.#o);e.rotation.x=-Math.PI/2,e.visible=!1,this.#a.push(e),this.stage.add(e)}}get opened(){return this.#l?.index??null}get#h(){return this.#l&&this.#g(this.#l.container)}#g(e){let t=this.#i.get(e);if(t)return t;let n=new h6(X.width,X.depth,X.height);this.#i.set(e,n);let r=new Set(this.store.inContainer(e).map(({id:e})=>e));for(let[t,i,a,o]of this.heaps.get(e)??[]){if(!r.delete(t))continue;let{body:e}=this.#R(t);Object.assign(e.target,{x:i,z:a,angle:o}),n.add(e)}{let t=n,i=[...r].map(e=>this.#R(e).body),a=Z(this.seed+o3(e));i.forEach((e,n)=>{let r=(.31+n*.618034+a()*.18)%1,i=(.17+n*.414214+a()*.22)%1;e.target.x=(r-.5)*t.width*.86,e.target.z=(i-.5)*t.depth*.86,e.target.angle=Q(a,-Math.PI,Math.PI),t.add(e)}),t.settleNow()}let i=(e,t,r)=>n.light(e,t,r);for(let{id:e}of n.bodies)this.#R(e).sync(i);return n}heapOf(e){let t=e=>Math.round(e*1e4)/1e4,n=this.#i.get(e);return n?n.bodies.map(({id:e,target:n})=>[e,t(n.x),t(n.z),t(n.angle)]):null}drawings(e){let t=new ui;t.add(C3());for(let n of e)t.add(this.#R(n).object.clone());return t}openDrawer(e){this.#l=e,this.#u=null;let{chest:t,index:n,container:r}=e,i=this.#g(r);t.group.add(this.stage),this.stage.position.set(0,t.drawers[n].floor,a4+o4),this.stage.quaternion.identity(),this.#e.clear();for(let{id:e}of this.store.inContainer(r))this.#e.add(this.#R(e).object);for(let e of i.bodies)e.vz=.05+.05*Math.random();i.wake(),t.drawers[n].shade(i),this.#_()}openBag(e,t,n){this.#l=null,this.#u=this.store.inHands()?.id??null,e.add(this.stage),this.stage.position.copy(t),this.stage.rotation.set(0,n,0),this.#e.clear(),this.#e.position.set(0,0,0),this.#u&&(this.stage.add(this.#R(this.#u).object),this.#S(1)),this.#_()}#_(){this.stage.visible=!0;for(let{id:e}of this.store.packedIn(C6)){let t=this.#R(e);this.#t.add(t.object),this.#C(t,e,0),t.body.arrive()}this.#m=!0}shut(){this.finish(),this.#u&&this.#N(this.#u),this.#u=null,this.#l=null,this.stage.visible=!1,this.stage.removeFromParent()}slide(e,t){this.#l&&(this.#l.chest.drawers[this.#l.index].group.position.z=a4+e*o4,this.#e.position.z=(e-1)*o4);let n=(1-t)*.75;this.#t.position.set(this.#d?.beside?n:0,-n*.35,this.#d?.beside?0:n)}arrange(e){let t=this.#d;if(this.#d=e,this.#n.position.set(e.bagX,S6,e.bagZ),!(!t||t.bagX===e.bagX&&t.bagZ===e.bagZ)){this.finish();for(let{id:n}of this.store.packedIn(C6))this.#r.get(n)?.body.shift(e.bagX-t.bagX,e.bagZ-t.bagZ);this.#m=!0}}down(e,t,n){if(this.#f){this.#f.dragging&&(this.#f.turned=!this.#f.turned);return}let r=this.#T(t,n);if(!r){this.hooks.touched(null);return}let i=this.store.get(r.look.body.id);this.hooks.touched(i.id);let{target:a}=r.look.body,o=a.x-r.x,s=a.z-r.z,c=Math.cos(a.angle),l=Math.sin(a.angle);this.#f={pointer:e,id:i.id,look:r.look,from:i.location,startX:t,startY:n,px:t,py:n,dragging:!1,x:r.x,z:r.z,vx:0,vz:0,offX:o,offZ:s,holdX:-o*c+s*l,holdZ:-o*l-s*c,over:+(i.location.place===`grid`),turned:i.location.place===`grid`&&i.location.turned,plan:null,above:[],pulled:0}}move(e,t,n,r){let i=this.#f;if(!i||i.pointer!==e)return;if(!i.dragging){if(Math.hypot(t-i.startX,n-i.startY)<fy.tapPixels)return;this.#E(i)}i.px=t,i.py=n;let{x:a,z:o}=this.#z(t,n,X.height),s=a-i.x,c=o-i.z;i.above.length&&(this.#h?.tug(i.above,i.x,i.z,s,c),i.pulled+=Math.hypot(s,c),i.pulled>i.look.body.profile.radius*1.3&&(i.above=[]));let l=Math.min(1,r*18);i.vx+=(s/Math.max(r,.004)-i.vx)*l,i.vz+=(c/Math.max(r,.004)-i.vz)*l,i.x=a,i.z=o}up(e){let t=this.#f;t&&t.pointer===e&&(t.dragging?this.#D(t):t.from.place===`grid`&&this.#I(t.id),this.#L())}letGo(){this.#f?.dragging&&this.#P(this.#f),this.#L()}finish(){this.letGo();for(let e of this.#p.splice(0))this.#j(e)}#v(){return this.store.packedIn(C6).filter(({id:e})=>!this.#p.some(t=>t.id===e))}get busy(){return this.#f!==null}step(e){let t=this.#m;return this.#m=!1,this.#f?.dragging&&(this.#w(this.#f,e),t=!0),this.#W(this.#f?.plan??null),this.#u&&!(this.#f?.dragging&&this.#f.id===this.#u)&&this.#S(e)&&(t=!0),this.#A(e)&&(t=!0),this.#y(e)&&(t=!0),this.#x(e)&&(t=!0),t}#y(e){let t=this.#h;if(!t||!this.#l)return!1;let n=t.step(e),r=(e,n,r)=>t.light(e,n,r);for(let e of t.bodies)e.moved&&this.#R(e.id).sync(r);if(n&&this.#l.chest.drawers[this.#l.index].shade(t),this.#b&&!n){for(let e of t.bodies)this.#R(e.id).sync(r);this.hooks.heapChanged(this.#l.container)}return this.#b=n,n}#b=!1;#x(e){let t=!1;for(let{id:n}of this.#v()){if(this.#f?.dragging&&this.#f.id===n)continue;let r=this.#R(n);this.#C(r,n,e),r.body.ease(e,17)&&(t=!0),r.body.moved&&r.sync(null)}return t}#S(e){let t=this.#R(this.#u),{body:n}=t;Object.assign(n.target,{x:0,y:.05,z:0,angle:E6(n.pose.angle,!1),slopeX:0,slopeZ:0}),n.cloth&&(eb(n,1,0,0,0),n.follow.fill(19));let r=!0;return e>=1?n.arrive():r=n.ease(e,17),n.moved&&t.sync(null),r}#C(e,t,n){let r=this.store.get(t);if(r.location.place!==`grid`)return;let{body:i}=e,{x:a,z:o}=this.#U(ay(r.type).footprint,r.location),s=this.#f?.plan,c=s?.kind===`swap`&&s.other===t,l=0,u=this.#c.get(t);u!==void 0&&(u<=0?this.#c.delete(t):(this.#c.set(t,u-n),l=Math.sin(u*62)*u*.045));let{target:d}=i;d.x=a+l,d.y=S6+.002+(c?.03:0),d.z=o,d.angle=E6(i.pose.angle,r.location.turned),d.slopeX=d.slopeZ=0,i.cloth&&(eb(i,1,0,0,0),i.follow.fill(19))}#w(e,t){let{body:n}=e.look,r=this.#V(e),i=r===`bag`;this.hooks.dragging(r===`out`),e.over+=(+!!i-e.over)*(1-Math.exp(-15*t));let a=Math.exp(-9*t);e.vx*=a,e.vz*=a;let{target:o}=n;o.x=e.x+z.lerp(e.offX,0,e.over),o.z=e.z+z.lerp(e.offZ,-X.aboveThumb,e.over);let s=this.#h,c=i||!s?0:s.clearance(o.x,o.z,Math.min(n.profile.radius,.09)),l=s?.rimAt(o.x,o.z,n.cloth?0:n.profile.radius)??0;if(o.y=z.lerp(Math.max(c,.05,l)+.045,X.height+.012,e.over),i){let{footprint:t}=ay(this.store.get(e.id).type),n={id:e.id,footprint:t,turned:e.turned},[r,i]=this.#H(o.x,o.z);e.plan=function(e,t,n,r,i,a){let o=t.filter(e=>e.id!==n.id),s=[n.turned,!n.turned];for(let t of s){let a=yy(e,n.footprint,t,r,i,vy).find(t=>_y(e,o,n.footprint,t));if(a)return{kind:`fit`,spot:a}}for(let t of s){let[s]=yy(e,n.footprint,t,r,i,vy);if(!s)continue;let c=gy(o,n.footprint,s),l=c[0];if(c.length!==1||!l)continue;if(!a)return{kind:`swap`,spot:s,other:l.id,otherSpot:null};let u=by(e,[...o.filter(e=>e.id!==l.id),{...s,id:n.id,footprint:n.footprint}],l,a);if(u)return{kind:`swap`,spot:s,other:l.id,otherSpot:u}}let[c]=yy(e,n.footprint,n.turned,r,i,vy);return{kind:`refuse`,spot:c??{col:0,row:0,turned:n.turned}}}(b6,this.#v(),n,r,i,T6(e.from));let a=e.plan.kind===`refuse`?e.turned:e.plan.spot.turned;o.angle=E6(o.angle,a)}else e.plan=null;o.slopeX=z.clamp(e.vx*.16,-.3,.3),o.slopeZ=z.clamp(e.vz*.16,-.3,.3),n.cloth&&eb(n,z.smoothstep(e.over,.05,.95),1,e.holdX,e.holdZ,s),n.ease(t,30),e.look.sync(null)}#T(e,t){let n=this.#z(e,t,X.height);if(this.#B(n.x,n.z)===`bag`){let r=this.#z(e,t,S6+.03),[i,a]=this.#H(r.x,r.z),o=null;for(let e of this.#v()){let{cols:t,rows:n}=hy(e.footprint,e.turned),r=Math.hypot(Math.max(e.col-i,0,i-e.col-t),Math.max(e.row-a,0,a-e.row-n));r<.3&&(!o||r<o.away)&&(o={id:e.id,away:r})}return o&&{look:this.#R(o.id),...n}}let r=this.#h;if(!r)return this.#u&&Math.hypot(n.x,n.z)<Math.max(this.#R(this.#u).body.profile.radius*1.2,.09)?{look:this.#R(this.#u),...n}:null;let i=n;for(let n=0;n<4;n++)i=this.#z(e,t,r.heightAt(i.x,i.z));let a=r.pick(i.x,i.z,fy.aimAssistMetres);return a&&{look:this.#R(a.id),...n}}#E(e){e.dragging=!0;let{look:t}=e;e.from.place===`container`&&(e.above=this.#h.remove(t.body)),t.body.vx=t.body.vz=t.body.spin=0,this.stage.add(t.object)}#D(e){let{id:t,look:n}=e,r=this.#V(e);if(r===`heap`&&Math.hypot(e.vx,e.vz)>X.flick&&this.#B(e.x+e.vx*X.flickCarry,e.z+e.vz*X.flickCarry)===`out`&&(r=`out`),r===`out`){this.#l?this.#O(e):this.#M(e);return}if(r===`heap`){this.store.move({[t]:{place:`container`,container:this.#l.container}}),this.#F(n,e.vx*.3,e.vz*.3);return}for(let e of this.#p.splice(0))this.#j(e);let{plan:i}=e;if(!i||i.kind===`refuse`){this.#P(e),this.#c.set(t,.3);return}let a={place:`grid`,space:C6,...i.spot};if(i.kind===`fit`)this.store.move({[t]:a});else{let n=this.#R(i.other),r=i.otherSpot?{place:`grid`,space:C6,...i.otherSpot}:e.from;this.store.move({[t]:a,[i.other]:r}),r.place===`container`?(n.body.pose.x=n.body.target.x=z.clamp(e.look.body.target.x,-.2,.2),n.body.pose.z=n.body.target.z=.06,this.#F(n,0,-.15)):r.place===`hands`&&(this.stage.add(n.object),this.#u=i.other)}this.#u===t&&(this.#u=null),this.#t.add(n.object)}#O(e){let{id:t,look:n}=e,r=this.#k(n.body,e.vx,e.vz),[i,a]=r.along===`x`?[e.vx*r.sign,e.vz]:[e.vz,e.vx];this.#p.push({id:t,look:n,exit:r,speed:z.clamp(i,X.leaveSpeed,X.leaveSpeed*2),across:z.clamp(a,-.6,.6),time:0})}#k(e,t,n){let{left:r,right:i,near:a}=this.#d.edges,{x0:o,x1:s,z0:c,z1:l}=tb(e);this.stage.updateWorldMatrix(!0,!1);let u=this.stage.getWorldQuaternion(new fn),d=[{along:`x`,sign:-1,edge:r},{along:`x`,sign:1,edge:i},{along:`z`,sign:1,edge:a}],f=d.map(({along:e,sign:r,edge:i})=>{let a=e===`x`,d=a?r<0?s-i:i-o:i-c,f=(a?s-o:l-c)+.04,[p,m]=a?[Math.max(c,-X.depth/2+.02),l]:[o,s],h=(a?new V(r,0,0):new V(0,0,1)).applyQuaternion(u),g=f;for(let e of[.1,.5,.9]){let t=z.lerp(p,m,e),n=a?new V(i,X.height,t):new V(t,X.height,i);g=Math.min(g,this.hooks.room(this.stage.localToWorld(n),h,f))}return d-.3*(a?t*r:n)+(g<f?10+f-g:0)});return d[f.indexOf(Math.min(...f))]}#A(e){return this.#p.length?(this.#p=this.#p.filter(t=>{let{look:n,exit:r,speed:i,across:a}=t,{body:o}=n;t.time+=e;let{low:s,z0:c}=tb(o),l=Math.min(Math.max(X.height+.015-s,0),e*1.6),u=r.sign*i*e,d=a*e,f=Math.min(Math.max(-X.depth/2+.015-c,0),e*1.6);r.along===`x`?o.shift(u,f||Math.max(d,-X.depth/2+.015-c),l):o.shift(d,u,l),n.sync(null);let p=tb(o);return(r.along===`x`?r.sign>0?p.x0-r.edge:r.edge-p.x1:p.z0-r.edge)<.012&&t.time<.7||(this.#j(t),!1)}),!0):!1}#j({id:e,look:t,exit:n,speed:r,across:i}){let{body:a}=t,{x:o,y:s,z:c,angle:l}=a.pose;this.stage.updateWorldMatrix(!0,!1);let u=this.stage.localToWorld(new V(o,s,c)),d=this.stage.getWorldQuaternion(new fn),f=d.clone().multiply(new fn().setFromAxisAngle(new V(0,1,0),l)),p=n.sign*r*.42,m=(n.along===`x`?new V(p,0,i*.5):new V(i*.5,0,p)).applyQuaternion(d),h=null;if(a.points){h=new Float32Array(a.points.length);let e=new V;for(let t=0;t<h.length;t+=3)this.stage.localToWorld(e.fromArray(a.points,t)).toArray(h,t)}this.#N(e),this.hooks.thrown({id:e,at:u,turn:f,velocity:m,points:h})}get blocks(){let{bagX:e,bagZ:t}=this.#d,[n,r]=[x3.width/2+r2,x3.length/2+r2];return[{low:new V(-X.width/2-t2,-.012,-X.depth/2),high:new V(X.width/2+t2,X.height,X.depth/2+n2)},{low:new V(e-n,S6-.01,t-r),high:new V(e+n,S6+x3.depth,t+r)}]}#M(e){let{id:t}=e;this.#u!==t&&(this.#u?(this.#P(e),this.#c.set(t,.3)):(this.store.move({[t]:{place:`hands`,rest:0}}),this.#u=t,this.hooks.takenOut()))}#N(e){let t=this.#r.get(e);t&&(t.object.removeFromParent(),t.dispose(),this.#r.delete(e))}#P(e){if(e.from.place===`hands`)return;if(e.from.place===`grid`){this.#t.add(e.look.object);return}let{target:t}=e.look.body;t.x=z.clamp(t.x,-.22,.22),t.z=z.clamp(t.z,-.14,.14),this.#F(e.look,0,0)}#F(e,t,n){let{body:r}=e;r.vx=z.clamp(t,-.5,.5),r.vz=z.clamp(n,-.5,.5),r.spin=z.clamp((t-n)*2,-1.5,1.5),this.#h.add(r),this.#e.add(e.object),this.hooks.heapChanged(this.#l.container)}#I(e){let t=function(e,t,n){let r=t.find(e=>e.id===n);if(!r)return null;let i=t.filter(e=>e.id!==n),{cols:a,rows:o}=hy(r.footprint,r.turned);return yy(e,r.footprint,!r.turned,r.col+a/2,r.row+o/2,xy).find(t=>_y(e,i,r.footprint,t))??null}(b6,this.#v(),e);t?this.store.move({[e]:{place:`grid`,space:C6,...t}}):this.#c.set(e,.3),this.#m=!0}#L(){this.#f?.dragging&&this.hooks.dragging(null),this.#f=null,this.#m=!0}#R(e){let t=this.#r.get(e);if(!t){let{type:n,variation:r}=this.store.get(e);t=new l6(e,n,r),this.#r.set(e,t)}return t}#z(e,t,n){let{clientWidth:r,clientHeight:i}=document.querySelector(`#view`);this.#s.setFromCamera(new B(e/r*2-1,1-t/i*2),this.camera);let a=this.stage.getWorldPosition(new V).y+n,o=this.#s.ray.intersectPlane(new bo(new V(0,1,0),-a),new V)??new V,{x:s,z:c}=this.stage.worldToLocal(o);return{x:s,z:c}}#B(e,t){let{bagX:n,bagZ:r}=this.#d,i=(n,r,i,a)=>Math.hypot(Math.max(Math.abs(e-i)-n/2,0),Math.max(Math.abs(t-a)-r/2,0)),a=i(x3.width,x3.length,n,r),o=this.#l?i(X.width,t<0?1/0:X.depth,0,0):1/0;return Math.min(a,o)>X.forgive?`out`:a<o?`bag`:`heap`}#V(e){return this.hooks.inZone(e.px,e.py)?`out`:this.#B(e.x,e.z)}#H(e,t){let{bagX:n,bagZ:r}=this.#d;return[(e-n)/x6+b6.cols/2,(t-r)/x6+b6.rows/2]}#U(e,t){let{cols:n,rows:r}=hy(e,t.turned),{bagX:i,bagZ:a}=this.#d;return{x:i+(t.col+n/2-b6.cols/2)*x6,z:a+(t.row+r/2-b6.rows/2)*x6}}#W(e){let t=0;if(e&&this.#f&&this.#d){let{footprint:n}=ay(this.store.get(this.#f.id).type),{cols:r,rows:i}=hy(n,e.spot.turned);this.#o.color.set({fit:`#e9e2c2`,swap:`#d9b36a`,refuse:`#a8402f`}[e.kind]),this.#o.opacity=e.kind===`refuse`?.5:.34;for(let n=0;n<r;n++)for(let r=0;r<i;r++){let i=this.#a[t++];if(!i)continue;let{x:a,z:o}=this.#U({cols:1,rows:1},{col:e.spot.col+n,row:e.spot.row+r,turned:!1});i.position.set(a,e.kind===`fit`?S6+.004:X.height-.002,o),i.visible=!0}}for(let e=t;e<this.#a.length;e++)this.#a[e].visible=!1}whereIs(e){let{x:t,z:n,y:r}=this.#R(e).body.target,i=this.stage.localToWorld(new V(t,r,n)).project(this.camera),{clientWidth:a,clientHeight:o}=document.querySelector(`#view`);return{x:(i.x+1)/2*a,y:(1-i.y)/2*o}}whatIsAt(e,t){return this.#T(e,t)?.look.body.id??null}square(e,t){let{x:n,z:r}=this.#U({cols:1,rows:1},{col:e,row:t,turned:!1}),i=this.stage.localToWorld(new V(n,X.height,r)).project(this.camera),{clientWidth:a,clientHeight:o}=document.querySelector(`#view`);return{x:(i.x+1)/2*a,y:(1-i.y)/2*o}}},T6=e=>e.place===`grid`?e:null;function E6(e,t){let n=t?Math.PI:Math.PI*2,r=t?Math.PI/2:0;return r+Math.round((e-r)/n)*n}function eb(e,t,n,r,i,a=null){let o=e.cloth,s=e.wanted,c=e.follow,{x:l,y:u,z:d,angle:f}=e.target,p=Math.cos(f),m=Math.sin(f);for(let e=0;e<o.count;e++){let f=o.loose[e*2],h=o.loose[e*2+1],g=Math.hypot(f-r,h-i),_=1-.2*n*Math.min(1,g*5);f=r+(f-r)*_,h=i+(h-i)*_;let v=Math.min(1,.4/o.spec.drape),y=n*Math.min(.075,g*g*2.6)*(1-v*.8),b=o.crease[e]*1.6+.004-y,x=z.lerp(f,o.folded[e*3],t),S=z.lerp(b,o.folded[e*3+1],t),C=z.lerp(h,o.folded[e*3+2],t),w=l+x*p+C*m,T=d-x*m+C*p;s[e*3]=w;let E=a?Math.max(0,a.trailAt(w,T)+.007+o.crease[e]-u-S):0;s[e*3+1]=u+S+E*(1-t),s[e*3+2]=T,c[e]=z.lerp(34/(1+g*13),24,t)}}function tb({points:e,pose:t,profile:n}){if(!e){let{x:e,y:r,z:i}=t,a=n.radius;return{x0:e-a,x1:e+a,z0:i-a,z1:i+a,low:r}}let[r,i,a,o,s]=[1/0,-1/0,1/0,-1/0,1/0];for(let t=0;t<e.length;t+=3)r=Math.min(r,e[t]),i=Math.max(i,e[t]),s=Math.min(s,e[t+1]),a=Math.min(a,e[t+2]),o=Math.max(o,e[t+2]);return{x0:r,x1:i,z0:a,z1:o,low:s}}function nb(e,t,n){let r=e.getAttribute(`position`),i=e.getAttribute(`normal`),a=new Float32Array(r.count*2),o=new Float32Array(r.count*2);for(let e=0;e<r.count;e++){let s=r.getX(e)+t[0],c=r.getY(e)+t[1],l=r.getZ(e)+t[2],u=Math.abs(i.getX(e)),d=Math.abs(i.getY(e)),f=Math.abs(i.getZ(e)),p=(s-n.x0)/(n.x1-n.x0),m=(l-n.z0)/(n.z1-n.z0),h=c/dv;d>u&&d>f?(a.set([s,l],e*2),o.set([p,m],e*2)):u>f?(a.set([l,c],e*2),o.set([m,h],e*2)):(a.set([s,c],e*2),o.set([p,h],e*2))}e.setAttribute(`uv`,new Ta(a,2)),e.setAttribute(`uv1`,new Ta(o,2))}function $(e,t,n,r=mv[0]){let i=new xc(...e);nb(i,t,r);let a=new W(i,n);return a.position.set(...t),a.castShadow=a.receiveShadow=!0,a}var rb=new Map;function ib(e,t){let n=`${e}/${t}`,r=rb.get(n)??new pd({color:e,roughness:t});return rb.set(n,r),r}var ab=e=>ib(e,.42),ob=e=>ib(e,.95),sb=ab(`#dcd7c8`),cb=ab(`#d6d0be`),lb=new pd({color:`#8f7a48`,roughness:.38,metalness:.75}),ub=function(){let e=new _c(c2(256,256,e=>{let t=e.createImageData(256,256),n=e=>1-.62*Math.exp(-Math.min(e,1-e)*11);for(let e=0;e<256;e++)for(let r=0;r<256;r++){let i=255*n((r+.5)/256)*n((e+.5)/256);t.data.set([i,i,i,255],(e*256+r)*4)}e.putImageData(t,0,0)}));return e.channel=1,e}(),db=function(){let e=Z(11),t=1024,n=Array.from({length:8},()=>({joint:e()*t,tones:[Q(e,-9,9),Q(e,-9,9)]})),r=c2(t,t,r=>{n.forEach(({joint:n,tones:i},a)=>{let o=a*128;for(let[e,a,s]of[[i[0],0,n],[i[1],n,t]])r.fillStyle=`rgb(${128+e}, ${97+e*.85}, ${68+e*.7})`,r.fillRect(o,a,128,s-a);r.save(),r.beginPath(),r.rect(o,0,128,t),r.clip();for(let n=0;n<34;n++){let n=o+e()*128,i=Q(e,2,7),a=e()*Math.PI*2;r.strokeStyle=e()<.75?`rgba(58,36,20,${Q(e,.05,.22)})`:`rgba(214,176,128,0.09)`,r.lineWidth=Q(e,.6,2.6),r.beginPath();for(let e=0;e<=t;e+=32)r.lineTo(n+Math.sin(e/t*Math.PI*2+a)*i,e);r.stroke()}if(e()<.7){let n=o+Q(e,.25,.75)*128,i=e()*t;for(let e=5;e>0;e--)r.fillStyle=`rgba(52,30,16,${.12+(5-e)*.07})`,r.beginPath(),r.ellipse(n,i,e*2.4,e*4.6,0,0,Math.PI*2),r.fill()}r.restore(),r.fillStyle=`rgba(24,15,9,0.88)`,r.fillRect(o,0,3.5,t),r.fillRect(o,n,128,3),r.fillStyle=`rgba(30,20,14,0.8)`;for(let e of[.22,.78])r.beginPath(),r.arc(o+128*e,(n+14)%t,2.6,0,Math.PI*2),r.fill()}),f2(r,e,9e3,.1)}),i=c2(t,t,e=>{n.forEach(({joint:n},r)=>{let i=r*128,a=e.createLinearGradient(i,0,i+128,0);a.addColorStop(0,`#8a8a8a`),a.addColorStop(.5,`#c4c4c4`),a.addColorStop(1,`#8a8a8a`),e.fillStyle=a,e.fillRect(i,0,128,t),e.fillStyle=`#000`,e.fillRect(i,0,4,t),e.fillRect(i,n,128,4)})});return{map:l2(r,[1.2,2.4]),bump:l2(i,[1.2,2.4],!1)}}();function fb(e,t,n,r){return n===`front`?e.position.set(r,0,t.z0):(e.position.set(t.x1,0,r),e.rotation.y=-Math.PI/2),e}function pb({width:e,bottom:t,height:n}){let r=new ui,i=-.14,a=t+n,o=n>1.2,s=o?a-.36:a,c=.055,l=e>1.5?3:2;r.add($([e,c,.09],[0,t+c/2,i],sb),$([e,c,.09],[0,a-c/2,i],sb)),o&&r.add($([e,c,.08],[0,s,i],sb));for(let a=0;a<=l;a++){let o=a===0?c/2:a===l?-.0275:0;r.add($([c,n,.085],[-e/2+a*e/l+o,t+n/2,i],sb))}for(let n of l===3?[-1,1]:[1]){let i=l===3?n*e/3:e/4,a=e/l-c,o=s-t-c*1.5,u=t+c+o/2;r.add($([a,.035,.05],[i,u-o/2+.017,-.1],sb),$([a,.035,.05],[i,u+o/2-.017,-.1],sb),$([.035,o,.05],[i-a/2+.017,u,-.1],sb),$([.035,o,.05],[i+a/2-.017,u,-.1],sb),$([.2,.01,.014],[i,u-o/2+.045,-.06800000000000002],lb),$([.014,.1,.02],[i-n*(a/2-.017),u,-.06600000000000002],lb))}return r.add($([e+.12,.035,.3],[0,t-.012,-.08],sb)),r}function mb(e,t,n,r){let i=Z(n),a=new Eu(t,1.72,72,20),o=a.getAttribute(`position`),s=i()*6;for(let e=0;e<o.count;e++){let n=o.getX(e)/t+.5,r=.5-o.getY(e)/1.72,i=Math.sin(n*Math.PI*13+s+Math.sin(r*2.2+n*5)*.5);o.setZ(e,i*(.028+r*.02)+Math.sin(n*7+s)*.014),o.setX(e,o.getX(e)*(1-.1*Math.sin(r*Math.PI)))}a.computeVertexNormals();let c=new W(a,r);return c.position.set(e,1.44,.12),c.castShadow=c.receiveShadow=!0,c}function hb({width:e},t,n){let r=new ui,i=new pd({color:t,roughness:1,side:2}),a=new pd({color:`#4c3524`,roughness:.6});r.add(mb(-e/2-.06,.5,n,i),mb(e/2+.1,.4,n+5,i));let o=new W(new Sc(.014,.014,e+.8,12),a);o.rotation.z=Math.PI/2,o.position.set(0,2.31,.12),o.castShadow=!0,r.add(o);for(let t of[-1,1]){let n=new W(new td(.028,16,12),a);n.position.set(t*(e/2+.41),2.31,.12),r.add(n,$([.02,.05,.12],[t*(e/2+.33),2.3,.06],a))}return r}function gb({at:e,width:t,height:n},r,i){let a=new ui,o=(r+i)/2,s=i-r+.004;for(let c of[-1,1]){a.add($([s,n,.02],[o,n/2,e+c*(t/2-.009)],sb));for(let o of[r-.012,i+.012])a.add($([.024,n+.07,.07],[o,(n+.07)/2,e+c*(t/2+.03)],sb));if(c>0)for(let n of[.24,1.78])a.add($([.05,.09,.003],[o,n,e+t/2-.02],ab(`#a9a291`)))}a.add($([s,.02,t],[o,n-.009,e],sb));for(let o of[r-.012,i+.012])a.add($([.024,.07,t+.13],[o,n+.035,e],sb));return a.add($([s+.02,.004,t-.03],[o,.002,e],d4(`oak`))),a}function _b(e,t,n){let r=new ui,i=new W(new rd(new al([new V(0,dv,0),new V(.005,dv-.25,-.003),new V(0,dv-.46,0)]),12,.0035,6),ob(`#cbc5b6`)),a=new W(new Sc(.045,.03,.03,24),ob(`#a5a092`));a.position.y=dv-.015;let o=new W(new Sc(.014,.02,.055,16),n);o.position.y=dv-.48;let s=new W(new td(.03,24,18),new pd({color:`#d8d4c8`,roughness:.12,transparent:!0,opacity:.5}));return s.scale.y=1.2,s.position.y=dv-.54,r.add(i,a,o,s),r.position.set(e,0,t),r}var vb={colour:`#cfd9de`,strength:26,spread:1.05,near:1.35},yb=e=>new V(mv[e].light,2,mv[e].z0-.7),bb=e=>new V(mv[e].light,.4,1.5),xb=e=>new V(mv[e].light+.4,.32,.1),Sb=1.5,Cb=e=>document.querySelector(e);function wb(e){let{name:t,detail:n}=function(e,t){let n=ay(e),r=n.variations[t];return{name:r?.name??n.name,detail:r?.detail??``}}(e.type,e.variation);return n?`${t} (${n})`:t}var Tb=class{#e=Cb(`#label`);#t=Cb(`#main`);#n=Cb(`#other`);#r=Cb(`#turn`);#i=Cb(`#tip`);#a=Cb(`#bag`);#o=Cb(`#close`);#s=Cb(`#words`);#c=Cb(`#zone`);#l=``;constructor(e,t){let n=(t,n)=>t.addEventListener(`click`,()=>e(n));n(this.#t,`main`),n(this.#n,`other`),n(this.#i,`tip`),n(this.#a,`bag`),n(this.#o,`close`);let r=this.#r,i=null;r.addEventListener(`pointerdown`,e=>{r.setPointerCapture(e.pointerId),i={id:e.pointerId,x:e.clientX,far:!1}}),r.addEventListener(`pointermove`,e=>{if(!i||i.id!==e.pointerId)return;let n=e.clientX-i.x;!i.far&&Math.abs(n)<fy.tapPixels||(i.far=!0,i.x=e.clientX,t(n*py.turnRadiansPerPixel))}),r.addEventListener(`pointerup`,e=>{i?.id===e.pointerId&&!i.far&&t(py.turnStep*Math.PI/180),i=null}),r.addEventListener(`pointercancel`,()=>i=null),r.addEventListener(`touchstart`,e=>e.preventDefault(),{passive:!1}),r.addEventListener(`contextmenu`,e=>e.preventDefault())}show(e){let t=JSON.stringify(e);if(t===this.#l)return;this.#l=t;let n=(e,t)=>{e.hidden=!t,t&&(e.textContent=t)};n(this.#e,e.label),n(this.#t,e.main),n(this.#n,e.other),n(this.#i,e.tip),n(this.#a,e.bag),n(this.#o,e.close),n(this.#s,e.words),this.#r.hidden=!e.turn,this.#t.classList.toggle(`big`,!!e.big)}zone(e,t){this.#c.hidden=e===null,e!==null&&(this.#c.textContent=e),this.#c.classList.toggle(`over`,t)}inZone(e,t){if(this.#c.hidden)return!1;let{left:n,right:r,top:i,bottom:a}=this.#c.getBoundingClientRect();return e>=n&&e<=r&&t>=i&&t<=a}tell(e,t=3){let n=Cb(`#note`);n.textContent=e,n.hidden=!1,clearTimeout(this.#u),this.#u=window.setTimeout(()=>n.hidden=!0,t*1e3)}#u=0},Eb=new WeakMap,e8=.02,t8=7,n8=.7,r8=25e-5,i8=class{cloth;solids;others;points;#e;#t;#n=null;#r=0;#i=0;#a=0;constructor(e,t,n,r,i=new Map){this.cloth=e,this.solids=t,this.others=i,this.points=Float32Array.from(n),this.#e=new Float32Array(n.length);for(let e=0;e<n.length;e+=3)r.toArray(this.#e,e);this.#t=function(e){let t=Eb.get(e);if(t)return t;let{index:n,loose:r}=e,i=[],a=[],o=[],s=new Map,c=(e,t,n)=>{i.push(e),a.push(t),o.push(n)},l=Math.min(.9,.3/e.spec.drape);for(let e=0;e<n.length;e+=3)for(let t=0;t<3;t++){let r=n[e+t],i=n[e+(t+1)%3],a=n[e+(t+2)%3],o=Math.min(r,i)*65536+Math.max(r,i),u=s.get(o);u===void 0?(s.set(o,a),c(r,i,1)):c(u,a,l*.5)}let u=Float32Array.from(i,(e,t)=>Math.hypot(r[e*2]-r[a[t]*2],r[e*2+1]-r[a[t]*2+1])),d={a:Uint16Array.from(i),b:Uint16Array.from(a),rest:u,stretch:Float32Array.from(o)};return Eb.set(e,d),d}(e)}#o(){if(this.#n&&!this.solids.anyMoving&&this.#i<.1)return this.#n;let e=new V(1/0,1/0,1/0),t=e.clone().negate(),{points:n}=this;for(let r=0;r<n.length;r+=3)e.set(Math.min(e.x,n[r]),Math.min(e.y,n[r+1]),Math.min(e.z,n[r+2])),t.set(Math.max(t.x,n[r]),Math.max(t.y,n[r+1]),Math.max(t.z,n[r+2]));return this.#i=0,e.addScalar(-.5),t.addScalar(.1),this.#n=this.solids.near(e,t)}step(e){this.#r+=e,this.#i+=e;let t=this.#o(),n=e/2,r=0;for(let e=0;e<2;e++)r=this.#s(n,t);return this.#a=r<.035?this.#a+e:0,this.#a>.16||this.#r>4.5}#s(e,t){let{points:n,cloth:r}=this,i=this.#e,{count:a,crease:o,seams:s,spec:c}=r,l=Float32Array.from(n),u=Math.exp(-2.6*e);for(let t=0;t<a*3;t+=3){i[t+1]-=9.81*e;for(let r=t;r<t+3;r++)i[r]*=u,n[r]+=i[r]*e}let{a:d,b:f,rest:p,stretch:m}=this.#t;for(let e=0;e<t8;e++){for(let e=0;e<d.length;e++){let t=d[e]*3,r=f[e]*3,i=n[r]-n[t],a=n[r+1]-n[t+1],o=n[r+2]-n[t+2],s=Math.sqrt(i*i+a*a+o*o)||1e-6,c=(s-p[e])/s*.5*m[e];n[t]+=i*c,n[t+1]+=a*c,n[t+2]+=o*c,n[r]-=i*c,n[r+1]-=a*c,n[r+2]-=o*c}for(let e=0;e<s.length;e+=2){let t=s[e]*3,r=s[e+1]*3;for(let e=0;e<3;e++)n[t+e]=n[r+e]=(n[t+e]+n[r+e])/2}}let h=0;for(let r=0;r<a;r++){let a=r*3,s=c.thickness*.4+.0016+o[r];for(let e of t)o8(e,l,n,a,s);let u=this.others.get(a8(n[a],n[a+2]));u!==void 0&&n[a+1]<u+s&&l[a+1]>u-.004&&s8(l,n,a,0,1,0,u+s-n[a+1]);for(let t=a;t<a+3;t++)i[t]=(n[t]-l[t])/e;h=Math.max(h,Math.hypot(i[a],i[a+1],i[a+2]))}return h}},a8=(e,t)=>Math.round(e/e8)*100003+Math.round(t/e8);function o8({low:e,high:t,faces:n},r,i,a,o){let[s,c,l]=[i[a],i[a+1],i[a+2]],[u,d,f]=[r[a],r[a+1],r[a+2]];if(s>t.x+o&&u>t.x+o||s<e.x-o&&u<e.x-o||c>t.y+o&&d>t.y+o||c<e.y-o&&d<e.y-o||l>t.z+o&&f>t.z+o||l<e.z-o&&f<e.z-o)return;let p=-1,m=0,h=1,g=0,_=-1/0;for(let e=0;e<n.length;e+=4){let t=n[e+3]+o,r=n[e]*s+n[e+1]*c+n[e+2]*l-t,i=n[e]*u+n[e+1]*d+n[e+2]*f-t;if(r>_&&(_=r,g=e),i>-1e-6){if(r>=-1e-7)return;let t=i<=0?0:i/(i-r);t>=m&&(m=t,p=e)}else r>0&&(h=Math.min(h,i/(i-r)))}if(p>=0?m>h:_>=0)return;let v=p>=0?p:g,[y,b,x]=[n[v],n[v+1],n[v+2]],S=n[v+3]+o-(y*s+b*c+x*l);S>0&&s8(r,i,a,y,b,x,S)}function s8(e,t,n,r,i,a,o){t[n]+=r*o,t[n+1]+=i*o,t[n+2]+=a*o;let s=t[n]-e[n],c=t[n+1]-e[n+1],l=t[n+2]-e[n+2],u=s*r+c*i+l*a;s-=r*u,c-=i*u,l-=a*u;let d=Math.hypot(s,c,l),f=n8*o+r8,p=d>f?1-(d-f)/d*.6:1;t[n]-=s*p,t[n+1]-=c*p,t[n+2]-=l*p}function c8(e,t){let n=new Int16Array(e.length);for(let r=0;r<e.length;r++)n[r]=Math.max(-32767,Math.min(32767,Math.round((e[r]-t[r%3])*1e4)));return n}function l8(e,t){return Float32Array.from(e,(e,n)=>e/1e4+t[n%3])}function u8(e,t,n,r){let i=!1;for(let a=0;a<e.length;a+=3){let o=e[a+1];o<=n+6e-4||o>r||!t(e[a],e[a+2])||(e[a+1]=n+6e-4,i=!0)}return i}var d8=0,f8=1,p8=new V,m8=new rm,h8=new bo,g8=new V,_8=new aa,v8=class{constructor(){this.tolerance=-1,this.faces=[],this.newFaces=[],this.assigned=new S8,this.unassigned=new S8,this.vertices=[]}setFromPoints(e){if(e.length>=4){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.vertices.push(new x8(e[t]));this._compute()}return this}setFromObject(e){let t=[];return e.updateMatrixWorld(!0),e.traverse(function(e){let n=e.geometry;if(n!==void 0){let r=n.attributes.position;if(r!==void 0)for(let n=0,i=r.count;n<i;n++){let i=new V;i.fromBufferAttribute(r,n).applyMatrix4(e.matrixWorld),t.push(i)}}}),this.setFromPoints(t)}containsPoint(e){let t=this.faces;for(let n=0,r=t.length;n<r;n++)if(t[n].distanceToPoint(e)>this.tolerance)return!1;return!0}intersectRay(e,t){let n=this.faces,r=-1/0,i=1/0;for(let t=0,a=n.length;t<a;t++){let a=n[t],o=a.distanceToPoint(e.origin),s=a.normal.dot(e.direction);if(o>0&&s>=0)return null;let c=s===0?0:-o/s;if(!(c<=0)&&(s>0?i=Math.min(c,i):r=Math.max(c,r),r>i))return null}return r===-1/0?e.at(i,t):e.at(r,t),t}intersectsRay(e){return this.intersectRay(e,p8)!==null}makeEmpty(){return this.faces=[],this.vertices=[],this}_addVertexToFace(e,t){return e.face=t,t.outside===null?this.assigned.append(e):this.assigned.insertBefore(t.outside,e),t.outside=e,this}_removeVertexFromFace(e,t){return e===t.outside&&(t.outside=e.next!==null&&e.next.face===t?e.next:null),this.assigned.remove(e),this}_removeAllVerticesFromFace(e){if(e.outside!==null){let t=e.outside,n=e.outside;for(;n.next!==null&&n.next.face===e;)n=n.next;return this.assigned.removeSubList(t,n),t.prev=n.next=null,e.outside=null,t}}_deleteFaceVertices(e,t){let n=this._removeAllVerticesFromFace(e);if(n!==void 0){if(t===void 0)this.unassigned.appendChain(n);else{let e=n;do{let n=e.next;t.distanceToPoint(e.point)>this.tolerance?this._addVertexToFace(e,t):this.unassigned.append(e),e=n}while(e!==null)}}return this}_resolveUnassignedPoints(e){if(this.unassigned.isEmpty()===!1){let t=this.unassigned.first();do{let n=t.next,r=this.tolerance,i=null;for(let n=0;n<e.length;n++){let a=e[n];if(a.mark===d8){let e=a.distanceToPoint(t.point);if(e>r&&(r=e,i=a),r>1e3*this.tolerance)break}}i!==null&&this._addVertexToFace(t,i),t=n}while(t!==null)}return this}_computeExtremes(){let e=new V,t=new V,n=[],r=[];for(let e=0;e<3;e++)n[e]=r[e]=this.vertices[0];e.copy(this.vertices[0].point),t.copy(this.vertices[0].point);for(let i=0,a=this.vertices.length;i<a;i++){let a=this.vertices[i],o=a.point;for(let t=0;t<3;t++)o.getComponent(t)<e.getComponent(t)&&(e.setComponent(t,o.getComponent(t)),n[t]=a);for(let e=0;e<3;e++)o.getComponent(e)>t.getComponent(e)&&(t.setComponent(e,o.getComponent(e)),r[e]=a)}return this.tolerance=3*2**-52*(Math.max(Math.abs(e.x),Math.abs(t.x))+Math.max(Math.abs(e.y),Math.abs(t.y))+Math.max(Math.abs(e.z),Math.abs(t.z))),{min:n,max:r}}_computeInitialHull(){let e=this.vertices,t=this._computeExtremes(),n=t.min,r=t.max,i=0,a=0;for(let e=0;e<3;e++){let t=r[e].point.getComponent(e)-n[e].point.getComponent(e);t>i&&(i=t,a=e)}let o=n[a],s=r[a],c,l;i=0,m8.set(o.point,s.point);for(let t=0,n=this.vertices.length;t<n;t++){let n=e[t];if(n!==o&&n!==s){m8.closestPointToPoint(n.point,!0,g8);let e=g8.distanceToSquared(n.point);e>i&&(i=e,c=n)}}i=-1,h8.setFromCoplanarPoints(o.point,s.point,c.point);for(let t=0,n=this.vertices.length;t<n;t++){let n=e[t];if(n!==o&&n!==s&&n!==c){let e=Math.abs(h8.distanceToPoint(n.point));e>i&&(i=e,l=n)}}let u=[];if(h8.distanceToPoint(l.point)<0){u.push(y8.create(o,s,c),y8.create(l,s,o),y8.create(l,c,s),y8.create(l,o,c));for(let e=0;e<3;e++){let t=(e+1)%3;u[e+1].getEdge(2).setTwin(u[0].getEdge(t)),u[e+1].getEdge(1).setTwin(u[t+1].getEdge(0))}}else{u.push(y8.create(o,c,s),y8.create(l,o,s),y8.create(l,s,c),y8.create(l,c,o));for(let e=0;e<3;e++){let t=(e+1)%3;u[e+1].getEdge(2).setTwin(u[0].getEdge((3-e)%3)),u[e+1].getEdge(0).setTwin(u[t+1].getEdge(1))}}for(let e=0;e<4;e++)this.faces.push(u[e]);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n!==o&&n!==s&&n!==c&&n!==l){i=this.tolerance;let e=null;for(let t=0;t<4;t++){let r=this.faces[t].distanceToPoint(n.point);r>i&&(i=r,e=this.faces[t])}e!==null&&this._addVertexToFace(n,e)}}return this}_reindexFaces(){let e=[];for(let t=0;t<this.faces.length;t++){let n=this.faces[t];n.mark===d8&&e.push(n)}return this.faces=e,this}_nextVertexToAdd(){if(this.assigned.isEmpty()===!1){let e,t=0,n=this.assigned.first().face,r=n.outside;do{let i=n.distanceToPoint(r.point);i>t&&(t=i,e=r),r=r.next}while(r!==null&&r.face===n);return e}}_computeHorizon(e,t,n,r){this._deleteFaceVertices(n),n.mark=f8;let i;i=t===null?t=n.getEdge(0):t.next;do{let t=i.twin,n=t.face;n.mark===d8&&(n.distanceToPoint(e)>this.tolerance?this._computeHorizon(e,t,n,r):r.push(i)),i=i.next}while(i!==t);return this}_addAdjoiningFace(e,t){let n=y8.create(e,t.tail(),t.head());return this.faces.push(n),n.getEdge(-1).setTwin(t.twin),n.getEdge(0)}_addNewFaces(e,t){this.newFaces=[];let n=null,r=null;for(let i=0;i<t.length;i++){let a=t[i],o=this._addAdjoiningFace(e,a);n===null?n=o:o.next.setTwin(r),this.newFaces.push(o.face),r=o}return n.next.setTwin(r),this}_addVertexToHull(e){let t=[];return this.unassigned.clear(),this._removeVertexFromFace(e,e.face),this._computeHorizon(e.point,null,e.face,t),this._addNewFaces(e,t),this._resolveUnassignedPoints(this.newFaces),this}_cleanup(){return this.assigned.clear(),this.unassigned.clear(),this.newFaces=[],this}_compute(){let e;for(this._computeInitialHull();(e=this._nextVertexToAdd())!==void 0;)this._addVertexToHull(e);return this._reindexFaces(),this._cleanup(),this}},y8=class e{constructor(){this.normal=new V,this.midpoint=new V,this.area=0,this.constant=0,this.outside=null,this.mark=d8,this.edge=null}static create(t,n,r){let i=new e,a=new b8(t,i),o=new b8(n,i),s=new b8(r,i);return a.next=s.prev=o,o.next=a.prev=s,s.next=o.prev=a,i.edge=a,i.compute()}getEdge(e){let t=this.edge;for(;e>0;)t=t.next,e--;for(;e<0;)t=t.prev,e++;return t}compute(){let e=this.edge.tail(),t=this.edge.head(),n=this.edge.next.head();return _8.set(e.point,t.point,n.point),_8.getNormal(this.normal),_8.getMidpoint(this.midpoint),this.area=_8.getArea(),this.constant=this.normal.dot(this.midpoint),this}distanceToPoint(e){return this.normal.dot(e)-this.constant}},b8=class{constructor(e,t){this.vertex=e,this.prev=null,this.next=null,this.twin=null,this.face=t}head(){return this.vertex}tail(){return this.prev?this.prev.vertex:null}length(){let e=this.head(),t=this.tail();return t===null?-1:t.point.distanceTo(e.point)}lengthSquared(){let e=this.head(),t=this.tail();return t===null?-1:t.point.distanceToSquared(e.point)}setTwin(e){return this.twin=e,e.twin=this,this}},x8=class{constructor(e){this.point=e,this.prev=null,this.next=null,this.face=null}},S8=class{constructor(){this.head=null,this.tail=null}first(){return this.head}last(){return this.tail}clear(){return this.head=this.tail=null,this}insertBefore(e,t){return t.prev=e.prev,t.next=e,t.prev===null?this.head=t:t.prev.next=t,e.prev=t,this}insertAfter(e,t){return t.prev=e,t.next=e.next,t.next===null?this.tail=t:t.next.prev=t,e.next=t,this}append(e){return this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail,e.next=null,this.tail=e,this}appendChain(e){for(this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail;e.next!==null;)e=e.next;return this.tail=e,this}remove(e){return e.prev===null?this.head=e.next:e.prev.next=e.next,e.next===null?this.tail=e.prev:e.next.prev=e.prev,this}removeSubList(e,t){return e.prev===null?this.head=t.next:e.prev.next=t.next,t.next===null?this.tail=e.prev:t.next.prev=e.prev,this}isEmpty(){return this.head===null}},C8={x:0,y:0,z:0},w8=65537,T8=131072,E8=class{rapier;#e;#t=new Map;#n=new Map;#r=new Map;#i;#a;#o=[];#s=!0;constructor(e,t){this.rapier=e;let n=this.#e=new e.World({x:0,y:-9.81,z:0});n.lengthUnit=.25;for(let{size:r,at:i,kind:a}of t){let t=n.createCollider(e.ColliderDesc.cuboid(r[0]/2,r[1]/2,r[2]/2).setTranslation(...i).setFriction(.8).setCollisionGroups(w8));this.#t.set(t.handle,{id:null,kind:a})}this.#a=t.map(({size:e,at:t})=>{let n=new V(...e).multiplyScalar(.5),r=new V(...t).sub(n),i=new V(...t).add(n);return{low:r,high:i,faces:ex(r,i)}}),this.#i=n.createCollider(e.ColliderDesc.cylinder(.8,.26).setTranslation(0,-50,0).setCollisionGroups(T8))}guard(e,t,n){this.unguard();let r=new V;this.#o=e.map(({low:e,high:i})=>{let a=i.clone().sub(e).multiplyScalar(.5),o=e.clone().add(a).applyQuaternion(n).add(t),s=this.#e.createCollider(this.rapier.ColliderDesc.cuboid(a.x,a.y,a.z).setTranslation(o.x,o.y,o.z).setRotation(n).setFriction(.2).setCollisionGroups(w8));this.#t.set(s.handle,{id:null,kind:`guard`});let c=ex(e,i),l={low:new V(1/0,1/0,1/0),high:new V(-1/0,-1/0,-1/0),faces:c};for(let a=0;a<8;a++)r.set(a&1?i.x:e.x,a&2?i.y:e.y,a&4?i.z:e.z).applyQuaternion(n).add(t),l.low.min(r),l.high.max(r);for(let e=0;e<c.length;e+=4)r.fromArray(c,e).applyQuaternion(n).toArray(c,e),c[e+3]+=r.dot(t);return{collider:s,part:l}}),this.#s=!0}unguard(){let e=this.guarded;for(let{collider:e}of this.#o)this.#t.delete(e.handle),this.#e.removeCollider(e,!1);return this.#o=[],e&&(this.#s=!0),e}get guarded(){if(!this.#o.length)return null;let[e,t]=[this.#o[0].part.low.clone(),this.#o[0].part.high.clone()];for(let{part:n}of this.#o)e.min(n.low),t.max(n.high);return{low:e,high:t}}has(e){return this.#n.has(e)}ids(){return this.#n.keys()}posedOf(e){return this.#n.get(e).posed}stand(e,t,n){let r=this.#i.translation();Math.hypot(r.x-e,r.y-t-.85,r.z-n)<.004||(this.#i.setTranslation({x:e,y:t+.85,z:n}),this.#s=!0)}add(e,t,n,r,i){this.remove(e);let{rapier:a}=this,o=this.#e.createRigidBody((i?a.RigidBodyDesc.dynamic():a.RigidBodyDesc.fixed()).setTranslation(n.x,n.y,n.z).setRotation(r).setLinvel(i?.velocity.x??0,i?.velocity.y??0,i?.velocity.z??0).setAngvel(i?.spin??C8).setLinearDamping(.12).setAngularDamping(.9).setCcdEnabled(!0));for(let n of t.hulls){let r=a.ColliderDesc.convexHull(n)??this.#d(t),i=this.#e.createCollider(r.setDensity(260).setFriction(.75).setRestitution(.08).setCollisionGroups(w8),o);this.#t.set(i.handle,{id:e,kind:`thing`})}this.#n.set(e,{body:o,posed:t,moving:!!i,still:0,time:0}),this.#s=!0}remove(e){let t=this.#n.get(e);if(t){for(let e=0;e<t.body.numColliders();e++)this.#t.delete(t.body.collider(e).handle);this.#e.removeRigidBody(t.body),this.#l.delete(e),this.#n.delete(e),this.#s=!0}}isMoving(e){return this.#n.get(e)?.moving??!1}release(e){let t=this.#n.get(e);t&&!t.moving&&(t.moving=!0,this.#l.delete(e),t.still=t.time=0,t.body.setBodyType(this.rapier.RigidBodyType.Dynamic,!0),this.#s=!0)}where(e,t,n){let{body:r}=this.#n.get(e),i=r.translation(),a=r.rotation();t.set(i.x,i.y,i.z),n.set(a.x,a.y,a.z,a.w)}step(e){this.#e.timestep=Math.min(Math.max(e,1/240),1/45),this.#e.step(),this.#s=!1;let t=[];for(let[n,r]of this.#n){if(!r.moving)continue;r.time+=e;let i=r.body.linvel(),a=r.body.angvel(),o=Math.max(r.posed.high.y-r.posed.low.y,r.posed.high.x);r.still=Math.hypot(i.x,i.y,i.z)+Math.hypot(a.x,a.y,a.z)*o*.5<.03?r.still+e:0;let s=r.body.translation().y<-.5;r.still<.3&&r.time<9&&!r.body.isSleeping()&&!s||(r.moving=!1,r.body.setBodyType(this.rapier.RigidBodyType.Fixed,!1),this.#s=!0,t.push(n))}return t}get anyMoving(){for(let e of this.#n.values())if(e.moving)return!0;return!1}#c(){if(!this.#s)return;this.#s=!1;let e=[...this.#n.values()].filter(e=>e.moving),t=e.map(({body:e})=>[e.linvel(),e.angvel()]);this.#e.timestep=1e-5,this.#e.step(),e.forEach(({body:e},n)=>{e.setLinvel(t[n][0],!0),e.setAngvel(t[n][1],!0)})}ray(e,t,n,r){this.#c();let i=this.#e.castRayAndGetNormal(new this.rapier.Ray(e,t),n,!0,void 0,void 0,void 0,void 0,e=>{let t=this.#t.get(e.handle);return!!t&&!r?.(t)});if(!i)return null;let a=this.#t.get(i.collider.handle);return{away:i.timeOfImpact,at:e.clone().addScaledVector(t,i.timeOfImpact),normal:new V(i.normal.x,i.normal.y,i.normal.z),...a}}overlap(e,t,n,r,i){this.#c();let a=0,o=new V;for(let s of this.#u(e)){let e=[];this.#e.intersectionsWithShape(t,n,s,t=>(e.push(t),!0));for(let c of e){let e=this.#t.get(c.handle);if(e?i?.(e):!r)continue;let l=c.contactShape(s,t,n,0);!l||-l.distance<=a||(a=-l.distance,o.set(l.normal1.x,l.normal1.y,l.normal1.z))}}return a>0?{deep:a,out:o}:null}touching(e,t,n){this.#c();let r=new Set;for(let i of this.#u(e))this.#e.intersectionsWithShape(t,n,i,e=>{let t=this.#t.get(e.handle)?.id;return t&&r.add(t),!0});return r}sweep(e,t,n,r,i,a){this.#c();let o=i;for(let i of this.#u(e)){let e=this.#e.castShape(t,n,r,i,0,o,!1,void 0,void 0,void 0,void 0,e=>{let t=this.#t.get(e.handle);return!!t&&!a?.(t)});e&&(o=Math.min(o,e.time_of_impact))}return o}close(e,t,n){let r=this.box(e),i=this.box(t);return i.low.x<r.high.x+n&&i.high.x>r.low.x-n&&i.low.y<r.high.y+n&&i.high.y>r.low.y-n&&i.low.z<r.high.z+n&&i.high.z>r.low.z-n}near(e,t){let n=n=>n.low.x<t.x&&n.high.x>e.x&&n.low.y<t.y&&n.high.y>e.y&&n.low.z<t.z&&n.high.z>e.z,r=[...this.#a,...this.#o.map(({part:e})=>e)].filter(n),i=new V,a=new fn,o=new V;for(let e of this.#n.keys()){if(!n(this.box(e)))continue;let{posed:t}=this.#n.get(e);this.where(e,i,a),nx(t).forEach((e,s)=>{let c={low:new V(1/0,1/0,1/0),high:new V(-1/0,-1/0,-1/0),faces:new Float32Array(e.length)},l=t.hulls[s];for(let e=0;e<l.length;e+=3)o.fromArray(l,e).applyQuaternion(a).add(i),c.low.min(o),c.high.max(o);if(n(c)){for(let t=0;t<e.length;t+=4)o.fromArray(e,t).applyQuaternion(a).toArray(c.faces,t),c.faces[t+3]=e[t+3]+o.dot(i);r.push(c)}})}return r}points(e){let{posed:t}=this.#n.get(e),n=new V,r=new fn;return this.where(e,n,r),rx(t,n,r)}#l=new Map;box(e){let t=this.#l.get(e);if(t)return t;let n=new V(1/0,1/0,1/0),r=n.clone().negate();for(let t of this.points(e))n.min(t),r.max(t);let i={low:n,high:r};return this.isMoving(e)||this.#l.set(e,i),i}#u(e){let t=this.#r.get(e.key);return t||(t=e.hulls.map(e=>new this.rapier.ConvexPolyhedron(e,null)),this.#r.set(e.key,t)),t}#d({low:e,high:t}){return this.rapier.ColliderDesc.cuboid(Math.max((t.x-e.x)/2,.001),Math.max((t.y-e.y)/2,.001),Math.max((t.z-e.z)/2,.001)).setTranslation((e.x+t.x)/2,(e.y+t.y)/2,(e.z+t.z)/2)}};function ex(e,t){return new Float32Array([1,0,0,t.x,-1,0,0,-e.x,0,1,0,t.y,0,-1,0,-e.y,0,0,1,t.z,0,0,-1,-e.z])}var tx=new WeakMap;function nx(e){let t=tx.get(e);return t||(t=e.hulls.map(e=>{let t=[];for(let n=0;n<e.length;n+=3)t.push(new V().fromArray(e,n));let n=[];for(let{normal:e,constant:r}of new v8().setFromPoints(t).faces){let t=!1;for(let i=0;i<n.length&&!t;i+=4)t=n[i]*e.x+n[i+1]*e.y+n[i+2]*e.z>.9995&&Math.abs(n[i+3]-r)<5e-4;t||n.push(e.x,e.y,e.z,r)}if(n.length>=16)return Float32Array.from(n);let r=new V(1/0,1/0,1/0),i=r.clone().negate();for(let e of t)r.min(e),i.max(e);return ex(r,i)}),tx.set(e,t),t)}function rx(e,t,n){return e.hulls.flatMap(e=>{let r=[];for(let i=0;i<e.length;i+=3)r.push(new V().fromArray(e,i).applyQuaternion(n).add(t));return r})}var ix=new V(0,1,0),ax=new V(0,-1,0),ox=e=>new fn().setFromAxisAngle(ix,e),sx=(e,t)=>e.id!==null&&t(e.id),cx=({low:e,high:t})=>Math.min(py.squash,Math.min(t.x-e.x,t.y-e.y,t.z-e.z)*py.squashShare);function*lx(e,t,n){let{solids:r}=e,i=ay(t.type),{eye:a,way:o,yaw:s}=n,c=Math.max(t.posed.high.z-t.posed.low.z,t.posed.high.x-t.posed.low.x)/2,l=n.reach+Math.min(c,.5);if(i.hangs){let n=r.ray(a,o,l,t=>t.id!==null&&e.onWall(t.id)),i=n&&function(e,t,n){if(n.kind!==`wall`||Math.abs(n.normal.y)>.1)return null;let r=_3(t.type,t.variation);if(!r)return null;let i=ox(Math.atan2(n.normal.x,n.normal.z)).clone().multiply(new fn().setFromAxisAngle(new V(0,0,1),-t.spin)),a=n.at.clone().addScaledVector(n.normal,.002),o=cx(r),s=e=>e.kind===`wall`;for(let t=0;t<10;t++){let t=e.solids.overlap(r,a,i,!1,s);if(!t||t.deep<=o)return rx(r,a,i).filter(e=>e.clone().sub(a).dot(n.normal)<.012).every(t=>e.solids.ray(t.clone().addScaledVector(n.normal,.02),n.normal.clone().negate(),.05,e=>e.id!==null)?.kind===`wall`)&&a.y-n.at.y<.5?{at:a,turn:i,posed:r,wall:!0,stable:!0}:null;let c=new V(0,1,0).cross(n.normal),l=hx(rx(r,a,i),c),u=null;for(let t of e.solids.touching(r,a,i)){let n=hx(e.solids.points(t),c),r=l.from+l.to<n.from+n.to?n.from-l.to:n.to-l.from,i=l.low+l.high<n.low+n.high?n.low-l.high:n.high-l.low;u=Math.abs(r)<Math.abs(i)?c.clone().multiplyScalar(r):new V(0,i,0);break}if(!u){if(u=t.out.addScaledVector(n.normal,-t.out.dot(n.normal)),u.lengthSq()<.05)return null;u.setLength(t.deep+.001)}if(a.add(u),a.distanceTo(n.at)>.6)return null}return null}(e,t,n);if(i)return i}if(i.under)return gx(e,t,n);let u=r.ray(a,o,l),d=u?u.at.clone():a.clone().addScaledVector(o,l),f=new V(o.x,0,o.z);f.lengthSq()<1e-4&&f.set(-Math.sin(s),0,-Math.cos(s)),f.normalize();let p=ox(s+t.spin);if(u&&u.normal.y<.6){let e=new V(u.normal.x,0,u.normal.z);e.lengthSq()>1e-4&&d.addScaledVector(e.normalize(),dx(t.posed,p,e)+.012),u.normal.y<-.5&&(d.y-=t.posed.high.y+.02)}if(i.backed||t.leans){let e=function(e,t,n){let r=(n.high.z-n.low.z)/2+py.wallPull,i=t.clone();i.y=Math.max(i.y,0)+.32;let a=null;for(let[t,n]of[[1,0],[-1,0],[0,1],[0,-1]]){let o=e.ray(i,new V(t,0,n),a?.away??r,e=>e.kind!==`wall`);o&&o.away>.001&&(a=o)}return a}(r,d,t.posed);if(e){p=ox(Math.atan2(e.normal.x,e.normal.z)+t.spin);let n=dx(t.posed,p,e.normal.clone().negate())+.004;d.addScaledVector(e.normal,n-e.away)}}let m=new V(f.z,0,-f.x),h=z.clamp(c*.35,.05,.16);for(let[n,r]of ux){let i=d.clone().addScaledVector(f,-n*h).addScaledVector(m,r*h),a=fx(e,t.posed,i,p,f);if(a)return{at:a,turn:p,posed:t.posed,wall:!1,stable:px(e,t.posed,a,p)};yield}return null}var ux=[-1,0,1,2,3,4].flatMap(e=>[0,-1,1,-2,2,-3,3].map(t=>[e,t])).filter(([e,t])=>Math.hypot(e,t)<4.2).sort((e,t)=>Math.hypot(...e)-Math.hypot(...t)).slice(0,26);function dx(e,t,n){let r=n.clone().applyQuaternion(t.clone().invert()),i=0;for(let t of e.hulls)for(let e=0;e<t.length;e+=3)i=Math.max(i,t[e]*r.x+t[e+1]*r.y+t[e+2]*r.z);return i}function fx(e,t,n,r,i){let{solids:a}=e,o=t=>sx(t,e.isRug),s=cx(t),c=t.high.y>.3,l=n.clone();l.y+=.016;let u=!1;for(let e=0;e<9;e++){let e=a.overlap(t,l,r,c,o);if(!e||e.deep<=s){u=!0;break}let{out:d,deep:f}=e,p=Math.hypot(d.x,d.z);if(p>.35?(l.x+=d.x/p*(f-s*.6),l.z+=d.z/p*(f-s*.6)):d.y>0&&f<.05?l.y+=f+.001:l.addScaledVector(i,-Math.max(f,.02)),Math.hypot(l.x-n.x,l.z-n.z)>.7)return null}if(!u)return null;let d=a.touching(t,l,r),f=a.sweep(t,l,r,ax,4,e=>e.id!==null&&d.has(e.id));if(f>=4)return null;l.y-=f;let p=a.overlap(t,l,r,c,o);return p&&p.deep>s+.004?null:l}function px(e,t,n,r,i){let a=rx(t,n,r),o=Math.min(...a.map(e=>e.y)),s=Math.min(Math.max(.014,(t.high.y-t.low.y)*.25),.03),c=a.filter(e=>e.y<o+s),l=i&&(e=>e.id!==null&&i.has(e.id)),u=c.reduce((e,t)=>e.add(t),new V).divideScalar(c.length),d=[...c,...c.map(e=>e.clone().lerp(u,.5)),u],f=[];for(let t of d)e.solids.ray(new V(t.x,t.y+.012,t.z),ax,t.y-o+.03,l)&&f.push([t.x,t.z]);if(f.length<2)return!1;let[p,m,h]=[0,0,0];for(let e of t.hulls){let t=mx(e),n=t.size.x*t.size.y*t.size.z,i=t.middle.applyQuaternion(r);p+=i.x*n,m+=i.z*n,h+=n}let[g,_]=[n.x+p/(h||1),n.z+m/(h||1)],v=e2(f);if(v.length<3){let[e,t]=[f[0],f.at(-1)];v=[e,t,[t[0]+1e-4,t[1]+1e-4]]}let{away:y,nx:b,nz:x}=Ey(v,g,_);if(y<.008)return!0;let S=Math.max(...a.map(e=>e.y)),C=new V(b,0,x);return a.some(t=>t.y<o+(S-o)*.6?!1:!!e.solids.ray(t.clone().addScaledVector(C,-.012),C,.04,l))}function mx(e){let t=new V(1/0,1/0,1/0),n=t.clone().negate(),r=new V;for(let i=0;i<e.length;i+=3)r.fromArray(e,i),t.min(r),n.max(r);return{middle:t.clone().add(n).multiplyScalar(.5),size:n.sub(t)}}function hx(e,t){let n=e.map(e=>e.dot(t)),r=e.map(e=>e.y);return{from:Math.min(...n),to:Math.max(...n),low:Math.min(...r),high:Math.max(...r)}}function gx(e,t,{eye:n,way:r,yaw:i,reach:a}){let o=e=>e.id!==null,s=e.solids.ray(n,r,a+.7,o),c=s?s.at.clone().addScaledVector(s.normal,.05):n.clone().addScaledVector(r,a),l=ox(i+t.spin),{posed:u}=t;for(let[t,n]of[[1,0],[-1,0],[0,1],[0,-1]]){let r=new V(t,0,n),i=dx(u,l,r)+.03,a=e.solids.ray(new V(c.x,.3,c.z),r,i,e=>e.id!==null);a&&c.addScaledVector(r,a.away-i)}let d=e.solids.ray(new V(c.x,Math.max(c.y,.1),c.z),ax,4,o);if(!d||d.kind!==`floor`)return null;let f=d.at.y,p=new V(c.x,f+.001,c.z);for(let t of e.solids.touching(u,p,l))e.isRug(t)&&(f=Math.max(f,e.solids.box(t).high.y));return p.y=f,{at:p,turn:l,posed:u,wall:!1,stable:!0}}var _x=new V,vx=e=>ay(e).cloth?2:cy(e).length,yx=(e,t)=>!!ay(e).cloth&&t===0,bx=class{store;solids;loose=new Map;shapes=new Map;onMoved=()=>{};onSettled=()=>{};#e;#t=wv().filter(({kind:e,size:t,at:n})=>e!==`floor`&&n[1]-t[1]/2<1.5&&n[1]+t[1]/2>.2).map(({size:e,at:t})=>{let[n,r,i,a]=[t[0]-e[0]/2,t[0]+e[0]/2,t[2]-e[2]/2,t[2]+e[2]/2];return[[n,i],[r,i],[r,a],[n,a]]});#n=new Map;#r=new Map;#i=null;constructor(e,t,n=new Map){this.store=t,this.solids=new E8(e,wv()),this.#e={solids:this.solids,isRug:e=>!!ay(t.get(e).type).under,onWall:e=>{let{location:n}=t.get(e);return n.place===`world`&&n.wall}};for(let e of t.inWorld()){let t=n.get(e.id);t&&this.shapes.set(e.id,t),this.#m(e,e.location)}}#a=new Map;clothFor(e){let t=this.#a.get(e);return t||this.#a.set(e,t=r6(e,this.store.get(e).type)),t}posedFor({id:e,type:t,variation:n},r,i=!1){if(i)return _3(t,n);if(!ay(t).cloth)return function(e,t,n){let r=cy(e),{turn:i,model:a}=r[n%r.length],o=p3(e,t,a);return g3(`${o.key}/${n%r.length}`,o.hulls,i,!1)}(t,n,r);let a=this.#n.get(e);return a||(a=g3(`${e}/folded`,[u3(this.clothFor(e).folded)],[0,0,0],!1),this.#n.set(e,a)),a}spotFor(e,t,n,r){return function(e,t,n){let r=lx(e,t,n);for(;;){let{done:e,value:t}=r.next();if(e)return t}}(this.#e,this.#o(e,t,n),r)}seekSpot(e,t,n,r){return lx(this.#e,this.#o(e,t,n),r)}#o(e,t,n){let{turn:r}=ay(e.type).cloth?{turn:[0,0,0]}:cy(e.type)[t%cy(e.type).length],i=r.some(e=>e%90!=0);return{type:e.type,variation:e.variation,posed:this.posedFor(e,t),leans:i,spin:n}}place(e,t,n){this.#p(e,{place:`world`,at:t.at.toArray(),turn:Sx(t.turn),rest:n,wall:t.wall}),t.stable||this.#u(e)}toss(e,t,n,r,i,a=_x,o){let s=this.store.get(e),c={place:`world`,at:t.toArray(),turn:Sx(n),rest:r,wall:!1};if(yx(s.type,r)){let r=this.clothFor(e);this.store.move({[e]:c});let a=o??wx(r,t,n);this.loose.set(e,{cloth:r,points:Float32Array.from(a),falling:new i8(r,this.solids,a,i,this.#l(e)),...Cx(a)}),this.onMoved(e)}else this.store.move({[e]:c}),this.solids.add(e,this.posedFor(s,r),t,n,{velocity:i,spin:a}),this.onMoved(e)}remove(e,t){let n=this.boxOf(e);this.store.move({[e]:t}),this.solids.remove(e),this.loose.delete(e),this.shapes.delete(e),this.#r.delete(e),this.#i=null,this.#c(n.low,n.high),this.onMoved(e)}discard(e){this.#a.delete(e),this.#n.delete(e),this.store.discard(e)}falling(){let{guarded:e}=this.solids,t=t=>!!e&&xx(this.boxOf(t),e);return this.store.inWorld().filter(({id:e,location:n})=>this.isMoving(e)||!n.wall&&t(e)).map(({id:e})=>e)}guard(e,t,n){this.solids.guard(e,t,n)}unguard(){let e=this.solids.unguard();e&&this.#c(e.low,e.high)}letFall(e){for(let t of e){let e=this.loose.get(t);e?e.falling??=new i8(e.cloth,this.solids,e.points,_x,this.#l(t)):this.solids.has(t)&&this.#u(t)}}boxOf(e){let{low:t,high:n}=this.loose.get(e)??this.solids.box(e);return{low:t.clone(),high:n.clone()}}restingOn(e){let t=new Set([e]),n=[];for(let e=!0;e;){e=!1;for(let r of this.solids.ids())t.has(r)||this.#e.onWall(r)||!this.#s(r,t)||this.steadyNow(r,t)||(t.add(r),n.push(r),e=!0)}return n}#s(e,t){for(let n of t)if(this.solids.close(e,n,.012))return!0;return!1}steadyNow(e,t){let n=new V,r=new fn;return this.solids.where(e,n,r),px(this.#e,this.solids.posedOf(e),n,r,new Set([e,...t??[]]))}#c(e,t){let n=n=>xx(n,{low:e,high:t}),r=new Set;for(let e=!0;e;){e=!1;for(let t of this.solids.ids())r.has(t)||this.solids.isMoving(t)||this.#e.onWall(t)||(n(this.solids.box(t))||r.size&&this.#s(t,r))&&(this.steadyNow(t,r)||(r.add(t),e=!0))}let i=[e,t];for(let e of r){let t=this.solids.box(e);i.push(t.low,t.high),this.#u(e)}let a={low:i[0].clone(),high:i[1].clone()};for(let e of i)a.low.min(e),a.high.max(e);for(let[e,t]of this.loose){let n=t.low.x<a.high.x&&t.high.x>a.low.x&&t.low.z<a.high.z&&t.high.z>a.low.z;t.falling||!n||t.high.y<a.low.y-.02||t.low.y>a.high.y+.05||(this.#r.set(e,this.#d(e)),t.falling=new i8(t.cloth,this.solids,t.points,_x,this.#l(e)))}}#l(e){let t=new Map;for(let[n,{points:r,falling:i}]of this.loose)if(!(n===e||i))for(let e=0;e<r.length;e+=3)for(let[n,i]of[[0,0],[e8,0],[-e8,0],[0,e8],[0,-e8]]){let a=a8(r[e]+n,r[e+2]+i);t.set(a,Math.max(t.get(a)??-1/0,r[e+1]))}return t}#u(e){this.#r.set(e,this.#d(e)),this.solids.release(e),this.#i=null}#d(e){let{location:t}=this.store.get(e);if(t.place!==`world`)throw Error(`${e} isn't out in the open`);return t}get anyMoving(){if(this.solids.anyMoving)return!0;for(let e of this.loose.values())if(e.falling)return!0;return!1}isMoving(e){return this.solids.isMoving(e)||!!this.loose.get(e)?.falling}step(e){let t=this.solids.step(e);for(let e of this.solids.ids())this.solids.isMoving(e)&&this.onMoved(e);for(let e of t)this.#f(e);for(let[t,n]of this.loose){if(!n.falling)continue;let r=n.falling.step(e);n.points.set(n.falling.points),Object.assign(n,Cx(n.points)),r&&this.#h(t,n),this.onMoved(t),r&&this.onSettled(t)}}settleNow(){for(let e=0;e<900&&this.anyMoving;e++)this.step(1/60)}#f(e){let t=new V,n=new fn;this.solids.where(e,t,n);let r=this.store.get(e),i=this.#r.get(e);this.#r.delete(e);let a=this.#d(e),o={...a,at:t.toArray(),turn:Sx(n)};if(i&&i.rest===a.rest){let e=n.angleTo(new fn(...i.turn));t.distanceTo(new V(...i.at))<.004&&e<.012&&(o=i)}t.y<-.4?(o={...a,at:[.4,.4,1.6],turn:[0,0,0,1]},this.store.move({[e]:o}),this.solids.add(e,this.posedFor(r,o.rest),new V(...o.at),new fn,{velocity:_x.clone(),spin:_x})):(this.#p(e,o),this.onSettled(e))}#p(e,t){this.store.move({[e]:t}),this.#m(this.store.get(e),t),this.#i=null,yx(this.store.get(e).type,t.rest)||this.#g(e),this.onMoved(e)}#m(e,t){let n=new V(...t.at),r=new fn(...t.turn);if(!yx(e.type,t.rest)){this.solids.add(e.id,this.posedFor(e,t.rest,t.wall),n,r,null);return}let i=this.clothFor(e.id),a=this.shapes.get(e.id);if(a?.length===i.count*3){let n=l8(a,t.at);this.loose.set(e.id,{cloth:i,points:n,falling:null,...Cx(n)});return}let o=wx(i,n,r);this.loose.set(e.id,{cloth:i,points:o,falling:new i8(i,this.solids,o,_x,this.#l(e.id)),...Cx(o)})}#h(e,t){t.falling=null;let n=this.#r.get(e);this.#r.delete(e);let r=t.low.clone().add(t.high).multiplyScalar(.5).toArray().map(e=>Math.round(e*1e4)/1e4),i=c8(t.points,r),a=this.shapes.get(e);if(n&&a){let e=l8(a,n.at),o=0;for(let n=0;n<e.length;n++)o=Math.max(o,Math.abs(e[n]-t.points[n]));o<.012&&(r=[...n.at],i=a)}this.shapes.set(e,i),t.points=l8(i,r),Object.assign(t,Cx(t.points)),this.store.move({[e]:{...this.#d(e),at:r,turn:[0,0,0,1]}})}#g(e){let t=this.solids.box(e),n=null;for(let[r,i]of this.loose){if(i.falling||i.low.x>t.high.x||i.high.x<t.low.x||i.low.z>t.high.z||i.high.z<t.low.z||i.low.y>t.high.y||i.high.y<t.low.y)continue;n??=e2(this.solids.points(e).filter(e=>e.y<t.low.y+.05).map(e=>[e.x,e.z]));let a=n;if(a.length<3)return;if(!u8(i.points,(e,t)=>Ey(a,e,t).away<.004,t.low.y,t.low.y+.03))continue;let{at:o}=this.#d(r),s=c8(i.points,o);this.shapes.set(r,s),i.points=l8(s,o),this.onMoved(r),this.onSettled(r)}}get ground(){if(this.#i)return this.#i;let e=[...this.#t],t=[];for(let n of this.solids.ids()){let{type:r}=this.store.get(n),{walkOn:i,kind:a}=ay(r);if(a!==`furniture`||this.solids.isMoving(n))continue;let o=this.solids.box(n),s=this.solids.points(n).filter(e=>e.y<1.55);if(o.low.y>1.5||!s.length)continue;let c=e2(s.map(e=>[e.x,e.z]));c.length<3||(i&&o.high.y<.45?t.push({outline:c,height:Math.min(o.high.y,.18)}):e.push(c))}return this.#i={blocks:e,steps:t}}drawersOf(e){return Array.from({length:ay(this.store.get(e).type).drawers??0},(t,n)=>Sy(e,n))}},xx=(e,t)=>e.low.x<t.high.x+.02&&e.high.x>t.low.x-.02&&e.low.y<t.high.y+.02&&e.high.y>t.low.y-.02&&e.low.z<t.high.z+.02&&e.high.z>t.low.z-.02,Sx=e=>[e.x+0,e.y+0,e.z+0,e.w+0];function Cx(e){let t=new V(1/0,1/0,1/0),n=t.clone().negate();for(let r=0;r<e.length;r+=3)t.set(Math.min(t.x,e[r]),Math.min(t.y,e[r+1]),Math.min(t.z,e[r+2])),n.set(Math.max(n.x,e[r]),Math.max(n.y,e[r+1]),Math.max(n.z,e[r+2]));return{low:t,high:n}}function wx(e,t,n){let r=new Float32Array(e.count*3),i=new V;for(let a=0;a<e.count;a++)i.set(e.loose[a*2],e.crease[a]*1.4+.004,e.loose[a*2+1]).applyQuaternion(n).add(t).toArray(r,a*3);return r}var Tx=new fn().setFromAxisAngle(new V(1,0,0),-Math.PI/2),Ex=class{world;root=new ui;#e=new ui;#t=new ui;#n;#r=new V;#i=new fn;#a=null;#o=null;#s=0;#c=0;#l=null;#u=``;#d=null;#f=null;constructor(e){this.world=e,this.#e.add(this.#t),this.#n=new W(new Eu(1,1),new ts({map:u2(c2(128,128,e=>{let t=e.createImageData(128,128),n=e=>z.smoothstep(.5-Math.abs(e-.5),.02,.3);for(let e=0;e<128;e++)for(let r=0;r<128;r++)t.data[(e*128+r)*4+3]=255*n((r+.5)/128)*n((e+.5)/128);e.putImageData(t,0,0)})),transparent:!0,opacity:.55,depthWrite:!1})),this.#n.quaternion.copy(Tx),this.root.add(this.#e,this.#n),this.root.visible=!1;let t=e.store.inHands();t?.location.place===`hands`&&this.#m(t,t.location.rest)}get item(){return this.#o}get spot(){return this.#l}get action(){return this.#l?this.#l.wall?`Hang up`:this.#l.stable?`Put down`:`Drop`:`Drop`}get tipLabel(){if(!this.#o||this.#l?.wall)return null;let{type:e}=this.#o,t=vx(e);if(t<2)return null;let n=(this.#s+1)%t;if(ay(e).cloth)return n===1?`Fold`:`Spread out`;let r=cy(e)[n];return r.label??(r.turn.every(e=>e===0)?`Lay flat`:`Stand up`)}take(e){let{location:t}=this.world.store.get(e);if(t.place!==`world`)return;let n=this.world.boxOf(e),r=t.turn[0]===0&&t.turn[2]===0||t.wall||yx(this.world.store.get(e).type,t.rest)?t.rest:0;this.world.remove(e,{place:`hands`,rest:r}),this.#m(this.world.store.get(e),r),this.#r.copy(n.low).add(n.high).multiplyScalar(.5),this.#r.y=n.low.y}receive(e){let t=this.world.store.get(e);t.location.place===`hands`&&this.#m(t,t.location.rest)}empty(){this.#o=null,this.#d=null,this.#l=null,this.#f=null,this.#a=null,this.#t.clear(),this.root.visible=!1}turnBy(e){this.#c+=e,this.#u=``,this.#d=null}tip(){this.#o&&this.tipLabel&&(this.#s=(this.#s+1)%vx(this.#o.type),this.world.store.move({[this.#o.id]:{place:`hands`,rest:this.#s}}),this.#o=this.world.store.get(this.#o.id),this.#u=``,this.#d=null,this.#h())}letGo(e){let t=this.#o;if(!t)return null;let n=this.#l,r=this.#s;if(yx(t.type,r)||!n){let i=n?n.at.clone():this.#p(e);n&&(i.y+=.045);let a=n?.turn??new fn().setFromAxisAngle(new V(0,1,0),e.yaw+this.#c);return this.empty(),this.world.toss(t.id,i,a,r,new V),t.id}return this.empty(),this.world.place(t.id,n,r),t.id}#p(e){let t=new V(-Math.sin(e.yaw),0,-Math.cos(e.yaw)),n=e.eye.clone();n.y-=.5;let r=this.world.solids.ray(n,t,.8)?.away??.8;return n.addScaledVector(t,Math.max(0,r-.25))}step(e,t){let n=this.#o;if(!n)return;let r=[...t.eye.toArray(),...t.way.toArray(),this.#c,this.#s].map(e=>e.toFixed(4)).join();if(!this.#d&&(r!==this.#u||this.world.anyMoving)){this.#u=r;let{eye:e,way:i,yaw:a,reach:o}=t;this.#d=this.world.seekSpot(n,this.#s,this.#c,{eye:e.clone(),way:i.clone(),yaw:a,reach:o})}for(let e=performance.now();this.#d;){let{done:t,value:n}=this.#d.next();if(t)this.#d=null,!!n?.wall!=!!this.#l?.wall&&(this.#u=``),this.#l=n;else if(performance.now()-e>py.searchMilliseconds)break}let i=this.#l,a=new V,o=new fn;i?(a.copy(i.at),o.copy(i.turn),i.wall?a.addScaledVector(new V(0,0,1).applyQuaternion(o),py.hover):a.y+=py.hover):(a.copy(t.eye).addScaledVector(t.way,.9),a.y-=.35,o.setFromAxisAngle(new V(0,1,0),t.yaw+this.#c));let s=i?.posed??this.world.posedFor(n,this.#s);s!==this.#f&&(this.#f=s,this.#t.position.copy(s.offset),this.#t.quaternion.copy(s.turn));let c=1-Math.exp(-20*e);if(this.#r.lerp(a,c),this.#i.slerp(o,c),this.#a){let t=+(this.#s===1);this.#a.fold=z.damp(this.#a.fold,t,12,e),this.#g(n.id)}else this.#e.position.copy(this.#r),this.#e.quaternion.copy(this.#i);let[l,u]=[s.high.x-s.low.x,s.high.z-s.low.z];this.#n.visible=!!i&&!i.wall&&!this.#a,this.#n.position.set(this.#r.x,(i?.at.y??0)+.004,this.#r.z),this.#n.quaternion.copy(this.#i).multiply(Tx),this.#n.scale.set(l*1.5+.03,u*1.5+.03,1),this.root.visible=!0}#m(e,t){this.#o=e,this.#s=t,this.#c=0,this.#l=null,this.#u=``,this.#d=null,this.#h()}#h(){let e=this.#o,{cloth:t,model:n,variations:r}=ay(e.type);if(this.#f=null,t){if(this.#a)return;this.#t.clear();let t=s6(this.world.clothFor(e.id),c3(n,r[e.variation].look));this.#a={mesh:t,fold:+(this.#s===1)},this.#e.position.set(0,0,0),this.#e.quaternion.identity(),this.#t.position.set(0,0,0),this.#t.quaternion.identity(),this.#t.add(t);return}this.#t.clear();let i=cy(e.type)[this.#s%cy(e.type).length].model;for(let{geometry:t,material:n}of p3(e.type,e.variation,i).meshes){let e=new W(t,n);e.receiveShadow=!0,this.#t.add(e)}}#g(e){let t=this.world.clothFor(e),{mesh:n,fold:r}=this.#a,i=wx(t,this.#r,this.#i),{offset:a}=this.world.posedFor(this.#o,1),o=n.geometry.getAttribute(`position`),s=new V,c=new V;for(let e=0;e<t.count;e++)s.fromArray(t.folded,e*3).add(a).applyQuaternion(this.#i).add(this.#r),c.fromArray(i,e*3),c.y+=.02,c.lerp(s,r),o.setXYZ(e,c.x,c.y,c.z);o.needsUpdate=!0,c6(n.geometry,t)}get hangs(){return!!this.#o&&!!_3(this.#o.type,this.#o.variation)}};function e5(e,t,n,r,i,a){let o=new bp;o.setFromCamera(new B(n/i*2-1,1-r/a*2),t);let{origin:s,direction:c}=o.ray,l=e.solids.ray(s,c,dy.reach),u=l?.id?{id:l.id,away:l.away}:null,d=l?.away??dy.reach,f=function(e,t,n){let r=null,[i,a,o,s]=[new V,new V,new V,new V];for(let[c,{cloth:l,points:u,low:d,high:f}]of e.loose)if(t.intersectsBox(new oa(d,f).expandByScalar(.01)))for(let e=0;e<l.index.length;e+=3){if(i.fromArray(u,l.index[e]*3),a.fromArray(u,l.index[e+1]*3),o.fromArray(u,l.index[e+2]*3),!t.intersectTriangle(i,a,o,!1,s))continue;let d=s.distanceTo(t.origin);d<(r?.away??n)&&(r={id:c,away:d})}return r}(e,o.ray,d+.012);if(f&&(u=f),u&&!t5(e,u.id))return u;let p=a/2/Math.tan(t.fov*Math.PI/360),m=null,h=fy.aimAssistPixels;for(let{id:o}of e.store.inWorld()){if(t5(e,o)||e.isMoving(o))continue;let{low:c,high:l}=e.boxOf(o),u=c.clone().add(l).multiplyScalar(.5),d=u.distanceTo(s),f=c.distanceTo(l)/2;if(d-f>dy.reach)continue;let g=u.clone().project(t);if(g.z>1)continue;let _=Math.hypot((g.x+1)/2*i-n,(1-g.y)/2*a-r)-f*p*.55/d;_>=h||!n5(e,o,s,u,f)||(h=_,m={id:o,away:d})}if(m||u)return m??u;for(let s of[.45,.9])for(let c=0;c<8;c++){let[l,u]=[n+Math.cos(c/4*Math.PI)*s*fy.aimAssistPixels,r+Math.sin(c/4*Math.PI)*s*fy.aimAssistPixels];o.setFromCamera(new B(l/i*2-1,1-u/a*2),t);let d=e.solids.ray(o.ray.origin,o.ray.direction,dy.reach);if(d?.id&&t5(e,d.id))return{id:d.id,away:d.away}}return null}var t5=(e,t)=>ay(e.store.get(t).type).kind===`furniture`;function n5(e,t,n,r,i){let a=r.clone().sub(n),o=a.length(),s=e.solids.ray(n,a.divideScalar(o),o,e=>e.id===t);return!s||s.away>o-Math.min(i,.06)}var r5=new U(1,1,1),i5=new U(1.42,1.34,1.18),a5=class{world;root=new ui;#e=new Map;#t=new Map;#n=new Map;#r=new Set;#i=new Map;#a=null;shadowsStale=!0;constructor(e){this.world=e;for(let{id:t}of e.store.inWorld())this.moved(t)}moved(e){this.shadowsStale=!0;let t=this.world.store.get(e),{location:n,type:r,variation:i}=t,a=n.place!==`world`||this.#r.has(e);if((a||!yx(r,n.rest))&&this.#m(e),(a||yx(r,n.rest))&&this.#l(e),a)return;if(yx(r,n.rest)){this.#d(e);return}if(ay(r).cloth){this.#f(e);return}let{model:o}=cy(r)[n.wall?0:n.rest%cy(r).length],s=p3(r,i,n.wall?void 0:o),c=this.#t.get(e);if(c&&c.kind.solid!==s&&(this.#l(e),c=void 0),!c){let t=this.#s(s);c={kind:t,matrix:new sr,ball:new ao},t.things.set(e,c),this.#t.set(e,c)}let l=new V,u=new fn;this.world.solids.where(e,l,u),this.world.isMoving(e)||(l.fromArray(n.at),u.fromArray(n.turn)),o5(this.world.posedFor(t,n.rest,n.wall),l,u,c.matrix);let{low:d,high:f}=this.world.solids.box(e);c.ball.center.copy(d).add(f).multiplyScalar(.5),c.ball.radius=d.distanceTo(f)/2,c.kind.changed=!0}hide(e,t){t!==this.#r.has(e)&&(t?this.#r.add(e):this.#r.delete(e),this.world.store.has(e)&&this.moved(e))}showAll(){for(let e of[...this.#r])this.hide(e,!1)}light(e){if(e!==this.#a){for(let t of[this.#a,e]){if(!t)continue;let e=this.#t.get(t);e&&(e.kind.changed=!0)}this.#h(this.#a,!1),this.#a=e,this.#h(e,!0)}}update(e,t){let n=new oc().setFromProjectionMatrix(new sr().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse)),r=t/2/Math.tan(e.fov*Math.PI/360);for(let t of this.#e.values()){let i=[],a=[],o=[];for(let[s,{ball:c}]of t.things)if(!n.intersectsSphere(c))o.push(s);else{let t=Math.max(c.center.distanceTo(e.position)-c.radius,.05);(c.radius*r/t>uy.nearPixels?i:a).push(s)}let s=`${i.join()}|${a.join()}|${o.length}`;(t.changed||s!==t.order)&&(t.order=s,t.changed=!1,this.#o(t.near,i,i.length),this.#o(t.far,[...a,...o],a.length),t.farSeen=a.length,t.all=a.length+o.length+i.length,this.#o(t.far,i,t.farSeen,a.length+o.length))}}get count(){return this.#t.size+this.#n.size}#o(e,t,n,r=0){for(let i of e)t.forEach((e,t)=>{i.setMatrixAt(r+t,this.#t.get(e).matrix),i.setColorAt(r+t,e===this.#a?i5:r5)}),i.count=n,t.length&&(i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0)}#s(e){let t=this.#e.get(e.key);return t||(t={solid:e,things:new Map,near:[],far:[],room:0,order:``,changed:!0,farSeen:0,all:0},this.#e.set(e.key,t)),t.things.size+1>t.room&&this.#c(t,Math.max(4,t.room*2)),t}#c(e,t){for(let t of[...e.near,...e.far])this.root.remove(t),t.dispose();let n=e.solid.rough();e.room=t,e.changed=!0,e.near=e.solid.meshes.map(({geometry:e,material:n})=>new nc(e,n,t)),e.far=e.solid.meshes.map(({material:r},i)=>{let a=new nc(n[i],r,t);return a.castShadow=!0,a.onBeforeShadow=()=>a.count=e.all,a.onBeforeRender=()=>a.count=e.farSeen,a});for(let t of[...e.near,...e.far])t.receiveShadow=!0,t.frustumCulled=!1,t.matrixAutoUpdate=!1,t.setColorAt(0,r5),t.count=0,this.root.add(t)}#l(e){let t=this.#t.get(e);t&&(t.kind.things.delete(e),t.kind.changed=!0,this.#t.delete(e))}#u(e){let t=this.#n.get(e);if(!t){let{type:n,variation:r}=this.world.store.get(e),{model:i,variations:a}=ay(n);t=s6(this.world.clothFor(e),c3(i,a[r].look)),t.frustumCulled=!0,t.matrixAutoUpdate=!1,this.#n.set(e,t),this.root.add(t),e===this.#a&&this.#h(e,!0)}return t}#d(e){let t=this.world.loose.get(e);t&&this.#p(e,t.points)}#f(e){let t=this.world.clothFor(e),n=this.world.store.get(e);if(n.location.place!==`world`)return;let r=new V,i=new fn;this.world.solids.where(e,r,i);let{offset:a}=this.world.posedFor(n,n.location.rest),o=new Float32Array(t.folded.length),s=new V;for(let e=0;e<o.length;e+=3)s.fromArray(t.folded,e).add(a).applyQuaternion(i).add(r).toArray(o,e);this.#p(e,o)}#p(e,t){let{geometry:n}=this.#u(e),r=n.getAttribute(`position`);r.array.set(t),r.needsUpdate=!0,c6(n,this.world.clothFor(e)),n.computeBoundingSphere()}#m(e){let t=this.#n.get(e);t&&(this.root.remove(t),t.geometry.dispose(),this.#n.delete(e))}#h(e,t){let n=e&&this.#n.get(e);if(!n||!e)return;let{type:r,variation:i}=this.world.store.get(e),{model:a,variations:o}=ay(r),s=c3(a,o[i].look);if(!t){n.material=s;return}let c=`${a}-${i}`,l=this.#i.get(c);l||((l=s.clone()).color.copy(i5),this.#i.set(c,l)),n.material=l}};function o5(e,t,n,r){let i=new sr().compose(e.offset,e.turn,new V(1,1,1));return r.compose(t,n,new V(1,1,1)).multiply(i)}var s5=e=>z.smootherstep(e,0,1),c5=new fn().setFromAxisAngle(new V(1,0,0),-Math.PI/2),l5={strength:12,spread:.52,near:.35,from:[new V(.7,1.55,.22),new V(-.7,1.55,.22),new V(.25,1.75,.35)]},u5=.5,d5=class{canvas;camera;scene;house;world;saving;rummage;view;hands;front;#e;#t=new wy((e,t)=>this.#W(e,t));#n=new Map;#r;#i;#a={x:0,z:0};#o;#s;#c=0;#l=0;#u=0;#d=`walk`;#f=1;#p=1;#m={at:new V,turn:new fn,fov:60};#h=null;#g=0;#_=0;#v=null;#y=null;#b=null;#x=null;#S=null;#C=0;#w=0;#T=0;#E=0;#D=0;constructor(e,t,n,r,i,a,o,s,c,l){this.canvas=e,this.camera=t,this.scene=n,this.house=i,this.world=a,this.saving=l,this.front=r,this.#i={x:c.x,z:c.z},this.#o=c.yaw,this.#s=c.pitch,this.#E=this.#re(),this.view=new a5(a),a.onMoved=e=>this.view.moved(e),this.hands=new Ex(a),n.add(this.view.root,this.hands.root),this.#e=new Tb(e=>this.press(e),e=>this.hands.turnBy(e)),this.rummage=new w6(a.store,o,s,t,{touched:e=>this.#y=e,dragging:e=>this.#b=e,inZone:(e,t)=>this.#e.inZone(e,t),thrown:e=>this.#R(e),room:(e,t,n)=>a.solids.ray(e,t,n,({id:e,kind:t})=>t===`guard`||e!==null&&e===this.#h?.id)?.away??n,takenOut:()=>this.#O(`walk`),heapChanged:e=>l.heapChanged(e)}),a.store.onChange=()=>l.changed(),i.bounce.position.copy(xb(this.#E)),this.resize(),this.#V(),this.#te()}get store(){return this.world.store}get person(){return{x:this.#i.x,z:this.#i.z,yaw:this.#o,pitch:this.#s}}resize(){let{clientWidth:e,clientHeight:t}=this.canvas;e&&t&&(this.#t.clear(),this.#r=this.#Q(),this.rummage.arrange(this.#r),this.world.unguard(),this.#d===`bag`&&this.rummage.stage.position.copy(this.#k()))}get lookingDown(){return this.#B&&this.#f>=.6}step(e){this.#d===`walk`&&this.#K(e),this.#f=Math.min(1,this.#f+e/this.#p),this.#I(e),this.world.step(e),this.#te(),this.rummage.stage.visible&&(this.rummage.step(e)||this.#f<1)&&(this.#ie().shadow.needsUpdate=!0),this.hands.root.visible=!1,this.#d===`walk`&&(this.#z(),this.hands.step(e,this.#q()),this.#J(e)),this.view.update(this.camera,this.canvas.clientHeight),this.#ce(e),this.#Z()}interrupt(){this.#t.clear(),this.#v=null,this.rummage.finish()}#O(e){if(e===this.#d)return;this.rummage.letGo(),this.#t.clear(),this.#a.x=this.#a.z=0;let{camera:t}=this;this.#m.at.copy(t.position),this.#m.turn.copy(t.quaternion),this.#m.fov=t.fov,this.#f=0,this.#p=e===`drawer`?X.openSeconds:this.#d===`drawer`?X.closeSeconds:X.crouchSeconds,this.#d=e,this.#y=this.#v=null,this.#x=null,this.#S=null,this.view.light(null)}press(e){let{hands:t}=this;if(e===`close`){this.#O(this.#d===`drawer`?`front`:`walk`);return}if(this.#d!==`walk`)return;if(e===`bag`){(!t.item||oy(t.item.type))&&this.openBag();return}if(t.item){e===`main`?t.letGo(this.#q()):e===`tip`&&t.tip();return}let n=this.#x;n&&(e===`main`&&this.#G(n)?this.openFront(n):this.take(n))}take(e){this.hands.item||this.world.isMoving(e)||(this.hands.take(e),this.#x=null,this.#S=null,this.view.light(null))}openBag(){this.#d===`walk`&&(this.#O(`bag`),this.#r=this.#Q(),this.rummage.arrange(this.#r),this.rummage.openBag(this.front,this.#k(),this.#o),this.#_=0)}#k(){let{x:e,z:t,distance:n}=this.#r,{x0:r,x1:i,z0:a,z1:o}=mv[this.#re()],{clientWidth:s,clientHeight:c}=this.canvas,l=Math.tan(z.degToRad(19))*(n+X.height+u5),u=s/Math.max(c,1)*l,[d,f]=[Math.sin(this.#o),Math.cos(this.#o)],p=Math.abs(f)*u+Math.abs(d)*l,m=Math.abs(d)*u+Math.abs(f)*l,h=(e,t,n)=>t>n?(t+n)/2:z.clamp(e,t,n),[g,_]=[e*f+t*d,t*f-e*d];return new V(h(this.#i.x+g,r+p,i-p)-g,this.#c+u5,h(this.#i.z+_,a+m,o-m)-_)}openFront(e){if(this.#d!==`walk`||this.hands.item)return;this.#F();let t=this.store.get(e),{drawers:n,variations:r}=ay(t.type),i=r[t.variation].look,a=`${i}/${n}`,o=this.#n.get(a);o||this.#n.set(a,o=i4(n,i)),this.#h={id:e,chest:o,ajar:o.drawers.map(()=>0),searched:new Set},this.front.add(o.group),function(e,t,n){let r=t.store.get(n),{location:i,type:a,variation:o}=r;if(i.place!==`world`)throw Error(`${n} isn't out in the open`);o5(t.posedFor(r,i.rest),new V(...i.at),new fn(...i.turn),new sr).multiply(p3(a,o).fit).decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0)}(o.group,this.world,e);let s=this.#M(o);s?(this.#j(s),this.#F()):(this.#L(),this.view.hide(e,!0),this.#O(`front`))}openDrawer(e){let t=this.#h;if(!t||this.#d!==`front`)return;let n=this.#P(t.chest,e);n?this.#j(n):(this.rummage.stage.visible&&this.rummage.shut(),this.world.unguard(),this.#O(`drawer`),this.#r=this.#Q(),this.rummage.arrange(this.#r),this.rummage.openDrawer({chest:t.chest,index:e,container:Sy(t.id,e)}),this.#g=t.ajar[e]/(X.depth+.012),this.#_=0,this.#A=e,t.searched.add(e))}#A=0;#j(e){this.#e.tell(e===`wall`?`There isn’t room to open it`:`${wb(this.store.get(e))} is in the way`)}#M(e){let t=this.#N(e);if(t&&t.away<X.crouchRoom)return t.id??`wall`;let n=e.drawers.map((t,n)=>this.#P(e,n));return n.every(e=>e!==null)?n[0]:null}#N({group:e,drawers:t}){let n=n4(t.length),r=e.localToWorld(new V(0,n*.5,t4.depth+.03));return this.world.solids.ray(r.setY(Math.max(r.y,.5)),new V(0,0,1).applyQuaternion(e.quaternion),X.crouchBack+.2,({id:e})=>e===this.#h?.id)}#P(e,t){let n=new V(0,e.drawers[t].floor+.06,t4.depth+.02),r=new V(0,0,1).applyQuaternion(e.group.quaternion);for(let t of[-.28,0,.28]){let i=this.world.solids.ray(e.group.localToWorld(n.clone().setX(t)),r,X.depth*.8,({id:e})=>e!==null&&(e===this.#h?.id||ay(this.store.get(e).type).kind!==`furniture`));if(i)return i.id??`wall`}return null}#F(){this.#h&&=(this.rummage.stage.visible&&this.rummage.shut(),this.world.unguard(),this.#h.chest.group.removeFromParent(),this.view.hide(this.#h.id,!1),null)}#I(e){let{rummage:t,world:n}=this,r=(t,n,r)=>n>t?Math.min(n,t+e/r):Math.max(n,t-e/r);if(t.stage.visible){let e=this.#d===`drawer`,i=e?X.openSeconds:X.closeSeconds;this.#g=r(this.#g,+!!e,i*.85),this.#_=r(this.#_,e||this.#d===`bag`?1:0,i*(e?1:.7));let a=z.clamp((this.#_-(e?.3:0))/(e?.7:1),0,1);t.slide(Math.max(s5(this.#g),.02),s5(a)),this.#_===0&&this.#g===0&&!e&&(t.shut(),n.unguard(),this.#ae(0),this.view.shadowsStale=!0)}let i=this.#h;if(!i)return;let a=1-Math.exp(-14*e);i.ajar.forEach((e,t)=>{let n=this.#d===`walk`?0:this.#v===t?X.ajar+.02:i.searched.has(t)?X.ajar:0;i.ajar[t]=e+(n-e)*a}),this.#L(),this.#d===`walk`&&this.#f===1&&!t.stage.visible&&this.#F()}#L(){this.#h?.chest.drawers.forEach(({group:e},t)=>{this.rummage.stage.visible&&this.rummage.opened===t||(e.position.z=a4+this.#h.ajar[t])})}#R({id:e,at:t,turn:n,velocity:r,points:i}){let{world:a,rummage:o}=this,{type:s}=this.store.get(e);a.solids.guarded||a.guard(o.blocks,o.stage.getWorldPosition(new V),o.stage.getWorldQuaternion(new fn));let c=e=>(Math.random()*2-1)*e;r.add(new V(c(.25),0,c(.25))),a.toss(e,t,n,function(e){if(ay(e).cloth)return 0;let t=cy(e).findIndex(({turn:e,model:t})=>!t&&e.every(e=>e===0));return Math.max(t,0)}(s),r,new V(c(2.5),c(2.5),c(2.5)),i??void 0)}#z(){let e=this.store.inHands();e?.id!==this.hands.item?.id&&(this.hands.empty(),e&&this.hands.receive(e.id))}get#B(){return this.#d===`drawer`||this.#d===`bag`}get ready(){return this.#f===1}#V(){let{canvas:e}=this;e.addEventListener(`pointerdown`,t=>{e.setPointerCapture(t.pointerId);let{pointerId:n,clientX:r,clientY:i}=t;this.#d===`walk`?this.#t.down(n,r,i,e.clientWidth):this.#d===`front`?this.#v=this.#H(r,i):this.ready&&this.rummage.down(n,r,i)}),e.addEventListener(`pointermove`,e=>{let{pointerId:t,clientX:n,clientY:r}=e;if(this.#d===`walk`)this.#t.move(t,n,r);else if(this.#d===`front`)this.#v!==null&&(this.#v=this.#H(n,r));else{let i=Math.min((e.timeStamp-this.#D)/1e3,.1);this.#D=e.timeStamp,this.rummage.move(t,n,r,i)}}),e.addEventListener(`pointerup`,e=>{if(this.#d===`walk`)this.#t.up(e.pointerId);else if(this.#d===`front`){let e=this.#v;this.#v=null,e!==null&&this.openDrawer(e)}else this.rummage.up(e.pointerId)}),e.addEventListener(`pointercancel`,()=>this.interrupt()),e.addEventListener(`touchstart`,e=>e.preventDefault(),{passive:!1}),e.addEventListener(`contextmenu`,e=>e.preventDefault()),document.addEventListener(`visibilitychange`,()=>this.interrupt()),window.addEventListener(`blur`,()=>this.interrupt())}#H(e,t){let n=this.#h;if(!n)return null;let{group:r,drawers:i}=n.chest,a=new V(0,0,1).applyQuaternion(r.quaternion),o=new bo().setFromNormalAndCoplanarPoint(a,r.localToWorld(new V(0,0,t4.depth))),s=this.#U(e,t).intersectPlane(o,new V);if(!s||(r.worldToLocal(s),Math.abs(s.x)>t4.width/2+.16||s.y<-.06||s.y>n4(i.length)+.14))return null;let c=0;return i.forEach(({floor:e},t)=>{let n=e=>Math.abs(s.y-e-t4.pitch*.42);n(e)<n(i[c].floor)&&(c=t)}),c}#U(e,t){let{clientWidth:n,clientHeight:r}=this.canvas,i=new bp;return i.setFromCamera(new B(e/n*2-1,1-t/r*2),this.camera),i.ray}#W(e,t){if(this.hands.item||!this.ready)return;let{clientWidth:n,clientHeight:r}=this.canvas,i=e5(this.world,this.camera,e,t,n,r);i&&!this.world.isMoving(i.id)&&(this.#G(i.id)?this.openFront(i.id):ay(this.store.get(i.id).type).kind===`furniture`?(this.#S={id:i.id,left:4},this.#X(i.id)):this.take(i.id))}#G(e){let{type:t,location:n}=this.store.get(e);return!ay(t).drawers||n.place!==`world`?!1:new V(0,1,0).applyQuaternion(new fn(...n.turn)).y>.97}#K(e){let t=this.#t.takeTurn();this.#o-=t.x*fy.lookRadiansPerPixel,this.#s=z.clamp(this.#s-t.y*fy.lookRadiansPerPixel,-1.35,1.2);let{stick:n}=this.#t,{item:r}=this.hands,i=!!r&&!oy(r.type),a=this.#t.running&&!i,o=i?dy.carrySpeed:a?dy.runSpeed:dy.walkSpeed,s=Math.sin(this.#o),c=Math.cos(this.#o),l=(n.x*c-n.y*s)*o,u=(-n.x*s-n.y*c)*o,d=1-Math.exp(-11*e);this.#a.x+=(l-this.#a.x)*d,this.#a.z+=(u-this.#a.z)*d;let{ground:f}=this.world,{x:p,z:m}=this.#i;Object.assign(this.#i,function(e,t,n,r,i,a){let o=Math.max(1,Math.ceil(Math.hypot(r-t,i-n)/(a*.6))),s=t,c=n;for(let l=0;l<o;l++){s+=(r-t)/o,c+=(i-n)/o;for(let t=0;t<4;t++){let t=!0;for(let n of e.blocks){let{away:e,nx:r,nz:i}=Ey(n,s,c);e>=a-1e-6||(t=!1,s+=r*(a-e),c+=i*(a-e))}if(t)break}}let l=(t,n)=>Math.min(...e.blocks.map(e=>Ey(e,t,n).away),a),u=l(s,c);return u<a*.4&&l(t,n)>u?{x:t,z:n}:{x:s,z:c}}(f,p,m,p+this.#a.x*e,m+this.#a.z*e,dy.radius));let h=Math.hypot(this.#i.x-p,this.#i.z-m);(h>5e-4||t.x||t.y)&&this.saving.changed();let g=e>0?h/e:0;this.#l+=h*(a?3.6:4.4);let _=Math.min(g/dy.walkSpeed,1.7)*dy.bobHeight;this.#u+=(_-this.#u)*(1-Math.exp(-8*e));let v=function(e,t,n){let r=0;for(let{outline:i,height:a}of e.steps)a>r&&Ey(i,t,n).away<=0&&(r=a);return r}(f,this.#i.x,this.#i.z);this.#c+=(v-this.#c)*(1-Math.exp(-9*e)),this.world.solids.stand(this.#i.x,this.#c,this.#i.z)}#q(){return{eye:this.camera.position.clone(),way:this.camera.getWorldDirection(new V),yaw:this.#o,reach:dy.placeReach}}#J(e){if(this.hands.item){this.#x=null,this.view.light(null);return}if(this.#S){this.#S.left-=e;let{id:t,left:n}=this.#S;if(n<0||!this.world.store.has(t)||this.#Y(t))this.#S=null;else{this.#X(t);return}}if(this.#C+=e,this.#C<.07)return;this.#C=0;let{clientWidth:t,clientHeight:n}=this.canvas,r=e5(this.world,this.camera,t/2,n/2,t,n);this.#X(r&&!this.world.isMoving(r.id)?r.id:null)}#Y(e){let{low:t,high:n}=this.world.boxOf(e);return this.camera.position.clone().clamp(t,n).distanceTo(this.camera.position)>dy.reach+.3}#X(e){this.#x=e,this.view.light(e)}#Z(){let{hands:e}=this,t=this.#b===null?null:this.#d===`drawer`?`Floor`:null;if(this.#e.zone(t,this.#b===!0),this.#B){let e=this.#y&&this.store.has(this.#y)&&this.store.get(this.#y)||this.store.inHands(),n=e?wb(e):null;this.#e.show({close:t?null:`Close`,words:n});return}if(this.#d===`front`){this.#e.show({close:`Step back`,words:`Tap a drawer`});return}if(e.item){let t=oy(e.item.type);this.#e.show({label:wb(e.item),main:e.action,big:!0,turn:!0,tip:e.tipLabel,bag:t?`Pack`:null});return}let n=this.#x&&this.store.has(this.#x)?this.store.get(this.#x):null,r=!!n&&!oy(n.type),i=!!n&&this.#G(n.id);this.#e.show({label:n&&wb(n),main:n&&(i?`Open`:r?`Carry`:`Take`),other:i?`Carry`:null,bag:`Backpack`})}#Q(){let{clientWidth:e,clientHeight:t}=this.canvas,n=getComputedStyle(document.querySelector(`#safe`)),r=e=>parseFloat(n[`padding${e}`])||0,i=e>t,a=this.#d===`bag`?`bag`:`drawer`;return function(e,t,n,r){let[i,a,o]=e===`drawer`?[X,t2,n2]:[o2,0,0],s=t>n,c=ly.backpack.cols*X.square,l=ly.backpack.rows*X.square,u=s?i.width/2+a+a2+r2+c/2:0,d=s?0:i.depth/2+o+i2+r2+l/2,f=Math.min(-i.width/2-a,u-c/2-r2),p=Math.max(i.width/2+a,u+c/2+r2),m=Math.min(-i.depth/2-a,d-l/2-r2),h=Math.max(i.depth/2+o,d+l/2+r2),g=Math.max(t-r.left-r.right,1),_=Math.max(n-r.top-r.bottom,1),v=Math.min(g/(p-f),_/(h-m)),y=r.left+g/2-t/2,b=r.top+_/2-n/2;return{kind:e,beside:s,bagX:u,bagZ:d,x:(f+p)/2-y/v,z:(m+h)/2-b/v,distance:n/2/v/Math.tan(38*Math.PI/360),pixelsPerMetre:v,edges:{left:f,right:p,near:h}}}(a,e,t,{top:r(`Top`)+(i?52:58),bottom:r(`Bottom`)+(i?8:76),left:r(`Left`)+(i&&a===`drawer`?78:6),right:r(`Right`)+6})}#$(){let{camera:e}=this;if(this.#B){let{stage:e}=this.rummage,{x:t,z:n,distance:r}=this.#r;return e.updateWorldMatrix(!0,!1),{at:e.localToWorld(new V(t,X.height+r,n)),turn:e.getWorldQuaternion(new fn).multiply(c5),fov:38}}if(this.#d===`front`)return this.#ee(this.#h.chest);let t=1-z.smoothstep(e.aspect,.5,1.5);return{at:new V(this.#i.x,this.#c+dy.eyeHeight+Math.sin(this.#l*2)*this.#u,this.#i.z),turn:new fn().setFromEuler(e.rotation.clone().set(this.#s,this.#o,Math.sin(this.#l)*this.#u*.12,`YXZ`)),fov:z.lerp(uy.fovLandscape,uy.fovPortrait,t)}}#ee(e){let{group:t,drawers:n}=e,r=n4(n.length),i=t.localToWorld(new V(0,r*.5,t4.depth)),a=new V(0,0,1).applyQuaternion(t.quaternion),o=z.clamp((this.#N(e)?.away??1/0)-.15,X.crouchRoom-.15,X.crouchBack),s=i.clone().addScaledVector(a,o);s.y+=.2+.1*o;let{aspect:c}=this.camera,l=Math.max(r*(c>1?.66:.95),t4.width*.56/c);return{at:s,turn:new fn().setFromRotationMatrix(new sr().lookAt(s,i,new V(0,1,0))),fov:z.clamp(z.radToDeg(Math.atan(l/s.distanceTo(i)))*2,30,100)}}#te(){let{camera:e}=this,{clientWidth:t,clientHeight:n}=this.canvas;e.aspect=t/Math.max(n,1);let r=this.#$(),i=s5(this.#f);e.position.lerpVectors(this.#m.at,r.at,i),e.quaternion.slerpQuaternions(this.#m.turn,r.turn,i),e.fov=z.lerp(this.#m.fov,r.fov,i),e.near=this.#B?z.lerp(.05,Math.max(this.#r.distance-.3,.05),Math.max(i*2-1,0)):.05,e.updateProjectionMatrix(),e.updateMatrixWorld();for(let t of this.house.ceilings)t.visible=e.position.y<dv-.06;this.#ae(this.rummage.stage.visible?Math.max(s5(this.#g),this.#ne?0:s5(this.#_)):0)}get#ne(){return this.rummage.opened!==null}drawOnTop(){return this.lookingDown?(this.camera.near=.05,this.camera.updateProjectionMatrix(),!0):!1}#re(){return function(e,t){let n=({x0:n,x1:r,z0:i,z1:a})=>Math.hypot(Math.max(n-e,0,e-r),Math.max(i-t,0,t-a));return mv.reduce((e,t,r)=>n(t)<n(mv[e])?r:e,0)}(this.#i.x,this.#i.z)}#ie(){return this.house.skies[this.#E]}#ae(e){let t=this.#ie(),[n,r]=[yb(this.#E),bb(this.#E)];if(e===0){if(t.position.equals(n))return;t.position.copy(n),t.target.position.copy(r)}else{let{stage:i}=this.rummage,{bagX:a,bagZ:o}=this.#r,s=i.localToWorld(new V(a/2,.05,o/2));this.#oe===null&&(this.#oe=this.#se(i,s));let c=i.localToWorld(l5.from[this.#oe].clone().add(new V(a/2,0,o/2)));c.y=Math.min(c.y,dv-.1),t.position.lerpVectors(n,c,e),t.target.position.lerpVectors(r,s,e)}e===0&&(this.#oe=null),t.target.updateMatrixWorld(),t.intensity=z.lerp(vb.strength,l5.strength,e),t.angle=z.lerp(vb.spread,l5.spread,e),t.shadow.camera.near=z.lerp(vb.near,l5.near,e),t.shadow.camera.updateProjectionMatrix(),t.shadow.needsUpdate=!0}#oe=null;#se(e,t){let n=l5.from.findIndex(n=>{let r=e.localToWorld(n.clone().add(new V(this.#r.bagX/2,0,this.#r.bagZ/2))),i=t.clone().sub(r),a=i.length();return!this.world.solids.ray(r,i.divideScalar(a),a-.35)});return n<0?l5.from.length-1:n}#ce(e){this.#d===`walk`&&!this.rummage.stage.visible&&(this.#E=this.#re());let{bounce:t}=this.house,n=xb(this.#E),r=t.position.distanceTo(n)>.01;t.intensity=z.damp(t.intensity,r?0:Sb,7,e),r&&t.intensity<.04&&t.position.copy(n);let i=[this.house.beam,...this.house.skies];this.view.shadowsStale&&(this.#w=i.length),this.view.shadowsStale=!1,this.#w&&(this.#w--,this.#T=(this.#T+1)%i.length,i[this.#T].shadow.needsUpdate=!0)}get debug(){return{mode:this.#d,ready:this.ready,target:this.#x,at:this.#i,opened:this.#A,yaw:this.#o,pitch:this.#s,frame:this.#r,stand:(e,t,n,r)=>{Object.assign(this.#i,{x:e,z:t}),this.#o=n,this.#s=r},see:(e,t,n)=>{let r=new V(e,t,n).project(this.camera);return{x:(r.x+1)/2*this.canvas.clientWidth,y:(1-r.y)/2*this.canvas.clientHeight,behind:r.z>1}},drawer:e=>{let{chest:t}=this.#h,n=t.group.localToWorld(new V(0,t.drawers[e].floor+.08,t4.depth));return this.debug.see(n.x,n.y,n.z)}}}},f5=`cant-take-it-with-you/`,p5=`${f5}save`,m5=`${f5}shape/`,h5=`${f5}drawer/`,g5=class extends Error{};function _5(e){let t=[];for(let n=0;n<e.length;n++){let r=e.key(n);r?.startsWith(f5)&&t.push(r)}return t}function v5(e){let t=e.getItem(p5);if(t===null)return null;try{let n=JSON.parse(t);if(n.version!==1)throw Error(`version ${n.version}`);Cy.load(n.store);let r=new Map,i=new Map;for(let t of _5(e)){let n=e.getItem(t);t.startsWith(m5)&&r.set(t.slice(m5.length),S5(n)),t.startsWith(h5)&&i.set(t.slice(h5.length),JSON.parse(n))}return{seed:n.seed,person:n.person,store:n.store,falling:n.falling,shapes:r,heaps:i}}catch(e){throw new g5(String(e))}}function y5(e){for(let t of _5(e))e.removeItem(t)}var b5=class{shelf;source;#e=new Map;#t=new Set;#n=!1;#r=0;onTrouble=()=>{};#i=!1;constructor(e,t,n=new Map){this.shelf=e,this.source=t;for(let[e,t]of n)this.#e.set(e,t)}touch(){this.#n||(this.#r=.35),this.#n=!0}touchHeap(e){this.#t.add(e),this.touch()}step(e){this.#n&&(this.#r-=e)<=0&&this.write()}write(){let{shelf:e,source:t}=this;try{for(let n of this.#t){let r=t.heap(n);r&&e.setItem(h5+n,JSON.stringify(r))}for(let[n,r]of t.shapes)this.#e.get(n)!==r&&(e.setItem(m5+n,x5(r)),this.#e.set(n,r));let n={version:1,...t.main()};e.setItem(p5,JSON.stringify(n));for(let n of[...this.#e.keys()])t.shapes.has(n)||(e.removeItem(m5+n),this.#e.delete(n));this.#t.clear(),this.#n=!1,this.#a(!1)}catch(e){console.error(e),this.#r=5,this.#a(!0)}}#a(e){e!==this.#i&&(this.#i=e,this.onTrouble(e))}};function x5(e){let t=new Uint8Array(e.buffer,e.byteOffset,e.byteLength),n=``;for(let e=0;e<t.length;e+=4096)n+=String.fromCharCode(...t.subarray(e,e+4096));return btoa(n)}function S5(e){let t=Uint8Array.from(atob(e),e=>e.charCodeAt(0));return new Int16Array(t.buffer)}function C5(e){let t=t=>RegExp(`<meta name="${t}" content="([^"]+)"`).exec(e)?.[1],n=t(`build`);return n?{build:n,save:Number(t(`save`))}:null}function w5(e,t){return!e||e.build===t?null:e.save===1?`New version ready`:`New version ready, but you’d have to start your home again`}var T5=(e,[t,n])=>t+Math.floor(e()*(n-t+1));function E5(e,t){for(let n=t.length-1;n>0;n--){let r=Math.floor(e()*(n+1));[t[n],t[r]]=[t[r],t[n]]}return t}function e7(e){let t=Object.entries(my.commonWeights),n=e()*t.reduce((e,[,t])=>e+t,0);for(let[e,r]of t)if((n-=r)<0)return e;return t[0][0]}var t7=e=>`cloth`in ry[e],n7=new V(0,1,0),r7=new V(0,-1,0);function i7(e,t,n,{x:r,z:i,face:a=0,from:o=.6,rest:s=0}){let c=new fn().setFromAxisAngle(n7,a*Math.PI/180),l=new V(r,o,i),u=e.store.add(t,n,{place:`hands`,rest:s});if(yx(t,s))return e.toss(u.id,l,c,s,new V),u;let d=e.posedFor(u,s);return l.y-=e.solids.sweep(d,l,c,r7,4)-4e-4,e.place(u.id,{at:l,turn:c,posed:d,wall:!1,stable:!0},s),u}var a7=`modulepreload`,o7={},s7={},c7=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},l7=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e){return`/frog-park/cant-take-it-with-you/`+e}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return c7(o7,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?s7[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:a7,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete s7[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(s7[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},u7=document.querySelector(`#view`),d7=new URLSearchParams(location.search),f7={x:.35,z:1.75,yaw:.62,pitch:-.2};function p7(e,t=0){let n=document.querySelector(t?`#note`:`#problem`);n.textContent=e,n.hidden=!1,t&&setTimeout(()=>n.hidden=!0,t*1e3)}async function m7(){if(d7.has(`test`))return{home:function(e){let t=JSON.parse(e);return{...t,shapes:new Map(t.shapes.map(([e,t])=>[e,S5(t)])),heaps:new Map(t.heaps)}}(await(await fetch(`/frog-park/cant-take-it-with-you/assets/test-home-BaFaa_P1.json`)).text()),shelf:null,note:`Test home. Nothing here is saved.`};if(d7.has(`seed`))return{home:null,shelf:null,note:`Test home. Nothing here is saved.`};let e=function(){try{return localStorage.getItem(`cant-take-it-with-you/save`),localStorage}catch{return null}}();if(!e)return{home:null,shelf:e,note:`This browser won’t let the game save.`};d7.has(`new`)&&(history.replaceState(null,``,location.pathname),confirm(`Throw away your home and start again? This can’t be undone.`)&&y5(e));try{return{home:v5(e),shelf:e,note:null}}catch(t){return console.error(t),confirm(`Your saved home can’t be opened by this version. Throw it away and start again?`)?(y5(e),{home:null,shelf:e,note:null}):{home:null,shelf:null,note:`Your old home has been kept. This one isn’t being saved.`}}}(async function(){let[{default:e},{home:t,shelf:n,note:r}]=await Promise.all([l7(()=>import(`./rapier-Dsa1rqOA.js`),[]),m7()]);await e.init();let i=new tv({canvas:u7,antialias:!0,powerPreference:`high-performance`});i.toneMapping=4,i.toneMappingExposure=uy.exposure,i.shadowMap.enabled=!0,i.shadowMap.type=1,i.info.autoReset=!1,function(e){let t=new ch(e);ov=t.fromScene(new nv,.04).texture,t.dispose()}(i);let a=t?.seed??(Number(d7.get(`seed`))||Math.floor(Math.random()*1e9)+1),o=new bx(e,t?Cy.load(t.store):new Cy,t?.shapes);t?o.letFall(t.falling):function(e,t){let n=(t,n,r,i,a=0,o={})=>i7(e,t,n,{x:r,z:i,face:a,...o});n(`mattress`,0,1.32,-1.1,4);let r=n(`chest`,0,-1.916,-.72,90);(function(e){let t=Array.from({length:my.drawers},()=>({finds:[],over:[]}));return E5(e,iy.filter(e=>!t7(e))).forEach((e,n)=>t[n%t.length].finds.push(e)),E5(e,iy.filter(t7)).forEach((e,n)=>t[n%t.length].over.push(e)),t.map(({finds:t,over:n})=>{let r=Array.from({length:T5(e,my.under)},()=>e7(e)),i=T5(e,my.over);for(;n.length<i;)n.push(e7(e));return[...r,...t,...E5(e,n)].map(t=>({type:t,variation:(t=>Math.floor(e()*ry[t].variations.length))(t)}))})})(t).forEach((t,n)=>{for(let{type:i,variation:a}of t)e.store.add(i,a,{place:`container`,container:Sy(r.id,n)})}),n(`rug`,1,4.75,1.55,86),n(`sofa`,0,4.65,-1.88,2),n(`coffeeTable`,0,4.35,-1.02,8),n(`diningTable`,0,4.95,.05,11),n(`chair`,0,5.98,.12,262),n(`chair`,0,4.02,.02,97),n(`chair`,1,5.1,.78,171),n(`armchair`,0,6.6,.72,250),n(`cabinet`,0,7.06,-.55,270),n(`television`,0,7.03,-.55,266,{from:.8}),n(`floorLamp`,0,3.05,-2.05,0),n(`chest`,1,2.624,2.42,90),n(`wardrobe`,0,3.3,3.77,180),n(`bookcase`,0,4.35,3.92,180),n(`longcase`,0,5.15,3.92,180),n(`recordPlayer`,0,4.3,-1.02,6),n(`record`,1,4.68,-.99,20),n(`record`,0,4.69,-.97,63),n(`record`,2,4.66,-.98,41),n(`cushion`,0,4.28,-1.7,9,{from:1.2,rest:1}),n(`cushion`,1,5.12,-1.7,-12,{from:1.2,rest:1}),n(`globe`,0,5.36,.2,40,{from:1.2}),n(`tableLamp`,0,4.6,-.12,10,{from:1.2}),n(`radio`,0,5,-.12,14,{from:1.2}),n(`book`,0,4.93,.2,18,{from:1.2}),n(`book`,2,4.94,.2,4,{from:1.2}),n(`book`,1,4.92,.21,33,{from:1.2}),n(`book`,3,4.6,.14,-20,{from:1.2}),n(`mug`,0,5.32,-.18,130,{from:1.2}),n(`vase`,0,2.79,-.4,0,{from:1.4}),n(`photo`,0,2.78,-1.05,90,{from:1.4}),n(`kettle`,0,7.05,3.55,200,{from:1.2}),n(`mug`,1,6.95,3.25,80,{from:1.2}),n(`mug`,2,7.08,3.13,10,{from:1.2}),n(`bottle`,0,7.1,1.75,0,{from:1.2}),n(`teaTowel`,0,6.98,2.2,90,{from:1,rest:1}),n(`picture`,0,3.42,2.72,12,{rest:1}),n(`picture`,1,3.43,2.7,-8,{rest:1}),n(`picture`,2,3.4,2.73,30,{rest:1}),n(`mirror`,0,3.98,2.95,0,{rest:1}),n(`wallClock`,0,3.98,2.96,20,{rest:1}),n(`stagHead`,0,4.62,2.95,160),n(`roadSign`,0,5.3,3.1,-14,{rest:1}),n(`cone`,0,5.95,3.55,15),n(`plant`,0,5.75,2.9,0),n(`gnome`,0,5.3,2.55,205),n(`gnome`,1,5.62,2.45,190)}(o,Z(a));let s=new vi,c=new U(`#d9cfb6`);s.background=c;let l=new U(`#14110e`),u=function(){let e=new V(.24,-.56,1).normalize(),t=new ui,n=function(e){let t=Z(97),n=mv.flatMap(n=>{let[r]=n.openings.front;return Array.from({length:80},()=>{let i=Q(t,.4,3.6);return{at:new V(r.at+Q(t,-.48,.48)*r.width,r.bottom+t()*r.height,n.z0).addScaledVector(e,i),phase:t()*6.3,pace:Q(t,.05,.16)}})}).filter(({at:e})=>e.y>.05),r=new Ta(new Float32Array(n.length*3),3),i=new mc(new go().setAttribute(`position`,r),new lc({color:`#ffe9c4`,size:.004,transparent:!0,opacity:.5,blending:2,depthWrite:!1}));i.frustumCulled=!1;let a=e=>{n.forEach(({at:t,phase:n,pace:i},a)=>{let o=e*i+n;r.setXYZ(a,t.x+Math.sin(o)*.09,t.y+Math.sin(o*.7+2)*.07,t.z+Math.cos(o*.8)*.09)}),r.needsUpdate=!0};return a(0),{points:i,drift:a}}(e),r=function(e){let t=new ui;t.add(new ff(`#c9ced0`,`#978774`,1.3));let n=new ip(`#ffd9a0`,6.5),r=new V(2.6,1.2,.9);n.target.position.copy(r),n.position.copy(r).addScaledVector(e,-11),n.castShadow=!0,n.shadow.mapSize.set(uy.shadowMapSize*1.25,uy.shadowMapSize*.75),Object.assign(n.shadow.camera,{left:-6,right:6,top:3.2,bottom:-3.2,near:3,far:19}),n.shadow.bias=-4e-4,n.shadow.normalBias=.014,n.shadow.radius=2.4,t.add(n,n.target);let i=mv.map((e,n)=>{let r=new Ef(vb.colour,vb.strength,9,vb.spread,1,1.6);return r.position.copy(yb(n)),r.target.position.copy(bb(n)),r.castShadow=!0,r.shadow.mapSize.setScalar(1024),r.shadow.camera.near=vb.near,r.shadow.bias=-6e-4,r.shadow.normalBias=.008,r.shadow.radius=4,t.add(r,r.target),r}),a=new tp(`#e8a765`,Sb,5,1.7);a.position.copy(xb(0)),t.add(a);for(let e of[n,...i])e.shadow.autoUpdate=!1,e.shadow.needsUpdate=!0;return{group:t,skies:i,beam:n,bounce:a}}(e),i=[];mv.forEach((e,n)=>{let r=function(e){let t=new pd({map:e.name===`bedroom`?function(){let e=Z(23);return l2(c2(512,512,t=>{t.fillStyle=`#b4b39c`,t.fillRect(0,0,512,512);for(let e=0;e<4;e++)t.fillStyle=`rgba(232,226,200,0.26)`,t.fillRect(e*128+48,0,32,512),t.fillStyle=`rgba(104,112,90,0.32)`,t.fillRect(e*128+46,0,2,512),t.fillRect(e*128+80,0,2,512);let n=(e,n,r)=>{t.save(),t.translate(e,n),t.scale(r,1),t.strokeStyle=`rgba(92,104,78,0.75)`,t.lineWidth=2.4,t.beginPath(),t.moveTo(-4,34),t.quadraticCurveTo(8,8,0,-26),t.stroke(),t.fillStyle=`rgba(98,112,84,0.68)`;for(let[e,n,r]of[[10,14,.7],[-6,4,-.8],[11,-8,.6]])t.beginPath(),t.ellipse(e,n,11,4.6,r-Math.PI/4,0,Math.PI*2),t.fill();t.fillStyle=`rgba(158,108,88,0.72)`;for(let e=0;e<5;e++){let n=e/5*Math.PI*2;t.beginPath(),t.arc(Math.cos(n)*7,-32+Math.sin(n)*7,5.6,0,Math.PI*2),t.fill()}t.fillStyle=`rgba(206,178,116,0.9)`,t.beginPath(),t.arc(0,-32,4,0,Math.PI*2),t.fill(),t.restore()};for(let e=0;e<4;e++)for(let t=0;t<2;t++)n(e*128,t*256+(e%2?192:64),e%2?-1:1);for(let e=0;e<2;e++)n(512,e*256+64,1);f2(t,e,5e3,.05)}),[.64,.64])}():function(){let e=Z(29);return l2(c2(512,512,t=>{t.fillStyle=`#b9a78a`,t.fillRect(0,0,512,512),t.strokeStyle=`rgba(232,220,190,0.42)`,t.lineWidth=7;let n=(e,n,r)=>{t.beginPath(),t.moveTo(e,n),t.quadraticCurveTo(e+r*86,n+20,e+r*128,n+128),t.stroke(),t.beginPath(),t.moveTo(e+r*128,n+128),t.quadraticCurveTo(e+r*86,n+236,e,n+256),t.stroke()};for(let e=0;e<=2;e++)for(let t=0;t<2;t++)for(let r of[-1,1])n(e*256,t*256,r);for(let[e,n]of[0,1,2].flatMap(e=>[0,1,2].map(t=>[e*256,t*256])).concat([0,1].flatMap(e=>[0,1].map(t=>[e*256+128,t*256+128])))){t.fillStyle=`rgba(126,82,62,0.62)`;for(let r=0;r<6;r++){let i=r/6*Math.PI*2;t.beginPath(),t.ellipse(e+Math.cos(i)*11,n+Math.sin(i)*11,9,5.5,i,0,Math.PI*2),t.fill()}t.fillStyle=`rgba(214,190,130,0.85)`,t.beginPath(),t.arc(e,n,5.5,0,Math.PI*2),t.fill(),t.fillStyle=`rgba(92,98,70,0.55)`;for(let r of[-1,1])t.beginPath(),t.ellipse(e+r*27,n+9,12,4.4,r*.5,0,Math.PI*2),t.fill()}f2(t,e,5e3,.05)}),[.56,.56])}(),aoMap:ub,aoMapIntensity:1,roughness:.93});return t.shadowSide=2,t}(e),{group:a,ceiling:o}=function(e,t){let n=new ui,{x0:r,x1:i,z0:a,z1:o,thick:s}=e,[c,l]=[(r+i)/2,(a+o)/2],u=new pd({map:db.map,bumpMap:db.bump,bumpScale:.7,aoMap:ub,aoMapIntensity:1,roughness:.58}),d=new pd({color:`#cfc9ba`,aoMap:ub,aoMapIntensity:1,roughness:1}),f=i-r+s.left+s.right,p=o-a+s.front+s.back,m=c+(s.right-s.left)/2,h=$([f,.1,p],[m,dv+.05,l],d,e);n.add($([f,.1,p],[m,-.05,l],u,e),h);for(let{size:r,at:i}of _v(e))n.add($(r,i,t,e));for(let{side:t,from:s,to:c}of vv(e)){let[l,u,d]={front:[a,1,!1],back:[o,-1,!1],left:[r,1,!0],right:[i,-1,!0]}[t],f=(t,r,i)=>{let a=l+u*r/2,o=(s+c)/2;n.add($(d?[r,t,c-s]:[c-s,t,r],d?[a,i,o]:[o,i,a],cb,e))};f(.13,.022,.065),f(.025,.015,.142)}let g=ob(`#cdc7b7`),_=dv-.035;return n.add($([i-r,.07,.07],[c,_,a+.035],g,e),$([i-r,.07,.07],[c,_,o-.035],g,e),$([.07,.07,o-a],[r+.035,_,l],g,e),$([.07,.07,o-a],[i-.035,_,l],g,e)),{group:n,ceiling:h}}(e,r);i.push(o),t.add(a);let[s]=e.openings.front;t.add(fb(pb(s),e,`front`,s.at),fb(hb(s,n?`#7a5a48`:`#8b7a5e`,3+n*6),e,`front`,s.at),fb(function(e){let t=new ui,n=ab(`#cdc8b9`),r=new Eu(e,.5,280,1),i=r.getAttribute(`position`);for(let t=0;t<i.count;t++){let n=Math.cos(i.getX(t)/e*Math.PI*2*30);i.setZ(t,Math.max(-.35,Math.min(.35,n))*.016)}r.computeVertexNormals();let a=new W(r,n);a.position.set(0,.45,.105),a.castShadow=a.receiveShadow=!0,t.add(a,$([e,.02,.07],[0,.7,.062],n),$([e,.02,.07],[0,.21000000000000002,.062],n),$([.012,.5,.07],[-e/2,.45,.07],n),$([.012,.5,.07],[e/2,.45,.07],n));let o=new pd({color:`#8d6a4e`,roughness:.5,metalness:.6});for(let n of[-1,1]){let r=new W(new Sc(.0075,.0075,.25,10),o);r.position.set(n*(e/2+.045),.125,.07);let i=new W(new Sc(.017,.02,.07,14),ab(`#c9c4b6`));i.position.set(n*(e/2+.045),.27,.07),r.castShadow=i.castShadow=!0,t.add(r,i)}return t}(Cv[n].width),e,`front`,Cv[n].x));for(let r of e.openings.right??[])r.kind===`window`?t.add(fb(pb(r),e,`right`,r.at)):t.add(gb(r,e.x1,mv[n+1].x0));e.name===`living`&&t.add(fb(function(){let e=new ui,t=ab(`#5f7068`),{width:n,height:r}=bv;e.add($([n,r,.03],[0,r/2,.005],ab(`#4f5f58`)));let i=(e,r)=>$([n,e,.02],[0,r,.028],t);e.add(i(.2,.1),i(.17,.84),i(.11,r-.055));for(let i of[-n/2+.05,0,n/2-.05])e.add($([.1,r,.02],[i,r/2,.028],t));for(let t of[-1,1])e.add($([.07,r+.07,.03],[t*(n/2+.04),(r+.07)/2,.015],sb));e.add($([n+.15,.07,.03],[0,r+.04,.015],sb));let a=new W(new td(.027,20,16),lb);a.position.set(n/2-.055,.98,.085);let o=new W(new Sc(.01,.022,.05,14),lb);return o.rotation.x=Math.PI/2,o.position.set(n/2-.055,.98,.05),a.castShadow=!0,e.add(a,o,$([.24,.05,.008],[0,.84,.042],lb),$([.05,.075,.02],[n/2-.05,1.3,.044],lb)),e}(),e,`front`,bv.x),function(e,t){let n=new ui,{z:r,width:i,depth:a,mantel:o,fire:s}=xv,c=t.x0,l=c+a,u=(i-s.width)/2,d=(r,i,o,s)=>n.add($([a,i-r,s],[c+a/2,(r+i)/2,o],e,t));d(s.height,dv,r,i),d(0,s.height,r-i/2+u/2,u),d(0,s.height,r+i/2-u/2,u),n.add($([.07,.07,i+.14],[l+.035,dv-.035,r],ob(`#cdc7b7`),t));for(let e of[-1,1])n.add($([.022,.13,u-.17],[l+.011,.065,r+e*(i/2-(u-.17)/2)],cb,t),$([a,.13,.022],[c+a/2,.065,r+e*(i/2+.011)],cb,t));let f=q(`#ffffff`,.32,0,.35);f.map=l4();let p=ob(`#1d1916`),m=d4(`oak`);n.add($([.03,s.height+.17,.17],[l+.014,(s.height+.17)/2,r-s.width/2-.085],f,t),$([.03,s.height+.17,.17],[l+.014,(s.height+.17)/2,r+s.width/2+.085],f,t),$([.03,.17,s.width],[l+.014,s.height+.085,r],f,t),$([.36,.03,1.04],[l+.18,.015,r],f,t),$([.01,s.height,s.width],[c+.03,s.height/2,r],p,t),$([a,.012,s.width],[c+a/2,.006,r],p,t));for(let e of[-1,1])n.add($([a,s.height,.006],[c+a/2,s.height/2,r+e*(s.width/2-.002)],p,t));let h=q(`#24211f`,.6,.6,.5);for(let e=0;e<7;e++)n.add($([.012,.13,.012],[l-.08,.13,r-.18+e*.06],h));n.add($([.016,.014,.42],[l-.08,.2,r],h),$([.016,.014,.42],[l-.08,.065,r],h)),n.add($([.19,.045,i+.1],[l+.095,o-.0225,r],m,t),$([.12,.05,i-.02],[l+.06,o-.07,r],m,t));for(let e of[-1,1])n.add($([.07,o-.09,.13],[l+.035,(o-.09)/2,r+e*(s.width/2+.17+.066)],m,t));return n.add($([.05,o-s.height-.17-.09,s.width+.34],[l+.025,(o-.09+s.height+.17)/2,r],m,t)),n}(r,e),function(e){let t=new ui,{x0:n,x1:r,z0:i,z1:a,height:o,sink:s}=Sv,c=ab(`#a9ab96`),l=ab(`#b6b8a3`),u=ob(`#2b2723`),d=q(`#7b6a55`,.42,0,.3),f=q(`#a3a29b`,.3,.85,.9),p=r-n,m=a-i;t.add($([p-.03,o-.13,m-.01],[n+.03+(p-.03)/2,.09+(o-.13)/2,i+.01+(m-.01)/2],c,e),$([p-.09,.09,m-.02],[n+.09+(p-.09)/2,.045,i+.02+(m-.02)/2],u,e));let h=(i,a,s=n-.015,c=r)=>t.add($([c-s,.036,a-i],[(s+c)/2,o-.018,(i+a)/2],d,e));h(i,s-.27),h(s+.27,a),h(s-.27,s+.27,n-.015,n+.1),h(s-.27,s+.27,r-.12,r);let[g,_]=[n+.1+(p-.22)/2,p-.22];t.add($([_,.006,.54],[g,o-.186,s],f,e),$([_,.18,.006],[g,o-.095,s-.268],f,e),$([_,.18,.006],[g,o-.095,s+.268],f,e),$([.006,.18,.54],[n+.102,o-.095,s],f,e),$([.006,.18,.54],[r-.122,o-.095,s],f,e),$([_+.05,.004,.02],[g,o+.002,s-.275],f,e),$([_+.05,.004,.02],[g,o+.002,s+.275],f,e),$([.02,.004,.55],[n+.095,o+.002,s],f,e),$([.02,.004,.55],[r-.115,o+.002,s],f,e));let v=new W(new rd(new al([new V(r-.06,o,s),new V(r-.06,o+.17,s),new V(r-.11,o+.22,s),new V(r-.2,o+.2,s),new V(r-.215,o+.15,s)]),30,.01,12),f);v.castShadow=!0,t.add(v);for(let e of[-1,1]){let n=new W(new Sc(.014,.018,.05,16),f);n.position.set(r-.06,o+.025,s+e*.09),t.add(n,$([.05,.01,.01],[r-.06,o+.052,s+e*.09],f),$([.01,.01,.05],[r-.06,o+.052,s+e*.09],f))}let y=Math.round(m/.5),b=m/y;for(let r=0;r<y;r++){let a=i+(r+.5)*b,o=r===0?[[.115,.27],[.4,.27],[.685,.165]]:[[.115,.74]];for(let[i,s]of o){t.add($([.02,s,b-.014],[n+.02,i+s/2,a],l,e));let o=r===0?[i+s/2,a]:[i+s-.09,a+(r%2?1:-1)*(b/2-.06)];t.add($([.022,.014,.09],[n-.001,o[0],o[1]],f,e))}}let x=q(`#ffffff`,.3,0,.35);x.map=l4(),t.add($([.008,.15,m],[r-.004,o+.075,(i+a)/2],x,e));let S=new W(new Eu(e.x1-e.x0,a-i+.25),new pd({map:function(){let e=Z(31);return l2(c2(512,512,t=>{for(let e=0;e<2;e++)for(let n=0;n<2;n++)t.fillStyle=(e+n)%2?`#8f8b78`:`#6d5a4b`,t.fillRect(e*256,n*256,256,256);for(let n=0;n<700;n++){t.strokeStyle=`rgba(${e()<.5?`240,228,200`:`40,30,24`},${e()*.16})`,t.lineWidth=Q(e,1,3);let[n,r]=[e()*512,e()*512];t.beginPath(),t.moveTo(n,r),t.quadraticCurveTo(n+Q(e,-26,26),r+Q(e,-10,10),n+Q(e,-44,44),r+Q(e,-18,18)),t.stroke()}t.strokeStyle=`rgba(34,26,20,0.5)`,t.lineWidth=2;for(let e of[0,256])t.strokeRect(e,-4,.1,520),t.strokeRect(-4,e,520,.1);f2(t,e,8e3,.09)}),[.6,.6])}(),roughness:.5,aoMap:ub}));S.geometry.rotateX(-Math.PI/2);let C=[(e.x0+e.x1)/2,.0016,(i-.25+a)/2];return nb(S.geometry,C,e),S.position.set(...C),S.receiveShadow=!0,t.add(S,$([e.x1-e.x0,.004,.035],[(e.x0+e.x1)/2,.002,i-.25],lb,e)),t}(e))}),t.add(function(){let e=new ui,[t,n]=mv,r=new ts({color:`#5a5a44`,transparent:!0,opacity:.27,depthWrite:!1}),i=new pd({color:`#4b4640`,roughness:.5,metalness:.6});for(let[a,o,s,c,l]of[[t.x0,-1.35,1.6,.62,.46],[t.x0,-.62,1.68,.3,.4],[t.x0,-.2,1.5,.26,.34],[n.x0+xv.depth,xv.z,1.72,.76,.56],[n.x0,2.7,1.6,.4,.5]]){let t=new W(new Eu(c,l),r);t.rotation.y=Math.PI/2,t.position.set(a+.002,s,o),e.add(t,$([.022,.004,.004],[a+.011,s+l/2-.03,o],i))}let a=ab(`#d9d5c9`),o=(t,n)=>{e.add($([.146,.086,.01],[t,.32,n+.005],a));for(let r of[-1,1]){e.add($([.012,.018,.008],[t+r*.052,.345,n+.012],a));for(let[i,a,o,s]of[[0,.012,.006,.013],[-.012,-.013,.011,.006],[.012,-.013,.011,.006]])e.add($([o,s,.002],[t+r*.034+i,.313+a,n+.0105],ob(`#1d1b19`)))}};o(-1.55,t.z0),o(3.1,n.z0);for(let[t,n]of[[-.35,-.5],[4.9,-.3],[5.4,2.7]])e.add(_b(t,n,a));return e}());let a=function(e,t){e.updateMatrixWorld(!0);let n=new Map;e.traverse(e=>{if(!(e instanceof W)||t.includes(e))return;let r=e.material,i=e.geometry.clone().applyMatrix4(e.matrixWorld);i.getAttribute(`uv1`)||i.setAttribute(`uv1`,i.getAttribute(`uv`).clone()),i.computeBoundingBox();let a=i.boundingBox.min.x<mv[0].x1+.05?0:1,o=`${r.uuid}/${a}/${e.castShadow}`,s=n.get(o)??{material:r,casts:e.castShadow,parts:[]};s.parts.push(i),n.set(o,s)});let r=new ui;for(let{material:e,casts:t,parts:i}of n.values()){let n=new W(iv(i),e);n.castShadow=t,n.receiveShadow=!(e instanceof ts),r.add(n);for(let e of i)e.dispose()}return r}(t,i);t.clear(),t.add(a,...i,function(){let e=new ui,t=new W(new Eu(44,18),new ts({map:function(){let e=Z(53);return u2(c2(2048,1024,t=>{let{width:n,height:r}=t.canvas,i=r*.72,a=t.createLinearGradient(0,0,0,i);a.addColorStop(0,`#b9bdb8`),a.addColorStop(.7,`#dcd2ba`),a.addColorStop(1,`#e6d9bc`),t.fillStyle=a,t.fillRect(0,0,n,r);let o=t.createRadialGradient(560,210,10,560,210,620);o.addColorStop(0,`rgba(255,240,206,0.95)`),o.addColorStop(.16,`rgba(255,232,190,0.55)`),o.addColorStop(1,`rgba(255,226,180,0)`),t.fillStyle=o,t.fillRect(0,0,n,r),d2(t,7,t=>{t.fillStyle=`rgba(158,158,142,0.6)`;for(let r=0;r<26;r++)t.beginPath(),t.arc(e()*n,i-Q(e,60,170),Q(e,50,120),0,Math.PI*2),t.fill();t.fillRect(0,i-100,n,100)});let s=(e,t,n)=>{let r=(e,t,r)=>`rgb(${e+n}, ${t+n}, ${r+n})`;e.fillStyle=r(142,126,110),e.beginPath(),e.moveTo(t-30,i-168),e.lineTo(t+105,i-292),e.lineTo(t+455,i-292),e.lineTo(t+590,i-168),e.fill(),e.fillRect(t+400,i-352,46,90),e.fillRect(t+406,i-374,14,26),e.fillRect(t+426,i-374,14,26),e.fillStyle=r(182,170,148),e.fillRect(t,i-170,560,172);for(let[n,a]of[[44,150],[366,150]]){e.fillStyle=r(212,204,184),e.fillRect(t+n,i-140,a,88),e.fillStyle=r(112,112,106);for(let r=0;r<3;r++)e.fillRect(t+n+6+r*(a-6)/3,i-134,(a-6)/3-6,76)}e.fillStyle=r(110,100,92),e.fillRect(t+248,i-146,62,146)};d2(t,2.5,e=>{s(e,150,14),s(e,930,4),s(e,1690,20)}),d2(t,1.8,t=>{t.fillStyle=`#a5a291`,t.fillRect(0,i,n,r-i),t.fillStyle=`#8f8d82`,t.fillRect(0,i+26,n,r-i),t.fillStyle=`#7d8270`;for(let r=-20;r<n+20;r+=13)r>380&&r<470||r>1150&&r<1250||r>1900&&r<1980||(t.beginPath(),t.arc(r,i-Q(e,26,40),Q(e,18,27),0,Math.PI*2),t.fill(),t.fillRect(r-13,i-34,26,38));let a=(e,n,r)=>{t.fillStyle=n,t.beginPath(),t.moveTo(e,i-62),t.lineTo(e+40,i-62),t.lineTo(e+35,i+14),t.lineTo(e+6,i+14),t.fill(),t.save(),t.translate(e-2,i-64),r&&t.rotate(-1.9),t.fillRect(0,-7,45,8),t.restore()};a(1090,`#5e6a60`,!1),a(1262,`#5a5f66`,!0),a(1312,`#5e6a60`,!1),a(520,`#666f66`,!1),t.fillStyle=`#7d7468`,t.fillRect(806,120,13,i-112),t.fillRect(776,150,73,8),t.strokeStyle=`rgba(100,96,88,0.7)`,t.lineWidth=2;for(let[e,n,r]of[[780,-60,70],[845,2100,120],[812,1180,60]])t.beginPath(),t.moveTo(e,152),t.quadraticCurveTo((e+n)/2,152+r,n,n===1180?i-300:130),t.stroke()});let c=t.createLinearGradient(0,i-420,0,r);c.addColorStop(0,`rgba(224,214,192,0.16)`),c.addColorStop(.55,`rgba(224,214,192,0.5)`),c.addColorStop(1,`rgba(216,207,186,0.32)`),t.fillStyle=c,t.fillRect(0,0,n,r)}))}(),toneMapped:!1}));t.position.set(2.5,3.8,-26),e.add(t);let n=new W(new Eu(24,1.5),new ts({map:function(){let e=Z(89);return u2(c2(2048,192,t=>{let{width:n,height:r}=t.canvas,i=e=>46+Math.sin(e*.011)*7+Math.sin(e*.037+1)*4;t.fillStyle=`#7c7f69`,t.beginPath(),t.moveTo(0,r);for(let e=0;e<=n;e+=8)t.lineTo(e,i(e)+6);t.lineTo(n,r),t.fill();let a=(n,r,i)=>{t.fillStyle=`rgba(${108+i*58}, ${113+i*55}, ${88+i*52}, 0.75)`,t.beginPath(),t.ellipse(n,r,Q(e,2.4,4.6),Q(e,1.4,2.4),e()*Math.PI,0,Math.PI*2),t.fill()};for(let t=0;t<15e3;t++){let t=e()*n,o=e()**1.4;a(t,i(t)+o*(r-i(t)),(1-o)*.75+e()*.3-.1)}for(let t=0;t<260;t++){let r=e()*n,o=Q(e,4,26);for(let n=0;n<o;n+=4)a(r+Math.sin(n*.3+t)*2.5,i(r)-n,.7+e()*.25)}}))}(),transparent:!0,toneMapped:!1}));n.position.set(2.5,.42,-8);let r=new W(new Eu(40,20),new ts({map:function(){let e=Z(59);return u2(c2(1536,768,t=>{let n=t.createLinearGradient(0,0,0,560);n.addColorStop(0,`#d6d3c4`),n.addColorStop(1,`#e4dcc4`),t.fillStyle=n,t.fillRect(0,0,1536,768),d2(t,6,t=>{for(let n=0;n<26;n++)t.fillStyle=`rgba(176,176,158,${Q(e,.2,.5)})`,t.beginPath(),t.ellipse(e()*1536,Q(e,380,500),Q(e,60,150),Q(e,60,130),0,0,Math.PI*2),t.fill()}),d2(t,3,t=>{t.fillStyle=`#a5a28a`,t.fillRect(0,505,1536,70);for(let n=0;n<1536;n+=22)t.fillStyle=`rgba(104,92,72,${Q(e,.4,.62)})`,t.fillRect(n,470+e()*8,20,110);t.fillStyle=`#7d6f58`,t.fillRect(905,478,112,100);for(let n=905;n<1017;n+=9)t.fillStyle=`rgba(60,50,38,${Q(e,.1,.4)})`,t.fillRect(n,478,2,100);t.fillStyle=`#5f5949`,t.beginPath(),t.moveTo(893,484),t.lineTo(961,452),t.lineTo(1029,484),t.fill(),t.fillStyle=`#4b4438`,t.fillRect(966,506,34,72),t.fillStyle=`#b9bdaf`,t.fillRect(918,506,32,26),t.fillStyle=`#8f9270`,t.fillRect(0,566,1536,202)});for(let n=0;n<5200;n++){let n=566+e()**.7*202,r=Q(e,5,16)*(.5+(n-560)/130),i=e()*1536;t.strokeStyle=`rgba(${Q(e,96,156)},${Q(e,100,146)},${Q(e,62,92)},0.5)`,t.lineWidth=Q(e,1,2.4),t.beginPath(),t.moveTo(i,n),t.quadraticCurveTo(i+Q(e,-4,4),n-r*.6,i+Q(e,-9,9),n-r),t.stroke()}t.strokeStyle=`rgba(84,78,66,0.8)`,t.lineWidth=6,t.beginPath(),t.moveTo(420,650),t.lineTo(420,372),t.stroke(),t.lineWidth=1.6,t.beginPath(),t.moveTo(420,380),t.quadraticCurveTo(680,430,930,372),t.stroke(),f2(t,e,7e3,.05)}))}(),toneMapped:!1}));return r.rotation.y=-Math.PI/2,r.position.set(26,4.2,5.5),e.add(n,r),e}(),n.points);let{group:o,skies:s,beam:c,bounce:l}=r;return{root:t,lights:o,ceilings:i,skies:s,beam:c,bounce:l,update:n.drift}}(),d=new ui;s.add(u.root,u.lights,d);let f=new wf(uy.fovLandscape,1,.05,60),p=t?.heaps??new Map,m=n&&new b5(n,{main:()=>({seed:a,person:h.person,store:o.store.save(),falling:o.falling()}),shapes:o.shapes,heap:e=>h.rummage.heapOf(e)},t?.shapes),h=new d5(u7,f,s,d,u,o,a,p,t?.person??f7,{heapChanged:e=>m?.touchHeap(e),changed:()=>m?.touch()});if(m){m.onTrouble=e=>{e&&p7(`This phone has no room left to save your home.`,6)},m.touch();let e=()=>{h.interrupt(),m.write()};document.addEventListener(`visibilitychange`,()=>document.hidden&&e()),window.addEventListener(`pagehide`,e)}let g=1,_=()=>{let{clientWidth:e,clientHeight:t}=u7;e&&t&&(i.setPixelRatio(Math.min(devicePixelRatio,uy.maxPixelRatio)*g),i.setSize(e,t,!1),h.resize())};new ResizeObserver(_).observe(u7),_(),h.view.update(f,u7.clientHeight);let v=h.rummage.drawings(o.store.all().filter(({type:e,location:t},n,r)=>t.place===`container`&&iy.includes(e)&&r.findIndex(t=>t.type===e)===n).map(({id:e})=>e));s.add(v),i.compile(s,f),s.remove(v),u7.addEventListener(`webglcontextrestored`,()=>{s.traverse(e=>{`shadow`in e&&(e.shadow.needsUpdate=!0)})});let y=function(e){if(!new URLSearchParams(location.search).has(`stats`))return()=>{};let t=document.createElement(`div`);t.id=`stats`,document.body.append(t);let n=0,r=0,i=0,a=0;return o=>{let s=o-n;if(n=o,s>1e3){r=o,i=a=0;return}if(i++,a=Math.max(a,s),o-r<1e3)return;let c=i*1e3/(o-r);t.textContent=`${c.toFixed(0)} fps, slowest frame ${a.toFixed(0)} ms
${e()}
build fcb74367-20261231T2308`,r=o,i=a=0}}(()=>`${u7.width} x ${u7.height}, ${i.info.render.calls} draws, ${i.info.render.triangles} triangles
${h.view.count} things, seed ${a}`),b=function(e){let t=1,n=0,r=0,i=3;return a=>{if(a>250||(n++,(r+=a)<1e3))return;let o=n*1e3/r;n=r=0,i-->0||o>=uy.steadyFps||t<=uy.lowestScale||(t=Math.max(uy.lowestScale,t*.86),i=1,e(t))}}(e=>{g=e,_()}),x=0;i.setAnimationLoop(e=>{let t=Math.min(Math.max(e-x,0)/1e3,.05);b(e-x),x=e,i.info.reset(),h.step(t),m?.step(t),u.update(e/1e3),h.lookingDown&&(s.background=l),i.render(s,f),h.drawOnTop()&&(s.background=null,u.root.visible=h.view.root.visible=!1,i.autoClear=!1,i.clearDepth(),i.render(s,f),i.autoClear=!0,u.root.visible=h.view.root.visible=!0,s.background=c),u7.classList.add(`ready`),y(e)}),r&&p7(r,5),function(e){let t=document.querySelector(`#update`),[n,r,i]=[t.querySelector(`p`),t.querySelector(`.yes`),t.querySelector(`.no`)],a=``,o=``,s=0,c=async()=>{if(!(document.hidden||Date.now()-s<3e4)){s=Date.now();try{let e=await fetch(location.pathname,{cache:`reload`});if(!e.ok)return;let r=C5(await e.text()),i=w5(r,`fcb74367-20261231T2308`);if(!i||r.build===a)return;o=r.build,n.textContent=i,t.hidden=!1}catch{}}};r.addEventListener(`click`,()=>{e(),location.reload()}),i.addEventListener(`click`,()=>{a=o,t.hidden=!0}),document.addEventListener(`visibilitychange`,()=>void c()),window.addEventListener(`pageshow`,()=>void c()),setInterval(()=>void c(),6e5),setTimeout(()=>void c(),4e3)}(()=>{h.interrupt(),m?.write()}),d7.has(`debug`)&&Object.assign(window,{game:h,renderer:i,keeper:m})})().catch(e=>{console.error(e),p7(`This phone or browser couldn’t start the 3D view.`)});