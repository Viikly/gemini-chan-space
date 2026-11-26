import { useState, useRef } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { GEMINI_CONFIG } from '../config/geminiConfig';
import { prefersReducedMotion } from '../utils/deviceCapability';

export default function LandingHero({ stage, onEnter }) {
  // stage: 'idle' | 'shooting' | 'collapse' | 'burst'
  const [btnOffset, setBtnOffset] = useState({ x: 0, y: 0 });
  const [eggIndex, setEggIndex] = useState(0);
  const btnRef = useRef(null);
  const reducedMotion = prefersReducedMotion();

  const handleBtnMove = (e) => {
    if (reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setBtnOffset({
      x: (e.clientX - (rect.left + rect.width / 2)) * 0.18,
      y: (e.clientY - (rect.top + rect.height / 2)) * 0.18,
    });
  };

  const handleBadgeClick = (e) => {
    e.stopPropagation();
    setEggIndex((prev) => (prev + 1) % GEMINI_CONFIG.easterEggs.length);
  };

  const isCollapse = stage === 'collapse';
  const isBurst = stage === 'burst';

  // 舞台物理反馈：减弱动态效果模式下仅执行克制淡出，绝不触发缩放/旋转/增亮/模糊动画
  let stageStyle = {};
  if (reducedMotion) {
    stageStyle = {
      opacity: stage === 'idle' ? 1 : 0,
      transform: 'none',
      filter: 'none',
      transition: 'opacity 150ms ease-out',
    };
  } else if (isCollapse) {
    stageStyle = {};
  } else if (isBurst) {
    stageStyle = {
      transform: 'scale(0)',
      opacity: 0,
      transition: 'all 150ms ease-out',
    };
  } else {
    stageStyle = {
      transform: 'scale(1)',
      opacity: 1,
      transition: 'all 500ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  }

  return (
    <main
      style={stageStyle}
      className={`relative z-10 flex flex-col items-center justify-center min-h-[calc(100dvh-76px)] sm:min-h-[calc(100dvh-88px)] px-5 sm:px-8 pb-20 sm:pb-24 text-center origin-center ${
        !reducedMotion && isCollapse ? 'obs-hero-collapse' : ''
      } ${stage !== 'idle' ? 'pointer-events-none' : 'pointer-events-auto'}`}
    >
      {/* 观测镜中心微光分划板水印（极低不透明度，营造高级天文目镜纵深） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden -z-10"
      >
        <svg
          viewBox="0 0 600 600"
          className="w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] lg:w-[640px] lg:h-[640px] opacity-[0.14]"
        >
          <defs>
            <linearGradient id="eyepieceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#fcd34d" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          <g className="obs-reticle-spin" style={{ transformOrigin: '300px 300px' }}>
            <circle
              cx="300"
              cy="300"
              r="268"
              fill="none"
              stroke="url(#eyepieceGrad)"
              strokeWidth="0.9"
              strokeDasharray="2 10"
            />
            <circle
              cx="300"
              cy="300"
              r="224"
              fill="none"
              stroke="#c4b5fd"
              strokeOpacity="0.45"
              strokeWidth="0.75"
              strokeDasharray="48 18 6 18"
            />
            <circle cx="300" cy="32" r="2.2" fill="#fcd34d" fillOpacity="0.9" />
            <circle cx="300" cy="568" r="2" fill="#c084fc" fillOpacity="0.8" />
          </g>

          <circle
            cx="300"
            cy="300"
            r="168"
            fill="none"
            stroke="#e9d5ff"
            strokeOpacity="0.28"
            strokeWidth="0.65"
          />

          {/* 四向天文十字准星刻度 */}
          <line x1="300" y1="60" x2="300" y2="92" stroke="#fcd34d" strokeOpacity="0.7" strokeWidth="0.9" />
          <line x1="300" y1="508" x2="300" y2="540" stroke="#c4b5fd" strokeOpacity="0.6" strokeWidth="0.9" />
          <line x1="60" y1="300" x2="92" y2="300" stroke="#c4b5fd" strokeOpacity="0.6" strokeWidth="0.9" />
          <line x1="508" y1="300" x2="540" y2="300" stroke="#fcd34d" strokeOpacity="0.7" strokeWidth="0.9" />
        </svg>
      </div>

      {/* 精细天文经纬刻度侧栏（宽屏可见，清晰克制的观测仪框景） */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col items-start gap-2.5 fixed left-10 top-1/2 -translate-y-1/2 opacity-60"
      >
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-300/75" />
          <span className="w-5 h-px bg-purple-300/55" />
        </div>
        <div className="h-28 border-l border-purple-300/28 pl-3.5 flex flex-col justify-between text-[10px] font-mono-tech tracking-[0.22em] text-purple-100/75">
          <span>RA 04h 22m</span>
          <span className="text-amber-300/85">SECTOR 01</span>
          <span>DEC +16° 30&apos;</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-300/70" />
          <span className="w-5 h-px bg-purple-300/45" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col items-end gap-2.5 fixed right-10 top-1/2 -translate-y-1/2 opacity-60"
      >
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-px bg-amber-300/55" />
          <span className="w-1.5 h-1.5 rounded-full bg-amber-300/75" />
        </div>
        <div className="h-28 border-r border-amber-300/28 pr-3.5 flex flex-col justify-between items-end text-[10px] font-mono-tech tracking-[0.22em] text-amber-100/75">
          <span>BINARY · e=0.72</span>
          <span className="text-purple-200/85">STANDBY</span>
          <span>EPOCH J2026</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-px bg-amber-300/45" />
          <span className="w-1.5 h-1.5 rounded-full bg-purple-300/70" />
        </div>
      </div>

      {/* 顶部彩蛋遥测胶囊（带平滑跨行滑入切换动效） */}
      <button
        type="button"
        onClick={handleBadgeClick}
        aria-label="切换观测站星语彩蛋"
        className="animate-reveal-1 animate-float group inline-flex items-center gap-2.5 max-w-full px-4 py-1.5 rounded-full bg-[#0d0a1f]/80 hover:bg-[#151030]/90 border border-purple-300/24 hover:border-amber-300/45 text-[11px] sm:text-xs text-purple-100/92 mb-7 sm:mb-8 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_14px_32px_-14px_rgba(3,2,12,0.88)] transition-all duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05040d] cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 transition-transform duration-500 group-hover:rotate-45" />
        <span
          key={eggIndex}
          className="obs-egg-swap tracking-[0.12em] sm:tracking-[0.16em] font-mono-tech truncate"
        >
          {GEMINI_CONFIG.easterEggs[eggIndex]}
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:inline-flex items-center gap-1.5 ml-1 pl-2.5 border-l border-white/12"
        >
          {GEMINI_CONFIG.easterEggs.map((item, i) => (
            <span
              key={item}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                i === eggIndex
                  ? 'bg-amber-300 scale-110 shadow-[0_0_6px_rgba(252,211,77,0.8)]'
                  : 'bg-purple-300/30'
              }`}
            />
          ))}
        </span>
      </button>

      {/* Ma Shan Zheng 纪念碑式主标题 */}
      <div className="animate-reveal-2 relative mb-6 sm:mb-7 max-w-full">
        <h1
          style={{ transform: 'translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0)' }}
          className="font-serif-title text-[clamp(1.92rem,7.8vw,4.75rem)] tracking-[0.06em] sm:tracking-[0.1em] pl-[0.06em] sm:pl-[0.1em] leading-[1.15] whitespace-nowrap bg-gradient-to-b from-white via-purple-50 to-purple-200/85 bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(124,58,237,0.22)] transition-transform duration-200 ease-out"
        >
          {GEMINI_CONFIG.heroTitle}
        </h1>

        {/* 精致星轨分割细线 */}
        <div aria-hidden="true" className="mt-4 sm:mt-5 flex items-center justify-center gap-3">
          <span className="h-px w-14 sm:w-24 bg-gradient-to-r from-transparent to-purple-300/50" />
          <span className="text-[10px] text-amber-300/90 leading-none">✦</span>
          <span className="h-px w-14 sm:w-24 bg-gradient-to-l from-transparent to-amber-300/50" />
        </div>
      </div>

      {/* 欢迎台词 */}
      <p className="animate-reveal-3 obs-text-balance max-w-[330px] sm:max-w-xl text-[13px] sm:text-[15px] text-slate-300/84 leading-[1.85] mb-10 sm:mb-12 font-light tracking-[0.03em]">
        {GEMINI_CONFIG.welcomeLines[0]}
        <br className="hidden sm:inline" />
        {GEMINI_CONFIG.welcomeLines[1]}
      </p>

      {/* 磁吸流光观测台主按钮 */}
      <div className="animate-reveal-4 relative group">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-full bg-gradient-to-r from-purple-400/55 via-amber-200/65 to-indigo-400/55 opacity-70 group-hover:opacity-100 transition-opacity duration-500"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-r from-purple-600/20 via-amber-300/16 to-indigo-500/20 blur-xl opacity-0 group-hover:opacity-90 transition-opacity duration-500"
        />
        <button
          type="button"
          ref={btnRef}
          onMouseMove={handleBtnMove}
          onMouseLeave={() => setBtnOffset({ x: 0, y: 0 })}
          onClick={onEnter}
          style={{ transform: `translate3d(${btnOffset.x}px, ${btnOffset.y}px, 0)` }}
          className="relative overflow-hidden flex items-center gap-3.5 px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-[#0b091b]/95 hover:bg-[#120e2a]/95 text-[13px] sm:text-sm font-medium text-white tracking-[0.24em] pl-[calc(2rem+0.24em)] sm:pl-[calc(2.5rem+0.24em)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_40px_-14px_rgba(3,2,12,0.92)] transition-[transform,background-color] duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05040d] cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <span>踏入星穹</span>
          <ArrowRight className="w-4 h-4 text-amber-300 transition-transform duration-300 ease-out group-hover:translate-x-1" />
        </button>
      </div>

      {/* 底部轻提示 */}
      <button
        type="button"
        onClick={onEnter}
        className="absolute bottom-5 sm:bottom-7 flex flex-col items-center gap-2.5 text-[10px] text-slate-400/78 hover:text-purple-200 tracking-[0.22em] pl-[0.22em] font-mono-tech transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/70 rounded-full px-3 py-1 cursor-pointer"
      >
        <span className="sm:hidden">TAP OR SWIPE UP TO AWAKEN</span>
        <span className="hidden sm:inline">CLICK OR SCROLL TO AWAKEN BINARY CORES</span>
        <span className="w-px h-5 sm:h-6 bg-gradient-to-b from-amber-300/75 via-purple-400/50 to-transparent" />
      </button>
    </main>
  );
}
