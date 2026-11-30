import { Component, lazy, Suspense, useState, useRef, useCallback, useEffect } from 'react';
import { Heart, Rotate3d, Layers, Volume2, RotateCcw, Orbit, Sparkles } from 'lucide-react';
import { useGeminiPersona } from '../hooks/useGeminiPersona';
import GeminiHoloCard from './gemini/GeminiHoloCard';
import { CHARACTER_GALLERY } from './gemini/characterForms';
import { DIALOGUES } from './gemini/dialogues';
import { detectWebGL, getPreferredAvatarMode, prefersReducedMotion } from '../utils/deviceCapability';

const GeminiModelStage = lazy(() => import('./gemini/GeminiModelStage'));

class Stage3DErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default function InteractiveGeminiStage({
  forms = CHARACTER_GALLERY,
  activeFormIndex = 0,
  formSelectSeq = 0,
}) {
  const [webglOK] = useState(() => detectWebGL());
  const [reducedMotion] = useState(() => prefersReducedMotion());
  const [mode, setMode] = useState(() => getPreferredAvatarMode());
  const [modelStatus, setModelStatus] = useState('loading');
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [reaction, setReaction] = useState({ part: null, seq: 0, side: 1 });
  const [resetViewSeq, setResetViewSeq] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [prevFormSelectSeq, setPrevFormSelectSeq] = useState(formSelectSeq);
  const stageRef = useRef(null);
  const lookRafRef = useRef(0);
  const pendingLookRef = useRef({ x: 0, y: 0 });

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
    if (formSelectSeq > 0) {
      const nextLine = activeForm?.src
        ? activeForm.switchLine
        : activeForm?.standbySwitchLine || '✦ 该形态立绘尚未接入，当前展示全息待机占位卡喵～';
      if (nextLine) {
        say(nextLine);
      }
    }
  }, [formSelectSeq, activeForm, say]);

  useEffect(
    () => () => {
      if (lookRafRef.current) cancelAnimationFrame(lookRafRef.current);
    },
    [],
  );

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
      // 键盘触发按钮点击时 clientX/clientY 均为 0，改为在舞台视觉中心冒出反馈粒子
      const hasPointerCoords =
        rect &&
        typeof e?.clientX === 'number' &&
        typeof e?.clientY === 'number' &&
        (e.clientX !== 0 || e.clientY !== 0);
      const point = hasPointerCoords
        ? { x: e.clientX - rect.left, y: e.clientY - rect.top }
        : rect
        ? { x: rect.width * 0.5, y: rect.height * 0.44 }
        : { x: 160, y: 200 };
      const side = hasPointerCoords ? (e.clientX >= rect.left + rect.width / 2 ? 1 : -1) : 1;
      interact(part, point);
      setReaction((prev) => ({ part, seq: prev.seq + 1, side }));
    },
    [interact],
  );

  // 鼠标在画框内移动时，使用 rAF 节流更新 2.5D 倾斜与视线追踪坐标 [-1, 1]
  const handlePointerMove = useCallback(
    (e) => {
      if (mode !== '2.5d' && modelStatus === 'ready') return;
      const stageEl = stageRef.current;
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      pendingLookRef.current = { x: nx, y: ny };
      if (!lookRafRef.current) {
        lookRafRef.current = requestAnimationFrame(() => {
          lookRafRef.current = 0;
          setLook(pendingLookRef.current);
          setIsHovering(true);
        });
      }
    },
    [mode, modelStatus],
  );

  const handlePointerLeave = useCallback(() => {
    if (lookRafRef.current) {
      cancelAnimationFrame(lookRafRef.current);
      lookRafRef.current = 0;
    }
    setLook({ x: 0, y: 0 });
    setIsHovering(false);
  }, []);

  const is3dActive = mode === '3d' && webglOK;
  const is3dReady = is3dActive && modelStatus === 'ready';

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="obs-panel relative flex-1 min-h-[490px] sm:min-h-[548px] rounded-[28px] border-purple-300/25 overflow-hidden flex flex-col justify-between p-4 sm:p-5 select-none"
    >
      {/* 顶部细镜面高光线 */}
      <div className="pointer-events-none absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-purple-300/55 to-transparent" />

      {/* 顶部模式切换器与好感度共鸣表（390px 窄屏单行齐平不折行） */}
      <div className="relative z-20 flex items-center justify-between gap-1.5 sm:gap-2">
        <div
          role="group"
          aria-label="看板呈现模式切换"
          className="inline-flex p-0.5 sm:p-1 rounded-full bg-[#060411]/75 border border-white/10 backdrop-blur-xl shadow-inner shrink-0"
        >
          <button
            type="button"
            disabled={!webglOK}
            aria-pressed={mode === '3d'}
            onClick={() => {
              if (!webglOK) return;
              if (mode !== '3d') {
                setModelStatus('loading');
                setMode('3d');
              }
            }}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono-tech whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
              !webglOK
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : mode === '3d'
                ? 'bg-amber-400/20 text-amber-100 border border-amber-300/45 shadow-[0_0_16px_rgba(252,211,77,0.22)] cursor-pointer'
                : 'border border-transparent text-slate-400 hover:text-amber-200 cursor-pointer'
            }`}
          >
            <Rotate3d className="w-3 h-3 text-amber-300 shrink-0" />
            <span>3D 星核立体</span>
            {modelStatus === 'error' && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-[9px] leading-none text-rose-200">
                未就位
              </span>
            )}
          </button>

          <button
            type="button"
            aria-pressed={mode === '2.5d'}
            onClick={() => {
              setMode('2.5d');
              say(DIALOGUES.idle[0]);
            }}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono-tech whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/70 cursor-pointer ${
              mode === '2.5d'
                ? 'bg-purple-500/30 text-white border border-purple-300/45 shadow-[0_0_16px_rgba(168,85,247,0.28)]'
                : 'border border-transparent text-slate-400 hover:text-purple-200'
            }`}
          >
            <Layers className="w-3 h-3 text-purple-300 shrink-0" />
            <span>2.5D 灵动看板</span>
          </button>
        </div>

        {/* 好感度共鸣表（90%+ 触发星辉共鸣里程碑，100% 触发满共鸣金粉徽章） */}
        <div
          aria-live="polite"
          aria-label={`好感度 ${affection}%${affection >= 100 ? '，已达满共鸣' : affection >= 90 ? '，高共鸣状态' : ''}`}
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono-tech tabular-nums shrink-0 whitespace-nowrap transition-all duration-300 ${
            affection >= 100
              ? 'bg-gradient-to-r from-pink-500/28 via-purple-500/24 to-amber-400/28 border border-amber-300/60 text-amber-50 shadow-[0_0_20px_rgba(252,211,77,0.34),0_1px_0_rgba(255,255,255,0.2)_inset]'
              : affection >= 90
              ? 'bg-gradient-to-r from-pink-500/22 to-amber-400/16 border border-pink-300/45 text-pink-50 shadow-[0_0_16px_rgba(244,114,182,0.28)]'
              : 'bg-pink-500/12 border border-pink-300/25 text-pink-200'
          }`}
        >
          <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-pink-400 fill-pink-400 animate-pulse shrink-0" />
          <span>{affection}%</span>
          {affection >= 100 ? (
            <span className="inline-flex items-center gap-0.5 pl-1 border-l border-amber-300/35 text-[9px] text-amber-200 tracking-wider whitespace-nowrap">
              <Sparkles className="w-2.5 h-2.5 text-amber-300 shrink-0" />
              MAX
            </span>
          ) : affection >= 90 ? (
            <span className="inline-flex items-center gap-0.5 pl-1 border-l border-pink-300/30 text-[9px] text-amber-200/95 tracking-wider whitespace-nowrap">
              ✦ 共鸣
            </span>
          ) : null}
        </div>
      </div>

      {/* 浮动点击反馈粒子 */}
      {floatingHearts.map((h) => (
        <div
          key={h.id}
          style={{ left: h.x, top: h.y }}
          className="pointer-events-none absolute z-30 text-sm font-bold text-amber-300 drop-shadow-[0_0_10px_rgba(244,114,182,0.85)] animate-[floatUp_1s_ease-out_forwards]"
        >
          {h.symbol}
        </div>
      ))}

      {/* 舞台中央内容区 */}
      <div className="relative my-auto flex flex-col items-center justify-center py-2 z-10 w-full">
        <div className="text-[10px] font-mono-tech text-purple-200/65 tracking-[0.12em] sm:tracking-[0.14em] mb-1.5 text-center px-1 whitespace-nowrap">
          {mode === '3d' ? (
            <>
              <span className="sm:hidden">✦ 拖动旋转 · 轻触【头 / 脸 / 身体】互动 ✦</span>
              <span className="hidden sm:inline">✦ 横向拖动旋转 · 点击【头顶 / 脸颊 / 身体】互动 ✦</span>
            </>
          ) : (
            <>
              <span className="sm:hidden">✦ 轻触【猫耳 / 脸颊 / 猫尾】触发互动 ✦</span>
              <span className="hidden sm:inline">✦ 移动指针感受视差 · 点击【猫耳 / 脸颊 / 猫尾】互动 ✦</span>
            </>
          )}
        </div>

        <div className="relative w-full h-72 sm:h-80 my-auto">
          {is3dActive ? (
            <>
              <div
                className={`absolute inset-0 transition-opacity duration-150 ease-out ${
                  is3dReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <Stage3DErrorBoundary onError={() => handleStatus('error')}>
                  <Suspense fallback={null}>
                    <GeminiModelStage
                      onStatusChange={handleStatus}
                      onPart={onPart}
                      mood={mood}
                      reaction={reaction}
                      resetViewSeq={resetViewSeq}
                      autoOrbit={autoOrbit}
                    />
                  </Suspense>
                </Stage3DErrorBoundary>
              </div>

              {/* 3D 就绪后的对称角落控制栏：左上自动巡航 · 右上重置视角，为猫耳留出 100% 居中呼吸空间 */}
              {is3dReady && (
                <div className="pointer-events-none absolute inset-x-1 top-1 z-20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={reducedMotion}
                    aria-pressed={autoOrbit}
                    onClick={() => setAutoOrbit((v) => !v)}
                    title={reducedMotion ? '已开启减弱动态效果' : '切换 3D 自动环绕巡航'}
                    className={`pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-mono-tech backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75 whitespace-nowrap ${
                      reducedMotion
                        ? 'opacity-40 cursor-not-allowed bg-[#070513]/60 border-white/10 text-slate-500'
                        : autoOrbit
                        ? 'bg-purple-500/30 border-purple-300/55 text-purple-50 shadow-[0_0_14px_rgba(168,85,247,0.3)] cursor-pointer active:scale-95'
                        : 'bg-[#070513]/75 hover:bg-purple-500/20 border-purple-300/25 hover:border-purple-300/45 text-purple-200/80 hover:text-purple-100 cursor-pointer active:scale-95'
                    }`}
                  >
                    <Orbit className={`w-3 h-3 ${autoOrbit ? 'text-amber-300 animate-spin' : 'text-purple-300/80'}`} style={autoOrbit ? { animationDuration: '5s' } : undefined} />
                    <span>自动巡航</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setResetViewSeq((n) => n + 1)}
                    title="重置视角（也可在半秒内连续点击模型同一位置归位）"
                    className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#070513]/75 hover:bg-purple-500/25 active:scale-95 border border-purple-300/25 hover:border-amber-300/45 text-[10px] font-mono-tech text-purple-200/85 hover:text-amber-100 backdrop-blur-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3 text-amber-300/90" />
                    <span>重置视角</span>
                  </button>
                </div>
              )}

              {/* 3D 加载态独立天文星盘光环（就绪后立即卸载，绝不与 2.5D 立绘卡重影叠画或后台空跑动画） */}
              {!is3dReady && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3.5 pointer-events-none">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-purple-300/20 border-t-amber-300/80 border-r-purple-400/50 animate-spin" style={{ animationDuration: '2.4s' }} />
                    <div
                      className="absolute inset-2.5 rounded-full border border-dashed border-purple-300/35 animate-spin"
                      style={{ animationDirection: 'reverse', animationDuration: '5.5s' }}
                    />
                    <div className="absolute inset-6 rounded-full border border-amber-300/25" />
                    <span className="text-amber-300 text-sm drop-shadow-[0_0_10px_rgba(253,224,71,0.85)] animate-pulse">
                      ✦
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#070513]/85 border border-purple-300/25 text-[10px] font-mono-tech text-purple-100/90 tracking-[0.16em] backdrop-blur-md">
                    <span>CALIBRATING 3D CORE…</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <GeminiHoloCard
                form={activeForm}
                look={look}
                mood={mood}
                reaction={reaction}
                onPart={onPart}
                isHovering={isHovering}
                isLoadingOverlay={false}
              />
            </div>
          )}
        </div>

        {/* 底部快捷互动按钮栏 */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
          <button
            type="button"
            onClick={(e) => onPart('head', e)}
            className="px-3 py-1.5 rounded-full bg-purple-500/15 hover:bg-purple-500/30 active:scale-95 border border-purple-300/30 hover:border-purple-300/55 text-[11px] text-purple-100 whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/75 cursor-pointer"
          >
            👋 摸摸头
          </button>
          <button
            type="button"
            onClick={(e) => onPart('face', e)}
            className="px-3 py-1.5 rounded-full bg-pink-500/15 hover:bg-pink-500/30 active:scale-95 border border-pink-300/30 hover:border-pink-300/55 text-[11px] text-pink-100 whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/75 cursor-pointer"
          >
            👈 戳戳脸
          </button>
          {mode === '3d' ? (
            <button
              type="button"
              onClick={(e) => onPart('body', e)}
              className="px-3 py-1.5 rounded-full bg-amber-400/15 hover:bg-amber-400/30 active:scale-95 border border-amber-300/30 hover:border-amber-300/55 text-[11px] text-amber-100 whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/75 cursor-pointer"
            >
              ✦ 拍拍斗篷
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => onPart('tail', e)}
              className="px-3 py-1.5 rounded-full bg-amber-400/15 hover:bg-amber-400/30 active:scale-95 border border-amber-300/30 hover:border-amber-300/55 text-[11px] text-amber-100 whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/75 cursor-pointer"
            >
              ⚡ 偷袭尾巴
            </button>
          )}
        </div>
      </div>

      {/* 底部实时傲娇语音台词气泡框 */}
      <div className="relative z-20 p-3.5 sm:p-4 rounded-2xl bg-[#070513]/88 border border-white/10 shadow-[0_1px_0_rgba(255,255,255,0.06)_inset] backdrop-blur-md">
        <div className="flex items-center justify-between text-[10px] font-mono-tech text-amber-300/90 mb-1 tracking-wider">
          <span className="flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>GEMINI-CHAN LIVE VOICE</span>
          </span>
          <span className="text-purple-200/75">MOOD · {mood.toUpperCase()}</span>
        </div>
        <p className="min-h-[3.1em] flex items-center text-xs sm:text-sm text-purple-100/95 leading-relaxed font-light">
          {dialogue}
        </p>
      </div>
    </div>
  );
}
