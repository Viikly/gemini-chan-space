import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/deviceCapability';

function createMouseGlowSprite() {
  const size = 256;
  const half = size / 2;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');

  const grad = octx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(168, 85, 247, 0.17)');
  grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.06)');
  grad.addColorStop(1, 'rgba(6, 5, 18, 0)');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);
  return off;
}

function createNebulaSprite(rgb, innerAlpha = 0.14) {
  const size = 256;
  const half = size / 2;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');

  const grad = octx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${rgb}, ${innerAlpha})`);
  grad.addColorStop(0.45, `rgba(${rgb}, ${innerAlpha * 0.42})`);
  grad.addColorStop(0.75, `rgba(${rgb}, ${innerAlpha * 0.1})`);
  grad.addColorStop(1, 'rgba(6, 5, 18, 0)');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);
  return off;
}

function createStreakSprite(rgb) {
  const w = 128;
  const h = 16;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');

  const grad = octx.createLinearGradient(0, 8, w, 8);
  grad.addColorStop(0, `rgba(${rgb}, 0.92)`);
  grad.addColorStop(0.35, `rgba(${rgb}, 0.35)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);

  octx.fillStyle = grad;
  octx.beginPath();
  octx.moveTo(4, 4);
  octx.lineTo(w - 4, 4);
  octx.arc(w - 4, 8, 4, -Math.PI / 2, Math.PI / 2);
  octx.lineTo(4, 12);
  octx.arc(4, 8, 4, Math.PI / 2, -Math.PI / 2);
  octx.closePath();
  octx.fill();
  return off;
}

function createSoftStarSprite(rgb, withSpikes = false) {
  const size = 128;
  const half = size / 2;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');

  const grad = octx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.12, `rgba(${rgb}, 0.85)`);
  grad.addColorStop(0.35, `rgba(${rgb}, 0.28)`);
  grad.addColorStop(0.7, `rgba(${rgb}, 0.05)`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);

  if (withSpikes) {
    const spikeGradH = octx.createLinearGradient(0, half, size, half);
    spikeGradH.addColorStop(0, 'rgba(255,255,255,0)');
    spikeGradH.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    spikeGradH.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = spikeGradH;
    octx.beginPath();
    octx.ellipse(half, half, half * 0.95, 1.8, 0, 0, Math.PI * 2);
    octx.fill();

    const spikeGradV = octx.createLinearGradient(half, 0, half, size);
    spikeGradV.addColorStop(0, 'rgba(255,255,255,0)');
    spikeGradV.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    spikeGradV.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = spikeGradV;
    octx.beginPath();
    octx.ellipse(half, half, 1.8, half * 0.95, 0, 0, Math.PI * 2);
    octx.fill();
  }

  return off;
}

