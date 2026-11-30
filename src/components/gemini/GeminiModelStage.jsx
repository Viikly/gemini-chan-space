import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { prefersReducedMotion } from '../../utils/deviceCapability';

const MODEL_URL = '/models/gemini-chan.glb';
const LOAD_TIMEOUT = 15000;
const AMBIENT_COUNT = 44;
const BURST_COUNT = 24;
const BURST_DURATION = 0.85;
const DOUBLE_CLICK_WINDOW_MS = 500;

// 模块级单飞缓存 + 超时中止控制：正常切换/双挂载不触发 Abort；仅超时后清理以允许干净重试
let cachedModelBufferPromise = null;
let activeModelController = null;

function resetModelFetch() {
  if (activeModelController) {
    activeModelController.abort();
    activeModelController = null;
  }
  cachedModelBufferPromise = null;
}

function loadModelBuffer() {
  if (!cachedModelBufferPromise) {
    const controller = new AbortController();
    activeModelController = controller;
    cachedModelBufferPromise = fetch(MODEL_URL, { signal: controller.signal })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        // 文件缺失时开发服与 SPA 回退都会返回 200 text/html，提前拦截
        if (!res.ok || ct.includes('text/html')) {
          throw new Error('model missing');
        }
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (activeModelController === controller) {
          activeModelController = null;
        }
        return buf;
      })
      .catch((err) => {
        if (activeModelController === controller) {
          activeModelController = null;
        }
        cachedModelBufferPromise = null;
        throw err;
      });
  }
  return cachedModelBufferPromise;
}

const MOOD_RIM = {
  normal: { color: new THREE.Color(0xa78bfa), intensity: 0.34 },
  happy: { color: new THREE.Color(0xfcd34d), intensity: 0.62 },
  blush: { color: new THREE.Color(0xf472b6), intensity: 0.58 },
  angry: { color: new THREE.Color(0xe879f9), intensity: 0.72 },
};

const BASE_CURSOR_LIGHT_COLOR = new THREE.Color(0xe9d5ff);
const GOLD_RING_COLOR = new THREE.Color(0xfde047);

function createDarkObservatoryEnv(pmrem) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x241d42);

  const panels = [
    { color: 0xfff4eb, w: 4, h: 4, pos: [2, 3.5, 5] },
    { color: 0xa5b4fc, w: 3.5, h: 3.5, pos: [-4, 2, 3] },
    { color: 0xa855f7, w: 3, h: 4.5, pos: [-4, 1.5, -3.5] },
    { color: 0x60a5fa, w: 2.5, h: 4, pos: [4, 2, -3.5] },
  ];

  const geos = [];
  const mats = [];
  for (const p of panels) {
    const geo = new THREE.PlaneGeometry(p.w, p.h);
    const mat = new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    geos.push(geo);
    mats.push(mat);
  }

  const envTarget = pmrem.fromScene(envScene, 0.04);
  for (const geo of geos) geo.dispose();
  for (const mat of mats) mat.dispose();
  return envTarget;
}

function createSoftGlowTexture() {
  const size = 64;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.75)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.18)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundShadowTexture() {
  const size = 256;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(4, 2, 14, 0.55)');
  grad.addColorStop(0.42, 'rgba(4, 2, 14, 0.36)');
  grad.addColorStop(0.7, 'rgba(168, 85, 247, 0.16)');
  grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAstrolabeTexture() {
  const size = 512;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(half, half);

  // 底层淡紫辉光环带
  const ringGlow = ctx.createRadialGradient(0, 0, 145, 0, 0, 248);
  ringGlow.addColorStop(0, 'rgba(168, 85, 247, 0)');
  ringGlow.addColorStop(0.55, 'rgba(168, 85, 247, 0.18)');
  ringGlow.addColorStop(0.85, 'rgba(96, 165, 250, 0.12)');
  ringGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = ringGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 248, 0, Math.PI * 2);
  ctx.fill();

  // 外层紫晶主星轨圆环
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 224, 0, Math.PI * 2);
  ctx.stroke();

  // 次外层细金环
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.stroke();

  // 虚线刻度弧段
  ctx.save();
  ctx.setLineDash([4, 10]);
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.48)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 190, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 36 等分星盘刻度
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI * 2) / 36;
    const isMajor = i % 3 === 0;
    const r0 = isMajor ? 196 : 202;
    const r1 = isMajor ? 214 : 209;
    ctx.strokeStyle = isMajor ? 'rgba(253, 224, 71, 0.72)' : 'rgba(192, 132, 252, 0.32)';
    ctx.lineWidth = isMajor ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  // 内层细星轨
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 162, 0, Math.PI * 2);
  ctx.stroke();

  // 四个方位四角星 (✦)
  const drawFourPointStar = (x, y, r, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.28, -r * 0.28);
    ctx.lineTo(r, 0);
    ctx.lineTo(r * 0.28, r * 0.28);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.28, r * 0.28);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-r * 0.28, -r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    drawFourPointStar(Math.cos(a) * 224, Math.sin(a) * 224, 11, 'rgba(253, 224, 71, 0.92)');
  }

  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeModelTree(root) {
  if (!root) return;
  root.traverse((obj) => {
    obj.geometry?.dispose?.();
    const mats = Array.isArray(obj.material)
      ? obj.material
      : obj.material
      ? [obj.material]
      : [];
    for (const mat of mats) {
      for (const val of Object.values(mat)) {
        if (val?.isTexture) val.dispose();
      }
      mat.dispose?.();
    }
  });
}

