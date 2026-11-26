import { useState } from 'react';
import { CHARACTER_GALLERY } from './characterForms';

const MOOD_THEMES = {
  normal: {
    border: 'rgba(192, 132, 252, 0.48)',
    glow: 'rgba(168, 85, 247, 0.26)',
    dot: 'bg-purple-300 shadow-[0_0_8px_rgba(192,132,252,0.9)]',
    label: 'SYNC',
  },
  happy: {
    border: 'rgba(252, 211, 77, 0.68)',
    glow: 'rgba(245, 158, 11, 0.3)',
    dot: 'bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.95)]',
    label: 'HAPPY ♡',
  },
  blush: {
    border: 'rgba(244, 114, 182, 0.68)',
    glow: 'rgba(236, 72, 153, 0.3)',
    dot: 'bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.95)]',
    label: 'SHY ///',
  },
  angry: {
    border: 'rgba(251, 113, 133, 0.72)',
    glow: 'rgba(225, 29, 72, 0.32)',
    dot: 'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.95)]',
    label: 'BRISTLE ⚡',
  },
};

const REACTION_CLASSES = {
  head: ['holo-react-head-a', 'holo-react-head-b'],
  face: ['holo-react-face-a', 'holo-react-face-b'],
  tail: ['holo-react-tail-a', 'holo-react-tail-b'],
  body: ['holo-react-body-a', 'holo-react-body-b'],
};

const DEFAULT_HIT_ZONES = [
  {
    part: 'head',
    label: '摸摸猫耳',
    className: 'top-[6%] left-[18%] w-[64%] h-[18%]',
  },
  {
    part: 'face',
    label: '戳戳脸颊',
    className: 'top-[24%] left-[26%] w-[48%] h-[16%]',
  },
  {
    part: 'tail',
    label: '触碰猫尾与衣摆',
    className: 'top-[40%] left-[12%] w-[76%] h-[52%]',
  },
];

