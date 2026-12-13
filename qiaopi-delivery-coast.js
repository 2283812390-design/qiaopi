const qiaopiSeaDistance=660;
const qiaopiSeaFrequencies=Array.from({length:5},(_,i)=>Math.PI*(i+1));
const qiaopiSeaBendStart=.845;
function qiaopiSeaRouteX(p,curve,berth){
  const openWater=curve.reduce((x,weight,i)=>x+weight*Math.sin(p*qiaopiSeaFrequencies[i]),0);
  if(!berth) return openWater;
  const along=p*qiaopiSeaDistance;
  const merge=Math.max(0,Math.min(1,(along-qiaopiSeaBendStart*qiaopiSeaDistance)/(berth.along-qiaopiSeaBendStart*qiaopiSeaDistance)));
  const approach=Math.max(0,Math.min(1,1+(along-berth.along)/22));
  const quay=berth.x-10*(1-approach*approach*(3-2*approach));
  return openWater+(quay-openWater)*merge*merge*(3-2*merge);
}
const qiaopiSeaHeading=(p,curve)=>-Math.atan(curve.reduce((dx,weight,i)=>
  dx+weight*qiaopiSeaFrequencies[i]*Math.cos(p*qiaopiSeaFrequencies[i]),0)/qiaopiSeaDistance);
const qiaopiHullWidth=[1.33,1.84,2.40];

function qiaopiHullOutline(stations){
  const points=[...stations,...stations.map(([x,z])=>[-x,z])].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const edge=sequence=>{
    const line=[];
    for(const point of sequence){
      while(line.length>=2){
        const [x,z]=line.at(-2), [nx,nz]=line.at(-1);
        if((nx-x)*(point[1]-z)-(nz-z)*(point[0]-x)>0) break;
        line.pop();
      }
      line.push(point);
    }
    line.pop();
    return line;
  };
  return [...edge(points),...edge(points.reverse())];
}

function qiaopiTurnHull(points,x,z,yaw){
  const cos=Math.cos(yaw), sin=Math.sin(yaw);
  return points.map(([px,pz])=>[x+px*cos+pz*sin,z+pz*cos-px*sin]);
}

function qiaopiHullContact(a,b){
  let depth=Infinity, normalX=0, normalZ=0;
  for(const hull of [a,b]){
    for(let i=0;i<hull.length;i++){
      const [x,z]=hull[i], [nextX,nextZ]=hull[(i+1)%hull.length];
      const length=Math.hypot(nextX-x,nextZ-z);
      if(length<.0001) continue;
      const nx=(nextZ-z)/length, nz=(x-nextX)/length;
      let minA=Infinity, maxA=-Infinity, minB=Infinity, maxB=-Infinity;
      for(const [px,pz] of a){
        const value=px*nx+pz*nz;
        minA=Math.min(minA,value);
        maxA=Math.max(maxA,value);
      }
      for(const [px,pz] of b){
        const value=px*nx+pz*nz;
        minB=Math.min(minB,value);
        maxB=Math.max(maxB,value);
      }
      const negative=maxA-minB, positive=maxB-minA;
      if(negative<=0 || positive<=0) return null;
      if(Math.min(negative,positive)<depth){
        depth=Math.min(negative,positive);
        const sign=positive<negative?1:-1;
        normalX=nx*sign;
        normalZ=nz*sign;
      }
    }
  }
  return {x:normalX*(depth+.018),z:normalZ*(depth+.018)};
}
const qiaopiTrafficReaches=[
  [17,178,-1,.90], [34,183,1,2.05], [190,350,-1,1.80], [198,363,1,.83],
  [366,524,-1,2.65], [381,540,1,1.27], [539,625,-1,.42], [555,633,1,2.10]
];
// Local channel bends keep similar long-distance routes distinct at driving scale.
const qiaopiChannelBends={
  1890:[-17,9,11], 1900:[12,-21,5], 1910:[6,14,-10], 1920:[-27,-11,7],
  1930:[25,21,-5], 1938:[-8,-18,-12],
  'kuala-lumpur-1930':[13,-8,10], 'penang-1938':[-22,15,8]
};

