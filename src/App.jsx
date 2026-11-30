import { lazy, Suspense, useState, useEffect, useRef, useCallback } from 'react';
import { Compass, Terminal, RotateCcw, ArrowUpRight, Orbit } from 'lucide-react';
import { GEMINI_CONFIG } from './config/geminiConfig';
import StarfieldCanvas from './components/StarfieldCanvas';
import LandingHero from './components/LandingHero';
import RouteErrorBoundary from './components/RouteErrorBoundary';
import { prefersReducedMotion } from './utils/deviceCapability';

const loadAsterModule = () => import('./pages/AsterPage');
const loadViiklyModule = () => import('./pages/ViiklyPage');
const preloadAster = () => loadAsterModule().catch(() => {});
const preloadViikly = () => loadViiklyModule().catch(() => {});

function PageFallback() {
  return (
    <div className="min-h-[100dvh] w-full bg-[#060512] flex items-center justify-center text-xs font-mono-tech tracking-[0.25em] text-purple-300/75">
      <span className="animate-pulse">✦ WARPING TO SECTOR...</span>
    </div>
  );
}

const KNOWN_ROUTES = ['/', '/aster', '/viikly'];
const ROUTE_TITLES = {
  '/': 'aster.viikly.com · 双子星轨总枢纽',
  '/aster': 'Aster · 星空猫娘的灵感观测台',
  '/viikly': 'Viikly · 极客造物局与工程实验室',
};

const normalizePath = (p) => {
  try {
    const parsed = new URL(p || '/', window.location.origin);
    const clean = (parsed.pathname || '/').replace(/\/+$/, '') || '/';
    return KNOWN_ROUTES.includes(clean) ? clean : '/';
  } catch {
    return '/';
  }
};

const parseRouteIntent = (rawUrl) => {
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    const hash = parsed.hash.replace(/^#/, '').toLowerCase();
    const domainParam = parsed.searchParams.get('domain');
    const domain = domainParam === 'robotics' || domainParam === 'web' || domainParam === 'all' ? domainParam : null;
    const section =
      hash === 'chronicles' || hash === 'radio' || hash === 'projects'
        ? hash
        : domain
        ? 'projects'
        : null;
    return { section, domain };
  } catch {
    return { section: null, domain: null };
  }
};

