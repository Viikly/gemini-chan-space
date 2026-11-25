import { useEffect } from 'react';
import {
  Terminal,
  ArrowLeft,
  ArrowUpRight,
  Cpu,
  CheckCircle2,
  Rocket,
} from 'lucide-react';

const FOCUS_AREAS = [
  { code: 'FOCUS 01', title: '具身智能 & ROS2', sub: 'HUMANOID & CONTROL' },
  { code: 'FOCUS 02', title: 'C++ / Python / Java', sub: 'SYSTEMS & ALGORITHMS' },
  { code: 'FOCUS 03', title: 'React & 物理可视化', sub: 'INTERACTIVE ENGINE' },
  { code: 'LOCATION', title: 'Bielefeld, Germany', sub: 'BIUH & HSBI DUAL' },
];

const PROJECTS = [
  {
    id: 'PROJ-01',
    title: '灵犀 X1 人形机器人硬件装调与强化学习闭环',
    role: 'Robotics Engineering Intern',
    period: '2025.12 — 2026.02',
    status: 'HARDWARE & SIM VERIFIED',
    highlight: '实体机器人本体组装 / 零点标定 / ROS2 通信 / 官方 RL 训练导出工作流',
    desc: '深入参与灵犀 X1 物理人形机器人从零组装、电源走线、上电联调到全身关节电机零点标定的完整硬件工程链路；配置 Ubuntu + NVIDIA Driver + Docker 基础环境，跑通官方强化学习策略训练与 Sim-to-Real 模型导出闭环。',
    stack: ['Ubuntu 22.04', 'ROS2 Humble', 'Isaac Sim', 'Isaac Lab', 'Docker', 'Zero-Calibration'],
  },
  {
    id: 'PROJ-02',
    title: 'NVIDIA Isaac Sim / Lab 具身智能仿真与手柄遥操作',
    role: 'Simulation & Control',
    period: '2026.01',
    status: 'LOW-LATENCY TELEOP',
    highlight: '高保真物理仿真场搭建 / 游戏手柄实时控制映射',
    desc: '基于 NVIDIA Isaac Sim 与 Isaac Lab 搭建机器人动力学仿真环境，编写外设手柄控制节点，在仿真环境中实现对机器人运动姿态与关节速度的实时指令接管与鲁棒性测试。',
    stack: ['Python', 'NVIDIA Isaac Lab', 'Gamepad Control', 'Reinforcement Learning'],
  },
  {
    id: 'PROJ-03',
    title: 'Aster & Viikly · 开普勒二体引力星穹多页站点',
    role: 'Creator & Full-Stack Developer',
    period: '2026.11',
    status: 'IN DEVELOPMENT',
    highlight: '牛顿迭代开普勒轨道 / 伽利略参考系变换 / 离屏高斯辉光引擎',
    desc: '纯手搓 HTML5 Canvas 2D 高性能天体物理与粒子渲染引擎，实装 e=0.72 高偏心率引力弹弓、拱线进动、动态参考系锚定切换以及三体引力散射，构建兼具物理严谨性与二次元美学的个人数字领地。',
    stack: ['React 19', 'Canvas 2D', 'Tailwind CSS', 'Vite', 'Alibaba Cloud ECS'],
  },
];