function qiaopiNavigableCurve(chart){
  const first=chart.waypoints[0];
  if(!first) return {curve:[0,36,0,-24,9],transitAt:null};
  const longitudeScale=Math.cos((first[1]+chart.point[1])*Math.PI/360);
  const finalX=(chart.point[0]-first[0])*longitudeScale;
  const finalY=chart.point[1]-first[1];
  const direct=Math.hypot(finalX,finalY)||1;
  let length=0, prevX=0, prevY=0, transit=null, nearest=Infinity;
  const trace=chart.waypoints.map(([lon,lat])=>{
    const x=(lon-first[0])*longitudeScale, y=lat-first[1];
    length+=Math.hypot(x-prevX,y-prevY);
    prevX=x;
    prevY=y;
    const singapore=(lon-103.83)**2+(lat-1.20)**2;
    if(lon>103.5 && lon<104.45 && lat>1 && lat<1.5 && singapore<nearest){
      transit=length;
      nearest=singapore;
    }
    return {along:length, cross:(x*finalY-y*finalX)/direct};
  });
  // Compress the traced geography into a forward-running sea corridor.
  const curve=qiaopiSeaFrequencies.map(()=>0);
  const count=64;
  let segment=1;
  for(let i=0;i<count;i++){
    const p=(i+.5)/count;
    const at=p*length;
    while(segment<trace.length-1 && trace[segment].along<at) segment++;
    const a=trace[segment-1], b=trace[segment];
    const offset=a.cross+(b.cross-a.cross)*(at-a.along)/(b.along-a.along||1);
    for(const [n,frequency] of qiaopiSeaFrequencies.entries()) curve[n]+=2/count*offset*Math.sin(p*frequency);
  }
  const peak=Math.max(...Array.from({length:101},(_,i)=>Math.abs(qiaopiSeaRouteX(i/100,curve))));
  const scale=Math.min(84,48+255*peak/(length||1))/(peak||1);
  return {curve:curve.map(weight=>weight*scale),transitAt:transit===null?null:transit/length*qiaopiSeaDistance};
}
function qiaopiSeaVoyage(port,id,year){
  const profile={
    '马尼拉':['manila','帕西格河口'],
    '曼谷':year<1910 ? ['bangkok','湄南河木栈码头'] : ['songwat','嵩越路滨水商埠'],
    '新加坡':['singapore','驳船码头'],
    '海防':['haiphong','海防河港'],
    '仰光':['rangoon','滨河商埠'],
    '吉隆坡':['klang','巴生港铁路码头'],
    '槟城':['penang','乔治市姓氏桥']
  }[port] || ['manila','河口码头'];
  const chart=qiaopiSeaRoute(port,id);
  const first=chart.waypoints[0] || chart.point;
  const [east,north]=chart.point;
  const radians=Math.PI/180;
  const course=Math.atan2((east-first[0])*Math.cos((north+first[1])*.5*radians),north-first[1]);
  const {curve,transitAt}=qiaopiNavigableCurve(chart);
  qiaopiChannelBends[id]?.forEach((turn,i)=>{curve[i+2]+=turn;});
  const passesSingapore=port!=='新加坡' && transitAt!==null;
  const waterfronts={departure:profile[0],arrival:'china',village:'village',
    trade:year<1910?'bangkok':'songwat',coastal:'china',transit:passesSingapore?'singapore':null};
  const sites=qiaopiVoyageSites(curve,passesSingapore?transitAt:null).map((site,index)=>{
    const waterfront=waterfronts[site.port];
    const beacon=qiaopiOffshoreBeacon(waterfront);
    const side=Math.sign(qiaopiSeaSites[index].x);
    const lighthouse=beacon && {
      x:site.x+side*(beacon.z-site.rx*.78),
      z:site.z+(site.port==='arrival'?5:0)-side*beacon.x
    };
    return {...site,waterfront,lighthouse};
  });
  const harbor=sites.find(site=>site.port==='arrival');
  // Stop the bow just short of the south side of the timber pier.
  const along=-harbor.z-5-(year<1910?8.3:year<1930?9.6:15.4);
  const x=harbor.x-harbor.rx*.78+qiaopiArrivalPier.z-qiaopiArrivalPier.length/2+1.5;
  const berth={x,along};
  return {id:String(id),port,key:profile[0],departure:profile[1],landing:chart.name,course,curve,berth,
    transitAt,transit:passesSingapore?'新加坡 · 驳船码头':'',sites};
}

const qiaopiSeaSites=[
  {x:-34,z:-38,rx:24,rz:25,h:3.8,port:'departure'},
  {x:55,z:-107,rx:27,rz:30,h:6.5,port:'village'},
  {x:-64,z:-141,rx:35,rz:31,h:15},
  {x:58,z:-425,rx:29,rz:40,h:6.8,port:'transit'},
  {x:38,z:-qiaopiSeaDistance-5,rx:28,rz:38,h:4.5,port:'arrival'},
  {x:-112,z:-350,rx:42,rz:53,h:23},
  {x:123,z:-76,rx:37,rz:46,h:19},
  {x:149,z:-342,rx:53,rz:43,h:25},
  {x:104,z:-223,rx:29,rz:39,h:4.8,port:'trade'},
  {x:2,z:-220,rx:23,rz:31,h:13},
  {x:1,z:-414,rx:24,rz:35,h:16},
  {x:-148,z:-51,rx:45,rz:38,h:17},
  {x:15,z:115,rx:39,rz:27,h:12},
  {x:-107,z:108,rx:55,rz:40,h:22},
  {x:108,z:112,rx:35,rz:51,h:15},
  {x:220,z:-352,rx:60,rz:48,h:29},
  {x:-221,z:-338,rx:60,rz:48,h:20},
  {x:92,z:-312,rx:26,rz:39,h:12},
  {x:-109,z:-457,rx:29,rz:37,h:13,port:'village'},
  {x:86,z:-536,rx:38,rz:51,h:22},
  {x:-76,z:-555,rx:31,rz:38,h:5.8,port:'coastal'},
  {x:13,z:-178,rx:5,rz:4,reef:true},
  {x:-8,z:-309,rx:4,rz:8,reef:true},
  {x:-16,z:-374,rx:5,rz:8,reef:true},
  {x:13,z:-506,rx:5,rz:5,reef:true},
  {x:16,z:-583,rx:5,rz:6,reef:true},
  {x:56,z:-807,rx:61,rz:37,h:26},
  {x:-89,z:-825,rx:34,rz:58,h:26},
  {x:230,z:110,rx:48,rz:45,h:22},
  {x:-280,z:35,rx:55,rz:36,h:30},
  {x:-310,z:-466,rx:62,rz:82,h:39},
  {x:292,z:-677,rx:55,rz:73,h:35},
  {x:48,z:240,rx:69,rz:36,h:24},
  {x:-165,z:226,rx:57,rz:35,h:26}
];