function FourPointStar({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CornerFiligree({ accentHex, secondaryHex, active }) {
  const opacity = active ? 0.92 : 0.56;
  return (
    <div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute inset-2 z-10 transition-opacity duration-300"
    >
      <span
        style={{ borderColor: secondaryHex }}
        className="absolute top-0 left-0 w-3.5 h-3.5 border-t-[1.5px] border-l-[1.5px] rounded-tl-[5px] transition-colors duration-300"
      />
      <span
        style={{ borderColor: accentHex }}
        className="absolute top-0 right-0 w-3.5 h-3.5 border-t-[1.5px] border-r-[1.5px] rounded-tr-[5px] transition-colors duration-300"
      />
      <span
        style={{ borderColor: accentHex }}
        className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-[1.5px] border-l-[1.5px] rounded-bl-[5px] transition-colors duration-300"
      />
      <span
        style={{ borderColor: secondaryHex }}
        className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-[1.5px] border-r-[1.5px] rounded-br-[5px] transition-colors duration-300"
      />
    </div>
  );
}

export default function GeminiHoloCard({
  form = CHARACTER_GALLERY[0],
  look = { x: 0, y: 0 },
  mood = 'normal',
  reaction = { part: null, seq: 0 },
  onPart,
  isHovering = false,
  isLoadingOverlay = false,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const activeForm = form ?? CHARACTER_GALLERY[0];
  const theme = MOOD_THEMES[mood] ?? MOOD_THEMES.normal;
  const imgError = !activeForm?.src || failedSrc === activeForm.src;

  const accentHex = activeForm?.accentHex ?? '#a855f7';
  const secondaryHex = activeForm?.secondaryHex ?? '#f59e0b';

  const reactionPair = reaction?.seq > 0 && reaction?.part ? REACTION_CLASSES[reaction.part] : null;
  const reactionClass = reactionPair ? reactionPair[reaction.seq % 2] : '';

  const glareX = 50 + look.x * 40;
  const glareY = 50 + look.y * 40;
  const shimmerAngle = 118 + look.x * 28 - look.y * 16;
  const prismPos = 50 + look.x * 26;

  const renderHitZones = () => {
    if (isLoadingOverlay || !onPart) return null;
    const zones = activeForm?.hitZones ?? DEFAULT_HIT_ZONES;
    return zones.map((zone) => (
      <button
        key={zone.part}
        type="button"
        aria-label={zone.label}
        onClick={(e) => onPart(zone.part, e)}
        className={`absolute ${zone.className} z-20 cursor-pointer bg-transparent rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/85 focus-visible:bg-white/5`}
      />
    ));
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* 1. 远景视差层：星云情绪底光 + 全息星盘轨道环 + 地面接触投影 */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${(-look.x * 14).toFixed(2)}px, ${(-look.y * 10).toFixed(2)}px, 0)`,
          transition: 'transform 160ms ease-out',
        }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        {/* 情绪/形态双色氛围底光 */}
        <div
          className="w-64 h-64 sm:w-72 sm:h-72 rounded-full blur-2xl opacity-75 transition-all duration-500"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${
              mood === 'normal' ? `${accentHex}4d` : theme.glow
            } 0%, ${secondaryHex}1e 45%, transparent 72%)`,
          }}
        />

        {/* 旋转全息星盘背景 SVG */}
        <svg
          viewBox="0 0 320 320"
          className="absolute w-[268px] h-[268px] sm:w-[298px] sm:h-[298px] overflow-visible opacity-80"
        >
          <defs>
            <linearGradient id="holoAstroRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={accentHex} stopOpacity="0.65" />
              <stop offset="50%" stopColor={secondaryHex} stopOpacity="0.72" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {/* 外环：顺时针旋转精密刻度圈 */}
          <g className="holo-spin-cw" style={{ transformOrigin: '160px 160px' }}>
            <circle
              cx="160"
              cy="160"
              r="143"
              fill="none"
              stroke="url(#holoAstroRing)"
              strokeWidth="1"
              strokeDasharray="6 6 2 6"
            />
            <circle
              cx="160"
              cy="160"
              r="130"
              fill="none"
              stroke="#c4b5fd"
              strokeOpacity="0.2"
              strokeWidth="0.75"
            />
            {/* 45° 精密刻度短线 */}
            <line x1="160" y1="24" x2="160" y2="31" stroke="#fcd34d" strokeOpacity="0.55" strokeWidth="1" />
            <line x1="160" y1="289" x2="160" y2="296" stroke="#c084fc" strokeOpacity="0.5" strokeWidth="1" />
            <line x1="24" y1="160" x2="31" y2="160" stroke="#f472b6" strokeOpacity="0.5" strokeWidth="1" />
            <line x1="289" y1="160" x2="296" y2="160" stroke="#fde047" strokeOpacity="0.55" strokeWidth="1" />
            {/* 四向星位标记 */}
            <path d="M160 11 L162.5 16.5 L168 19 L162.5 21.5 L160 27 L157.5 21.5 L152 19 L157.5 16.5 Z" fill="#fcd34d" fillOpacity="0.82" />
            <path d="M160 293 L162 297.5 L166.5 299.5 L162 301.5 L160 306 L158 301.5 L153.5 299.5 L158 297.5 Z" fill="#c084fc" fillOpacity="0.7" />
            <circle cx="17" cy="160" r="2.1" fill="#f472b6" fillOpacity="0.75" />
            <circle cx="303" cy="160" r="2.1" fill="#fde047" fillOpacity="0.78" />
          </g>

          {/* 内环：逆时针旋转倾斜开普勒金紫星轨 */}
          <g className="holo-spin-ccw" style={{ transformOrigin: '160px 160px' }}>
            <ellipse
              cx="160"
              cy="160"
              rx="136"
              ry="96"
              transform="rotate(-18 160 160)"
              fill="none"
              stroke={secondaryHex}
              strokeOpacity="0.34"
              strokeWidth="1"
              strokeDasharray="12 8"
            />
            <circle cx="290" cy="120" r="2.7" fill="#fde047" />
          </g>
        </svg>

        {/* 底部同步浮动投影 */}
        <div
          className="holo-shadow-pulse absolute bottom-1 w-40 sm:w-44 h-4 rounded-full blur-md"
          style={{
            background: `radial-gradient(circle, ${accentHex}58 0%, rgba(4, 2, 12, 0.9) 68%, transparent 100%)`,
          }}
        />
      </div>

      {/* 2. 中景主体层：3D 透视倾角 + 零重力悬浮 + 形态切换光跃 + 点击弹性反馈 */}
      <div
        style={{
          transform: `perspective(950px) rotateX(${(look.y * -9).toFixed(2)}deg) rotateY(${(
            look.x * 11
          ).toFixed(2)}deg)`,
          transition: 'transform 140ms ease-out',
        }}
        className="relative z-10 flex items-center justify-center"
      >
        <div className="holo-float">
          <div key={activeForm.id} className="obs-holo-switch">
            <div className={`relative ${reactionClass}`}>
              {activeForm.isTransparent ? (
                /* 无框悬浮立绘模式（适用于 Blender 导出的透明背景 PNG/WebP） */
                <div className="relative flex flex-col items-center justify-center">
                  {imgError ? (
                    <div className="w-[202px] h-[270px] sm:w-[222px] sm:h-[296px] rounded-[20px] bg-[#0b0820]/90 border border-purple-300/35 flex flex-col items-center justify-center p-4 text-center">
                      <span className="text-[11px] font-mono-tech text-amber-300">{activeForm.code}</span>
                      <span className="text-sm text-purple-100 mt-1">{activeForm.name}</span>
                    </div>
                  ) : (
                    <img
                      src={activeForm.src}
                      alt={activeForm.name}
                      draggable={false}
                      decoding="async"
                      onError={() => setFailedSrc(activeForm.src)}
                      style={{
                        filter: `drop-shadow(0 12px 26px ${theme.glow}) drop-shadow(0 0 10px ${accentHex}55)`,
                      }}
                      className="h-[270px] sm:h-[296px] w-auto object-contain select-none pointer-events-none transition-[filter] duration-300"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none -mt-3 w-36 h-4 rounded-full border border-purple-300/45 bg-purple-500/15 blur-[0.5px]"
                  />
                  {renderHitZones()}
                </div>
              ) : (
                /* 精致二次元全息收藏卡模式 */
                <div
                  style={{
                    borderColor: theme.border,
                    boxShadow: `0 22px 46px -14px rgba(3, 2, 12, 0.9), 0 0 26px -4px ${
                      mood === 'normal' ? `${accentHex}34` : theme.glow
                    }, inset 0 1px 0 rgba(255, 255, 255, 0.14)`,
                  }}
                  className="relative w-[204px] h-[272px] sm:w-[224px] sm:h-[298px] rounded-[20px] overflow-hidden border bg-[#0b0720] transition-[border-color,box-shadow] duration-300"
                >
                  {/* 立绘图像层：微视差内位移 */}
                  {imgError ? (
                    <div
                      style={{
                        background: `radial-gradient(circle at 30% 24%, ${accentHex}40 0%, transparent 52%), radial-gradient(circle at 76% 68%, ${secondaryHex}2c 0%, transparent 54%), linear-gradient(180deg, #130c2e 0%, #09061a 60%, #060410 100%)`,
                        transform: `translate3d(${(look.x * 4).toFixed(2)}px, ${(
                          look.y * 3
                        ).toFixed(2)}px, 0)`,
                        transition: 'transform 160ms ease-out',
                      }}
                      className="absolute inset-0 flex flex-col items-center justify-center px-4 py-5 text-center select-none pointer-events-none"
                    >
                      <span
                        className="absolute top-12 left-6 w-2 h-2 rounded-full blur-[1px] opacity-65"
                        style={{ backgroundColor: accentHex }}
                      />
                      <span
                        className="absolute top-20 right-7 w-1.5 h-1.5 rounded-full opacity-80"
                        style={{ backgroundColor: secondaryHex }}
                      />
                      <span className="absolute bottom-24 left-8 w-1.5 h-1.5 rounded-full bg-purple-300/50" />

                      {/* 同心全息纹章 + 雷达星盘脉冲 + 发光四角星 */}
                      <div className="relative w-24 h-24 flex items-center justify-center mb-3">
                        <span
                          aria-hidden="true"
                          className="obs-radar-pulse absolute inset-1 rounded-full border"
                          style={{ borderColor: `${accentHex}70` }}
                        />
                        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-70">
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            fill="none"
                            stroke={accentHex}
                            strokeOpacity="0.58"
                            strokeWidth="0.9"
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="33"
                            fill="none"
                            stroke={secondaryHex}
                            strokeOpacity="0.52"
                            strokeWidth="0.8"
                          />
                          <line x1="50" y1="2" x2="50" y2="10" stroke="#fcd34d" strokeOpacity="0.68" strokeWidth="0.9" />
                          <line x1="50" y1="90" x2="50" y2="98" stroke="#c084fc" strokeOpacity="0.68" strokeWidth="0.9" />
                          <line x1="2" y1="50" x2="10" y2="50" stroke="#f472b6" strokeOpacity="0.62" strokeWidth="0.9" />
                          <line x1="90" y1="50" x2="98" y2="50" stroke="#fcd34d" strokeOpacity="0.62" strokeWidth="0.9" />
                          <circle cx="50" cy="50" r="18" fill={accentHex} fillOpacity="0.14" />
                        </svg>
                        <FourPointStar className="relative w-8 h-8 text-amber-300 drop-shadow-[0_0_12px_rgba(252,211,77,0.75)]" />
                      </div>

                      <div className="text-[10px] font-mono-tech text-amber-300 tracking-[0.22em]">
                        {activeForm.code}
                      </div>
                      <div className="obs-text-balance text-sm font-medium text-white mt-1.5 leading-snug">
                        {activeForm.name}
                      </div>
                      {activeForm.badge && (
                        <div className="text-[10px] text-purple-200/75 mt-1.5 leading-relaxed line-clamp-2">
                          {activeForm.badge}
                        </div>
                      )}
                      <div className="mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-purple-300/30 text-[8.5px] font-mono-tech text-purple-200 tracking-wide whitespace-nowrap">
                        <span
                          className="w-1.5 h-1.5 rounded-full animate-pulse shrink-0"
                          style={{ backgroundColor: accentHex }}
                        />
                        <span>待接入立绘 · STANDBY SLOT</span>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={activeForm.src}
                      alt={activeForm.name}
                      draggable={false}
                      decoding="async"
                      onError={() => setFailedSrc(activeForm.src)}
                      style={{
                        transform: `scale(1.06) translate3d(${(look.x * 5).toFixed(2)}px, ${(
                          look.y * 4
                        ).toFixed(2)}px, 0)`,
                        transition: 'transform 160ms ease-out',
                      }}
                      className="w-full h-full object-cover object-top select-none pointer-events-none"
                    />
                  )}

                  {/* 情绪反馈内光效叠层 */}
                  {mood === 'happy' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 text-amber-200"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 18%, rgba(252, 211, 77, 0.22), transparent 62%)',
                      }}
                    >
                      <FourPointStar className="absolute top-3.5 left-3.5 w-3.5 h-3.5 text-amber-200/90 drop-shadow-[0_0_6px_rgba(252,211,77,0.9)]" />
                      <FourPointStar className="absolute bottom-11 right-3.5 w-3 h-3 text-amber-300/80 drop-shadow-[0_0_6px_rgba(252,211,77,0.9)]" />
                    </div>
                  )}
                  {mood === 'blush' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 42%, rgba(244, 114, 182, 0.2), rgba(236, 72, 153, 0.08) 55%, transparent 78%)',
                        boxShadow: 'inset 0 0 26px rgba(244, 114, 182, 0.28)',
                      }}
                    />
                  )}
                  {mood === 'angry' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        boxShadow: 'inset 0 0 28px rgba(244, 63, 94, 0.4)',
                      }}
                    >
                      <span className="absolute top-3 left-3 px-1.5 py-0.5 rounded-full bg-rose-500/35 border border-rose-300/60 text-[10px] leading-none text-amber-200 backdrop-blur-sm">
                        ⚡
                      </span>
                    </div>
                  )}

                  {/* 精致棱镜星光全息扫光层 (Prismatic Holo Foil Glare) */}
                  <div
                    aria-hidden="true"
                    style={{
                      opacity: isHovering ? 0.68 : 0.24,
                      background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.34) 0%, rgba(244, 114, 182, 0.14) 24%, rgba(168, 85, 247, 0.11) 46%, transparent 72%), linear-gradient(${shimmerAngle}deg, transparent ${Math.max(
                        8,
                        prismPos - 34,
                      )}%, rgba(252, 211, 77, 0.17) ${Math.max(
                        18,
                        prismPos - 12,
                      )}%, rgba(192, 132, 252, 0.24) ${prismPos}%, rgba(56, 189, 248, 0.16) ${Math.min(
                        86,
                        prismPos + 12,
                      )}%, transparent ${Math.min(96, prismPos + 34)}%)`,
                      transition: 'opacity 240ms ease-out',
                    }}
                    className="pointer-events-none absolute inset-0 mix-blend-screen"
                  />

                  {/* 天文观测镜四角精密刻线（随形态与悬浮金属感提亮） + 内高光描边 */}
                  <CornerFiligree
                    accentHex={accentHex}
                    secondaryHex={secondaryHex}
                    active={isHovering || mood !== 'normal'}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      boxShadow: `inset 0 0 24px ${mood === 'normal' ? `${accentHex}14` : `${theme.glow}`}`,
                    }}
                    className="pointer-events-none absolute inset-1.5 rounded-[15px] border border-white/10 transition-shadow duration-500"
                  />

                  {/* 顶部右侧情绪状态微章 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/60 border border-white/15 backdrop-blur-md"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                    <span className="text-[9px] font-mono-tech tracking-wider text-purple-100/90">
                      {theme.label}
                    </span>
                  </div>

                  {/* 底部暗角渐层与微 HUD 标签 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#05040f]/95 via-[#09061a]/55 to-transparent flex flex-col justify-end px-3.5 pb-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-[9px] font-mono-tech tracking-wider">
                      <span className="text-amber-300 font-semibold whitespace-nowrap">{activeForm.code}</span>
                      <span className="text-purple-200/80 truncate">{activeForm.shortTag}</span>
                    </div>
                  </div>

                  {/* 互动热区：猫耳 / 脸颊 / 猫尾与衣摆 */}
                  {renderHitZones()}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. 前景大视差层：四角星闪烁与漂浮星尘粒子 */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${(look.x * 16).toFixed(2)}px, ${(look.y * 12).toFixed(2)}px, 0)`,
          transition: 'transform 130ms ease-out',
        }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <div className="relative w-[244px] h-[276px] sm:w-[272px] sm:h-[304px]">
          <FourPointStar className="absolute -top-1 left-3 w-4 h-4 text-amber-300/90 drop-shadow-[0_0_8px_rgba(252,211,77,0.85)] animate-pulse" />
          <FourPointStar className="absolute top-12 -right-2 w-3 h-3 text-purple-300/85 drop-shadow-[0_0_6px_rgba(192,132,252,0.85)]" />
          <FourPointStar className="absolute bottom-14 -left-2 w-3.5 h-3.5 text-pink-300/80 drop-shadow-[0_0_6px_rgba(244,114,182,0.8)]" />
          <span className="absolute top-24 left-1 w-1.5 h-1.5 rounded-full bg-amber-200/80 blur-[0.3px]" />
          <span className="absolute bottom-6 right-2 w-1.5 h-1.5 rounded-full bg-purple-200/85 shadow-[0_0_6px_rgba(192,132,252,0.9)]" />
          <span className="absolute top-6 right-8 w-1 h-1 rounded-full bg-white/80" />
        </div>
      </div>
    </div>
  );
}
