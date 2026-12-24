/* Painted once per block, independent of the moving cast. */
window.drawQuay=function(canvas){
 const W=4884,H=900;
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');
 let seed=43113;
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)];
 const paint=(color)=>c.fillStyle=color;
 function rect(x,y,w,h,color,r=0){paint(color);if(!r)return c.fillRect(x,y,w,h);c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function oval(x,y,w,h,color){paint(color);c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function line(x,y,x1,y1,color,size=1){c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()}
 function grad(y,h,colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 function glow(x,y,w,h,start,end='#ff9e3a00'){
   c.save();c.translate(x,y);c.scale(1,h/w);const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,start);g.addColorStop(1,end);oval(0,0,w,w,g);c.restore()
 }
 const ink='#261934',gold='#ffdc89',shine='#fff4bb';
 rect(0,0,W,480,grad(0,440,['#1d193c','#493e7a','#c67a92','#fcb478','#6c415d']));
 for(let i=0;i<700;i++){
  const x=rand()*W,y=rand()*270,r=rand()*1.7;
  oval(x,y,r,r,'#ffeed6c2');if(i%22===0){glow(x,y,13,13,'#fff4cc88');line(x-4,y,x+4,y,shine);line(x,y-6,x,y+6,shine)}
 }
 for(let x=290;x<W;x+=1970){
  glow(x,100,190,186,'#ffde9280');glow(x,100,94,94,'#ffedbf60');oval(x,100,42,42,grad(62,80,['#fffcd5','#ffca80']));
  for(let j=0;j<14;j++)oval(x+rand()*59-30,100+rand()*50-25,rand()*8,rand()*6,'#d696632c');
 }
 for(let j=0;j<46;j++){let x=rand()*W,y=105+rand()*142;for(let i=0;i<11;i++)oval(x+rand()*220,y+rand()*16,rand()*71,4+rand()*13,'#ecabcb0d')}
 for(let z=0;z<3;z++){
  for(let x=-20;x<W;){
   let w=52+rand()*99,h=180+rand()*130+z*36;const col=['#594477','#42355e','#322747'][z];
   rect(x,h,w,520-h,col);rect(x+w*.7,h-46,11,49,col);
   c.beginPath();c.moveTo(x-10,h);c.lineTo(x+w*.6,h-(35+rand()*51));c.lineTo(x+w+10,h);c.fill();
   for(let a=x+12;a<x+w-18;a+=24)for(let b=h+14;b<495;b+=38)rect(a,b,12,18,pick(['#f5b47178','#251a4266','#ffedb0a1']),3);
   x+=w-1;
  }
 }
 rect(0,490,W,321,grad(490,320,['#362544','#825464','#9e6b6b','#614765','#433353']));
 for(let j=0;j<13;j++)for(let x=-40;x<W;){
   const y=490+j*24,w=45+rand()*65;
   rect(x,y,w-2,22,'#26193266',7);rect(x,y,w-3,20,pick(['#e69d8635','#a790ab30','#ffe2a629','#c1807340','#8d738a44']),6);
   rect(x+5,y,w-14,1.6,'#ffdab838',1);if(rand()>.6)rect(x+12,y+6,w*.36,1.6,'#ffe3ce28',1);x+=w
 }
 for(let x=0;x<=W;x+=444){
   glow(x+222,533,233,105,'#ffae5060');glow(x,557,140,160,'#ffb75957');
   for(let i=0;i<36;i++){
    let xx=x+205+rand()*40,yy=510+rand()*130;rect(xx-rand()*22,yy,rand()*56,rand()*3,'#ffcf842b',1)
   }
   const top=158+(x/444%2)*32;
   for(let i=0;i<26;i++){
    const y=top+i*11;
    oval(x+rand()*50-25,y,19+rand()*30,rand()*28+13,pick(['#293749','#323044','#343959','#435060','#374958']));
   }
   rect(x-5,285,10,246,'#2e1d38');rect(x-2,285,2,244,'#a26b61');
   rect(x-14,503,28,30,ink,5);rect(x-20,527,40,8,ink,4);
   for(let i=0;i<3;i++){
    const px=x+(i-1)*25,py=480+rand()*36;
    oval(px,py,36,24,'#294243');
    for(let j=0;j<22;j++){
     const a=px+rand()*60-30,b=py+rand()*32-19;
     oval(a,b,7,5,pick(['#52775c','#677a49','#427068','#385965']));if(j%3===0){oval(a,b-2,5,5,pick(['#ed9992','#f6bb67','#f78fae']));oval(a,b-2,2,2,shine)}
    }
   }
   rect(x-23,278,46,78,ink,11);rect(x-18,283,36,65,grad(285,64,['#f7903a','#ffe993','#ef7c38']),9);
   rect(x-28,273,56,10,ink,4);rect(x-11,262,22,15,ink,4);oval(x,261,5,6,gold);
   for(let n=-1;n<=1;n+=2)line(x+10*n,282,x+10*n,349,'#703a37',2.5);
   glow(x,311,126,131,'#ff95274b');glow(x,316,55,65,'#ffe99375')
 }
 rect(0,770,W,130,grad(771,129,['#583c57','#281d39','#306175','#363060','#1c2549']));
 for(let x=0;x<=W;x+=222){
  for(let i=0;i<63;i++){const y=794+rand()*108;rect(x+(rand()-.5)*(y-705)-24,y,5+rand()*55,rand()*4,pick(['#ffd89950','#ffbd7066','#ff8c592b','#75a5b254']),2)}
 }
 for(let i=0;i<1700;i++)rect(rand()*W,790+rand()*109,rand()*87,rand()*3,'#d6eaff24',2);
 for(let x=0;x<=W;x+=87){rect(x,763,85,28,ink,4);rect(x,759,85,18,'#745273',5);rect(x+1,759,82,5,'#ae7d86',3)}
 for(let x=0;x<=W;x+=444){
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(x+i*222,712);c.quadraticCurveTo(x+111+i*222,774,x+222+i*222,712);c.strokeStyle=ink;c.lineWidth=5;c.stroke();
   rect(x-11+i*222,693,22,86,ink,5);rect(x-7+i*222,698,5,75,'#78536b');rect(x-14+i*222,696,28,7,'#d49164',3);oval(x+i*222,691,14,6,'#805372')
  }
  rect(x-22,646,44,44,ink,6);rect(x-17,651,34,34,'#ffb04e',3);rect(x-25,641,50,8,ink,3);oval(x,640,11,7,ink);
  glow(x,668,128,109,'#ffac4966');glow(x,665,46,48,'#fff2acb0');
 }
 for(let i=0;i<950;i++){
  const x=rand()*W,y=564+rand()*199;
  c.save();c.translate(x,y);c.rotate(rand()*3);oval(0,0,1.5,3.5,pick(['#ffb26b98','#fda599bb','#62394788','#efc98980']));c.restore()
 }
};
window.quayTrim=function(){
 let s='';
 for(let i=0;i<11;i++){
   const x=444*i,y=i%2?43:16,h=i%2?67:94;
   s+=`<path d="M${x} ${y} Q${x+222} ${h*2+y} ${x+444} ${y+(i%2?-27:27)}" stroke="#21182c" stroke-width="4" fill="none"/>`;
   for(let j=0;j<12;j++){
    const t=(j+.5)/12,a=x+t*444,b=y+4*h*(1-t)*t+(i%2?-27:27)*t*t,r=j%3?5:9;
    s+=`<path d="M${a} ${b}v12" stroke="#39263b" stroke-width="3"/><circle cx="${a}" cy="${b+14}" r="${r+16}" fill="url(#quayBulb)"/><ellipse cx="${a}" cy="${b+14}" rx="${r}" ry="${r+2}" fill="${j%3?'#fff1ab':'#ffb674'}"/>`
   }
 }
 return `<svg class="qwString" width="4884" height="175" aria-hidden="true"><defs><radialGradient id="quayBulb"><stop stop-color="#ffc14a" stop-opacity=".93"/><stop offset="1" stop-color="#ffd655" stop-opacity="0"/></radialGradient></defs>${s}</svg>`
};
