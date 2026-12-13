const qiaopiHorseStride=114;
function createQiaopiRoadRig(canvas) {
  const ctx=canvas.getContext('2d');
  const rigs={};
  let started=false, lastKind='', lastAngle;

  function layer(image, width, height, paint){
    const node=document.createElement('canvas');
    node.width=width;
    node.height=height;
    const pen=node.getContext('2d');
    paint(pen,() => pen.drawImage(image,0,0,width,height));
    return node;
  }
  function polygon(pen,points){
    pen.beginPath();
    points.forEach(([x,y],i)=>{if(i===0) pen.moveTo(x,y); else pen.lineTo(x,y);});
    pen.closePath();
  }
  function piece(image,width,height,points){
    return layer(image,width,height,(pen,draw)=>{
      polygon(pen,points);
      pen.clip();
      draw();
    });
  }
  function line(pen,color,width,...points){
    pen.strokeStyle=color;
    pen.lineWidth=width;
    pen.lineCap='round';
    pen.beginPath();
    points.forEach(([x,y],i)=>{if(i===0) pen.moveTo(x,y); else pen.lineTo(x,y);});
    pen.stroke();
  }
  function ring(pen,color,width,x,y,r){
    pen.strokeStyle=color;
    pen.lineWidth=width;
    pen.beginPath();
    pen.arc(x,y,r,0,Math.PI*2);
    pen.stroke();
  }
  const bikeWheels=[[111,395,98],[477,395,98]];
  const carriageWheel=[163,326,92];
  const bikeCrank=[269,416], bikeHip=[200,237];
  const thighLength=97, shinLength=98;
  const soleContact=[309,382], pantCuff=[278,338];
  const bikeBoot=[[264,334],[294,334],[293,351],[303,359],[321,364],[332,364],[336,370],[330,377],[313,383],[273,390],[251,389],[248,381],[251,369],[261,354]];
  // Across the near trouser in the source photo, from waist to ankle.
  const trouserPhoto=[
    [[186,226],[183,243]], [[215,225],[212,248]], [[250,224],[240,258]],
    [[283,228],[265,268]], [[323,248],[281,275]],
    [[322,274],[272,285]], [[313,301],[266,304]],
    [[306,322],[264,323]], [[300,337],[265,337]]
  ];
  const bikeTorso=new Path2D('M5 0H585V210L338 226 313 224 286 203 252 177 243 180 Q237 188 241 194 Q249 200 247 207 Q245 214 237 221 Q225 236 208 244 L178 245 176 261 0 264Z');
  // Ankles and hoof cuts retain the original silhouette and texture.
  const horseLegs=[
    {root:257, ankle:[568,376], sole:405, stride:538, phase:.5, shade:.87,
      cut:[[510,257],[553,246],[559,276],[548,322],[562,347],[590,379],[599,412],[550,413],[533,385],[507,342],[495,321],[502,292]]},
    {root:252, ankle:[793,374], sole:404, stride:746, phase:.75, shade:.89,
      cut:[[704,250],[729,237],[744,254],[754,278],[780,304],[793,348],[805,376],[820,411],[778,413],[758,379],[751,352],[738,326],[715,305],[692,275]]},
    {root:274, ankle:[417,382], sole:410, stride:453, phase:0, shade:1,
      cut:[[447,268],[478,259],[505,259],[500,277],[471,306],[446,332],[431,353],[427,377],[448,406],[446,420],[398,420],[389,391],[396,370],[404,345],[412,319],[424,292]]},
    {root:264, ankle:[653,379], sole:408, stride:673, phase:.25, shade:1,
      cut:[[657,251],[706,243],[722,253],[710,276],[688,308],[672,341],[662,373],[687,403],[688,422],[629,422],[621,394],[628,367],[629,340],[644,303]]}
  ];
  function makeBike(image){
    const w=585,h=500;
    const frame=layer(null,w,h,pen=>{
      line(pen,'#2b2d26',9,[185,269],[420,270],[477,395]);
      line(pen,'#565344',3,[186,267],[419,268],[476,392]);
      line(pen,'#292b25',8,[111,395],[182,268],[269,416],[111,395],[109,348],[91,305]);
      line(pen,'#534f40',3,[115,395],[182,269],[269,415],[418,274]);
      line(pen,'#35352c',9,[269,418],[419,273]);
      line(pen,'#625f4f',2,[269,415],[421,272]);
      line(pen,'#3e3d31',6,[424,282],[404,218],[380,204],[367,209]);
      line(pen,'#524d3f',5,[75,287],[157,285],[182,295]);
      line(pen,'#22211b',8,[176,250],[213,247]);
    });
    const torso=layer(image,w,h,(pen,draw)=>{
      pen.clip(bikeTorso);
      draw();
    });
    const source=layer(image,w,h,(pen,draw)=>draw());
    const shadow=layer(source,w,h,(pen,draw)=>{
      pen.filter='brightness(.73)';
      draw();
    });
    return {w,h,frame,torso,source,shadow,boot:piece(source,w,h,bikeBoot),farBoot:piece(shadow,w,h,bikeBoot)};
  }
  function makeCart(image,driver){
    const w=900,h=429;
    const base=layer(image,w,h,(pen,draw)=>{
      draw();
      pen.globalCompositeOperation='destination-out';
      for(const leg of horseLegs){
        polygon(pen,leg.cut);
        pen.fill();
      }
      pen.beginPath();
      pen.ellipse(165,322,103,104,0,0,Math.PI*2);
      pen.fill();
      if(driver){
        polygon(pen,[[174,0],[312,0],[310,63],[277,65],[282,106],[300,122],[338,126],
          [343,150],[354,171],[365,228],[378,252],[376,275],[283,276],[281,202],
          [174,202],[171,170],[174,128],[181,82],[174,64]]);
        pen.fill();
      }
      pen.globalCompositeOperation='source-over';
      pen.save();
      pen.beginPath();
      pen.rect(62,218,209,95);
      pen.clip();
      pen.drawImage(image,254,219,13,91,62,219,209,91);
      for(const y of [241,275,288,306]) line(pen,'#2b241d',1,[62,y],[271,y]);
      pen.restore();
      if(driver){
        const height=257;
        line(pen,'#332820',3,[321,129],[340,136],[358,140]);
        line(pen,'#4e4036',3,[319,136],[338,143],[355,148]);
        pen.drawImage(driver,196,13,height*driver.width/driver.height,height);
        // The carriage rail sits in front of the rider's satchel and lifted knee.
        pen.drawImage(image,69,196,105,12,174,196,109,12);
      }
    });
    const legs=horseLegs.map(leg=>({...leg,sprite:piece(image,w,h,leg.cut)}));
    return {base,w,h,legs,frames:[]};
  }
  function horseFrame(rig,index){
    if(rig.frames[index]) return rig.frames[index];
    const phase=index/48;
    const frame=layer(null,515,205,pen=>{
      pen.translate(-350,-224);
      for(const {root,ankle,sole,stride,phase:offset,shade,sprite,cut} of rig.legs){
        const t=(phase+offset)%1;
        const support=.63;
        const swing=Math.max(0,(t-support)/(1-support));
        const half=qiaopiHorseStride*support*.5;
        const advance=t<support ? half-t*qiaopiHorseStride : -half*Math.cos(swing*Math.PI);
        const lift=37*Math.sin(swing*Math.PI)**2;
        const dx=stride+advance-ankle[0];
        const dy=(shade===1?408:402)-lift-sole;
        const top=Math.min(...cut.map(p=>p[1]));
        const left=Math.min(...cut.map(p=>p[0]));
        const width=Math.max(...cut.map(p=>p[0]))-left;
        const bottom=Math.max(...cut.map(p=>p[1]));
        const joint=ankle[1];
        const position=y=>Math.min(1,Math.max(0,(y-root)/(joint-root)));
        const warpY=y=>Math.round(y+dy*position(y)**1.3);
        pen.filter=shade===1?'none':`brightness(${shade})`;
        // The distal band rotates as one solid hoof around the fetlock.
        for(let y=top;y<joint;y+=2){
          const next=Math.min(joint,y+2);
          const yy=warpY(y), bandHeight=warpY(next)-yy;
          const u=position((y+next)/2);
          if(bandHeight>0) pen.drawImage(sprite,left,y,width,next-y,left+dx*u*u,yy,width,bandHeight);
        }
        pen.save();
        pen.translate(ankle[0]+dx,joint+dy);
        pen.rotate(.49*Math.sin(2*Math.PI*swing)*Math.sin(Math.PI*swing));
        pen.drawImage(sprite,left,joint-3,width,bottom-joint+3,left-ankle[0],-3,width,bottom-joint+3);
        pen.restore();
      }
    });
    rig.frames[index]=frame;
    return frame;
  }
  function knee(hip,foot,upper,lower){
    const dx=foot[0]-hip[0],dy=foot[1]-hip[1],reach=Math.hypot(dx,dy);
    const cosine=(upper*upper+reach*reach-lower*lower)/(2*upper*reach);
    const angle=Math.atan2(dy,dx)-Math.acos(Math.max(-1,Math.min(1,cosine)));
    return [hip[0]+upper*Math.cos(angle),hip[1]+upper*Math.sin(angle)];
  }
  function wheel([x,y,r],angle,wood){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ring(ctx,wood?'#332b20':'#201f1b',wood?15:13,0,0,r);
    ring(ctx,wood?'#79684f':'#575349',wood?11:3,0,0,r-3);
    ring(ctx,wood?'#a79373':'#857b65',wood?1.5:2,0,0,r-9);
    const spokes=wood?12:28;
    for(let i=0;i<spokes;i++){
      const t=i*Math.PI*2/spokes;
      const tip=[Math.cos(t)*(r-9),Math.sin(t)*(r-9)];
      line(ctx,wood?'#5a4b38':'#595245',wood?7:1.5,[0,0],tip);
      if(wood) line(ctx,'#8c795e',2,[0,-2],tip);
    }
    ring(ctx,wood?'#7b664d':'#3c392f',wood?9:5,0,0,wood?13:5);
    ring(ctx,'#9e9074',2,0,0,wood?6:2);
    ctx.restore();
  }
  function textureTriangle(image,source,dest){
    const [[x,y],[x1,y1],[x2,y2]]=source;
    const [[u,v],[u1,v1],[u2,v2]]=dest;
    const dx1=x1-x, dy1=y1-y, dx2=x2-x, dy2=y2-y;
    const det=dx1*dy2-dx2*dy1;
    const a=((u1-u)*dy2-(u2-u)*dy1)/det;
    const b=((v1-v)*dy2-(v2-v)*dy1)/det;
    const c=(dx1*(u2-u)-dx2*(u1-u))/det;
    const d=(dx1*(v2-v)-dx2*(v1-v))/det;
    const center=[(u+u1+u2)/3,(v+v1+v2)/3];
    ctx.save();
    // Overlap adjacent texture triangles by a subpixel inside the shared silhouette.
    polygon(ctx,dest.map(([px,py])=>{
      const dx=px-center[0], dy=py-center[1];
      const overlap=.8/(Math.hypot(dx,dy)||1);
      return [px+dx*overlap,py+dy*overlap];
    }));
    ctx.clip();
    ctx.transform(a,b,c,d,u-a*x-c*y,v-b*x-d*y);
    ctx.drawImage(image,0,0);
    ctx.restore();
  }
  function clothOutline(points,kneeIndex){
    ctx.beginPath();
    points.forEach(([x,y],i)=>{
      const toward=([px,py])=>{
        const dx=px-x, dy=py-y;
        const length=Math.hypot(dx,dy)||1;
        const t=i===kneeIndex ? Math.min(.65,22/length) : Math.min(.33,8/length);
        return [x+dx*t,y+dy*t];
      };
      const from=toward(points[(i+points.length-1)%points.length]);
      const to=toward(points[(i+1)%points.length]);
      if(i===0) ctx.moveTo(...from); else ctx.lineTo(...from);
      ctx.quadraticCurveTo(x,y,...to);
    });
    ctx.closePath();
  }
  function trousers(rig,hip,joint,ankle,far){
    function normal([ax,ay],[bx,by]){
      const dx=bx-ax, dy=by-ay, length=Math.hypot(dx,dy);
      return [dy/length,-dx/length];
    }
    const thigh=normal(hip,joint), shin=normal(joint,ankle);
    const nx=thigh[0]+shin[0], ny=thigh[1]+shin[1];
    const normalLength=Math.hypot(nx,ny);
    const kneeNormal=[nx/normalLength,ny/normalLength];
    function cross([x,y],[nx,ny],front,back){
      return [[x+nx*front,y+ny*front],[x-nx*back,y-ny*back]];
    }
    const waist=cross([hip[0]-13,hip[1]-5],[0,-1],16,18);
    // A fixed outer radius keeps the kneecap rounded even when the leg bends deeply.
    const kneeRow=cross(joint,kneeNormal,22,Math.min(24,34/normalLength));
    const cuff=cross(ankle,shin,17,16);
    function row([x,y],[toX,toY],axis,t,front,back){
      return cross([x+(toX-x)*t,y+(toY-y)*t],axis,front,back);
    }
    // Each row stays the same width measured perpendicular to its bone.
    const mesh=[
      waist,
      row(hip,joint,thigh,.2,23,22),
      row(hip,joint,thigh,.4,24,21),
      row(hip,joint,thigh,.59,22,19),
      kneeRow,
      row(joint,ankle,shin,.38,20,19),
      row(joint,ankle,shin,.57,19,17),
      row(joint,ankle,shin,.82,17,16),
      cuff
    ];
    const silhouette=[...mesh.map(pair=>pair[0]),...mesh.map(pair=>pair[1]).reverse()];
    ctx.save();
    clothOutline(silhouette,4);
    ctx.clip();
    ctx.fillStyle=far?'#47413a':'#625b50';
    ctx.fill();
    const image=far?rig.shadow:rig.source;
    for(let i=0;i<mesh.length-1;i++){
      const [a,b]=trouserPhoto[i], [c,d]=trouserPhoto[i+1];
      const [w,x]=mesh[i], [y,z]=mesh[i+1];
      textureTriangle(image,[a,b,c],[w,x,y]);
      textureTriangle(image,[b,d,c],[x,z,y]);
    }
    ctx.restore();
  }
  function pedal(rig,phase,far){
    const [cx,cy]=bikeCrank;
    const hip=far?[bikeHip[0]+3,bikeHip[1]+7]:bikeHip;
    const foot=[cx+Math.cos(phase)*34,cy+Math.sin(phase)*34];
    const tilt=.11*Math.cos(phase+.7), cos=Math.cos(tilt), sin=Math.sin(tilt);
    const dx=pantCuff[0]-soleContact[0], dy=pantCuff[1]-soleContact[1];
    const ankle=[foot[0]+dx*cos-dy*sin,foot[1]+dx*sin+dy*cos];
    const joint=knee(hip,ankle,thighLength,shinLength);
    line(ctx,far?'#3d392e':'#655a4b',5,bikeCrank,foot);
    ctx.save();
    ctx.translate(...foot);
    ctx.rotate(tilt);
    line(ctx,'#282720',6,[-12,3],[13,3]);
    ctx.drawImage(far?rig.farBoot:rig.boot,-soleContact[0],-soleContact[1]);
    ctx.restore();
    trousers(rig,hip,joint,ankle,far);
  }

  function makeTrain(image){
    const w=1100,h=415,sourceW=image.naturalWidth,sourceH=image.naturalHeight;
    const wheels=[[161,366,54],[447,366,54],[890,349,72],[1048,350,72],[1202,350,71]];
    const body=layer(image,sourceW,sourceH,(pen,draw)=>{
      draw();
      pen.globalCompositeOperation='destination-out';
      wheels.forEach(([x,y,r],index)=>{
        pen.save();
        if(index<2){
          // Keep the chassis above the axle and remove the original wheel below it.
          pen.beginPath();
          pen.rect(x-r-4,y-15,2*r+8,r+19);
          pen.clip();
        }
        pen.beginPath();
        pen.arc(x,y,r+3,0,Math.PI*2);
        pen.fill();
        pen.restore();
      });
      // Clear both fixed rails and the three original rods around the front crank.
      polygon(pen,[[888,351],[1037,347],[1179,330],[1271,331],
        [1298,336],[1298,354],[1250,359],[1249,373],[1051,377],[888,379]]);
      pen.fill();
      pen.fillRect(1244,308,55,19);
      pen.fillRect(1254,361,45,14);
      pen.globalCompositeOperation='source-over';
      for(const [x,y] of wheels.slice(0,2)){
        pen.save();
        // Restore only the fixed axle box, inside the new wheel's inner rim.
        polygon(pen,[[x-25,y-15],[x+25,y-15],[x+23,y+4],
          [x+14,y+21],[x-14,y+21],[x-24,y+5]]);
        pen.clip();
        draw();
        pen.restore();
      }
    });
    const [x,y,r]=wheels[2];
    const wheelFace=layer(image,r*2,r*2,pen=>{
      pen.save();
      pen.beginPath();
      pen.arc(r,r,r-12,0,Math.PI*2);
      pen.clip();
      // Use the photograph for the spokes, clear of the original coupling rod.
      pen.drawImage(image,x-r,y-r,r*2,r+1,0,0,r*2,r+1);
      pen.translate(r,r);
      pen.rotate(Math.PI);
      pen.drawImage(image,x-r,y-r,r*2,r+1,-r,-r,r*2,r+1);
      pen.restore();

      // Lay one continuous steel rim over the edge of the photographed spokes.
      const steel=pen.createRadialGradient(r,r,r-13,r,r,r);
      steel.addColorStop(0,'#332d28');
      steel.addColorStop(.24,'#665749');
      steel.addColorStop(.44,'#9d8b77');
      steel.addColorStop(.67,'#7b6d5e');
      steel.addColorStop(.77,'#3d352e');
      steel.addColorStop(1,'#282621');
      ring(pen,steel,13,r,r,r-6.5);
    });
    return {w,h,body,wheelFace,wheels,scale:w/sourceW};
  }

  function paintTrain(rig,distance,travel){
    for(let i=0;i<6;i++){
      const p=(travel/270+i/6)%1;
      const x=993-p*p*170, y=103-p*135, radius=8+p*31;
      const puff=ctx.createRadialGradient(x,y,0,x,y,radius);
      puff.addColorStop(0,'rgba(108,103,91,'+(.38*Math.sin(Math.PI*p))+')');
      puff.addColorStop(1,'rgba(108,103,91,0)');
      ctx.fillStyle=puff;
      ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    ctx.save();
    ctx.translate(0,rig.h-rig.body.height*rig.scale);
    ctx.scale(rig.scale,rig.scale);
    ctx.fillStyle='#2c2822';
    ctx.fillRect(1262,310,40,63);
    for(const [i,[x,y,r]] of rig.wheels.entries()){
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(distance/(rig.scale*(i<2?r:72)));
      ctx.drawImage(rig.wheelFace,-r,-r,2*r,2*r);
      ctx.restore();
    }
    ctx.drawImage(rig.body,0,0);
    const phase=distance/(rig.scale*72)+.82;
    const dx=Math.cos(phase)*21, dy=Math.sin(phase)*21;
    const pins=rig.wheels.slice(2).map(([x,y])=>[x+dx,y+dy]);
    const front=pins[2];
    const slideY=330;
    const slideX=front[0]+Math.sqrt(76**2-(front[1]-slideY)**2);
    const slide=[slideX,slideY];
    line(ctx,'#302923',5,[1245,314],[1302,314]);
    line(ctx,'#5b5147',4,[1245,315],[1302,315]);
    line(ctx,'#332c22',6,[1245,347],[1302,347]);
    line(ctx,'#332c24',13,[1305,slideY],slide);
    line(ctx,'#9a8c75',6,[1302,slideY-1],slide);
    line(ctx,'#29231d',14,front,slide);
    line(ctx,'#83735f',9,front,slide);
    line(ctx,'#b1a491',2,[front[0],front[1]-3],[slideX,slideY-3]);
    ctx.fillStyle='#6d604e';
    ctx.fillRect(slideX-7,slideY-8,15,16);
    line(ctx,'#2b251e',16,...pins);
    line(ctx,'#857764',10,...pins);
    line(ctx,'#a39581',2,...pins.map(([x,y])=>[x,y-3]));
    for(const [x,y] of pins){
      ring(ctx,'#a2937c',3,x,y,7);
      ring(ctx,'#504538',4,x,y,3.2);
    }
    ctx.restore();
  }
  return {
    prepare(loadTrain){
      if(loadTrain && !rigs.train){
        const image=new Image();
        rigs.train={};
        image.onload=()=>{rigs.train=makeTrain(image);};
        image.src='images/delivery/steam-train.webp';
      }
      if(started) return;
      started=true;
      const bike=new Image(), cart=new Image(), driver=new Image();
      bike.onload=()=>{rigs.cycle=makeBike(bike);};
      bike.src='images/delivery/cycle.webp';
      driver.src='images/delivery/cart-courier.webp';
      cart.onload=async()=>{
        const courier=await driver.decode().then(()=>driver,()=>null);
        rigs.cart=makeCart(cart,courier);
      };
      cart.src='images/delivery/horse-cart.webp';
    },
    paint(kind,angle,travel){
      const rig=rigs[kind];
      if(!rig?.w || (kind===lastKind && angle===lastAngle)) return;
      if(kind!==lastKind){
        canvas.width=rig.w;
        canvas.height=rig.h;
      }
      lastKind=kind;
      lastAngle=angle;
      ctx.clearRect(0,0,rig.w,rig.h);
      if(kind==='cycle'){
        bikeWheels.forEach(part=>wheel(part,angle*1.92,false));
        // From the camera: far shoe and trousers, bicycle frame, near shoe and trousers, jacket.
        pedal(rig,angle+Math.PI,true);
        ctx.drawImage(rig.frame,0,0);
        ring(ctx,'#514b3d',5,...bikeCrank,18);
        pedal(rig,angle,false);
        ctx.drawImage(rig.torso,0,0);
      }else if(kind==='train'){
        paintTrain(rig,angle,travel??0);
      }else{
        const phase=travel===undefined ? angle*1.52/(Math.PI*2) : travel/qiaopiHorseStride;
        const index=Math.floor(((phase%1+1)%1)*48);
        ctx.drawImage(horseFrame(rig,index),350,224);
        ctx.drawImage(rig.base,0,0);
        wheel(carriageWheel,angle,true);
      }
    }
  };
}
