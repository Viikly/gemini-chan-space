let webglCache = null;

export function detectWebGL() {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    // Three.js 0.187+ 仅支持 WebGL 2；禁用 WebGL2 仅保留 WebGL1 时直接降级到 2.5D
    const gl = c.getContext('webgl2');
    webglCache = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

export function prefersLite() {
  const nav = navigator;
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
  return false;
}

export function getPreferredAvatarMode() {
  return detectWebGL() && !prefersLite() ? '3d' : '2.5d';
}

export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
