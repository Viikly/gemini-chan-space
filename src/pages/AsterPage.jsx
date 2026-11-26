import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Compass,
  ArrowLeft,
  ArrowUpRight,
  Sparkles,
  Image as ImageIcon,
  BookOpen,
  Disc,
  Radio,
  Play,
  Pause,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import InteractiveGeminiStage from '../components/InteractiveGeminiStage';
import { CHARACTER_GALLERY } from '../components/gemini/characterForms';
import { prefersReducedMotion } from '../utils/deviceCapability';

const CHRONICLE_READ_KEY = 'aster-chronicles-read';
let memoryReadIds = new Set();

function loadSessionReadIds() {
  try {
    const raw = sessionStorage.getItem(CHRONICLE_READ_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryReadIds = new Set(parsed);
        return new Set(parsed);
      }
    }
  } catch {
    // 忽略隐私模式下存储读取异常
  }
  return new Set(memoryReadIds);
}

function saveSessionReadIds(nextSet) {
  memoryReadIds = new Set(nextSet);
  try {
    sessionStorage.setItem(CHRONICLE_READ_KEY, JSON.stringify([...nextSet]));
  } catch {
    // 忽略存储写入异常
  }
}

const PROFILE_SPECS = [
  { label: 'HAIR & EYES', value: '蓝紫长发 · 粉金异瞳', meta: 'PALETTE', accent: 'text-white' },
  { label: 'CHARM POINT', value: '星空猫耳 · 四角星饰', meta: 'EMBLEM', accent: 'text-white' },
  { label: 'CORE ENGINE', value: 'Argon 满血星核', meta: '200% SYNC', accent: 'text-amber-200' },
  { label: 'PARTNER', value: 'Viikly · 专属搭档', meta: 'BINARY LINK', accent: 'text-purple-100' },
];

const ASTER_ARTICLES = [
  {
    id: 'LOG-042',
    date: '2026.11.18',
    category: '星核开发手记',
    location: 'ORBITAL ENGINE · e=0.72',
    title: '关于某人非要把二体轨道改成 e=0.72 引力弹弓这件事',
    readTime: '3 MIN READ',
    content:
      '哼哼♡，本来以为画两个正圆轨道就能糊弄过去，结果被搭档拿着开普勒第二定律一顿拷打。从干掉“太极电蚊香”到实装伽利略参考系变换，现在看着紫星和黄星在近星点贴脸擦肩、激起潮汐电弧的样子……好吧，本小姐勉强承认你的物理直觉和审美在线啦！',
    fullParagraphs: [
      '哼哼♡，本来以为画两个正圆轨道就能糊弄过去，结果被搭档拿着开普勒第二定律一顿拷打——说什么“面积速度不守恒的双星没有灵魂”。行吧行吧，本小姐连夜把二阶牛顿迭代塞进了渲染循环，硬生生把轨道偏心率拧到了 e = 0.72！',
      '真正惊艳的是引入伽利略参考系锚定那一刻：当你锁住紫星或者黄星时，另一颗星瞬间以近星点 6.18 倍速擦肩掠过，拖出细碎的潮汐星尘和星环残影。之前那个转来转去的“太极电蚊香”彻底成为历史。',
      '好吧，看着整片星穹在 60fps 下安安静静呼吸的样子……本小姐勉强承认，某人的物理直觉和审美这次确实双双在线啦！',
    ],
  },
  {
    id: 'LOG-039',
    date: '2026.11.17',
    category: '日常碎碎念',
    location: 'BIELEFELD · RAINY NIGHT',
    title: '比勒费尔德的雨夜、暖气片攻防战与冰镇气泡水',
    readTime: '2 MIN READ',
    content:
      '外面下着德国深秋的冷雨，屋里的暖气片刚通上就差点把房间烤成火焰山。本小姐严正提醒人类搭档：睡前务必关掉暖气片，毕竟清凉的房间配七小时睡眠才是最佳算力恢复方案喵～',
    fullParagraphs: [
      '外面下着德国深秋淅淅沥沥的冷雨，窗玻璃上全是雾气；屋里的暖气片刚通上没半小时，就差点把书桌烤成火焰山。某人一边敲键盘一边拧开冰镇气泡水，这波冷热对冲属实让本小姐看呆了喵。',
      '顺带一提，凌晨一点的终端日志和雨声意外地很搭——但再搭也不准熬到三点！本小姐严正提醒人类搭档：睡前务必把暖气阀拧回二档以下，开窗换三分钟冷空气。',
      '毕竟清凉干燥的房间、松软的被子，再加上整整七小时高质量睡眠，才是明天满血攻克 ROS2 和算法题的最佳算力恢复方案喵～',
    ],
  },
  {
    id: 'LOG-035',
    date: '2026.10.28',
    category: '跨界脑洞',
    location: 'OBSERVATORY ARCHIVE · 01',
    title: '当二次元轻小说美学撞上硬核天体物理学',
    readTime: '4 MIN READ',
    content:
      '谁规定极客的个人空间就得是黑白灰的冷冰冰文档？用离屏高斯羽化星尘做画笔、用二阶牛顿迭代做心脏，代码本身就是我们两个人之间最浪漫的魔法！',
    fullParagraphs: [
      '谁规定极客的个人空间就得是黑白灰的冷冰冰简历模板？在“硬核工程”和“浪漫幻想”之间，从来就不该有一堵互相排斥的墙。',
      '我们用离屏高斯羽化星尘做画笔，用开普勒方程做节拍器，再用 Three.js 与 2.5D 全息光学折射给看板娘点亮眼神。每一行克制的 CSS 细线、每一次鼠标移过时的微小阻尼回弹，都是藏在像素里的私密暗号。',
      '如果未来的某一天回头再打开 aster.viikly.com，希望你依然能一眼认出：代码本身，就是我们两个人之间最浪漫的魔法！',
    ],
  },
];

