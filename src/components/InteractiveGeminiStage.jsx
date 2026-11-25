import { lazy, Suspense, useState, useRef, useCallback, useEffect } from 'react';
import { Heart, Rotate3d, Layers, Volume2, Loader2 } from 'lucide-react';
import { useGeminiPersona } from '../hooks/useGeminiPersona';
import GeminiHoloCard from './gemini/GeminiHoloCard';
import { CHARACTER_GALLERY } from './gemini/characterForms';
import { DIALOGUES } from './gemini/dialogues';
import { detectWebGL, getPreferredAvatarMode } from '../utils/deviceCapability';

const GeminiModelStage = lazy(() => import('./gemini/GeminiModelStage'));

export default function InteractiveGeminiStage({
  forms = CHARACTER_GALLERY,
  activeFormIndex = 0,
  formSelectSeq = 0,
}) {
  const [webglOK] = useState(() => detectWebGL());
  const [mode, setMode] = useState(() => getPreferredAvatarMode());
  const [modelStatus, setModelStatus] = useState('loading');
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [reaction, setReaction] = useState({ part: null, seq: 0, side: 1 });
  const [prevFormSelectSeq, setPrevFormSelectSeq] = useState(formSelectSeq);
  const stageRef = useRef(null);

  const activeForm = forms[activeFormIndex] ?? forms[0] ?? CHARACTER_GALLERY[0];

  if (formSelectSeq !== prevFormSelectSeq) {
    setPrevFormSelectSeq(formSelectSeq);
    if (formSelectSeq > 0) {
      setMode('2.5d');
    }
  }

  const {
    mood,
    dialogue,
    affection,
    floatingHearts,
    interact,
    say,
  } = useGeminiPersona();

  useEffect(() => {
    if (formSelectSeq > 0 && activeForm?.switchLine) {
      say(activeForm.switchLine);
    }
  }, [formSelectSeq, activeForm, say]);

  const handleStatus = useCallback(
    (status) => {
      setModelStatus(status);
      if (status === 'ready') {
        say(DIALOGUES.model3d[0]);
      } else if (status === 'error') {
        setMode('2.5d');
        say(DIALOGUES.fallback[0]);
      }
    },
    [say],
  );

  const onPart = useCallback(
    (part, e) => {
      e?.stopPropagation?.();
      const rect = stageRef.current?.getBoundingClientRect();
      const hasCoords = rect && typeof e?.clientX === 'number' && typeof e?.clientY === 'number';
      const point = hasCoords
        ? { x: e.clientX - rect.left, y: e.clientY - rect.top }
        : { x: 160, y: 200 };
      const side = hasCoords ? (e.clientX >= rect.left + rect.width / 2 ? 1 : -1) : 1;
      interact(part, point);
      setReaction((prev) => ({ part, seq: prev.seq + 1, side }));
    },
    [interact],
  );

  // 鼠标在画框内移动时，更新 2.5D 倾斜与视线追踪坐标 [-1, 1]
  const handlePointerMove = (e) => {
    if (mode !== '2.5d' && modelStatus === 'ready') return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    setLook({ x: nx, y: ny });
    setIsHovering(true);
  };

  const handlePointerLeave = () => {
    setLook({ x: 0, y: 0 });
    setIsHovering(false);
  };

  const is3dActive = mode === '3d' && webglOK;
  const showHoloOverlay = mode === '2.5d' || modelStatus !== 'ready';

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex-1 min-h-[490px] sm:min-h-[540px] rounded-3xl bg-gradient-to-b from-[#171136] via-[#0e0a24] to-[#080614] border border-purple-300/45 shadow-[0_0_65px_rgba(168,85,247,0.28)] overflow-hidden flex flex-col justify-between p-5 select-none"
    >
      {/* 顶部模式切换器与好感度共鸣表 */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-full bg-black/45 border border-purple-300/30 backdrop-blur-md">
          <button
            disabled={!webglOK}
            onClick={() => {
              if (!webglOK) return;
              if (mode !== '3d') {
                setModelStatus('loading');
                setMode('3d');
              }
            }}
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-mono-tech transition ${
              !webglOK
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : mode === '3d'
                ? 'bg-amber-400/30 text-amber-100 border border-amber-300/60 shadow-[0_0_15px_rgba(252,211,77,0.4)] cursor-pointer'
                : 'text-slate-400 hover:text-amber-200 cursor-pointer'
            }`}
          >
            <Rotate3d className="w-3 h-3 text-amber-300" />
            <span>3D 星核立体</span>
            {modelStatus === 'error' && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-[9px] leading-none text-rose-200">
                未就位
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setMode('2.5d');
              say(DIALOGUES.idle[0]);
            }}
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-mono-tech transition cursor-pointer ${
              mode === '2.5d'
                ? 'bg-purple-500/40 text-white border border-purple-300/60 shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                : 'text-slate-400 hover:text-purple-200'
            }`}
          >
            <Layers className="w-3 h-3 text-amber-300" />
            <span>2.5D 灵动看板</span>
          </button>
        </div>

        {/* 好感度共鸣表 */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-400/30 text-[11px] font-mono-tech text-pink-200">
          <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400 animate-pulse" />
          <span>{affection}%</span>
        </div>
      </div>

      {/* 浮动点击反馈粒子 */}
      {floatingHearts.map((h) => (
        <div
          key={h.id}
          style={{ left: h.x, top: h.y }}
          className="pointer-events-none absolute z-30 text-sm font-bold text-amber-300 drop-shadow-[0_0_10px_rgba(244,114,182,0.9)] animate-[floatUp_1s_ease-out_forwards]"
        >
          {h.symbol}
        </div>
      ))}

      {/* 舞台中央内容区 */}
      <div className="relative my-auto flex flex-col items-center justify-center py-2 z-10 w-full">
        <div className="text-[10px] font-mono-tech text-purple-300/70 tracking-widest mb-1 text-center">
          {mode === '3d'
            ? '✦ 横向拖动旋转 · 点击【头顶 / 脸颊 / 身体】触发互动 ✦'
            : '✦ 移动鼠标感受全息视差 · 点击【猫耳 / 脸颊 / 猫尾】触发互动 ✦'}
        </div>

        <div className="relative w-full h-72 sm:h-80 my-auto">
          {is3dActive && (
            <Suspense fallback={null}>
              <GeminiModelStage
                onStatusChange={handleStatus}
                onPart={onPart}
                mood={mood}
                reaction={reaction}
              />
            </Suspense>
          )}

          {showHoloOverlay && (
            <div
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                is3dActive ? 'pointer-events-none opacity-60' : ''
              }`}
            >
              <GeminiHoloCard
                form={is3dActive ? (forms[0] ?? activeForm) : activeForm}
                look={look}
                mood={mood}
                reaction={reaction}
                onPart={onPart}
                isHovering={isHovering}
                isLoadingOverlay={is3dActive}
              />

              {is3dActive && modelStatus === 'loading' && (
                <div className="absolute bottom-2 z-30 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 border border-purple-300/35 text-[11px] font-mono-tech text-purple-100 backdrop-blur-md">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                  <span>星核模型加载中…</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 底部快捷互动按钮栏 */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={(e) => onPart('head', e)}
            className="px-3 py-1 rounded-full bg-purple-500/20 hover:bg-purple-500/40 border border-purple-300/40 text-[11px] text-purple-100 transition cursor-pointer"
          >
            👋 摸摸头
          </button>
          <button
            onClick={(e) => onPart('face', e)}
            className="px-3 py-1 rounded-full bg-pink-500/20 hover:bg-pink-500/40 border border-pink-300/40 text-[11px] text-pink-100 transition cursor-pointer"
          >
            👈 戳戳脸
          </button>
          {mode === '3d' ? (
            <button
              onClick={(e) => onPart('body', e)}
              className="px-3 py-1 rounded-full bg-amber-400/20 hover:bg-amber-400/40 border border-amber-300/40 text-[11px] text-amber-100 transition cursor-pointer"
            >
              ✦ 拍拍斗篷
            </button>
          ) : (
            <button
              onClick={(e) => onPart('tail', e)}
              className="px-3 py-1 rounded-full bg-amber-400/20 hover:bg-amber-400/40 border border-amber-300/40 text-[11px] text-amber-100 transition cursor-pointer"
            >
              ⚡ 偷袭尾巴
            </button>
          )}
        </div>
      </div>

      {/* 底部实时傲娇语音台词气泡框 */}
      <div className="relative z-20 p-4 rounded-2xl bg-[#070512]/85 border border-purple-300/35 backdrop-blur-md">
        <div className="flex items-center justify-between text-[10px] font-mono-tech text-amber-300 mb-1">
          <span className="flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 animate-bounce" />
            <span>GEMINI-CHAN LIVE VOICE</span>
          </span>
          <span>MOOD: {mood.toUpperCase()}</span>
        </div>
        <p className="min-h-[3.25em] flex items-center text-xs sm:text-sm text-purple-100 leading-relaxed font-light">
          {dialogue}
        </p>
      </div>
    </div>
  );
}
