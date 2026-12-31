// The game in WebKit, the engine in Safari, since George plays on an iPhone. Needs: apt-get install webkit2gtk-driver libwebkit2gtk-4.1-0 xvfb
// The two settings about vectors stop it drawing with instructions some processors haven't got, which kills it with "Session terminated without a reply"
// It's the Linux build, so it won't show everything an iPhone does, but it lays out and draws with the same code. Photographs the real screen, not the page's own idea of it
const {spawn,execFileSync}=require('child_process'),fs=require('fs');const wait=n=>new Promise(r=>setTimeout(r,n));
module.exports=async(w=390,h=663)=>{const n=20+Math.floor(Math.random()*400),disp=':'+n,port=5000+n,kids=[];kids.push(spawn('Xvfb',[disp,'-screen','0',`${w+40}x${h+200}x24`,'+extension','GLX'],{stdio:'ignore'}));await wait(700);
const env={...process.env,DISPLAY:disp,LIBGL_ALWAYS_SOFTWARE:'1',LP_NATIVE_VECTOR_WIDTH:'128',GALLIUM_OVERRIDE_CPU_CAPS:'sse4.1',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS:'1',NO_AT_BRIDGE:'1',GDK_BACKEND:'x11'};kids.push(spawn('WebKitWebDriver',['--port='+port],{env,stdio:'ignore'}));for(let i=0;i<60;i++)try{await(await fetch(`http://127.0.0.1:${port}/status`)).json();break}catch{await wait(150)}
const call=async(m,p,b)=>{const r=await fetch(`http://127.0.0.1:${port}${p}`,{method:m,...(b!==undefined&&{body:JSON.stringify(b)}),headers:{'content-type':'application/json'}}),j=await r.json();if(j.value?.error)throw new Error(p.split('/').pop()+': '+j.value.error+' '+(j.value.message||'').slice(0,300));return j.value};
const end=()=>{for(const k of kids)try{k.kill()}catch{}};process.on('exit',end);
const s=(await call('POST','/session',{capabilities:{alwaysMatch:{pageLoadStrategy:'normal','webkitgtk:browserOptions':{binary:'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',args:['--automation',`--geometry=${w}x${h+60}`]}}}})).sessionId,S='/session/'+s;
const js=(f,...a)=>call('POST',S+'/execute/sync',{script:typeof f==='string'?'return ('+f+')':`return (${f}).apply(null,arguments)`,args:a});
const point=(acts,id='f')=>call('POST',S+'/actions',{actions:[{type:'pointer',id,parameters:{pointerType:'mouse'},actions:acts}]});
return{call,S,js,wait,go:u=>call('POST',S+'/url',{url:u}),until:async(f,ms=20000)=>{for(const t=Date.now();Date.now()-t<ms;await wait(150))if(await js(f))return true;throw new Error('never: '+String(f).slice(0,90))},
at:q=>js(q=>{const n=document.querySelector(q);if(!n)return null;const r=n.getBoundingClientRect();return[Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]},q),
down:(x,y)=>point([{type:'pointerMove',duration:0,x,y,origin:'viewport'},{type:'pointerDown',button:0}]),up:()=>point([{type:'pointerUp',button:0}]),
async tap(q){const p=typeof q==='string'?await this.at(q):q;if(!p)throw new Error('no '+q);await this.down(...p);await wait(60);await this.up()},
size:()=>js('[innerWidth,innerHeight,devicePixelRatio,navigator.userAgent]'),screen:f=>execFileSync('python3',['-c',`from PIL import ImageGrab;ImageGrab.grab(xdisplay='${disp}').save('${f}')`]),
snap:async f=>fs.writeFileSync(f,Buffer.from(await call('GET',S+'/screenshot'),'base64')),end:async()=>{try{await call('DELETE',S)}catch{}end()}}};