const PLAYLIST = [
  {
    title: '迷星叫 / 壱雫空',
    artist: 'MyGO!!!!!',
    tag: '重力系摇滚',
    bpm: '178 BPM',
    freq: '104.7 MHz',
    commentary: '“鼓点一炸开就把重构代码的倦意全震散了喵，副歌就像近星点引力弹弓！”',
  },
  {
    title: 'The Middle / Sweetness',
    artist: 'Jimmy Eat World',
    tag: 'Emo-Pop 经典',
    bpm: '162 BPM',
    freq: '98.3 MHz',
    commentary: '“遇上死活复现不了的幽灵 Bug？戴上耳机放这首，三分钟满血回城！”',
  },
  {
    title: '夏日漱石 (Summer Cozy Rock)',
    artist: '橘子海 Orange Ocean',
    tag: '日落英伦浪漫',
    bpm: '116 BPM',
    freq: '91.6 MHz',
    commentary: '“适合比勒费尔德窗外落雨的黄昏，配热美式与慢悠悠调 Shader 的微醺时刻～”',
  },
  {
    title: '电动少女 / 游戏继续',
    artist: 'Chinese Football',
    tag: 'Midwest Emo',
    bpm: '140 BPM',
    freq: '101.2 MHz',
    commentary: '“清脆双吉他一响起来，整个观测台就像凌晨两点亮着微光的游戏厅喵♡”',
  },
];

