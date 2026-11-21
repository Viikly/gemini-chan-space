import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { prefersReducedMotion } from '../../utils/deviceCapability';

const MODEL_URL = '/models/gemini-chan.glb';
const LOAD_TIMEOUT = 15000;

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

export default function GeminiModelStage({ onStatusChange, onPart }) {
  const containerRef = useRef(null);
  const onStatusRef = useRef(onStatusChange);
  const onPartRef = useRef(onPart);

  useEffect(() => {
    onStatusRef.current = onStatusChange;
    onPartRef.current = onPart;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let timedOut = false;
    let settled = false;
    const reducedMotion = prefersReducedMotion();

    // 1. Renderer（在 effect 内动态创建，避免 StrictMode 双挂载复用失活上下文）
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const dprCap = window.matchMedia?.('(pointer: coarse)').matches ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const initW = container.clientWidth || 1;
    const initH = container.clientHeight || 1;
    renderer.setSize(initW, initH, false);

    // 2. 场景、环境光与相机
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    const envTex = envTarget.texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.6;

    const camera = new THREE.PerspectiveCamera(30, initW / initH, 0.1, 100);

    // 3. 灯光：柔和主光 + 星空冷紫/星蓝轮廓光
    const hemiLight = new THREE.HemisphereLight(0xc4b5fd, 0x0b0820, 0.6);
    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.1);
    keyLight.position.set(2, 3, 4);
    const rimLeft = new THREE.DirectionalLight(0xa855f7, 2.2);
    rimLeft.position.set(-3, 1.5, -3);
    const rimRight = new THREE.DirectionalLight(0x60a5fa, 1.8);
    rimRight.position.set(3, 2, -3);
    scene.add(hemiLight, keyLight, rimLeft, rimRight);

    // 4. 层级结构：pivot（转向跟随 + Q 弹缩放）-> floatGroup（呼吸浮动）-> model
    const pivot = new THREE.Group();
    const floatGroup = new THREE.Group();
    pivot.add(floatGroup);
    scene.add(pivot);

    // 5. OrbitControls（禁用缩放与平移，并强制保留竖向页面滚动手势 pan-y）
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.6;
    renderer.domElement.style.touchAction = 'pan-y';

    let dragging = false;
    const onControlStart = () => {
      dragging = true;
    };
    const onControlEnd = () => {
      dragging = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // 6. 模型加载与超时/HTML 回退校验
    let model = null;
    let localBox = null;
    const abortController = new AbortController();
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
      abortController.abort();
      fail();
    }, LOAD_TIMEOUT);

    fetch(MODEL_URL, { method: 'HEAD', signal: abortController.signal })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        // 文件缺失时开发服与 SPA 回退都会返回 200 text/html，提前拦截
        if (!res.ok || ct.includes('text/html')) {
          throw new Error('model missing');
        }
        return loader.loadAsync(MODEL_URL);
      })
      .then((gltf) => {
        if (disposed || timedOut) {
          disposeModelTree(gltf.scene);
          return;
        }
        settled = true;
        clearTimeout(timeoutId);

        // 7. 模型归一化到单位高度 ~2，居中于 floatGroup 坐标系
        model = gltf.scene;
        floatGroup.add(model);

        const rawBox = new THREE.Box3().setFromObject(model);
        const size = rawBox.getSize(new THREE.Vector3());
        const center = rawBox.getCenter(new THREE.Vector3());
        const scale = size.y > 0 ? 2 / size.y : 1;
        model.scale.setScalar(scale);
        model.position.copy(center).multiplyScalar(-scale);

        floatGroup.updateMatrixWorld(true);
        localBox = new THREE.Box3().setFromObject(model);

        camera.position.set(0, 0.15, 1.15 / Math.tan(THREE.MathUtils.degToRad(15)));
        controls.target.set(0, 0.05, 0);
        controls.update();

        const polar = controls.getPolarAngle();
        controls.minPolarAngle = polar;
        controls.maxPolarAngle = polar;

        onStatusRef.current?.('ready');
      })
      .catch(fail);

    // 8. 鼠标指针跟随（拖拽转动相机期间保持目标角稳定）
    let targetYaw = 0;
    let targetPitch = 0;
    let curYaw = 0;
    let curPitch = 0;

    const onWindowPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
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
    const spring = { s: 0, v: 0 };
    let downInfo = null;

    const onCanvasPointerDown = (e) => {
      downInfo = { x: e.clientX, y: e.clientY, time: performance.now() };
    };

    const onCanvasPointerUp = (e) => {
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

      spring.v += 2.2;
      onPartRef.current?.(part, { clientX: e.clientX, clientY: e.clientY });
    };

    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    renderer.domElement.addEventListener('pointerup', onCanvasPointerUp);

    // 10. 渲染循环与视口/后台自动暂停
    const clock = new THREE.Clock();
    let elapsedT = 0;
    let animId = null;
    let inView = true;

    const animate = () => {
      if (disposed || !inView || document.visibilityState === 'hidden') {
        animId = null;
        return;
      }
      animId = requestAnimationFrame(animate);

      const dt = Math.min(clock.getDelta(), 0.05);
      elapsedT += dt;

      if (model) {
        if (!reducedMotion) {
          floatGroup.position.y = Math.sin(elapsedT * 1.6) * 0.025;
          floatGroup.scale.y = 1 + Math.sin(elapsedT * 1.6 + 0.6) * 0.006;
        }
        const k = 1 - Math.exp(-dt * 6);
        curYaw += (targetYaw - curYaw) * k;
        curPitch += (targetPitch - curPitch) * k;
        pivot.rotation.set(curPitch, curYaw, 0);

        const accel = -180 * spring.s - 12 * spring.v;
        spring.v += accel * dt;
        spring.s += spring.v * dt;
        pivot.scale.set(1 + spring.s * 0.05, 1 - spring.s * 0.08, 1 + spring.s * 0.05);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    const updateLoop = () => {
      const shouldRun = !disposed && inView && document.visibilityState !== 'hidden';
      if (shouldRun && animId === null) {
        clock.getDelta();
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
      clearTimeout(timeoutId);
      abortController.abort();
      if (animId !== null) cancelAnimationFrame(animId);

      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onWindowPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      renderer.domElement.removeEventListener('pointerup', onCanvasPointerUp);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);

      controls.dispose();
      disposeModelTree(model);
      envTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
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
