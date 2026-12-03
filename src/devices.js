/* Apple Developer dimensional drawings, sheet 1 (PDF page 2).
   All lengths are nominal millimetres. Camera points are measured from the
   upper left when looking at the back. Button offsets are from the top. */
(() => {
  'use strict';
  const drawings = 'https://developer.apple.com/download/files/accessories/dimensional-drawings/';
  const proCameraCornerRadius = 6.25;
  const controls = (offsets, lengths, widths) => offsets.map((top, index) => ({
    name:['操作按钮','音量加','音量减','侧边按钮','相机控制'][index],
    // +Z points out of the back. Looking at the upright screen, left is +X.
    normalX:index < 3 ? 1 : -1,
    top,
    length:lengths[index],
    width:widths[index],
    protrusion:index === 4 ? 0 : .45,
    camera:index === 4
  }));
  const regular = (offsets, cameraWidth=3.03, sideLength=17.70, width=2.66) =>
    controls(offsets,[6.90,11.20,11.20,sideLength,17.10],[width,width,width,width,cameraWidth]);
  const sensor = (type,x,y,diameter) => ({type,x,y,diameter});
  const proBack = (width,flashX,is18,max) => ({
    // The preview uses a rounded rectangle within the estimated plateau envelope.
    // The optical centres, diameters and rises below use the dimension callouts.
    plateau:[
      is18 ? (max?4.9:5.1) : 4.0,
      is18 ? (max?4.9:5.1) : 4.0,
      width-(is18?(max?9.8:10.2):8.0),
      is18?(max?38.2:37.8):40.0,
      proCameraCornerRadius
    ],
    plateauRise:is18?2.78:2.55,
    glassRise:is18?4.89:4.43,
    lenses:[[14.37,14.37],[14.37,33.61],[is18?32.49:32.36,23.99]].map(([x,y])=>[x,y,is18?16.58:16.20]),
    sensors:[sensor('flash',flashX,13.82,is18?6.90:6.80),
      sensor('mic',flashX,23.99,is18||max?1.15:1.05),
      sensor('lidar',flashX,34.16,is18?6.90:6.65)]
  });
  const pro = (series,max) => {
    const is18=series==='18',width=max?77.98:71.85;
    return {
      width,height:max?163.43:150.01,depth:8.75,corner:is18?13:13.2,
      ...(is18?{displayInches:max?6.9:6.3,
        rearMark:{x:max?39.10:36.03,y:max?97.51:91.20,width:16.32,height:20.04}}:{}),
      display:[max?(is18?72.86:72.88):66.57,max?158.31:144.73],
      island:[20.76,max?7.91:7.99,6.07],
      buttons:regular([34.28,48.43,62.63,55.53,max?111.82:98.40],max&&!is18?3.13:3.03),
      back:proBack(width,max?64.16:is18?58.03:59.03,is18,max),
      pro:true
    };
  };
  const seriesModels = {
    '17':{
      '数字版':{
        name:'iPhone 17',slug:'iphone-17',width:71.45,height:149.61,depth:7.95,corner:12.7,
        display:[66.57,144.79],island:[20.74,7.79,6.07],
        buttons:regular([34.08,48.23,62.43,55.32,98.20]),
        back:{plateau:[1.18,1.34,24.88,42.28,12.44],plateauRise:1.78,glassRise:3.45,
          lenses:[[13.62,13.62,16.00],[13.62,31.34,16.00]],
          sensors:[sensor('flash',30.41,22.48,6.28),sensor('mic',20.54,22.48,1.00)]}
      },
      'Pro':pro('17',false),
      'Pro Max':pro('17',true),
      'e':{
        name:'iPhone 17e',slug:'iphone-17e',width:71.52,height:146.71,depth:7.80,corner:17,
        display:[64.58,139.77],notch:[26.79,5.58],
        buttons:controls([31.28,45.43,59.63,52.53],[7.54,11.64,11.64,18.34],[3.31,3.31,3.31,3.31]),
        back:{plateau:null,plateauRise:0,glassRise:1.68,lenses:[[13.32,13.32,14.97]],
          sensors:[sensor('flash',29.68,13.32,3.75),sensor('mic',24.30,13.32,1.30)]}
      },
      'Air':{
        name:'iPhone Air',slug:'iphone-air',width:74.70,height:156.18,depth:5.64,corner:13.3,
        display:[69.55,151.03],island:[20.76,8.92,6.07],
        buttons:regular([34.08,48.23,62.43,55.33,104.77],2.53,17.80,2.35),
        back:{plateau:[4.77,4.52,65.13,23.52,11.76],plateauRise:3.03,glassRise:5.68,
          lenses:[[16.29,16.29,15.82]],
          sensors:[sensor('mic',51.34,16.29,2.30),sensor('flash',58.42,16.29,6.30)]}
      }
    },
    '18':{'Pro':pro('18',false),'Pro Max':pro('18',true)}
  };
  for(const [series,models] of Object.entries(seriesModels)){
    for(const [variant,model] of Object.entries(models)){
      model.name ||= 'iPhone '+series+' '+variant;
      model.slug ||= 'iphone-'+series+'-'+variant.toLowerCase().replace(' ','-');
      model.drawing=drawings+model.slug+'.pdf#page=2';
    }
  }
  function resolve(state) {
    const series=String(state?.series);
    const variant=state?.variant;
    if(Object.hasOwn(seriesModels,series)&&Object.hasOwn(seriesModels[series],variant))return {series,variant};
    // Older drafts accepted hypothetical Plus and standard iPhone 18 models.
    if(series==='17'&&variant==='Plus')return {series:'17',variant:'Air'};
    if(series==='18'&&variant==='Plus')return {series:'18',variant:'Pro Max'};
    if(series==='18'&&variant==='数字版')return {series:'17',variant:'数字版'};
    return null;
  }
  function get(state) {
    const model=resolve(state)||{series:'17',variant:'Pro'};
    return seriesModels[model.series][model.variant];
  }
  window.CaseDevices={resolve,get,variants:series=>Object.keys(seriesModels[series]||{})};
})();
