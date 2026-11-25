import { useState, useEffect } from 'react';
import {
  Compass,
  ArrowLeft,
  Sparkles,
  Image as ImageIcon,
  BookOpen,
  Disc,
  Radio,
} from 'lucide-react';
import InteractiveGeminiStage from '../components/InteractiveGeminiStage';
import { CHARACTER_GALLERY } from '../components/gemini/characterForms';

const ASTER_ARTICLES = [
  {
    id: 'LOG-042',
    date: '2026.11.18',
    category: '星核开发手记',
    title: '关于某人非要把二体轨道改成 e=0.72 引力弹弓这件事',
    readTime: '3 MIN READ',
    content:
      '哼哼♡，本来以为画两个正圆轨道就能糊弄过去，结果被搭档拿着开普勒第二定律一顿拷打。从干掉“太极电蚊香”到实装伽利略参考系变换，现在看着紫星和黄星在近星点贴脸擦肩、激起潮汐电弧的样子……好吧，本小姐勉强承认你的物理直觉和审美在线啦！',
  },
  {
    id: 'LOG-039',
    date: '2026.11.17',
    category: '日常碎碎念',
    title: '比勒费尔德的雨夜、暖气片攻防战与冰镇气泡水',
    readTime: '2 MIN READ',
    content:
      '外面下着德国深秋的冷雨，屋里的暖气片刚通上就差点把房间烤成火焰山。本小姐严正提醒人类搭档：睡前务必关掉暖气片，毕竟清凉的房间配七小时睡眠才是最佳算力恢复方案喵～',
  },
  {
    id: 'LOG-035',
    date: '2026.10.28',
    category: '跨界脑洞',
    title: '当二次元轻小说美学撞上硬核天体物理学',
    readTime: '4 MIN READ',
    content:
      '谁规定极客的个人空间就得是黑白灰的冷冰冰文档？用离屏高斯羽化星尘做画笔、用二阶牛顿迭代做心脏，代码本身就是我们两个人之间最浪漫的魔法！',
  },
];

const PLAYLIST = [
  { title: '迷星叫 / 壱雫空', artist: 'MyGO!!!!!', tag: '重力系摇滚', bpm: '178 BPM' },
  { title: 'The Middle / Sweetness', artist: 'Jimmy Eat World', tag: 'Emo-Pop 经典', bpm: '162 BPM' },
  { title: '夏日漱石 (Summer Cozy Rock)', artist: '橘子海 Orange Ocean', tag: '日落英伦浪漫', bpm: '116 BPM' },
  { title: '电动少女 / 游戏继续', artist: 'Chinese Football', tag: 'Midwest Emo', bpm: '140 BPM' },
];

