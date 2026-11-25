/* Layered artwork reconstructed from the sunset weave, charcoal jacquard and white-star references. */
(() => {
  'use strict';
  function vector(w,h,drawing) {
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+drawing+'</svg>';
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  function layer(id,name,src,x=150,y=305,w=300,h=610,rotation=0) {
    return {id,name,type:'image',src,x,y,w,h,rotation,mask:'rect'};
  }

  const sunset = vector(300,610,`<defs>
    <linearGradient id="dye" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#152c45"/><stop offset=".26" stop-color="#184773"/>
      <stop offset=".48" stop-color="#214674"/><stop offset=".482" stop-color="#8d5b56"/>
      <stop offset=".545" stop-color="#a75f4c"/><stop offset=".62" stop-color="#d44d36"/>
      <stop offset=".69" stop-color="#c74639"/><stop offset=".80" stop-color="#a32c39"/>
      <stop offset=".90" stop-color="#85243e"/><stop offset="1" stop-color="#66223a"/>
    </linearGradient></defs>
    <rect width="300" height="610" fill="url(#dye)"/>
    <g fill="#c58b76"><path opacity=".78" d="M0 248h300v4H0z"/><path opacity=".76" d="M0 264h300v5H0z"/><path opacity=".85" d="M0 281h300v8H0z"/></g>
    <g fill="#d6422e"><path opacity=".83" d="M0 328h300v4H0zM0 346h300v6H0zM0 360h300v4H0z"/></g>
    <path fill="#b32e35" opacity=".67" d="M0 408h300v5H0zM0 426h300v6H0zM0 442h300v4H0z"/>
    <path fill="#8a2740" opacity=".55" d="M0 477h300v4H0zM0 491h300v5H0zM0 507h300v4H0z"/>`);
  const crossingYarns = vector(300,610,`<defs>
    <linearGradient id="warp" x2="1" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#ffebcf" stop-opacity=".26"/><stop offset=".62" stop-color="#fff" stop-opacity=".17"/><stop offset="1" stop-color="#0c121a" stop-opacity=".19"/></linearGradient>
    <linearGradient id="weft" x2="0" y2="1"><stop stop-color="#050b18" stop-opacity=".17"/><stop offset=".45" stop-color="#f6e1ce" stop-opacity=".075"/><stop offset="1" stop-color="#020919" stop-opacity=".19"/></linearGradient>
    <pattern id="basket" width="11.6" height="10.8" patternUnits="userSpaceOnUse">
      <path fill="url(#warp)" d="M.3 .1h5.25v5.1H.3z"/><path fill="url(#warp)" d="M6.1 5.5h5.25v5.1H6.1z"/>
      <path fill="url(#weft)" d="M6 .1h5.4v5.1H6z"/><path fill="url(#weft)" d="M.2 5.5h5.4v5.1H.2z"/>
      <path fill="none" stroke="#080a1a" opacity=".16" stroke-width=".45" d="M0 0v10.8M5.8 0v10.8M0 0h11.6M0 5.4h11.6"/>
      <path fill="none" stroke="#fff9db" opacity=".09" stroke-width=".35" d="M1.65 .5v4.1M3 .6v4M7.4 6.1v3.9M8.9 6.1v3.9"/>
    </pattern></defs><rect width="300" height="610" fill="url(#basket)"/>`);

  // A sixteen-cell jacquard repeat, with individual strands left visible in the lighter yarn.
  const jacquardTile = [
    '0011001111000011','0111101101100110','1110110000101100','0100011001111001',
    '0010011110011011','0111001100001100','1101110111000110','1000111101101011',
    '0011000110111100','0111100011101100','1110110111000011','0100011100110111',
    '0010011001111010','0111011011000111','1101110000110010','1000111001111000'
  ];
  const cells=jacquardTile.flatMap((row,y)=>[...row].map((on,x)=>on==='1'?
    '<rect x="'+x*4.25+'" y="'+y*4.25+'" width="4.27" height="4.27" fill="'+['#242a2a','#242b2b','#282d2d'][(x*11+y*7)%3]+'"/>':'')).join('');
  const charcoal=vector(300,610,`<defs>
    <pattern id="jacquard" width="68" height="68" patternUnits="userSpaceOnUse"><rect width="68" height="68" fill="#151a1b"/>${cells}</pattern>
    <pattern id="filaments" width="4.25" height="4.25" patternUnits="userSpaceOnUse"><path d="M.5 0v4.25M2.85 0v4.25" stroke="#060b0d" opacity=".19" stroke-width=".5"/><path d="M0 .5h4.25M0 2.85h4.25" stroke="#86918b" opacity=".08" stroke-width=".45"/></pattern>
    <linearGradient id="shade" x1="0" y1=".2" x2="1" y2=".8"><stop stop-color="#030809" stop-opacity=".20"/><stop offset=".72" stop-color="#030809" stop-opacity="0"/><stop offset="1" stop-color="#a8b1a9" stop-opacity=".06"/></linearGradient>
  </defs><rect width="300" height="610" fill="url(#jacquard)"/><rect width="300" height="610" fill="url(#filaments)"/><rect width="300" height="610" fill="url(#shade)"/>`);
  const inlay=vector(30,25,`<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#f7ebc7"/><stop offset=".54" stop-color="#ccba8f"/><stop offset="1" stop-color="#ac996f"/></linearGradient></defs>
    <g fill="url(#g)"><path d="M3 13l5-5 4.5 4.5-5 5z"/><path d="M8.8 6.8l4.8-4.8 4.7 4.6-4.8 4.9z"/>
    <path fill-rule="evenodd" d="M14.3 13.1q5.6 1.7 10.1-1.4l2.1 3.7q-4.2 5.1-10.7 6.1l-.5-3.3q-1.5-.2-3.3-1.1zm2.1 1.9 1.2 4q3.8-.9 6.4-3.4l-.9-1.7q-3.1 1.7-6.7 1.1z"/></g>`);

  // The reference has a pale embossed face and a narrow grey shadow along the lower right edge.
  const star=vector(100,100,`<defs><linearGradient id="face" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#fff"/><stop offset=".58" stop-color="#f6f7f5"/><stop offset="1" stop-color="#e4e6e3"/></linearGradient>
    <path id="s" d="M50 5L63.5 34.7L95.6 38.1L71.5 60L78.2 92L50 75.6L21.8 92L28.5 60L4.4 38.1L36.5 34.7Z"/></defs>
    <use href="#s" transform="translate(2.2 4.3)" fill="#747873" opacity=".30"/><use href="#s" transform="translate(1 2.1)" fill="#bbbeb8"/>
    <use href="#s" fill="url(#face)"/><path fill="white" opacity=".36" d="M50 5L48.4 52L36.5 34.7zM4.4 38.1L48.4 52L28.5 60z"/>
    <path fill="#d5d8d3" opacity=".21" d="M50 75.6L48.4 52L78.2 92zM63.5 34.7L48.4 52L95.6 38.1z"/>`);
  const arrangement=[
    [111,186,14,9],[187,178,13,4],[164,208,10,-8],[58,238,23,-12],[111,240,10,2],
    [145,274,20,11],[204,267,29,0],[257,260,9,12],[275,293,23,9],[44,298,12,-5],
    [106,313,16,-8],[231,329,27,8],[40,354,18,-13],[65,339,9,2],[161,351,18,-5],
    [122,367,9,12],[244,378,8,0],[270,385,13,5],[61,402,9,12],[212,403,23,-7],
    [120,420,16,-5],[175,419,10,7],[78,444,18,9],[207,453,36,-6],[145,489,20,6],
    [91,495,9,-6],[264,485,13,6],[151,531,7,3],[204,539,14,7],[83,547,27,-10]
  ];
  const insert=vector(300,610,`<rect x="15" y="157" width="270" height="437" rx="29" fill="#fff" fill-opacity=".026" stroke="#9caba3" stroke-opacity=".20" stroke-width="1.3"/>
    <rect x="16.5" y="158.5" width="267" height="434" rx="28" fill="none" stroke="white" stroke-opacity=".32" stroke-width="1.1"/>`);

  // A separate preview-only accessory. The engine paints the actual lenses and flash over it.
  const sheepScene=vector(280,134,`<defs>
    <linearGradient id="sky" x2=".6" y2="1"><stop stop-color="#65d8e4"/><stop offset="1" stop-color="#b0e5e4"/></linearGradient>
    <linearGradient id="room" x2="1" y2="1"><stop stop-color="#657a76"/><stop offset="1" stop-color="#435958"/></linearGradient>
  </defs><rect width="280" height="134" fill="url(#room)"/>
  <g stroke="#343c3a" stroke-width="1.6" stroke-linejoin="round">
    <path fill="#b9a15e" d="M-12-6h128v65H-12z"/><path fill="url(#sky)" d="M-6-6h116v59H-6z"/>
    <path stroke="#b7a372" stroke-width="4" d="M43 0v53M95 0v53M0 27h110"/><path fill="#b69a60" d="M-3 56h122v4H-3z"/>
    <g transform="translate(189,15) rotate(6)"><rect x="0" y="0" width="27" height="20" fill="#b99a57"/><rect x="2.6" y="2.5" width="22" height="15" fill="#a6b5ae" stroke-width=".6"/><path d="M5 15l5-6 5 4 3-3 4 5" fill="#718781" stroke="none"/></g>
    <path d="M-7 85Q33 69 87 78L149 96 280 105V140H-7Z" fill="#7f9fa7"/>
    <path d="M-7 95Q46 80 82 91T155 114" fill="none" stroke="#b4c4bf" stroke-width="2"/>
    <path d="M145 91q-12-7-8-15 7-15 20-4m51 18 7-19q7-4 11 0-1 20-16 31" fill="#bb986c"/>
    <path d="M145 97q-11-11-8-22 1-9 11-10-1-10 8-13 6-9 14-7 7-8 14-2 8-6 16 0 7-3 12 5 11 0 12 10 13 3 10 13 9 8 1 17 4 12-8 17l-11 6z" fill="#eee9d6"/>
    <path d="M151 78q3-6 10-5 6-10 14-6 7-8 15-4 7-5 14 1 9-1 14 8t5 19q-1 17-20 24t-36-3q-15-8-18-21t2-13z" fill="#e4c69b"/>
    <path d="M166 89q5 5 10 0m15-1q5 5 10 0" fill="none" stroke="#49433c" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M181 97q3 2 5-1-1 4-3 4z" fill="#564a3c"/><path d="M180 101q3 4 7-1" fill="none" stroke-width="1"/>
    <path d="M73 134Q91 104 119 99q20-5 39 4t36 14q38-23 86-16v38z" fill="#7395a9"/>
    <path d="M87 131q35-33 68-18m47 12q26-14 56-13" stroke="#a2b6bb" fill="none"/>
  </g>`);
  window.CaseCameraArt=Object.assign(window.CaseCameraArt||{}, {'sleepy-sheep':sheepScene});
  const cards=window.PostCases=(window.PostCases||[]);
  cards.push(
    {id:'post-31',name:'落日编织',base:'#193d65',body:'#d6dde1',finish:'gloss',rim:'#273d50',cameraRim:'#a67e36',layers:[
      layer('post31-dye','靛蓝到莓红 · 落日色带',sunset),
      layer('post31-weave','交错编织肌理',crossingYarns)
    ]},
    {id:'post-41',name:'炭黑织纹与金章',base:'#161a1a',body:'#7e8988',finish:'gloss',rim:'#242a29',cameraRim:'#b8b6a9',cameraArt:'sleepy-sheep',layers:[
      layer('post41-texture','炭黑提花织纹',charcoal),
      layer('post41-inlay','哑金几何小章',inlay,150,543,28,23)
    ]},
    {id:'post-51',name:'白星透明壳',base:'transparent',body:'#c3c7c5',finish:'clear',rim:'#e0e3dc',layers:[
      layer('post51-insert','透明背板细边',insert),
      ...arrangement.map(([x,y,s,r],i)=>layer('post51-star-'+i,'浮雕白星 '+(i+1),star,x,y,s,s,r))
    ]}
  );
})();
