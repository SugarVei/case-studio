/* Original vector art for the case editor. All images travel with the document. */
(() => {
  'use strict';

  const serif = 'Georgia, Times New Roman, serif';
  const sans = 'Arial, Helvetica, sans-serif';
  const mono = 'Courier New, monospace';
  const url = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const svg = (w, h, content) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`;
  const label = (x, y, words, size, fill, extra = '') =>
    `<text x="${x}" y="${y}" font-family="${sans}" font-size="${size}" fill="${fill}" ${extra}>${words}</text>`;
  const type = (x, y, words, size, fill, extra = '') =>
    `<text x="${x}" y="${y}" font-family="${serif}" font-size="${size}" fill="${fill}" ${extra}>${words}</text>`;
  const seq = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');
  const stroke = (d, color, width, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  // A fixed stipple pattern prints at the same density in previews and exports.
  let seed = 49176;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const stipple = seq(230, i => {
    const x = (random() * 57).toFixed(2);
    const y = (random() * 53).toFixed(2);
    const r = (0.12 + random() * 0.54).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? '#201d1c' : '#fff9dd'}" opacity="${i % 3 ? '.24' : '.48'}"/>`;
  });
  const paper = `<pattern id="grain" width="57" height="53" patternUnits="userSpaceOnUse">${stipple}</pattern>`;
  const grain = (w, h, opacity = 0.6) => `<rect width="${w}" height="${h}" fill="url(#grain)" opacity="${opacity}" pointer-events="none"/>`;
  const airmail = `<pattern id="airmail" width="15" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="15" height="8" fill="#f6e7c7"/><path d="M0 0v8" stroke="#345568" stroke-width="5"/><path d="M8 0v8" stroke="#c35f48" stroke-width="4"/></pattern>`;

  function palmFrond(dx, dy, drop, size) {
    const q = t => ({x: dx * t, y: dy * t - drop * Math.sin(Math.PI * t)});
    const points = Array.from({length: 14}, (_, i) => {
      const p = q(i / 13);
      return `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
    });
    let leaves = '';
    for (let i = 1; i < 14; i++) {
      const t = i / 15;
      const p = q(t);
      const end = q(Math.min(1, t + 0.18));
      const amp = size * (0.3 + 0.7 * Math.sin(t * Math.PI));
      for (const side of [-1, 1]) {
        const tx = end.x + Math.sign(dx) * amp * (side > 0 ? 0.07 : -0.13);
        const ty = end.y + amp * side * (side > 0 ? 1 : 0.5);
        leaves += `<path d="M${p.x.toFixed(2)} ${p.y.toFixed(2)} Q${end.x.toFixed(2)} ${p.y.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)} Q${(p.x + (end.x - p.x) * 0.46).toFixed(2)} ${(p.y + side * 0.9).toFixed(2)} ${p.x.toFixed(2)} ${p.y.toFixed(2)}Z"/>`;
      }
    }
    return stroke('M' + points.join(' L'), 'currentColor', 1.1) + leaves;
  }
  function palm(x, y, sx, h, color, flip = 1) {
    return `<g transform="translate(${x} ${y}) scale(${sx * flip} ${sx})" fill="${color}" color="${color}">
      <path d="M-2 -1Q5 ${h * 0.52} -13 ${h} L-6 ${h}Q8 ${h * 0.50} 1 0Z"/>
      ${[[-45,8,13,12],[-38,-13,12,9],[-23,-26,6,9],[-6,-31,5,8],[20,-27,9,10],[39,-7,12,12],[48,13,14,12],[26,23,13,10],[-23,23,8,10]].map(a => palmFrond(...a)).join('')}
      <circle cy="1" r="2.7"/></g>`;
  }
  const seaWaves = seq(51, i => {
    const x = (i * 91 + 12) % 282;
    const y = 210 + (i * 19) % 73;
    const w = 3 + ((i * 17) % 23);
    return stroke(`M${x} ${y}q${w / 3} -1.7 ${w} -.25`, ['#b1b69a', '#7ca59d', '#f7d6a4', '#336b76'][i % 4], i % 3 ? .8 : 1.5);
  });
  function coastal() {
    return svg(300, 480, `<defs>${paper}${airmail}
      <linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#aec8bf"/><stop offset=".23" stop-color="#f5c4a0"/><stop offset=".62" stop-color="#ed957e"/><stop offset="1" stop-color="#efad80"/></linearGradient>
      <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#628989"/><stop offset=".5" stop-color="#396b77"/><stop offset="1" stop-color="#1e4c5c"/></linearGradient>
      <clipPath id="view"><rect x="15" y="34" width="270" height="250"/></clipPath>
      <pattern id="grid" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M7 0H0v7" stroke="#749b94" stroke-width=".65" fill="none"/></pattern></defs>
      <rect x=".8" y=".8" width="298.4" height="478.4" rx="2" fill="#f5ebd2" stroke="#c2b99e" stroke-width="1.6"/>
      <rect x="7.5" y="8" width="285" height="464" fill="none" stroke="#9a9c85" stroke-width=".8"/>
      ${label(16,24,'PACIFIC COAST • NO. 01',7.4,'#2b5258','font-weight="700" letter-spacing="1.65"')}
      ${label(282,24,'AIR MAIL',7.2,'#2b5258','font-weight="700" text-anchor="end" letter-spacing="2"')}
      <g clip-path="url(#view)">
      <rect x="14" y="33" width="272" height="253" fill="url(#sky)"/>
      <circle cx="175" cy="124" r="49" fill="#ffd583"/><circle cx="174.6" cy="124.3" r="45.5" fill="#ffce7b" opacity=".55"/>
      <path d="M-4 125q29 0 63-2t65 0 M190 103q48 2 99-1 M183 141q60 3 112 -.2" stroke="#f9d4b0" stroke-width="1.3" fill="none" opacity=".7"/>
      <path d="M9 183l29-6 18-8 15 3 16-8 16 4 22-10 11 2 17-7 9 2 12-6 17 4 10-3 16 7 14 2 15-3 19 6 34 1v36H9z" fill="#c28c84"/>
      <path d="M69 195l24-5 13-5 14 2 32-13 11 2 17-9 10 3 24-13 12 2 12-5 11 2 28-11 23 4 7 51H69z" fill="#a77f82"/>
      <path d="M141 201l25-9 17 1 20-7 8-1 18-12 16 1 15-8 10 2 20-8 6 44z" fill="#696e79"/>
      <path d="M11 162l12 1 14 9 12 4 13 5 15 6 9 7 22 6 10 7 24 3 -1 5H9z" fill="#536c74"/>
      <rect x="14" y="202" width="272" height="85" fill="url(#sea)"/>
      <path d="M15 203h270" stroke="#f0ce9f" stroke-width="2.2"/><path d="M45 210h90m37-4h82m-141 8h35m16 3h46" stroke="#a4ad99" stroke-width="1.1"/>
      ${seaWaves}
      ${palm(64,128,.97,152,'#233f49',1)}
      ${palm(25,158,.70,168,'#2d4a50',-1)}
      ${palm(94,180,.46,180,'#314f55',1)}
      <path d="M9 249l21 3 13 6 16 2 15 6 24 1 17 5 18 3 21 1 17 7 21 2H8z" fill="#27444b"/>
      <path d="M11 258l20-1 17 8 34 3 12 4 15-1 19 5 39 9H8z" fill="#1c3943"/>
      <g fill="#223c43"><path d="M13 257q0-18 10-28-3 12-2 28m-3 0q4-14 16-19-8 7-11 19m2-1q13-11 21-10-9 3-13 11z"/></g>
      <g stroke="#485661" stroke-width="1.3" stroke-linecap="round" fill="none"><path d="M206 92q3-2 6 1 2-4 6-5m9 8q2-2 4 0 1-3 4-3"/></g>
      ${grain(300,300,.78)}</g>
      <rect x="15" y="34" width="270" height="250" fill="none" stroke="#597476" stroke-width="1"/>
      <path d="M15 296h68m134 0h68" stroke="#8b998b" stroke-width=".8"/>
      ${label(150,299,'S O U V E N I R',7.5,'#6d817a','text-anchor="middle" font-weight="700"')}
      ${type(147,351,'Coastal',57,'#274e5a','font-style="italic" text-anchor="middle" letter-spacing="-3"')}
      ${type(150,385,'POSTCARD',35,'#324b55','text-anchor="middle" letter-spacing="2.7"')}
      <path d="M23 397h253" stroke="#899685" stroke-width=".8"/>
      ${type(27,417,'Greetings from the coast',13.5,'#4d6968','font-style="italic"')}
      ${label(27,435,'CALIFORNIA  /  PACIFIC OCEAN',6.5,'#62716a','letter-spacing="1.05"')}
      <path d="M27 443h82m5 0h21" stroke="#849488" stroke-width=".7"/>
      <rect x="16" y="452" width="77" height="7" fill="url(#airmail)"/>
      <path d="M176 451l11-1 2-3 7 1 4-3 14 1 2-3 12 2 6 13h-58z" fill="url(#grid)" opacity=".72"/>
      <g transform="translate(231 408) rotate(8 22 20)"><path d="M-3 0h48v42H-3z" fill="#f6e6c5" stroke="#c28e74" stroke-width="2" stroke-dasharray="2 2"/>
      <rect x="1" y="4" width="40" height="34" fill="#a9574b"/><rect x="3.5" y="6.5" width="35" height="29" fill="none" stroke="#f5d7ad" stroke-width=".8"/>
      <path d="M6 28l9-12 4 5 5-9 11 16z" fill="#f5d7ad"/><circle cx="12" cy="13" r="2.7" fill="#f5d7ad"/>
      ${label(21,33.4,'POST • 25',4,'#f8ddbc','text-anchor="middle" letter-spacing=".8"')}</g>
      <g transform="rotate(-10 221 441)" opacity=".76" stroke="#546d67" fill="none"><circle cx="218" cy="439" r="14" stroke-width=".9"/><circle cx="218" cy="439" r="11" stroke-width=".5"/>
      <path d="M228 435q7-3 15-.5t16 0m-30 3q8-3 15-.5t16 0m-31 3q8-3 15-.5t16 0" stroke-width=".9"/></g>
      <g transform="rotate(-12 26 39)" opacity=".78"><path d="M-1 36l2-2h44l-1 2 2 2-1 2 1 2-2 2H0l1-2-2-2 2-2z" fill="#d9c79d"/><path d="M1 36h43m-44 5h43" stroke="#b7ac8b" stroke-width=".65"/></g>
      ${grain(300,480,.50)}`);
  }

  function daisy(cx, cy, size, petals, center, line = 'none') {
    return `<g transform="translate(${cx} ${cy}) scale(${size})" stroke="${line}" stroke-width=".9">${seq(11,i => `<ellipse cy="-18" rx="6.3" ry="13.8" transform="rotate(${i * 360 / 11})" fill="${petals}"/>`)}<circle r="8.6" fill="${center}"/><g fill="#5b481f" opacity=".6">${seq(12,i => `<circle cx="${((i*13)%10)-4.8}" cy="${((i*9)%9.3)-4.3}" r=".7"/>`)}</g></g>`;
  }
  const checker = `<pattern id="check" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#f8edd6"/><path d="M0 0h24v24H0zm24 24h24v24H24z" fill="#527da7"/></pattern>`;
  function blue() {
    return svg(300,480,`<defs>${paper}${checker}</defs><rect width="300" height="480" fill="#f7efd7"/><rect x="9" y="9" width="282" height="462" fill="url(#check)"/>
      <path d="M45 45q0-11 12-11h187q11 0 11 11v387q0 14-12 14H56q-11 0-11-12z" fill="#e9e4c6" stroke="#224f79" stroke-width="2"/>
      <rect x="51" y="40" width="198" height="400" rx="8" fill="none" stroke="#7892a0"/>
      ${label(150,69,'ATELIER BOTANIQUE',8,'#345c7f','text-anchor="middle" letter-spacing="2"')}
      ${type(150,116,'Fleur',56,'#2b5585','text-anchor="middle" font-style="italic"')}
      <path d="M98 327q25-60 48-109m-21 53q-35-1-40-40 30 2 40 40m2-10q9-45 44-46-5 31-44 46" fill="#65877a" stroke="#416b68" stroke-width="2"/>
      <g transform="rotate(-16 146 203)">${daisy(146,207,1.87,'#789cc1','#dec386','#285788')}</g>
      ${daisy(184,290,.72,'#f7ebc5','#dfb267','#77909c')}
      <path d="M72 343h156" stroke="#7892a0"/>
      ${type(150,381,'Cobalt',37,'#294e76','text-anchor="middle" font-style="italic"')}
      ${label(150,405,'ÉTUDE FLORALE  •  Nº 02',7,'#526e7d','text-anchor="middle" letter-spacing="1.4"')}
      ${grain(300,480)}`);
  }
  function sprig(x,y,s,rot,shade,light) {
    let leaf='';
    for(let i=0;i<6;i++) {
      const h = -13*i-6, shift=i*2.1;
      leaf += `<path d="M${shift} ${h}q-23-1-29-24 23 1 29 24m1-6q1-23 20-34 0 27-20 34" fill="${shade}" stroke="${light}" stroke-width=".7"/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${stroke('M-7 24Q7-32 13-93',shade,2)}${leaf}</g>`;
  }
  function green() {
    return svg(300,480,`<defs>${paper}</defs><rect width="300" height="480" fill="#b8bd94"/><path d="M6 6h288v468H6z" stroke="#e2dcbc" stroke-width="3" stroke-dasharray="2 3" fill="none"/>
      <rect x="17" y="17" width="266" height="446" fill="#f1e7cb" stroke="#5b725d"/>
      ${label(34,43,'FIELD NOTES',10,'#3e604d','font-weight="700" letter-spacing="2.2"')}${label(266,43,'FIG. 03',7.8,'#3e604d','text-anchor="end" letter-spacing="1.1"')}
      <path d="M33 54h234" stroke="#647c62"/><rect x="34" y="71" width="232" height="270" fill="#c8ccb1" stroke="#8c9c7d"/>
      <rect x="41" y="78" width="218" height="256" fill="none" stroke="#efead2"/>
      ${sprig(145,301,1.78,-16,'#416e57','#93a283')}${sprig(148,312,1.19,39,'#65856a','#b2bb99')}${sprig(136,299,.74,-52,'#657e5e','#acb193')}
      <g transform="rotate(-10 145 305)"><rect x="127" y="297" width="41" height="12" fill="#e8d9ab" opacity=".83"/></g>
      ${type(32,386,'Herbarium',41,'#375942','font-style="italic"')}
      ${label(35,411,'BOTANICAL SPECIMEN',8,'#647555','letter-spacing="1.8"')}
      <path d="M34 429h232" stroke="#96a182"/>${label(34,448,'COLLECTED IN THE GARDEN',6.5,'#647555','letter-spacing="1.3"')}
      ${grain(300,480)}`);
  }
  function pink() {
    return svg(300,480,`<defs>${paper}<clipPath id="b"><rect x="20" y="60" width="260" height="277"/></clipPath></defs>
      <rect width="300" height="480" fill="#f4dfd4"/><rect x="9" y="9" width="282" height="462" fill="none" stroke="#aa6663"/>
      ${label(21,39,'PAPER CUT SERIES',8,'#884f50','font-weight="700" letter-spacing="1.8"')}${label(278,39,'04 / 04',8,'#884f50','text-anchor="end" letter-spacing="1"')}
      <g clip-path="url(#b)"><rect x="20" y="60" width="260" height="277" fill="#eebbb0"/><circle cx="197" cy="134" r="53" fill="#f7e7c1"/>
      <path d="M5 252Q52 85 100 134q34 31 9 78t-3 87q24 23 48-45 36-94 93-65t86 92v65H0z" fill="#bf756c"/>
      <path d="M-9 324q28-83 73-88t47 45q5 59 49 22t63-47q50-37 91-9v120H0z" fill="#7e5556"/>
      <path d="M33 300q48-23 44-71-8-53 44-86 47-30 75-26" fill="none" stroke="#f9e6c3" stroke-width="5"/>
      <path d="M209 93l3-8 3 8 8 3-8 2-3 9-3-9-8-2z" fill="#bb766b"/></g>
      <path d="M20 60h260v277H20z" fill="none" stroke="#bc8980"/>
      ${type(26,390,'Soft Form',48,'#755256','font-style="italic" letter-spacing="-2"')}
      ${label(28,415,'STUDIES IN COLOUR',8,'#995f60','letter-spacing="2"')}
      <path d="M27 434h246" stroke="#bd9184"/>
      ${label(28,453,'ARCHIVE OF SHAPES',7,'#995f60','letter-spacing="1.2"')}${grain(300,480)}`);
  }

  function stickerArt(content) {
    return url(svg(150,150,content));
  }
  const ticket = `<g transform="rotate(-12 75 75)"><path d="M13 43h124v14q-12 2-12 11t12 11v26H13V80q12-2 12-11T13 57Z" fill="#f8e5b7" stroke="#fff7e4" stroke-width="7"/><path d="M13 43h124v14q-12 2-12 11t12 11v26H13V80q12-2 12-11T13 57Z" fill="#e9a877" stroke="#b06553" stroke-width="1.5"/><path d="M22 49h106m-106 49h106m-24-49v49" fill="none" stroke="#955b4d" stroke-dasharray="2 2"/>
    ${label(39,62,'ONE WAY',6.4,'#754f49','letter-spacing="1.6"')}${type(33,83,'Ticket',24,'#454e54','font-style="italic"')}${label(36,93,'PACIFIC RAIL',5.5,'#754f49','letter-spacing="1.3"')}<text x="111" y="93" transform="rotate(-90 111 93)" font-family="${mono}" font-size="8" fill="#754f49">03872</text></g>`;
  const stamp = `<g transform="rotate(8 75 75)"><rect x="26" y="20" width="98" height="110" fill="#f2ebd5" stroke="#faf6e6" stroke-width="9" stroke-dasharray="4 2"/><rect x="31" y="25" width="88" height="100" fill="#547b99"/><rect x="36" y="30" width="78" height="89" stroke="#c7dcce" fill="none"/>${label(75,44,'PAR AVION',8,'#f5ebcf','text-anchor="middle" letter-spacing="1.5"')}<circle cx="89" cy="65" r="12" fill="#dacead"/><path d="M40 98l18-25 12 12 14-22 26 35" fill="#b7c5b4"/><path d="M40 103q14-5 30 0t40-1" fill="none" stroke="#e6e7ca" stroke-width="2"/>${label(74,114,'POSTES • 25',7,'#f5ebcf','text-anchor="middle" letter-spacing="1.2"')}</g>`;
  const heart = `<path d="M75 126Q14 91 17 52q3-33 31-31 18 0 27 20 12-20 29-20 32 0 31 31 0 38-60 74Z" fill="#de8b88" stroke="#fff3dc" stroke-width="8"/><path d="M75 116Q20 83 24 52q2-26 24-25 18 0 27 23 13-24 30-23 26 1 23 26-3 31-53 63Z" fill="none" stroke="#ad6264" stroke-width="2" stroke-dasharray="3 3"/>${stroke('M33 51q2-13 14-13','#f6beb0',3)}`;
  const bow = `<g stroke="#f9e7df" stroke-width="8" stroke-linejoin="round" paint-order="stroke fill"><path d="M68 78q-24-10-44-9-22-2-10-19 13-22 35-6l23 23q-3-17 24-30 21-12 28-2 12 21 8 34-3 10-46 8 14 21 38 27l-12 3-2 15q-24-15-34-42-1 28-26 50l1-18-17 1q20-15 34-35Z" fill="#bc7890"/></g>
    <path d="M69 68Q39 42 24 58q18-3 38 11m23 0q32-22 39-15-7-19-39 9" fill="#8d5e76"/><path d="M63 77q11-12 20-12l8 10-10 9-11-1Z" fill="#d999a5" stroke="#97667c"/><path d="M69 85l-17 27m29-29 21 25" stroke="#955f78" fill="none" stroke-width="2"/>`;
  const star = `<path d="M76 15l15 39 43 3-33 28 10 42-36-23-36 23 11-42-32-28 42-4Z" fill="#e8b85e" stroke="#fff5dd" stroke-width="8" stroke-linejoin="round"/><path d="M75 31l12 31 30 1-23 21 7 29-26-17-25 17 8-30-23-19 30-3Z" fill="none" stroke="#bf884a" stroke-width="1.7"/><path d="M74 45l-8 19" stroke="#f9d58a" stroke-width="3" stroke-linecap="round"/>`;
  const cat = `<g stroke-linejoin="round"><path d="M31 67l1-36 26 19q15-4 31 0l27-20 1 38q15 17 10 35-8 25-52 25-45-1-52-22-6-18 8-39Z" fill="#e8bb8e" stroke="#fff0da" stroke-width="8"/><path d="M38 58V41l15 12m43 1 14-13v19" fill="#cb8b81"/><path d="M67 48l6 15 2-15m6 0 3 13 3-12" fill="#b77c62"/><path d="M42 84q6-7 13 0m38-1q7-6 13 1m-32 10q-4 8-11 4m11-4q6 7 12 2m-39-2-22-3m23 9-23 3m77-9 23-3m-24 9 24 3" fill="none" stroke="#725e53" stroke-width="2" stroke-linecap="round"/><path d="M69 88q5-3 11 0-3 8-6 7-3-2-5-7Z" fill="#a66b63"/></g>`;
  const butterfly = `<g fill="#98a6bb" stroke="#f7f2dd" stroke-width="8" stroke-linejoin="round"><path d="M73 76Q47 17 21 21 1 29 28 69l16 13q-25 1-20 24 11 34 49-11 37 45 49 13 8-23-19-26l17-14q28-42 7-48-31-3-54 56Z"/></g>
    <g fill="#536d89"><path d="M69 77Q44 29 23 30q-4 19 24 40l-7-17q13 4 29 24Zm9 0q25-48 46-47 4 19-24 40l7-17q-13 4-29 24ZM66 91q-27 0-33 13 6 17 33-13Zm16 0q27 0 32 13-6 16-32-13Z"/></g>
    <g stroke="#42566d" fill="none" stroke-linecap="round"><path d="M73 73v29" stroke-width="5"/><path d="M72 76q-1-16-10-20m13 20q1-16 10-20" stroke-width="2"/></g>`;
  const citrus = `<path d="M79 38q9-22 43-18-8 25-35 24" fill="#729366" stroke="#fff1d6" stroke-width="7"/><path d="M77 39q-4-15-10-18" stroke="#685c40" fill="none" stroke-width="3"/><path d="M19 81q9-41 53-44 48-5 56 38t-40 57q-42 13-66-15-12-14-3-36Z" fill="#e8994f" stroke="#fff1d6" stroke-width="7"/><path d="M33 76q4-15 20-21" fill="none" stroke="#ffd58a" stroke-width="4" stroke-linecap="round"/><g fill="#c67e45">${seq(33, i => `<circle cx="${44+(i*17)%61}" cy="${78+(i*13)%35}" r=".9"/>`)}</g>`;
  const wave = `<path d="M14 99q15 2 26-6 8-7 18-35 10-26 31-32 25-6 39 17-22-5-30 10-7 14 4 25 10 9 28 3-6 29-42 37-37 11-74-4Z" fill="#688e9c" stroke="#fcf5dd" stroke-width="8" stroke-linejoin="round"/><path d="M28 106q28-2 39-38 8-31 32-31-24 9-25 35-3 26-25 33m14 4q16 0 25-10" fill="none" stroke="#c4d5c5" stroke-width="3" stroke-linecap="round"/>`;
  const planet = `<g transform="rotate(-21 75 75)"><ellipse cx="75" cy="77" rx="64" ry="25" fill="none" stroke="#fff1d5" stroke-width="9"/><ellipse cx="75" cy="77" rx="64" ry="25" fill="none" stroke="#b9a4bd" stroke-width="4"/><circle cx="75" cy="73" r="37" fill="#d5a187" stroke="#fff1d5" stroke-width="5"/><path d="M44 59q30 15 61 2m-60 21q33 17 62-1" fill="none" stroke="#b88178" stroke-width="3"/><path d="M12 77q0 23 63 25 61-1 64-24" fill="none" stroke="#fff1d5" stroke-width="8"/><path d="M12 77q0 23 63 25 61-1 64-24" fill="none" stroke="#a899af" stroke-width="3.5"/></g>`;
  const flower = `<g transform="rotate(-8 75 75)">${daisy(75,75,1.98,'#fff4d6','#d9a356','#decbaa')}</g>`;
  const stickers = [
    ['ticket','复古车票',ticket,'旅行'],['stamp','航空邮票',stamp,'旅行'],['flower','雏菊',flower,'植物'],
    ['heart','缝线爱心',heart,'符号'],['bow','丝带蝴蝶结',bow,'装饰'],['star','金色星星',star,'符号'],
    ['cat','橘猫',cat,'动物'],['butterfly','蓝蝴蝶',butterfly,'动物'],['orange','小橘子',citrus,'植物'],
    ['wave','海浪',wave,'自然'],['planet','土星',planet,'自然'],
    ['sprig','植物标本',sprig(73,114,.91,-9,'#5a7d63','#cfceb0'),'植物']
  ].map(([id,name,art,category]) => ({id,name,src:stickerArt(art),category}));
  const templates = [
    ['coastal','海岸明信片',coastal],['cobalt','钴蓝花笺',blue],
    ['herbarium','植物手记',green],['soft-form','柔粉剪影',pink]
  ].map(([id,name,draw]) => {
    const src = url(draw());
    return {id,name,src,thumb:src};
  });
  window.CaseArt = {templates, stickers};
})();
