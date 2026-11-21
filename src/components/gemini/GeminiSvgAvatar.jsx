export default function GeminiSvgAvatar({ look, mood, isBlinking, earTwitch, onPart }) {
  return (
    <svg
      viewBox="0 0 260 270"
      className="w-64 h-64 sm:w-72 sm:h-72 overflow-visible drop-shadow-[0_0_35px_rgba(168,85,247,0.35)]"
    >
      <defs>
        <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id="earInner" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>
      </defs>

      {/* 第 1 层（远景层）：会摇摆的星空猫尾巴 (点击触发炸毛！) */}
      <g
        onClick={(e) => onPart('tail', e)}
        style={{
          transform: `translate(${look.x * -8}px, ${look.y * -4}px) rotate(${
            mood === 'angry' ? 18 : 0
          }deg)`,
          transformOrigin: '165px 210px',
        }}
        className="cursor-pointer hover:brightness-125 transition-transform"
      >
        <g className={mood === 'angry' ? undefined : 'tail-wobble'}>
          <path
            d="M 160 215 Q 225 195 232 145 Q 236 120 215 125 Q 198 130 195 165 Q 190 190 155 202 Z"
            fill="url(#hairGrad)"
            stroke="#f0abfc"
            strokeWidth="1.5"
          />
          <circle cx="224" cy="134" r="4" fill="#fde047" />
        </g>
      </g>

      {/* 第 2 层：后发与星空斗篷披肩 */}
      <g style={{ transform: `translate(${look.x * -5}px, ${look.y * -3}px)` }}>
        <path
          d="M 55 110 Q 32 195 48 245 Q 130 255 212 245 Q 228 195 205 110 Z"
          fill="url(#hairGrad)"
          opacity="0.9"
        />
        {/* 星空小斗篷衣领 */}
        <path
          d="M 78 205 L 130 250 L 182 205 Q 155 255 130 255 Q 105 255 78 205 Z"
          fill="#1e1b4b"
          stroke="#c084fc"
          strokeWidth="2"
        />
        {/* 胸前四角星胸针 */}
        <path
          d="M 130 212 L 134 222 L 144 226 L 134 230 L 130 240 L 126 230 L 116 226 L 126 222 Z"
          fill="#fde047"
        />
      </g>

      {/* 第 3 层：可点击摸头的蓝紫猫耳 (点击触发抖耳 + 眯眼笑！) */}
      <g
        onClick={(e) => onPart('head', e)}
        style={{
          transform: `translate(${look.x * 4}px, ${look.y * 3}px) rotate(${earTwitch ? -8 : 0}deg)`,
          transformOrigin: '130px 90px',
        }}
        className="cursor-pointer group"
      >
        {/* 左猫耳 */}
        <polygon points="56,98 42,32 102,68" fill="url(#hairGrad)" stroke="#e9d5ff" strokeWidth="2" />
        <polygon points="62,88 52,45 92,70" fill="url(#earInner)" opacity="0.8" />
        {/* 右猫耳 */}
        <polygon points="204,98 218,32 158,68" fill="url(#hairGrad)" stroke="#e9d5ff" strokeWidth="2" />
        <polygon points="198,88 208,45 168,70" fill="url(#earInner)" opacity="0.8" />
      </g>

      {/* 第 4 层：脸庞轮廓与戳脸互动区 */}
      <g
        onClick={(e) => onPart('face', e)}
        style={{ transform: `translate(${look.x * 7}px, ${look.y * 5}px)` }}
        className="cursor-pointer"
      >
        <path
          d="M 68 105 Q 66 188 130 204 Q 194 188 192 105 Q 190 62 130 62 Q 70 62 68 105 Z"
          fill="#fff1f2"
          stroke="#f5d0fe"
          strokeWidth="2"
        />

        {/* 脸颊害羞红晕 */}
        <ellipse
          cx="88"
          cy="156"
          rx={mood === 'blush' || mood === 'happy' ? 14 : 10}
          ry="6"
          fill="#fb7185"
          opacity={mood === 'blush' || mood === 'happy' ? 0.65 : 0.35}
        />
        <ellipse
          cx="172"
          cy="156"
          rx={mood === 'blush' || mood === 'happy' ? 14 : 10}
          ry="6"
          fill="#fb7185"
          opacity={mood === 'blush' || mood === 'happy' ? 0.65 : 0.35}
        />

        {/* 粉金异色瞳（实时追踪鼠标坐标 look.x / look.y！） */}
        {isBlinking || mood === 'happy' ? (
          <>
            {/* 开心/眨眼时的弯弯月牙眼 */}
            <path d="M 80 138 Q 96 124 112 138" fill="none" stroke="#6b21a8" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M 148 138 Q 164 124 180 138" fill="none" stroke="#6b21a8" strokeWidth="3.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* 左眼眶 + 璀璨粉宝石瞳 (Pink Heterochromia) */}
            <ellipse cx="96" cy="138" rx="16" ry="18" fill="#1e1b4b" />
            <g style={{ transform: `translate(${look.x * 6}px, ${look.y * 5}px)` }}>
              <ellipse cx="96" cy="140" rx="12" ry="14" fill="#ec4899" />
              <ellipse cx="96" cy="138" rx="6" ry="9" fill="#831843" />
              <circle cx="90" cy="131" r="4.5" fill="#ffffff" />
              <circle cx="102" cy="145" r="2" fill="#fbcfe8" />
            </g>

            {/* 右眼眶 + 璀璨香槟金瞳 (Gold Heterochromia) */}
            <ellipse cx="164" cy="138" rx="16" ry="18" fill="#1e1b4b" />
            <g style={{ transform: `translate(${look.x * 6}px, ${look.y * 5}px)` }}>
              <ellipse cx="164" cy="140" rx="12" ry="14" fill="#eab308" />
              <ellipse cx="164" cy="138" rx="6" ry="9" fill="#713f12" />
              <circle cx="158" cy="131" r="4.5" fill="#ffffff" />
              <circle cx="170" cy="145" r="2" fill="#fef08a" />
            </g>
          </>
        )}

        {/* 傲娇猫猫嘴 (ω) */}
        {mood === 'angry' ? (
          <path d="M 120 176 Q 130 166 140 176 Z" fill="#f43f5e" />
        ) : (
          <path
            d="M 118 172 Q 124 179 130 172 Q 136 179 142 172"
            fill="none"
            stroke="#9d174d"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}
      </g>

      {/* 第 5 层（近景大视差层）：蓝紫渐变前刘海 + 发光四角星发饰 */}
      <g
        onClick={(e) => onPart('head', e)}
        style={{ transform: `translate(${look.x * 11}px, ${look.y * 7}px)` }}
        className="cursor-pointer"
      >
        <path
          d="M 60 118 Q 72 55 130 55 Q 188 55 200 118 Q 182 88 166 112 Q 148 80 130 114 Q 112 80 94 112 Q 78 88 60 118 Z"
          fill="url(#hairGrad)"
        />
        {/* 标志性发光四角星发饰 */}
        <g transform="translate(175, 76)">
          <path
            d="M 0 -18 L 4.5 -4.5 L 18 0 L 4.5 4.5 L 0 18 L -4.5 4.5 L -18 0 L -4.5 -4.5 Z"
            fill="#fde047"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
          <circle cx="0" cy="0" r="3.5" fill="#ffffff" />
        </g>
      </g>
    </svg>
  );
}