function drawSoftHaloWave(ctx, x, y, radius, thickness, rgb, alpha, squash = 0.35, tilt = -0.25) {
  if (alpha <= 0.005 || radius <= 2) return;
  const innerR = Math.max(0, radius - thickness);
  const outerR = Math.max(innerR + 0.5, radius + thickness);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(1, squash);

  const grad = ctx.createRadialGradient(0, 0, innerR, 0, 0, outerR);
  grad.addColorStop(0, `rgba(${rgb}, 0)`);
  grad.addColorStop(0.45, `rgba(${rgb}, ${alpha * 0.65})`);
  grad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.9})`);
  grad.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.65})`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export default function StarfieldCanvas({
  mouseRef,
  stageRef,
  timingRef,
  selectedCoreRef,
  onSelectCore,
  telemetryRef,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = prefersReducedMotion();
    let animId = null;
    let prevW = window.innerWidth;
    let prevH = window.innerHeight;

    const sprites = {
      purpleDot: createSoftStarSprite('192, 132, 252', false),
      goldDot: createSoftStarSprite('253, 224, 71', false),
      whiteDot: createSoftStarSprite('255, 255, 255', false),
      purpleStar: createSoftStarSprite('192, 132, 252', true),
      goldStar: createSoftStarSprite('253, 224, 71', true),
      whiteStar: createSoftStarSprite('255, 255, 255', true),
      mouseGlow: createMouseGlowSprite(),
      nebulaPurple: createNebulaSprite('124, 58, 237', 0.17),
      nebulaGold: createNebulaSprite('245, 158, 11', 0.10),
      nebulaCore: createNebulaSprite('168, 85, 247', 0.13),
      whiteStreak: createStreakSprite('255, 255, 255'),
      goldStreak: createStreakSprite('253, 224, 71'),
      purpleStreak: createStreakSprite('192, 132, 252'),
    };

    const colors = ['167, 139, 250', '129, 140, 248', '252, 211, 77', '244, 114, 182'];
    // 为每颗背景星增加景深层次 (depth)、自然闪烁相位与脉冲动量 (pvx, pvy)
    const bgStars = Array.from({ length: 132 }, () => {
      const u = Math.random();
      const v = Math.random();
      const depth = 0.35 + Math.random() * 0.65;
      return {
        u,
        v,
        depth,
        x: u * prevW,
        y: v * prevH,
        baseR: (Math.random() * 1.15 + 0.4) * (0.65 + depth * 0.5),
        vx: (Math.random() - 0.5) * 0.24 * depth,
        vy: (Math.random() - 0.5) * 0.24 * depth,
        pvx: 0, // 附加物理动量 X（用于爆炸冲击与引力弹弓甩飞）
        pvy: 0, // 附加物理动量 Y
        color: colors[Math.floor(Math.random() * colors.length)],
        baseAlpha: (Math.random() * 0.36 + 0.16) * (0.6 + depth * 0.4),
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.0012 + Math.random() * 0.0022,
      };
    });

    const resize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = nextW * dpr;
      canvas.height = nextH * dpr;
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (prevW > 0 && prevH > 0 && (nextW !== prevW || nextH !== prevH)) {
        const sx = nextW / prevW;
        const sy = nextH / prevH;
        for (const s of bgStars) {
          s.x *= sx;
          s.y *= sy;
        }
      }
      prevW = nextW;
      prevH = nextH;
    };
    resize();
    window.addEventListener('resize', resize);

    let particles = [];
    let haloWaves = [];
    let collapseStreaks = [];
    let morphProgress = 0;

    let relHistory = [];
    let binaryInitialized = stageRef.current === 'core';
    let collapseSpawned = false;
    let prevStage = stageRef.current;
    let lastFrameTime = performance.now();
    let trailEmitAccum = 0;
    let lastTelemetryPush = 0;

    let lastCursor = 'default';
    const setCursor = (next) => {
      if (next !== lastCursor) {
        lastCursor = next;
        document.body.style.cursor = next;
      }
    };

    let weightA = 0;
    let weightB = 0;
    let anchorShiftX = 0;
    let anchorShiftY = 0;

    const starScreenPos = {
      ax: -1000,
      ay: -1000,
      bx: -1000,
      by: -1000,
      vax: 0,
      vay: 0,
      vbx: 0,
      vby: 0,
      hovered: null,
    };

    const onPointerDown = (e) => {
      if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select, [role="button"], [data-ui-layer]')) return;
      const { clientX: x, clientY: y } = e;

      if (stageRef.current === 'core') {
        const hitRadius = window.innerWidth < 768 ? 82 : 68;
        const distA = Math.hypot(x - starScreenPos.ax, y - starScreenPos.ay);
        const distB = Math.hypot(x - starScreenPos.bx, y - starScreenPos.by);
        if (distA < hitRadius && distA <= distB) {
          onSelectCore(selectedCoreRef.current === 'aster' ? null : 'aster');
          haloWaves.push({ x: starScreenPos.ax, y: starScreenPos.ay, r: 10, maxR: 220, thickness: 40, speed: 0.12, alpha: 0.75, color: '192, 132, 252', squash: 0.45, tilt: -0.22 });
          return;
        }
        if (distB < hitRadius && distB < distA) {
          onSelectCore(selectedCoreRef.current === 'viikly' ? null : 'viikly');
          haloWaves.push({ x: starScreenPos.bx, y: starScreenPos.by, r: 10, maxR: 220, thickness: 40, speed: 0.12, alpha: 0.75, color: '253, 224, 71', squash: 0.45, tilt: -0.22 });
          return;
        }
      }

      // 点击空白星域：激发双层紫金引力涟漪并轻柔扰动邻近星尘
      haloWaves.push({
        x,
        y,
        r: 8,
        maxR: 155,
        thickness: 26,
        speed: 0.11,
        alpha: 0.42,
        color: '192, 132, 252',
        squash: 0.85,
        tilt: 0,
      });
      haloWaves.push({
        x,
        y,
        r: 4,
        maxR: 105,
        thickness: 18,
        speed: 0.14,
        alpha: 0.36,
        color: '253, 224, 71',
        squash: 0.85,
        tilt: 0,
      });
      if (!reducedMotion) {
        for (const s of bgStars) {
          const dx = s.x - x;
          const dy = s.y - y;
          const dist = Math.hypot(dx, dy);
          if (dist > 4 && dist < 210) {
            const push = (1 - dist / 210) * 3.2;
            s.pvx += (dx / dist) * push;
            s.pvy += (dy / dist) * push;
          }
        }
      }

      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.3;
        const spd = Math.random() * 5 + 1.5;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: Math.random() * 18 + 10,
          alpha: 0.9,
          decay: 0.024,
          drag: 0.94,
          sprite: i % 3 === 0 ? sprites.goldStar : i % 2 === 0 ? sprites.goldDot : sprites.purpleDot,
        });
      }
    };
    window.addEventListener('pointerdown', onPointerDown);

    const render = (now) => {
      const rawDelta = now - lastFrameTime;
      // 防切后台折线保护：如果切走标签页超过 200ms 再回来，自动清空拖尾历史重新起笔
      if (rawDelta > 200) {
        relHistory = [];
      }
      lastFrameTime = now;
      const dt = Math.min(Math.max(rawDelta, 0), 50) * 0.001;
      const step = dt * 60;
      const lerpFactor = (r) => 1 - Math.pow(1 - r, step);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const minDim = Math.min(w, h);
      const maxDim = Math.max(w, h);
      const isMobile = w < 768;
      const responsiveScale = isMobile ? minDim * 1.28 : minDim;

      ctx.clearRect(0, 0, w, h);

      const curStage = stageRef.current;
      const selectedCore = selectedCoreRef.current;
      const { x: mx, y: my, active: mActive, nx = 0, ny = 0 } = mouseRef.current;

      // 当从 core 重返 idle 首屏时，给所有被吸偏的背景星施加平滑归位冲量，彻底解决回首屏还聚成一团的 bug！
      if (curStage === 'idle' && prevStage !== 'idle') {
        bgStars.forEach((s) => {
          const targetX = s.u * w;
          const targetY = s.v * h;
          s.pvx = (targetX - s.x) * 0.08;
          s.pvy = (targetY - s.y) * 0.08;
        });
      }
      prevStage = curStage;

      // 1. 深空星云大气底层 + 鼠标柔和星云光晕（全离屏精灵，零逐帧渐变开销）
      const nebW = Math.max(w * 0.74, 480);
      ctx.drawImage(sprites.nebulaPurple, cx - nebW * 0.64 + nx * -16, cy - nebW * 0.56 + ny * -14, nebW, nebW);
      ctx.drawImage(sprites.nebulaGold, cx - nebW * 0.20 + nx * -10, cy - nebW * 0.42 + ny * -10, nebW * 0.86, nebW * 0.86);
      if (stageRef.current === 'core' || stageRef.current === 'burst') {
        const coreNebS = Math.max(minDim * 0.92, 340);
        ctx.drawImage(
          sprites.nebulaCore,
          cx + anchorShiftX - coreNebS * 0.5 + nx * -8,
          cy + anchorShiftY - coreNebS * 0.5 + ny * -8,
          coreNebS,
          coreNebS,
        );
      }
      if (mActive) {
        ctx.drawImage(sprites.mouseGlow, mx - 270, my - 270, 540, 540);
      }

      // ==========================================================
      // 2. 先计算双子星坐标与速度（供背景星做三体引力捕获与弹弓甩飞计算！）
      // ==========================================================
      const isPostShooting = curStage === 'collapse' || curStage === 'burst' || curStage === 'core';
      const isPostBurst = curStage === 'burst' || curStage === 'core';
      if (!isPostBurst) {
        setCursor('default');
        starScreenPos.hovered = null;
      }

      const targetShiftX = isMobile
        ? 0
        : selectedCore === 'aster'
        ? -Math.min(w * 0.22, 260)
        : selectedCore === 'viikly'
        ? Math.min(w * 0.22, 260)
        : 0;
      // 移动端锁定星核时，将双子星轨道锚点抬升至上半屏观测窗，避免与底部玻璃卡片碰撞
      const targetShiftY = isMobile && selectedCore ? -h * 0.245 : 0;

      const shiftLerp = lerpFactor(0.07);
      anchorShiftX += (targetShiftX - anchorShiftX) * shiftLerp;
      anchorShiftY += (targetShiftY - anchorShiftY) * shiftLerp;

      const originX = cx + anchorShiftX + nx * -12;
      const originY = cy + anchorShiftY + ny * -12;

      let curBaseDx = 0;
      let curBaseDy = 0;
      let curNormZ = 0;
      let curOrbitA = 0;
      let curOrbitB = 0;
      let curOrbitEcc = 0.72;
      let curPrecession = 0.35;

      if (isPostBurst) {
        // rAF 回调的 now 可能略早于 setTimeout 中记录的 performance.now()，必须钳制为非负避免负半径崩溃
        const postSec = Math.max(0, (now - timingRef.current.burstStart) * 0.001);

        // 破壳爆发第一帧：不仅生成冲击波，更把坍缩聚在中心的 125 颗背景星猛烈炸回全屏四周！
        if (!binaryInitialized) {
          binaryInitialized = true;
          haloWaves.push({ x: cx, y: cy, r: 15, maxR: maxDim * 0.78, thickness: 55, speed: 0.07, alpha: 0.65, color: '253, 224, 71', squash: 0.38, tilt: -0.22 });
          haloWaves.push({ x: cx, y: cy, r: 10, maxR: maxDim * 0.60, thickness: 45, speed: 0.06, alpha: 0.55, color: '192, 132, 252', squash: 0.38, tilt: -0.22 });

          // 关键修复：将聚集在圆心的背景星以超新星冲击波速度炸散回全屏！
          bgStars.forEach((s) => {
            const dx = s.x - cx;
            const dy = s.y - cy;
            const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.4;
            const burstSpeed = Math.random() * 22 + 8;
            s.pvx = Math.cos(ang) * burstSpeed;
            s.pvy = Math.sin(ang) * burstSpeed;
          });

          for (let i = 0; i < 95; i++) {
            const ang = (Math.PI * 2 * i) / 95 + (Math.random() - 0.5) * 0.2;
            const spd = Math.random() * 15 + 3;
            particles.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.6,
              size: Math.random() * 24 + 10,
              alpha: 0.95,
              decay: Math.random() * 0.014 + 0.01,
              drag: 0.95,
              sprite: i % 4 === 0 ? sprites.whiteStar : i % 2 === 0 ? sprites.goldDot : sprites.purpleDot,
            });
          }
        }

        const targetWA = selectedCore === 'aster' ? 1 : 0;
        const targetWB = selectedCore === 'viikly' ? 1 : 0;
        const weightLerp = lerpFactor(0.08);
        weightA += (targetWA - weightA) * weightLerp;
        weightB += (targetWB - weightB) * weightLerp;

        const unfold = Math.max(0, 1 - Math.exp(-postSec * 1.8));
        const e = 0.72;
        const orbRate = reducedMotion ? 0.45 : 2.05;
        const precRate = reducedMotion ? 0.06 : 0.26;
        const M = postSec * orbRate;
        let E = M + e * Math.sin(M) + 0.5 * e * e * Math.sin(2 * M);
        for (let iter = 0; iter < 2; iter++) {
          E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        }

        // 竖屏窄视口下严格约束半长轴，保证远星点 apastron = a*(1+e) 与伴星轨道均落在安全边距内
        const desktopA = responsiveScale * 0.235;
        const mobileMaxUnlockedA = (w * 0.34) / (1 + e);
        const mobileMaxLockedA = (w * 0.36) / (1.65 * (1 + e));
        const baseA = isMobile
          ? selectedCore
            ? Math.min(minDim * 0.13, mobileMaxLockedA)
            : Math.min(minDim * 0.19, mobileMaxUnlockedA)
          : desktopA;
        const a = baseA * unfold;
        const b = a * Math.sqrt(1 - e * e);
        const orbX = a * (Math.cos(E) - e);
        const orbY = b * Math.sin(E);

        // ~5 Hz 节流直写实时开普勒遥测 DOM（真近点角 ν 与精确活力公式相对速度比，零 React 重渲染）
        if (telemetryRef?.current && now - lastTelemetryPush >= 200) {
          lastTelemetryPush = now;
          const rNorm = Math.max(0.05, 1 - e * Math.cos(E));
          const speedRatio = Math.sqrt(Math.max(1, ((2 / rNorm) - 1) * ((1 + e) / (1 - e))));
          const nuRad = 2 * Math.atan2(
            Math.sqrt(1 + e) * Math.sin(E / 2),
            Math.sqrt(1 - e) * Math.cos(E / 2),
          );
          const nuDeg = ((nuRad * 180) / Math.PI + 360) % 360;
          const { anomalyEl, velocityEl, periastronEl, mobileReadoutEl, mobilePeriastronEl } = telemetryRef.current;
          const isNearPeriastron = speedRatio >= 3.2;
          if (anomalyEl) {
            anomalyEl.textContent = `ν = ${nuDeg.toFixed(1).padStart(5, '0')}° · e = 0.720 · INC -12.6°`;
          }
          if (velocityEl) {
            velocityEl.textContent = `ORBITAL VELOCITY: ${speedRatio.toFixed(2)}x v₀`;
          }
          if (periastronEl) {
            periastronEl.dataset.active = isNearPeriastron ? 'true' : 'false';
          }
          if (mobileReadoutEl) {
            mobileReadoutEl.textContent = `ν ${nuDeg.toFixed(0).padStart(3, '0')}° · ${speedRatio.toFixed(2)}x v₀`;
          }
          if (mobilePeriastronEl) {
            mobilePeriastronEl.dataset.active = isNearPeriastron ? 'true' : 'false';
          }
        }

        const precession = postSec * precRate + 0.35;
        curOrbitA = a;
        curOrbitB = b;
        curOrbitEcc = e;
        curPrecession = precession;
        const cp = Math.cos(precession), sp = Math.sin(precession);
        const planeX = orbX * cp - orbY * sp;
        const planeZ = orbX * sp + orbY * cp;

        curNormZ = Math.max(-1, Math.min(1, planeZ / (a * 1.8 + 1)));
        const tiltAngle = -0.22;
        const cs = Math.cos(tiltAngle), sn = Math.sin(tiltAngle);

        curBaseDx = planeX * cs - planeZ * 0.48 * sn;
        curBaseDy = planeX * sn + planeZ * 0.48 * cs;

        if (relHistory.length === 0 || now - relHistory[0].t >= 16) {
          relHistory.unshift({ dx: curBaseDx, dy: curBaseDy, z: curNormZ, t: now });
        }
        while (
          relHistory.length > 48 ||
          (relHistory.length > 1 && now - relHistory[relHistory.length - 1].t > 700)
        ) {
          relHistory.pop();
        }

        const factorA = (1 - weightA) + 0.65 * weightB;
        const factorB = -(1 - weightB) - 0.65 * weightA;

        const nextAx = originX + curBaseDx * factorA;
        const nextAy = originY + curBaseDy * factorA;
        const nextBx = originX + curBaseDx * factorB;
        const nextBy = originY + curBaseDy * factorB;

        // 记录双星当前归一化每帧速度向量，用于给靠近的小粒子施加切向引力弹弓甩飞力！
        if (starScreenPos.ax < -500) {
          starScreenPos.vax = 0;
          starScreenPos.vay = 0;
          starScreenPos.vbx = 0;
          starScreenPos.vby = 0;
        } else {
          const invStep = 1 / Math.max(step, 0.001);
          starScreenPos.vax = (nextAx - starScreenPos.ax) * invStep;
          starScreenPos.vay = (nextAy - starScreenPos.ay) * invStep;
          starScreenPos.vbx = (nextBx - starScreenPos.bx) * invStep;
          starScreenPos.vby = (nextBy - starScreenPos.by) * invStep;
        }

        starScreenPos.ax = nextAx;
        starScreenPos.ay = nextAy;
        starScreenPos.bx = nextBx;
        starScreenPos.by = nextBy;
      }

      // ==========================================================
      // 3. 背景微星群渲染 + 双子星「三体引力捕获与弹弓甩飞」物理引擎！
      // ==========================================================
      const driftScale = reducedMotion ? 0.25 : 1;
      const starDrag = Math.pow(0.94, step);
      const idleHomeLerp = lerpFactor(0.025);

      bgStars.forEach((s) => {
        // 基础巡航 + 附加物理冲量 (pvx, pvy)
        s.x += (s.vx * driftScale + s.pvx) * step;
        s.y += (s.vy * driftScale + s.pvy) * step;
        s.pvx *= starDrag; // 空间流体阻尼，让被炸飞或甩飞的粒子优雅减速恢复巡航
        s.pvy *= starDrag;

        // 首屏 idle 状态下：如果粒子偏离初始均匀分布太远，轻柔拉回锚点（保证退回首屏永远满屏均匀！）
        if (curStage === 'idle') {
          const homeX = s.u * w;
          const homeY = s.v * h;
          s.x += (homeX - s.x) * idleHomeLerp;
          s.y += (homeY - s.y) * idleHomeLerp;
        }

        // 坍缩阶段：向中心奇点猛烈螺旋吸拢
        if (curStage === 'collapse') {
          const dxC = cx - s.x;
          const dyC = cy - s.y;
          s.x += (dxC * 0.055 - dyC * 0.02) * step;
          s.y += (dyC * 0.055 + dxC * 0.02) * step;
        }

        const twinkle = reducedMotion ? 1 : 0.78 + 0.22 * Math.sin(now * s.twinkleSpeed + s.twinklePhase);
        let alpha = s.baseAlpha * twinkle;
        let radius = s.baseR;

        // 核心区阶段：双子星对周围小粒子的「引力吸引 + 近星点弹弓甩飞」！
        if (isPostBurst) {
          const interactWithCore = (coreX, coreY, cvx, cvy, coreRgb) => {
            const dx = coreX - s.x;
            const dy = coreY - s.y;
            const dist = Math.hypot(dx, dy);

            if (dist < 165 && dist > 1) {
              const pullFactor = 1 - dist / 165;
              alpha = Math.min(0.95, alpha + pullFactor * 0.55);
              radius = Math.min(3.0, radius + pullFactor * 1.2);

              // 画出星核捕获小粒子的微弱引力牵引丝
              if (dist < 110) {
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(coreX, coreY);
                ctx.strokeStyle = `rgba(${coreRgb}, ${(1 - dist / 110) * 0.22})`;
                ctx.lineWidth = 0.65;
                ctx.stroke();
              }

              if (dist > 44) {
                // 中远距离 (44px ~ 165px)：受星核万有引力吸引，向星核加速靠拢并产生旋涡切向力
                const grav = (pullFactor * pullFactor) * 0.42 * step;
                s.pvx += (dx / dist) * grav - (dy / dist) * grav * 0.45;
                s.pvy += (dy / dist) * grav + (dx / dist) * grav * 0.45;
              } else {
                // 冲入洛希极限 (< 44px)：触发「引力弹弓效应 (Gravitational Slingshot)」！
                // 借用星核自身的高速运动向量 + 强切向甩力，将小粒子帅气地沿切线甩飞向深空，绝不堆在中间！
                const slingAngle = Math.atan2(-dy, -dx) + (Math.random() > 0.5 ? 0.65 : -0.65);
                const slingBoost = Math.random() * 9 + 6.5;
                s.pvx = Math.cos(slingAngle) * slingBoost + cvx * 0.35;
                s.pvy = Math.sin(slingAngle) * slingBoost + cvy * 0.35;
              }
            }
          };

          interactWithCore(starScreenPos.ax, starScreenPos.ay, starScreenPos.vax, starScreenPos.vay, '192, 132, 252');
          interactWithCore(starScreenPos.bx, starScreenPos.by, starScreenPos.vbx, starScreenPos.vby, '253, 224, 71');
        }

        // 边界循环包裹
        if (s.x < 0) s.x += w;
        if (s.x > w) s.x -= w;
        if (s.y < 0) s.y += h;
        if (s.y > h) s.y -= h;

        // 鼠标引力丝线互动
        const dxM = mx - s.x;
        const dyM = my - s.y;
        const distM = Math.hypot(dxM, dyM);
        if (mActive && distM < 175) {
          const factor = 1 - distM / 175;
          alpha = Math.min(0.95, alpha + factor * 0.65);
          radius = Math.min(3.2, radius + factor * 1.4);
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(mx, my);
          ctx.strokeStyle = `rgba(${s.color}, ${factor * 0.25})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
          s.x += dxM * 0.007 * factor * step;
          s.y += dyM * 0.007 * factor * step;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.1, radius), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${alpha})`;
        ctx.fill();
      });

      // ==========================================================
      // 4. 原位背景星轨
      // ==========================================================
      const targetMorph = isPostShooting ? 1 : 0;
      morphProgress += (targetMorph - morphProgress) * lerpFactor(0.09);

      const baseR1 = Math.max(1, responsiveScale * 0.265);
      const baseR2 = Math.max(1, responsiveScale * 0.365);
      const squash = Math.max(0.1, 1 - morphProgress * 0.56);
      const tilt = -0.24 * morphProgress;

      ctx.save();
      ctx.translate(cx + anchorShiftX + nx * -10, cy + anchorShiftY + ny * -10);
      ctx.rotate(tilt);

      const ringAlpha1 = 0.24 * (1 - morphProgress * 0.65);
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR1, baseR1 * squash, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(168, 85, 247, ${ringAlpha1})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      const ringAlpha2 = 0.14 * (1 - morphProgress * 0.65);
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR2, baseR2 * squash, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(252, 211, 77, ${ringAlpha2})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (morphProgress < 0.4) {
        const satAlpha = 1 - morphProgress * 2.5;
        const a1 = now * 0.00045;
        const a2 = -now * 0.0003 + 1.8;
        ctx.globalAlpha = satAlpha;
        ctx.drawImage(sprites.goldDot, Math.cos(a1) * baseR1 - 10, Math.sin(a1) * baseR1 * squash - 10, 20, 20);
        ctx.drawImage(sprites.purpleDot, Math.cos(a2) * baseR2 - 9, Math.sin(a2) * baseR2 * squash - 9, 18, 18);
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // ==========================================================
      // 5. 第一幕：纤细流光弧线划落 (0 ~ 620ms)
      // ==========================================================
      if (curStage === 'shooting') {
        binaryInitialized = false;
        collapseSpawned = false;
        relHistory = [];

        const p = Math.max(0, Math.min(1, (now - timingRef.current.shootStart) / 620));
        const ease = p * p * (1.6 - 0.6 * p);

        const p0x = w * 0.88, p0y = h * 0.06;
        const p1x = w * 0.60, p1y = h * 0.22;
        const u = 1 - ease;
        const hx = u * u * p0x + 2 * u * ease * p1x + ease * ease * cx;
        const hy = u * u * p0y + 2 * u * ease * p1y + ease * ease * cy;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const samples = 28;
        for (let i = 0; i < samples; i++) {
          const fi = i / samples;
          const tS = Math.max(0, ease - fi * 0.24);
          const uS = 1 - tS;
          const sx = uS * uS * p0x + 2 * uS * tS * p1x + tS * tS * cx;
          const sy = uS * uS * p0y + 2 * uS * tS * p1y + tS * tS * cy;
          const sz = (1 - fi) * 26 + 4;
          ctx.globalAlpha = Math.pow(1 - fi, 1.8) * 0.65;
          ctx.drawImage(i < 8 ? sprites.goldDot : sprites.purpleDot, sx - sz / 2, sy - sz / 2, sz, sz);
        }
        ctx.globalAlpha = 1;
        ctx.drawImage(sprites.whiteStar, hx - 32, hy - 32, 64, 64);
        ctx.restore();
      }

      // ==========================================================
      // 6. 第二幕：真·空气感宽银幕镜头眩光 + 错落流光雨破壳倒吸
      // ==========================================================
      if (curStage === 'collapse') {
        const elapsedMs = Math.max(0, now - timingRef.current.collapseStart);
        const cp = Math.max(0, Math.min(1, elapsedMs / 750));

        if (!collapseSpawned) {
          collapseSpawned = true;
          haloWaves.push({
            x: cx,
            y: cy,
            r: 20,
            maxR: maxDim * 0.78,
            thickness: 75,
            speed: 0.14,
            alpha: 0.65,
            color: '192, 132, 252',
            squash: 0.42,
            tilt: -0.24,
          });

          collapseStreaks = Array.from({ length: 85 }, (_, i) => ({
            angle: (Math.PI * 2 * i) / 85 + (Math.random() - 0.5) * 0.18,
            maxDist: Math.random() * maxDim * 0.48 + minDim * 0.1,
            streakLen: Math.random() * 130 + 40,
            width: Math.random() * 2.8 + 0.8,
            delay: Math.random() * 0.12,
            sprite: i % 3 === 0 ? sprites.whiteStreak : i % 2 === 0 ? sprites.goldStreak : sprites.purpleStreak,
            hasStarHead: i % 5 === 0,
          }));
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const flareA = cp < 0.38 ? Math.pow(1 - cp / 0.38, 1.4) : Math.pow((cp - 0.38) / 0.62, 2.8);
        if (flareA > 0.02) {
          const drawSoftFlareStreak = (angle, len, thick, sprite, alpha) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);
            ctx.globalAlpha = alpha;
            ctx.drawImage(sprite, -len / 2, -thick * 1.8, len, thick * 3.6);
            ctx.drawImage(sprites.whiteDot, -len * 0.4, -thick * 0.45, len * 0.8, thick * 0.9);
            ctx.restore();
          };

          drawSoftFlareStreak(-0.08, w * (0.95 * flareA + 0.25), 28 * flareA + 6, sprites.purpleDot, flareA * 0.9);
          drawSoftFlareStreak(0.42, w * (0.55 * flareA + 0.15), 18 * flareA + 4, sprites.goldDot, flareA * 0.65);
        }

        collapseStreaks.forEach((st) => {
          const localCp = Math.max(0, Math.min(1, (cp - st.delay) / (1 - st.delay)));
          let posFactor, tailDir;
          if (localCp < 0.42) {
            const tOut = localCp / 0.42;
            posFactor = 1 - Math.pow(1 - tOut, 2.8);
            tailDir = -1;
          } else {
            const tIn = (localCp - 0.42) / 0.58;
            posFactor = Math.max(0.005, 1 - Math.pow(tIn, 2.4));
            tailDir = 1;
          }

          const headR = st.maxDist * posFactor;
          const curLen = st.streakLen * Math.sin(localCp * Math.PI);
          const tailR = Math.max(0, headR + tailDir * curLen);

          const hx = cx + Math.cos(st.angle) * headR;
          const hy = cy + Math.sin(st.angle) * headR;
          const tx = cx + Math.cos(st.angle) * tailR;
          const ty = cy + Math.sin(st.angle) * tailR;

          const sdx = tx - hx;
          const sdy = ty - hy;
          const slen = Math.hypot(sdx, sdy);
          if (slen > 0.5) {
            ctx.save();
            ctx.globalAlpha = 1;
            ctx.translate(hx, hy);
            ctx.rotate(Math.atan2(sdy, sdx));
            ctx.drawImage(st.sprite, 0, -st.width * 0.9, slen, st.width * 1.8);
            ctx.restore();
          }

          if (st.hasStarHead && headR > 25) {
            ctx.globalAlpha = Math.sin(localCp * Math.PI);
            ctx.drawImage(sprites.whiteStar, hx - 14, hy - 14, 28, 28);
            ctx.globalAlpha = 1;
          }
        });

        ctx.globalAlpha = 1;
        const glowS = 180 + flareA * 240;
        ctx.drawImage(sprites.purpleDot, cx - glowS / 2, cy - glowS / 2, glowS, glowS);
        const centerStarS = 130 + flareA * 200;
        ctx.drawImage(sprites.whiteStar, cx - centerStarS / 2, cy - centerStarS / 2, centerStarS, centerStarS);
        ctx.restore();
      }

      // ==========================================================
      // 7. 第三幕：深空星盘 HUD + 伽利略参考系双子星渲染
      // ==========================================================
      if (isPostBurst) {
        // rAF 回调的 now 可能略早于 setTimeout 中记录的 performance.now()，必须钳制为非负避免负半径崩溃
        const postSec = Math.max(0, (now - timingRef.current.burstStart) * 0.001);
        const unfold = Math.max(0, 1 - Math.exp(-postSec * 1.8));
        const tiltAngle = -0.22;

        // 深空天文星盘 HUD (Astrolabe Reticle)
        ctx.save();
        ctx.translate(originX, originY);
        ctx.rotate(tiltAngle);

        const astrolabeR = Math.max(0, responsiveScale * 0.46 * unfold);
        if (astrolabeR > 2) {
          ctx.save();
          ctx.scale(1, 0.48);
          ctx.rotate(now * 0.00008);
          ctx.beginPath();
          ctx.setLineDash([3, 14]);
          ctx.arc(0, 0, astrolabeR, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.30)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.setLineDash([]);
          const tickR = astrolabeR * 1.08;
          for (let t = 0; t < 72; t++) {
            const ang = (t * Math.PI * 2) / 72;
            const isMajor = t % 9 === 0;
            const len = isMajor ? 10 : 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * tickR, Math.sin(ang) * tickR);
            ctx.lineTo(Math.cos(ang) * (tickR + len), Math.sin(ang) * (tickR + len));
            ctx.strokeStyle = isMajor ? 'rgba(253, 224, 71, 0.35)' : 'rgba(148, 163, 184, 0.14)';
            ctx.lineWidth = isMajor ? 1.4 : 0.8;
            ctx.stroke();
          }
          ctx.restore();
        }

        // 极细开普勒真实椭圆轨道参考线（与双星共享同一焦点 offset factorA/factorB，0px 贴合星体真实轨迹）
        if (curOrbitA > 8 && curOrbitB > 4) {
          const factorA = (1 - weightA) + 0.65 * weightB;
          const factorB = -(1 - weightB) - 0.65 * weightA;
          const drawOrbitEllipse = (factor, strokeStyle) => {
            const absFactor = Math.abs(factor);
            if (absFactor < 0.08) return;
            const rx = Math.max(1, curOrbitA * absFactor);
            const ry = Math.max(1, curOrbitB * absFactor);
            ctx.beginPath();
            ctx.ellipse(-curOrbitA * curOrbitEcc * factor, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.strokeStyle = strokeStyle;
            ctx.lineWidth = 0.95;
            ctx.stroke();
          };
          ctx.save();
          ctx.scale(1, 0.48);
          ctx.rotate(curPrecession);
          drawOrbitEllipse(factorA, 'rgba(192, 132, 252, 0.16)');
          drawOrbitEllipse(factorB, 'rgba(253, 224, 71, 0.14)');
          ctx.restore();
        }

        const axisLen = Math.max(1, maxDim * 0.46 * unfold);
        const hAxisGrad = ctx.createLinearGradient(-axisLen, 0, axisLen, 0);
        hAxisGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
        hAxisGrad.addColorStop(0.2, 'rgba(168, 85, 247, 0.15)');
        hAxisGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.24)');
        hAxisGrad.addColorStop(0.8, 'rgba(168, 85, 247, 0.15)');
        hAxisGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.beginPath();
        ctx.moveTo(-axisLen, 0);
        ctx.lineTo(axisLen, 0);
        ctx.strokeStyle = hAxisGrad;
        ctx.lineWidth = 1;
        ctx.stroke();

        const vAxisLen = Math.max(1, responsiveScale * 0.32 * unfold);
        const vAxisGrad = ctx.createLinearGradient(0, -vAxisLen, 0, vAxisLen);
        vAxisGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
        vAxisGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.18)');
        vAxisGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.beginPath();
        ctx.moveTo(0, -vAxisLen);
        ctx.lineTo(0, vAxisLen);
        ctx.strokeStyle = vAxisGrad;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        const starAx = starScreenPos.ax;
        const starAy = starScreenPos.ay;
        const starBx = starScreenPos.bx;
        const starBy = starScreenPos.by;
        const factorA = (1 - weightA) + 0.65 * weightB;
        const factorB = -(1 - weightB) - 0.65 * weightA;
        const normZ = curNormZ;

        const distMouseA = Math.hypot(mx - starAx, my - starAy);
        const distMouseB = Math.hypot(mx - starBx, my - starBy);
        if (curStage === 'core' && (distMouseA < 60 || distMouseB < 60)) {
          setCursor('pointer');
          starScreenPos.hovered = distMouseA <= distMouseB ? 'aster' : 'viikly';
        } else {
          setCursor('default');
          starScreenPos.hovered = null;
        }

        if (!reducedMotion) {
          trailEmitAccum += dt;
          if (trailEmitAccum >= 0.022) {
            trailEmitAccum = Math.min(trailEmitAccum % 0.022, 0.022);
            particles.push({
              x: starAx + (Math.random() - 0.5) * 8,
              y: starAy + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 0.6,
              vy: (Math.random() - 0.5) * 0.6,
              size: Math.random() * 12 + 6,
              alpha: 0.65,
              decay: 0.018,
              drag: 0.98,
              sprite: sprites.purpleDot,
            });
            particles.push({
              x: starBx + (Math.random() - 0.5) * 8,
              y: starBy + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 0.6,
              vy: (Math.random() - 0.5) * 0.6,
              size: Math.random() * 12 + 6,
              alpha: 0.65,
              decay: 0.018,
              drag: 0.98,
              sprite: sprites.goldDot,
            });
          }
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const speedA = Math.hypot(starScreenPos.vax, starScreenPos.vay);
        const speedB = Math.hypot(starScreenPos.vbx, starScreenPos.vby);
        const velBoostA = Math.min(1.45, 0.85 + speedA * 0.045);
        const velBoostB = Math.min(1.45, 0.85 + speedB * 0.045);

        const drawFrameTrail = (factor, rgb, velBoost) => {
          if (Math.abs(factor) < 0.03 || relHistory.length === 0) return;
          const absFactor = Math.min(1, Math.abs(factor));
          const headX = originX + curBaseDx * factor;
          const headY = originY + curBaseDy * factor;
          const first = relHistory[0];
          const firstX = originX + first.dx * factor;
          const firstY = originY + first.dy * factor;
          const baseWidth = 7.4 * velBoost;

          if (Math.hypot(headX - firstX, headY - firstY) > 0.2) {
            ctx.beginPath();
            ctx.moveTo(headX, headY);
            ctx.lineTo(firstX, firstY);
            ctx.strokeStyle = `rgba(${rgb}, ${Math.min(0.85, 0.68 * absFactor * velBoost)})`;
            ctx.lineWidth = baseWidth;
            ctx.lineCap = 'round';
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(headX, headY);
            ctx.lineTo(firstX, firstY);
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.42 * absFactor * velBoost})`;
            ctx.lineWidth = Math.max(1.2, baseWidth * 0.28);
            ctx.stroke();
          }
          for (let i = 0; i < relHistory.length - 1; i++) {
            const h1 = relHistory[i];
            const h2 = relHistory[i + 1];
            const ratio = Math.max(0, 1 - (now - h1.t) / 720);
            if (ratio <= 0.01) continue;
            const x1 = originX + h1.dx * factor;
            const y1 = originY + h1.dy * factor;
            const x2 = originX + h2.dx * factor;
            const y2 = originY + h2.dy * factor;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `rgba(${rgb}, ${Math.min(0.85, Math.pow(ratio, 2.1) * 0.68 * absFactor * velBoost)})`;
            ctx.lineWidth = Math.pow(ratio, 1.35) * baseWidth;
            ctx.lineCap = 'round';
            ctx.stroke();

            // 速度较高时在彗尾前段叠加炽白细芯，营造流星拉丝质感
            if (ratio > 0.55) {
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.strokeStyle = `rgba(255, 255, 255, ${Math.pow((ratio - 0.55) / 0.45, 1.4) * 0.36 * absFactor})`;
              ctx.lineWidth = Math.max(0.8, Math.pow(ratio, 1.6) * baseWidth * 0.25);
              ctx.stroke();
            }
          }
        };
        drawFrameTrail(factorA, '192, 132, 252', velBoostA);
        drawFrameTrail(factorB, '253, 224, 71', velBoostB);

        const distAB = Math.hypot(starAx - starBx, starAy - starBy);
        if (distAB < 145 && postSec > 0.3) {
          const slingSpark = Math.pow(1 - distAB / 145, 1.45);
          const midX = (starAx + starBx) / 2;
          const midY = (starAy + starBy) / 2;

          // 近星点引力能量谐振弧与白金核心耀斑
          const bridgeGrad = ctx.createLinearGradient(starAx, starAy, starBx, starBy);
          bridgeGrad.addColorStop(0, `rgba(192, 132, 252, ${slingSpark * 0.85})`);
          bridgeGrad.addColorStop(0.5, `rgba(255, 255, 255, ${slingSpark * 0.96})`);
          bridgeGrad.addColorStop(1, `rgba(253, 224, 71, ${slingSpark * 0.85})`);

          ctx.beginPath();
          ctx.moveTo(starAx, starAy);
          ctx.lineTo(starBx, starBy);
          ctx.strokeStyle = bridgeGrad;
          ctx.lineWidth = 1.4 + slingSpark * 2.8;
          ctx.stroke();

          if (slingSpark > 0.12) {
            drawSoftHaloWave(
              ctx,
              midX,
              midY,
              Math.max(12, 26 + slingSpark * 44),
              16,
              '216, 180, 254',
              slingSpark * 0.38,
              0.46,
              -0.22,
            );
          }

          const flareS = 54 * slingSpark;
          ctx.drawImage(sprites.whiteStar, midX - flareS / 2, midY - flareS / 2, flareS, flareS);
        }

        const isHoverA = starScreenPos.hovered === 'aster' || selectedCore === 'aster';
        const isHoverB = starScreenPos.hovered === 'viikly' || selectedCore === 'viikly';

        const zA = normZ * (1 - weightA);
        const zB = -normZ * (1 - weightB);
        const sizeA = (84 + 18 * zA) * (selectedCore === 'aster' ? 1.48 : isHoverA ? 1.25 : 1);
        const sizeB = (84 + 18 * zB) * (selectedCore === 'viikly' ? 1.48 : isHoverB ? 1.25 : 1);

        if (weightA > 0.05) {
          drawSoftHaloWave(ctx, starAx, starAy, 46 * weightA, 18, '192, 132, 252', weightA * 0.45, 1, 0);
        }
        if (weightB > 0.05) {
          drawSoftHaloWave(ctx, starBx, starBy, 46 * weightB, 18, '253, 224, 71', weightB * 0.45, 1, 0);
        }

        ctx.drawImage(sprites.purpleStar, starAx - sizeA / 2, starAy - sizeA / 2, sizeA, sizeA);
        ctx.drawImage(sprites.goldStar, starBx - sizeB / 2, starBy - sizeB / 2, sizeB, sizeB);

        if (curStage === 'core' && !selectedCore && postSec > 0.6) {
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.font = isMobile ? "500 10px 'JetBrains Mono', monospace" : "500 11px 'JetBrains Mono', monospace";
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const minLabelY = 78;
          const maxLabelY = h - 92;
          const labelOffset = isMobile ? 32 : 38;
          const createLabelBox = (text, starX, starY, textColor, borderColor, isHovered) => {
            const padX = isMobile ? 8 : 10;
            const pillH = isMobile ? 20 : 22;
            const textW = ctx.measureText(text).width;
            const pillW = textW + padX * 2;
            const x = Math.max(pillW / 2 + 12, Math.min(w - pillW / 2 - 12, starX));
            const y = Math.max(minLabelY, Math.min(maxLabelY, starY + labelOffset));
            return { text, starX, starY, textColor, borderColor, isHovered, pillW, pillH, x, y };
          };

          const labelA = isMobile ? '✦ ASTER' : '✦ ASTER [CLICK]';
          const labelB = isMobile ? '✦ VIIKLY' : '✦ VIIKLY [CLICK]';
          const boxA = createLabelBox(
            labelA,
            starAx,
            starAy,
            isHoverA ? 'rgba(245, 238, 255, 0.98)' : 'rgba(216, 180, 254, 0.85)',
            isHoverA ? 'rgba(192, 132, 252, 0.72)' : 'rgba(192, 132, 252, 0.28)',
            isHoverA,
          );
          const boxB = createLabelBox(
            labelB,
            starBx,
            starBy,
            isHoverB ? 'rgba(254, 249, 195, 0.98)' : 'rgba(253, 224, 71, 0.85)',
            isHoverB ? 'rgba(253, 224, 71, 0.72)' : 'rgba(253, 224, 71, 0.28)',
            isHoverB,
          );

          // 双星接近时自动避让：优先翻转上方星标签到星体正上方，若仍相交则对称拉开垂直间距确保 0px 重叠
          const reqX = (boxA.pillW + boxB.pillW) * 0.5 + 8;
          const reqY = (boxA.pillH + boxB.pillH) * 0.5 + 6;
          if (Math.abs(boxA.x - boxB.x) < reqX && Math.abs(boxA.y - boxB.y) < reqY) {
            const topBox = boxA.starY <= boxB.starY ? boxA : boxB;
            const botBox = topBox === boxA ? boxB : boxA;
            topBox.y = Math.max(minLabelY, Math.min(maxLabelY, topBox.starY - labelOffset));
            if (Math.abs(topBox.x - botBox.x) < reqX && Math.abs(botBox.y - topBox.y) < reqY) {
              const midY = (topBox.y + botBox.y) * 0.5;
              topBox.y = Math.max(minLabelY, midY - reqY * 0.5);
              botBox.y = Math.min(maxLabelY, topBox.y + reqY);
              if (botBox.y - topBox.y < reqY) {
                topBox.y = Math.max(minLabelY, botBox.y - reqY);
              }
            }
          }

          const drawClampedStarLabel = (box) => {
            const rx = box.x - box.pillW / 2;
            const ry = box.y - box.pillH / 2;
            const r = box.pillH / 2;

            ctx.beginPath();
            ctx.roundRect(rx, ry, box.pillW, box.pillH, r);
            ctx.fillStyle = box.isHovered ? 'rgba(13, 10, 34, 0.86)' : 'rgba(8, 6, 22, 0.62)';
            ctx.fill();
            ctx.strokeStyle = box.borderColor;
            ctx.lineWidth = box.isHovered ? 1.1 : 0.75;
            ctx.stroke();

            ctx.fillStyle = box.textColor;
            ctx.fillText(box.text, box.x, box.y + 0.5);
          };

          drawClampedStarLabel(boxA);
          drawClampedStarLabel(boxB);
          ctx.restore();
        }

        ctx.restore();
      }

      // 8. 统一渲染柔光气浪环与羽化星尘精灵
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const waveAlphaDecay = Math.pow(0.94, step);
      haloWaves = haloWaves.filter((hw) => hw.alpha > 0.008);
      haloWaves.forEach((hw) => {
        drawSoftHaloWave(ctx, hw.x, hw.y, hw.r, hw.thickness, hw.color, hw.alpha, hw.squash, hw.tilt);
        hw.r += (hw.maxR - hw.r) * lerpFactor(hw.speed);
        hw.alpha *= waveAlphaDecay;
      });

      if (particles.length > 240) {
        particles = particles.slice(-240);
      }
      particles = particles.filter((pt) => pt.alpha > 0.015);
      particles.forEach((pt) => {
        ctx.globalAlpha = pt.alpha;
        ctx.drawImage(pt.sprite, pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        pt.x += pt.vx * step;
        pt.y += pt.vy * step;
        const pd = Math.pow(pt.drag, step);
        pt.vx *= pd;
        pt.vy *= pd;
        pt.alpha -= pt.decay * step;
      });
      ctx.globalAlpha = 1;

      ctx.restore();
      if (document.visibilityState === 'hidden') {
        animId = null;
        return;
      }
      animId = requestAnimationFrame(render);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
      } else {
        lastFrameTime = performance.now();
        relHistory = [];
        if (animId === null) {
          animId = requestAnimationFrame(render);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (document.visibilityState !== 'hidden') {
      animId = requestAnimationFrame(render);
    }
    return () => {
      setCursor('default');
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [mouseRef, stageRef, timingRef, selectedCoreRef, onSelectCore, telemetryRef]);

  return <canvas ref={canvasRef} className="fixed inset-0 w-screen h-screen pointer-events-none z-[1]" />;
}