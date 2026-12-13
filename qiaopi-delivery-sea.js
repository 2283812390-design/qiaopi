function createQiaopiDeliverySea(canvas, T) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'high-performance'});
  renderer.setClearColor(0x294c4c);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.04;
  const scene = new T.Scene();
  scene.fog=new T.FogExp2(0x9caaac,.0042);
  const camera = new T.PerspectiveCamera(51, 1, .1, 1800);
  camera.position.set(0, 5.2, 18);
  camera.lookAt(0, 4.5, 0);
  const sun = new T.DirectionalLight(0xffe3b8, 2.25);
  sun.name='delivery-sun';
  sun.position.set(-24, 38, -18);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-11, right:11, top:11, bottom:-11, near:27, far:70});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .018;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const sternLight = new T.DirectionalLight(0xe3e8e4,.8);
  sternLight.position.set(5,8,14);
  scene.add(sun,sternLight,new T.HemisphereLight(0xcad9c9,0x435451,1.25));

  const materials = new Map();
  const cube = new T.BoxGeometry();
  const cylinder = new T.CylinderGeometry(1, 1, 1, 28);

  // ⭐2026-12-11 ── 去塑料感（一）：漆面微差图 ─────────────────────────────
  // 用户说「建模还是有点低模，能不能建得真实一点」，实测下来真正的问题不是多边形不够
  // （船壳 112×52 段、帆面 52×80 段，面数一直很够），而是材质只有一行：
  // `MeshStandardMaterial({color, roughness:.92})` —— 同色的栏杆、窗棂、舱壁、绳缆
  // 共享同一块绝对均匀的表面。uniform roughness + 硬边 + 纯色 ⇒ 一眼就是套件模型。
  // 这张 512² 的「漆面微差图」只放各向同性的东西：低频云斑（漆膜厚薄不匀）+ 短擦痕
  // + 逐像素细颗粒。低频是为了让它贴在细长杆件上也不露出重复条纹；颗粒负责把高光打散。
  function gritSkin(){
    const image=document.createElement('canvas');
    image.width=image.height=512;
    const brush=image.getContext('2d');
    brush.fillStyle='#f5f5f5';
    brush.fillRect(0,0,512,512);
    for(let i=0;i<26;i++){
      const x=(i*197)%512, y=(i*373)%512, r=70+(i*53)%150;
      const cloud=brush.createRadialGradient(x,y,0,x,y,r);
      cloud.addColorStop(0,i%2 ? 'rgba(255,255,255,.20)' : 'rgba(198,198,198,.17)');
      cloud.addColorStop(1,'rgba(128,128,128,0)');
      brush.fillStyle=cloud;
      brush.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<72;i++){
      const x=(i*89)%512, y=(i*211)%512, len=9+(i*37)%22;
      brush.strokeStyle=i%3 ? 'rgba(255,255,255,.11)' : 'rgba(172,172,172,.13)';
      brush.lineWidth=1;
      brush.beginPath();
      brush.moveTo(x,y);
      brush.lineTo(x+len,y+((i%7)-3)*.8);
      brush.stroke();
    }
    const pixels=brush.getImageData(0,0,512,512);
    const data=pixels.data;
    for(let i=0;i<data.length;i+=4){
      const grain=(Math.sin(i*12.9898)*43758.5453)%1;
      const jitter=(grain-Math.floor(grain)-.5)*14;
      data[i]=Math.max(0,Math.min(255,data[i]+jitter));
      data[i+1]=Math.max(0,Math.min(255,data[i+1]+jitter));
      data[i+2]=Math.max(0,Math.min(255,data[i+2]+jitter));
    }
    brush.putImageData(pixels,0,0);
    const texture=new T.CanvasTexture(image);
    texture.colorSpace=T.NoColorSpace;   // 同时当 map 与 roughnessMap，必须按线性解释
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const grit=gritSkin();
  function paintMaterial(color){
    const tone=new T.Color(color);
    const hash=(Math.round(tone.r*255)*7+Math.round(tone.g*255)*13+Math.round(tone.b*255)*29)%9;
    return new T.MeshStandardMaterial({
      color,
      map:grit,
      roughnessMap:grit,
      bumpMap:grit,
      bumpScale:.0045,
      roughness:.90+hash*.013,          // 0.90 ~ 1.00，哑光范围内抖，不再一律 .92
      metalness:hash>5 ? .05 : 0
    });
  }

  function solid(parent, geometry, color, x, y, z, sx, sy, sz, material){
    let surface=material;
    if(!surface){
      surface=materials.get(color);
      if(!surface){
        surface=paintMaterial(color);
        materials.set(color,surface);
      }
    }
    const object = new T.Mesh(geometry, surface);
    object.position.set(x,y,z);
    object.scale.set(sx,sy,sz);
    parent.add(object);
    return object;
  }
  const box = (parent,color,x,y,z,w,h,d,material) => solid(parent,cube,color,x,y,z,w,h,d,material);
  const blockShape=new T.Shape();
  blockShape.moveTo(-.43,-.43);
  blockShape.lineTo(.43,-.43);
  blockShape.lineTo(.43,.43);
  blockShape.lineTo(-.43,.43);
  blockShape.closePath();
  const bevelBlock=new T.ExtrudeGeometry(blockShape,{
    depth:.86,bevelSize:.066,bevelThickness:.07,bevelSegments:4,steps:1
  });
  bevelBlock.translate(0,0,-.43);
  const panel=(parent,color,x,y,z,w,h,d,material) => solid(parent,bevelBlock,color,x,y,z,w,h,d,material);
  function cord(parent,color,radius,points,segments=24){
    const path=new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point)));
    return solid(parent,new T.TubeGeometry(path,segments,radius,7,false),color,0,0,0,1,1,1);
  }
  let finishLoading;
  const ready = new Promise(resolve => { finishLoading = resolve; });
  const loader = new T.TextureLoader(new T.LoadingManager(finishLoading));
  let dirty=true;
  function photograph(name, ready){
    return loader.load('images/delivery/'+name+'.webp', texture => {
      texture.colorSpace=T.SRGBColorSpace;
      ready(texture);
      dirty=true;
    }, undefined, () => {});
  }
  // Poly Haven (CC0): coast_sand_rocks_02, mossy_rock, white_plaster_rough_01,
  // castle_brick_01 and roof_09.
  function coastTexture(name){
    const texture=photograph(name,()=>{});
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  photograph('sea-sky',texture => {
    texture.colorSpace=T.NoColorSpace;
    const probe=document.createElement('canvas');
    probe.width=512;
    probe.height=256;
    const brush=probe.getContext('2d');
    brush.drawImage(texture.image,0,0,512,128);
    const seaTint=brush.createLinearGradient(0,112,0,256);
    seaTint.addColorStop(0,'#82949100');
    seaTint.addColorStop(.2,'#738d8a');
    seaTint.addColorStop(1,'#343f3b');
    brush.fillStyle=seaTint;
    brush.fillRect(0,112,512,144);
    const capture=new T.CanvasTexture(probe);
    capture.colorSpace=T.SRGBColorSpace;
    const pmrem=new T.PMREMGenerator(renderer);
    scene.environment=pmrem.fromEquirectangular(capture).texture;
    pmrem.dispose();
    capture.dispose();
  });
  const weather = {value:0};
  const wind={value:0};
  const cloudDrift = {value:0};
  const sky = new T.Mesh(new T.SphereGeometry(1200,48,24), new T.ShaderMaterial({
    uniforms:{weather,wind,cloudDrift},
    depthWrite:false, side:T.BackSide,
    vertexShader:`
      varying vec3 skyPoint;
      void main(){
        skyPoint=position;
        gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 skyPoint;
      uniform float weather, wind, cloudDrift;
      float skyHash(vec3 p){
        p=fract(p*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float cloudNoise(vec3 p){
        vec3 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(
          mix(mix(skyHash(i),skyHash(i+vec3(1.,0.,0.)),f.x),
            mix(skyHash(i+vec3(0.,1.,0.)),skyHash(i+vec3(1.,1.,0.)),f.x),f.y),
          mix(mix(skyHash(i+vec3(0.,0.,1.)),skyHash(i+vec3(1.,0.,1.)),f.x),
            mix(skyHash(i+vec3(0.,1.,1.)),skyHash(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
      }
      float cloudShape(vec3 p){
        return cloudNoise(p)*.54+cloudNoise(p*2.07+vec3(3.1,9.,1.))*.27
          +cloudNoise(p*4.23+vec3(7.,0.,2.))*.13+cloudNoise(p*8.7)*.06;
      }
      void main(){
        vec3 direction=normalize(skyPoint);
        float high=max(0.,direction.y);
        vec3 horizon=vec3(.67,.73,.74);
        vec3 clearSky=mix(horizon,vec3(.27,.43,.57),1.-exp(-high*3.7));
        vec3 point=direction*vec3(12.,15.,12.)+vec3(cloudDrift,9.7,cloudDrift*.37);
        float density=cloudShape(point);
        float coverage=smoothstep(.49,.63,density+weather*.138+wind*.022)*smoothstep(.027,.135,high);
        float light=smoothstep(-.09,.10,density-cloudShape(point+vec3(-.36,.51,-.27)));
        vec3 clouds=mix(vec3(.62,.655,.67),vec3(.97,.945,.875),light);
        clouds=mix(horizon,clouds,smoothstep(.033,.29,high));
        vec3 color=mix(clearSky,clouds,coverage);
        color=mix(color,color*vec3(.59,.68,.74)+vec3(.074,.078,.084),weather*.76);
        gl_FragColor=vec4(color,1.);
      }`
  }));
  sky.renderOrder = -1;
  scene.add(sky);
  const air = {value:0};
  const travel = {value:0};
  const lateralOffset = {value:0};
  const routeEnd = {value:qiaopiSeaDistance};
  const berthX = {value:0};
  const routeCurve = {value:qiaopiSeaFrequencies.map(()=>0)};
  const wake = {value:.48};
  const river = {value:1};
  const wakeSize={value:new T.Vector2(.77,.88)};
  const wakeCenter={value:0};
  const bearing={value:new T.Vector2(1,0)};
  const waterSun={value:sun.position};
  const swellBanks={value:Array.from({length:6},()=>new T.Vector4(1e4,1e4,1,1))};
  const fish={value:Array.from({length:12},()=>new T.Vector4(1e4,1e4,0,1))};
  const swell = `
    uniform float time;
    uniform float travel;
    uniform float river, lateralOffset, wind;
    uniform vec4 swellBanks[6];
    float seaRise(vec2 position) {
      vec2 p=position-vec2(-lateralOffset,travel);
      float height=.16*sin(dot(p,vec2(.42,.91))+time*(1.5+wind*.36));
      height+=.09*sin(dot(p,vec2(-.81,1.38))-time*1.8);
      height+=.048*sin(dot(p,vec2(1.79,2.63))+time*2.3);
      float shelter=0.;
      for(int i=0;i<6;i++){
        vec4 bank=swellBanks[i];
        shelter=max(shelter,1.-smoothstep(.9,1.19,length((p-bank.xy)/bank.zw)));
      }
      return height*(1.+wind*.92)*(1.-river*.52)*(1.-shelter*.85)
        *(1.-smoothstep(28.,91.,length(position-vec2(0.,4.))));
    }`;
  const waterMap={value:null};
  const hasWaterMap={value:0};
  photograph('water',texture => {
    texture.colorSpace=T.NoColorSpace;
    texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    waterMap.value=texture;
    hasWaterMap.value=1;
  });
  // Keep most triangles near the boat, where the waves change the silhouette.
  const waterSurface = new T.PlaneGeometry(2400,2400,100,100);
  const waterPoints = waterSurface.attributes.position;
  for(let i=0;i<waterPoints.count;i++){
    const x=waterPoints.getX(i)/1200, y=waterPoints.getY(i)/1200;
    waterPoints.setXY(i,1200*x*x*x,1200*y*y*y);
  }
  const sea = new T.Mesh(waterSurface, new T.ShaderMaterial({
    uniforms:{time:air,travel,river,wake,wakeSize,wakeCenter,waterMap,hasWaterMap,
      lateralOffset,routeEnd,berthX,routeCurve,weather,wind,bearing,swellBanks,fish,waterSun},
    vertexShader:`
      ${swell}
      varying vec2 surface;
      void main() {
        vec4 w = modelMatrix * vec4(position,1.);
        surface = w.xz;
        w.y+=seaRise(surface);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader:`
      varying vec2 surface;
      ${swell}
      uniform sampler2D waterMap;
      uniform float hasWaterMap, routeEnd, berthX, weather;
      uniform float routeCurve[${qiaopiSeaFrequencies.length}];
      uniform float wake;
      uniform vec2 wakeSize;
      uniform float wakeCenter;
      uniform vec2 bearing;
      uniform vec3 waterSun;
      uniform vec4 fish[12];
      float breakers(vec2 wavePoint,vec4 bank){
        float radius=length((wavePoint-bank.xy)/bank.zw);
        float uneven=.016*sin(wavePoint.x*.59+wavePoint.y*.41)+.011*sin(wavePoint.x*1.14-wavePoint.y*.72);
        float line=radius-.975+uneven;
        float pulse=sin(line*118.-time*2.35+sin(wavePoint.x*.55)+sin(wavePoint.y*.49));
        float strand=(1.-smoothstep(.008,.061,abs(line)))*smoothstep(-.19,.76,pulse);
        float shallows=(1.-smoothstep(.96,1.21,radius))*.28;
        return strand*.72+shallows;
      }
      float fishShadows(vec2 waterPoint){
        float shade=0.;
        for(int i=0;i<12;i++){
          vec4 swimmer=fish[i];
          vec2 delta=waterPoint-swimmer.xy;
          if(dot(delta,delta)>4.) continue;
          float c=cos(swimmer.z),s=sin(swimmer.z);
          vec2 q=vec2(dot(delta,vec2(c,s)),dot(delta,vec2(-s,c)))/swimmer.w;
          float sway=sin(time*5.1+float(i)*1.7)*.15;
          float body=1.-smoothstep(.69,1.1,length(q/vec2(.68,.23)));
          float tail=(1.-smoothstep(.035,.10,abs(abs(q.y+sway)-(-q.x-.45)*.50)))
            *smoothstep(-1.10,-.94,q.x)*(1.-smoothstep(-.51,-.40,q.x));
          shade=max(shade,max(body,tail*.73));
        }
        return shade;
      }
      float wakeFoam(vec2 p){
        if(abs(p.x)>9. || p.y<0. || p.y>29.) return 0.;
        float run=max(0.,p.y-5.5);
        float x=abs(p.x);
        float wash=sin(p.y*2.15-time*7.8+p.x*2.4+.8*sin(p.x*5.));
        float edge=exp(-abs(x-1.52-run*.285+wash*.23)*2.0);
        float centre=exp(-x*x/(.52+run*.26));
        float churn=.66+.23*wash+.11*sin(p.y*8.+p.x*13.-time*16.);
        vec2 cells=vec2(p.x*25.,(p.y-time*3.5)*22.);
        float bubbles=fract(sin(dot(floor(cells),vec2(127.1,311.7)))*43758.5453);
        float bead=1.-smoothstep(.09,.31,length(fract(cells)-.5));
        float trail=smoothstep(5.1,8.,p.y)*(1.-smoothstep(16.,29.,p.y));
        float bow=exp(-abs(x-mix(.18,1.9,smoothstep(0.,4.5,p.y)))*2.15)*smoothstep(0.,2.,p.y)*(1.-smoothstep(7.,12.,p.y));
        float rolling=trail*(edge*.82+centre*.49)+bow*.69;
        return clamp(rolling*churn*(.66+.34*bead*smoothstep(.34,.84,bubbles)),0.,.88);
      }
      void main() {
        vec2 p = surface - vec2(-lateralOffset, travel);
        vec2 swellA=vec2(.42,.91), swellB=vec2(-.81,1.38), fine=vec2(2.15,-1.94);
        float a=dot(p,swellA)+time*(1.50+wind*.36)+1.37*sin(p.x*.37-p.y*.14);
        float b=dot(p,swellB)-time*1.8+1.79*sin(p.x*.28+p.y*.32);
        float c=dot(p,fine)+.91*sin(a)+time*2.15;
        float footprint=max(length(dFdx(surface)),length(dFdy(surface)));
        vec2 slope=(swellA*.12*cos(a)+swellB*.073*cos(b)+fine*.026*cos(c))*(1.+wind*.52)
          *(1.-smoothstep(.16,1.2,footprint));
        vec3 normal=normalize(vec3(-slope.x,1.,-slope.y));
        float height=seaRise(surface);
        float distance=length(surface-cameraPosition.xz);
        vec3 view=normalize(cameraPosition-vec3(surface.x,height,surface.y));
        vec3 halfLight=normalize(normalize(waterSun)+view);
        float reflection=pow(1.-clamp(dot(view,normal),0.,1.),4.);
        float glint=pow(max(0.,dot(normal,halfLight)),36.)*(1.-.82*weather);
        vec2 wave=slope*.022;
        vec3 broad=texture2D(waterMap,p*.023+wave+vec2(time*.002,-time*.003)).rgb;
        vec2 diagonal=vec2(.8*p.x+.6*p.y,.8*p.y-.6*p.x);
        vec3 detail=texture2D(waterMap,diagonal*.058-wave+vec2(-time*.007,time*.004)).rgb;
        vec3 photo=mix(broad,detail,.27);
        float grain=dot(photo,vec3(.24,.60,.16));
        float textureShade=mix(.36+.055*sin(a+b),grain,hasWaterMap);
        vec3 baseWater=vec3(.055,.16,.18)+vec3(.19,.33,.33)*textureShade;
        vec3 water=mix(baseWater,photo*1.07+vec3(.011,.016,.020),hasWaterMap*.76);
        vec3 skyTint=mix(vec3(.44,.55,.59),vec3(.32,.40,.45),weather);
        water=mix(water,skyTint,reflection*(.25+.27*textureShade));
        water+=vec3(.47,.42,.33)*glint*(.13+.18*textureShade);
        float ripple=smoothstep(.40,.72,grain+.075*sin(c));
        float crest=smoothstep(.11,.32,height)*(.14+.86*ripple);
        water+=vec3(.18,.24,.23)*crest;
        float whitecap=smoothstep(.18,.39,height)*ripple;
        float drops=.5+.5*sin(time*33.-length(fract(p*1.8)-.5)*31.+p.x*8.2);
        water=mix(water,vec3(.67,.74,.70),whitecap*wind*.50 + pow(drops,13.)*weather*.06);
        float waterLight=dot(water,vec3(.24,.60,.16));
        water=mix(water,waterLight*vec3(1.06,1.06,.87)+vec3(.044,.019,.009),river*.70);
        if(length(surface)<41.){
          float silhouette=fishShadows(surface+wave*13.)*(1.-smoothstep(24.,41.,length(surface)));
          water=mix(water,water*vec3(.33,.45,.43),silhouette*(.36+.14*river-.12*weather)*(1.-crest*.62));
        }
        vec2 q=surface-vec2(0.,wakeCenter);
        vec2 boatRelative=vec2(dot(q,vec2(bearing.x,-bearing.y)),dot(q,vec2(bearing.y,bearing.x)));
        float shadow=1.-smoothstep(.65,1.35,length((boatRelative-vec2(.35,.2))/(vec2(2.1,5.8)*wakeSize)));
        water*=1.-.29*shadow;
        water=mix(water,vec3(.86,.92,.88),wake*wakeFoam(boatRelative/wakeSize+vec2(0.,5.7)));
        float shore=0.;
        for(int i=0;i<6;i++) shore=max(shore,breakers(p,swellBanks[i]));
        water=mix(water,vec3(.57,.67,.64),shore*(.20+ripple*.40));
        float mist = smoothstep(65.,970.,distance);
        float along=-p.y;
        float t=clamp(along/${qiaopiSeaDistance.toFixed(1)},0.,1.);
        float path=${qiaopiSeaFrequencies.map((frequency,i)=>`routeCurve[${i}]*sin(t*${frequency.toFixed(8)})`).join('+')};
        float quay=berthX-10.*(1.-smoothstep(routeEnd-22.,routeEnd,along));
        path=mix(path,quay,smoothstep(${qiaopiSeaBendStart}*${qiaopiSeaDistance.toFixed(1)},routeEnd,along));
        float distanceToPath=abs(p.x-path);
        float visibleGuide=step(0.,along)*step(along,routeEnd)*(1.-smoothstep(68.,136.,length(surface)));
        float cross=p.x-path;
        float stride=fract((along-time*4.9)/7.2);
        float arrow=1.-smoothstep(.09,.23,abs(stride*7.2-(4.66-abs(cross)*1.38)));
        arrow*=1.-smoothstep(.84,1.18,abs(cross));
        float ink=(1.-smoothstep(.075,.24,distanceToPath))*.35;
        float guide=ink+arrow*.88+(1.-smoothstep(.10,.65,distanceToPath))*.13;
        float gate=1.-smoothstep(.09,.28,abs(routeEnd-along));
        guide+=gate*step(distanceToPath,4.2)*.85;
        water=mix(water,water*vec3(.69,.77,.79),weather*.67);
        water=mix(water,vec3(.91,.74,.42),min(1.,guide*visibleGuide));
        vec3 fog=mix(vec3(.61,.68,.69),vec3(.46,.54,.58),weather*.73);
        mist=max(mist,weather*.31*smoothstep(24.,134.,length(surface)));
        gl_FragColor = vec4(mix(water,fog,mist),1.);
      }`
  }));
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);

  const ship = new T.Group();
  const wooden = new T.Group();
  const steamer = new T.Group();
  wooden.scale.set(.92,.88,.87);
  // ⭐2026-12-10：三程船型要一眼分出量级——轮船最大，红头船居中，带篷木船最小。
  //   原实现三船都按 1:1 摆放且轮船还被推远 2.45，尾视镜头下长度全投影成纵深，
  //   屏占宽度几乎只由船宽决定，于是张着满帆的红头船看着比轮船还宽。
  //   所以主要把轮船横向加宽（1.85×），长/高只微调，避免船尾冲出画面下沿；
  //   尾流 foam 同步加宽，见下方 motion[2]。
  steamer.scale.set(1.85,1.05,1.05);
  steamer.position.z=-2.45;
  scene.add(wooden,ship,steamer);

  function makeSkin(steel){
    const image=document.createElement('canvas');
    image.width=1024;
    image.height=512;
    const brush=image.getContext('2d');
    brush.scale(2,2);
    const rows=steel ? 7 : 10;
    const height=256/rows;
    for(let i=0;i<rows;i++){
      const y=i*height;
      const tint=[231,235,226,241,233][i%5];
      brush.fillStyle='rgb('+tint+' '+tint+' '+tint+')';
      brush.fillRect(0,y,512,height);
      const seam=i%2*28;
      brush.fillStyle=steel ? '#a7a5a0' : '#878078';
      brush.fillRect(0,y,512,1);
      if(steel){
        brush.fillStyle='#968879';
        for(let joint=(i*37)%104;joint<512;joint+=104) brush.fillRect(joint,y,1,height);
      }
      for(let x=seam;x<512;x+=steel ? 16 : 48){
        if(steel){
          brush.fillStyle='#848580';
          brush.beginPath();
          brush.arc(x,y+3.6,.85,0,Math.PI*2);
          brush.fill();
          brush.fillStyle='#dedad1';
          brush.fillRect(x-.25,y+2.9,.55,.55);
        }else{
          brush.fillStyle='#bbbbbb';
          brush.fillRect(x+(i*53)%44,y+2,1,height-2);
        }
      }
      if(!steel){
        for(let j=0;j<19;j++){
          const x=(j*91+i*47)%511, lineY=y+3+(j*3.27+i*3)%(height-4);
          brush.strokeStyle=j%2 ? '#a8a8a849' : '#f8f8f85c';
          brush.beginPath();
          brush.moveTo(x,lineY);
          brush.bezierCurveTo(x+49,lineY+2,x+83,lineY-1,x+120,lineY+.7);
          brush.stroke();
        }
      }
    }
    for(let i=0;i<180;i++){
      // Narrow rain streaks and rust traces interrupt the plate courses without repeating a grid.
      const x=(i*127.37)%512, y=(i*37.93)%256;
      const stain=brush.createLinearGradient(x,y,x,y+11+i%13);
      stain.addColorStop(0,steel ? '#76574762' : '#5f4a3450');
      stain.addColorStop(1,'#61503a00');
      brush.fillStyle=stain;
      brush.fillRect(x,y,steel ? 1.4+i%3 : .8,11+i%13);
    }
    const texture=new T.CanvasTexture(image);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const timberGrain=makeSkin(false), steelPlates=makeSkin(true);
  timberGrain.wrapS=T.RepeatWrapping;

  // ⭐2026-12-11 ── 红头船船壳的「砖墙」根因 ────────────────────────────────
  // 红漆船壳上那排等距黑横线，来源不是顶点色（顶点色的搭接板缝是随船长漂移的），
  // 而是 `historic-timber.webp` 这张**实拍木船照片**自带的板缝：它贴在 112 段的船壳上，
  // 竖缝、横缝、灰蓝斑全都压着红漆显示，再叠上顶点色的板缝 ⇒ 一道红底 + 规则横竖线 = 砖墙。
  // 红头船的壳本来就是「搭接板刷漆」，板缝必须只有一套。所以帆船不用照片，改用下面这张
  // 只画木纤维、不画板缝的底图，所有缝线交给顶点色统一表达。
  function makeFibre(){
    const image=document.createElement('canvas');
    image.width=512;
    image.height=256;
    const brush=image.getContext('2d');
    brush.fillStyle='#d7cab1';
    brush.fillRect(0,0,512,256);
    // 低频色差：木料本身的深浅，不是板缝
    for(let i=0;i<16;i++){
      const x=(i*127)%512, y=(i*211)%256, r=60+(i*47)%120;
      const blot=brush.createRadialGradient(x,y,0,x,y,r);
      blot.addColorStop(0,i%2 ? 'rgba(206,182,146,.30)' : 'rgba(246,238,224,.34)');
      blot.addColorStop(1,'rgba(200,180,150,0)');
      brush.fillStyle=blot;
      brush.fillRect(x-r,y-r,r*2,r*2);
    }
    // 木纤维：沿船长方向的长条，粗细深浅各异
    for(let i=0;i<64;i++){
      const y=(i*37+11)%256, x0=(i*97)%400, len=90+(i*53)%150;
      const w=.5+(i%5)*.42;
      brush.strokeStyle=i%4===0 ? 'rgba(146,118,84,.30)'
        : i%4===1 ? 'rgba(112,88,60,.22)'
        : 'rgba(252,246,236,.34)';
      brush.lineWidth=w;
      brush.beginPath();
      brush.moveTo(x0,y);
      brush.bezierCurveTo(x0+len*.4,y+((i%7)-3)*1.1,x0+len*.7,y-((i%5)-2)*.9,x0+len,y+((i%3)-1)*.7);
      brush.stroke();
    }
    // 几个节疤
    for(const [x,y,r] of [[74,58,7],[301,196,9],[430,88,6],[186,231,5]]){
      const knot=brush.createRadialGradient(x,y,0,x,y,r);
      knot.addColorStop(0,'rgba(96,70,46,.55)');
      knot.addColorStop(1,'rgba(96,70,46,0)');
      brush.fillStyle=knot;
      brush.beginPath();
      brush.ellipse(x,y,r*1.7,r*.8,0,0,Math.PI*2);
      brush.fill();
    }
    // ⭐2026-12-11：搭接板缝必须画在**贴图**上，不能交给顶点色。
    //   船壳 UV 是 `(t, 1-arc)`：u 沿船长、v 沿高度；横剖面上只有 52 个顶点，
    //   而红漆那一带（y .16~.72）实际只分到 6~7 个 —— 想在这个采样密度上画出 8 道缝，
    //   只会糊成一片摩尔纹（第一版就是这样，板缝在两个方向上都"消失"了）。
    //   贴图每道缝由三笔画成，从上到下：板缘受光 → 缝线 → 搭接阴影（老船是上板压在下板外面）。
    //   配合 bumpMap 还能压出台阶式的凹凸，比纯颜色变化更像搭接板。
    for(let course=0;course<13;course++){
      const baseY=course*(256/13)+((course*37)%7);
      // 缝线不绝对水平：真实造船的板缝随船体曲率微微起伏
      for(let x=0;x<512;x+=6){
        const y=baseY+1.1*Math.sin(x*.021+course*.9)+.5*Math.sin(x*.077-course*1.7);
        brush.fillStyle='rgba(255,250,240,.26)';
        brush.fillRect(x,y-2.4,6,2.2);
        brush.fillStyle='rgba(78,58,38,.42)';
        brush.fillRect(x,y-.2,6,1.7);
        brush.fillStyle='rgba(96,72,48,.18)';
        brush.fillRect(x,y+1.5,6,4);
      }
    }
    const texture=new T.CanvasTexture(image);
    texture.colorSpace=T.SRGBColorSpace;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const bareTimber=makeFibre();
  const deckMaterial=new T.MeshStandardMaterial({color:0x85725b,roughness:.89});
  const woodSkins=[];
  const pigments={
    wood:[0x544334,0x76624a,0x3c352b],
    sail:[0x573f30,0x7f624a,0x44332d],
    steam:[0x303032,0x4c4843,0x6a3c30]
  };
  const lengths={wood:[-5.62,5.39],sail:[-6.14,5.65],steam:[-8.63,8.43]};
  const profiles={
    // Each station supplies half-beam, gunwale and keel, fore to aft.
    wood:[[.065,1.74,.13],[.77,1.46,-.28],[1.20,1.28,-.51],[1.35,1.19,-.57],[1.38,1.18,-.57],[1.35,1.19,-.50],[1.26,1.28,-.30],[1.04,1.42,.03]],
    sail:[[.075,2.73,.22],[1.03,2.19,-.35],[1.57,1.75,-.74],[1.76,1.51,-.86],[1.78,1.50,-.85],[1.72,1.57,-.74],[1.62,1.80,-.52],[1.18,2.08,-.18]],
    steam:[[.036,1.98,-.19],[.81,1.78,-.49],[1.19,1.55,-.79],[1.24,1.50,-.90],[1.24,1.50,-.90],[1.23,1.54,-.83],[1.18,1.65,-.56],[.92,1.72,-.30]]
  };
  function hullSide({beam,rail,keel}, inset){
    const arc=T.MathUtils.clamp(inset/(rail-keel),0,1)**(1/.90);
    return beam*Math.sqrt(1-arc*arc)*(1-.11*arc);
  }
  function fitHull(parent, kind){
    const sampan=kind==='wood';
    const [bow,stern]=lengths[kind];
    const profile=new T.CatmullRomCurve3(profiles[kind].map(p=>new T.Vector3(...p)),false,'catmullrom',.46);
    function section(t){
      const {x:beam,y:rail,z:keel}=profile.getPoint(t);
      const recess=kind==='steam' ? .12 : .22;
      const arc=(recess/(rail-keel))**(1/.9);
      const halfDeck=beam*Math.sqrt(1-arc*arc)*(1-.11*arc);
      return {beam,rail,keel,floor:rail-recess,halfDeck,arc};
    }
    const [low,high,bottom]=pigments[kind].map(color=>new T.Color(color));
    const stem=new T.Color(0xb92e27);
    const bareWoodC=new T.Color(0x7d5637);
    const waterline=new T.Color(kind==='steam' ? 0xb0a18a : 0xb79a6e);
    const hullPoints=[], hullUV=[], hullPaint=[], deckPoints=[], deckUV=[];
    const edgePaths=[[],[]];
    const lengthSteps=112, across=52;
    for(let station=0;station<=lengthSteps;station++){
      const t=station/lengthSteps;
      const {beam,rail:top,keel,floor,halfDeck,arc:deckArc}=section(t);
      const z=T.MathUtils.lerp(bow,stern,t);
      for(let pos=0;pos<=across;pos++){
        const a=pos*Math.PI/across, arc=Math.max(0,Math.sin(a));
        const x=Math.cos(a)*beam*(1-.11*arc);
        const y=top-(top-keel)*arc**.90;
        hullPoints.push(x,y,z);
        hullUV.push(t,1-arc);
        let paint=low.clone().lerp(high,T.MathUtils.smoothstep(y,top-.52,top-.24));
        const tide=.035*Math.sin(t*34)+.016*Math.cos(t*87);
        paint.lerp(bottom,1-T.MathUtils.smoothstep(y,tide-.10,tide+.085));
        if(kind==='sail'){
          const paintEdge=.239+.050*(1-arc)+.002*Math.sin(y*24);
          const lacquer=(1-T.MathUtils.smoothstep(t,paintEdge-.011,paintEdge+.012))
            *T.MathUtils.smoothstep(y,.31,.48);
          paint.lerp(stem,lacquer);
          paint.lerp(bareWoodC,lacquer*.20*T.MathUtils.smoothstep(Math.sin(t*201)*Math.sin(y*29),.79,.98));
        }
        paint.multiplyScalar(1+.052*Math.sin(t*37+y*9)+.034*Math.sin(t*121-y*26));
        const stripeY=kind==='steam' ? top-.17 : top-.27;
        const stripe=1-T.MathUtils.smoothstep(Math.abs(y-stripeY),.019,.048);
        paint.lerp(waterline,stripe*(kind==='steam' ? .75 : .36));
        hullPaint.push(paint.r,paint.g,paint.b);
      }
      const deckEnd=(.14*T.MathUtils.smoothstep(t,.95,1)-.045*(1-T.MathUtils.smoothstep(t,0,.05)))*(1-deckArc);
      deckPoints.push(-halfDeck,floor,z,0,floor,z+deckEnd,halfDeck,floor,z);
      // ⭐2026-12-11：甲板木纹的 UV 沿船长只重复 1.7 / 2.4 次 —— 17 单位的船身摊到一张木纹图上，
      //   板条被拉到看不出，只剩一整片均匀木色（俯视时像铺了瓷砖）。加密到 3.2 / 8。
      deckUV.push(-halfDeck*.42,t*(kind==='steam'?7:5),0,t*(kind==='steam'?7:5),halfDeck*.42,t*(kind==='steam'?7:5));
      edgePaths[0].push(new T.Vector3(-beam,top,z));
      edgePaths[1].push(new T.Vector3(beam,top,z));
    }
    function surface(points,coords,width,sealed=false){
      const geometry=new T.BufferGeometry();
      const faces=[];
      for(let row=0;row<lengthSteps;row++){
        for(let col=0;col<width-1;col++){
          const a=row*width+col, b=a+width;
          faces.push(a,b,a+1,b,b+1,a+1);
        }
      }
      if(sealed){
        // Follow the plank courses across the curved end caps.
        for(const t of [0,1]){
          const start=t*lengthSteps*width;
          const half=(width-1)/2;
          const face=(a,b,c)=>t ? faces.push(a,b,c) : faces.push(a,c,b);
          let previous;
          for(let i=0;i<=half;i++){
            const right=start+i, left=start+width-i-1;
            const center=i===half ? right : points.length/3;
            if(i<half){
              const v=coords[right*2+1];
              points.push(0,points[right*3+1],t ? stern+.14*v : bow-.045*v);
              coords.push(t+(t ? -.07 : .05)*v,v);
              hullPaint.push(...hullPaint.slice(right*3,right*3+3));
            }
            if(i){
              const [oldLeft,oldCenter,oldRight]=previous;
              face(oldCenter,center,oldRight);
              face(oldRight,center,right);
              face(oldLeft,left,oldCenter);
              face(oldCenter,left,center);
            }
            previous=[left,center,right];
          }
        }
      }
      geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geometry.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
      geometry.setIndex(faces);
      geometry.computeVertexNormals();
      return geometry;
    }
    // ⭐2026-12-11：三种壳三种底图 —— 钢船用钢板缝，木船用带板缝的木壳，
    //   红头船用无板缝的木纤维（缝线全部交给顶点色的搭接板，理由见 makeFibre 上方注释）。
    const texture=kind==='steam' ? steelPlates : kind==='sail' ? bareTimber : timberGrain;
    const hull=surface(hullPoints,hullUV,across+1,true);
    hull.setAttribute('color',new T.Float32BufferAttribute(hullPaint,3));
    hull.userData.stripIndexCount=lengthSteps*across*6;
    const skin=new T.MeshStandardMaterial({
      vertexColors:true,map:texture,bumpMap:texture,bumpScale:kind==='steam' ? .012 : .024,
      roughnessMap:texture,roughness:kind==='steam' ? .85 : .99,
      metalness:kind==='steam' ? .14 : 0,side:T.DoubleSide
    });
    // 只有木船继续吃 historic-timber.webp 那张实拍照片；红头船不接照片，否则两套板缝打架。
    if(kind==='wood') woodSkins.push(skin);
    parent.add(new T.Mesh(hull,skin),new T.Mesh(surface(deckPoints,deckUV,3),deckMaterial));
    const brimColor=kind==='sail' ? 0x74583e : kind==='steam' ? 0x625744 : 0x614d36;
    const rim=new T.CatmullRomCurve3([...edgePaths[0],...edgePaths[1].reverse()],true);
    solid(parent,new T.TubeGeometry(rim,sampan ? 168 : 136,sampan ? .048 : .058,10,true),brimColor,0,0,0,1,1,1);
    return z => section(T.MathUtils.clamp((z-bow)/(stern-bow),0,1));
  }
  const woodenSection=fitHull(wooden,'wood');
  const junkSection=fitHull(ship,'sail');
  const steamerSection=fitHull(steamer,'steam');
  photograph('historic-timber',texture => {
    texture.wrapS=T.MirroredRepeatWrapping;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    for(const material of woodSkins){
      material.map=texture;
      material.bumpMap=texture;
      material.roughnessMap=texture;
      material.needsUpdate=true;
    }
  });
  photograph('deck-grain', texture => {
    texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    deckMaterial.map=texture;
    deckMaterial.bumpMap=texture;
    deckMaterial.bumpScale=.028;
    deckMaterial.needsUpdate=true;
  });


  const eyeCanvas=document.createElement('canvas');
  eyeCanvas.width=eyeCanvas.height=128;
  const eyeBrush=eyeCanvas.getContext('2d');
  function eyeStroke(cx,cy,rx,ry,color){
    eyeBrush.beginPath();
    eyeBrush.ellipse(cx,cy,rx,ry,-.11,0,2*Math.PI);
    eyeBrush.fillStyle=color;
    eyeBrush.fill();
  }
  eyeStroke(64,64,49,42,'#483a32');
  eyeStroke(63,63,44,38,'#dfd2b9');
  eyeStroke(69,63,31,29,'#242320');
  const eyeball=new T.CanvasTexture(eyeCanvas);
  eyeball.colorSpace=T.SRGBColorSpace;
  const eyeMaterial=new T.MeshStandardMaterial({
    map:eyeball,alphaTest:.38,roughness:.89,side:T.DoubleSide
  });

  // Trace the same surface as the strakes so the painted emblem follows the bow in every view.
  function paintHullMark(boat,section,side,z,depth,w,h,material){
    const shape=new T.PlaneGeometry(1,1,12,8);
    const {position,uv}=shape.attributes;
    for(let i=0;i<position.count;i++){
      const along=z+(uv.getX(i)-.5)*w;
      const inset=depth+(uv.getY(i)-.5)*h;
      const cross=section(along);
      position.setXYZ(i,side*(hullSide(cross,inset)+.012),cross.rail-inset,along);
      if(side===1) uv.setX(i,1-uv.getX(i));
      uv.setY(i,1-uv.getY(i));
    }
    shape.computeVertexNormals();
    const mark=new T.Mesh(shape,material);
    mark.userData.hullMark=true;
    boat.add(mark);
  }

  function spar(parent, color, x, z, low, high, foot, tip, rake=0, stretch=1){
    const geometry=new T.CylinderGeometry(tip,foot,high-low,24);
    const pole=solid(parent,geometry,color,x,(low+high)/2,z+rake/2,1,1,1);
    pole.rotation.x=Math.atan2(rake,high-low);
    // ⭐2026-12-11：轮船整船被 `scale.x=1.85` 拉宽，所有圆柱也跟着变成椭圆 —— 烟囱看着像
    //   方块、通风筒像小台灯、桅杆像扁带子，这才是「低模」最直接的来源之一。
    //   传 stretch 进来就在本地 x 轴上反向收一次，圆的还是圆的。
    if(stretch!==1) pole.scale.set(1/stretch,1,1);
    return pole;
  }
  for(const side of [-1,1]){
    const stakes=[-5.05,-4.33,-3.60,-2.86,-2.12,-1.38,-.64,.10,.84,1.58,2.32,3.06,3.80,4.54,5.17];
    const bulwark=[];
    for(const z of stakes){
      const {beam,rail}=junkSection(z);
      const x=side*(beam-.08);
      spar(ship,0x76563e,x,z,rail-.23,rail+.39,.042,.031);
      bulwark.push([x,rail+.37,z]);
    }
    cord(ship,0x6f5039,.044,bulwark);
    cord(ship,0x84634b,.028,bulwark.map(([x,y,z])=>[x,y-.17,z]));
    paintHullMark(ship,junkSection,side,-4.47,.47,.58,.44,eyeMaterial);
  }
  cord(ship,0x503a2e,.089,[[0,.35,-6.15],[0,1.20,-6.19],[0,2.40,-6.22],[0,2.88,-6.27]]);
  cord(ship,0x7a5640,.044,[[0,2.55,-5.56],[0,2.76,-6.07],[0,2.87,-6.24]]);
  const cabinZ=4.08;
  const cabinY=junkSection(4.72).floor;
  const cabinWood=new T.MeshStandardMaterial({
    color:0x665443,map:bareTimber,bumpMap:bareTimber,bumpScale:.014,roughness:.91
  });
  // The rear doorway faces the transom, with a low overhang and visible framing.
  panel(ship,0x594433,0,cabinY+.40,cabinZ,1.77,.82,1.49,cabinWood);
  panel(ship,0x4a3a2c,0,cabinY+.40,4.84,.68,.73,.043);
  for(let i=-4;i<=4;i++){
    const x=i*.072;
    panel(ship,i%2 ? 0x6e533b : 0x5f4d3a,x,cabinY+.40,4.868,.067,.70,.031);
  }
  for(const x of [-.86,-.37,.37,.86]){
    panel(ship,0x624c37,x,cabinY+.42,4.87,.067,.86,.066);
  }
  for(const side of [-1,1]){
    panel(ship,0x2e2a24,side*.897,cabinY+.55,4.18,.034,.30,.49);
    for(const dz of [-.17,-.08,.01,.10,.19]){
      panel(ship,0x674f3a,side*.92,cabinY+.55,4.18+dz,.026,.29,.029);
    }
  }
  panel(ship,0x87705a,0,cabinY+.85,cabinZ,2.03,.10,1.81,cabinWood);
  for(let i=-4;i<=4;i++){
    const x=i*.211;
    panel(ship,i%2 ? 0x5e5141 : 0x695746,x,cabinY+.909,cabinZ,.195,.033,1.74);
  }
  const transom=junkSection(lengths.sail[1]);
  for(const inset of [.27,.76]){
    const half=hullSide(transom,inset);
    cord(ship,0x664734,.043,[[-half*.98,transom.rail-inset,5.664],
      [0,transom.rail-inset+.018,5.777],[half*.98,transom.rail-inset,5.664]]);
  }
  for(const [z,w,d] of [[-2.23,1.33,.85],[2.03,1.44,.99]]){
    const floor=junkSection(z).floor;
    panel(ship,0x493a2e,0,floor+.12,z,w,.24,d);
    for(let i=-5;i<=5;i++){
      panel(ship,i%3 ? 0x967756 : 0x826648,i*w/12,floor+.261,z,w*.075,.079,d*.92);
    }
  }

  const windlassZ=-4.50, windlassFloor=junkSection(windlassZ).floor;
  solid(ship,cylinder,0x72543a,0,windlassFloor+.30,windlassZ,.16,1.33,.16).rotation.z=Math.PI/2;
  for(const x of [-.61,.61]) panel(ship,0x534131,x,windlassFloor+.20,windlassZ,.16,.40,.31);
  const junkMasts=[
    {z:-3.36,top:8.18,foot:.105,tip:.053},
    {z:.67,top:6.61,foot:.091,tip:.041}
  ];
  for(const {z,top,foot,tip} of junkMasts){
    spar(ship,0x674f38,0,z,junkSection(z).floor,top,foot,tip,.11);
    for(const side of [-1,1]){
      const end=z+1.22;
      const {beam,rail}=junkSection(end);
      cord(ship,0x887052,.012,[[0,top-.08,z+.11],
        [side*(beam-.10)*.48,(top+rail)*.50,z+.72],[side*(beam-.10),rail+.05,end]]);
    }
  }
  cord(ship,0x9a805a,.013,[[0,7.77,-3.25],[0,5.87,-4.23],[0,2.72,-5.77]]);
  cord(ship,0x9a805a,.012,[[0,6.27,.78],[0,4.78,-.89],[0,2.42,-2.30]]);


  const fabric = document.createElement('canvas');
  fabric.width = fabric.height = 256;
  const fabricBrush = fabric.getContext('2d');
  const weave = fabricBrush.createImageData(256,256);
  for(let y=0;y<256;y++){
    for(let x=0;x<256;x++){
      const grain = Math.sin(x*37.173+y*19.217)*43758.5453;
      const thread = (x%3===0 ? 11 : 0)+(y%4===0 ? 8 : 0);
      // ⭐2026-12-11：污渍改成**纵向条带**（雨痕/水渍沿帆的经向流下来），
      //   原来是 sin(x·.031 + y·.044) 的斜向正弦，一张贴图 repeat 四次就成了一片圆云斑，
      //   像 PS 的云彩滤镜。幅度也从 ±26 收到 ±15，脏要脏得细。
      const stain = 9*Math.sin(x*.021)+6*Math.sin(x*.063+y*.011)+5*Math.sin(y*.088+x*.019);
      // ⭐2026-12-11：基准从 206 提到 224 —— 206 相当于给帆面乘了 0.81 的灰，
      //   叠上海天环境光里的青调，帆就成了脏灰绿。真实帆布是很亮的米白，脏要脏在局部。
      const shade = 224+thread+stain+14*(grain-Math.floor(grain)-.5);
      const i = (y*256+x)*4;
      weave.data[i]=weave.data[i+1]=weave.data[i+2]=shade;
      weave.data[i+3]=255;
    }
  }
  fabricBrush.putImageData(weave,0,0);
  const canvasWeave = new T.CanvasTexture(fabric);
  canvasWeave.colorSpace = T.SRGBColorSpace;
  canvasWeave.wrapS = canvasWeave.wrapT = T.RepeatWrapping;
  // Repeat only the fine relief. The sailcloth photograph maps across each entire sail once.
  canvasWeave.repeat.set(4,5);
  canvasWeave.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const cloth=new T.MeshStandardMaterial({
    color:0xe7ddc6,map:canvasWeave,bumpMap:canvasWeave,bumpScale:.007,roughness:.94,vertexColors:true,side:T.DoubleSide
  });
  const smallCloth=new T.MeshStandardMaterial({
    color:0xc8ac82,map:canvasWeave,bumpMap:canvasWeave,bumpScale:.007,roughness:.96,vertexColors:true,side:T.DoubleSide
  });
  // ⭐2026-12-10：船模是「前樯大白帆 + 后樯较矮的旧色帆」，原建模把大小帆装反了
  const weatheredCloth=new T.MeshStandardMaterial({
    color:0xdccdb0,map:canvasWeave,bumpMap:canvasWeave,bumpScale:.007,roughness:.97,vertexColors:true,side:T.DoubleSide
  });
  photograph('historic-sailcloth',texture => {
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    for(const material of [cloth,smallCloth,weatheredCloth]){
      material.map=texture;
      material.needsUpdate=true;
    }
  });
  const rigs=[];
  function rigSail(boat,{z,bottom,top,width,head,x,shift,battens,yaw,clothMaterial}){
    const rig=new T.Group();
    rig.position.set(0,bottom,z);
    rig.rotation.y=yaw;
    boat.add(rig);
    rigs.push({rig,yaw});
    const across=52, down=battens*8;
    const profile=(u,v)=>{
      // ⭐2026-12-11：竹肋原来是严格等分的，帆面就成了「手风琴褶」。真实帆的肋是手工绷的，
      //   上密下疏、间距不等；把 v 做一次轻微的非线性重映射，肋距立刻有了手工感，
      //   而 cord 用的也是同一个 v，所以肋和鼓包仍然严格对齐。
      const w=v+.026*Math.sin(v*9.1)+.012*Math.sin(v*21.7);
      const span=T.MathUtils.lerp(width,head,w)+.13*Math.sin(Math.PI*w);
      const sag=Math.sin(Math.PI*u);
      // 帆布在两道竹肋之间是**鼓**的（鼓包平顶，不是正弦尖峰），肋底被竹竿压住不动。
      // `sin^0.78` 把拱形压平一点，才像绷住的布。
      const panel=Math.pow(Math.sin(Math.PI*((v*battens)%1)),.78);
      // 整片帆的吃风鼓包收到 .175（原 .22）：正面看帆宽 4.2 单位时，.22 让帆边外扩近 1 单位，
      // 叠上肋间鼓包就成了「手风琴褶」。真实帆在强风下也鼓，但轮廓不该是波浪边。
      const bend=sag*(.62+.38*Math.sin(Math.PI*w))*span*.129;
      const wrinkle=(.018*Math.sin(u*38+v*13)+.010*Math.sin(u*79-v*12))*sag;
      return [x+(u-.5)*span+shift*w-.12*sag*Math.sin(w*Math.PI),
        (top-bottom)*w+u*.37+v*u*.54-.14*sag,
        (u-.5)*.51+bend+.071*panel*sag+wrinkle];
    };
    const sail=new T.PlaneGeometry(1,1,across,down);
    const points=sail.attributes.position, coords=sail.attributes.uv;
    const color=[];
    for(let i=0;i<points.count;i++){
      const u=coords.getX(i),v=coords.getY(i);
      points.setXYZ(i,...profile(u,v));
      const streak=Math.sin(u*21.7+v*.8)*.031+Math.sin(u*71.3+v*1.6)*.019;
      const dirt=.11*Math.exp(-((u-.23)**2*34+(v-.12)**2*27));
      const tint=.98+streak-dirt;
      color.push(tint,tint-dirt*.045,tint-dirt*.15);
    }
    sail.setAttribute('color',new T.Float32BufferAttribute(color,3));
    sail.computeVertexNormals();
    rig.add(new T.Mesh(sail,clothMaterial));
    const broad=boat===ship;
    for(let row=0;row<=battens;row++){
      const v=row/battens;
      const edge=row===0||row===battens;
      const points=Array.from({length:27},(_,i)=>{
        const [x,y,z]=profile(i/26,v);
        return [x,y,z+(edge ? .032 : .026)];
      });
      // ⭐2026-12-11：竹肋原来是 1.4cm 粗、颜色又跟帆布几乎同调，远看帆面就是一整块软布。
      //   红头船的帆是横向竹肋撑出来的，肋必须是能看见的硬杆 —— 加粗到 2.9cm、
      //   压成深棕，肋间鼓包才有「被撑住」的参照物。
      if(broad||edge||row%2===0) cord(rig,edge ? 0x584532 : 0x795d3d,edge ? .029 : .018,points,32);
    }
    for(const u of [0,1]){
      const edge=Array.from({length:13},(_,i)=>profile(u,i/12));
      cord(rig,0xb4a584,.012,edge);
    }
    for(const v of [.24,.52,.81,.97]){
      const span=T.MathUtils.lerp(width,head,v)+.13*Math.sin(Math.PI*v);
      const [a,b,c]=profile(T.MathUtils.clamp(.5-(x+shift*v)/span,.08,.92),v);
      cord(rig,0x82725c,.013,[[0,b-.045,-.105],[a*.62,b-.039,c*.49],[a,b,c+.015]]);
    }
  }
  const mainSampanZ=-1.98;
  spar(wooden,0x69513b,0,mainSampanZ,woodenSection(mainSampanZ).floor,8.27,.062,.032,.20);
  rigSail(wooden,{z:-1.91,bottom:2.88,top:7.69,width:3.57,head:.37,x:.19,shift:-.43,battens:6,yaw:-.15,clothMaterial:smallCloth});
  for(const side of [-1,1]){
    const {beam,rail}=woodenSection(-2.60);
    cord(wooden,0x80715a,.014,[[0,8.21,-1.78],[side*.17,7.91,-2.31],
      [side*.68,4.25,-2.43],[side*(beam-.075),rail+.06,-2.60]],36);
  }

  // 前帆：最大、米白、竹条最密；后帆：更小、旧褐色
  // ⭐2026-12-10：船掉头正对镜头后，两帆若仍一左一右偏（-.50 / +.52），正面看就是"两片帆开窗"、
  //   还把桅杆夹在中间。改成同侧吃风（都偏屏幕右侧），前后帆叠成一片帆幕，正面构图才整。
  rigSail(ship,{z:-3.30,bottom:2.72,top:7.24,width:4.36,head:2.04,x:-.38,shift:-.29,battens:9,yaw:-.34,clothMaterial:cloth});
  rigSail(ship,{z:.73,bottom:2.68,top:5.88,width:3.34,head:1.47,x:-.24,shift:-.31,battens:7,yaw:-.36,clothMaterial:weatheredCloth});
  const pennant = new T.BufferGeometry().setFromPoints([
    new T.Vector3(0,0,0),new T.Vector3(.32,-.03,.055),new T.Vector3(0,-.18,0),
    new T.Vector3(0,-.18,0),new T.Vector3(.32,-.03,.055),new T.Vector3(.77,-.105,.165),
    new T.Vector3(0,-.18,0),new T.Vector3(.77,-.105,.165),new T.Vector3(.43,-.15,-.018)
  ]);
  pennant.computeVertexNormals();
  const flag=new T.Mesh(pennant,new T.MeshStandardMaterial({color:0xab4537,side:T.DoubleSide}));
  flag.position.set(0,8.15,-3.25);
  ship.add(flag);


  const matImage=document.createElement('canvas');
  matImage.width=512;
  matImage.height=256;
  const matBrush=matImage.getContext('2d');
  const matPixels=matBrush.createImageData(512,256);
  for(let y=0;y<256;y++){
    for(let x=0;x<512;x++){
      const step=(Math.floor(x/5)+Math.floor(y/4))%2;
      const fiber=step ? x%5 : y%4;
      const grain=(Math.sin(x*27.13+y*32.81)*4571.58)%1;
      const patina=8*Math.sin(x*.027+y*.079)+5*Math.cos(x*.063-y*.031);
      const binding=1.3-Math.abs(x%128-5);
      const tone=200+patina+grain*11+(fiber===0 ? -32 : fiber===1 ? 14 : 0)-Math.max(0,binding)*24;
      const i=(y*512+x)*4;
      matPixels.data[i]=tone;
      matPixels.data[i+1]=tone*.88;
      matPixels.data[i+2]=tone*.70;
      matPixels.data[i+3]=255;
    }
  }
  matBrush.putImageData(matPixels,0,0);
  const matTexture=new T.CanvasTexture(matImage);
  matTexture.colorSpace=T.SRGBColorSpace;
  matTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const matMaterial=new T.MeshStandardMaterial({
    color:0xffffff,map:matTexture,bumpMap:matTexture,bumpScale:.021,roughness:.96,side:T.DoubleSide
  });

  // One surface describes the woven roof and the timber that supports it.
  function roofPoint(u,v){
    const a=u*2-1;
    const arc=Math.cos(a*Math.PI/2);
    const width=1.02+.19*Math.sin(v*Math.PI);
    const warp=.014*Math.sin(u*14.2)*Math.sin(v*17.9);
    return [a*width,2.00+arc*.58+.08*Math.sin(v*Math.PI)+warp,-.50+4.50*v];
  }
  const canopy=new T.PlaneGeometry(1,1,56,36);
  const canopyPoints=canopy.attributes.position;
  const canopyUV=canopy.attributes.uv;
  for(let i=0;i<canopyPoints.count;i++) canopyPoints.setXYZ(i,...roofPoint(canopyUV.getX(i),canopyUV.getY(i)));
  canopy.computeVertexNormals();
  wooden.add(new T.Mesh(canopy,matMaterial));
  for(const v of [0,.19,.39,.60,.80,1]){
    const rib=Array.from({length:11},(_,i)=>{
      const [x,y,z]=roofPoint(i/10,v);
      return [x,y-(v===0||v===1 ? .007 : .04),z];
    });
    cord(wooden,v===0||v===1 ? 0x665038 : 0x73583c,.027,rib);
  }
  for(const v of [.29,.66]){
    const seam=Array.from({length:13},(_,i)=>{
      const [x,y,z]=roofPoint(i/12,v);
      return [x,y+.008,z];
    });
    cord(wooden,0x9c805c,.010,seam,20);
  }
  for(const u of [0,1]){
    const binder=Array.from({length:9},(_,i)=>roofPoint(u,i/8));
    cord(wooden,0x765b3b,.029,binder);
    for(const v of [.10,.50,.90]){
      const [x,y,z]=roofPoint(u,v);
      const floor=woodenSection(z).floor;
      const foot=x*.94;
      panel(wooden,0x523e2c,foot,floor+.045,z,.20,.10,.19);
      cord(wooden,0x675039,.041,[[foot,floor+.05,z],[x*.97,(floor+y)*.5,z-.025],[x,y-.035,z]]);
      const band=solid(wooden,new T.TorusGeometry(.041,.009,7,20),0x978360,x,y-.130,z,1,1,1);
      band.rotation.x=-Math.PI/2;
    }
  }

  function ropeCoil(boat,section,x,z,radius){
    const y=section(z).floor+.033;
    const points=Array.from({length:47},(_,i)=>{
      const a=i/46*Math.PI*6;
      const r=radius*(.56+.44*i/46);
      return [x+Math.cos(a)*r,y+.009*Math.sin(a*1.8),z+Math.sin(a)*r*.80];
    });
    points.push([x+radius*.91,y,z-.12],[x+radius*1.21,y+.007,z-.22]);
    cord(boat,0x9a815a,.017,points,55);
  }
  const parcelMaterials=[0x9d815c,0xb19870,0x827156].map(color=>new T.MeshStandardMaterial({
    color,map:canvasWeave,bumpMap:canvasWeave,bumpScale:.009,roughness:1
  }));
  for(const [x,z,w,h,d,angle,shade] of [
    [-.30,-3.86,.38,.19,.31,-.10,1],[.17,-3.78,.42,.23,.33,.06,0],
    [-.23,-3.32,.46,.23,.38,.10,0],[.27,-3.30,.36,.17,.27,-.12,2],
    [-.43,-.87,.40,.24,.37,.09,2],[-.14,-.65,.34,.22,.31,-.07,0],
    [.32,-.67,.32,.18,.28,-.06,1]
  ]){
    const bundle=new T.Group();
    bundle.position.set(x,woodenSection(z).floor+.006,z);
    bundle.rotation.y=angle;
    wooden.add(bundle);
    panel(bundle,0,0,h*.49,0,w,h,d,parcelMaterials[shade]);
    for(const side of [-1,1]){
      const a=side*w*.23;
      cord(bundle,0x826b49,.012,[[a,0,-d*.49],[a,h*.85,-d*.49],[a,h*.96,-d*.41],
        [a,h*.99,d*.40],[a,h*.86,d*.49],[a,0,d*.49]],16);
    }
    cord(bundle,0xa08a61,.010,[[-w*.43,h*.93,.01],[0,h*1.02,.015],[w*.43,h*.93,.01]],12);
  }
  for(const [x,z,r] of [[-.74,-4.19,.21],[.77,-4.20,.22],[-.66,4.26,.22]]){
    ropeCoil(wooden,woodenSection,x,z,r);
  }
  for(const [x,z,r] of [[-.65,-4.25,.24],[.56,-4.49,.24],[1.02,1.46,.23],[-.96,2.36,.19]]){
    ropeCoil(ship,junkSection,x,z,r);
  }
  // Rounded stern rails and a low footboard keep the aft end recognizable from the new view.
  const stern=woodenSection(lengths.wood[1]);
  cord(wooden,0x6d5339,.065,[[-.96,stern.rail+.08,5.29],[-.48,stern.rail+.13,5.53],
    [.48,stern.rail+.13,5.53],[.96,stern.rail+.08,5.29]]);
  const sternCourse=stern.rail-.37;
  const sternHalf=hullSide(stern,.37);
  cord(wooden,0x785e41,.033,[[-sternHalf,sternCourse,5.395],
    [0,sternCourse+.023,5.519],[sternHalf,sternCourse,5.395]]);
  const footboard=woodenSection(4.78);
  panel(wooden,0x60503c,0,footboard.floor+.039,4.78,footboard.halfDeck*1.85,.097,.22,cabinWood);
  const bowFoot=woodenSection(-4.91);
  panel(wooden,0x5f4c35,0,bowFoot.floor+.081,-4.91,bowFoot.halfDeck*1.55,.17,.19,cabinWood);
  cord(wooden,0x68513b,.063,[[0,.24,-5.63],[0,.90,-5.67],[0,1.64,-5.70],[0,1.81,-5.64]]);
  for(const side of [-1,1]){
    const runner=Array.from({length:30},(_,i)=>{
      const z=-5.37+10.60*i/29;
      const s=woodenSection(z);
      return [side*(hullSide(s,.13)+.015),s.rail-.13,z];
    });
    cord(wooden,0x7b6447,.038,runner,59);
    for(const z of [-3.60,-1.01,1.54,3.70]){
      const s=woodenSection(z);
      const x=side*(s.beam-.035);
      cord(wooden,0xb5a078,.017,[[x,s.rail-.09,z-.043],[x+side*.066,s.rail,z-.043],
        [x,s.rail+.066,z],[x-side*.067,s.rail,z+.041],[x,s.rail-.09,z+.041]],16);
    }
  }

  // Period coastal passenger-cargo steamer used for the return journey.
  // The newspaper records the ship's name, but gives no details of its hull or livery.

  // ⭐2026-12-11 ── 轮船的上层建筑：纯色方块 → 喷涂钢板 ─────────────────────
  // `panel()` 原来只给纯色材质，于是整个上建是几块奶白/米色的完美平面，边缘一硬，
  // 读起来就是「方块摞方块」。真实钢船的上建面上全是信息：横向板缝、错开的对接缝、
  // 一列列铆钉、从缝口往下流的锈痕。下面这张图只画这些，颜色仍由 material.color 决定，
  // 所以一块材质能同时服务奶油白、灰米、深褐几种漆色。
  function sprayedSteel(){
    const image=document.createElement('canvas');
    image.width=512;
    image.height=256;
    const brush=image.getContext('2d');
    brush.fillStyle='#f7f5f0';
    brush.fillRect(0,0,512,256);
    const rows=4, rowH=256/rows;
    for(let i=0;i<rows;i++){
      const y=i*rowH;
      // 每一行钢板亮度略异，否则整面像印刷稿
      brush.fillStyle=i%2 ? 'rgba(238,236,228,.38)' : 'rgba(249,247,241,.38)';
      brush.fillRect(0,y,512,rowH);
      // 横向板缝：一条暗线 + 上缘受光。对比刻意压到 .28 —— 太强会读成瓷砖缝。
      brush.fillStyle='rgba(118,114,102,.28)';
      brush.fillRect(0,y,512,2);
      brush.fillStyle='rgba(255,255,252,.26)';
      brush.fillRect(0,y+2,512,1);
      // 纵向对接缝：逐行错开，缝上一列铆钉
      const step=132+i*61;
      for(let x=((i*97)%step);x<512;x+=step){
        brush.fillStyle='rgba(126,122,110,.19)';
        brush.fillRect(x,y,1.6,rowH);
        for(let ry=y+5;ry<y+rowH-4;ry+=15){
          brush.fillStyle='rgba(110,106,96,.30)';
          brush.fillRect(x-2.6,ry,4,4);
          brush.fillStyle='rgba(255,255,250,.34)';
          brush.fillRect(x-2.6,ry,4,1.4);
        }
      }
      // 锈痕：从板缝往下晕开的橙褐（钢船最认得出的一处细节）
      for(let k=0;k<3;k++){
        const rx=(i*173+k*211)%512, run=12+((i*29+k*47)%46);
        const stain=brush.createLinearGradient(0,y,0,y+run);
        stain.addColorStop(0,'rgba(126,78,40,.22)');
        stain.addColorStop(.45,'rgba(142,94,52,.11)');
        stain.addColorStop(1,'rgba(152,106,60,0)');
        brush.fillStyle=stain;
        brush.fillRect(rx,y,1.6+((i+k)%4)*.9,run);
      }
    }
    const texture=new T.CanvasTexture(image);
    texture.colorSpace=T.SRGBColorSpace;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    // ExtrudeGeometry 的顶/底面 UV 是 -0.43..0.43 的局部坐标，不是 0..1；
    // repeat 1.35 让一块面板上落下一轮多一点板缝，密度才像真船的钢板。
    texture.repeat.set(1.35,1.35);
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const plateSkin=sprayedSteel();
  const plateMats=new Map();
  function platePanel(color,x,y,z,w,h,d){
    if(!plateMats.has(color)){
      plateMats.set(color,new T.MeshStandardMaterial({
        color,map:plateSkin,bumpMap:plateSkin,bumpScale:.008,
        roughnessMap:plateSkin,roughness:.80,metalness:.10
      }));
    }
    return panel(steamer,color,x,y,z,w,h,d,plateMats.get(color));
  }

  const ivory=0xd8cbb8, trim=0xa29683, iron=0x4a4841, glass=0x424b46;
  // ⭐2026-12-11：玻璃原来和栏杆共用「纯色哑光」那一套，黑得像贴纸。
  //   给到高金属度 + 低粗糙度，并借已经烘好的海天环境贴图（scene.environment）反射一层天光，
  //   船窗才有「里面有暗、上面有反光」的两层结构。
  const glassMaterial=new T.MeshStandardMaterial({
    color:0x1e292b,metalness:.74,roughness:.11,envMapIntensity:2.4
  });
  materials.set(glass,glassMaterial);
  function cabinWindow(x,y,z,rotation,width,height){
    panel(steamer,trim,x,y,z,width,height,.033).rotation.y=rotation;
    panel(steamer,glass,x+Math.sin(rotation)*.018,y,z+Math.cos(rotation)*.018,width*.76,height*.74,.018).rotation.y=rotation;
  }
  const lowerDeckY=2.24, upperDeckY=3.02;
  platePanel(0x9d8e76,0,2.25,-.04,2.12,.12,5.03);
  platePanel(0xbeaf97,0,3.02,-.23,2.03,.10,4.64);
  platePanel(0xb6ab97,0,1.68,-.09,1.65,.43,4.45);
  platePanel(0xc6bdad,0,2.60,-.66,1.65,.72,3.70);
  for(const side of [-1,1]){
    for(const z of [-2.46,-1.90,-1.34,-.78,-.22,.34,.90,1.46,2.02]){
      panel(steamer,ivory,side*.99,1.87,z,.075,.70,.073);
      if(z<1.50) cabinWindow(side*.825,2.66,z,side*Math.PI/2,.30,.29);
    }
    const openRail=[[-2.50,1.03],[-1.6,1.04],[0,1.04],[1.42,1.03],[2.21,.96]];
    for(const lift of [.12,.25]){
      cord(steamer,ivory,.015,openRail.map(([z,x])=>[side*x,lowerDeckY+lift,z]));
    }
    for(const [z,x] of openRail) spar(steamer,ivory,side*x,z,lowerDeckY-.02,lowerDeckY+.26,.017,.014,0,1.85);
    for(const [a,b] of [[-7.66,-2.61],[2.43,7.99]]){
      const points=[];
      for(let n=0;n<14;n++){
        const z=T.MathUtils.lerp(a,b,n/13), {beam,rail}=steamerSection(z);
        const x=side*(beam-.052);
        points.push([x,rail+.245,z]);
        spar(steamer,0xa0a097,x,z,rail-.08,rail+.25,.015,.013,0,1.85);
      }
      cord(steamer,0xbdb5a4,.014,points);
      cord(steamer,0x989990,.011,points.map(([x,y,z])=>[x,y-.102,z]));
    }
  }
  const steamStern=steamerSection(lengths.steam[1]);
  for(const rise of [.11,.26]){
    const y=steamStern.rail+rise;
    cord(steamer,ivory,.014,[[-.88,y,8.00],[-.65,y,8.43],[-.31,y,8.57],
      [.31,y,8.57],[.65,y,8.43],[.88,y,8.00]]);
  }
  for(const x of [-.62,-.32,0,.32,.62]){
    spar(steamer,ivory,x,8.52-Math.abs(x)*.18,steamStern.rail-.10,steamStern.rail+.27,.016,.014,0,1.85);
  }

  // ⭐2026-12-11 ── 救生圈 ──────────────────────────────────────────────────
  // 「像现实生活」往往不靠再加多边形，而靠生活痕迹：干净的白栏杆、方正的上建、无人的甲板，
  // 缺的正是人的痕迹。救生圈几何极省（一个 Torus + 四段红漆），但它是整船颜色对比最强的
  // 一处，正好点破套件模型那种「闷」。
  const buoyRing=new T.TorusGeometry(.145,.048,10,28);
  const buoyBand=new T.TorusGeometry(.145,.052,7,5,Math.PI/4.6);
  function lifebuoy(x,y,z,facing){
    solid(steamer,buoyRing,0xe9e3d3,x,y,z,1,1,1).rotation.y=facing;
    for(let i=0;i<4;i++){
      const band=solid(steamer,buoyBand,0xb03328,x,y,z,1,1,1);
      band.rotation.y=facing;
      band.rotation.z=i*Math.PI/2+Math.PI/9;
    }
  }
  for(const side of [-1,1]) lifebuoy(side*1.08,2.47,-1.78,side*Math.PI/2);
  lifebuoy(1.08,2.47,.86,Math.PI/2);

  const bridgeZ=-2.18, bridgeFront=-2.85;
  platePanel(ivory,0,3.29,bridgeZ,1.65,.53,1.30);
  platePanel(0x62625a,0,3.58,bridgeZ,1.83,.085,1.48);
  for(const x of [-.59,-.29,0,.29,.59]) cabinWindow(x,3.35,bridgeFront,Math.PI,.25,.245);
  for(const x of [-.54,-.19,.19,.54]) cabinWindow(x,3.33,-1.519,0,.24,.25);
  for(const x of [-.58,-.23,.23,.58]) cabinWindow(x,2.64,1.198,0,.27,.28);
  for(const x of [-.55,.55]){
    spar(steamer,ivory,x,1.55,2.31,2.75,.018,.018,0,1.85);
    spar(steamer,ivory,x,1.71,2.31,2.75,.018,.018,0,1.85);
  }
  const portholeFace=document.createElement('canvas');
  portholeFace.width=portholeFace.height=64;
  const portholeBrush=portholeFace.getContext('2d');
  for(const [radius,color] of [[25,'#8e7b61'],[20,'#4a4034'],[15,'#1c2523']]){
    portholeBrush.fillStyle=color;
    portholeBrush.beginPath();
    portholeBrush.arc(32,32,radius,0,2*Math.PI);
    portholeBrush.fill();
  }
  const portholeTexture=new T.CanvasTexture(portholeFace);
  portholeTexture.colorSpace=T.SRGBColorSpace;
  const portholeMaterial=new T.MeshStandardMaterial({
    map:portholeTexture,alphaTest:.35,side:T.DoubleSide,roughness:.71
  });
  for(const side of [-1,1]){
    const positions=[-7.1,-5.9,-5.15,-4.45,-3.96,-3.31,-2.67,-1.96,-1.45,-.79,-.21,.42,1.03,1.67,2.29,3.08,3.61,4.42,5.23,6.03,7.00,7.52];
    for(const [i,z] of positions.entries()) paintHullMark(steamer,steamerSection,side,z,.35,i%4===0?.178:.145,.128,portholeMaterial);
  }
  platePanel(0xc1b49f,0,2.30,2.04,1.88,.11,.87);
  platePanel(0xa19584,0,2.99,2.04,1.99,.09,.87);
  for(const x of [-.89,-.57,-.26,.26,.57,.89]){
    spar(steamer,ivory,x,2.41,2.35,2.96,.016,.014,0,1.85);
  }
  for(const lift of [.16,.29]){
    cord(steamer,ivory,.014,[[-.92,2.37+lift,1.62],[-.92,2.37+lift,2.39],
      [0,2.37+lift,2.49],[.92,2.37+lift,2.39],[.92,2.37+lift,1.62]]);
  }
  platePanel(0xa99a80,0,2.74,1.50,1.43,.09,.47);
  for(const x of [-.61,.61]){
    const travel=.88, z=2.18;
    for(let i=0;i<8;i++){
      const step=i/8;
      panel(steamer,0x87735a,x,1.55+step*.69,z+travel*(1-step),.25,.049,.141);
    }
    for(const d of [-.135,.135]) cord(steamer,ivory,.013,
      [[x+d,1.80,3.06],[x+d,2.18,2.59],[x+d,2.48,2.19]]);
  }

  const dinghyHull=new T.LatheGeometry([
    [0,-.11],[.42,-.108],[.62,-.085],[.84,-.040],[.96,.025],[1,.111],
    [.93,.111],[.88,.040],[.72,-.025],[.51,-.067],[0,-.072]
  ].map(([r,y])=>new T.Vector2(r,y)),44);
  const boatTimber=new T.MeshStandardMaterial({
    color:0xad9169,map:bareTimber,bumpMap:bareTimber,bumpScale:.011,roughness:.94
  });
  const lifeboatZ=.16;
  for(const side of [-1,1]){
    const x=side*1.11;
    solid(steamer,dinghyHull,0,x,2.96,lifeboatZ,.215,1.65,1.04,boatTimber);
    panel(steamer,0, x,2.87,lifeboatZ,.24,.033,1.35,boatTimber);
    for(const z of [-.62,-.25,.13,.52,.88]){
      const span=.38*Math.sqrt(1-((z-lifeboatZ)/1.05)**2);
      panel(steamer,0x8c7251,x,3.03,z,span,.026,.075);
    }
    for(const edge of [-1,1]){
      const sideRail=Array.from({length:17},(_,i)=>{
        const a=Math.PI*i/16;
        return [x+edge*.207*Math.sin(a),3.143,lifeboatZ+1.035*Math.cos(a)];
      });
      cord(steamer,0x65513c,.019,sideRail);
    }
    for(const z of [lifeboatZ-.64,lifeboatZ+.64]){
      cord(steamer,0x9a9080,.022,[[side*1.01,2.24,z],[side*1.28,2.90,z],
        [side*1.36,3.29,z],[side*1.30,3.43,z],[x,3.43,z]]);
      cord(steamer,0x746a58,.009,[[x,3.43,z],[x,3.23,z],[x,3.075,z]]);
    }
  }
  for(const [z,width,length] of [[-5.91,1.37,1.99],[4.26,1.53,1.95],[6.43,1.18,1.21]]){
    const y=steamerSection(z).floor;
    platePanel(0x49453e,0,y+.098,z,width+.10,.18,length+.12);
    for(let i=0;i<7;i++){
      const along=z+(i-3)*length/7;
      panel(steamer,i%2?0x9c8a71:0xad9b82,0,y+.204,along,width,.065,length*.132);
    }
    for(const x of [-width*.42,width*.42]){
      box(steamer,0x5a5144,x,y+.246,z,.026,.019,length*.98);
    }
  }
  for(const z of [-7.29,7.49]){
    const {floor,beam}=steamerSection(z);
    for(const side of [-1,1]){
      const x=side*beam*.63;
      platePanel(iron,x,floor+.035,z,.23,.07,.25);
      solid(steamer,cylinder,iron,x,floor+.103,z,.057,.15,.106);
      solid(steamer,cylinder,0x646157,x,floor+.186,z,.079,.044,.139);
    }
  }
  const winchZ=-4.63;
  const winchY=steamerSection(winchZ).floor;
  platePanel(0x574f42,0,winchY+.059,winchZ,.69,.12,.48);
  solid(steamer,cylinder,0x5c5346,0,winchY+.23,winchZ,.13,.66,.13).rotation.z=Math.PI/2;
  for(const x of [-.29,.29]){
    solid(steamer,cylinder,0x4a443b,x,winchY+.23,winchZ,.16,.051,.16).rotation.z=Math.PI/2;
  }
  for(const z of [-7.48,7.30]){
    const y=steamerSection(z).floor;
    solid(steamer,cylinder,iron,0,y+.16,z,.106,.26,.18);
    solid(steamer,cylinder,0x746656,0,y+.298,z,.138,.058,.235);
  }

  const funnelZ=-.60;
  const funnelTop=6.15;  // ⭐2026-12-10：抬高烟囱，轮船轮廓不再矮于红头船
  const funnelBase=upperDeckY+.04;
  const funnelScale=(funnelTop-funnelBase)/1.28;
  const funnelProfile=[[0,0],[.265,0],[.265,.05],[.245,.097],[.230,1.04],[.231,1.064],[.226,1.21],
    [.235,1.23],[.235,1.28],[.191,1.28],[.183,1.25],[.179,1.065],[0,1.065]];
  const funnel=new T.LatheGeometry(funnelProfile.map(([x,y])=>new T.Vector2(x,y)),56);
  const funnelPaint=[];
  const funnelPoints=funnel.attributes.position;
  const funnelBody=new T.Color(0x967244), funnelRim=new T.Color(0x292825);
  for(let i=0;i<funnelPoints.count;i++){
    const y=funnelPoints.getY(i);
    const angle=Math.atan2(funnelPoints.getZ(i),funnelPoints.getX(i));
    const weathering=.90+.062*Math.sin(angle*4+y*38)+.038*Math.sin(angle*19+y*14);
    const color=funnelBody.clone().lerp(funnelRim,T.MathUtils.smoothstep(y,.93,1.14)).multiplyScalar(weathering);
    funnelPaint.push(color.r,color.g,color.b);
  }
  funnel.setAttribute('color',new T.Float32BufferAttribute(funnelPaint,3));
  const stack=new T.Mesh(funnel,new T.MeshStandardMaterial({
    vertexColors:true,bumpMap:grit,bumpScale:.009,roughness:.87,metalness:.14
  }));
  stack.position.set(0,funnelBase,funnelZ);
  stack.scale.set(1/1.85,funnelScale,1);
  steamer.add(stack);
  // ⭐2026-12-11：烟囱筒身原来从底到顶一个色号，正面看就是个棕色保温杯。
  //   加三道铁环箍（略大于筒径，露出来一丢丢），轮廓立刻被「箍」打断，读成钢制烟囱。
  //   用开口的圆柱而不是 Torus：Torus 在 x/y 两个方向都有半径，被父级 1.85 倍横向拉伸后
  //   会变成椭圆，跟已经补偿成圆的筒身对不上。
  const hoop=new T.CylinderGeometry(.238,.238,.028,26,1,true);
  for(const lift of [.34,.74,1.10]){
    solid(steamer,hoop,0x4b463d,0,funnelBase+lift*funnelScale,funnelZ,1/1.85,1,1);
  }
  // ⭐2026-12-11：通风筒顶原来是一个半球（SphereGeometry(1,26,16,0,π)）扣在细杆上，
  //   远看就是四个白球摆在上建顶上 —— leg2 特写里最像「玩具」的一处。
  //   换成车削出来的蘑菇形风帽：颈 → 喉 → 外翻的檐 → 内侧收口，轮廓才像老式黄铜风筒。
  const ventProfile=[[0,.002],[.055,.004],[.062,.028],[.086,.062],[.104,.104],
    [.112,.140],[.106,.150],[.060,.152],[.052,.166],[.030,.176],[0,.178]];
  const ventCowl=new T.LatheGeometry(ventProfile.map(([r,y])=>new T.Vector2(r,y)),30);
  for(const [x,z] of [[-.48,-.67],[.48,-.65],[-.46,.39],[.46,.45]]){
    const pipe=solid(steamer,cylinder,ivory,x,3.24,z,.056,.40,.056);
    pipe.scale.x=.056/1.85;         // 圆柱同样要抵掉整船横向拉伸，否则成了扁管
    const cowl=solid(steamer,ventCowl,ivory,x,3.40,z,1,1,1);
    cowl.scale.x=1/1.85;
  }
  for(const [z,top] of [[-5.15,7.20],[4.90,7.35]]){  // ⭐桅杆同步抬高
    const {floor}=steamerSection(z);
    spar(steamer,0x856b4b,0,z,floor,top,.060,.026,.16,1.85);
    const boom=z<0 ? z+.94 : z-.91;
    cord(steamer,0x978575,.027,[[0,2.34,z],[0,2.91,(z+boom)*.5],[0,3.51,boom]]);
    cord(steamer,0x777267,.009,[[0,top-.13,z+.15],[0,4.45,boom*.48+z*.52],[0,3.49,boom]]);
    for(const side of [-1,1]) cord(steamer,0x747267,.009,
      [[0,top-.22,z+.15],[side*.48,3.14,z+.16],[side*.94,steamerSection(z+.42).rail+.10,z+.42]]);
  }

  const smokeImage=document.createElement('canvas');
  smokeImage.width=smokeImage.height=64;
  const smokeBrush=smokeImage.getContext('2d');
  const soot=smokeBrush.createRadialGradient(31,33,1,32,32,31);
  soot.addColorStop(0,'#312e28e0');
  soot.addColorStop(.47,'#51483e78');
  soot.addColorStop(1,'#655c5200');
  smokeBrush.fillStyle=soot;
  smokeBrush.fillRect(0,0,64,64);
  const smokeMap=new T.CanvasTexture(smokeImage);
  const smoke=Array.from({length:12},() => {
    const puff=new T.Sprite(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false}));
    steamer.add(puff);
    return puff;
  });
  const vessels=[wooden,ship,steamer];
  for(const boat of vessels) boat.traverse(object => {
    if(!object.isMesh) return;
    object.castShadow = !object.userData.hullMark;
    object.receiveShadow = true;
  });

  const trafficModels=[];
  function trafficModel(type){
    if(trafficModels[type]) return trafficModels[type].clone();
    const source=vessels[type];
    source.updateWorldMatrix(true,true);
    const local=source.matrixWorld.clone().invert();
    const parts=[];
    const extent=new T.Vector3();
    source.traverse(part=>{
      if(!part.isMesh || part.material.transparent) return;
      const transform=local.clone().multiply(part.matrixWorld);
      if(!part.geometry.boundingBox) part.geometry.computeBoundingBox();
      part.geometry.boundingBox.clone().applyMatrix4(transform).getSize(extent);
      const area=Math.max(extent.x*extent.y,extent.x*extent.z,extent.y*extent.z);
      parts.push({part,transform,area});
    });
    const model=new T.Group();
    model.scale.copy(source.scale);
    // Other ships reuse the hull, sails, and larger fixtures. Close-up trim stays on the player ship.
    parts.sort((a,b)=>b.area-a.area).slice(0,36).forEach(({part,transform})=>{
      const mesh=new T.Mesh(part.geometry,part.material);
      transform.decompose(mesh.position,mesh.quaternion,mesh.scale);
      model.add(mesh);
    });
    trafficModels[type]=model;
    return model.clone();
  }
  let wreckModel, wreckPieces=[];
  function breakShip(period){
    wreckModel=trafficModel(period);
    wreckModel.position.copy(vessels[period].position);
    const hull=wreckModel.children.find(piece=>piece.geometry.userData.stripIndexCount);
    if(hull){
      const geometry=hull.geometry;
      const indices=geometry.index.array;
      const strips=geometry.userData.stripIndexCount;
      const middle=strips/2, capEnd=strips+(indices.length-strips)/2;
      hull.removeFromParent();
      for(const [start,end] of [[0,middle],[middle,strips]]){
        const fragment=hull.clone();
        fragment.geometry=geometry.clone();
        const cap=start===0 ? indices.slice(strips,capEnd) : indices.slice(capEnd);
        fragment.geometry.setIndex([...indices.slice(start,end),...cap]);
        fragment.userData.wreckHull=true;
        wreckModel.add(fragment);
      }
    }
    wreckModel.name='player-wreck';
    wreckPieces=wreckModel.children.map(piece=>({piece,position:piece.position.clone(),rotation:piece.rotation.clone()}));
    scene.add(wreckModel);
  }
  const hulls=[wooden,ship,steamer].map((vessel,index)=>{
    const [bow,stern]=lengths[['wood','sail','steam'][index]];
    const section=[woodenSection,junkSection,steamerSection][index];
    const stations=Array.from({length:17},(_,station)=>{
      const z=T.MathUtils.lerp(bow,stern,station/16);
      return [(section(z).beam+.058)*vessel.scale.x,z*vessel.scale.z];
    });
    return {points:qiaopiHullOutline(stations),z:vessel.position.z};
  });
  const coastline=createQiaopiSeaCoast(T,scene,grit,timberGrain,coastTexture,trafficModel,hulls);

  const gullShape=new T.Shape();
  gullShape.moveTo(.02,.10);
  gullShape.bezierCurveTo(.22,.26,.47,.18,.72,.05);
  gullShape.quadraticCurveTo(.83,-.02,.89,-.16);
  gullShape.quadraticCurveTo(.66,-.07,.47,-.08);
  gullShape.quadraticCurveTo(.28,-.17,.03,-.11);
  const gullWing=new T.ShapeGeometry(gullShape,12);
  gullWing.rotateX(-Math.PI/2);
  const wingPaint=[];
  const cream=new T.Color(0xe9e8d9), charcoal=new T.Color(0x495458);
  const wingPoints=gullWing.attributes.position;
  for(let i=0;i<wingPoints.count;i++){
    const shade=cream.clone().lerp(charcoal,T.MathUtils.smoothstep(wingPoints.getX(i),.62,.87));
    wingPaint.push(shade.r,shade.g,shade.b);
  }
  gullWing.setAttribute('color',new T.Float32BufferAttribute(wingPaint,3));
  const wingMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const gullBody=new T.SphereGeometry(1,10,6);
  const birds=new T.Group();
  birds.name='gulls';
  scene.add(birds);
  const gulls=[
    [-26,8.0,-33,3.8,.48],
    [-33,6.9,-41,3.9,.68],
    [21,11.8,-31,-3.45,.85],
    [34,8.3,-64,-4.6,1]
  ].map(([x,y,z,speed,size]) => {
    const bird=new T.Group();
    bird.scale.setScalar(size);
    birds.add(bird);
    solid(bird,gullBody,0xe2e2d2,0,0,0,.079,.079,.22);
    const wings=[1,-1].map(side => {
      const wing=new T.Mesh(gullWing,wingMaterial);
      wing.scale.x=side;
      bird.add(wing);
      return wing;
    });
    bird.rotation.y=speed>0 ? -1.08 : 1.02;
    return {bird,wings,x,y,z,speed};
  });

  let sizeW=0,sizeH=0,activePeriod=-1,lastPose='';
  const defaultVoyage=qiaopiSeaVoyage('马尼拉',1890,1890);
  const motion = [
    {strength:.48,foam:[.64,.86]},
    {strength:.72,foam:[.87,1.06]},
    // 轮船船体加宽后尾流也要跟着变宽，否则窄尾流配宽船身像贴上去的两条白线。
    {strength:1,foam:[1.12,1.75]}
  ];
  const calmFog=new T.Color(0x9caaac), stormFog=new T.Color(0x78898e);
  return {
    // 调试口：探针要能按名字/包围盒定位构件，否则只能靠「逐个注释再截图」猜。
    scene,
    vessels,
    ready,
    camera,
    bumpBoats:coastline.bumpBoats,
    resetBoatBumps:coastline.resetBoatBumps,
    render(time,progress,still,period,w=canvas.clientWidth,h=canvas.clientHeight,x=0,heading=0,throttle=0,
      viewYaw=0,viewPitch=0,z=-qiaopiSeaDistance*progress,voyage=defaultVoyage,compileOnly=false,wreckTime=null) {
      if(!w || !h) return;
      if(still){
        const pose=[w,h,period,x,z,heading,viewYaw,viewPitch,throttle,voyage.id,voyage.key,wreckTime].join(',');
        if(!dirty && pose===lastPose) return;
        lastPose=pose;
      }
      dirty=false;
      travel.value=-z;
      lateralOffset.value=x;
      routeCurve.value=voyage.curve;
      routeEnd.value=voyage.berth.along;
      berthX.value=voyage.berth.x;
      coastline.group.position.set(-x,0,-z);
      coastline.setVoyage(period,voyage);
      const yaw=heading+viewYaw;
      const pitch=.095+viewPitch;
      const distance=period===2?21:19;
      const radius=Math.cos(pitch)*distance;
      const focusY=period===2?4.8:4.15;
      camera.position.set(Math.sin(yaw)*radius,focusY+Math.sin(pitch)*distance,Math.cos(yaw)*radius);
      camera.lookAt(0,focusY,0);

      bearing.value.set(Math.cos(heading),Math.sin(heading));
      const conditions=qiaopiSeaWeather(progress,x);
      coastline.animate(time,conditions.wind,still,x,z);
      const roll=still ? 0 : Math.sin(time*1.7)*(.012+conditions.wind*.041);
      const pitchMotion=still ? 0 : Math.cos(time*1.47)*(.009+conditions.wind*.025);
      vessels[period].rotation.set(pitchMotion,heading,roll,'YXZ');
      cloudDrift.value=still ? 0 : time*.027+progress*2.8;
      weather.value=conditions.rain;
      wind.value=conditions.wind;
      const azimuth=-2.15+voyage.course+1.04*progress;
      sun.position.set(31*Math.sin(azimuth),38+6*Math.sin(Math.PI*progress),31*Math.cos(azimuth));
      sun.intensity=2.35-conditions.wind*.20-conditions.rain*.78;
      scene.fog.color.copy(calmFog).lerp(stormFog,weather.value*.77);
      scene.fog.density=.0039+conditions.wind*.0005+weather.value*.0038;
      if(w!==sizeW || h!==sizeH){
        sizeW=w;
        sizeH=h;
        camera.aspect=w/h;
        camera.fov=51+(1-Math.min(1,camera.aspect/1.45))*23;
        camera.updateProjectionMatrix();
        // 约 240 万渲染像素封顶，避免高分屏把海面着色成本放大数倍。
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.35,Math.sqrt(2400000/(w*h))));
        renderer.setSize(w,h,false);
      }
      air.value=still ? 2 : time;
      const {strength,foam}=motion[period];
      if(period!==activePeriod){
        activePeriod=period;
        vessels.forEach((boat,index) => {boat.visible=index===period;});
        wakeSize.value.set(...foam);
        wakeCenter.value=vessels[period].position.z;
      }
      if(wreckTime!==null){
        if(!wreckModel) breakShip(period);
        vessels[period].visible=false;
        wreckModel.rotation.y=heading;
        const t=still?1.3:wreckTime;
        wreckPieces.forEach(({piece,position,rotation},index)=>{
          const hull=piece.userData.wreckHull;
          const side=index%2?1:-1;
          piece.position.set(position.x+side*t*(hull?.75:1+(index%5)*.38),
            position.y+(hull?0:Math.sin(index*1.9)*Math.min(1,t))-.92*t*t,
            position.z+(hull?side*2.8:Math.sin(index*2.6)*2)*t);
          piece.rotation.set(rotation.x+side*t*(hull?.36:.82),rotation.y,rotation.z+side*t*(hull?.2:.65));
        });
      }else if(wreckModel){
        for(const {piece} of wreckPieces) if(piece.userData.wreckHull) piece.geometry.dispose();
        wreckModel.removeFromParent();
        wreckModel=null;
        wreckPieces=[];
        vessels[period].visible=true;
      }
      river.value=(period===0?.85:.63)*(1-T.MathUtils.smoothstep(Math.hypot(x,z),35,120));
      wake.value=strength*(.10+.90*Math.min(1.25,Math.abs(throttle)));
      const nearby=voyage.sites.map(site=>({site,distance:(site.x-x)**2+(site.z-z)**2}))
        .sort((a,b)=>a.distance-b.distance);
      swellBanks.value.forEach((entry,i)=>{
        const {x,z,rx,rz,h,reef}=nearby[i].site;
        const foot=reef?.90:.92*Math.sqrt(1-(.68/(.78*(h+.68)))**.8);
        entry.set(x,z,rx*foot,rz*foot);
      });
      const cell=Math.floor((-z+15)/57);
      fish.value.forEach((entry,i)=>{
        const school=cell+Math.floor(i/4)-1;
        const ahead=25+school*57;
        const turn=air.value*.64+school*1.7+(i%4)*.09;
        const cruise=qiaopiSeaRouteX(T.MathUtils.clamp(ahead/qiaopiSeaDistance,0,1),voyage.curve);
        const flank=(school%2===0?-1:1)*7.1;
        entry.set(cruise+flank+4.2*Math.cos(turn)+(i%4)*1.2-x,
          -ahead+3.1*Math.sin(turn)+(i%2)*1.45-z,
          Math.atan2(3.1*Math.cos(turn),-4.2*Math.sin(turn)), .55+(i%4)*.12);
      });
      rigs.forEach(({rig,yaw},i) => {
        const windTime=air.value+i*.42;
        rig.rotation.y=yaw+(.018+conditions.wind*.050)*Math.sin(windTime*2.8)+.013*Math.sin(windTime*.95);
        rig.rotation.x=(.005+conditions.wind*.020)*Math.cos(windTime*2.1);
      });
      flag.rotation.y=(.25+conditions.wind*.34)*Math.sin(air.value*(7.5+conditions.wind*5.));
      flag.rotation.z=(.10+conditions.wind*.21)*Math.sin(air.value*9.2);
      if(period===2) smoke.forEach((puff,i) => {
        const p=(air.value*.28+i/smoke.length)%1;
        puff.position.set(-.11-p*4.0+.30*Math.sin(i*3.1+p*3),funnelTop+p*3.42,funnelZ+p*4.1);
        puff.scale.setScalar(.5+p*2.5);
        puff.material.opacity=.88*T.MathUtils.smoothstep(p,0,.15)*(1-p)**1.42;
      });
      gulls.forEach(({bird,wings,x:birdX,y,z,speed},i) => {
        const t=air.value;
        const pass=(t+i*2.3)%16;
        bird.position.set(birdX+pass*speed,y+.72*Math.sin(t*.74+i),z+pass*1.9);
        bird.rotation.z=.15*Math.sin(t*.65+i);
        const flight=t*1.18+i*.62;
        const glide=T.MathUtils.smoothstep(Math.sin(flight),-.42,.35);
        const flap=.12+glide*.68*Math.sin(t*9.1+i);
        wings[0].rotation.z=flap;
        wings[1].rotation.z=-flap;
      });
      if(compileOnly) return renderer.compileAsync(scene,camera);
      renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,camera);
    }
  };
}
