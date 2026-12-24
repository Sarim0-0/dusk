/* Original illustrations for Dusk. Each item draws only its own inner SVG.
   A caller-supplied prefix keeps the paint servers unique across instances. */
(() => {
  'use strict';
  const ink = '#352238', paper = '#fff5ce', gold = '#ffdc99', dusk = '#392641';
  const n = x => Math.round(x * 100) / 100;
  const repeat = (count, fn) => Array.from({length:count}, (_, i) => fn(i)).join('');
  const group = (t, body) => `<g transform="${t}">${body}</g>`;
  const place = (x,y,body,r=0,s=1) => group(`translate(${n(x)} ${n(y)}) rotate(${r}) scale(${s})`,body);
  const pen = (color,width,alpha) => `fill="${color}"${width ? ` stroke="${ink}" stroke-width="${width}"` : ''}${alpha!==1?` opacity="${alpha}"`:''}`;
  const oval = (x,y,rx,ry,c,w=0,a=1) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" ${pen(c,w,a)}/>`;
  const dot = (x,y,r,c,w=0,a=1) => oval(x,y,r,r,c,w,a);
  const rect = (x,y,w,h,r,c,edge=0,a=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${pen(c,edge,a)}/>`;
  const fill = (d,c,w=0,a=1) => `<path d="${d}" ${pen(c,w,a)}/>`;
  const line = (d,c,w=1,a=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
  const gem = (x,y,r,c) => place(x,y,fill('M0-5Q.7-1.1 4 0Q.9.9 0 5Q-.7 1-4 0Q-.7-1 0-5Z',c),0,r/5);
  const diamond = (x,y,w,h,c,a=1) => place(x,y,fill(`M0 -${h}L${w} 0 0 ${h} -${w} 0Z`,c,0,a));
  const rosette = (x,y,r,c,center,count=8) => place(x,y,
    repeat(count,i=>group(`rotate(${i*360/count})`,oval(0,-5,2.1,4.6,c))) + dot(0,0,2.7,center),0,r/10);
  // Hex color mixing is used on the chosen fabrics, metalwork and ceramics.
  function mix(a,b,t) {
    const resolve = c => c.length===4 ? c.slice(1).split('').map(x=>x+x).join('') : c.slice(1);
    const A=resolve(a), B=resolve(b);
    return '#'+[0,2,4].map(i=>Math.round(parseInt(A.slice(i,i+2),16)*(1-t)+parseInt(B.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
  }
  const high = (c,t=.4) => mix(c,paper,t);
  const shade = (c,t=.45) => mix(c,ink,t);
  const all = {};
  function item(key,name,w,h,colors,painter,category='Decor') {
    all[key]={name,w,h,category,colors,draw(main=colors[0],accent=colors[1],id=key,lit=true){
      const defs = [];
      function gradient(key,stops,coords='x1="0" y1="0" x2=".25" y2="1"',radial=false){
        const tag=radial?'radialGradient':'linearGradient', token=id+'-d-'+key;
        const nodes=stops.map((entry,i)=>{
          const [color,alpha=1]=Array.isArray(entry)?entry:[entry];
          return `<stop offset="${i/(stops.length-1)}" stop-color="${color}" stop-opacity="${alpha}"/>`;
        }).join('');
        defs.push(`<${tag} id="${token}" ${coords}>${nodes}</${tag}>`);
        return 'url(#'+token+')';
      }
      const down=(k,c)=>gradient(k,c);
      const radial=(k,c,x=.5,y=.5,r=.5)=>gradient(k,c,`cx="${x}" cy="${y}" r="${r}"`,true);
      const metal=(k,c)=>gradient(k,[shade(c,.5),high(c,.27),high(c,.68),c,shade(c,.62),shade(c,.18)],'x1="0" y1="0" x2="1" y2="0"');
      const glow=radial('light',[[high(main,.8),.85],['#ffcd70',.42],['#ffb94d',.12],['#e59140',0]]);
      const body=painter({m:main,a:accent,lit,down,radial,metal,glow});
      return `<defs>${defs.join('')}</defs><g stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
    }};
  }
  const light = (...args)=>item(...args,'Lights');

  // Pleats fan out from the narrow top opening to the elliptical lower hem.
  function silkShade(ctx,top,bottom,pleats,scallop=false){
    const {m,a,lit,down,radial,metal,glow}=ctx;
    const silk=radial('silk',lit?[high(m,.92),high(m,.73),high(m,.36),m,shade(m,.39)]:[high(m,.09),shade(m,.2),shade(m,.52),shade(m,.7)],.39,.76,.78);
    const braid=metal('braid',a);
    const edge=lit?high(m,.78):shade(m,.4);
    const curve=(i,width,y,k)=>[n(Math.sin(i/pleats*Math.PI-Math.PI/2)*width),n(y+Math.sin(i/pleats*Math.PI)*k)];
    const hem=repeat(pleats,i=>{
      const [x0,y0]=curve(pleats-i,bottom,63,6),[x1,y1]=curve(pleats-i-1,bottom,63,6);
      return `Q${n((x0+x1)/2)} ${n((y0+y1)/2+(scallop?7:1))} ${x1} ${y1}`;
    });
    const ribbon=`M${bottom} 63${hem}`;
    return oval(0,63,bottom,8,lit?high(m,.62):shade(m,.79),1.5) +
      (lit?oval(0,67,bottom*.94,14,glow):'') +
      fill(`M-${top} 5 Q0 0 ${top} 5 L${bottom} 63${hem}Z`,silk,2.2) +
      repeat(pleats,i=>{
        const p0=curve(i,top,5,3), p1=curve(i+1,top,5,3);
        const q0=curve(i,bottom,63,6),q1=curve(i+1,bottom,63,6);
        return fill(`M${p0}L${n((p0[0]+p1[0])/2)} ${p1[1]} L${n((q0[0]+q1[0])/2)} ${q1[1]} L${q0} Z`,i<pleats/2?paper:ink,0,i<pleats/2?.19:.1)
          + line(`M${p0}L${q0}`,shade(m,.5),1.1,.6);
      })+
      line(ribbon,shade(a),2.8)+line(ribbon,lit?gold:a,1.4)+
      oval(0,5,top+.7,3.4,braid,1.4)+oval(0,4.7,top-2,1.7,edge)+
      line(`M-${top-1} 8L-${bottom-1} 61`,edge,1.4,.67);
  }

  light('lamp','Pleated lamp',104,157,['#f0a744','#be7748'],ctx=>{
    const {a,metal,lit,radial}=ctx;
    const brass=metal('brass',a);
    const body=radial('ceramic',[high(a,.7),a,shade(a,.32),shade(a,.77)],.28,.18,.83);
    return oval(52,150,38,6,'#1d1428',0,.47)+
      line('M82 61v38',ink,2.4)+line('M82 61v38',gold,.9)+dot(82,99,3,brass,1.3)+
      rect(47,65,10,52,2,brass,2)+
      oval(52,147,31,7,brass,2)+
      fill('M40 90Q42 99 34 107C13 129 28 148 52 148S91 129 70 107Q62 99 64 90Z',body,2.1)+
      line('M37 107Q51 113 67 107M31 137Q52 145 73 137',gold,1.8,.7)+
      rosette(52,125,11,high(a,.6),shade(a))+
      line('M34 128q-4-7 2-13',paper,3,.67)+
      oval(52,90,14,4,brass,1.4)+
      oval(52,80,9,6,brass,1.7)+
      dot(52,6,4,brass,1.4)+
      place(52,5,silkShade(ctx,25,50,14))+
      (lit?oval(52,78,8,2.5,paper,0,.68):'');
  });

  light('floorlamp','Parlor light',146,320,['#ed9c5d','#9d7149'],ctx=>{
    const {a,metal}=ctx,brass=metal('base',a);
    return oval(73,310,55,9,'#1d1428',0,.46)+
      oval(73,305,49,11,brass,2.3)+
      fill('M30 305Q31 296 59 291L64 285H82L87 291Q115 295 116 305Q76 316 30 305Z',brass,2)+
      line('M35 302Q58 291 80 295',high(a,.85),2.2,.72)+
      rect(67,91,12,196,1,brass,2.1)+
      line('M70 119v130',paper,1.5,.67)+
      [117,128,249,277,286].map((y,i)=>oval(73,y,8+i*.7,3.4,brass,1.65)).join('')+
      oval(73,263,10,14,brass,1.8)+
      fill('M61 109L53 87H93L85 109Q73 126 61 109Z',brass,2)+
      oval(73,10,5,7,brass,1.7)+
      line('M113 71v62',ink,3)+line('M113 71v62',high(a,.63),1.4)+
      fill('M113 128q-12 17 0 17q12 0 0-17Z',brass,1.6)+
      group('translate(73 10) scale(1.35 1.32)',silkShade(ctx,27,52,14,true));
  });

  light('garland','Firefly string',545,89,['#ffbb61','#824e4e'],({m,a,lit,glow})=>{
    const swags=[[3,5,178,14,99],[178,14,367,14,114],[367,14,542,5,99]];
    const cord=swags.map(([x,y,x2,y2,s])=>`M${x} ${y} Q${(x+x2)/2} ${s} ${x2} ${y2}`).join('');
    return line(cord,ink,3.5)+line(cord,a,1.8)+
      [[3,5],[178,14],[367,14],[542,5]].map(([x,y])=>dot(x,y,2.4,high(a,.35),1)).join('')+
      swags.map(([x,y,x2,y2,s])=>repeat(7,j=>{
        const t=(j+.5)/7,u=1-t,X=x*u+x2*t,Y=y*u*u+2*u*t*s+t*t*y2;
        return place(X,Y,line('M0 0v6',ink,2)+rect(-2.7,4,5.4,4,1.1,a,1)+
          (lit?dot(0,12,11.5,glow)+dot(0,12,7,glow):'')+
          oval(0,11,3.9,5.4,lit?high(m,.68):shade(m,.38),lit?0:1.2)+
          oval(-1,10.5,1.6,2.5,lit?paper:high(m,.19),0,.84),n(Math.cos(t*Math.PI)*9));
      })).join('');
  });

  function flame(x,y,m,glow,s=1){
    return place(x,y,oval(0,1,18,20,glow)+
      fill('M1-15C6-4 13 4 4 11Q-4 16-8 7C-10 0 0-3 1-15Z',high(m,.14))+
      fill('M-2-4Q9 5 1 11Q-7 10-2-4Z',paper),0,s);
  }
  light('candle','Honey candle',58,87,['#f7bc78','#669993'],({m,a,lit,metal,glow,radial})=>{
    const wax=radial('wax',[high(m,lit?.87:.45),m,shade(m,.54)],.25,.06,1);
    const dish=metal('dish',a);
    return oval(29,80,27,6,'#24172e',0,.53)+
      fill('M2 70Q2 85 29 85T56 70Z',dish,1.8)+oval(29,70,27,7,a,1.6)+
      fill('M12 36H46V70Q30 78 12 70Z',wax,1.8)+
      fill('M12 36H46V48Q42 51 41 46L39 44V57Q35 63 33 55V45Q30 40 25 46V51Q21 58 19 51V45L12 46Z',high(m,.29),0,.84)+
      line('M15 48v18',high(m,.63),2)+
      oval(29,36,17,4.5,high(m,.51),1.5)+oval(29,36,12,2.6,lit?paper:shade(m,.25))+
      line('M29 36l-1-9',ink,2.2)+(lit?flame(29,19,m,glow):'');
  });
  light('lantern','Trail lantern',80,125,['#ffad54','#b76444'],({m,a,lit,metal,glow,radial})=>{
    const copper=metal('roof',a),glass=radial('glass',lit?[paper,high(m,.57),m,shade(m,.66)]:[shade(m,.5),shade(m,.74),ink],.42,.65,.8);
    return oval(40,118,38,6,'#21152a',0,.48)+
      line('M22 41C0-7 80-7 58 41',ink,5.5)+line('M22 41C0-7 80-7 58 41',a,2.7)+
      line('M20 14Q29 2 43 5',high(a,.62),1.5)+
      fill('M14 49L18 109Q40 119 62 109L66 49Z',glass,2.1)+
      (lit?flame(40,81,m,glow,1.26):'')+
      line('M20 54l2 25M23 85v5M60 63l-2 15',paper,2.4,.7)+
      line('M15 52l48 57M65 52L17 109',ink,2.3,.74)+
      line('M10 48l4 60M70 48l-4 60',ink,7)+line('M10 48l4 60M70 48l-4 60',a,3.2)+
      fill('M5 46Q26 40 31 21H49Q54 40 75 46V51Q40 57 5 51Z',copper,2.1)+
      line('M9 46Q37 50 71 46',high(a,.6),1.7)+
      rect(29,18,22,6,2,copper,1.7)+
      fill('M12 105Q40 112 68 105L73 118Q40 126 7 118Z',copper,2)+
      line('M12 114Q38 119 68 114',high(a,.5),1.4);
  });
  light('pendant','Paper lantern',152,196,['#e88b59','#8d5948'],({m,a,lit,metal,radial,glow})=>{
    const cap=metal('cap',a);
    const wrap=radial('wrap',lit?[paper,high(m,.68),m,shade(m,.42)]:[high(m,.18),shade(m,.2),shade(m,.65)],.42,.52,.62);
    return line('M76 2V81',ink,5)+line('M75 2V81',a,2.5)+
      fill('M58 4Q61 13 76 13T94 4Z',cap,1.6)+
      rect(53,55,46,13,5,cap,2)+
      fill('M52 62C-9 75-17 147 50 165Q76 170 102 165C169 147 161 75 100 62Z',wrap,2.1)+
      repeat(13,i=>{
        const y=65+7.9*i,rx=32+37*Math.pow(Math.sin(Math.PI*i/12),.6);
        return line(`M${n(76-rx)} ${n(y)}Q76 ${n(y+8)} ${n(76+rx)} ${n(y)}`,shade(m,.63),1.65,.38);
      })+
      line('M54 65Q8 116 55 165M96 65Q142 115 97 165M73 64Q68 115 73 165',paper,1.8,.33)+
      (lit?oval(76,166,56,16,glow):'')+
      rect(50,164,52,8,4,cap,1.5)+dot(76,176,4,cap,1.5)+
      fill('M76 179Q69 181 67 192Q76 196 85 192Q82 180 76 179Z',a,1.6)+
      line('M75 182L72 191M78 183L80 191',high(a,.47),1.4);
  });

  item('rug','Celestial rug',515,139,['#97516b','#ffcc92'],({m,a,down})=>{
    const silk=down('pile',[shade(m,.27),m,high(m,.1),shade(m,.21)]);
    const dark=shade(m,.52),soft=high(a,.18);
    const ring=(rx,ry,color,w)=>`<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" stroke="${color}" stroke-width="${w}" fill="none"/>`;
    const tuft=repeat(26,i=>{
      const t=i*Math.PI/25,x=n(235*Math.cos(t)),y=n(57*Math.sin(t)),X=n(253*Math.cos(t)),Y=n(66*Math.sin(t));
      return line(`M${x} ${y}L${X} ${Y}`,ink,4.2,.62)+line(`M${x} ${y}L${X} ${Y}`,i%2?a:shade(a,.23),2.8);
    });
    const branch=fill('M-21 8C-21-8-11-22 11-22C-1-17-7-9-6-1C-5 9 7 15 23 16C9 27-14 24-21 8Z',soft)+
      gem(7,-4,8,soft)+gem(22,4,4,soft)+gem(20,-14,3.5,soft);
    const wreath=line('M58 17Q99-9 151 0',a,1.5)+
      repeat(5,i=>place(69+i*16,[10,5,1,-1,-1][i],
        fill('M0 0Q-11-2-13-13Q-1-10 0 0ZM2 0Q16 0 20 8Q11 10 2 0Z',a),-18+i*5))+
      rosette(158,2,10,a,dark,6);
    const border=repeat(44,i=>{
      const t=i*Math.PI/22,x=210*Math.cos(t),y=46*Math.sin(t);
      return place(x,y,diamond(0,0,4.5,2.2,i%2?soft:a),n(Math.atan2(46*Math.cos(t),-210*Math.sin(t))*180/Math.PI));
    });
    return place(257.5,69,
      oval(0,4,244,60,'#1d122b',0,.41)+tuft+group('scale(-1 -1)',tuft)+
      oval(0,1,242,60,dark,2)+oval(0,-1,241,59,silk,1.6)+ring(235,55,a,2.4)+
      oval(0,0,225,51,dark)+border+ring(225,51,a,1.3)+oval(0,0,192,41,silk)+ring(192,41,a,1.8)+
      wreath+group('scale(-1 -1)',wreath)+
      gem(72,-11,5,a)+gem(-72,11,5,a)+gem(112,14,4,a)+gem(-112,-14,4,a)+
      diamond(0,0,64,37,a)+diamond(0,0,58,34,dark)+
      oval(0,0,36,32,a)+oval(0,0,33,30,dark)+branch+
      ring(235,56,soft,.8)
    );
  });

  item('carpet','Spice market carpet',540,160,['#ac5153','#f5c080'],({m,a,down})=>{
    const dark=shade(m,.58),fade=shade(m,.22),cream=high(a,.28);
    const warp=down('warp',[shade(m,.3),m,high(m,.05),shade(m,.12)]);
    const fringe=repeat(18,i=>{
      const x=49-i*2.35,y=6+8.3*i;
      return line(`M${n(x)} ${n(y)}l-6 2`,i%3?a:shade(a,.35),3);
    });
    const motif=(x,y,s)=>group(`translate(${x} ${y}) scale(${s} ${s*.67})`,
      diamond(0,0,50,44,a)+diamond(0,0,45,39,dark)+
      fill('M0-32L8-22L27-22L27-10L35 0L27 10L27 22L8 22L0 32L-8 22L-27 22L-27 10L-35 0L-27-10L-27-22L-8-22Z',m)+
      rosette(0,0,24,a,cream)+diamond(0,0,10,10,dark)+diamond(0,0,6,6,cream));
    const edge=repeat(15,i=>diamond(73+i*28,14,7,3.6,i%2?a:cream)+diamond(53+i*31,139,8,4.8,i%2?cream:a));
    const details=repeat(2,i=>place(0,i?109:44,repeat(8,j=>{
      const x=87+52*j;
      return diamond(x,0,10,5,a,.96)+diamond(x,0,5,2.5,fade)+gem(x+22,0,5.3,a);
    })));
    return fringe+group('translate(540 0) scale(-1 1)',fringe)+
      fill('M52 8H488L530 148L529 157H11L10 149Z',dark,1.6)+
      fill('M51 3H489L530 151H10Z',warp,2)+
      fill('M56 8H484L521 146H19Z',dark)+
      line('M56 8H484L521 146H19Z',a,2.2)+edge+
      fill('M68 20H472L505 130H35Z',warp)+
      line('M68 20H472L505 130H35ZM79 27H461L494 123H46Z',a,1.8)+
      repeat(7,i=>diamond(55-4.3*i,28+i*15,3.7,5,a)+diamond(485+4.3*i,28+i*15,3.7,5,a))+
      details+line('M75 76H468',dark,3)+
      repeat(6,i=>rosette([76,172,204,336,368,464][i],76,10,a,dark,6))+
      motif(122,76,.9)+motif(418,76,.9)+motif(270,76,1.54)+
      line('M23 147H517',cream,1.6,.65);
  });

  item('mirror','Antique mirror',130,201,['#d99e5a','#839abc'],({m,a,metal,down})=>{
    const frame=metal('arch',m),glass=down('pane',[shade(a,.54),a,high(a,.28),shade(a,.15)]);
    const arch=(r,y)=>`M${65-r} ${y}V76a${r} ${r} 0 0 1 ${2*r} 0V${y}Z`;
    return fill(arch(59,192),frame,2.5)+
      line(arch(55,188),high(m,.45),1.6)+line(arch(51,185),shade(m,.52),2.7)+
      fill(arch(48,182),glass,1.6)+
      fill('M18 118L93 38Q84 31 75 30L18 90ZM18 137L105 51L101 45L18 128ZM48 181L112 116V103L33 181Z',paper,0,.22)+
      line('M20 77A45 45 0 0 1 64 31',high(a,.66),2.5,.72)+
      line('M111 74V179H23',shade(a,.62),2.2,.52)+
      fill('M39 23Q28 21 24 10Q43 8 52 16L58 17Q55 9 65 2Q75 9 72 17Q86 8 106 10Q102 21 91 23L66 26Z',frame,1.9)+
      line('M33 14L45 20M97 14L85 20',high(m,.7),1.7)+
      diamond(65,15,6,9,shade(m))+diamond(65,14,4,6,high(a,.49))+
      fill('M4 69H19V79H4ZM111 69H126V79H111Z',frame,1.7)+
      rect(3,189,124,9,3,frame,2.2)+line('M7 191H122',high(m,.6),1.8)+
      dot(11,74,2.6,gold)+dot(119,74,2.6,gold);
  });

  item('art','Alpenglow print',142,115,['#aa6e49','#9982c4'],({m,a,down})=>{
    const wood=down('frame',[high(m,.34),m,shade(m,.54)]),sky=down('sky',[shade(a,.58),a,'#ffc797']);
    const mountains=shade(a,.43);
    const pine=(x,y,s)=>place(x,y,fill('M0-30L-6-17H-3L-9-8H-5L-12 0H12L5-8H9L3-17H6Z',dusk),0,s);
    return rect(2,2,138,111,3,wood,2.6)+rect(9,9,124,97,.1,'#f4dfb8',1.6)+
      line('M9 9L3 3H139L133 9M3 112L9 106M133 106L139 112',shade(m,.4),1.4)+
      line('M6 102V5H134',high(m,.58),1.25)+
      rect(17,17,108,81,0,sky)+dot(87,47,12,'#ffeab8')+
      dot(98,31,1,paper)+dot(46,40,1.3,paper)+dot(54,30,.8,paper)+dot(72,33,1.2,paper)+
      gem(37,29,3.8,paper)+gem(112,42,3,paper)+
      fill('M17 62L33 45L54 62L65 54L79 67L104 52L125 66V84H17Z',a)+
      fill('M17 78L46 57L65 72L86 62L95 69L125 49V83H17Z',mountains)+
      fill('M17 82Q47 69 80 78Q106 71 125 69V98H17Z',shade(a,.72))+
      fill('M78 79Q67 81 81 84Q61 86 66 90L95 98H41Q45 89 73 87Q56 82 78 79Z',high(a,.37))+
      pine(29,97,.97)+pine(44,98,.66)+pine(103,98,.68)+pine(115,90,.8)+
      line('M17 17H125V98H17Z',shade(m,.72),1.5);
  });

  item('moon','Lunar phases',193,85,['#ffce82','#92758f'],({m,a,metal,down})=>{
    const light=down('face',[high(m,.72),high(m,.18),m,shade(m,.24)]);
    const rim=metal('bead',m);
    const lunar=(i,x,y)=>{
      const r=i===2?16:12;
      const curved=fill('M0-12A12 12 0 0 0 0 12Q-14 1 0-12Z',light);
      const half=fill('M0-12A12 12 0 0 0 0 12Z',light);
      const phase=i===2?'':group('scale('+(i<2?1:-1)+' 1)',i===1||i===3?half:curved);
      const drop=[17,18,23,18,17][i];
      return place(x,y,line(`M0 -${y-7}V${r+drop}`,ink,2.5)+line(`M0 -${y-7}V${r+drop}`,m,1.1)+
        dot(0,-y+7,3.2,rim,1.1)+dot(0,-r-5,2.1,m,.9)+dot(0,0,r,i===2?light:shade(a,.33),1.7)+phase+
        line(`M-${r} 0a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 -${2*r} 0`,m,1.5,.94)+
        (i===2?dot(-4,-4,4,m,0,.5)+dot(-7,4,2.7,m,0,.5)+dot(5,7,1.7,m,0,.7):gem(i<2?4:-4,-1,3.2,paper))+
        dot(0,r+5,2.4,a,1)+diamond(0,r+drop,4,i===2?7:5,m));
    };
    return rect(4,4,185,5,2.4,shade(a),1.4)+line('M8 5H185',high(a,.34),1.1)+
      dot(5,6,3,rim,1.1)+dot(188,6,3,rim,1.1)+
      repeat(5,i=>lunar(i,20+i*38.25,[28,33,37,33,28][i]));
  });

  item('tapestry','Wildflower banner',152,193,['#31716c','#f1bf7d'],({m,a,down})=>{
    const weave=down('weave',[shade(m,.55),high(m,.05),m,shade(m,.4)]);
    const bloom=high(a,.4);
    const stem=(x,y,s,r,col,shape)=>place(x,y,
      line('M0 0Q-6-43 0-74',col,2.5)+
      repeat(3,i=>place(-3,-15-15*i,fill('M0 1Q-16-3-20-21Q-5-16 0 1ZM1 6Q4-9 21-13Q19 2 1 6Z',col)))+
      (shape?rosette(0,-78,14,col,shade(m,.4),6):fill('M0-67Q-19-75-12-90L-5-84L0-95L5-84L12-90Q19-75 0-67Z',col)),r,s);
    return line('M13 35L76 5L139 35',ink,3.6)+line('M13 35L76 5L139 35',a,1.8)+
      dot(76,6,4,shade(a,.28),1.5)+
      repeat(21,i=>{
        const x=19+i*5.7,y=170-Math.abs(i-10)*2.4;
        return line(`M${x} ${y-7}v21`,ink,4)+line(`M${x} ${y-7}v21`,i%2?shade(a,.28):a,3);
      })+
      fill('M15 35H137V147L76 173L15 147Z',weave,2.2)+
      line('M20 41V142L76 166L132 142V41Z',a,1.9)+
      line('M25 48V139L76 160L127 139V48Z',a,1.2,.7)+
      stem(76,144,.67,-34,a,true)+stem(76,144,.67,34,a,true)+stem(76,144,.92,0,bloom,false)+
      gem(44,69,7,bloom)+gem(108,69,7,bloom)+gem(43,123,5,bloom)+gem(109,123,5,bloom)+
      diamond(76,148,5,7,a)+
      rect(4,30,144,7,3,'#ae704f',2)+line('M9 32H143',gold,1.3,.75)+
      repeat(5,i=>rect(17+i*26.4,27,12,14,2,weave,1.35))+
      dot(6,33,4.3,a,1.8)+dot(146,33,4.3,a,1.8);
  });

  item('cushion','Tufted cushion',143,72,['#a55875','#ffc888'],({m,a,down,radial})=>{
    const velvet=radial('velvet',[high(m,.36),m,shade(m,.4)],.37,.26,.78);
    const bottom=down('edge',[m,shade(m,.55)]);
    const seam='M11 26Q7 7 22 11Q69-4 119 11Q138 8 132 25L132 42Q139 57 119 54Q72 68 23 54Q4 57 11 42Z';
    const tassel=(x,y,r)=>place(x,y,fill('M0-5L-5 6Q0 9 5 6Z',a,1.5)+dot(0,-4,3,high(a,.2),1.2)+line('M0 0v5',shade(a,.3),1.3),r);
    return oval(72,61,68,10,ink,0,.4)+
      fill('M9 33Q1 49 12 59Q67 78 130 59Q142 50 134 33Z',bottom,2.2)+
      fill(seam,velvet,2.3)+line('M13 23Q10 10 23 14Q77 1 119 14Q132 11 130 23',high(a,.41),1.6,.8)+
      line('M11 45Q9 54 23 51Q71 65 120 51Q133 54 132 43',a,1.8)+
      group('translate(72 32) scale(1.65 .78)',diamond(0,0,26,28,a,.88)+diamond(0,0,23,25,shade(m,.13))+rosette(0,0,20,a,high(a,.35)))+
      diamond(23,32,6,8,a)+diamond(121,32,6,8,a)+
      line('M30 17L38 23M112 49L104 43M98 19L110 12M36 43L26 51',shade(m,.52),2,.54)+
      tassel(9,16,47)+tassel(134,15,-43)+tassel(9,55,25)+tassel(134,55,-27);
  });

  item('pinboard','Memory board',193,134,['#b77450','#7995af'],({m,a,down})=>{
    const wood=down('wood',[high(m,.37),m,shade(m,.4)]),sky=down('sky',[shade(a,.48),a,high(a,.55)]);
    const pin=(x,y,c)=>dot(x,y+2,3.5,ink,0,.52)+dot(x,y,3.6,c,1.1)+dot(x-1,y-1,1.3,paper,0,.74);
    const photo=(x,y,r)=>place(x,y,
      rect(-21,4,45,55,1,shade(m,.63),0,.61)+rect(-22,2,44,54,1.6,'#ffebc6',1)+
      rect(-18,6,36,38,0,sky)+dot(7,17,4.7,paper)+
      fill('M-18 27L-11 19L-2 27L9 21L18 32V44H-18Z',shade(a,.28))+
      fill('M-18 26L-3 36L6 29L18 34V44H-18Z',shade(a,.66))+
      line('M-11 50H5M8 50H11',shade(m),1.3,.65)+pin(0,3,'#dd6754'),r);
    const letter=(x,y,r)=>place(x,y,
      rect(-23,3,48,36,1,shade(m,.62),0,.58)+rect(-24,1,48,36,1,high(a,.81),1.2)+
      line('M-17 11h28M-17 17h16M3 17h9M-17 23h23M-17 29h10',shade(m,.44),1.7,.73)+
      pin(0,3,a),r);
    return rect(3,3,187,128,6,wood,2.4)+rect(11,11,171,112,1,shade(m,.25),2)+
      line('M6 124V6H186',high(m,.6),1.8)+
      line('M4 32Q88 58 189 28',ink,3)+line('M4 32Q88 58 189 28',gold,1.6)+
      photo(42,23,-8)+letter(102,21,6)+photo(155,42,8)+letter(51,72,-5)+
      place(98,68,rect(-18,1,36,46,1,a,1.3)+rosette(0,23,15,high(a,.54),gold)+pin(1,3,'#fbc973'),-7)+
      rosette(156,22,9,gold,ink,7)+gem(132,108,9,gold)+gem(146,112,5,paper);
  });
  Object.assign(window.duskPieces ||= {},all);
})();
