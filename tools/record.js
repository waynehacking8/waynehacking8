// Records docs/ as the frames of the loop: mkdir cap; sed "s|ROOT|$PWD|;s|THEME|dark|" tools/record.js | ego-browser nodejs; again with light; then python tools/pack.py
const fs=await import("node:fs"), S="ROOT/", task = await createTaskSpace("mist film"), page = task.page("p1");
const [A,B,TH]=[0,336,"THEME"]; await page.cdp("Emulation.setDeviceMetricsOverride",{width:1200,height:436,deviceScaleFactor:1.5,mobile:false}); await page.cdp("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:TH}]});
await page.goto("file://"+S+"docs/index.html?t=0");
await page.evaluate(()=>{unit=1695; window.at_=(j)=>{const n=84,dt=22/84,k=Math.floor(j/n),i=j%n; const seg=22; clock=1000+j*dt; from=(k+3)%4; to=k%4; born=[1000+(k-1)*seg,1000+k*seg]; form=Math.min(1,i*dt/4.5); draw(); return canvas.toDataURL("image/png").slice(22);};});
for(let j=A;j<B;j+=3){ const r=await page.evaluate(async([j,B])=>{const o=[];for(let q=j;q<Math.min(B,j+3);q++)o.push(at_(q));return o},[j,B]); r.forEach((d,q)=>fs.writeFileSync(S+"cap/"+TH+String(j+q).padStart(3,"0")+".png",Buffer.from(d,"base64"))); }
await task.finish({keep:[]});