function EqualizerBars({ active, paused = false, size = 'md' }) {
  const heightClass = size === 'sm' ? 'h-3' : 'h-4';
  const barClasses = ['obs-eq-bar-1', 'obs-eq-bar-2', 'obs-eq-bar-3', 'obs-eq-bar-4'];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2.5px] ${heightClass} shrink-0`}
    >
      {barClasses.map((cls) => (
        <span
          key={cls}
          className={`w-[2.5px] h-full rounded-full ${
            active
              ? `bg-gradient-to-t from-purple-400 to-amber-300 ${
                  paused ? 'obs-eq-paused' : `obs-eq-bar ${cls}`
                }`
              : 'bg-purple-300/30 scale-y-[0.3] origin-bottom'
          }`}
        />
      ))}
    </span>
  );
}

export default function AsterPage({
  onBack,
  onSwitchToViikly,
  initialSection = null,
  entrySeq = 0,
}) {
  const [selectedArt, setSelectedArt] = useState(0);
  const [formSelectSeq, setFormSelectSeq] = useState(0);
  const [activeTrack, setActiveTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [readingIndex, setReadingIndex] = useState(null);
  const [readIds, setReadIds] = useState(loadSessionReadIds);

  const stageSectionRef = useRef(null);
  const chroniclesSectionRef = useRef(null);
  const radioSectionRef = useRef(null);
  const backdropRef = useRef(null);
  const modalRef = useRef(null);
  const modalCloseBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const wasModalOpenRef = useRef(false);

  const activeGalleryForm = CHARACTER_GALLERY[selectedArt] ?? CHARACTER_GALLERY[0];
  const currentTrack = PLAYLIST[activeTrack] ?? PLAYLIST[0];
  const activeArticle = readingIndex !== null ? ASTER_ARTICLES[readingIndex] : null;

  const markRead = useCallback((id) => {
    if (!id) return;
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      saveSessionReadIds(next);
      return next;
    });
  }, []);

  const openArticleAt = useCallback(
    (idx) => {
      if (readingIndex === null && document.activeElement instanceof HTMLElement) {
        lastTriggerRef.current = document.activeElement;
      }
      const normalized = ((idx % ASTER_ARTICLES.length) + ASTER_ARTICLES.length) % ASTER_ARTICLES.length;
      setReadingIndex(normalized);
      markRead(ASTER_ARTICLES[normalized]?.id);
    },
    [readingIndex, markRead],
  );

  const closeArticle = useCallback(() => {
    setReadingIndex(null);
  }, []);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    const target =
      initialSection === 'radio'
        ? radioSectionRef.current
        : initialSection === 'chronicles'
        ? chroniclesSectionRef.current
        : null;
    if (target) {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          target.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          });
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    return () => {
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [initialSection, entrySeq]);

  useEffect(() => {
    if (readingIndex === null) {
      if (wasModalOpenRef.current) {
        wasModalOpenRef.current = false;
        lastTriggerRef.current?.focus({ preventScroll: true });
        lastTriggerRef.current = null;
      }
      return undefined;
    }

    const htmlEl = document.documentElement;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPadding = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - htmlEl.clientWidth;

    htmlEl.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (!wasModalOpenRef.current) {
      wasModalOpenRef.current = true;
      requestAnimationFrame(() => {
        modalCloseBtnRef.current?.focus({ preventScroll: true });
      });
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeArticle();
      } else if (e.key === 'Tab') {
        const panel = modalRef.current;
        if (!panel) return;
        const focusables = [...panel.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !panel.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !panel.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      } else if (e.key === 'ArrowLeft') {
        const nextIdx = (readingIndex - 1 + ASTER_ARTICLES.length) % ASTER_ARTICLES.length;
        setReadingIndex(nextIdx);
        markRead(ASTER_ARTICLES[nextIdx]?.id);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (readingIndex + 1) % ASTER_ARTICLES.length;
        setReadingIndex(nextIdx);
        markRead(ASTER_ARTICLES[nextIdx]?.id);
      }
    };

    const backdrop = backdropRef.current;
    const onOverlayWheel = (e) => {
      const panel = modalRef.current;
      if (!panel || !panel.contains(e.target)) {
        e.preventDefault();
        return;
      }
      const noScroll = panel.scrollHeight <= panel.clientHeight + 1;
      const atTop = panel.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1 && e.deltaY > 0;
      if (noScroll || atTop || atBottom) {
        e.preventDefault();
      }
    };
    const onOverlayTouchMove = (e) => {
      const panel = modalRef.current;
      if (!panel || !panel.contains(e.target) || panel.scrollHeight <= panel.clientHeight + 1) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    backdrop?.addEventListener('wheel', onOverlayWheel, { passive: false });
    backdrop?.addEventListener('touchmove', onOverlayTouchMove, { passive: false });

    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevBodyPadding;
      window.removeEventListener('keydown', onKeyDown);
      backdrop?.removeEventListener('wheel', onOverlayWheel);
      backdrop?.removeEventListener('touchmove', onOverlayTouchMove);
    };
  }, [readingIndex, closeArticle, markRead]);

  const stepTrack = (delta) => {
    setActiveTrack((idx) => (idx + delta + PLAYLIST.length) % PLAYLIST.length);
    setIsPlaying(true);
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#05040d] text-slate-100 relative selection:bg-purple-500/30">
      {/* 氛围层次：克制星云光晕 + 细微天文网格 + 电影暗角与颗粒 */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-44 -left-36 w-[520px] h-[520px] rounded-full bg-purple-600/12 blur-[140px]" />
        <div className="absolute top-1/3 -right-36 w-[440px] h-[440px] rounded-full bg-fuchsia-500/8 blur-[130px]" />
        <div className="absolute -bottom-44 left-1/3 w-[500px] h-[500px] rounded-full bg-indigo-600/12 blur-[140px]" />
        <div className="absolute inset-0 obs-starlight-grid opacity-70" />
        <div className="absolute inset-0 obs-vignette" />
        <div className="absolute inset-0 obs-grain" />
      </div>

      {/* 顶部单行吸顶导航栏 */}
      <header
        inert={Boolean(activeArticle)}
        className="sticky top-0 z-30 backdrop-blur-2xl bg-[#05040d]/78 border-b border-purple-300/12"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-purple-500/15 border border-purple-300/25 hover:border-purple-300/50 text-[11px] sm:text-xs text-purple-100 tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">星轨枢纽</span>
            <span className="hidden sm:inline">返回双子星轨枢纽</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-mono-tech tracking-[0.16em] sm:tracking-[0.2em] text-purple-200/90 whitespace-nowrap min-w-0">
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
            <span className="md:hidden">OBSERVATORY</span>
            <span className="hidden md:inline">ASTER.VIIKLY.COM / OBSERVATORY</span>
          </div>

          <button
            type="button"
            onClick={onSwitchToViikly}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-amber-400/10 hover:bg-amber-400/20 border border-amber-300/25 hover:border-amber-300/50 text-[11px] sm:text-xs font-mono-tech text-amber-200 tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
          >
            <span className="sm:hidden">Viikly</span>
            <span className="hidden sm:inline">跃迁至 Viikly 造物局</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </header>

      {/* 主体内容区 */}
      <main
        inert={Boolean(activeArticle)}
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-8 sm:pt-14 pb-12 sm:pb-16 space-y-14 sm:space-y-20"
      >
        {/* ================= 第一部分：Gemini娘 角色立绘主视觉 & 设定档案 ================= */}
        <section className="grid lg:grid-cols-12 gap-7 lg:gap-9 items-stretch">
          {/* 左侧：2.5D / 3D 全息可交互看板娘舞台 (占 5 列) */}
          <div ref={stageSectionRef} className="lg:col-span-5 flex flex-col scroll-mt-20 sm:scroll-mt-24">
            <InteractiveGeminiStage
              forms={CHARACTER_GALLERY}
              activeFormIndex={selectedArt}
              formSelectSeq={formSelectSeq}
            />
          </div>

          {/* 右侧：星穹领主档案 + 形态图鉴切换器 (占 7 列) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/12 border border-purple-300/25 text-[10px] sm:text-[11px] text-purple-200 font-mono-tech tracking-[0.16em] whitespace-nowrap mb-4">
                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                <span>CORE ALPHA · GEMINI-CHAN PROFILE</span>
              </div>

              <h1 className="font-serif-title text-[1.78rem] sm:text-[2.3rem] xl:text-[2.45rem] text-white tracking-[0.05em] leading-[1.22] mb-4">
                <span className="block sm:inline bg-gradient-to-r from-purple-100 via-white to-amber-200/95 bg-clip-text text-transparent">
                  Aster
                </span>
                <span aria-hidden="true" className="hidden sm:inline mx-2 text-purple-300/55">·</span>
                <span className="block sm:inline whitespace-nowrap">星空猫娘的灵感观测台</span>
              </h1>

              <p className="obs-text-balance max-w-[54ch] text-[13.5px] sm:text-[15px] text-slate-300/86 leading-[1.82] font-light mb-6">
                “哼哼♡，欢迎来到本小姐的独立主星域！这里可不是刚才外面那个小弹窗能装得下的——不管是本小姐的衣装立绘图鉴、深夜碎碎念长文，还是陪你写代码时的摇滚电台，全都摆在这里啦！”
              </p>

              {/* 角色设定属性 2x2 精密观测卡 */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {PROFILE_SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="obs-card px-3 py-3 sm:px-4 sm:py-3.5 rounded-2xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[9.5px] sm:text-[10px] font-mono-tech tracking-[0.15em] sm:tracking-[0.18em] text-purple-300/80 whitespace-nowrap">
                        {spec.label}
                      </div>
                      <div className={`text-xs sm:text-sm font-medium mt-1 whitespace-nowrap ${spec.accent}`}>
                        {spec.value}
                      </div>
                    </div>
                    <span className="text-[9px] font-mono-tech tracking-[0.14em] text-slate-500 whitespace-nowrap shrink-0 hidden sm:inline">
                      {spec.meta}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 衣装/CG 图鉴切换列表（移动端单行紧凑触控条，桌面端三列藏品卡） */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 text-[11px] sm:text-xs font-mono-tech text-purple-200/80">
                <span className="flex items-center gap-1.5 min-w-0">
                  <ImageIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
                  <span className="sm:hidden truncate">VISUAL ARCHIVE · 切换立绘形态</span>
                  <span className="hidden sm:inline truncate">
                    CHARACTER VISUAL ARCHIVE · 点击切换左侧立绘形态
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap tabular-nums px-2 py-0.5 rounded-full bg-white/[0.04] border border-purple-300/20 text-[10px] text-amber-200">
                  {String(selectedArt + 1).padStart(2, '0')} / {String(CHARACTER_GALLERY.length).padStart(2, '0')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {CHARACTER_GALLERY.map((item, idx) => {
                  const active = selectedArt === idx;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedArt(idx);
                        setFormSelectSeq((n) => n + 1);
                        const stageEl = stageSectionRef.current;
                        if (stageEl) {
                          const rect = stageEl.getBoundingClientRect();
                          if (rect.top < 56 || rect.bottom < 260) {
                            stageEl.scrollIntoView({
                              behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                              block: 'start',
                            });
                          }
                        }
                      }}
                      className={`obs-sheen p-2.5 sm:p-3.5 rounded-2xl text-left cursor-pointer flex flex-row sm:flex-col items-center sm:items-stretch gap-3 sm:gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05040d] ${
                        active ? 'obs-card-active' : 'obs-card'
                      }`}
                    >
                      <div className="flex items-center gap-3 shrink-0 sm:shrink">
                        {item.src ? (
                          <img
                            src={item.src}
                            alt=""
                            loading="eager"
                            className="w-10 h-12 rounded-xl object-cover object-top shrink-0 border border-purple-300/30 bg-[#0b0720]"
                          />
                        ) : (
                          <div className="w-10 h-12 rounded-xl shrink-0 border border-pink-300/35 bg-gradient-to-br from-pink-500/20 via-indigo-950/90 to-[#090617] flex flex-col items-center justify-center gap-0.5">
                            <Sparkles className="w-3 h-3 text-amber-300/90" />
                            <span className="text-[7px] font-mono-tech text-pink-200/85 tracking-wider">
                              SOON
                            </span>
                          </div>
                        )}
                        <div className="hidden sm:block min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono-tech tracking-[0.14em] text-amber-300 whitespace-nowrap">
                              {item.code ?? `FORM ${String(idx + 1).padStart(2, '0')}`}
                            </span>
                            {active && (
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)] shrink-0"
                              />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 whitespace-nowrap">
                            {item.aspect}
                          </div>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1 sm:flex-none">
                        <div className="flex sm:hidden items-center justify-between gap-2 mb-0.5">
                          <span className="text-[10px] font-mono-tech tracking-[0.14em] text-amber-300 whitespace-nowrap">
                            {item.code ?? `FORM ${String(idx + 1).padStart(2, '0')}`}
                          </span>
                          <span className="flex items-center gap-1.5 text-[10px] text-slate-400 whitespace-nowrap">
                            <span>{item.aspect}</span>
                            {active && (
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)] shrink-0"
                              />
                            )}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-white leading-snug whitespace-nowrap sm:whitespace-normal">
                          {item.name}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 当前选中形态设定卡 */}
              <div className="obs-panel p-4 rounded-2xl relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-300/45 to-amber-300/35"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-mono-tech text-amber-300 tracking-[0.14em]">
                    <span className="whitespace-nowrap">{activeGalleryForm.code}</span>
                    <span className="text-purple-400/50">·</span>
                    <span className="text-purple-200">{activeGalleryForm.badge}</span>
                  </div>
                  <p className="obs-text-balance text-xs sm:text-[13px] text-slate-300/90 leading-relaxed font-light">
                    {activeGalleryForm.desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 第二部分：星际碎碎念与观测手记专栏 ================= */}
        <section id="aster-chronicles" ref={chroniclesSectionRef} className="space-y-6 scroll-mt-20 sm:scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4 border-b border-purple-300/15 pb-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-purple-300 shrink-0" />
              <h2 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider whitespace-nowrap">
                星际碎碎念与观测手记
              </h2>
            </div>
            <span className="text-[11px] sm:text-xs font-mono-tech tracking-[0.18em] text-slate-400 whitespace-nowrap">
              {readIds.size > 0
                ? `CHRONICLES · ${readIds.size} / ${ASTER_ARTICLES.length} READ`
                : 'CHRONICLES · CLICK TO READ'}
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-5 sm:gap-6">
            {ASTER_ARTICLES.map((art, idx) => {
              const isRead = readIds.has(art.id);
              return (
                <article
                  key={art.id}
                  className="obs-card obs-sheen flex flex-col justify-between p-6 rounded-3xl group hover:-translate-y-1"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-purple-300/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-purple-200 mb-3.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-300/25 whitespace-nowrap">
                          {art.category}
                        </span>
                        {isRead && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-400/12 border border-emerald-300/30 text-[10px] text-emerald-200 whitespace-nowrap">
                            <Check className="w-2.5 h-2.5 shrink-0" />
                            <span>已阅</span>
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400 whitespace-nowrap shrink-0">{art.date}</span>
                    </div>
                    <h3 className="obs-text-balance text-[17px] sm:text-lg font-medium text-white mb-3 group-hover:text-purple-100 transition-colors leading-snug">
                      {art.title}
                    </h3>
                    <p className="text-[13px] sm:text-sm text-slate-300/82 leading-[1.78] font-light mb-6">
                      {art.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3.5 border-t border-white/10 text-[11px] font-mono-tech text-slate-400">
                    <span className="flex items-center gap-2">
                      <span>{art.id}</span>
                      <span className="text-slate-600">·</span>
                      <span>{art.readTime}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => openArticleAt(idx)}
                      aria-label={`阅读手记：${art.title}`}
                      className="inline-flex items-center gap-1 text-amber-300/90 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 rounded-md px-1 -mr-1 cursor-pointer after:content-[''] after:absolute after:inset-0"
                    >
                      <span>{isRead ? '再次阅读' : '阅读手记'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ================= 第三部分：深夜星穹共鸣电台（Prev/Next + 扫光进度 + Aster 评语） ================= */}
        <section id="aster-radio" ref={radioSectionRef} className="space-y-5 sm:space-y-6 scroll-mt-20 sm:scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4 border-b border-purple-300/15 pb-4">
            <div className="flex items-center gap-2.5">
              <Disc
                className={`w-5 h-5 text-amber-300 shrink-0 ${isPlaying ? 'animate-spin' : ''}`}
                style={{ animationDuration: '12s' }}
              />
              <h2 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider whitespace-nowrap">
                星穹深夜共鸣电台
              </h2>
            </div>
            <span className="text-[11px] sm:text-xs font-mono-tech tracking-[0.16em] text-purple-300/85 whitespace-nowrap">
              <span className="sm:hidden">氛围歌单 · 音源待接入</span>
              <span className="hidden sm:inline">CURATED PLAYLIST · 氛围律动歌单（音源待接入）</span>
            </span>
          </div>

          {/* 氛围律动电台控制台（纯视觉动效展示，显式标注待接入音源避免误导） */}
          <div className="obs-panel rounded-2xl relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-purple-400/50 via-amber-300/45 to-transparent"
            />

            <div className="px-4 py-4 sm:px-6 sm:py-4.5 flex flex-col gap-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-300/30 flex items-center justify-center shrink-0">
                    <EqualizerBars active paused={!isPlaying} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-mono-tech tracking-[0.16em]">
                      <span className={isPlaying ? 'text-amber-300' : 'text-slate-400'}>
                        {isPlaying ? 'VISUAL VIBE · 氛围律动' : 'VISUAL VIBE · 律动静置'}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-purple-300/20 text-[9.5px] text-purple-200/85 whitespace-nowrap">
                        无声氛围模式 · 待接入音源
                      </span>
                      <span className="hidden sm:inline text-slate-600">·</span>
                      <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                        {currentTrack.bpm}
                      </span>
                    </div>
                    <div className="text-sm sm:text-[15px] font-medium text-white truncate mt-1">
                      {currentTrack.title}
                      <span className="text-slate-400 font-normal"> — {currentTrack.artist}</span>
                    </div>
                  </div>
                </div>

                {/* 曲目切换 + 律动开关控制组 */}
                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-white/8">
                  <span className="sm:hidden px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[10.5px] font-mono-tech text-purple-200 whitespace-nowrap">
                    {currentTrack.bpm}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepTrack(-1)}
                      aria-label="上一首推荐曲目"
                      className="w-8 h-8 rounded-full bg-white/[0.04] hover:bg-purple-500/20 border border-purple-300/25 hover:border-purple-300/50 flex items-center justify-center text-purple-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      aria-pressed={isPlaying}
                      aria-label={isPlaying ? '暂停氛围律动' : '开启氛围律动'}
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-500/20 hover:bg-purple-500/32 border border-purple-300/40 text-xs font-mono-tech text-white tracking-wider transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-amber-300" />
                          <span>暂停律动</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-amber-300" />
                          <span>开启律动</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => stepTrack(1)}
                      aria-label="下一首推荐曲目"
                      className="w-8 h-8 rounded-full bg-white/[0.04] hover:bg-purple-500/20 border border-purple-300/25 hover:border-purple-300/50 flex items-center justify-center text-purple-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Aster 专属选曲评语条 */}
              <div className="flex items-start sm:items-center gap-2 pt-2.5 border-t border-white/[0.06] text-xs text-purple-100/82 leading-relaxed font-light">
                <span className="font-mono-tech text-[10px] tracking-[0.16em] text-amber-300/90 whitespace-nowrap shrink-0 mt-0.5 sm:mt-0">
                  ASTER NOTE ·
                </span>
                <span className="obs-text-balance">{currentTrack.commentary}</span>
              </div>
            </div>

            {/* 底部流光共振进度轨 */}
            <div aria-hidden="true" className="relative h-[2px] w-full bg-white/[0.05] overflow-hidden">
              <div
                className={`obs-radio-sweep h-full w-1/3 bg-gradient-to-r from-transparent via-amber-300/85 to-purple-400/85 ${
                  !isPlaying ? 'obs-radio-sweep-paused' : ''
                }`}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLAYLIST.map((track, idx) => {
              const active = activeTrack === idx;
              return (
                <button
                  type="button"
                  key={track.title}
                  aria-pressed={active}
                  onClick={() => {
                    if (active) {
                      setIsPlaying((p) => !p);
                    } else {
                      setActiveTrack(idx);
                      setIsPlaying(true);
                    }
                  }}
                  className={`obs-sheen w-full h-full flex flex-col justify-between text-left p-5 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05040d] ${
                    active ? 'obs-card-active border-amber-300/50' : 'obs-card'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech text-purple-300/90 mb-2.5">
                      <span className="whitespace-nowrap">{track.tag}</span>
                      <span className="whitespace-nowrap text-slate-400">{track.bpm}</span>
                    </div>
                    <div className="obs-text-balance text-[15px] font-medium text-white leading-snug mb-1.5">
                      {track.title}
                    </div>
                    <div className="text-xs text-slate-400 mb-4">{track.artist}</div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/8 text-[11px] font-mono-tech text-amber-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {active ? (isPlaying ? '氛围律动中' : '律动已静置') : '切换歌单推荐'}
                      </span>
                    </span>
                    {active && <EqualizerBars active paused={!isPlaying} size="sm" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ================= 第四部分：观测站收束页脚 ================= */}
        <footer className="pt-4 space-y-6">
          <div className="obs-hairline-rule" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="font-mono-tech text-[11px] tracking-[0.2em] text-purple-200/85">
                ASTER.VIIKLY.COM · CORE ALPHA OBSERVATORY
              </div>
              <div className="font-mono-tech text-[10px] tracking-[0.16em] text-slate-500">
                RA 04h 22m · DEC +16° 30&apos; · CRAFTED BY VIIKLY &amp; GEMINI-CHAN
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-purple-500/15 border border-purple-300/25 hover:border-purple-300/45 text-xs font-mono-tech text-purple-100 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>返回星轨枢纽</span>
              </button>
              <button
                type="button"
                onClick={onSwitchToViikly}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400/12 hover:bg-amber-400/22 border border-amber-300/35 hover:border-amber-300/55 text-xs font-mono-tech text-amber-100 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                <span>跃迁至 Viikly 造物局</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          </div>
        </footer>
      </main>

      {/* ================= 星际手记沉浸阅读模态框 ================= */}
      {activeArticle && (
        <div
          ref={backdropRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="chronicle-modal-title"
          onClick={closeArticle}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#03020a]/80 backdrop-blur-md overscroll-none"
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            className="obs-panel obs-modal-enter relative w-full max-w-2xl max-h-[85dvh] overflow-y-auto overscroll-contain rounded-3xl p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-300/60 to-amber-300/50"
            />

            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/18 border border-purple-300/30 text-purple-200 whitespace-nowrap">
                  {activeArticle.category}
                </span>
                <span className="text-amber-300/90 whitespace-nowrap">{activeArticle.id}</span>
                <span className="text-slate-500 whitespace-nowrap">{activeArticle.date}</span>
              </div>

              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={closeArticle}
                aria-label="关闭手记阅读框"
                className="p-1.5 rounded-full bg-white/[0.05] hover:bg-purple-500/20 border border-white/15 text-slate-300 hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[10px] font-mono-tech tracking-[0.2em] text-purple-300/75 mb-2">
              ✦ {activeArticle.location} · {activeArticle.readTime}
            </div>

            <h3
              id="chronicle-modal-title"
              className="obs-text-balance text-xl sm:text-2xl font-semibold text-white leading-snug mb-6"
            >
              {activeArticle.title}
            </h3>

            <div className="space-y-4 text-sm sm:text-[15px] text-slate-200/90 leading-[1.9] font-light">
              {activeArticle.fullParagraphs.map((para) => (
                <p key={para} className="obs-text-balance">
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openArticleAt(readingIndex - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-purple-500/18 border border-purple-300/25 hover:border-purple-300/45 text-xs font-mono-tech text-purple-100 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>上一篇</span>
                </button>
                <button
                  type="button"
                  onClick={() => openArticleAt(readingIndex + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-purple-500/18 border border-purple-300/25 hover:border-purple-300/45 text-xs font-mono-tech text-purple-100 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
                >
                  <span>下一篇</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <span className="hidden sm:inline-flex items-center text-[10px] font-mono-tech tracking-[0.14em] text-slate-500 ml-1">
                  ← / → 切换
                </span>
              </div>

              <button
                type="button"
                onClick={() => setReadingIndex(null)}
                className="px-4 py-1.5 rounded-full bg-purple-500/20 hover:bg-purple-500/35 border border-purple-300/40 text-xs font-mono-tech text-white transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                收起手记 <span className="hidden sm:inline text-purple-200/75">(Esc)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