export default function App() {
  // 真实 URL 路径路由：'/' (星轨总枢纽) | '/aster' (灵感观测台独立页) | '/viikly' (极客造物局独立页)
  const [route, setRoute] = useState(() => {
    const p = normalizePath(window.location.pathname);
    if (p !== window.location.pathname) window.history.replaceState({}, '', p);
    return p;
  });
  const [warpingTo, setWarpingTo] = useState(null); // 曲率跃迁过场状态
  const [stage, setStage] = useState('idle');
  const [selectedCore, setSelectedCore] = useState(null);
  const [routeIntent, setRouteIntent] = useState(() => ({
    ...parseRouteIntent(window.location.href),
    seq: 0,
  }));
  const [routeRetrySeq, setRouteRetrySeq] = useState(0);
  const [AsterPageComponent, setAsterPageComponent] = useState(() => lazy(loadAsterModule));
  const [ViiklyPageComponent, setViiklyPageComponent] = useState(() => lazy(loadViiklyModule));

  const retryAsterPage = useCallback(() => {
    failedRoutesRef.current.delete('/aster');
    setAsterPageComponent(() =>
      lazy(() =>
        loadAsterModule().catch(() => {
          window.location.assign(window.location.pathname + window.location.search + window.location.hash);
          return new Promise(() => {});
        }),
      ),
    );
    setRouteRetrySeq((n) => n + 1);
  }, []);

  const retryViiklyPage = useCallback(() => {
    failedRoutesRef.current.delete('/viikly');
    setViiklyPageComponent(() =>
      lazy(() =>
        loadViiklyModule().catch(() => {
          window.location.assign(window.location.pathname + window.location.search + window.location.hash);
          return new Promise(() => {});
        }),
      ),
    );
    setRouteRetrySeq((n) => n + 1);
  }, []);

  const hubRef = useRef(null);
  const warpCtaRef = useRef(null);
  const telemetryRef = useRef({
    anomalyEl: null,
    velocityEl: null,
    periastronEl: null,
    mobileReadoutEl: null,
    mobilePeriastronEl: null,
  });
  const routeRef = useRef(route);
  const failedRoutesRef = useRef(new Set());
  useEffect(() => {
    routeRef.current = route;
    document.title = ROUTE_TITLES[route] || ROUTE_TITLES['/'];
    if (!routeIntent.section) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    // 路由切换后清理旧页面的残留焦点，避免键盘导航迷失
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
      document.activeElement.blur();
    }
  }, [route, routeIntent.section, routeIntent.seq]);

  const stageRef = useRef('idle');
  const selectedCoreRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false, nx: 0, ny: 0 });
  const timingRef = useRef({ shootStart: 0, collapseStart: 0, burstStart: 0 });
  const timersRef = useRef([]);
  const warpTimerRef = useRef(null);
  const touchStartYRef = useRef(null);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const handleSelectCore = useCallback((core) => {
    selectedCoreRef.current = core;
    setSelectedCore(core);
  }, []);

  // 执行曲率跃迁并跳转到独立页面（同步更新浏览器 URL History 与目标区块/筛选意图！）
  const navigateToPage = useCallback(
    (targetUrl) => {
      if (warpTimerRef.current) return;
      const targetPath = normalizePath(targetUrl);
      const nextIntent = parseRouteIntent(targetUrl);
      if (targetPath === '/aster') {
        if (failedRoutesRef.current.has('/aster')) retryAsterPage();
        preloadAster();
      }
      if (targetPath === '/viikly') {
        if (failedRoutesRef.current.has('/viikly')) retryViiklyPage();
        preloadViikly();
      }
      const finishWarp = () => {
        warpTimerRef.current = null;
        window.history.pushState({}, '', targetUrl);
        setRouteIntent((prev) => ({ ...nextIntent, seq: prev.seq + 1 }));
        setRoute(targetPath);
        setWarpingTo(null);
      };
      if (prefersReducedMotion()) {
        finishWarp();
        return;
      }
      setWarpingTo(targetPath);
      warpTimerRef.current = setTimeout(finishWarp, 340);
    },
    [retryAsterPage, retryViiklyPage],
  );

  // 从独立子页面返回星轨总枢纽时，直接停留在已唤醒的 core 双子星视野！
  const handleBackToHub = useCallback(
    (focusCore = null) => {
      clearTimeout(warpTimerRef.current);
      warpTimerRef.current = null;
      setWarpingTo(null);
      window.history.pushState({}, '', '/');
      setRouteIntent((prev) => ({ section: null, domain: null, seq: prev.seq + 1 }));
      setRoute('/');
      timingRef.current.burstStart = performance.now() - 5000;
      stageRef.current = 'core';
      setStage('core');
      handleSelectCore(focusCore);
    },
    [handleSelectCore],
  );

  // 监听浏览器原生后退/前进按钮
  useEffect(() => {
    const onPopState = () => {
      if (warpTimerRef.current) {
        clearTimeout(warpTimerRef.current);
        warpTimerRef.current = null;
        setWarpingTo(null);
      }
      const prev = routeRef.current;
      const path = normalizePath(window.location.pathname);
      if (path !== window.location.pathname) window.history.replaceState({}, '', path);
      if (path === '/' && prev !== '/') {
        timingRef.current.burstStart = performance.now() - 5000;
        stageRef.current = 'core';
        setStage('core');
        handleSelectCore(prev === '/aster' ? 'aster' : prev === '/viikly' ? 'viikly' : null);
      }
      setRouteIntent((prevIntent) => ({
        ...parseRouteIntent(window.location.href),
        seq: prevIntent.seq + 1,
      }));
      setRoute(path);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [handleSelectCore]);

  const triggerEnter = useCallback(() => {
    if (stageRef.current !== 'idle') return;
    clearTimers();
    if (prefersReducedMotion()) {
      stageRef.current = 'collapse';
      setStage('collapse');
      const tReduced = setTimeout(() => {
        timingRef.current.burstStart = performance.now() - 5000;
        stageRef.current = 'core';
        setStage('core');
      }, 150);
      timersRef.current = [tReduced];
      return;
    }
    const now = performance.now();
    timingRef.current.shootStart = now;
    stageRef.current = 'shooting';
    setStage('shooting');

    const t1 = setTimeout(() => {
      timingRef.current.collapseStart = performance.now();
      stageRef.current = 'collapse';
      setStage('collapse');
    }, 620);

    const t2 = setTimeout(() => {
      timingRef.current.burstStart = performance.now();
      stageRef.current = 'burst';
      setStage('burst');
    }, 1370);

    const t3 = setTimeout(() => {
      stageRef.current = 'core';
      setStage('core');
    }, 1950);

    timersRef.current = [t1, t2, t3];
  }, []);

  const handleReset = useCallback(() => {
    clearTimers();
    stageRef.current = 'idle';
    setStage('idle');
    handleSelectCore(null);
  }, [handleSelectCore]);

  useEffect(
    () => () => {
      clearTimers();
      clearTimeout(warpTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (route !== '/') return;
    let parallaxRaf = 0;
    const setHubParallax = (x, y) => {
      hubRef.current?.style.setProperty('--parallax-x', x);
      hubRef.current?.style.setProperty('--parallax-y', y);
    };
    const onMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const nx = (clientX / window.innerWidth - 0.5) * 2;
      const ny = (clientY / window.innerHeight - 0.5) * 2;
      mouseRef.current = { x: clientX, y: clientY, active: true, nx, ny };
      if (stageRef.current !== 'core' && !parallaxRaf) {
        parallaxRaf = requestAnimationFrame(() => {
          parallaxRaf = 0;
          const cur = mouseRef.current;
          setHubParallax(`${(cur.nx * 3.5).toFixed(2)}px`, `${(cur.ny * 3.5).toFixed(2)}px`);
        });
      }
    };
    const onLeave = () => {
      mouseRef.current.active = false;
      if (parallaxRaf) {
        cancelAnimationFrame(parallaxRaf);
        parallaxRaf = 0;
      }
      setHubParallax('0px', '0px');
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);
    window.addEventListener('touchend', onLeave);
    return () => {
      if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('touchend', onLeave);
    };
  }, [route]);

  useEffect(() => {
    if (route !== '/') return;
    let wheelAccum = 0;
    let wheelResetTimer = null;
    const onWheel = (e) => {
      // Ctrl+滚轮 / 触控板捏合属于浏览器缩放手势，绝不误触发欢迎页唤醒
      if (e.ctrlKey || e.metaKey || e.altKey) {
        wheelAccum = 0;
        return;
      }
      if (stageRef.current !== 'idle' || e.deltaY <= 0) return;
      wheelAccum += e.deltaY;
      clearTimeout(wheelResetTimer);
      wheelResetTimer = setTimeout(() => {
        wheelAccum = 0;
      }, 300);
      if (e.deltaY > 18 || wheelAccum >= 30) {
        wheelAccum = 0;
        clearTimeout(wheelResetTimer);
        triggerEnter();
      }
    };
    const onTouchStart = (e) => {
      touchStartYRef.current = e.touches[0].clientY;
    };
    const onTouchEnd = (e) => {
      if (touchStartYRef.current === null) return;
      const deltaY = touchStartYRef.current - e.changedTouches[0].clientY;
      if (stageRef.current === 'idle' && deltaY > 55) {
        triggerEnter();
      }
      touchStartYRef.current = null;
    };
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const isEditable =
        e.target instanceof Element &&
        Boolean(e.target.closest('input, textarea, select, [contenteditable="true"]'));
      if (isEditable) return;

      if (stageRef.current === 'idle' && (e.key === 'Enter' || e.key === ' ')) {
        // 避免劫持已聚焦按钮/彩蛋胶囊的原生键盘激活
        if (e.target instanceof Element && e.target.closest('button, a, [role="button"]')) {
          return;
        }
        e.preventDefault();
        triggerEnter();
      } else if (stageRef.current === 'core') {
        if (e.key === 'Escape') {
          if (selectedCoreRef.current) {
            handleSelectCore(null);
          } else {
            handleReset();
          }
        } else if (e.key === '1') {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          handleSelectCore('aster');
          requestAnimationFrame(() => warpCtaRef.current?.focus({ preventScroll: true }));
        } else if (e.key === '2') {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          handleSelectCore(null);
        } else if (e.key === '3') {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          handleSelectCore('viikly');
          requestAnimationFrame(() => warpCtaRef.current?.focus({ preventScroll: true }));
        } else if (e.key === 'Enter' && selectedCoreRef.current) {
          const activeBtn = e.target instanceof Element ? e.target.closest('button, a, [role="button"]') : null;
          // 尊重任何当前聚焦交互元素（如 Tab 移至「质心共舞」或具体子入口）的原生 Enter 激活
          if (activeBtn) {
            return;
          }
          e.preventDefault();
          navigateToPage(selectedCoreRef.current === 'aster' ? '/aster' : '/viikly');
        }
      }
    };
    window.addEventListener('wheel', onWheel);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(wheelResetTimer);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [route, triggerEnter, handleReset, handleSelectCore, navigateToPage]);

  // ==================== 独立多页面路由渲染 ====================
  if (route === '/aster') {
    return (
      <RouteErrorBoundary
        key={`aster-${routeRetrySeq}`}
        sectorName="Aster 观测台"
        onError={() => failedRoutesRef.current.add('/aster')}
        onRetry={retryAsterPage}
        onBack={() => handleBackToHub('aster')}
      >
        <div className={`transition-opacity duration-300 ease-out ${warpingTo ? 'opacity-0' : 'opacity-100'}`}>
          <Suspense fallback={<PageFallback />}>
            <AsterPageComponent
              onBack={() => handleBackToHub('aster')}
              onSwitchToViikly={() => navigateToPage('/viikly')}
              initialSection={routeIntent.section}
              entrySeq={routeIntent.seq}
            />
          </Suspense>
        </div>
      </RouteErrorBoundary>
    );
  }

  if (route === '/viikly') {
    return (
      <RouteErrorBoundary
        key={`viikly-${routeRetrySeq}`}
        sectorName="Viikly 造物局"
        onError={() => failedRoutesRef.current.add('/viikly')}
        onRetry={retryViiklyPage}
        onBack={() => handleBackToHub('viikly')}
      >
        <div className={`transition-opacity duration-300 ease-out ${warpingTo ? 'opacity-0' : 'opacity-100'}`}>
          <Suspense fallback={<PageFallback />}>
            <ViiklyPageComponent
              onBack={() => handleBackToHub('viikly')}
              onSwitchToAster={() => navigateToPage('/aster')}
              initialDomain={routeIntent.domain}
              initialSection={routeIntent.section}
              entrySeq={routeIntent.seq}
            />
          </Suspense>
        </div>
      </RouteErrorBoundary>
    );
  }

  // ==================== 首页双子星轨总枢纽 ('/') ====================
  return (
    <div
      ref={hubRef}
      className={`relative h-[100dvh] w-full bg-[#060512] text-slate-100 overflow-hidden select-none transition-transform duration-300 ease-out ${
        warpingTo
          ? 'scale-[1.12] motion-reduce:scale-100'
          : stage === 'burst'
          ? 'scale-[1.025] motion-reduce:scale-100'
          : 'scale-100'
      }`}
    >
      <StarfieldCanvas
        mouseRef={mouseRef}
        stageRef={stageRef}
        timingRef={timingRef}
        selectedCoreRef={selectedCoreRef}
        onSelectCore={handleSelectCore}
        telemetryRef={telemetryRef}
      />

      {/* GPU 合成曲率跃迁光幕（避免全屏 canvas filter:blur 掉帧） */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-300 ease-out ${
          warpingTo ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            warpingTo === '/viikly'
              ? 'radial-gradient(circle at center, rgba(253,224,71,0.34) 0%, rgba(18,14,12,0.92) 55%, #060512 100%)'
              : 'radial-gradient(circle at center, rgba(192,132,252,0.38) 0%, rgba(14,10,36,0.92) 55%, #060512 100%)',
        }}
      />

      {/* 顶部星穹状态栏（与 /aster /viikly 观测站顶栏保持精密视觉同源） */}
      <nav
        aria-label="主导航"
        className="relative z-20 w-full border-b border-white/[0.06] bg-[#05040d]/35 backdrop-blur-md"
      >
        <div className="flex items-center justify-between px-4 sm:px-10 py-3.5 sm:py-4 max-w-6xl mx-auto">
          <div className="flex items-center gap-2 text-xs sm:text-sm tracking-wider text-purple-100/90 font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fcd34d]" />
            <span>
              {GEMINI_CONFIG.domain}
              <span className="text-purple-400">{GEMINI_CONFIG.rootDomain}</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2.5 text-[10px] font-mono-tech text-slate-400/75 tracking-[0.22em]">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400/60" />
            <span>RA 04h22m · DEC +16°30&apos;</span>
          </div>

          <div className="text-[10px] sm:text-[11px] text-slate-400/80 tracking-[0.18em] font-mono-tech">
            {GEMINI_CONFIG.codeName}
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-300/20 to-transparent" />
      </nav>

      {stage !== 'core' ? (
        <LandingHero stage={stage} onEnter={triggerEnter} />
      ) : (
        <section className="obs-hud-enter relative z-10 flex flex-col justify-between h-[calc(100dvh-52px)] sm:h-[calc(100dvh-60px)] max-w-6xl mx-auto px-4 sm:px-10 pt-3 pb-5 sm:pb-8 pointer-events-none">
          {/* 顶部参考系状态切换胶囊 */}
          <div className="flex flex-col items-center gap-2 pointer-events-auto">
            <div
              data-ui-layer
              role="group"
              aria-label="双子星参考系切换"
              className="inline-flex items-center gap-1 sm:gap-1.5 p-1 rounded-full bg-[#09071a]/82 border border-purple-300/20 backdrop-blur-2xl shadow-[0_12px_36px_-10px_rgba(4,2,14,0.85),0_1px_0_rgba(255,255,255,0.08)_inset] max-w-full"
            >
              <button
                type="button"
                data-frame-pill
                aria-pressed={selectedCore === 'aster'}
                aria-keyshortcuts="1"
                title="切换至 Aster 紫星参考系 (快捷键 1)"
                onClick={() => handleSelectCore('aster')}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono-tech tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80 ${
                  selectedCore === 'aster'
                    ? 'bg-purple-500/28 text-purple-50 border border-purple-300/50 shadow-[0_0_18px_rgba(168,85,247,0.28)]'
                    : 'border border-transparent text-slate-300/80 hover:text-purple-100'
                }`}
              >
                <span>✦ ASTER</span>
                <span className="hidden sm:inline"> 参考系 · 紫星锚定</span>
                <kbd className="hidden lg:inline-block ml-1.5 px-1 py-0.5 text-[9px] rounded bg-white/[0.06] text-purple-200/65">
                  1
                </kbd>
              </button>

              <button
                type="button"
                data-frame-pill
                aria-pressed={selectedCore === null}
                aria-keyshortcuts="2"
                title="切换至双星质心自由视野 (快捷键 2)"
                onClick={() => handleSelectCore(null)}
                className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono-tech tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                  selectedCore === null
                    ? 'bg-white/12 text-white border border-white/25'
                    : 'border border-transparent text-slate-300/80 hover:text-white'
                }`}
              >
                <Orbit className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
                <span>质心共舞</span>
                <kbd className="hidden lg:inline-block px-1 py-0.5 text-[9px] rounded bg-white/[0.06] text-slate-300/65">
                  2
                </kbd>
              </button>

              <button
                type="button"
                data-frame-pill
                aria-pressed={selectedCore === 'viikly'}
                aria-keyshortcuts="3"
                title="切换至 Viikly 金星参考系 (快捷键 3)"
                onClick={() => handleSelectCore('viikly')}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono-tech tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 ${
                  selectedCore === 'viikly'
                    ? 'bg-amber-400/22 text-amber-50 border border-amber-300/50 shadow-[0_0_18px_rgba(252,211,77,0.24)]'
                    : 'border border-transparent text-slate-300/80 hover:text-amber-100'
                }`}
              >
                <span>✦ VIIKLY</span>
                <span className="hidden sm:inline"> 参考系 · 金星锚定</span>
                <kbd className="hidden lg:inline-block ml-1.5 px-1 py-0.5 text-[9px] rounded bg-white/[0.06] text-amber-200/65">
                  3
                </kbd>
              </button>
            </div>
          </div>

          {/* 中央/下半屏区域：移动端面板自然贴底，为上半屏双子星轨道留出充裕观测窗 */}
          <div className="relative flex flex-1 items-end md:items-center justify-between py-2 sm:py-4 w-full min-h-0">
            {selectedCore === null && (
              <>
                <div className="hidden lg:flex flex-col items-start gap-3 opacity-55">
                  <div className="w-3 h-px bg-purple-400/80" />
                  <div className="h-28 border-l border-dashed border-purple-400/35 pl-3 flex flex-col justify-between text-[10px] font-mono-tech text-purple-200/75 tracking-[0.2em]">
                    <span>RA 04h 22m</span>
                    <span className="text-amber-300/85">✦ CLICK STAR TO LOCK</span>
                    <span>DEC +16° 30&apos;</span>
                  </div>
                  <div className="w-3 h-px bg-purple-400/80" />
                </div>

                <div className="hidden lg:flex flex-col items-end gap-3 opacity-55 ml-auto">
                  <div className="w-3 h-px bg-amber-300/80" />
                  <div className="h-28 border-r border-dashed border-amber-300/35 pr-3 flex flex-col justify-between items-end text-[10px] font-mono-tech text-amber-200/75 tracking-[0.2em]">
                    <span>SYS · GEMINI-IV</span>
                    <span className="text-purple-300/85">KEPLER 2-BODY ✦</span>
                    <span>EPOCH J2026.9</span>
                  </div>
                  <div className="w-3 h-px bg-amber-300/80" />
                </div>
              </>
            )}

            {/* 选中紫星 (Aster) -> 跃迁至 /aster 独立长页面 */}
            {selectedCore === 'aster' && (
              <div
                key="aster-panel"
                data-ui-layer
                className="holo-pop-right obs-panel pointer-events-auto mx-auto md:ml-auto md:mr-6 lg:mr-10 mt-auto mb-1 md:my-0 w-full max-w-md p-5 sm:p-7 rounded-[28px] border-purple-300/30 relative overflow-hidden"
              >
                <div className="pointer-events-none absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-purple-300/80 to-amber-300/60" />
                <div className="flex items-center justify-between gap-2 mb-3.5 sm:mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-purple-500/20 border border-purple-300/35 flex items-center justify-center text-purple-200 shadow-[0_0_20px_rgba(168,85,247,0.25)] shrink-0">
                      <Compass className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] sm:text-[10px] font-mono-tech tracking-[0.18em] text-purple-300/90 whitespace-nowrap">
                        CORE ALPHA · LOCKED FRAME
                      </div>
                      <h3 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider leading-tight">
                        Aster 灵感观测台
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 text-[9px] sm:text-[10px] font-mono-tech px-2.5 py-1 rounded-full bg-purple-500/18 border border-purple-300/30 text-purple-200">
                    LOCKED
                  </span>
                </div>

                <p className="obs-text-balance text-xs sm:text-sm text-slate-200/85 leading-relaxed mb-4 sm:mb-5 font-light">
                  已切换至<strong className="text-purple-100 font-medium">「蓝紫星核 · Aster 参考系」</strong>喵！跃迁即可解锁 3D/2.5D 立绘画廊、星际手记与共鸣电台。
                </p>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4 sm:mb-5 text-left">
                  <button
                    type="button"
                    onMouseEnter={preloadAster}
                    onClick={() => navigateToPage('/aster#chronicles')}
                    className="w-full text-left p-3 rounded-2xl bg-white/[0.03] hover:bg-purple-500/18 border border-white/10 hover:border-purple-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80 transition-all duration-200 cursor-pointer"
                  >
                    <div className="text-[9px] sm:text-[10px] font-mono-tech text-purple-300/90 mb-0.5 whitespace-nowrap">
                      GALLERY &amp; LOGS ↗
                    </div>
                    <div className="text-xs font-medium text-white whitespace-nowrap">立绘图鉴与手记</div>
                  </button>
                  <button
                    type="button"
                    onMouseEnter={preloadAster}
                    onClick={() => navigateToPage('/aster#radio')}
                    className="w-full text-left p-3 rounded-2xl bg-white/[0.03] hover:bg-purple-500/18 border border-white/10 hover:border-purple-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80 transition-all duration-200 cursor-pointer"
                  >
                    <div className="text-[9px] sm:text-[10px] font-mono-tech text-purple-300/90 mb-0.5 whitespace-nowrap">
                      RADIO STATION ↗
                    </div>
                    <div className="text-xs font-medium text-white whitespace-nowrap">二次元美学歌单</div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleSelectCore(null)}
                    className="text-xs text-slate-400 hover:text-purple-200 font-mono-tech tracking-wider transition cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/70 rounded"
                  >
                    ← 自由视野
                  </button>
                  <button
                    ref={warpCtaRef}
                    type="button"
                    aria-keyshortcuts="Enter"
                    onMouseEnter={preloadAster}
                    onClick={() => navigateToPage('/aster')}
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-purple-500/28 hover:bg-purple-500/42 active:scale-[0.98] border border-purple-300/50 text-xs text-white tracking-widest transition-all duration-200 shadow-[0_8px_24px_-6px_rgba(168,85,247,0.45)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-200"
                  >
                    <span>跃迁至观测台</span>
                    <ArrowUpRight className="w-4 h-4 text-amber-300 shrink-0" />
                  </button>
                </div>
              </div>
            )}

            {/* 选中黄星 (Viikly) -> 跃迁至 /viikly 独立长页面 */}
            {selectedCore === 'viikly' && (
              <div
                key="viikly-panel"
                data-ui-layer
                className="holo-pop-left obs-panel-gold pointer-events-auto mx-auto md:mr-auto md:ml-6 lg:ml-10 mt-auto mb-1 md:my-0 w-full max-w-md p-5 sm:p-7 rounded-[28px] border-amber-300/30 relative overflow-hidden"
              >
                <div className="pointer-events-none absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-amber-300/75 via-purple-300/50 to-transparent" />
                <div className="flex items-center justify-between gap-2 mb-3.5 sm:mb-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-400/18 border border-amber-300/35 flex items-center justify-center text-amber-300 shadow-[0_0_20px_rgba(252,211,77,0.22)] shrink-0">
                      <Terminal className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[9px] sm:text-[10px] font-mono-tech tracking-[0.18em] text-amber-300/90 whitespace-nowrap">
                        CORE BETA · LOCKED FRAME
                      </div>
                      <h3 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider leading-tight">
                        Viikly 极客造物局
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 text-[9px] sm:text-[10px] font-mono-tech px-2.5 py-1 rounded-full bg-amber-400/18 border border-amber-300/30 text-amber-200">
                    LOCKED
                  </span>
                </div>

                <p className="obs-text-balance text-xs sm:text-sm text-slate-200/85 leading-relaxed mb-4 sm:mb-5 font-light">
                  已切换至<strong className="text-amber-100 font-medium">「香槟金星核 · Viikly 参考系」</strong>！跃迁进入工程实验室，查阅机器人仿真与全栈造物档案。
                </p>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4 sm:mb-5 text-left">
                  <button
                    type="button"
                    onMouseEnter={preloadViikly}
                    onClick={() => navigateToPage('/viikly?domain=robotics#projects')}
                    className="w-full text-left p-3 rounded-2xl bg-white/[0.03] hover:bg-amber-400/16 border border-white/10 hover:border-amber-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 transition-all duration-200 cursor-pointer"
                  >
                    <div className="text-[9px] sm:text-[10px] font-mono-tech text-amber-300/90 mb-0.5 whitespace-nowrap">
                      ROBOTICS &amp; SIM ↗
                    </div>
                    <div className="text-xs font-medium text-white whitespace-nowrap">机器人控制仿真</div>
                  </button>
                  <button
                    type="button"
                    onMouseEnter={preloadViikly}
                    onClick={() => navigateToPage('/viikly?domain=web#projects')}
                    className="w-full text-left p-3 rounded-2xl bg-white/[0.03] hover:bg-amber-400/16 border border-white/10 hover:border-amber-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 transition-all duration-200 cursor-pointer"
                  >
                    <div className="text-[9px] sm:text-[10px] font-mono-tech text-amber-300/90 mb-0.5 whitespace-nowrap">
                      GRAPHICS &amp; WEB ↗
                    </div>
                    <div className="text-xs font-medium text-white whitespace-nowrap">图形与 Web 项目</div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleSelectCore(null)}
                    className="text-xs text-slate-400 hover:text-amber-200 font-mono-tech tracking-wider transition cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 rounded"
                  >
                    ← 自由视野
                  </button>
                  <button
                    ref={warpCtaRef}
                    type="button"
                    aria-keyshortcuts="Enter"
                    onMouseEnter={preloadViikly}
                    onClick={() => navigateToPage('/viikly')}
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-amber-400/24 hover:bg-amber-400/38 active:scale-[0.98] border border-amber-300/50 text-xs text-white tracking-widest transition-all duration-200 shadow-[0_8px_24px_-6px_rgba(252,211,77,0.35)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                  >
                    <span>跃迁至造物局</span>
                    <ArrowUpRight className="w-4 h-4 text-amber-300 shrink-0" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 底部星图实时遥测栏（由 StarfieldCanvas 5Hz 直写 DOM Ref，零 React 重渲染） */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-0 pointer-events-auto mt-2 sm:mt-0">
            {/* 移动端质心自由视野专属单行实时开普勒遥测条（非近星点折叠徽章，确保绝对光学居中） */}
            {selectedCore === null && (
              <div className="flex sm:hidden items-center justify-center w-full">
                <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-[#09071a]/65 border border-purple-300/15 backdrop-blur-md text-[10px] font-mono-tech text-slate-300/85 tracking-[0.14em]">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-400/85 shrink-0" />
                  <span
                    ref={(el) => {
                      telemetryRef.current.mobileReadoutEl = el;
                    }}
                    className="whitespace-nowrap"
                  >
                    ν 000° · 1.00x v₀
                  </span>
                  <span
                    ref={(el) => {
                      telemetryRef.current.mobilePeriastronEl = el;
                    }}
                    data-active="false"
                    className="hidden data-[active=true]:inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] tracking-[0.12em] border border-amber-300/45 bg-amber-400/20 text-amber-200 whitespace-nowrap"
                  >
                    ✦ PERIASTRON
                  </span>
                </div>
              </div>
            )}

            <div className="hidden sm:flex flex-col gap-1 text-[10px] font-mono-tech text-slate-400/80 tracking-[0.16em]">
              <span className="flex items-center gap-2 text-purple-300/85">
                <span>KEPLERIAN ORBIT TELEMETRY</span>
                <span
                  ref={(el) => {
                    telemetryRef.current.periastronEl = el;
                  }}
                  data-active="false"
                  className="px-1.5 py-0.5 rounded-full text-[9px] tracking-[0.14em] border border-amber-300/45 bg-amber-400/20 text-amber-200 transition-opacity duration-300 opacity-0 data-[active=true]:opacity-100 shadow-[0_0_12px_rgba(253,224,71,0.35)]"
                >
                  ✦ PERIASTRON
                </span>
              </span>
              <span
                ref={(el) => {
                  telemetryRef.current.anomalyEl = el;
                }}
              >
                ν = 000.0° · e = 0.720 · INC -12.6°
              </span>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="mx-auto sm:mx-0 inline-flex items-center gap-2 px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#09071a]/75 hover:bg-purple-500/18 border border-purple-300/25 hover:border-purple-300/50 backdrop-blur-xl text-xs text-purple-100/90 tracking-widest transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>
                重返沉睡星壳
                <span className="hidden sm:inline ml-1 text-purple-300/65">(Esc)</span>
              </span>
            </button>

            <div className="hidden sm:flex flex-col items-end gap-1 text-[10px] font-mono-tech text-slate-400/80 tracking-[0.16em]">
              <span className="text-amber-300/85">
                FRAME: {selectedCore ? `${selectedCore.toUpperCase()} LOCKED` : 'BARYCENTER FREE'}
              </span>
              <span
                ref={(el) => {
                  telemetryRef.current.velocityEl = el;
                }}
              >
                ORBITAL VELOCITY: 1.00x v₀
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
