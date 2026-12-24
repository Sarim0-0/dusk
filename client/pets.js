/* Dusk's desk illustrations. All coordinates are in the same 180 × 145 frame. */
(() => {
  let serial = 0;
  const palettes = {
    // sunlit coat, main coat, shade, deep shade, ear, muzzle, muzzle shadows, ink, nose, blush
    fox: ['#ffd090','#eb884d','#bc4e32','#762f30','#512c33','#fff2d9','#e9b790','#492531','#532d33','#e87266'],
    cat: ['#ffdeac','#e9a867','#bc6542','#894044','#8f4947','#fff6e1','#eac5a5','#563340','#65364a','#ed8072'],
    rabbit: ['#ffedd2','#d8ac94','#a46e70','#704353','#995f68','#fff7e6','#ecc6ae','#4a2c40','#ad5863','#ec8179'],
    cream: ['#fffae9','#f8dcac','#d59b78','#ae705e','#a56a63','#fffcf1','#f2d5b7','#623b44','#834551','#f78c84'],
    midnight: ['#9287b0','#5b5680','#353556','#211e3e','#25223f','#d5cce1','#9489ae','#19182f','#262035','#f9939c']
  };
  const draw = (d, fill, stroke = 'none', width = 1, opacity = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
  const line = (d, c, w = 1, a = 1) => draw(d,'none',c,w,a);
  const ellipse = (x,y,rx,ry,c,a = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${a}"/>`;
  const group = (t, art) => `<g transform="${t}">${art}</g>`;
  const repeat = (items,fn) => items.map(item => fn(...item)).join('');

  window.duskPet = function (animal, coat, accessory, stage = 5) {
    const id = 'duskpet' + (++serial) + '-';
    const paint = name => 'url(#' + id + name + ')';
    const defs = [];
    function gradient(name, coords, colors, radial = false) {
      const tag = radial ? 'radialGradient' : 'linearGradient';
      const stops = colors.map((entry, i) => {
        const [color, alpha = 1, offset = i / (colors.length - 1)] = Array.isArray(entry) ? entry : [entry];
        return `<stop offset="${offset}" stop-color="${color}" stop-opacity="${alpha}"/>`;
      }).join('');
      defs.push(`<${tag} id="${id + name}" ${coords}>${stops}</${tag}>`);
      return paint(name);
    }
    const radial = (name,x,y,r,colors) => gradient(name,`cx="${x}" cy="${y}" r="${r}"`,colors,true);
    const down = (name,colors) => gradient(name,'x1="0" y1="0" x2=".2" y2="1"',colors);
    const glimmer = radial('light',.5,.5,.5,[['#ffe3a3',.85],['#ffba70',.18,.38],['#e49783',0]]);
    const shadow = radial('ground',.5,.5,.5,[['#130e26',.86],['#180e24',.54,.73],['#21142e',0]]);
    const gold = down('gold',['#fff9c3','#ffdb7d','#e69851']);
    const leafGreen = down('leaves',['#c5d3a0','#629589','#335766']);
    const leafBlue = down('sprig',['#b5c6cd','#728da3','#4b536f']);
    const leaf = (x,y,rot,s,blue) => group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,
      draw('M0 0Q-9-8-1-21Q7-10 0 0Z',blue ? leafBlue : leafGreen,'#293346',.65) +
      line('M0 1Q-2-6-1-15','#f4e2ad',.85,.55));
    const star = (x,y,s,c = '#ffe8a5') => group(`translate(${x} ${y}) scale(${s})`,
      draw('M0-6C.6-1.5 1-1 4.3 0C1 1 .6 1.5 0 6C-.6 1.5-1 1-4.3 0C-1-1-.6-1.5 0-6Z',c));
    const mote = (x,y,s) => ellipse(x,y,s*7,s*7,glimmer,.58) + ellipse(x,y,s,s,'#ffe7a8');
    const base = ellipse(90,125,86,17,shadow);

    function egg(progress) {
      const shell = radial('egg',.31,.22,.84,['#fffef6','#f0e7ff','#d0c4ef','#9482c0','#5f4b85']);
      const aura = radial('aura',.5,.5,.5,[['#e9d6ff',1],['#ffe1ad',.63,.42],['#d2b3ff',.25,.62],['#cc9df8',0]]);
      const twig = down('twig',['#ffcf8e','#bb7453','#693b43','#392636']);
      const nest = down('nest',['#573245','#42263b','#955244','#4e2e3f']);
      const crescent = 'M94 48C76 51 79 76 99 72Q104 71 107 67C104 80 87 84 78 73C69 62 77 46 94 48Z';
      const specks = [[71,43,1.5],[82,31,1.1],[109,55,1.6],[62,73,1.3],[95,89,1.2],[113,84,1.2],
        [99,37,1.65],[74,85,1.25],[118,68,1],[87,23,.92],[68,54,.85],[108,93,1.45],
        [64,65,.85],[112,50,.7],[84,91,1.7],[114,74,.8],[92,30,1],[67,82,.75],
        [74,49,.75],[100,82,1.5],[82,38,.9],[115,61,.9],[70,74,.72],[88,86,.72],
        [77,32,.7],[107,44,1.2],[98,26,.75],[62,59,.7],[106,77,.78],[78,94,.9]];
      return base +
        ellipse(90,64,90,75,aura,.32+progress*.145) +
        repeat([[18,77,1.1],[41,37,1.1],[147,47,1.35],[151,79,.9],[121,19,1.2],[28,58,.85],[59,17,.85],[161,63,1.15],[129,31,.8]].slice(0,5+progress),mote) +
        star(38,64,.9) + star(136,38,.7) +
        (progress >= 2 ? star(149,61,.9) + star(56,31,.55) : '') +
        line('M17 102Q60 68 132 90L153 95M20 90Q69 100 132 79M34 87Q75 77 149 97','#714244',3.5) +
        ellipse(90,104,66,21,nest) +
        repeat([[48,103,-62,1.3],[46,99,-16,1.2,1],[37,104,-39,1.15],[55,96,-32,.82],
          [137,105,64,1.45,1],[130,99,16,1.25],[136,99,43,1.06],[126,99,-2,.85,1]],leaf) +
        draw('M90 11C72 11 53 50 53 76C53 100 68 114 90 114C112 114 127 100 127 76C127 50 108 11 90 11Z',shell,'#f5dfef',1.3) +
        line('M56 66C59 46 74 13 90 13Q104 13 116 40','#fff9e3',2.1,.88) +
        line('M121 57Q131 90 106 103','#f9cbca',1.5,.52) +
        repeat(specks.slice(0,6+6*progress),(x,y,r) => ellipse(x,y,r,r*1.22,(x+y)%3 ? gold : '#fff7d4')) +
        ellipse(91,64,31,31,glimmer,.35+progress*.13) +
        group('translate(0 1.1)',draw(crescent,'#9d6a7e')) +
        draw(crescent,gold,'#fff1bc',.85) +
        star(98,59,1.15,'#fff5c8') + star(103,49,.46,'#fff9c8') +
        (progress > 0 ? star(71,62,.58,'#fffced') + star(106,85,.62) : '') +
        (progress > 2 ? star(91,36,.67,'#fffced') + star(118,67,.55) + star(80,83,.58,'#fffced') : '') +
        draw('M21 97Q80 112 152 95Q149 125 107 131Q39 140 21 97Z',nest) +
        line('M22 96Q62 123 153 94M25 104Q83 136 145 108M41 117Q91 145 132 116','#492635',7) +
        repeat([
          ['M18 94Q74 122 143 96','#bb7958',3.3],['M25 91Q92 130 154 92','#e4a567',2.35],
          ['M23 104Q89 127 158 91','#8c503e',3.6],['M20 101Q100 129 151 103','#cd8353',3.2],
          ['M34 115Q78 125 153 100','#f7b875',2],['M38 109Q105 144 147 106','#ae674e',3.2],
          ['M41 117Q92 141 142 111','#c47a50',3.2],['M48 122Q86 132 133 116','#603744',2.6],
          ['M58 126Q103 139 136 118','#9b5d4e',2.4],['M27 98Q48 110 68 111M86 112Q132 107 152 95','#ffd090',1.25],
          ['M81 123Q107 126 136 113M52 120L74 125M103 129L116 126','#ffd090',1.2],
          ['M17 110Q63 115 94 131M112 116L149 119M70 107L34 98','#9e5947',2]
        ],line) +
        draw('M31 102Q63 120 98 121Q55 120 31 102ZM91 124Q129 111 151 110Q128 116 91 124Z',twig) +
        repeat([[44,115,-83,1.4,1],[55,118,-53,1.08],[122,122,95,1,1],[133,115,63,1.15]],leaf) +
        mote(33,117,1) + mote(149,112,1.1) + mote(70,128,.82);
    }

    function sleeper() {
      const bunny = animal === 'rabbit', cat = animal === 'cat', fox = !bunny && !cat;
      const dark = coat === 'midnight';
      const colors = (dark || coat === 'cream') ? palettes[coat] : palettes[bunny ? 'rabbit' : cat ? 'cat' : 'fox'];
      const [sun,fur,shade,deep,ear,white,beige,ink,nose,rose] = colors;
      const back = radial('back',.57,.04,.95,[sun,fur,shade,deep]);
      const face = radial('face',.42,.18,.87,[sun,fur,shade]);
      const bib = down('bib',[white,white,beige]);
      const inner = down('inner',['#9d5264','#ea9487','#ffcb9d']);
      const blush = radial('blush',.5,.5,.5,[[rose,.82],[rose,0]]);
      const tail = down('tail',[sun,fur,shade,deep]);
      const main = base + repeat([[33,113,-53,1.42],[34,111,-10,1.35,1],[26,112,-72,.95,1],
        [151,108,48,1.38,1],[151,111,14,1.35],[151,116,72,1.3]],leaf) +
        mote(20,77,1.2) + mote(150,37,1.3) + star(128,22,.9) + star(17,51,.64) +
        (bunny ? draw('M145 105Q130 78 148 75Q154 68 161 76Q170 76 169 86Q175 94 167 99Q159 112 145 105',bib,deep,1.4) : '') +
        draw('M57 96C66 65 88 37 121 41Q122 41 119 38C148 41 163 66 160 92L163 88C165 115 142 128 106 126L57 123Z',back,deep,1.65) +
        line('M85 54Q100 41 121 43M127 42Q147 48 155 66',sun,2.2,.95) +
        line('M103 50L109 48M112 48L116 47M130 50L136 53M134 55L138 57',white,1.25,.56) +
        (cat ? draw('M113 42Q118 52 116 62Q125 54 120 42ZM124 41Q133 48 132 60Q141 54 134 44ZM141 49Q148 58 147 69Q154 66 151 58Z',deep,'none',1,.61) : '') +
        draw('M58 116C69 91 93 60 116 71C120 81 117 111 101 124Z',deep,'none',1,.55) +
        draw('M97 109Q95 82 119 79Q151 77 151 105Q145 124 102 120Z',back) +
        line('M105 91Q119 67 141 87',shade,1.6,.7);
      const ears = bunny ?
        draw('M38 66C22 50 5 13 23 9C39 4 55 32 54 65Z',face,deep,1.65) +
        draw('M37 54C26 39 14 14 25 15C34 15 43 35 46 57Z',inner) +
        draw('M68 59C66 33 87 0 102 10C115 21 95 49 83 63Z',face,deep,1.65) +
        draw('M76 55C80 36 96 10 100 17C107 27 90 45 84 54Z',inner) +
        line('M18 20Q20 7 29 11M79 26Q93 4 102 14',sun,2)
        : cat ?
        draw('M29 69Q23 49 28 32Q32 26 56 47L79 49Q96 31 103 33Q108 34 103 69Z',face,deep,1.65) +
        draw('M33 60L32 38Q44 43 49 52ZM83 51Q92 41 99 39L99 61Z',inner) +
        line('M29 42Q28 30 36 35M84 47L96 37',sun,2) :
        draw('M30 71C19 53 17 22 23 21Q30 18 56 50L78 50Q102 19 108 24Q115 30 104 72Z',ear,deep,1.7) +
        draw('M31 65Q22 44 24 30Q36 34 50 54L44 64ZM82 52Q96 35 106 32Q106 49 100 65Z',inner) +
        draw('M30 61L29 47L36 54L35 46L45 55ZM91 54L99 46L98 54L103 49L99 63Z',bib) +
        line('M22 39Q20 19 26 23Q34 27 39 34M93 37Q109 18 109 33',sun,1.65,.8);
      const outline = fox ?
        'M29 72C34 56 46 44 62 45L59 42Q90 41 101 71L108 67L105 78L112 77Q107 94 94 101L98 102Q68 123 35 105L37 102Q22 97 17 82L24 84L20 74Z' :
        'M27 73C31 55 45 44 63 46L60 43Q94 44 102 71C115 100 95 112 68 113Q39 115 27 100Q18 90 27 73Z';
      const cheeks = fox ?
        'M19 83L30 87L27 79Q49 80 59 92Q65 97 72 91Q85 78 102 79L98 86L109 80Q104 95 88 102L94 103Q62 119 39 104L43 102Q26 100 19 83Z' :
        'M28 89Q35 83 48 88Q58 92 65 89Q72 92 84 87Q98 82 104 90Q101 111 67 112Q31 112 28 89Z';
      const faceArt = ears + draw(outline,face,deep,1.6) +
        line('M39 58Q48 47 64 47M68 45Q81 46 89 54',sun,2,.95) +
        draw(cheeks,bib) +
        (cat ? draw('M51 48L57 63L60 46ZM63 45L66 65L71 46ZM74 47L75 60L83 50ZM25 74L37 79L25 80ZM24 83L38 86L25 88ZM102 73L94 78L104 78ZM105 81L94 85L106 86Z',deep,'none',1,.72) : '') +
        (fox ? draw('M55 72Q59 68 62 55L65 61L69 54Q70 65 75 72Q65 82 65 92Q62 78 55 72Z',white,'none',1,.24) : '') +
        line('M43 68Q47 65 51 67M79 67Q83 65 87 68',white,2.7,.83) +
        ellipse(39,87,10,6,blush,.88) + ellipse(91,87,10,6,blush,.88) +
        line('M40 77Q47 85 55 78M75 78Q83 85 90 77',ink,2.7) +
        line('M39 76L42 79M88 79L91 76',ink,1.2) +
        line('M65 94L65 97Q61 102 57 98M65 97Q69 102 73 98',ink,1.55) +
        draw(bunny ? 'M61 92Q65 90 69 92Q69 95 65 96Q62 95 61 92Z' : 'M59 92Q59 89 65 89Q71 89 71 92Q65 101 59 92Z',nose) +
        line('M62 91L65 90.8','#fff1db',1.15,.7) +
        line('M36 85L34 88M40 85L38 88M92 85L90 88M96 85L94 88',white,1.2,.8) +
        (cat ? line('M41 92L16 89M41 95L13 98M89 92L112 89M90 96L112 99',ink,1.25,.79)
          : line('M44 93L45 93M48 96L49 96M86 93L87 93M82 96L83 96',deep,1.55,.46));
      const scarf = accessory === 'scarf';
      const collar = scarf ?
        draw('M91 55Q103 51 109 62Q125 92 94 116L57 116Q90 96 91 55Z','#3e8886','#25485b',1.5) +
        line('M102 56Q113 69 109 83','#8ac3aa',3.5) : '';
      const tie = scarf ?
        draw('M107 81Q128 76 143 95L140 101Q119 88 108 91L128 104L118 113L105 89Z','#418887','#274556',1.5) +
        line('M133 88L128 94M135 91L131 96M115 107L123 100','#ffd488',2) +
        ellipse(108,85,8,7,'#70b3a3') + line('M102 88Q107 93 114 86','#356270',2) : '';
      const trim = accessory === 'bow' ?
        group('translate(89 53) rotate(19)',
          draw('M0 0Q-20-17-16-4Q-20 13-1 4Q18 15 16 1Q19-14 0 0Z','#cf5861','#753544',1.45) +
          line('M-12-5L-5-1M5 0L12-3','#ffb18b',2) +
          ellipse(0,1,4.5,5.1,'#ff927c') + ellipse(-1,0,2.6,1.9,'#ffcc9a')) :
        accessory === 'flower' ?
        leaf(88,56,75,.95) + leaf(85,55,-8,.85) +
        group('translate(89 55)',[0,60,120,180,240,300].map(a => group(`rotate(${a})`,ellipse(0,-6.3,3.85,6.2,'#fff3d7'))).join('') +
          ellipse(0,0,4.8,4.8,'#c87c43') + ellipse(0,-1,4.25,4.25,gold)) : '';
      const paws = draw('M35 119Q32 103 51 105Q64 104 65 117Q68 105 84 106Q102 108 97 120Q83 126 64 122Q45 126 35 119Z',bib,deep,1.45) +
        line('M43 121Q42 116 46 114M50 122Q49 117 52 115M75 122Q73 118 77 115M82 122Q80 117 85 115',beige,1.6);
      const tailArt = bunny ?
        draw('M102 120Q113 105 132 107Q150 109 144 120Q141 126 108 126Q99 125 102 120Z',bib,deep,1.5) +
        line('M111 125Q109 121 113 118M117 125Q116 121 120 118',beige,1.6) :
        draw('M159 80Q175 118 135 132Q104 144 65 131Q50 126 38 129Q42 124 47 123Q66 112 93 113Q149 120 159 80Z',tail,deep,1.65) +
        (fox ? draw('M39 128Q47 120 61 118L58 116Q72 112 91 114L83 119L98 119L87 124L98 129L89 129L101 135Q82 135 65 130Q48 125 39 128Z',bib) :
          draw('M45 125Q54 119 68 117L64 124L69 131Q57 127 45 128ZM82 114Q72 125 82 134L90 135Q82 125 91 114ZM108 114Q99 126 108 136L116 135Q108 125 117 113ZM133 108Q129 119 139 130L146 125Q136 118 142 103Z',deep,'none',1,.74)) +
        line('M51 122Q63 116 75 116M91 115Q140 119 154 97',sun,1.9,.93) +
        line('M109 131L119 130M119 126L125 124M143 117L149 112',sun,1.55,.6);
      return main + collar + group('rotate(-5 65 90)',faceArt + trim) + tie + paws + tailArt +
        repeat([[37,126,-72,1.12,1],[39,127,-39,.9],[137,131,73,1.28],[147,126,42,.87,1]],leaf) +
        mote(27,127,1.25) + mote(157,121,1.15) + mote(147,132,.72);
    }
    const art = stage < 5 ? egg(Math.max(0, Math.floor(stage))) : sleeper();
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 145" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${art}</svg>`;
  };
})();
