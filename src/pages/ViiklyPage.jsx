import { useEffect } from 'react';
import {
  Terminal,
  ArrowLeft,
  Cpu,
  CheckCircle2,
  Rocket,
} from 'lucide-react';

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
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-[#060512] text-slate-100 relative selection:bg-amber-400/30">
      {/* 背景金色极客微光 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-[140px]" />
        <div className="absolute bottom-0 -left-32 w-[460px] h-[460px] rounded-full bg-purple-600/12 blur-[130px]" />
      </div>

      {/* 顶部吸顶导航栏 */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#060512]/75 border-b border-amber-300/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-amber-400/20 border border-amber-300/30 text-xs text-amber-200 tracking-wider transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回双子星轨枢纽</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono-tech tracking-[0.2em] text-amber-300">
            <Terminal className="w-4 h-4 text-amber-300" />
            <span>ASTER.VIIKLY.COM / MAKER-LAB</span>
          </div>

          <button
            onClick={onSwitchToAster}
            className="text-xs font-mono-tech text-purple-300/80 hover:text-purple-200 tracking-wider transition cursor-pointer hidden sm:block"
          >
            跃迁至 Aster 观测台 →
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-14">
        {/* 头部极客名片区 */}
        <section className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#161108]/90 via-[#0d0a1a]/90 to-[#080612] border border-amber-300/35 shadow-[0_0_70px_rgba(252,211,77,0.12)]">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/35 text-xs text-amber-200 font-mono-tech tracking-widest mb-4">
            <Rocket className="w-3.5 h-3.5 text-amber-300" />
            <span>CORE BETA · VIIKLY ENGINEERING ARCHIVE</span>
          </div>

          <h1 className="font-serif-title text-4xl sm:text-5xl text-white tracking-wider mb-4">
            Viikly · 极客造物局与工程实验室
          </h1>

          <p className="text-sm sm:text-base text-slate-300/90 max-w-3xl leading-relaxed font-light mb-8">
            专注于计算机科学与软件工程（BiUH & HSBI 双学位在读），横跨<strong>具身智能机器人硬件装调（ROS2 / Isaac Sim）</strong>、<strong>现代前端交互引擎</strong>与 <strong>AI 协同全栈工程</strong>。拒绝半吊子模板，只把脑海里的硬核设想锻造成可运行的真实系统。
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-amber-300/20">
              <div className="text-[10px] font-mono-tech text-amber-300">FOCUS 01</div>
              <div className="text-sm font-semibold text-white mt-1">具身智能 & ROS2</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-amber-300/20">
              <div className="text-[10px] font-mono-tech text-amber-300">FOCUS 02</div>
              <div className="text-sm font-semibold text-white mt-1">C++ / Python / Java</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-amber-300/20">
              <div className="text-[10px] font-mono-tech text-amber-300">FOCUS 03</div>
              <div className="text-sm font-semibold text-white mt-1">React & 物理可视化</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-amber-300/20">
              <div className="text-[10px] font-mono-tech text-amber-300">LOCATION</div>
              <div className="text-sm font-semibold text-white mt-1">Bielefeld, Germany</div>
            </div>
          </div>
        </section>

        {/* 核心工程项目详解 */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-amber-300/20 pb-4">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-amber-300" />
              <h2 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider">
                核心工程与实验档案
              </h2>
            </div>
            <span className="text-xs font-mono-tech text-amber-300/80">SELECTED WORKS</span>
          </div>

          <div className="grid gap-6">
            {PROJECTS.map((proj) => (
              <div
                key={proj.id}
                className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] hover:bg-amber-400/[0.05] border border-amber-300/20 hover:border-amber-300/50 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech mb-3">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-200">
                      {proj.id}
                    </span>
                    <span className="text-purple-300">{proj.role}</span>
                    <span className="text-slate-500">| {proj.period}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    {proj.status}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">{proj.title}</h3>
                <div className="text-xs font-mono-tech text-amber-200/90 mb-4">✦ {proj.highlight}</div>
                <p className="text-sm text-slate-300/90 leading-relaxed font-light mb-6">{proj.desc}</p>

                <div className="flex flex-wrap gap-2">
                  {proj.stack.map((t) => (
                    <span
                      key={t}
                      className="text-xs font-mono-tech px-3 py-1 rounded-full bg-black/40 border border-amber-300/25 text-amber-100"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}