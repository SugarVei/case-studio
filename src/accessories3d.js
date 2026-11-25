/* Removable charms visible in archive photos 06 and 17. Coordinates match the shell mesh. */
window.CaseAccessoryMeshes = (T,state) => {
  if(!['block','cord'].includes(state.charm))return null;
  const group=new T.Group();group.name=state.charm==='block'?'Colour-block keychain':'Two-colour cord end';
  const finish=(color,metalness=0,roughness=.48)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const put=(geo,material,x,y,z,name,parent=group)=>{
    const mesh=new T.Mesh(geo,material);mesh.position.set(x,y,z);mesh.name=name;parent.add(mesh);return mesh;
  };
  function loop(name,x,y,z,r,tube,mat,sx=1,sy=1,turn=0,tilt=.08){
    const mesh=put(new T.TorusGeometry(r,tube,8,48),mat,x,y,z,name);
    mesh.scale.set(sx,sy,1);mesh.rotation.set(.08,tilt,turn);return mesh;
  }
  const gold=finish('#c4a86c',.72,.29),clasp=finish('#353c34',.28,.63);
  if(state.charm==='block'){
    const tab=put(new T.BoxGeometry(28,30,7),clasp,0,-317,1,'Lanyard anchor');tab.rotation.z=-.08;
    loop('Anchor eye',-2,-330,2,12,2.9,clasp,1.15,.67);
    loop('Split key ring',-33,-341,3,33,2.5,gold,.99,1,-.06);
    for(let i=0;i<6;i++){
      loop('Chain link '+(i+1),-66-i*9,-336+i*3,3+i*.14,5,1.6,gold,1.34,.79,-.36,i%2?.85:0);
    }
    const block=new T.Group();block.name='Ochre and pink block';block.position.set(-157,-306,5);block.rotation.set(.12,-.13,-.12);group.add(block);
    const ochre=finish('#ba680f',.04,.38),pink=finish('#fa61a4',.01,.45);
    put(new T.BoxGeometry(75,43,21),ochre,0,0,0,'Ochre charm',block);
    put(new T.BoxGeometry(24,43.7,21.6),pink,0,0,0,'Pink band',block);
    for(const y of [-9,9]){const lug=put(new T.CylinderGeometry(5,5,4,16),ochre,39,y,0,'Block lug',block);lug.rotation.z=-Math.PI/2;}
  }else{
    const red=finish('#ba2d38',.22,.38),sea=finish('#17a99c',.02,.68);
    const tab=put(new T.BoxGeometry(25,18,5),finish('#d2c9a6',.04,.52),-2,-311,1,'Cord tab');tab.rotation.z=-.14;
    loop('Scarlet attachment ring',-13,-338,3,28,3.6,red);
    loop('Turquoise cord loop',-42,-350,3,14,4.6,sea,1.4,.48,.16,.25);
    loop('Turquoise knot',-63,-355,5,7,5,sea,.88,.78,-.5,.5);
    loop('Scarlet cord end',-79,-359,3,14,4,red,1.2,.43,-.16,.3);
  }
  return group;
};