function stepSpring(spring, stiffness, damping, dt) {
  const accel = -stiffness * spring.s - damping * spring.v;
  spring.v += accel * dt;
  spring.s += spring.v * dt;
}

export default function GeminiModelStage({
  onStatusChange,
  onPart,
  mood = 'normal',
  reaction,
  resetViewSeq = 0,
  autoOrbit = false,
}) {
  const containerRef = useRef(null);
  const onStatusRef = useRef(onStatusChange);
  const onPartRef = useRef(onPart);
  const moodRef = useRef(mood);
  const autoOrbitRef = useRef(autoOrbit);
  const pendingReactionRef = useRef(null);
  const pendingResetRef = useRef(false);

  useEffect(() => {
    onStatusRef.current = onStatusChange;
    onPartRef.current = onPart;
    moodRef.current = mood;
    autoOrbitRef.current = autoOrbit;
  });

  useEffect(() => {
    if (reaction?.seq) {
      pendingReactionRef.current = reaction;
    }
  }, [reaction]);

  useEffect(() => {
    if (resetViewSeq > 0) {
      pendingResetRef.current = true;
    }
  }, [resetViewSeq]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let timedOut = false;
    let settled = false;
    const reducedMotion = prefersReducedMotion();

    // 1. Renderer & PMREM 环境保护性初始化（确保任何 WebGL 上下文异常都能平滑降级 2.5D）
    let renderer;
    let pmrem;
    let envTarget;
    let envTex;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      const dprCap = window.matchMedia?.('(pointer: coarse)').matches ? 1.5 : 2;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.appendChild(renderer.domElement);

      const initW = container.clientWidth || 1;
      const initH = container.clientHeight || 1;
      renderer.setSize(initW, initH, false);

      pmrem = new THREE.PMREMGenerator(renderer);
      envTarget = createDarkObservatoryEnv(pmrem);
      envTex = envTarget.texture;
    } catch {
      if (renderer) {
        try {
          renderer.dispose();
          renderer.domElement.remove();
        } catch {
          // 忽略销毁异常
        }
      }
      onStatusRef.current?.('error');
      return undefined;
    }

    // 2. 场景与相机
    const scene = new THREE.Scene();
    scene.environment = envTex;
    scene.environmentIntensity = 0.65;

    const initW = container.clientWidth || 1;
    const initH = container.clientHeight || 1;
    const camera = new THREE.PerspectiveCamera(30, initW / initH, 0.1, 100);

    // 3. 灯光：通透正面主光 + 左侧柔光补光 + 冷紫/星蓝轮廓光 + 鼠标跟随扫光
    const hemiLight = new THREE.HemisphereLight(0xd8ccf8, 0x1a1333, 0.55);
    const keyLight = new THREE.DirectionalLight(0xfff6eb, 1.55);
    keyLight.position.set(1.8, 2.8, 4.2);
    const fillLight = new THREE.DirectionalLight(0xc4b5fd, 0.55);
    fillLight.position.set(-3.2, 1.6, 2.8);
    const rimLeft = new THREE.DirectionalLight(0xa855f7, 1.5);
    rimLeft.position.set(-3, 1.8, -3.2);
    const rimRight = new THREE.DirectionalLight(0x60a5fa, 1.25);
    rimRight.position.set(3, 2.0, -3.2);
    const cursorLight = new THREE.PointLight(0xf3e8ff, 0.65, 5, 1.6);
    cursorLight.position.set(0, 0.35, 1.85);
    scene.add(hemiLight, keyLight, fillLight, rimLeft, rimRight, cursorLight);

    // 4. 层级结构：pivot（转向跟随 + Q 弹缩放）-> floatGroup（呼吸浮动 + 重心晃动）-> model
    const pivot = new THREE.Group();
    const floatGroup = new THREE.Group();
    pivot.add(floatGroup);
    scene.add(pivot);

    // 5. 程序化全息星轨底座 + 3D 环绕星尘 + 点击星光迸发池
    const glowTex = createSoftGlowTexture();
    const shadowTex = createGroundShadowTexture();
    const astrolabeTex = createAstrolabeTexture();

    const pedestalGroup = new THREE.Group();
    pedestalGroup.visible = false;

    const shadowGeo = new THREE.CircleGeometry(0.92, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;

    const astrolabeGeo = new THREE.PlaneGeometry(1.72, 1.72);
    const astrolabeMat = new THREE.MeshBasicMaterial({
      map: astrolabeTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.72,
    });
    const astrolabeDisc = new THREE.Mesh(astrolabeGeo, astrolabeMat);
    astrolabeDisc.rotation.x = -Math.PI / 2;
    astrolabeDisc.position.y = 0.004;

    const innerRingGeo = new THREE.RingGeometry(0.50, 0.53, 64);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.008;

    pedestalGroup.add(shadowDisc, astrolabeDisc, innerRing);
    scene.add(pedestalGroup);

    // 周身倾斜双星环与绕身微星
    const orbitGroup = new THREE.Group();
    orbitGroup.visible = false;

    const tilt1 = new THREE.Group();
    tilt1.rotation.set(Math.PI / 2 - 0.34, 0, 0.24);
    const ring1Geo = new THREE.TorusGeometry(0.86, 0.0045, 8, 96);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    const sat1Mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xd8b4fe,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sat1 = new THREE.Sprite(sat1Mat);
    sat1.scale.setScalar(0.14);
    sat1.position.set(0.86, 0, 0);
    tilt1.add(ring1Mesh, sat1);

    const tilt2 = new THREE.Group();
    tilt2.rotation.set(Math.PI / 2 + 0.28, 0, -0.30);
    const ring2Geo = new THREE.TorusGeometry(0.98, 0.0035, 8, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    const sat2Mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xfde047,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sat2 = new THREE.Sprite(sat2Mat);
    sat2.scale.setScalar(0.12);
    sat2.position.set(0.98, 0, 0);
    tilt2.add(ring2Mesh, sat2);

    orbitGroup.add(tilt1, tilt2);
    scene.add(orbitGroup);

    // 环绕星尘粒子
    const ambientPositions = new Float32Array(AMBIENT_COUNT * 3);
    const ambientColors = new Float32Array(AMBIENT_COUNT * 3);
    const ambientMeta = new Float32Array(AMBIENT_COUNT * 3); // radius, angle, speedY
    const ambientPalette = [
      new THREE.Color(0xc084fc),
      new THREE.Color(0xfde047),
      new THREE.Color(0x93c5fd),
    ];
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const r = 0.58 + Math.random() * 0.64;
      const angle = Math.random() * Math.PI * 2;
      const y = -1.05 + Math.random() * 2.17;
      ambientMeta[i * 3] = r;
      ambientMeta[i * 3 + 1] = angle;
      ambientMeta[i * 3 + 2] = 0.08 + Math.random() * 0.14;
      ambientPositions[i * 3] = Math.cos(angle) * r;
      ambientPositions[i * 3 + 1] = y;
      ambientPositions[i * 3 + 2] = Math.sin(angle) * r;

      const c = ambientPalette[i % ambientPalette.length];
      ambientColors[i * 3] = c.r;
      ambientColors[i * 3 + 1] = c.g;
      ambientColors[i * 3 + 2] = c.b;
    }
    const ambientGeo = new THREE.BufferGeometry();
    const ambientPosAttr = new THREE.BufferAttribute(ambientPositions, 3);
    ambientGeo.setAttribute('position', ambientPosAttr);
    ambientGeo.setAttribute('color', new THREE.BufferAttribute(ambientColors, 3));
    const ambientMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ambientPoints = new THREE.Points(ambientGeo, ambientMat);
    ambientPoints.visible = false;
    scene.add(ambientPoints);

    // 点击星光迸发复用池
    const burstPositions = new Float32Array(BURST_COUNT * 3);
    const burstColors = new Float32Array(BURST_COUNT * 3);
    const burstVelocities = new Float32Array(BURST_COUNT * 3);
    const burstGeo = new THREE.BufferGeometry();
    const burstPosAttr = new THREE.BufferAttribute(burstPositions, 3);
    const burstColAttr = new THREE.BufferAttribute(burstColors, 3);
    burstGeo.setAttribute('position', burstPosAttr);
    burstGeo.setAttribute('color', burstColAttr);
    const burstMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.115,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    burstPoints.visible = false;
    scene.add(burstPoints);

    let burstLife = 0;
    const burstPalettes = {
      head: [new THREE.Color(0xfcd34d), new THREE.Color(0xfef08a), new THREE.Color(0xffffff)],
      face: [new THREE.Color(0xf472b6), new THREE.Color(0xfbcfe8), new THREE.Color(0xfde047)],
      body: [new THREE.Color(0xa855f7), new THREE.Color(0xfcd34d), new THREE.Color(0x93c5fd)],
      tail: [new THREE.Color(0xe879f9), new THREE.Color(0xfcd34d), new THREE.Color(0xffffff)],
    };

    const spawnBurst = (origin, partKey) => {
      if (reducedMotion) return;
      const palette = burstPalettes[partKey] || burstPalettes.body;
      for (let i = 0; i < BURST_COUNT; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 0.65 + Math.random() * 1.15;
        burstPositions[i * 3] = origin.x + (Math.random() - 0.5) * 0.08;
        burstPositions[i * 3 + 1] = origin.y + (Math.random() - 0.5) * 0.08;
        burstPositions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.08;

        burstVelocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        burstVelocities[i * 3 + 1] = Math.cos(phi) * speed * 0.75 + 0.35;
        burstVelocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

        const col = palette[i % palette.length];
        burstColors[i * 3] = col.r;
        burstColors[i * 3 + 1] = col.g;
        burstColors[i * 3 + 2] = col.b;
      }
      burstPosAttr.needsUpdate = true;
      burstColAttr.needsUpdate = true;
      burstLife = BURST_DURATION;
      burstPoints.visible = true;
    };

    // 6. OrbitControls（禁用缩放与平移，并强制保留竖向页面滚动手势 pan-y）
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.6;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.65;
    renderer.domElement.style.touchAction = 'pan-y';

    let dragging = false;
    let resettingCamera = false;
    const defaultCamPos = new THREE.Vector3(0, 0.26, 1.28 / Math.tan(THREE.MathUtils.degToRad(15)));
    const defaultTarget = new THREE.Vector3(0, 0.02, 0);

    const onControlStart = () => {
      dragging = true;
      resettingCamera = false;
    };
    const onControlEnd = () => {
      dragging = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // 7. 模型加载、着色器微风/菲涅尔注入与超时校验
    let model = null;
    let localBox = null;
    const shaderUniformsList = [];
    const currentRimColor = MOOD_RIM.normal.color.clone();
    let currentRimIntensity = MOOD_RIM.normal.intensity;
    const targetCursorLightColor = new THREE.Color();

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    const fail = () => {
      if (disposed || settled) return;
      settled = true;
      clearTimeout(timeoutId);
      onStatusRef.current?.('error');
    };

    const timeoutId = setTimeout(() => {
      timedOut = true;
      resetModelFetch();
      fail();
    }, LOAD_TIMEOUT);

    loadModelBuffer()
      .then((buffer) => {
        if (disposed || timedOut) return null;
        return loader.parseAsync(buffer.slice(0), '');
      })
      .then((gltf) => {
        if (!gltf) return;
        if (disposed || timedOut) {
          disposeModelTree(gltf.scene);
          return;
        }
        settled = true;
        clearTimeout(timeoutId);

        model = gltf.scene;
        floatGroup.add(model);

        const rawBox = new THREE.Box3().setFromObject(model);
        const size = rawBox.getSize(new THREE.Vector3());
        const center = rawBox.getCenter(new THREE.Vector3());
        const scale = size.y > 0 ? 2 / size.y : 1;
        model.scale.setScalar(scale);
        model.position.copy(center).multiplyScalar(-scale);

        // 注入着色器：发丝/斗篷微风 + 躯干呼吸 + 情绪菲涅尔边缘光
        model.traverse((obj) => {
          if (!obj.isMesh) return;
          obj.geometry.computeBoundingBox();
          const bbox = obj.geometry.boundingBox;
          const bboxMin = bbox ? bbox.min.clone() : new THREE.Vector3(-0.5, -1, -0.5);
          const bboxSize = bbox ? bbox.getSize(new THREE.Vector3()) : new THREE.Vector3(1, 2, 1);

          const mats = Array.isArray(obj.material)
            ? obj.material
            : obj.material
            ? [obj.material]
            : [];

          for (const mat of mats) {
            if (mat.userData.__geminiHologramInjected) continue;
            mat.userData.__geminiHologramInjected = true;

            const uniforms = {
              uTime: { value: 0 },
              uWindAmp: { value: reducedMotion ? 0 : 1 },
              uBboxMin: { value: bboxMin },
              uBboxSize: { value: bboxSize },
              uRimColor: { value: currentRimColor.clone() },
              uRimIntensity: { value: currentRimIntensity },
            };
            shaderUniformsList.push(uniforms);

            mat.customProgramCacheKey = () => 'gemini-hologram-pbr-v4';
            mat.onBeforeCompile = (shader) => {
              Object.assign(shader.uniforms, uniforms);

              shader.vertexShader = shader.vertexShader
                .replace(
                  '#include <common>',
                  `#include <common>
uniform float uTime;
uniform float uWindAmp;
uniform vec3 uBboxMin;
uniform vec3 uBboxSize;`,
                )
                .replace(
                  '#include <begin_vertex>',
                  `#include <begin_vertex>
vec3 normPos = ( transformed - uBboxMin ) / max( uBboxSize, vec3( 0.0001 ) );
float sideSign = smoothstep( 0.42, 0.58, normPos.x ) * 2.0 - 1.0;

// 1. 双臂与宽袖失重微漂（肩部软枢轴）
float armMask = smoothstep( 0.14, 0.34, abs( normPos.x - 0.5 ) ) * smoothstep( 0.36, 0.48, normPos.y ) * smoothstep( 0.72, 0.60, normPos.y ) * smoothstep( 0.28, 0.50, normPos.z );
vec3 shoulderPivot = uBboxMin + uBboxSize * vec3( 0.5 + sideSign * 0.14, 0.67, 0.46 );
vec3 relArm = transformed - shoulderPivot;
float armZAng = sin( uTime * 0.95 + sideSign * 1.35 ) * 0.085 * armMask * uWindAmp;
float armXAng = cos( uTime * 0.78 + sideSign * 1.1 ) * 0.070 * armMask * uWindAmp;
float caZ = cos( armZAng );
float saZ = sin( armZAng );
vec3 rotArm = vec3( relArm.x * caZ - relArm.y * saZ, relArm.x * saZ + relArm.y * caZ, relArm.z );
float caX = cos( armXAng );
float saX = sin( armXAng );
rotArm = vec3( rotArm.x, rotArm.y * caX - rotArm.z * saX, rotArm.y * saX + rotArm.z * caX );
transformed = shoulderPivot + rotArm;

// 2. 双腿与双脚失重轻晃（胯部软枢轴）
float legMask = smoothstep( 0.44, 0.12, normPos.y );
vec3 hipPivot = uBboxMin + uBboxSize * vec3( 0.5 + sideSign * 0.08, 0.44, 0.48 );
vec3 relLeg = transformed - hipPivot;
float legXAng = sin( uTime * 0.88 + sideSign * 1.45 ) * 0.075 * legMask * uWindAmp;
float legZAng = cos( uTime * 0.64 + sideSign * 1.2 ) * 0.032 * legMask * uWindAmp;
float clX = cos( legXAng );
float slX = sin( legXAng );
vec3 rotLeg = vec3( relLeg.x, relLeg.y * clX - relLeg.z * slX, relLeg.y * slX + relLeg.z * clX );
float clZ = cos( legZAng );
float slZ = sin( legZAng );
rotLeg = vec3( rotLeg.x * clZ - rotLeg.y * slZ, rotLeg.x * slZ + rotLeg.y * clZ, rotLeg.z );
transformed = hipPivot + rotLeg;

// 3. 长发、尾巴与斗篷零重力慢浮
float backMask = smoothstep( 0.42, 0.14, normPos.z ) * smoothstep( 0.10, 0.28, normPos.y ) * smoothstep( 0.94, 0.70, normPos.y );
float skirtMask = smoothstep( 0.12, 0.26, normPos.y ) * smoothstep( 0.54, 0.34, normPos.y ) * smoothstep( 0.12, 0.34, abs( normPos.x - 0.5 ) );
float breezeWeight = clamp( backMask + skirtMask * 0.55, 0.0, 1.0 );
float windX = ( sin( uTime * 1.35 + normPos.y * 5.2 + normPos.x * 2.8 ) * 0.016 + sin( uTime * 2.45 + normPos.y * 9.5 ) * 0.008 ) * uBboxSize.y;
float windZ = cos( uTime * 1.15 + normPos.y * 4.5 + normPos.x * 3.5 ) * 0.013 * uBboxSize.y;
float floatLiftY = ( 0.5 + 0.5 * sin( uTime * 1.15 + normPos.y * 3.2 ) ) * 0.012 * uBboxSize.y * backMask;
transformed.x += windX * breezeWeight * uWindAmp;
transformed.z += windZ * breezeWeight * uWindAmp;
transformed.y += floatLiftY * uWindAmp;

// 4. 躯干自然呼吸起伏
float breathMask = smoothstep( 0.46, 0.60, normPos.y ) * smoothstep( 0.74, 0.64, normPos.y ) * smoothstep( 0.38, 0.62, normPos.z );
float breathWave = sin( uTime * 1.45 ) * 0.0055 * uBboxSize.y * breathMask * uWindAmp;
transformed.z += breathWave;
transformed.y += breathWave * 0.35;`,
                );

              shader.fragmentShader = shader.fragmentShader
                .replace(
                  '#include <common>',
                  `#include <common>
uniform vec3 uRimColor;
uniform float uRimIntensity;`,
                )
                .replace(
                  '#include <opaque_fragment>',
                  `vec3 rimViewDir = normalize( vViewPosition );
float fresnel = pow( 1.0 - saturate( abs( dot( normalize( normal ), rimViewDir ) ) ), 4.2 );
outgoingLight += uRimColor * fresnel * uRimIntensity;
#include <opaque_fragment>`,
                )
                .replace(
                  '#include <colorspace_fragment>',
                  `#include <colorspace_fragment>
vec3 graded = clamp( gl_FragColor.rgb, 0.0, 1.0 );
graded = clamp( ( graded - 0.5 ) * 1.10 + 0.5, 0.0, 1.0 );
float luma = dot( graded, vec3( 0.2126, 0.7152, 0.0722 ) );
graded = clamp( mix( vec3( luma ), graded, 1.18 ), 0.0, 1.0 );
gl_FragColor.rgb = graded;`,
                );
            };
            mat.needsUpdate = true;
          }
        });

        floatGroup.updateMatrixWorld(true);
        localBox = new THREE.Box3().setFromObject(model);

        // 定位星盘底座至脚底下方（留出离地悬浮间隙），微调相机使猫耳、底座与斜星环完整入画
        pedestalGroup.position.y = localBox.min.y - 0.05;
        pedestalGroup.visible = true;
        ambientPoints.visible = true;
        orbitGroup.position.y = 0.04;
        orbitGroup.visible = true;

        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.update();

        const polar = controls.getPolarAngle();
        controls.minPolarAngle = polar;
        controls.maxPolarAngle = polar;

        // 先完成首帧渲染，再通知舞台切换显隐，彻底避免白屏/空画布闪烁
        renderer.render(scene, camera);
        onStatusRef.current?.('ready');
      })
      .catch(fail);

    // 8. 鼠标指针跟随（拖拽转动相机期间保持目标角稳定，同时更新柔光灯目标位置）
    let targetYaw = 0;
    let targetPitch = 0;
    let curYaw = 0;
    let curPitch = 0;
    let pointerNx = 0;
    let pointerNy = 0;

    const onWindowPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      pointerNx = nx;
      pointerNy = ny;
      if (!dragging) {
        targetYaw = nx * 0.26;
        targetPitch = ny * 0.12;
      }
    };
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });

    // 9. 点击 vs 拖拽判定 + 局部高度与朝向射线分区
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const hitLocal = new THREE.Vector3();
    const hitNormal = new THREE.Vector3();
    const floatInvMatrix = new THREE.Matrix4();
    const squash = { s: 0, v: 0 };
    const tiltZ = { s: 0, v: 0 };
    const twistY = { s: 0, v: 0 };
    let rimFlash = 0;
    let bristle = 0;
    let downInfo = null;
    let lastCanvasHit = null;

    let clickTimerId = null;
    let pendingClick = null;

    const clearPendingClick = () => {
      clearTimeout(clickTimerId);
      clickTimerId = null;
      pendingClick = null;
    };

    const commitPendingClick = () => {
      const click = pendingClick;
      clearPendingClick();
      if (!click || disposed) return;
      lastCanvasHit = { part: click.part, point: click.point, time: performance.now() };
      onPartRef.current?.(click.part, { clientX: click.x, clientY: click.y });
    };

    const onCanvasPointerDown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      downInfo = { id: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now() };
    };

    const onCanvasPointerUp = (e) => {
      if (downInfo?.id !== e.pointerId) return;
      if (!downInfo || !model || !localBox) {
        downInfo = null;
        return;
      }
      const dist = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y);
      const elapsed = performance.now() - downInfo.time;
      downInfo = null;
      if (dist >= 5 || elapsed >= 300) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(model, true);
      if (!hits.length) return;

      const hit = hits[0];
      hitLocal.copy(hit.point);
      floatGroup.worldToLocal(hitLocal);
      const boxHeight = localBox.max.y - localBox.min.y || 1;
      const h = (hitLocal.y - localBox.min.y) / boxHeight;

      let front = true;
      if (hit.face) {
        hitNormal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
        floatInvMatrix.copy(floatGroup.matrixWorld).invert();
        hitNormal.transformDirection(floatInvMatrix);
        front = hitNormal.z > 0.2;
      }

      let part = 'body';
      if (h > 0.85) part = 'head';
      else if (h >= 0.62) part = front ? 'face' : 'head';

      const now = performance.now();
      const maxDistance = e.pointerType === 'touch' ? 24 : 5;
      // Use the same time window to recognize a double click and defer a single click.
      if (
        pendingClick &&
        pendingClick.pointerType === e.pointerType &&
        now - pendingClick.time < DOUBLE_CLICK_WINDOW_MS &&
        Math.hypot(e.clientX - pendingClick.x, e.clientY - pendingClick.y) < maxDistance
      ) {
        clearPendingClick();
        pendingResetRef.current = true;
        return;
      }

      commitPendingClick();
      pendingClick = {
        part,
        point: hit.point.clone(),
        x: e.clientX,
        y: e.clientY,
        pointerType: e.pointerType,
        time: now,
      };
      clickTimerId = setTimeout(commitPendingClick, DOUBLE_CLICK_WINDOW_MS);
    };

    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    renderer.domElement.addEventListener('pointerup', onCanvasPointerUp);

    // 10. 渲染循环与视口/后台/上下文丢失自动暂停（使用 performance.now 替代已弃用的 THREE.Clock）
    let lastFrameMs = performance.now();
    let elapsedT = 0;
    let animId = null;
    let inView = true;
    let contextLost = false;
    let contextLostFallbackTimer = null;

    const onContextLost = (e) => {
      e.preventDefault();
      contextLost = true;
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      // 若 GPU 上下文超过 3 秒未能恢复，自动降级至 2.5D 避免永久黑屏
      clearTimeout(contextLostFallbackTimer);
      contextLostFallbackTimer = setTimeout(() => {
        if (!disposed && contextLost) {
          onStatusRef.current?.('error');
        }
      }, 3000);
    };
    const onContextRestored = () => {
      clearTimeout(contextLostFallbackTimer);
      contextLostFallbackTimer = null;
      contextLost = false;
      if (!disposed) {
        renderer.render(scene, camera);
        updateLoop();
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    const consumePendingReaction = () => {
      const pending = pendingReactionRef.current;
      if (!pending || !model) return;
      pendingReactionRef.current = null;

      const { part, side = 1 } = pending;
      let burstOrigin = null;
      if (lastCanvasHit && lastCanvasHit.part === part && performance.now() - lastCanvasHit.time < 250) {
        burstOrigin = lastCanvasHit.point;
      } else if (part === 'head') {
        burstOrigin = new THREE.Vector3(0, 0.85, 0.15);
      } else if (part === 'face') {
        burstOrigin = new THREE.Vector3(0.15 * side, 0.62, 0.28);
      } else {
        burstOrigin = new THREE.Vector3(0.1 * side, 0.1, 0.25);
      }
      lastCanvasHit = null;

      if (part === 'head') {
        squash.v += 2.8;
        rimFlash = 0.65;
      } else if (part === 'face') {
        tiltZ.v += -2.4 * side;
        squash.v += 0.9;
        rimFlash = 0.6;
      } else if (part === 'tail') {
        bristle = 1.0;
        rimFlash = 0.7;
      } else {
        twistY.v += 3.2 * side;
        squash.v += 1.1;
        rimFlash = 0.55;
      }

      spawnBurst(burstOrigin, part);
    };

    const animate = (now = performance.now()) => {
      if (disposed || contextLost || !inView || document.visibilityState === 'hidden') {
        animId = null;
        return;
      }
      animId = requestAnimationFrame(animate);

      const dt = Math.min(Math.max(0, (now - lastFrameMs) * 0.001), 0.05);
      lastFrameMs = now;
      elapsedT += dt;
      const k = 1 - Math.exp(-dt * 6);

      // 情绪色彩平滑过渡 + 点击脉冲叠加
      const moodTarget = MOOD_RIM[moodRef.current] || MOOD_RIM.normal;
      currentRimColor.lerp(moodTarget.color, k);
      rimFlash = Math.max(0, rimFlash - dt * 1.6);
      bristle = Math.max(0, bristle - dt * 2.2);
      const targetIntensity = moodTarget.intensity + rimFlash;
      currentRimIntensity += (targetIntensity - currentRimIntensity) * Math.min(1, dt * 10);

      // 鼠标跟随高光点光源
      cursorLight.position.x += (pointerNx * 1.35 - cursorLight.position.x) * k;
      cursorLight.position.y += (-pointerNy * 0.85 + 0.35 - cursorLight.position.y) * k;
      targetCursorLightColor.copy(BASE_CURSOR_LIGHT_COLOR).lerp(currentRimColor, 0.35);
      cursorLight.color.lerp(targetCursorLightColor, k);

      if (model) {
        consumePendingReaction();

        if (pendingResetRef.current) {
          pendingResetRef.current = false;
          resettingCamera = true;
          targetYaw = 0;
          targetPitch = 0;
          rimFlash = Math.max(rimFlash, 0.42);
        }

        if (resettingCamera) {
          const resetK = 1 - Math.exp(-dt * 9);
          camera.position.lerp(defaultCamPos, resetK);
          controls.target.lerp(defaultTarget, resetK);
          if (camera.position.distanceTo(defaultCamPos) < 0.008) {
            camera.position.copy(defaultCamPos);
            controls.target.copy(defaultTarget);
            resettingCamera = false;
          }
        }

        stepSpring(squash, 155, 10, dt);
        stepSpring(tiltZ, 140, 9.5, dt);
        stepSpring(twistY, 130, 9, dt);

        if (!reducedMotion) {
          const happyMult = moodRef.current === 'happy' ? 1.25 : 1.0;
          const floatOffset =
            (Math.sin(elapsedT * 1.15) * 0.042 + Math.sin(elapsedT * 0.53 + 1.2) * 0.015) *
            happyMult;
          const floatY = 0.09 + floatOffset;
          floatGroup.position.y = floatY;
          floatGroup.position.x =
            bristle > 0 ? Math.sin(elapsedT * 42) * 0.012 * bristle : 0;

          const driftPitch =
            Math.sin(elapsedT * 0.61 + 0.4) * 0.042 + Math.sin(elapsedT * 0.29) * 0.018;
          const driftRoll =
            Math.sin(elapsedT * 0.73) * 0.055 + Math.sin(elapsedT * 0.31 + 2.1) * 0.028;
          const driftYaw = Math.sin(elapsedT * 0.43 + 0.8) * 0.085;
          floatGroup.rotation.set(driftPitch, driftYaw + twistY.s * 0.12, driftRoll + tiltZ.s * 0.1);

          // 脚底阴影与内环随悬浮高度联动缩放/淡入淡出
          const floatFactor = Math.max(0, Math.min(1, (floatY - 0.035) / 0.11));
          const shadowScale = 1 - floatFactor * 0.14;
          shadowDisc.scale.set(shadowScale, shadowScale, 1);
          shadowMat.opacity = 0.92 - floatFactor * 0.28;

          // 星盘底座反向旋转 + 内环互动脉冲
          astrolabeDisc.rotation.z += 0.18 * dt;
          innerRing.rotation.z -= 0.28 * dt;
          innerRingMat.opacity = 0.32 + floatFactor * 0.14 + rimFlash * 0.45;
          innerRingMat.color.copy(GOLD_RING_COLOR).lerp(currentRimColor, Math.min(1, rimFlash));

          // 绕身双星与斜星环公转
          sat1.position.set(Math.cos(elapsedT * 0.65) * 0.86, Math.sin(elapsedT * 0.65) * 0.86, 0);
          sat2.position.set(
            Math.cos(-elapsedT * 0.48 + 2.2) * 0.98,
            Math.sin(-elapsedT * 0.48 + 2.2) * 0.98,
            0,
          );
          orbitGroup.rotation.y += 0.06 * dt;

          // 环绕星尘缓慢螺旋上升并公转
          ambientPoints.rotation.y += 0.12 * dt;
          for (let i = 0; i < AMBIENT_COUNT; i++) {
            const idxY = i * 3 + 1;
            let nextY = ambientPositions[idxY] + ambientMeta[i * 3 + 2] * dt;
            if (nextY > 1.12) nextY = -1.05;
            ambientPositions[idxY] = nextY;
          }
          ambientPosAttr.needsUpdate = true;
        } else {
          floatGroup.position.set(0, 0.06, 0);
          floatGroup.rotation.set(0, twistY.s * 0.12, tiltZ.s * 0.1);
        }

        curYaw += (targetYaw - curYaw) * k;
        curPitch += (targetPitch - curPitch) * k;
        pivot.rotation.set(curPitch, curYaw, 0);
        pivot.scale.set(1 + squash.s * 0.045, 1 - squash.s * 0.075, 1 + squash.s * 0.045);

        for (const uniforms of shaderUniformsList) {
          uniforms.uTime.value = elapsedT;
          uniforms.uRimColor.value.copy(currentRimColor);
          uniforms.uRimIntensity.value = currentRimIntensity;
        }
      }

      // 更新迸发粒子池
      if (burstLife > 0) {
        burstLife = Math.max(0, burstLife - dt);
        const drag = Math.exp(-dt * 3.6);
        for (let i = 0; i < BURST_COUNT; i++) {
          const i3 = i * 3;
          burstVelocities[i3] *= drag;
          burstVelocities[i3 + 1] = (burstVelocities[i3 + 1] + dt * 0.55) * drag;
          burstVelocities[i3 + 2] *= drag;
          burstPositions[i3] += burstVelocities[i3] * dt;
          burstPositions[i3 + 1] += burstVelocities[i3 + 1] * dt;
          burstPositions[i3 + 2] += burstVelocities[i3 + 2] * dt;
        }
        burstPosAttr.needsUpdate = true;
        burstMat.opacity = (burstLife / BURST_DURATION) * 0.95;
        if (burstLife <= 0) {
          burstPoints.visible = false;
        }
      }

      controls.autoRotate = Boolean(autoOrbitRef.current && !dragging && !resettingCamera && !reducedMotion && model);
      controls.update();
      renderer.render(scene, camera);
    };

    const updateLoop = () => {
      const shouldRun = !disposed && !contextLost && inView && document.visibilityState !== 'hidden';
      if (shouldRun && animId === null) {
        lastFrameMs = performance.now();
        animId = requestAnimationFrame(animate);
      } else if (!shouldRun && animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      updateLoop();
    });
    io.observe(container);

    const onVisibilityChange = () => updateLoop();
    document.addEventListener('visibilitychange', onVisibilityChange);

    // 11. 响应式尺寸自适应
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const w = rect.width;
      const h = rect.height;
      if (w > 0 && h > 0) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    });
    ro.observe(container);

    updateLoop();

    // 12. 完整清理
    return () => {
      disposed = true;
      clearPendingClick();
      clearTimeout(timeoutId);
      clearTimeout(contextLostFallbackTimer);
      if (animId !== null) cancelAnimationFrame(animId);

      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onWindowPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      renderer.domElement.removeEventListener('pointerup', onCanvasPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);

      controls.dispose();
      disposeModelTree(model);

      shadowGeo.dispose();
      shadowMat.dispose();
      astrolabeGeo.dispose();
      astrolabeMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      sat1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      sat2Mat.dispose();
      ambientGeo.dispose();
      ambientMat.dispose();
      burstGeo.dispose();
      burstMat.dispose();
      glowTex.dispose();
      shadowTex.dispose();
      astrolabeTex.dispose();

      envTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      const gl = renderer.getContext?.();
      renderer.dispose();
      if (!gl?.isContextLost?.()) {
        renderer.forceContextLoss();
      }
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    />
  );
}