function qiaopiVoyageSites(curve,transitAt){
  const center=along=>qiaopiSeaRouteX(Math.max(0,Math.min(1,along/qiaopiSeaDistance)),curve);
  return qiaopiSeaSites.map(site=>{
    const along=site.port==='transit' && transitAt!==null ? transitAt : -site.z;
    const base=-site.z/qiaopiSeaDistance;
    const oldCenter=base>0&&base<1 ? 36*Math.sin(base*2*Math.PI)-24*Math.sin(base*4*Math.PI)+9*Math.sin(base*6*Math.PI) : 0;
    const offset=site.x-oldCenter;
    const side=Math.sign(offset)||1;
    const rx=site.rx+9, rz=site.rz+9;
    let distance=side*center(along)+Math.abs(offset);
    // Keep a navigable buffer along the whole bend, including a look-ahead turn.
    for(let sample=-rz;sample<=rz;sample+=2){
      if(along+sample<0 || along+sample>qiaopiSeaDistance) continue;
      distance=Math.max(distance,side*center(along+sample)+rx*Math.sqrt(1-(sample/rz)**2));
    }
    return {...site,x:side*distance,z:-along};
  });
}

function qiaopiSeaOutside(x,z,radius) {
  return Math.abs(x)+radius>370 || z-radius < -910 || z+radius > 248;
}

function qiaopiSeaShallows(x,z,radius,voyage,reefsOnly=false) {
  return voyage.sites.some(({x:sx,z:sz,rx,rz,port,lighthouse,reef})=>{
    if(reefsOnly && !reef) return false;
    if(lighthouse && (x-lighthouse.x)**2+(z-lighthouse.z)**2<(radius+2)**2) return true;
    if(port==='arrival' && x+radius<sx-rx*.78 && Math.abs(z-sz-5)<24) return false;
    return ((x-sx)/(rx+radius))**2+((z-sz)/(rz+radius))**2<1;
  });
}

function qiaopiSeaWeather(progress,x){
  function blend(a,b,value){
    const p=Math.max(0,Math.min(1,(value-a)/(b-a)));
    return p*p*(3-2*p);
  }
  const offshore=.65+.35*(1-blend(90,245,Math.abs(x)));
  const wind=blend(.18,.32,progress)*(1-blend(.63,.83,progress))*offshore;
  const rain=blend(.44,.56,progress)*(1-blend(.72,.88,progress))*offshore;
  return {wind,rain,name:rain>.37?'雨天':wind>.45?'大风':'晴天'};
}

