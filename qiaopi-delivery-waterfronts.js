/* Waterfront types use archival references from URA, Museum Siam, the
   Philippine National Archives, George Town World Heritage Inc. and Port Klang. */
const qiaopiArrivalPier={x:0,z:-4.6,length:12};

function qiaopiOffshoreBeacon(style){
  if(style==='china') return {x:13.7,z:-4.2,height:5.9};
  if(style==='manila') return {x:-13.7,z:-4.2,height:4.6};
  if(['klang','haiphong','songwat'].includes(style)) return {x:13.7,z:-3.5,height:4.9};
  return null;
}

function createQiaopiWaterfronts(T,grit,timber,coastTexture=()=>grit){
  const box=new T.BoxGeometry();
  const post=new T.CylinderGeometry(1,1,1,12);
  const tower=new T.CylinderGeometry(.72,1,1,20);
  const ridge=new T.CylinderGeometry(1,1,1,8).rotateX(Math.PI/2);
  const tileRib=new T.CylinderGeometry(1,1,1,6,1,true).rotateX(Math.PI/2);
  const crossRib=tileRib.clone().rotateY(Math.PI/2);
  const archShape=new T.Shape();
  archShape.moveTo(-.5,0);
  archShape.lineTo(.5,0);
  archShape.lineTo(.5,.60);
  archShape.absarc(0,.60,.5,0,Math.PI,false);
  archShape.lineTo(-.5,0);
  const arch=new T.ExtrudeGeometry(archShape,{depth:.1,bevelEnabled:false});
  const gable=new T.Shape().moveTo(-.5,0).lineTo(.5,0).lineTo(0,1).lineTo(-.5,0);
  const roof=new T.ExtrudeGeometry(gable,{depth:1,bevelEnabled:false}).translate(0,0,-.5);
  const material=(color,texture=grit)=>new T.MeshStandardMaterial({color,map:texture,bumpMap:texture,bumpScale:.09,roughness:.93});
  const plaster=coastTexture('harbor-plaster'), masonry=coastTexture('harbor-masonry'), clay=coastTexture('harbor-clay-tiles');
  function facade(color,texture){
    const surface=new T.MeshStandardMaterial({color,map:texture,bumpMap:texture,bumpScale:.042,roughness:.95});
    surface.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        #ifdef USE_INSTANCING
          vec3 dimensions=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vec2 repetitions=mix(dimensions.xy,dimensions.zy,abs(normal.x));
          repetitions.y=mix(repetitions.y,dimensions.z,abs(normal.y));
          vMapUv *= repetitions * .66;
          vBumpMapUv *= repetitions * .66;
        #endif
      `);
    };
    return surface;
  }
  const wood=material(0x69523a,timber), board=material(0x997751,timber), beams=material(0x574735,timber);
  const trim=facade(0xefe3cc,plaster), stone=facade(0x9f9f91,masonry), dark=material(0x2e2b25);
  const zinc=material(0x77796d), tile=material(0xb39881,clay), greyTile=material(0x8d969a,clay);
  tile.bumpScale=greyTile.bumpScale=.053;
  const brick=facade(0xb2917c,masonry), paint=material(0x8b9180), cloth=material(0x9e7f50,timber);
  const walls=[0xdeccb1,0xf3e6cc,0xd9cab0,0xc7cbbb,0xdfc5a9,0xd7d0bb].map(color=>facade(color,plaster));
  const hull=new T.SphereGeometry(1,28,12,0,2*Math.PI,Math.PI*.43,Math.PI*.57);
  const boatWood=material(0x534535,timber), gunwale=material(0x37342b,timber);
  const crateWood=material(0xa38258,timber);
  const hawser=material(0x6d583f,timber);
  const foundation=new T.CylinderGeometry(.77,1,1,14);
  const lantern=new T.MeshStandardMaterial({color:0xf3cb8a,emissive:0xc88435,emissiveIntensity:.48});
  const cache=new Map();

  return function build(style,period){
    const key=style+'-'+period;
    if(cache.has(key)) return cache.get(key);
    const group=new T.Group();
    group.name=style+'-waterfront';
    const batches=new Map();
    function add(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      const key=geo.id+':'+(Array.isArray(mat)?mat.map(face=>face.id).join(':'):mat.id);
      if(!batches.has(key)) batches.set(key,{geo,mat,instances:[]});
      batches.get(key).instances.push([x,y,z,w,h,d,rx,ry,rz]);
    }
    function block(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      add(box,mat,x,y,z,w,h,d,rx,ry,rz);
    }
    function piling(x,z,top,weight=.19){
      add(post,wood,x,(top-.45)*.5,z,weight,top+.45,weight);
    }
    function walkDeck(x,z,w,len,level){
      block(beams,x,level-.22,z,w,.30,len);
      const rows=Math.ceil(len/.43), step=len/rows;
      for(let row=0;row<rows;row++){
        const zz=z-len*.5+(row+.5)*step;
        block(row%5===0?wood:board,x,level,zz,w,.10,step-.023);
      }
      for(let p=z-len*.5+.5;p<z+len*.5;p+=2.8){
        for(const side of [-1,1]) piling(x+side*w*.42,p,level+.33);
      }
      return level+.05;
    }
    function stackCargo(x,z,deck,cols,rows){
      for(let row=0;row<rows;row++) for(let col=0;col<cols;col++){
        const xx=x+(col-(cols-1)*.5)*.72, zz=z+row*.70;
        const height=(row+col)%3===0 ? .46 : .34;
        block(crateWood,xx,deck+height*.5,zz,.54,height,.51,0,(col-row)*.035);
        for(const end of [-1,1]){
          block(wood,xx+end*.20,deck+height*.51,zz,.048,height+.018,.52);
        }
        if((col+2*row)%5===1) block(crateWood,xx,deck+height+.165,zz,.40,.33,.38,0,-.08);
      }
    }
    function roofTiles(x,base,z,w,d,rise,mat,frontEave=false,gableWall=beams){
      const roofMaterials=[gableWall,mat];
      const span=frontEave?d:w, length=frontEave?w:d;
      const tilt=Math.atan2(rise,span*.5);
      const slope=Math.hypot(span*.5,rise);
      if(frontEave){
        add(roof,roofMaterials,x,base,z,d,rise,w,0,Math.PI/2);
      }else{
        add(roof,roofMaterials,x,base,z,w,rise,d);
      }
      add(ridge,mat,x,base+rise+.028,z,.11,.11,length,0,frontEave?Math.PI/2:0);
      const step=length/Math.max(7,Math.round(length/.25));
      const rib=mat===zinc?.033:.063;
      for(const side of [-1,1]){
        if(frontEave) block(beams,x,base-.035,z+side*d*.489,w,.12,.12);
        else block(beams,x+side*w*.489,base-.035,z,.12,.12,d);
        for(let k=step/2;k<length;k+=step){
          if(frontEave){
            add(tileRib,mat,x-w*.5+k,base+rise*.5+.04,z+side*d*.25,rib,rib*.63,slope+.04,side*tilt);
          }else{
            add(crossRib,mat,x+side*w*.25,base+rise*.5+.04,z-d*.5+k,slope+.04,rib*.63,rib,0,0,-side*tilt);
          }
        }
      }
    }
    function cargoBoat(x,z,len){
      add(hull,boatWood,x,.47,z,len*.5,1,1.1);
      add(post,gunwale,x,.66,z,len*.48,.13,1.0);
      block(board,x,.76,z,len*.62,.08,1.09);
      for(let i=-1;i<=1;i++){
        block(cloth,x+i*.48,.93,z+.17,.42,.27,.45,0,i*.31);
      }
      block(wood,x+len*.22,.98,z-.18,.62,.18,.71);
    }
    function moor(x,z,yaw,pierX,pierZ,deck){
      const boat=build('moored',period).clone();
      boat.position.set(x,0,z);
      boat.rotation.y=yaw;
      group.add(boat);
      for(const end of [-1,1]){
        const offset=end*1.76;
        const boatTie=new T.Vector3(x+Math.cos(yaw)*offset,.72,z-Math.sin(yaw)*offset);
        const pierTie=new T.Vector3(pierX+Math.cos(yaw)*offset*.79,deck+.19,pierZ-Math.sin(yaw)*offset*.79);
        const sag=boatTie.clone().lerp(pierTie,.50);
        sag.y-=.10;
        piling(pierTie.x,pierTie.z,pierTie.y+.06,.11);
        const line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([boatTie,sag,pierTie]),10,.016,5),hawser);
        group.add(line);
      }
    }
    function window(x,y,z,width,height,shutters,arched=false,side=1){
      block(trim,x,y+height*.5,z,width+.13,height+.14,.10);
      if(arched) add(arch,dark,x,y,z-.085,width,height/1.1,.32);
      else block(dark,x,y+height*.5,z-.052,width,height,.095);
      for(const offset of [-1,1]){
        block(shutters,x+offset*width*.34,y+height*.5,z-.12,width*.19,height*.92,.085);
        for(let j=1;j<=4;j++){
          block(beams,x+offset*width*.34,y+height*j/5,z-.17,width*.162,.022,.025);
        }
      }
      block(trim,x,y-.055,z-.065,width+.23,.085,.21);
      if(side===2) for(let j=1;j<=3;j++){
        block(trim,x+(j-2)*width*.22,y+height*.52,z-.16,.025,height,.035);
      }
    }
    function shed(x,z,w,h,d,wall,roofMat,base,doors=2){
      block(wall,x,base+h*.5,z,w,h,d);
      const face=z-d*.5-.04;
      block(stone,x,base+.19,face,w,.38,.17);
      roofTiles(x,base+h,z,w+.54,d+.54,h*.29,roofMat,false,wall);
      for(let i=0;i<doors;i++){
        const xx=x+(i-(doors-1)/2)*w/doors;
        block(trim,xx,base+h*.34,face,1.43,h*.74,.10);
        block(wood,xx,base+h*.33,face-.07,1.25,h*.65,.09);
        for(let j=0;j<4;j++) block(beams,xx+(j-1.5)*.28,base+h*.33,face-.125,.029,h*.63,.05);
        block(wood,xx,base+h*.77,face-.17,1.62,.08,.46,.13);
      }
      for(const side of [-1,1]){
        const edge=x+side*(w*.5+.065);
        block(stone,edge,base+.18,z,.19,.36,d+.05);
        for(let j=-1;j<=1;j++) block(beams,edge,base+h*.62,z+j*d*.26,.11,h*.23,.51);
      }
    }
    function streetHouse(x,z,w,d,floors,wall,roofMat,base,style,flat){
      const face=z-d*.5;
      const upper=!['manila','bangkok'].includes(style)?wall:board;
      const arcaded=style==='rangoon';
      const floorHeight=1.76, streetFloor=1.94;
      const height=streetFloor+(floors-1)*floorHeight;
      block(arcaded?stone:wall,x,base+streetFloor*.5,z+.48,w,streetFloor,d-.96);
      const bays=arcaded?3:2;
      for(let j=0;j<bays;j++){
        const xx=x+(j-(bays-1)*.5)*(w/bays);
        const door=w/bays*.62;
        block(arcaded?dark:wood,xx,base+.82,face+.45,door,1.56,.15);
        if(!arcaded){
          block(beams,xx,base+.75,face+.34,door*.72,1.07,.085);
          for(let k=0;k<5;k++) block(board,xx+(k-2)*door*.121,base+.72,face+.285,door*.043,1.1,.034);
          for(const side of [-1,1]) block(trim,xx+side*door*.53,base+.83,face+.24,.09,1.62,.20);
          block(wood,xx,base+1.67,face+.13,door+.19,.12,.45);
        }
        if(arcaded) add(arch,trim,xx,base+1.12,face-.05,w/bays*.92,.59,1.6);
      }
      for(const side of [-1,1]){
        const xx=x+side*(w/2-.14);
        block(trim,xx,base+.94,face-.06,.25,1.88,.35);
        block(trim,xx,base+1.82,face-.06,.38,.16,.44);
      }
      for(let i=1;i<floors;i++){
        const sill=base+streetFloor+(i-1)*floorHeight;
        block(upper,x,sill+floorHeight*.5,z,w,floorHeight,d);
        block(trim,x,sill+.075,face-.09,w+.11,.15,.25);
        for(let j=0;j<bays;j++){
          const xx=x+(j-(bays-1)*.5)*(w/bays);
          window(xx,sill+.36,face-.08,bays===3?.84:1.08,1.04,
            style==='singapore'?paint:wood,arcaded,style==='manila'?2:1);
        }
      }
      if(flat){
        block(stone,x,base+height+.09,z,w+.22,.18,d+.22);
        for(const side of [-1,1]){
          block(trim,x,base+height+.34,z+side*d*.49,w+.21,.31,.15);
          block(wall,x+side*w*.49,base+height+.33,z,.15,.31,d);
        }
      }else roofTiles(x,base+height,z,w+.16,d+.42,style==='manila'?1.35:.9,roofMat,style==='singapore',upper);
    }
    function lighthouse(x,z,base,height){
      add(foundation,stone,x,base-1.06,z,1.97,2.16,1.97);
      add(post,stone,x,base-.09,z,1.57,.29,1.57);
      add(post,stone,x,base+.17,z,1.20,.36,1.20);
      add(tower,trim,x,base+height*.5,z,.88,height,.88);
      add(tower,brick,x,base+height*.52,z,.825,.66,.825);
      add(post,stone,x,base+height,z,.98,.23,.98);
      add(post,lantern,x,base+height+.57,z,.59,.89,.59);
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4;
        add(post,beams,x+.61*Math.cos(angle),base+height+.56,z+.61*Math.sin(angle),.039,.92,.039);
      }
      add(tower,greyTile,x,base+height+1.1,z,.77,.38,.77);
      add(post,beams,x,base+height+1.35,z,.053,.29,.053);
      block(dark,x,base+.65,z-.79,.40,1.25,.14);
    }

    const wet=style==='penang' || style==='bangkok';
    const warehouse=style==='klang' || style==='haiphong' || style==='songwat';
    if(style==='moored'){
      cargoBoat(0,0,4.55);
    }else if(style==='launch'){
      cargoBoat(0,0,5.2);
      if(period===0){
        add(post,wood,.62,1.93,0,.041,2.55,.041);
        block(cloth,.09,2.25,.09,1.42,1.48,.045,0,.12,-.18);
      }else{
        block(wood,.3,1.1,0,1.75,.56,1.36);
        roofTiles(.3,1.43,0,1.89,1.49,.24,period===2?zinc:greyTile);
        add(post,wood,-1.15,1.88,0,.058,2.10,.058);
      }
    }else if(style==='village'){
      for(const [x,z,w,h,d,wall,tiles] of [
        [-6.5,4.3,4.6,2.55,3.6,walls[0],greyTile],
        [.4,4.3,5.2,2.2,3.6,walls[2],greyTile],
        [7.2,6.1,5.7,1.93,4.4,walls[1],tile]
      ]){
        block(stone,x,.40,z,w+.15,.48,d+.12);
        shed(x,z,w,h,d,wall,tiles,.64,1);
      }
      block(stone,-1.25,3.7,4.3,.44,1.6,.50);
      const deck=walkDeck(.4,.4,2.6,5.2,.57);
      stackCargo(.15,.57,deck,2,2);
      moor(2.91,-.15,Math.PI/2,1.56,-.15,deck);
    }else if(wet){
      const deck=walkDeck(0,1,3.3,19,.88);
      for(const side of [-1,1]) walkDeck(side*7,5,3.1,13,.88);
      walkDeck(0,8.5,25,2.8,.88);
      const houses=style==='penang'?7:5;
      for(let j=0;j<houses;j++){
        const x=(j-(houses-1)/2)*3.75,z=3.8+(j%3)*2.8;
        const w=2.75+(j%3)*.23;
        shed(x,z,w,1.58+(j%2)*.24,4.0,j%2?board:wood,style==='penang'?zinc:greyTile,1.05,1);
        for(const sx of [-1,1]) for(const sz of [-1,1]) piling(x+sx*w*.41,z+sz*1.6,1.14,.14);
      }
      stackCargo(-.27,-2.1,deck,3,3);
      moor(2.88,-3.7,Math.PI/2,1.49,-3.7,deck);
    }else{
      const wharfWidth=style==='singapore'?34:31;
      const level=style==='china'?.94:1.18;
      block(stone,0,level*.29,4.6,wharfWidth,level*1.05,7.8);
      block(stone,0,level-.13,4.6,wharfWidth,.26,7.8);
      for(let j=0;j<4;j++) for(let i=0;i<32;i++){
        const x=(i-15.5+(j%2)*.5)*.90;
        block((i+j)%5===0?stone:trim,x,j*.23+.01,.70,.86,.212,.33);
      }
      if(style==='singapore'){
        moor(-7,-.62,0,-7,.96,level);
        moor(6.4,-.62,Math.PI,6.4,.96,level);
      }else{
        const {x,z,length}=qiaopiArrivalPier;
        const deck=walkDeck(x,z,4,length,level-.055);
        stackCargo(-.63,-4.5,deck,2,3);
        moor(3.23,-4.6,Math.PI/2,1.84,-4.6,deck);
      }
      stackCargo(-6.5,1.45,level,3,2);
      const base=level+.06;
      if(warehouse){
        for(let i=0;i<3;i++){
          shed((i-1)*9.25,6.8+i%2,8,style==='haiphong'?3.03:3.56,5.9,
            style==='songwat'?walls[i+1]:i%2?brick:walls[0],i%2?tile:zinc,base,3);
        }
        if(style==='klang'){
          for(const x of [-.62,.62]) block(zinc,x,.16,-4.5,.083,.075,12);
          for(let z=-10;z<1.2;z+=.46) block(wood,0,.10,z,1.83,.054,.17);
          add(post,wood,-10.3,3.0,1.8,.14,5.0,.14);
          block(zinc,-10.3,5.1,.58,.11,.11,2.6,-.46);
        }
      }else if(style==='china'){
        for(let i=0;i<5;i++){
          const x=(i-2)*5.4,z=6.7+(i%2)*.75;
          if(i===1 || i===3) streetHouse(x,z,4.32,4.9,2,walls[5],greyTile,base,'china',false);
          else shed(x,z,4.45,2.35+i%2*.25,4.9,walls[5],greyTile,base,2);
        }
      }else{
        const singapore=style==='singapore', rangoon=style==='rangoon';
        const count=singapore?7:5,w=singapore?4.26:5.15;
        const floors=singapore?[2,3,2,1,2,3,2]:rangoon?[2,1,3,2,3]:[1,2,2,3,1];
        for(let i=0;i<count;i++){
          const x=(i-(count-1)/2)*w,z=6.2+Math.sin(i*1.8)*.55,d=5.25;
          streetHouse(x,z,w-.30,d,floors[i],rangoon?brick:walls[i%walls.length],tile,base,style,
            (rangoon&&i!==1) || (singapore&&i===3));
        }
      }
      const beacon=qiaopiOffshoreBeacon(style);
      if(beacon) lighthouse(beacon.x,beacon.z,.52,beacon.height);
    }
    const pose=new T.Object3D();
    for(const {geo,mat,instances} of batches.values()){
      const mesh=new T.InstancedMesh(geo,mat,instances.length);
      if(mat===crateWood) mesh.name='wharf-crates';
      if(geo===foundation) mesh.name='offshore-lighthouse-foundation';
      instances.forEach(([x,y,z,w,h,d,rx,ry,rz],index)=>{
        pose.position.set(x,y,z); pose.scale.set(w,h,d); pose.rotation.set(rx,ry,rz); pose.updateMatrix();
        mesh.setMatrixAt(index,pose.matrix);
      });
      group.add(mesh);
    }
    cache.set(key,group);
    return group;
  };
}

