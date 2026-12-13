(function () {
  'use strict';

  window.createQiaopiWallCorridor = function (canvas, count, perspective) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const radius = 3300, halfWidth = 486, spacing = 610, first = 1110;
    const look = -.26, sinAim = Math.sin(look), cosAim = Math.cos(look);
    const approach = 5490, titleCenter = .74;
    const titleAnchor = -(1 - titleCenter) * approach - 2 * look * radius;
    const travel = Math.max(1, Math.ceil(count / 2) - 1) * spacing + 260;
    const floor = 385, plateEnd = 8200;
    const hidden = {visible:false};
    const plate=document.getElementById('wall-corridor-plate');
    const plateCtx = plate.getContext('2d');
    const rootPatch = document.createElement('canvas');
    const rootCtx = rootPatch.getContext('2d');
    let width = 0, height = 0, fitX = 1, fitY = 1, camera = 0, lastPaint = NaN;
    let entrance = 1, lastOpacity = '';
    function smooth(value) {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    }

    function cardDistance(index) {
      return first + Math.floor(index / 2) * spacing + (index % 2 ? 120 : 0);
    }

    // Camera follows the tangent of a circular centerline and looks slightly around the bend.
    function inCamera(distance, lateral) {
      const angle = distance / radius;
      const x = (radius + lateral) * Math.cos(angle) - radius;
      const depth = (radius + lateral) * Math.sin(angle);
      return {x:x*cosAim-depth*sinAim, depth:depth*cosAim+x*sinAim, angle};
    }

    function project(distance, lateral, y) {
      const p = inCamera(distance, lateral);
      const scale = perspective / Math.max(105, p.depth);
      return [width / 2 + p.x * fitX * scale, height / 2 + y * fitY * scale];
    }

    function paintPlate(dpi) {
      plate.width = canvas.width;
      plate.height = canvas.height;
      plateCtx.setTransform(dpi, 0, 0, dpi, 0, 0);
      const wall = plateCtx.createLinearGradient(0, 0, width, height * .7);
      wall.addColorStop(0, '#2c251d');
      wall.addColorStop(.44, '#524335');
      wall.addColorStop(1, '#30261e');
      const ground = plateCtx.createLinearGradient(0, height * .53, 0, height);
      ground.addColorStop(0, '#413327');
      ground.addColorStop(1, '#211912');
      const shade = plateCtx.createRadialGradient(width*.40, height*.43, height*.12, width*.43, height*.47, Math.hypot(width,height)*.61);
      shade.addColorStop(0, '#d3b28516');
      shade.addColorStop(.62, '#150f0a08');
      shade.addColorStop(1, '#110b08a8');

      const left = [], right = [];
      for (let d = 220; d <= plateEnd; d += 65) {
        left.push(project(d, -halfWidth, floor));
        right.push(project(d, halfWidth, floor));
      }
      const edges = new Path2D();
      for (const edge of [left, right]) {
        edges.moveTo(...edge[0]);
        for (let i = 1; i < edge.length; i++) edges.lineTo(...edge[i]);
      }
      const floorPath = new Path2D();
      floorPath.moveTo(...left[0]);
      for (const point of left.slice(1).concat(right.reverse())) floorPath.lineTo(...point);
      floorPath.closePath();

      plateCtx.fillStyle = wall;
      plateCtx.fillRect(0, 0, width, height);
      plateCtx.fillStyle = ground;
      plateCtx.fill(floorPath);
      plateCtx.lineWidth = 1.1;
      plateCtx.strokeStyle = '#b4957145';
      plateCtx.stroke(edges);
      plateCtx.fillStyle = shade;
      plateCtx.fillRect(0, 0, width, height);

      // Blend a soft copy into the far-left opening, leaving the foreground edges sharp.
      rootPatch.width = Math.ceil(plate.width * .16);
      rootPatch.height = plate.height;
      rootCtx.filter = `blur(${3 * dpi}px)`;
      rootCtx.drawImage(plate, 0, 0);
      rootCtx.filter = 'none';
      rootCtx.globalCompositeOperation = 'destination-in';
      const edgeFade = rootCtx.createLinearGradient(0, 0, rootPatch.width, 0);
      edgeFade.addColorStop(0, '#fff');
      edgeFade.addColorStop(.30, '#fff');
      edgeFade.addColorStop(1, '#fff0');
      rootCtx.fillStyle = edgeFade;
      rootCtx.fillRect(0, 0, rootPatch.width, rootPatch.height);
      plateCtx.drawImage(rootPatch, 0, 0, rootPatch.width / dpi, height);
    }

    function drawRoom() {
      ctx.clearRect(0,0,width,height);

      // Floor joints supply a stationary world reference while the camera travels.
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#9c7d5730';
      for (let d = 750 - ((camera % 750 + 750) % 750); d < 6000; d += 750) {
        if (d < 370) continue;
        ctx.beginPath();
        ctx.moveTo(...project(d, -halfWidth, floor));
        ctx.lineTo(...project(d, halfWidth, floor));
        ctx.stroke();
      }

    }

    return {
      approachProgress: approach / travel,
      titleEnd: .94,
      titleTravelSpeed(entry) {
        return .46 + .54 * smooth(Math.abs(entry - titleCenter) / .17);
      },
      update(progress, arrival, w, h, entry=1) {
        const resized = w !== width || h !== height;
        if (resized) {
          width = w; height = h;
          // 走廊是**横向**隧道。旧口径 fitX=min(w/1280,h/650) 在竖屏被压到 ~0.30，
          // 而 fitY 有 0.56 硬下限 → 横向 30% / 纵向 56% 的错配把走廊拉成一条巨大弧面
          // （手机首屏只剩弧线+碎字，见 2026-12-13 用户截图）。
          // 新口径：横纵同轴、等比缩放，杜绝拉伸错配；窄屏给 0.42 下限保证可读。
          // 桌面 1280×800 时 s=1 → fitX=fitY=1，与原表现完全一致。
          const designW = 1280, designH = 720;
          const s = Math.min(w / designW, h / designH);
          fitX = Math.max(0.42, Math.min(1, s));
          fitY = fitX;
          // Restore the original camera-distance calibration: the first pair must enter
          // from both sides of the corridor together, not only from the left edge.
          const dpi = Math.min(devicePixelRatio || 1, 1.25);
          canvas.width = Math.round(w * dpi);
          canvas.height = Math.round(h * dpi);
          ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
          paintPlate(dpi);
        }
        entrance=entry;
        // One distance along the corridor, including the approach before the first pair of letters.
        camera = travel * progress - (1 - arrival) * 660 - approach * (1 - entry);
        const opacity=Math.min(1,arrival*2).toFixed(3);
        if(opacity!==lastOpacity){
          canvas.style.opacity=plate.style.opacity=opacity;
          lastOpacity=opacity;
        }
        if(resized || Math.abs(camera - lastPaint) >= 2){
          drawRoom();
          lastPaint = camera;
        }
      },
      title(reducedMotion) {
        const distance=reducedMotion?1950:titleAnchor-camera;
        const p=inCamera(distance,0);
        const point=project(distance,0,0);
        return {
          x:reducedMotion?width/2:point[0],
          y:point[1],
          scale:1.6 * perspective/Math.max(245,p.depth),
          yaw:reducedMotion?0:Math.max(-58,Math.min(58,(p.angle+look)*180/Math.PI)),
          roll:0
        };
      },
      archiveProgress(index) {        // Leave enough room to see both the letter and the reading prompt.
        const readingDistance = index % 2 ? 1620 : 1400;
        return Math.max(0, Math.min(.97, (cardDistance(index) - readingDistance) / travel));
      },
      card(index, cardWidth, cardHeight) {
        if (entrance<=.02) return hidden;
        const side = index % 2 ? 1 : -1;
        const distance = cardDistance(index) - camera;
        if (distance <= 150 || distance >= plateEnd) return hidden;
        const p = inCamera(distance, (halfWidth - 12) * side);
        if (p.depth <= 405) return hidden;
        const scale = Math.min(425 / cardWidth, 420 / cardHeight);
        const turn = .64 + .36 * Math.min(1, Math.max(0, (width - 420) / 420));
        const reveal=smooth((entrance-.12)/.46);
        const x = p.x * fitX;
        const wallYaw = ((p.angle + look) * 180 / Math.PI - side * 90) * turn;
        // Follow the wall while keeping its visible face toward the camera around the bend.
        const facing = Math.atan2(-x, p.depth) * 180 / Math.PI;
        const yaw = Math.max(facing - 76, Math.min(facing + 76, wallYaw));
        return {
          x, y:-55 * fitY, z:perspective - p.depth,
          yaw,
          sx:scale * Math.max(.40, fitX), sy:scale * fitY,
          visible:true,
          opacity:reveal * smooth((p.depth - 405) / 250)
            * smooth((plateEnd - distance) / 480),
        };
      },
    };
  };
})();