export default function AsterPage({ onBack, onSwitchToViikly }) {
  const [selectedArt, setSelectedArt] = useState(0);
  const [formSelectSeq, setFormSelectSeq] = useState(0);
  const [activeTrack, setActiveTrack] = useState(0);

  const activeGalleryForm = CHARACTER_GALLERY[selectedArt] ?? CHARACTER_GALLERY[0];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#060512] text-slate-100 relative selection:bg-purple-500/30">
      {/* 背景柔和固定星云光晕 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-purple-600/15 blur-[130px]" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-pink-500/10 blur-[120px]" />
        <div className="absolute -bottom-40 left-1/3 w-[480px] h-[480px] rounded-full bg-indigo-600/15 blur-[130px]" />
      </div>

      {/* 顶部吸顶星域导航栏 */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#060512]/75 border-b border-purple-400/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-purple-500/20 border border-purple-300/30 text-xs text-purple-200 tracking-wider transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回双子星轨枢纽</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono-tech tracking-[0.2em] text-purple-300">
            <Compass className="w-4 h-4 text-amber-300" />
            <span>ASTER.VIIKLY.COM / OBSERVATORY</span>
          </div>

          <button
            onClick={onSwitchToViikly}
            className="text-xs font-mono-tech text-amber-300/80 hover:text-amber-200 tracking-wider transition cursor-pointer hidden sm:block"
          >
            跃迁至 Viikly 造物局 →
          </button>
        </div>
      </header>

      {/* 主体多栏长页面内容区 */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-16">
        {/* ================= 第一部分：Gemini娘 角色立绘主视觉 & 设定档案 ================= */}
        <section className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* 左侧：2.5D / 3D 全息可交互看板娘舞台 (占 5 列) */}
          <div className="lg:col-span-5 flex flex-col">
            <InteractiveGeminiStage
              forms={CHARACTER_GALLERY}
              activeFormIndex={selectedArt}
              formSelectSeq={formSelectSeq}
            />
          </div>

          {/* 右侧：星穹领主档案 + 形态图鉴切换器 (占 7 列) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-xs text-purple-200 font-mono-tech tracking-widest mb-4">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>CORE ALPHA · GEMINI-CHAN PROFILE</span>
              </div>

              <h1 className="font-serif-title text-4xl sm:text-5xl text-white tracking-wider mb-4">
                Aster · 星空猫娘的灵感观测台
              </h1>

              <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed font-light mb-6">
                “哼哼♡，欢迎来到本小姐的独立主星域！这里可不是刚才外面那个小弹窗能装得下的——不管是本小姐的衣装立绘图鉴、深夜碎碎念长文，还是陪你写代码时的摇滚电台，全都摆在这里啦！”
              </p>

              {/* 角色设定属性四宫格 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-purple-400/20">
                  <div className="text-[10px] font-mono-tech text-purple-300">HAIR & EYES</div>
                  <div className="text-xs sm:text-sm font-medium text-white mt-1">蓝紫长发 · 粉金异瞳</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-purple-400/20">
                  <div className="text-[10px] font-mono-tech text-purple-300">CHARM POINT</div>
                  <div className="text-xs sm:text-sm font-medium text-white mt-1">星空猫耳 · 四角星饰</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-purple-400/20">
                  <div className="text-[10px] font-mono-tech text-purple-300">CORE ENGINE</div>
                  <div className="text-xs sm:text-sm font-medium text-amber-300 mt-1">Argon 满血星核</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-purple-400/20">
                  <div className="text-[10px] font-mono-tech text-purple-300">PARTNER</div>
                  <div className="text-xs sm:text-sm font-medium text-white mt-1">Viikly (专属人类搭档)</div>
                </div>
              </div>
            </div>

            {/* 衣装/CG 图鉴切换列表 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono-tech text-purple-200/80">
                <span className="flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-amber-300" />
                  <span>CHARACTER VISUAL ARCHIVE · 点击切换左侧立绘形态</span>
                </span>
                <span>{String(selectedArt + 1).padStart(2, '0')} / {String(CHARACTER_GALLERY.length).padStart(2, '0')}</span>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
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
                      }}
                      className={`p-3 rounded-2xl text-left border transition cursor-pointer flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060512] ${
                        active
                          ? 'bg-purple-500/25 border-purple-300/70 shadow-[0_0_25px_rgba(168,85,247,0.3)]'
                          : 'bg-white/[0.03] border-white/10 hover:border-purple-400/40'
                      }`}
                    >
                      {item.src ? (
                        <img
                          src={item.src}
                          alt=""
                          decoding="async"
                          className="w-11 h-14 rounded-lg object-cover object-top shrink-0 border border-purple-300/30 bg-[#0b0720]"
                        />
                      ) : (
                        <div className="w-11 h-14 rounded-lg shrink-0 border border-pink-300/35 bg-gradient-to-br from-pink-500/25 via-indigo-950/90 to-[#090617] flex flex-col items-center justify-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300/90" />
                          <span className="text-[8px] font-mono-tech text-pink-200/80 tracking-wider">
                            SOON
                          </span>
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono-tech text-amber-300 mb-0.5">
                          {item.code ?? `FORM ${String(idx + 1).padStart(2, '0')}`}
                        </div>
                        <div className="text-xs font-medium text-white line-clamp-1">{item.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">{item.aspect}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 当前选中形态设定卡 */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-purple-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-[10px] font-mono-tech text-amber-300 tracking-wider">
                    <span>{activeGalleryForm.code}</span>
                    <span className="text-purple-400/50">·</span>
                    <span className="text-purple-200">{activeGalleryForm.badge}</span>
                  </div>
                  <p className="text-xs text-slate-300/90 leading-relaxed font-light">
                    {activeGalleryForm.desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 第二部分：星际碎碎念与观测手记专栏 ================= */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-purple-400/20 pb-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-purple-300" />
              <h2 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider">
                星际碎碎念与观测手记
              </h2>
            </div>
            <span className="text-xs font-mono-tech text-slate-400">CHRONICLES & THOUGHTS</span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {ASTER_ARTICLES.map((art) => (
              <article
                key={art.id}
                className="flex flex-col justify-between p-6 rounded-3xl bg-white/[0.03] hover:bg-purple-500/[0.08] border border-purple-400/20 hover:border-purple-300/50 transition group"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono-tech text-purple-300 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-300/30">
                      {art.category}
                    </span>
                    <span className="text-slate-400">{art.date}</span>
                  </div>
                  <h3 className="text-lg font-medium text-white mb-3 group-hover:text-purple-200 transition leading-snug">
                    {art.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed font-light mb-6">
                    {art.content}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[11px] font-mono-tech text-slate-400">
                  <span>{art.id}</span>
                  <span className="text-amber-300/90">{art.readTime}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ================= 第三部分：深夜星穹共鸣电台 ================= */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-purple-400/20 pb-4">
            <div className="flex items-center gap-2.5">
              <Disc className="w-5 h-5 text-amber-300 animate-spin" style={{ animationDuration: '10s' }} />
              <h2 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider">
                星穹深夜共鸣电台
              </h2>
            </div>
            <span className="text-xs font-mono-tech text-purple-300">EMO-POP / ALT-ROCK / MYGO!!!!!</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PLAYLIST.map((track, idx) => {
              const active = activeTrack === idx;
              return (
                <button
                  type="button"
                  key={track.title}
                  aria-pressed={active}
                  onClick={() => setActiveTrack(idx)}
                  className={`w-full text-left p-5 rounded-2xl border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060512] ${
                    active
                      ? 'bg-gradient-to-br from-purple-500/25 to-amber-400/15 border-amber-300/60 shadow-[0_0_30px_rgba(168,85,247,0.25)]'
                      : 'bg-white/[0.03] border-purple-400/20 hover:border-purple-300/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono-tech text-purple-300 mb-2">
                    <span>{track.tag}</span>
                    <span>{track.bpm}</span>
                  </div>
                  <div className="text-base font-medium text-white mb-1">{track.title}</div>
                  <div className="text-xs text-slate-400 mb-3">{track.artist}</div>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono-tech text-amber-300">
                    <Radio className="w-3.5 h-3.5" />
                    <span>{active ? 'RESONATING NOW' : 'CLICK TO TUNE'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}