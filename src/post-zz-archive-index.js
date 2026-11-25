/* Source photograph indices from the supplied archive. Existing template IDs stay stable for saved drafts. */
(() => {
  const legacySources={'post-11':11,'post-21':12,'post-31':15,'post-41':16,'post-42':17,'post-51':18,'post-52':19};
  const physicalParts={
    'post11-ring':{kind:'ring',color:'#936c4a',depth:5,band:.25,hinge:true},
    'post42-stand':{kind:'plate',color:'#787970',depth:5},
    'post42-ring':{kind:'ring',color:'#575950',depth:6,band:.21,hinge:true},
    'post52-ring':{kind:'ring',color:'#f1f1ec',depth:2,band:.16},
    'post52-bar':{kind:'plate',color:'#f1f1ec',depth:2},
  };
  const models=window.PostCases||[];
  for(const model of models){
    const n=legacySources[model.id] || Number(model.id.slice(4));
    model.sourcePhotos=n===13?[13,14]:[n];
    if(n===17)model.charm='block';
    if(n===6)model.charm='cord';
    if(n===19&&!model.cameraLayout)model.cameraLayout='individual';
    for(const layer of model.layers){
      if(physicalParts[layer.id])layer.solid={...physicalParts[layer.id],faceArt:true};
    }
  }
  const byId=new Map(models.map(m=>[m.id,m]));
  /* Restore physical information for prior editable drafts without restoring deleted layers. */
  window.CaseArchive={
    get:id=>byId.get(id),
    upgrade(state){
      const project=state.archiveTemplateId || state.layers?.find(l=>byId.has(l.templateId))?.templateId;
      const model=byId.get(project);
      if(!model)return state;
      const updated={...state,archiveTemplateId:project};
      for(const key of ['cameraLayout','cameraCoverColor','cameraScaleY','charm']) {
        if(updated[key]===undefined && model[key]!==undefined)updated[key]=model[key];
      }
      updated.layers=state.layers.map(layer=>{
        if(layer.solid || layer.templateId!==project)return layer;
        const original=model.layers.find(l=>l.name===layer.name && l.type===layer.type);
        return original?.solid?{...layer,solid:{...original.solid}}:layer;
      });
      return updated;
    }
  };
})();
