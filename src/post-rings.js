/* Back views reconstructed from the three case photographs. Coordinates are in case space. */
(() => {
  'use strict';

  const catalogue = window.PostCases || (window.PostCases = []);

  function picture(id, name, x, y, w, h, content) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${content}</svg>`;
    return { id, name, type: 'image', x, y, w, h, rotation: 0, mask: 'rect',
      src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) };
  }

  function gradient(id, stops, x1 = '0%', y1 = '0%', x2 = '100%', y2 = '100%') {
    const colorStops = stops.map(([offset, color, alpha = 1]) =>
      `<stop offset="${offset}%" stop-color="${color}" stop-opacity="${alpha}"/>`).join('');
    return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${colorStops}</linearGradient>`;
  }

  function annulus(cx, cy, outer, inner) {
    const circlePath = r => `M${cx + r} ${cy}a${r} ${r} 0 1 0 ${-2*r} 0a${r} ${r} 0 1 0 ${2*r} 0Z`;
    return circlePath(outer) + circlePath(inner);
  }

  function metalGrain() {
    let z = 49531;
    function next() { z = z * 16807 % 2147483647; return z / 2147483647; }
    const dots = Array.from({length: 72}, (_, i) =>
      `<circle cx="${(next() * 14).toFixed(2)}" cy="${(next() * 17).toFixed(2)}" r="${(.08+next()*.18).toFixed(2)}" fill="${i%2?'#0e0d0b':'#fffef1'}" opacity=".45"/>`).join('');
    return `<pattern id="grain" patternUnits="userSpaceOnUse" width="14" height="17">${dots}</pattern>`;
  }

  const shadow = '<filter id="shadow" x="-24%" y="-24%" width="148%" height="152%"><feGaussianBlur stdDeviation="1.65"/></filter>';
  const copper = gradient('copper', [[0,'#a77854'],[16,'#865b3c'],[36,'#765137'],[59,'#8f6546'],[80,'#aa7b58'],[100,'#855b40']]);
  const copperEdge = gradient('edge', [[0,'#efd59a'],[9,'#9f7850'],[30,'#583c27'],[48,'#cba878'],[67,'#5b3b28'],[85,'#a07b53'],[100,'#f0d295']]);
  const steel = gradient('pin', [[0,'#272722'],[23,'#e2daca'],[38,'#a49f97'],[60,'#5b5b51'],[81,'#aaa79b'],[100,'#272820']],'0%','0%','0%','100%');

  const yellowWash = picture('post11-wash','黄绿透光背板',150,305,300,610,`
    <defs>${gradient('tone',[[0,'#edeb95',.47],[32,'#e9e58a',.1],[72,'#79772e',.12],[100,'#595b32',.2]])}
      ${gradient('edge',[[0,'#f4efb0',.68],[4,'#fffbca',.28],[7,'#9b9b52',.19],[11,'#faf3b4',.06],[84,'#ffffc4',.02],[93,'#e7e79a',.23],[97,'#fffac1',.42],[100,'#6e7040',.45]],'0%','0%','100%','0%')}</defs>
    <rect width="300" height="610" rx="45" fill="url(#tone)"/><rect width="300" height="610" rx="45" fill="url(#edge)"/>
    <path d="M17 171q0-17 16-17h231q17 0 18 18m-.5 7v357q0 42-34 45" fill="none" stroke="#79803b" stroke-width="1.3" opacity=".22"/>
    <path d="M11 182v338q0 44 14 56" fill="none" stroke="#fbefae" stroke-width="1.5" opacity=".29"/>`);

  const copperBody = annulus(119,118,112.4,83.7);
  const copperRing = picture('post11-ring','古铜折叠指环',150,299,238,239,`
    <defs>${copper}${copperEdge}${steel}${metalGrain()}${shadow}</defs>
    <path d="${copperBody}" fill-rule="evenodd" transform="translate(.2 2.0)" fill="#443421" opacity=".56" filter="url(#shadow)"/>
    <path d="${copperBody}" fill-rule="evenodd" fill="url(#edge)" stroke="#5c452b" stroke-width=".8"/>
    <path d="${annulus(119,117.5,110.6,85.4)}" fill-rule="evenodd" fill="url(#copper)"/>
    <path d="${annulus(119,117.5,110.6,85.4)}" fill-rule="evenodd" fill="url(#grain)" opacity=".51"/>
    <circle cx="119" cy="117.4" r="104.3" fill="none" stroke="#402b20" stroke-width="1.65"/>
    <circle cx="119" cy="117.5" r="103.3" fill="none" stroke="#a58261" stroke-opacity=".65" stroke-width=".58"/>
    <circle cx="119" cy="117.4" r="84.4" fill="none" stroke="#4d3423" stroke-width="1.7"/>
    <path d="M34.9 111.6a84.4 84.4 0 0 0 142.2 66.0" fill="none" stroke="#dbb884" stroke-width=".85" opacity=".8"/>
    <path d="M91.6 16.8q2.5-.4 4.4 3.2 1.1 1.8 4.8 1.3 17.5-2.3 36.2-.2 3.9.7 5.6-2.5 1.4-2.2 3.7-2.2" stroke="#503323" fill="none" stroke-width="1.15"/>
    <path d="M89.7 196q4.2-.4 7.2-5.2 1.1-1.6 4-1.6h35.6q2.2 0 4 2.7 1.6 3.1 6.9 4.1-13.8 7.6-28.5 7.6-15.2 0-29.2-7.6Z" fill="#956749" stroke="#684b35" stroke-width=".75"/>
    <g fill="#e4c7a6" opacity=".87"><rect x="108" y="194" width="22" height=".9" rx=".45"/><rect x="112" y="196" width="14" height=".7" rx=".35"/></g>
    <rect x="97.4" y="218" width="43.2" height="8" rx="1.6" fill="#35291e"/><rect x="99.1" y="219" width="39.8" height="5.6" rx=".8" fill="url(#pin)"/>
    <path d="M99.5 219.9h38.6" stroke="#e2c5a5" stroke-width=".48"/>`);

  const smokePlate = picture('post42-panel','半透烟银背板',150,374,286,456,`
    <defs>${gradient('smoke',[[0,'#54524c',.12],[21,'#f5f4ed',.15],[55,'#b9b9b3',.12],[78,'#ffffff',.23],[100,'#8f918c',.11]])}
    ${gradient('edge',[[0,'#51504b',.85],[13,'#b6b9b4',.7],[37,'#f4f4ef',.83],[62,'#777b76',.7],[89,'#c8cbc7',.7],[100,'#575a57',.81]])}</defs>
    <path d="M3 13Q3 3 11 3q23 9 43 9h177q20 0 40-8 10-4 12 8v401q0 39-39 40H42Q3 453 3 414Z" fill="url(#smoke)" stroke="url(#edge)" stroke-width="2.4"/>
    <path d="M6 16q2-9 9-6 22 8 40 8h173q24 0 43-8 6-2 8 5" fill="none" stroke="#ffffff" stroke-opacity=".43" stroke-width="1.05"/>`);

  const gunmetal = gradient('metal',[[0,'#504e48'],[19,'#626059'],[38,'#54534c'],[68,'#6b6960'],[85,'#77756b'],[100,'#55554f']]);
  const gunEdge = gradient('rim',[[0,'#d1cbb5'],[16,'#968f7c'],[30,'#36382f'],[51,'#252823'],[64,'#8c8c7c'],[83,'#c9c8ac'],[100,'#494b40']]);
  const gunRing = picture('post42-ring','石墨铰链圆环',150,278,229,228,`
    <defs>${gunmetal}${gunEdge}${metalGrain()}${shadow}</defs>
    <path d="${annulus(114.5,113,107.6,84)}" fill-rule="evenodd" fill="#242722" opacity=".71" filter="url(#shadow)" transform="translate(.4 2)"/>
    <path d="${annulus(114.5,112.2,107.5,83.5)}" fill-rule="evenodd" fill="url(#rim)" stroke="#5b5b50" stroke-width=".75"/>
    <path d="${annulus(114.5,111.8,105.6,85.8)}" fill-rule="evenodd" fill="url(#metal)"/>
    <path d="${annulus(114.5,111.8,105.6,85.8)}" fill-rule="evenodd" fill="url(#grain)" opacity=".92"/>
    <path d="M30.2 113a84.5 84.5 0 0 1 169 0" fill="none" stroke="#272a23" stroke-width="2.65"/>
    <path d="M31 123a84.5 84.5 0 0 0 158.8 29" fill="none" stroke="#aeaa94" stroke-width="1.15"/>
    <path d="M85 7.9q5.1-7.2 14.7-7.2h29.4q9.6.2 14.2 7.3-4 1-6 4-2.1 2.9-5.5 2.1-17.2-2.7-35.7-.1-4.9.8-7.2-3.3z" fill="url(#metal)" stroke="#797767" stroke-width=".9"/>
    <path d="M94.2 209.6q2.5 1.3 2.5 5.8v9h35.9v-9q.1-3.8 2.5-5.5a108 108 0 0 1-40.9-.3z" fill="url(#metal)" stroke="#3b3e36" stroke-width=".8"/>
    <path d="M96.4 222.8h36.5" stroke="#b3ae97" stroke-width=".9"/>`);

  const stand = picture('post42-stand','折叠支臂与金属转轴',150,427,65,94,`
    <defs>${gunmetal}${metalGrain()}${shadow}
      ${gradient('steel',[[0,'#232521'],[14,'#79786b'],[29,'#e7e4ce'],[43,'#f7edc9'],[61,'#9b9278'],[80,'#c7b892'],[100,'#5d5b4d']],'0%','0%','0%','100%')}</defs>
    <path d="M3 4h59v54q0 30-29.5 31Q3 89 3 59Z" transform="translate(.4 2)" fill="#292823" filter="url(#shadow)" opacity=".65"/>
    <path d="M2.7 4h59.4v54.2q0 29.4-29.6 30.7Q3.2 88.7 2.7 58.5Z" fill="url(#metal)" stroke="#302f29" stroke-width="1.35"/>
    <path d="M2.8 4h59v54.8q-.5 28.7-29.4 30Q3.4 89 2.8 59Z" fill="url(#grain)" opacity=".92"/>
    <path d="M3.7 4.6h57.6v8q-.8 20.4-28.8 23.5-26.3-2-28.8-22.7Z" fill="url(#metal)" stroke="#282b24" stroke-width="1"/>
    <path d="M8.5 22.6q7.9 13.6 24.3 13.8 14.6-.2 23.8-13.6" stroke="#aaa793" stroke-width=".7" fill="none"/>
    <path d="M3.5 4.3h57.9" stroke="#20221e" stroke-width="2.3"/>
    <rect x="17.8" y="3.2" width="29.4" height="12.6" rx="1.6" fill="#262820"/><rect x="19" y="4.1" width="27.1" height="10.7" rx="1.2" fill="url(#steel)"/>
    <path d="M19.8 8.4h25.4" stroke="#504a37" stroke-width=".8"/>`);

  const frost = picture('post52-frost','冰灰半透背板',150,362,287,472,`
    <defs>${gradient('glaze',[[0,'#f6faff',.31],[27,'#d6e1ef',.12],[64,'#c0c9d8',.1],[100,'#eef6ff',.23]])}
    ${gradient('rim',[[0,'#e7edf6',.86],[14,'#a5adb8',.63],[50,'#d0dbeb',.71],[73,'#ecf4ff',.83],[100,'#7d8795',.61]])}</defs>
    <rect x="2" y="3" width="283" height="466" rx="32" fill="url(#glaze)" stroke="url(#rim)" stroke-width="2.6"/>
    <path d="M6 69V45q0-34 31-37m244 292v126q0 37-34 39" fill="none" stroke="#ffffff" stroke-opacity=".24" stroke-width="1.1"/>`);

  const scatter = [
    [16,200,2],[87,193,3.55],[209,181,3.65],[257,187,2.15],[272,174,2.75],
    [151,219,2.65],[76,252,2.8],[190,266,3.7],[246,265,2.1],[55,298,3.6],
    [18,319,2.15],[96,352,2.7],[248,348,3.65],[43,372,2.7],[102,386,3.65],
    [193,412,3.65],[262,407,2.3],[60,429,3.0],[117,452,2.1],[273,460,2.8],
    [18,482,3.05],[167,481,2.75],[83,493,2.05],[211,522,2.15],[273,523,2.15],
    [124,536,2.1],[45,558,2.35],[218,582,2.35]
  ];
  const dots = picture('post52-dots','手绘黑色散点',150,375,300,436,`
    <g fill="#161a20">${scatter.map(([x,y,r],i) =>
      `<ellipse cx="${x}" cy="${y-157}" rx="${r}" ry="${r*(i%3===0?1.10:.99)}" transform="rotate(${(i*19)%85} ${x} ${y-157})"/>`).join('')}</g>`);
  const whiteRing = picture('post52-ring','雾白磁吸圆环',150,300,203,204,`
    <defs>${shadow}${gradient('porcelain',[[0,'#fbfcfc'],[23,'#e3e9ee'],[49,'#e9eef2'],[72,'#d4dde5'],[100,'#ecf0f3']])}</defs>
    <path d="${annulus(101.5,100.5,96.9,78.5)}" fill-rule="evenodd" fill="#47505a" transform="translate(1.3 2.4)" filter="url(#shadow)" opacity=".72"/>
    <path d="${annulus(101.5,100.5,96.9,78.5)}" fill-rule="evenodd" fill="url(#porcelain)" stroke="#aab3bd" stroke-width=".7"/>
    <circle cx="101.5" cy="100.5" r="96.1" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".65"/>
    <path d="M26.8 126a78.7 78.7 0 0 1 125-87" fill="none" stroke="#8e9ba6" stroke-width=".9" opacity=".8"/>`);
  const alignBar = picture('post52-bar','雾白定位短条',150,444,32,70,`
    <defs>${shadow}${gradient('white',[[0,'#f7fbff'],[45,'#e6ebef'],[100,'#c9d2dd']])}</defs>
    <rect x="4.6" y="4.5" width="23.7" height="61" rx="11.8" transform="translate(.6 1.9)" fill="#47535e" opacity=".72" filter="url(#shadow)"/>
    <rect x="3.6" y="3" width="23.7" height="61" rx="11.8" fill="url(#white)" stroke="#a0acb7" stroke-width=".7"/>
    <path d="M5.4 17q-.1-10 9-11" fill="none" stroke="#fff" opacity=".69" stroke-width=".85"/>`);

  const dog = picture('post52-dog','坐姿小狗线描',153,292,118,121,`
    <g stroke="#15171a" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M10.2 53.7q-3.3-4.1 1.2-8.4l3.2-3.3-.7-3 3.7-3.6-.5-3.6 4.1-3.7-1.7-3 4-4.3q-3.2-8.7 7.8-16.2 3.7-2.4 4.9.5l2 7.4q5.1-2.3 9.1.2l3.4 2 4.6-1.5 6-.2 5.8 1.4q4.2-6.4 10.4-10.1 2.8-2.3 5.8 2.9 4.7 9.2.7 17.4l-3 4.1q5.5 7.1 4.5 13.3l-2.2 1.9q1.2 6.9-1.6 11.4l-.6 4.7q-2.9 5-11 6.8-16.8 3-30.1-.1-11 1.7-20.1-.8l-2-3.4q-6.3-.9-7.7-5.2Z" stroke-width="1.85"/>
      <path d="M28.5 16q1.6-4.4 4.1-1.7m34.2 4.2q4-4.5 6.7-2.8 2.3 1.1-.5 4" stroke-width="1.5"/>
      <path d="M80.6 60q14.1 4.5 24.3 18.7 7.8 11.3 3.1 19.4-2.4 4.3-8.5 7.4l-3.6.8-1.8 10.1q-5.8 2.2-16.2 1.4-5.9-.1-7.8-2.4-8.7 3.5-17.3 1.9-3.9-.2-5.8-2.1-6.1 1.8-7.9-2.3l-.8-24.8q-3.7-7.9-4.5-19.3m10.3 13.4q4.2 3.4 4.1 10.8l.3 19.7m22.3 2.6q-.4-12.3 2.7-21.3l6.6-5.3m-6.6 5.3-2-2.9" stroke-width="1.85"/>
      <path d="M107.6 95.1q6-2.2 4.1-7.6-.5-2.3-3.4-6.5 4.2-.7 7.2 2.3 7.9 8.7-.8 15.3l-5.1 1.4" stroke-width="1.85" transform="translate(-2 -2)"/>
      <path d="M33.6 68.1q8.6 1.7 15.5-.6m-8.6 1.3q-2.8 3.8-.6 5.4 2.5 2.2 4.1-1.4l.3-3.3" stroke-width="1.55"/>
      <path d="M33.9 37.3h.1m12.8 2h.1" stroke-width="2.7"/>
      <path d="M34.3 42.6q3.6-3.5 6.9.2 1.5 2-.2 4.6-3.1 1.6-5.6-1-2.1-1.3-1.1-3.8Z" fill="#16191d" stroke-width=".5"/>
      <path d="m40.4 46 8.4-2.5.1 7.2-8.5-3.2m1-.8 7.1.5" stroke-width="1.2"/>
      <path d="m8.1 30.5 3.2-3.8m-6.4 9.2 1.6-2.4m-3.8 8 1-2.5m98.9 20.1q3.4-4.4 6.4-2.5m-7.4 6.1q4.6-3.7 7.8-1.6" stroke-width="1.65"/>
      <path d="M108 102q4.6 5.2 5.4 12" stroke-width=".95" stroke-dasharray="1.5 2.3"/>
    </g><g fill="#54a8cf" opacity=".74"><ellipse cx="108" cy="115.7" rx="8.3" ry="2.1" transform="rotate(-5 108 115.7)"/><circle cx="117" cy="116" r="1"/></g>`);

  catalogue.push(
    { id:'post-11', name:'黄绿古铜指环', base:'#c5c06a', body:'#dbdfdf', finish:'gloss', rim:'#aa9363', cameraRim:'#805031', layers:[yellowWash,copperRing] },
    { id:'post-42', name:'烟银铰链支架', base:'transparent', body:'#c7c7c2', finish:'matte', rim:'#383a32', cameraRim:'#353831', cameraArt:'sleepy-sheep', layers:[smokePlate,stand,gunRing] },
    { id:'post-52', name:'冰灰小狗圆环', base:'transparent', body:'#bdc6d3', finish:'clear', rim:'#b6bdc6', cameraRim:'#c1c9d3',
      layers:[frost,dots,whiteRing,alignBar,dog,{id:'post52-title',name:'DOG~ 字样',type:'text',text:'DOG~',font:'sans',bold:true,weight:900,size:24,color:'#141517',x:153,y:381,rotation:0,align:'center'}] }
  );
})();