function createQiaopiSeaCoast(T,scene,grit,timber,coastTexture=()=>grit,trafficModel,hulls) {
  const coast=new T.Group();
  coast.name='delivery-islands';
  scene.add(coast);
  function makeFoliageMap(spray){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const pen=canvas.getContext('2d');
    if(!spray){
      pen.fillStyle='#acae8f';
      pen.fillRect(0,0,256,256);
    }
    const colors=['#7e856a','#a0a389','#bdc1a1','#d3d6bb','#e9e7ce'];
    let state=87;
    const paintRandom=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const patches=spray?[[130,145,68,55],[68,141,44,40],[190,134,48,43],[100,77,44,48],[156,84,41,52]]:[[128,128,0,0]];
    for(const [cx,cy,width,height] of patches){
      const count=spray?206:4300;
      for(let i=0;i<count;i++){
        const angle=paintRandom()*Math.PI*2, reach=Math.sqrt(paintRandom());
        const x=spray?cx+Math.cos(angle)*width*reach:paintRandom()*256;
        const y=spray?cy+Math.sin(angle)*height*reach:paintRandom()*256;
        const radius=(spray?3.8:1)+paintRandom()*4.5;
        pen.fillStyle=colors[Math.floor(paintRandom()*colors.length)];
        pen.globalAlpha=spray?1:.68;
        pen.beginPath();
        pen.ellipse(x,y,radius,radius*(.34+paintRandom()*.40),angle-.4,0,2*Math.PI);
        pen.fill();
      }
    }
    const map=new T.CanvasTexture(canvas);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  const groundMap=coastTexture('coast-ground'), rockMap=coastTexture('coast-rock');
  const leafMap=makeFoliageMap(false), sprayMap=makeFoliageMap(true);
  const roughGround=new T.MeshStandardMaterial({vertexColors:true,map:groundMap,roughness:1,bumpMap:groundMap,bumpScale:.23});
  roughGround.onBeforeCompile=shader=>{
    shader.uniforms.coastRock={value:rockMap};
    const varyings='varying vec3 coastPos, coastNormal;\n';
    shader.vertexShader=varyings+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n coastPos=position; coastNormal=normal;');
    shader.fragmentShader='uniform sampler2D coastRock;'+varyings+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 ground=texture2D(map,vMapUv).rgb;
      vec3 terrainNormal=abs(normalize(coastNormal));
      float steep=smoothstep(.21,.58,1.-terrainNormal.y);
      float broken=.68+.32*sin(coastPos.x*.47+coastPos.z*.41+sin(coastPos.y*1.3));
      vec2 cliffUV=vec2(coastPos.z+coastPos.x*.66,coastPos.y)*vec2(.19,.28);
      vec3 cliff=texture2D(coastRock,cliffUV).rgb;
      vec3 bank=diffuseColor.rgb*mix(vec3(1.),ground,.72);
      vec3 ledge=vec3(.24,.229,.20)*(.51+1.48*cliff);
      diffuseColor.rgb=mix(bank,ledge,steep*broken*smoothstep(.05,1.1,coastPos.y));
    `);
  };
  const leafMaterial=new T.MeshStandardMaterial({map:leafMap,bumpMap:leafMap,bumpScale:.07,roughness:1});
  const sprayMaterial=new T.MeshStandardMaterial({map:sprayMap,alphaTest:.38,alphaToCoverage:true,side:T.DoubleSide,roughness:1,emissive:0x232914,emissiveIntensity:.32});
  const sprayPlane=new T.PlaneGeometry(1,1);
  const stoneMaterial=new T.MeshStandardMaterial({color:0xb9b5aa,map:rockMap,bumpMap:rockMap,bumpScale:.17,roughness:1});
  const timberMaterial=new T.MeshStandardMaterial({color:0x786349,map:timber,roughness:.96});
  const leaf=new T.IcosahedronGeometry(1,1);
  const {position:vertices,normal:leafNormals}=leaf.attributes;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i), y=vertices.getY(i), z=vertices.getZ(i);
    const f=1+.22*Math.sin(5*x+4*z)*Math.cos(6*y-4*z)+.13*Math.cos(9*z+5*y);
    vertices.setXYZ(i,x*f,y*f,z*f);
    leafNormals.setXYZ(i,x,y,z);
  }
  const rock=new T.IcosahedronGeometry(1,2);
  const rockPoints=rock.attributes.position, rockNormals=rock.attributes.normal;
  for(let i=0;i<rockPoints.count;i++){
    const x=rockPoints.getX(i), y=rockPoints.getY(i), z=rockPoints.getZ(i);
    const grit=1+.19*Math.sin(4*x+3*y-3*z)+.11*Math.sin(8*z+4*y);
    rockPoints.setXYZ(i,x*grit,Math.max(-.4,y*grit),z*grit);
    rockNormals.setXYZ(i,x,y,z);
  }
  const branch=new T.CylinderGeometry(.075,.14,1,9);
  const palmLeaf=new T.BufferGeometry();
  const leaflets=[];
  for(let i=0;i<22;i++){
    const t=i/22,u=(i+1)/22;
    const spine=t=>.28*Math.sin(t*Math.PI)-.31*t*t;
    const span=.22*Math.sin((t*.86+.08)*Math.PI)*(1-.22*t);
    for(const side of [-1,1]){
      leaflets.push(t,spine(t),0,u,spine(u),0,t+.13,spine(t)-span*.68,side*span,
        t,spine(t),0,t+.13,spine(t)-span*.68,side*span,t+.065,spine(t)-span*.14,side*span*.55);
    }
  }
  palmLeaf.setAttribute('position',new T.Float32BufferAttribute(leaflets,3));
  palmLeaf.computeVertexNormals();
  const palmMaterial=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.98});
  const dummy=new T.Object3D();
  const axis=new T.Vector3(0,1,0);
  const segment=new T.Vector3();
  const shade=new T.Color();
  const sand=new T.Color(0xa99a83), shale=new T.Color(0x8c897c), grass=new T.Color(0x68774e);
  const ports=[], smoke=[];
  const steamMap=document.createElement('canvas');
  steamMap.width=steamMap.height=64;
  const ink=steamMap.getContext('2d');
  for(const [x,y,r] of [[24,33,21],[39,25,20],[40,39,16],[26,21,14]]){
    const vapor=ink.createRadialGradient(x,y,1,x,y,r);
    vapor.addColorStop(0,'rgba(255,255,255,.30)');
    vapor.addColorStop(1,'rgba(255,255,255,0)');
    ink.fillStyle=vapor; ink.fillRect(0,0,64,64);
  }
  const vaporMap=new T.CanvasTexture(steamMap);
  const buildPort=createQiaopiWaterfronts(T,grit,timber,coastTexture);
  let seed=613;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function crest(radius,angle,h,phase){
    const u=radius*Math.sin(angle), v=radius*Math.cos(angle);
    const rise=1-radius*radius;
    const ridge=.74+.25*Math.sin(6*u+4*v+phase)+.16*Math.cos(8*v-4*u+phase*.67);
    const terraces=.055*Math.sin(24*u-14*v+2*Math.sin(v*12+phase))*.8
      +.025*Math.sin(37*u+43*v+phase);
    return -.68+(h+.68)*(rise**1.35*ridge + rise*terraces);
  }
  function rim(angle){
    return .92+.044*Math.sin(angle*3)+.031*Math.cos(angle*7+.8)+.017*Math.cos(19*angle)+.007*Math.sin(29*angle);
  }
  for(const [i,site] of qiaopiSeaSites.entries()){
    const {x,z,rx,rz,h,port}=site;
    const island=new T.Group();
    island.position.set(x,0,z);
    coast.add(island);
    if(site.reef){
      island.name='tidal-reef';
      const rocks=new T.InstancedMesh(rock,stoneMaterial,17);
      for(let j=0;j<rocks.count;j++){
        const angle=random()*Math.PI*2, r=random()**.65;
        dummy.position.set(Math.cos(angle)*rx*.86*r,-.12+.15*random(),Math.sin(angle)*rz*.88*r);
        dummy.scale.set(.7+random()*.95,.25+random()*.73,.75+random()*.99);
        dummy.rotation.set(.12,angle,.08);
        dummy.updateMatrix();
        rocks.setMatrixAt(j,dummy.matrix);
      }
      island.add(rocks);
      continue;
    }
    const near=i<9 || Boolean(port);
    const rings=near?34:17, slices=near?124:62, phase=i*1.71;
    const harborSide=Math.sign(x);
    const harborX=-harborSide*rx*.78;
    const harborZ=port==='arrival'?5:0;
    const berthWidth=Math.min(18.4,rz*.59);
    const smooth=T.MathUtils.smoothstep;
    function harborPoint(xx,zz){
      return [harborSide*(xx-harborX),Math.abs(zz-harborZ)];
    }
    function elevation(r,angle,xx,zz){
      const natural=crest(r,angle,h,phase);
      if(!port) return natural;
      const [inland,across]=harborPoint(xx,zz);
      const shelf=-.72+1.04*smooth(inland,-.4,2.8);
      const blend=(1-smooth(across,berthWidth,berthWidth+6))
        *(1-smooth(inland,10.5,17));
      return T.MathUtils.lerp(natural,shelf,blend);
    }
    function onBerth(xx,zz,clearance){
      if(!port) return false;
      const [inland,across]=harborPoint(xx,zz);
      return inland<11.5+clearance && across<berthWidth+clearance;
    }
    const positions=[], colors=[], uv=[], indices=[];
    for(let r=0;r<=rings;r++){
      const radius=r/rings;
      for(let j=0;j<=slices;j++){
        const angle=2*Math.PI*j/slices;
        const sx=Math.sin(angle)*radius*rim(angle);
        const sz=Math.cos(angle)*radius*rim(angle);
        const y=elevation(radius,angle,sx*rx,sz*rz);
        positions.push(sx*rx,y,sz*rz);
        shade.copy(sand).lerp(shale,T.MathUtils.smoothstep(y,.15,1.7))
          .lerp(grass,T.MathUtils.smoothstep(y,1,Math.max(2.5,h*.58)));
        shade.multiplyScalar(.94+.085*Math.sin(24*sz+9*sx+phase)*Math.cos(21*sx-8*sz)+.075*Math.cos(sz*53+28*sx));
        colors.push(shade.r,shade.g,shade.b);
        uv.push(sx*rx*.27,sz*rz*.27);
        if(r>0 && j>0){
          const a=r*(slices+1)+j, b=a-slices-1;
          indices.push(a-1,b,b-1,a-1,a,b);
        }
      }
    }
    const terrain=new T.BufferGeometry();
    terrain.setAttribute('position', new T.Float32BufferAttribute(positions,3));
    terrain.setAttribute('color', new T.Float32BufferAttribute(colors,3));
    terrain.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
    terrain.setIndex(indices);
    terrain.computeVertexNormals();
    const bank=new T.Mesh(terrain,roughGround);
    bank.name='island-terrain';
    island.add(bank);

    // Reuse geometry for foliage. Vary the cluster heights, shapes and colours to
    // keep a coastline silhouette when the camera is far from the ship.
    const count=near?98:40, clumps=near?7:4, cardsPerClump=2;
    const treeCrowns=count*clumps, shrubCount=near?74:16;
    const crowns=new T.InstancedMesh(leaf,leafMaterial,treeCrowns+shrubCount);
    const trunks=new T.InstancedMesh(branch,timberMaterial,count*(near?3:1));
    const sprays=new T.InstancedMesh(sprayPlane,sprayMaterial,count*clumps*cardsPerClump);
    for(let tree=0;tree<count;){
      const angle=random()*Math.PI*2;
      const r=.12+.75*Math.sqrt(random());
      const xx=Math.sin(angle)*r*rx*rim(angle), zz=Math.cos(angle)*r*rz*rim(angle);
      if(onBerth(xx,zz,4)) continue;
      const ground=elevation(r,angle,xx,zz);
      if(ground<.30) continue;
      const size=.48+random()**1.5*2.4, slender=random()<.35;
      const crownWidth=size*(slender?.70:1.11);
      const crownHeight=size*(slender?2.15:1.67);
      dummy.rotation.set(.18*(random()-.5),angle,0);
      dummy.position.set(xx,ground+crownHeight*.42,zz);
      dummy.scale.set(size*.85,crownHeight*.92,size*.85);
      dummy.updateMatrix();
      trunks.setMatrixAt(tree*(near?3:1),dummy.matrix);
      shade.setHSL(.195+random()*.053,.29+random()*.16,.19+random()*.077);
      for(let cluster=0;cluster<clumps;cluster++){
        const spread=cluster===0?0:crownWidth*(.37+random()*.61);
        const dx=Math.sin(angle+cluster*2.39)*spread, dz=Math.cos(angle+cluster*2.39)*spread;
        const dy=crownHeight*(cluster===0?1.13:.74+random()*.31);
        dummy.position.set(xx+dx,ground+dy,zz+dz);
        dummy.rotation.set(.57*(random()-.5),angle+cluster*.8,.75*(random()-.5));
        const width=crownWidth*(cluster===0?.68:.37+random()*.33);
        const height=size*(slender?.63:.42)*(.75+random()*.40);
        const bodyScale=near?.73:.82;
        dummy.scale.set(width*bodyScale,height*bodyScale,width*bodyScale*(.80+random()*.34));
        dummy.updateMatrix();
        const n=tree*clumps+cluster;
        crowns.setMatrixAt(n,dummy.matrix);
        crowns.setColorAt(n,shade);
        for(let card=0;card<cardsPerClump;card++){
          dummy.rotation.set(-.25-cluster%3*.24,angle+cluster*2.39+card*Math.PI*.5,.07*(cluster-2));
          dummy.position.set(xx+dx,ground+dy+height*.04,zz+dz);
          dummy.scale.set(width*2.65,height*2.85,1);
          dummy.updateMatrix();
          sprays.setMatrixAt(n*cardsPerClump+card,dummy.matrix);
          sprays.setColorAt(n*cardsPerClump+card,shade);
        }
        if(near && (cluster===1 || cluster===2)){
          const fork=crownHeight*.43;
          segment.set(dx,dy-fork,dz);
          dummy.quaternion.setFromUnitVectors(axis,segment.clone().normalize());
          dummy.position.set(xx+dx*.5,ground+(fork+dy)*.5,zz+dz*.5);
          dummy.scale.set(size*.45,segment.length(),size*.45);
          dummy.updateMatrix();
          trunks.setMatrixAt(tree*3+cluster,dummy.matrix);
        }
      }
      tree++;
    }
    for(let shrub=0;shrub<shrubCount;){
      const angle=random()*Math.PI*2;
      const r=.24+random()*.63;
      const xx=Math.sin(angle)*r*rx*rim(angle), zz=Math.cos(angle)*r*rz*rim(angle);
      const ground=elevation(r,angle,xx,zz);
      if(ground<.28 || onBerth(xx,zz,2)) continue;
      const size=.22+random()**1.4*1.11;
      dummy.position.set(xx,ground+size*.16,zz);
      dummy.rotation.set(.17,angle,.12);
      dummy.scale.set(size*1.32,size*.63,size);
      dummy.updateMatrix();
      crowns.setMatrixAt(treeCrowns+shrub,dummy.matrix);
      shade.setHSL(.18+random()*.07,.26+random()*.21,.15+random()*.11);
      crowns.setColorAt(treeCrowns+shrub,shade);
      shrub++;
    }
    island.add(trunks,crowns,sprays);
    if(i<9){
      const rocks=new T.InstancedMesh(rock,stoneMaterial,83);
      for(let j=0;j<rocks.count;){
        const outcrop=j<18;
        const angle=random()*Math.PI*2, r=outcrop?.40+random()*.46:.81+random()*.17;
        const rimR=r*rim(angle);
        const xx=Math.sin(angle)*rimR*rx, zz=Math.cos(angle)*rimR*rz;
        if(onBerth(xx,zz,1.2)) continue;
        const ground=elevation(r,angle,xx,zz);
        if(outcrop && ground<.7) continue;
        dummy.position.set(xx,ground+(outcrop?-.22:0),zz);
        dummy.rotation.set(random()*.6,angle,random()*.63);
        dummy.scale.set(.27+random()**2*1.8,.15+random()*(outcrop?.87:.44),.23+random()**2*1.12);
        dummy.updateMatrix();
        rocks.setMatrixAt(j++,dummy.matrix);
      }
      island.add(rocks);
    }
    if(i===0 || i===1 || port==='transit' || i===6){
      const canopy=new T.InstancedMesh(palmLeaf,palmMaterial,96);
      const stems=new T.InstancedMesh(branch,timberMaterial,72);
      for(let tree=0;tree<12;){
        const angle=random()*Math.PI*2, r=.64+random()*.23;
        const x=Math.sin(angle)*r*rx*rim(angle), z=Math.cos(angle)*r*rz*rim(angle);
        const base=elevation(r,angle,x,z);
        if(onBerth(x,z,3) || base<.25) continue;
        const height=2.7+random()*2.4;
        const bend=.41+random()*.82;
        const lean=bend*Math.cos(angle), sweep=bend*Math.sin(angle);
        for(let segmentIndex=0;segmentIndex<6;segmentIndex++){
          const from=segmentIndex/6,to=(segmentIndex+1)/6;
          const shift=to*to-from*from;
          segment.set(lean*shift,height/6,sweep*shift);
          dummy.quaternion.setFromUnitVectors(axis,segment.clone().normalize());
          dummy.position.set(x+lean*(from*from+to*to)*.5,base+height*(from+to)*.5,z+sweep*(from*from+to*to)*.5);
          const width=1.04-.38*from;
          dummy.scale.set(width,segment.length()+.04,width);
          dummy.updateMatrix();
          stems.setMatrixAt(tree*6+segmentIndex,dummy.matrix);
        }
        for(let f=0;f<8;f++){
          const length=1.8+random()*1.38;
          dummy.position.set(x+lean,base+height,z+sweep);
          dummy.rotation.set(.12*(random()-.5),angle+f*.785,.63*(random()-.34));
          dummy.scale.set(length,length,length);
          dummy.updateMatrix();
          canopy.setMatrixAt(tree*8+f,dummy.matrix);
          shade.setHSL(.19+random()*.047,.36+random()*.18,.135+random()*.078);
          canopy.setColorAt(tree*8+f,shade);
        }
        tree++;
      }
      island.add(stems,canopy);
    }
    if(!port) continue;
    const anchor=new T.Group();
    anchor.position.set(harborX,0,harborZ);
    anchor.rotation.y=x>0?Math.PI/2:-Math.PI/2;
    island.add(anchor);
    ports.push({anchor,kind:port,model:null,launch:null,index:i});
    if(port==='village'){
      const chimney=new T.Group();
      chimney.position.set(-1.25,4,4.3);
      anchor.add(chimney);
      const sprites=Array.from({length:6},()=>{
        const puff=new T.Sprite(new T.SpriteMaterial({map:vaporMap,color:0xb6b3a8,transparent:true,depthWrite:false}));
        chimney.add(puff);
        return puff;
      });
      smoke.push(sprites);
    }
  }
  let activeRoute='';
  let activeVoyage;
  let smallBoats=[];
  const traffic=new T.Group();
  traffic.name='route-traffic';
  coast.add(traffic);
  const harborHulls=[4.55,5.2].map(length=>{
    const half=length*.5;
    return qiaopiHullOutline([[.10,-half],[.82,-half*.77],[1.1,0],[.82,half*.77],[.10,half]]);
  });
  let trafficAt;
  function moveBoats(time,still,viewerX,viewerZ){
    const pose=smallBoats.every(craft=>craft.positionTime===time && craft.still===still);
    if(pose) return;
    trafficAt=time;
    smallBoats.forEach(craft=>{
      const {boat,moving,index,baseX,baseZ,offsetX,offsetZ,route,type,site}=craft;
      craft.positionTime=time;
      craft.still=still;
      if(route){
          const [start,end,flank,seed]=route;
          const reach=(end-start)*.5;
          const phase=seed+(still?0:time*(3.6+type*.58)/reach);
          const along=start+reach*(1-Math.cos(phase));
          const progress=along/qiaopiSeaDistance;
          const lane=flank===-1 ? -3.2-2.2*T.MathUtils.smoothstep(along,58,85) : 6.05;
          const x=qiaopiSeaRouteX(progress,activeVoyage.curve)+lane+1.1*Math.sin(phase);
          const z=-along;
          const forward=reach*Math.sin(phase);
          const sideways=-Math.tan(qiaopiSeaHeading(progress,activeVoyage.curve))*forward+1.1*Math.cos(phase);
          const safe=!qiaopiSeaShallows(x+offsetX,z+offsetZ,qiaopiHullWidth[type],activeVoyage);
          const bob=time*1.55+index;
          boat.position.set(x+(safe?offsetX:0),still?0:.10*Math.sin(bob),z+(safe?offsetZ:0));
          boat.rotation.set(still?0:.018*Math.sin(bob),Math.atan2(-sideways,forward),
            still?0:.027*Math.cos(bob),'YXZ');
          boat.visible=(x-viewerX)**2+(z-viewerZ)**2<166**2;
          return;
        }
        if(!moving){
          boat.position.set(baseX+offsetX,0,baseZ+offsetZ);
          return;
        }
        const phase=index*.91+(still?0:time*.13);
        const x=(site.port==='arrival'?24:0)+13*Math.sin(phase),z=-19+4.2*Math.cos(phase);
        const heading=Math.atan2(4.2*Math.sin(phase),13*Math.cos(phase));
        const bob=time*1.6+index;
        boat.position.set(x+offsetX,still?0:.075*Math.sin(bob),Math.min(-13.4,z+offsetZ));
        boat.rotation.set(still?0:.021*Math.sin(bob),heading,
          still?0:.028*Math.cos(bob),'YXZ');
      });
  }
  function craftPose(craft){
    const {site,side,route,boat}=craft;
    const {x,z}=boat.position;
    return route ? [x,z,boat.rotation.y] : [
      site.x+side*(z-site.rx*.78),
      site.z+(site.port==='arrival'?5:0)-side*x,
      boat.rotation.y+(side+1)*Math.PI/2
    ];
  }
  function moveCraft(craft,x,z,kick=0){
    const {boat,route,side}=craft;
    const dx=route?x:-side*z, dz=route?z:side*x;
    craft.offsetX+=dx;
    craft.offsetZ+=dz;
    if(kick){craft.kickX=dx*kick; craft.kickZ=dz*kick;}
    boat.position.x+=dx;
    boat.position.z+=dz;
  }
  const standaloneHull=qiaopiHullOutline([[.08,-4.9],[.95,-2.9],[1.3,0],[1.13,3.8],[.84,4.7]]);
  return {
    group:coast,
    resetBoatBumps(){
      for(const craft of smallBoats) {
        craft.offsetX=craft.offsetZ=craft.kickX=craft.kickZ=0;
        craft.impactAt=-Infinity;
        craft.positionTime=undefined;
      }
    },
    bumpBoats(x,z,heading,period,dt,options){
      const seconds=dt/1000;
      for(const craft of smallBoats){
        const damping=Math.exp(-seconds*(craft.moving?1.75:5));
        craft.offsetX=(craft.offsetX+(craft.kickX??0)*seconds)*damping;
        craft.offsetZ=(craft.offsetZ+(craft.kickZ??0)*seconds)*damping;
        craft.kickX=(craft.kickX??0)*Math.exp(-seconds*4.4);
        craft.kickZ=(craft.kickZ??0)*Math.exp(-seconds*4.4);
      }
      if(options) moveBoats(options.time,options.still,x,z);
      else if(trafficAt!==undefined) moveBoats(trafficAt,false,x,z);
      const player=hulls?.[period]?.points??standaloneHull;
      const rootZ=hulls?.[period]?.z??0;
      const peaks=smallBoats.filter(craft=>{
        const [bx,bz]=craftPose(craft);
        return (bx-x)**2+(bz-z-rootZ)**2<21**2;
      });
      const blocked=options?.blocked??(()=>false);
      let hit=false, impact=null;
      for(let pass=0;pass<4;pass++){
        let changed=false;
        for(const craft of peaks){
          const shape=craft.route ? hulls?.[craft.type]?.points??standaloneHull : harborHulls[Number(craft.moving)];
          const push=qiaopiHullContact(qiaopiTurnHull(player,x,z+rootZ,heading),
            qiaopiTurnHull(shape,...craftPose(craft)));
          if(!push) continue;
          hit=changed=true;
          const depth=Math.hypot(push.x,push.z);
          const now=options?.time??trafficAt??0;
          const fresh=now-(craft.impactAt??-Infinity)>.46;
          const autoShare=craft.moving?.44:.14;
          const nx=push.x/depth,nz=push.z/depth;
          const weight=craft.route && craft.type===2?.83:1;
          const nudge=fresh?(craft.moving?.58:.20)*weight:0;
          let playerShare=1-autoShare;
          if(blocked(x+push.x*playerShare,z+push.z*playerShare) && !blocked(x+push.x,z+push.z)){
            playerShare=1;
          }
          if(!blocked(x+push.x*playerShare,z+push.z*playerShare)){
            x+=push.x*playerShare;
            z+=push.z*playerShare;
            const shift=(1-playerShare)*depth+nudge;
            moveCraft(craft,-nx*shift,-nz*shift,fresh?(craft.moving?7.8:2.1)/Math.max(.3,shift):0);
            if(fresh){
              craft.impactAt=now;
              const speed=6.8+Math.min(depth,2);
              impact={x:nx*speed,z:nz*speed};
            }
          }else if(craft.moving){
            moveCraft(craft,-push.x,-push.z);
          }else{
            x=options?.previousX??x;
            z=options?.previousZ??z;
          }
        }
        if(!changed) break;
      }
      return hit?{x,z,impact}:null;
    },
    animate(time,wind,still,viewerX=0,viewerZ=0){
      moveBoats(time,still,viewerX,viewerZ);
      smoke.forEach((sprites,j)=>sprites.forEach((puff,i)=>{
        const p=((still?0:time*.14)+i/sprites.length+j*.32)%1;
        const drift=p*p*(2.4+wind*6);
        puff.position.set(drift+Math.sin(i+j+p*5)*p*.48,p*10,-p*1.6);
        puff.scale.setScalar(1.25+p*5);
        puff.material.opacity=Math.sin(p*Math.PI)*(.48-wind*.09);
      }));
    },
    setVoyage(period,voyage){
      const key=period+'-'+voyage.id+'-'+voyage.key;
      if(activeRoute===key) return;
      activeRoute=key;
      activeVoyage=voyage;
      smallBoats=[];
      traffic.clear();
      voyage.sites.forEach(({x,z},i)=>coast.children[i].position.set(x,0,z));
      for(const port of ports){
        const site=voyage.sites[port.index];
        const model=site.waterfront;
        if(port.model) port.anchor.remove(port.model);
        port.model=model ? buildPort(model,period).clone() : null;
        if(port.model) port.anchor.add(port.model);
        if(port.launch) port.anchor.remove(port.launch);
        port.launch=model && model!=='village' && port.kind!=='coastal' ? buildPort('launch',period).clone() : null;
        if(port.launch){
          port.launch.position.set(7,0,-13.4);
          port.anchor.add(port.launch);
        }
        const addBoat=(boat,moving)=>smallBoats.push({boat,moving,index:port.index,site,
          side:Math.sign(port.anchor.rotation.y),baseX:boat.position.x,baseZ:boat.position.z,
          offsetX:0,offsetZ:0});
        if(port.launch) addBoat(port.launch,true);
        for(const boat of port.model?.children??[]){
          if(boat.name==='moored-waterfront') addBoat(boat,false);
        }
      }
      if(trafficModel) qiaopiTrafficReaches.forEach((route,index)=>{
        const type=index%(period+1);
        const boat=trafficModel(type);
        boat.name=['sailing-sampan','sailing-red-junk','sailing-steamer'][type];
        traffic.add(boat);
        smallBoats.push({boat,moving:true,index,route,type,offsetX:0,offsetZ:0});
      });
    }
  };
}
