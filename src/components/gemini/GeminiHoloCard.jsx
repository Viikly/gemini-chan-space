import { useState } from 'react';
import { CHARACTER_GALLERY } from './characterForms';

const MOOD_THEMES = {
  normal: {
    border: 'rgba(192, 132, 252, 0.45)',
    glow: 'rgba(168, 85, 247, 0.32)',
    dot: 'bg-purple-300 shadow-[0_0_8px_rgba(192,132,252,0.9)]',
    label: 'SYNC',
  },
  happy: {
    border: 'rgba(252, 211, 77, 0.65)',
    glow: 'rgba(245, 158, 11, 0.34)',
    dot: 'bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.95)]',
    label: 'HAPPY ♡',
  },
  blush: {
    border: 'rgba(244, 114, 182, 0.65)',
    glow: 'rgba(236, 72, 153, 0.34)',
    dot: 'bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.95)]',
    label: 'SHY ///',
  },
  angry: {
    border: 'rgba(251, 113, 133, 0.72)',
    glow: 'rgba(225, 29, 72, 0.34)',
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

const HIT_ZONES = [
  {
    part: 'head',
    label: '摸摸猫耳',
    className: 'top-[4%] left-[14%] w-[72%] h-[28%]',
  },
  {
    part: 'face',
    label: '戳戳脸颊',
    className: 'top-[32%] left-[22%] w-[56%] h-[20%]',
  },
  {
    part: 'tail',
    label: '触碰猫尾与衣摆',
    className: 'top-[52%] left-[10%] w-[80%] h-[40%]',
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

  const glareX = 50 + look.x * 38;
  const glareY = 50 + look.y * 38;
  const shimmerAngle = 115 + look.x * 24 - look.y * 14;

  const renderHitZones = () => {
    if (isLoadingOverlay || !onPart) return null;
    return HIT_ZONES.map((zone) => (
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
              mood === 'normal' ? `${accentHex}55` : theme.glow
            } 0%, ${secondaryHex}22 45%, transparent 72%)`,
          }}
        />

        {/* 旋转全息星盘背景 SVG */}
        <svg
          viewBox="0 0 320 320"
          className="absolute w-[264px] h-[264px] sm:w-[296px] sm:h-[296px] overflow-visible opacity-75"
        >
          <defs>
            <linearGradient id="holoAstroRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={accentHex} stopOpacity="0.65" />
              <stop offset="50%" stopColor={secondaryHex} stopOpacity="0.7" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* 外环：顺时针旋转刻度圈 */}
          <g className="holo-spin-cw" style={{ transformOrigin: '160px 160px' }}>
            <circle
              cx="160"
              cy="160"
              r="142"
              fill="none"
              stroke="url(#holoAstroRing)"
              strokeWidth="1"
              strokeDasharray="6 6 2 6"
            />
            <circle
              cx="160"
              cy="160"
              r="128"
              fill="none"
              stroke="#c4b5fd"
              strokeOpacity="0.18"
              strokeWidth="0.75"
            />
            {/* 四向星位标记 */}
            <path d="M160 12 L162.5 17.5 L168 20 L162.5 22.5 L160 28 L157.5 22.5 L152 20 L157.5 17.5 Z" fill="#fcd34d" fillOpacity="0.75" />
            <path d="M160 292 L162 296.5 L166.5 298.5 L162 300.5 L160 305 L158 300.5 L153.5 298.5 L158 296.5 Z" fill="#c084fc" fillOpacity="0.65" />
            <circle cx="18" cy="160" r="2.2" fill="#f472b6" fillOpacity="0.75" />
            <circle cx="302" cy="160" r="2.2" fill="#fde047" fillOpacity="0.75" />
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
              strokeOpacity="0.32"
              strokeWidth="1"
              strokeDasharray="12 8"
            />
            <circle cx="290" cy="120" r="2.8" fill="#fde047" />
          </g>
        </svg>

        {/* 底部同步浮动投影 */}
        <div
          className="holo-shadow-pulse absolute bottom-1 w-40 sm:w-44 h-4 rounded-full blur-md"
          style={{
            background: `radial-gradient(circle, ${accentHex}66 0%, rgba(4, 2, 12, 0.9) 68%, transparent 100%)`,
          }}
        />
      </div>

      {/* 2. 中景主体层：3D 透视倾角 + 零重力悬浮 + 点击弹性反馈 */}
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
                {/* 悬浮底座光环 */}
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
                  boxShadow: `0 18px 42px -12px rgba(4, 2, 14, 0.85), 0 0 28px ${
                    mood === 'normal' ? `${accentHex}38` : theme.glow
                  }, inset 0 0 0 1px rgba(255, 255, 255, 0.08)`,
                }}
                className="relative w-[202px] h-[270px] sm:w-[222px] sm:h-[296px] rounded-[20px] overflow-hidden border bg-[#0b0720] transition-[border-color,box-shadow] duration-300"
              >
                {/* 立绘图像层：微视差内位移 */}
                {imgError ? (
                  <div
                    style={{
                      background: `radial-gradient(circle at 30% 24%, ${accentHex}44 0%, transparent 52%), radial-gradient(circle at 76% 68%, ${secondaryHex}30 0%, transparent 54%), linear-gradient(180deg, #130c2e 0%, #09061a 60%, #060410 100%)`,
                      transform: `translate3d(${(look.x * 4).toFixed(2)}px, ${(
                        look.y * 3
                      ).toFixed(2)}px, 0)`,
                      transition: 'transform 160ms ease-out',
                    }}
                    className="absolute inset-0 flex flex-col items-center justify-center px-3.5 py-5 text-center select-none pointer-events-none"
                  >
                    {/* 微光斑点缀 */}
                    <span
                      className="absolute top-12 left-6 w-2.5 h-2.5 rounded-full blur-[1px] opacity-65"
                      style={{ backgroundColor: accentHex }}
                    />
                    <span
                      className="absolute top-20 right-7 w-1.5 h-1.5 rounded-full blur-[0.5px] opacity-80"
                      style={{ backgroundColor: secondaryHex }}
                    />
                    <span className="absolute bottom-24 left-8 w-2 h-2 rounded-full bg-purple-300/45 blur-[1px]" />

                    {/* 同心全息纹章 + 发光四角星 */}
                    <div className="relative w-24 h-24 flex items-center justify-center mb-3">
                      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-55">
                        <circle
                          cx="50"
                          cy="50"
                          r="44"
                          fill="none"
                          stroke={accentHex}
                          strokeOpacity="0.55"
                          strokeWidth="0.9"
                          strokeDasharray="4 4"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="32"
                          fill="none"
                          stroke={secondaryHex}
                          strokeOpacity="0.5"
                          strokeWidth="0.8"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="18"
                          fill={accentHex}
                          fillOpacity="0.12"
                        />
                      </svg>
                      <FourPointStar className="relative w-9 h-9 text-amber-300 drop-shadow-[0_0_12px_rgba(252,211,77,0.8)]" />
                    </div>

                    <div className="text-[11px] font-mono-tech text-amber-300 tracking-[0.2em]">
                      {activeForm.code}
                    </div>
                    <div className="text-sm font-medium text-white mt-1.5 leading-snug">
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
                      <span>正在换装 · PORTRAIT STANDBY</span>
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
                    <FourPointStar className="absolute top-3 left-3 w-3.5 h-3.5 text-amber-200/90 drop-shadow-[0_0_6px_rgba(252,211,77,0.9)]" />
                    <FourPointStar className="absolute bottom-11 right-3 w-3 h-3 text-amber-300/80 drop-shadow-[0_0_6px_rgba(252,211,77,0.9)]" />
                  </div>
                )}
                {mood === 'blush' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 42%, rgba(244, 114, 182, 0.2), rgba(236, 72, 153, 0.08) 55%, transparent 78%)',
                      boxShadow: 'inset 0 0 26px rgba(244, 114, 182, 0.3)',
                    }}
                  />
                )}
                {mood === 'angry' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      boxShadow: 'inset 0 0 28px rgba(244, 63, 94, 0.42)',
                    }}
                  >
                    <span className="absolute top-2.5 left-2.5 px-1.5 py-0.5 rounded-full bg-rose-500/35 border border-rose-300/60 text-[10px] leading-none text-amber-200 backdrop-blur-sm">
                      ⚡
                    </span>
                  </div>
                )}

                {/* 全息彩虹扫光反光层 (Holo Foil Glare) */}
                <div
                  aria-hidden="true"
                  style={{
                    opacity: isHovering ? 0.62 : 0.22,
                    background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.36) 0%, rgba(244, 114, 182, 0.16) 24%, rgba(168, 85, 247, 0.12) 48%, transparent 72%), linear-gradient(${shimmerAngle}deg, transparent 22%, rgba(252, 211, 77, 0.16) 42%, rgba(192, 132, 252, 0.22) 50%, rgba(56, 189, 248, 0.16) 58%, transparent 78%)`,
                    transition: 'opacity 220ms ease-out',
                  }}
                  className="pointer-events-none absolute inset-0 mix-blend-screen"
                />

                {/* 顶部右侧情绪状态微章 + 内描边高光框 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-[15px] border border-white/10"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/55 border border-white/15 backdrop-blur-md"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                  <span className="text-[9px] font-mono-tech tracking-wider text-purple-100/90">
                    {theme.label}
                  </span>
                </div>

                {/* 底部暗角渐层与微 HUD 标签 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#060412]/95 via-[#09061a]/55 to-transparent flex flex-col justify-end px-3 pb-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[9px] font-mono-tech tracking-wider">
                    <span className="text-amber-300 font-semibold">{activeForm.code}</span>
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

      {/* 3. 前景大视差层：四角星闪烁与漂浮星尘粒子 */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${(look.x * 16).toFixed(2)}px, ${(look.y * 12).toFixed(2)}px, 0)`,
          transition: 'transform 130ms ease-out',
        }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <div className="relative w-[244px] h-[276px] sm:w-[270px] sm:h-[304px]">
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