export default function ViiklyPage({ onBack, onSwitchToAster }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#05040d] text-slate-100 relative selection:bg-amber-400/30">
      {/* 氛围层次：香槟金极客微光 + 工程蓝图细网格 + 暗角与颗粒 */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-44 right-0 w-[520px] h-[520px] rounded-full bg-amber-500/9 blur-[145px]" />
        <div className="absolute bottom-0 -left-36 w-[460px] h-[460px] rounded-full bg-purple-600/10 blur-[135px]" />
        <div className="absolute inset-0 obs-blueprint-grid opacity-80" />
        <div className="absolute inset-0 obs-vignette" />
        <div className="absolute inset-0 obs-grain" />
      </div>

      {/* 顶部单行吸顶导航栏（移动端 390px 单行零拥挤 + 直达 Aster） */}
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-[#05040d]/80 border-b border-amber-300/14">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-amber-400/15 border border-amber-300/25 hover:border-amber-300/50 text-[11px] sm:text-xs text-amber-100 tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">星轨枢纽</span>
            <span className="hidden sm:inline">返回双子星轨枢纽</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-mono-tech tracking-[0.16em] sm:tracking-[0.2em] text-amber-200/90 whitespace-nowrap min-w-0">
            <Terminal className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
            <span className="md:hidden">MAKER-LAB</span>
            <span className="hidden md:inline">ASTER.VIIKLY.COM / MAKER-LAB</span>
          </div>

          <button
            type="button"
            onClick={onSwitchToAster}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-purple-500/12 hover:bg-purple-500/22 border border-purple-300/25 hover:border-purple-300/50 text-[11px] sm:text-xs font-mono-tech text-purple-200 tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80 cursor-pointer"
          >
            <span className="sm:hidden">Aster</span>
            <span className="hidden sm:inline">跃迁至 Aster 观测台</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-14 space-y-12 sm:space-y-16">
        {/* 头部极客档案面板 */}
        <section className="obs-panel-gold relative overflow-hidden p-6 sm:p-10 rounded-3xl">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-amber-300/55 via-amber-200/25 to-transparent"
          />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/12 border border-amber-300/30 text-[10px] sm:text-xs text-amber-200 font-mono-tech tracking-[0.14em] sm:tracking-[0.18em] whitespace-nowrap mb-4">
            <Rocket className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
            <span className="sm:hidden">CORE BETA · VIIKLY LAB</span>
            <span className="hidden sm:inline">CORE BETA · VIIKLY ENGINEERING ARCHIVE</span>
          </div>

          <h1 className="font-serif-title text-[1.5rem] sm:text-[2.55rem] lg:text-[2.9rem] text-white tracking-[0.04em] sm:tracking-[0.05em] leading-[1.22] mb-4">
            <span className="block sm:inline bg-gradient-to-r from-amber-200 via-white to-amber-100/90 bg-clip-text text-transparent">
              Viikly
            </span>
            <span aria-hidden="true" className="hidden sm:inline mx-2 text-amber-300/55">·</span>
            <span className="block sm:inline whitespace-nowrap">极客造物局与工程实验室</span>
          </h1>

          <p className="text-[13.5px] sm:text-base text-slate-300/86 max-w-3xl leading-[1.82] font-light mb-7 sm:mb-8">
            专注于计算机科学与软件工程（BiUH &amp; HSBI 双学位在读），横跨
            <strong className="text-amber-100 font-medium">具身智能机器人硬件装调（ROS2 / Isaac Sim）</strong>、
            <strong className="text-amber-100 font-medium">现代前端交互引擎</strong>与
            <strong className="text-amber-100 font-medium"> AI 协同全栈工程</strong>
            。拒绝半吊子模板，只把脑海里的硬核设想锻造成可运行的真实系统。
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {FOCUS_AREAS.map((item) => (
              <div key={item.code} className="obs-card-gold p-4 rounded-2xl">
                <div className="text-[10px] font-mono-tech tracking-[0.18em] text-amber-300/90">
                  {item.code}
                </div>
                <div className="text-sm font-semibold text-white mt-1.5 whitespace-nowrap">
                  {item.title}
                </div>
                <div className="text-[10px] font-mono-tech tracking-[0.14em] text-slate-500 mt-1">
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 核心工程项目详解 */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4 border-b border-amber-300/15 pb-4">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-amber-300 shrink-0" />
              <h2 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider whitespace-nowrap">
                核心工程与实验档案
              </h2>
            </div>
            <span className="text-[11px] sm:text-xs font-mono-tech tracking-[0.18em] text-amber-300/80 whitespace-nowrap">
              SELECTED WORKS · 03 ARCHIVES
            </span>
          </div>

          <div className="grid gap-5 sm:gap-6">
            {PROJECTS.map((proj) => (
              <article
                key={proj.id}
                className="obs-card-gold p-5 sm:p-8 rounded-3xl"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono-tech mb-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    <span className="px-3 py-1 rounded-full bg-amber-400/14 border border-amber-300/35 text-amber-200 whitespace-nowrap shrink-0">
                      {proj.id}
                    </span>
                    <span className="text-purple-200/90">{proj.role}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-slate-300/85 text-[11px] whitespace-nowrap">
                      {proj.period}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-emerald-300 whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{proj.status}</span>
                  </span>
                </div>

                <h3 className="obs-text-balance text-lg sm:text-2xl font-semibold text-white mb-2.5 leading-snug">
                  {proj.title}
                </h3>
                <div className="text-xs font-mono-tech text-amber-200/88 mb-4 leading-relaxed">
                  ✦ {proj.highlight}
                </div>
                <p className="obs-text-balance max-w-3xl text-[13.5px] sm:text-sm text-slate-300/86 leading-[1.82] font-light mb-6">
                  {proj.desc}
                </p>

                <div className="flex flex-wrap gap-2">
                  {proj.stack.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] sm:text-xs font-mono-tech px-3 py-1 rounded-full bg-[#090711]/80 border border-amber-300/22 text-amber-100/90 whitespace-nowrap"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
