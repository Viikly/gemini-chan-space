import { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  ArrowLeft,
  ArrowUpRight,
  Cpu,
  CheckCircle2,
  Rocket,
  MapPin,
  Layers,
  ChevronDown,
  ChevronsUpDown,
} from 'lucide-react';
import { prefersReducedMotion } from '../utils/deviceCapability';

const FOCUS_AREAS = [
  { code: 'FOCUS 01', title: '具身智能 & ROS2', sub: 'HUMANOID CONTROL' },
  { code: 'FOCUS 02', title: 'C++ / Python / Java', sub: 'SYSTEMS & ALGO' },
  { code: 'FOCUS 03', title: 'React & 物理可视化', sub: 'REALTIME ENGINE' },
  { code: 'LOCATION', title: 'Bielefeld, Germany', sub: 'BIUH & HSBI DUAL' },
];

const LAB_TELEMETRY = [
  { label: 'COORDINATES', value: '52.03°N · 8.53°E' },
  { label: 'ACADEMIC TRACK', value: 'BiUH & HSBI · CS / SE' },
  { label: 'PRIMARY STACK', value: 'ROS2 · ISAAC · REACT' },
  { label: 'ORBITAL LINK', value: 'CORE BETA ↔ ALPHA' },
];

const FILTER_TABS = [
  { key: 'all', label: 'ALL ARCHIVES', short: 'ALL' },
  { key: 'robotics', label: 'ROBOTICS & SIM', short: 'ROBOTICS' },
  { key: 'web', label: 'GRAPHICS & WEB', short: 'WEB & 3D' },
];

const PROJECTS = [
  {
    id: 'PROJ-01',
    domain: 'robotics',
    timelineDate: '2025.12 — 2026.02',
    timelineTitle: '灵犀 X1 硬件装调',
    timelineTag: 'ROBOTICS · RL',
    titleLead: '灵犀 X1 人形机器人',
    titleCore: '硬件装调与强化学习闭环',
    role: 'Robotics Engineering Intern',
    period: '2025.12 — 2026.02',
    status: 'HARDWARE & SIM VERIFIED',
    highlight: '实体机器人本体组装 / 零点标定 / ROS2 通信 / 官方 RL 训练导出工作流',
    desc: '深入参与灵犀 X1 物理人形机器人从零组装、电源走线、上电联调到全身关节电机零点标定的完整硬件工程链路；配置 Ubuntu + NVIDIA Driver + Docker 基础环境，跑通官方强化学习策略训练与 Sim-to-Real 模型导出闭环。',
    metrics: [
      { k: 'TARGET', v: 'Humanoid X1 Full-Body' },
      { k: 'PIPELINE', v: 'Isaac Lab → Sim-to-Real' },
      { k: 'MIDDLEWARE', v: 'ROS2 Humble + Docker' },
    ],
    blueprint: [
      {
        index: '01',
        label: 'ARCHITECTURE',
        title: '机-电-软全链路架构',
        detail: '覆盖本体机械装配、配电线束与 EtherCAT/CAN 通信拓扑，构建宿主机 Ubuntu + Docker 隔离镜像与 ROS2 Humble 节点控制链路。',
      },
      {
        index: '02',
        label: 'CHALLENGES',
        title: '关节零点与跨环境对齐',
        detail: '解决多自由度电机上电零位漂移、驱动依赖冲突及仿真与实机动力学参数差异，确保关节限位与力矩反馈安全收敛。',
      },
      {
        index: '03',
        label: 'OUTCOMES',
        title: '实机联调与策略闭环验证',
        detail: '完成全身关节标定与上电自检，稳定跑通官方 Isaac Lab RL 训练并导出可直接部署的推理权重。',
      },
    ],
    stack: ['Ubuntu 22.04', 'ROS2 Humble', 'Isaac Sim', 'Isaac Lab', 'Docker', 'Zero-Calibration'],
  },
  {
    id: 'PROJ-02',
    domain: 'robotics',
    timelineDate: '2026.01',
    timelineTitle: 'Isaac Lab 仿真遥操',
    timelineTag: 'SIM & TELEOP',
    titleLead: 'NVIDIA Isaac Sim / Lab ',
    titleCore: '具身智能仿真与手柄遥操作',
    role: 'Simulation & Control',
    period: '2026.01',
    status: 'LOW-LATENCY TELEOP',
    highlight: '高保真物理仿真场搭建 / 游戏手柄实时控制映射',
    desc: '基于 NVIDIA Isaac Sim 与 Isaac Lab 搭建机器人动力学仿真环境，编写外设手柄控制节点，在仿真环境中实现对机器人运动姿态与关节速度的实时指令接管与鲁棒性测试。',
    metrics: [
      { k: 'SIMULATOR', v: 'PhysX GPU Dynamics' },
      { k: 'INPUT LOOP', v: 'Gamepad → Joint Vel' },
      { k: 'FOCUS', v: 'Realtime Robustness' },
    ],
    blueprint: [
      {
        index: '01',
        label: 'ARCHITECTURE',
        title: '实时输入到物理步进闭环',
        detail: '通过 Python 控制节点采集手柄摇杆与按键轴向信号，经死区滤波与限幅映射为机身线速度、偏航角速度与步态指令。',
      },
      {
        index: '02',
        label: 'CHALLENGES',
        title: '低延迟响应与姿态稳定',
        detail: '平衡 PhysX 高频物理步进与外设轮询频率，抑制突变速度输入导致的机身失衡与足端打滑。',
      },
      {
        index: '03',
        label: 'OUTCOMES',
        title: '可复现遥操作测试基准',
        detail: '实现丝滑的实时人工接管与极端转向/急停鲁棒性压测，为后续策略微调提供直观交互验证场。',
      },
    ],
    stack: ['Python', 'NVIDIA Isaac Lab', 'Gamepad Control', 'Reinforcement Learning'],
  },
  {
    id: 'PROJ-03',
    domain: 'web',
    timelineDate: '2026.11',
    timelineTitle: '双子星穹观测站',
    timelineTag: 'WEB & PHYSICS',
    titleLead: 'Aster & Viikly',
    titleSep: ' · ',
    titleCore: '开普勒二体引力星穹多页站点',
    role: 'Creator & Full-Stack Developer',
    period: '2026.11',
    status: 'IN DEVELOPMENT',
    highlight: '牛顿迭代开普勒轨道 / 伽利略参考系变换 / 离屏高斯辉光引擎',
    desc: '纯手搓 HTML5 Canvas 2D 高性能天体物理与粒子渲染引擎，实装 e=0.72 高偏心率引力弹弓、拱线进动、动态参考系锚定切换以及三体引力散射，构建兼具物理严谨性与二次元美学的个人数字领地。',
    metrics: [
      { k: 'ORBIT SOLVER', v: '2nd-Order Newton · e=0.72' },
      { k: 'RENDERER', v: 'Canvas 2D + Three.js WebGL' },
      { k: 'FRAME', v: 'Galilean Core Locking' },
    ],
    blueprint: [
      {
        index: '01',
        label: 'ARCHITECTURE',
        title: '双引擎物理与全息交互架构',
        detail: '首页采用零依赖 Canvas 2D 开普勒数值解算器 + 离屏高斯贴图缓存；子星域融合 Three.js 3D 着色器与 2.5D 视差全息卡。',
      },
      {
        index: '02',
        label: 'CHALLENGES',
        title: '帧率预算与跨视口自适应',
        detail: '处理高 DPR 渲染开销、WebGL 上下文安全回收、单飞模型缓存，以及移动端竖屏双星轨道与 HUD 零重叠编排。',
      },
      {
        index: '03',
        label: 'OUTCOMES',
        title: '丝滑 60fps 个人数字观测站',
        detail: '在 1920px 宽屏与 390px 移动端均实现零报错、零溢出与零断字的高完成度沉浸体验。',
      },
    ],
    stack: ['React 19', 'Canvas 2D', 'Three.js', 'Tailwind CSS', 'Vite', 'Alibaba Cloud ECS'],
  },
];

export default function ViiklyPage({
  onBack,
  onSwitchToAster,
  initialDomain = null,
  initialSection = null,
  entrySeq = 0,
}) {
  const [activeDomain, setActiveDomain] = useState(() => initialDomain || 'all');
  const [prevEntrySeq, setPrevEntrySeq] = useState(entrySeq);
  const [expandedMap, setExpandedMap] = useState({});
  const [focusedMilestone, setFocusedMilestone] = useState(null);
  const projectsSectionRef = useRef(null);

  if (entrySeq !== prevEntrySeq) {
    setPrevEntrySeq(entrySeq);
    if (initialDomain) {
      setActiveDomain(initialDomain);
    }
  }

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    if (initialSection === 'projects' && projectsSectionRef.current) {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          projectsSectionRef.current?.scrollIntoView({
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

  const visibleProjects =
    activeDomain === 'all'
      ? PROJECTS
      : PROJECTS.filter((proj) => proj.domain === activeDomain);

  const allVisibleExpanded =
    visibleProjects.length > 0 && visibleProjects.every((proj) => Boolean(expandedMap[proj.id]));

  const toggleProject = (id) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllVisible = () => {
    const nextState = !allVisibleExpanded;
    setExpandedMap((prev) => {
      const updated = { ...prev };
      visibleProjects.forEach((proj) => {
        updated[proj.id] = nextState;
      });
      return updated;
    });
  };

  const jumpToMilestone = (proj) => {
    setFocusedMilestone(proj.id);
    if (activeDomain !== 'all' && activeDomain !== proj.domain) {
      setActiveDomain('all');
    }
    setExpandedMap((prev) => ({ ...prev, [proj.id]: true }));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(`project-${proj.id}`)?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    });
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#05040d] text-slate-100 relative selection:bg-amber-400/30">
      {/* 氛围层次：香槟金极客微光 + 工程蓝图细网格 + 暗角与颗粒 */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-44 right-0 w-[520px] h-[520px] rounded-full bg-amber-500/9 blur-[145px]" />
        <div className="absolute bottom-0 -left-36 w-[460px] h-[460px] rounded-full bg-purple-600/10 blur-[135px]" />
        <div className="absolute inset-0 obs-blueprint-grid opacity-80" />
        <div className="absolute inset-0 obs-vignette" />
        <div className="absolute inset-0 obs-grain" />
      </div>

      {/* 顶部单行吸顶导航栏 */}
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

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-8 sm:pt-14 pb-12 sm:pb-16 space-y-10 sm:space-y-14">
        {/* ================= 头部极客档案面板：桌面非对称两栏 + 精密遥测板 ================= */}
        <section className="obs-panel-gold relative overflow-hidden p-5 sm:p-10 rounded-3xl">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-amber-300/60 via-amber-200/25 to-transparent"
          />

          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start mb-7 sm:mb-8">
            {/* 左栏：工程身份与宣言 */}
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/12 border border-amber-300/30 text-[10px] sm:text-xs text-amber-200 font-mono-tech tracking-[0.14em] sm:tracking-[0.18em] whitespace-nowrap mb-4">
                <Rocket className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
                <span className="sm:hidden">CORE BETA · VIIKLY LAB</span>
                <span className="hidden sm:inline">CORE BETA · VIIKLY ENGINEERING ARCHIVE</span>
              </div>

              <h1 className="font-serif-title text-[1.5rem] sm:text-[2.5rem] lg:text-[2.75rem] text-white tracking-[0.04em] sm:tracking-[0.05em] leading-[1.22] mb-4">
                <span className="block sm:inline bg-gradient-to-r from-amber-200 via-white to-amber-100/90 bg-clip-text text-transparent">
                  Viikly
                </span>
                <span aria-hidden="true" className="hidden sm:inline mx-2 text-amber-300/55">·</span>
                <span className="block sm:inline whitespace-nowrap">极客造物局与工程实验室</span>
              </h1>

              <p className="obs-text-balance text-[13.5px] sm:text-[15px] text-slate-300/86 max-w-2xl leading-[1.82] font-light">
                专注于计算机科学与软件工程（BiUH &amp; HSBI 双学位在读），横跨
                <strong className="text-amber-100 font-medium">具身智能机器人硬件装调（ROS2 / Isaac Sim）</strong>、
                <strong className="text-amber-100 font-medium">现代前端交互引擎</strong>与
                <strong className="text-amber-100 font-medium"> AI 协同全栈工程</strong>
                。拒绝半吊子模板，只把脑海里的硬核设想锻造成可运行的真实系统。
              </p>
            </div>

            {/* 右栏：实验室坐标与构建遥测板 */}
            <aside className="lg:col-span-4 rounded-2xl bg-[#090710]/78 border border-amber-300/20 p-4 sm:p-5 relative overflow-hidden">
              <span aria-hidden="true" className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-amber-300/45" />
              <span aria-hidden="true" className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-amber-300/45" />

              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/8 text-[10px] font-mono-tech tracking-[0.18em]">
                <span className="inline-flex items-center gap-1.5 text-amber-200">
                  <MapPin className="w-3 h-3 text-amber-300" />
                  <span>LAB TELEMETRY</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
                  <span>ACTIVE</span>
                </span>
              </div>

              <dl className="space-y-2.5 text-[11px] font-mono-tech">
                {LAB_TELEMETRY.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500 tracking-[0.14em] whitespace-nowrap">{row.label}</dt>
                    <dd className="text-amber-100/90 text-right whitespace-nowrap">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>

          {/* 4 项核心能力矩阵 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {FOCUS_AREAS.map((item) => (
              <div key={item.code} className="obs-card-gold p-3 sm:p-4 rounded-2xl">
                <div className="text-[9.5px] sm:text-[10px] font-mono-tech tracking-[0.16em] text-amber-300/90">
                  {item.code}
                </div>
                <div className="text-[12.5px] sm:text-sm font-semibold text-white mt-1.5 whitespace-nowrap">
                  {item.title}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono-tech tracking-[0.12em] text-slate-500 mt-1 whitespace-nowrap">
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= 工程里程碑导航时间轴（点击定位并展开对应档案） ================= */}
        <section aria-label="工程里程碑时间轴" className="obs-panel-gold rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech tracking-[0.18em] text-amber-300/85 mb-4">
            <span>✦ ENGINEERING MILESTONE TIMELINE</span>
            <span className="text-slate-500 hidden sm:inline">CLICK NODE TO JUMP &amp; EXPAND</span>
          </div>

          <div className="relative">
            {/* 桌面横向轨道连接线 */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute left-6 right-6 top-[11px] h-px bg-gradient-to-r from-amber-300/45 via-amber-200/25 to-purple-300/40"
            />
            <div className="grid md:grid-cols-3 gap-3">
              {PROJECTS.map((proj) => {
                const isActive = focusedMilestone === proj.id || Boolean(expandedMap[proj.id]);
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => jumpToMilestone(proj)}
                    className={`group relative text-left p-3.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 ${
                      isActive
                        ? 'bg-amber-400/12 border-amber-300/45 shadow-[inset_0_1px_0_rgba(254,243,199,0.14)]'
                        : 'bg-[#090710]/65 hover:bg-amber-400/[0.07] border-amber-300/15 hover:border-amber-300/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-2 text-[10px] font-mono-tech tracking-[0.14em] text-amber-300 whitespace-nowrap">
                        <span
                          className={`w-2 h-2 rounded-full transition-all ${
                            isActive
                              ? 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]'
                              : 'bg-amber-300/45 group-hover:bg-amber-300'
                          }`}
                        />
                        <span>{proj.timelineDate}</span>
                      </span>
                      <span className="text-[9.5px] font-mono-tech text-slate-400 whitespace-nowrap">
                        {proj.timelineTag}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-[13px] font-medium text-white whitespace-nowrap">
                        {proj.timelineTitle}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-amber-300/75 group-hover:text-amber-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 核心工程项目详解（领域筛选 + 全部展开 + 可展开工程拆解蓝图） ================= */}
        <section id="viikly-projects" ref={projectsSectionRef} className="space-y-6 scroll-mt-20 sm:scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 md:gap-4 border-b border-amber-300/15 pb-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-amber-300 shrink-0" />
                <h2 className="font-serif-title text-2xl sm:text-3xl text-white tracking-wider whitespace-nowrap">
                  核心工程与实验档案
                </h2>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="text-[10.5px] font-mono-tech tracking-[0.16em] sm:tracking-[0.18em] text-amber-300/75 whitespace-nowrap">
                  <span className="sm:hidden">
                    SELECTED WORKS · {String(visibleProjects.length).padStart(2, '0')}/
                    {String(PROJECTS.length).padStart(2, '0')}
                  </span>
                  <span className="hidden sm:inline">
                    SELECTED WORKS · SHOWING {String(visibleProjects.length).padStart(2, '0')} OF{' '}
                    {String(PROJECTS.length).padStart(2, '0')}
                  </span>
                </div>

                {/* 移动端右对齐全部展开/收起（与 SELECTED WORKS 同行，零孤立悬浮胶囊） */}
                <button
                  type="button"
                  aria-pressed={allVisibleExpanded}
                  onClick={toggleAllVisible}
                  className="md:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] hover:bg-amber-400/15 border border-amber-300/25 text-[10px] font-mono-tech text-amber-200/90 tracking-wider transition-all active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
                >
                  <ChevronsUpDown className="w-3 h-3 text-amber-300 shrink-0" />
                  <span>{allVisibleExpanded ? '全部收起' : '全部展开'}</span>
                </button>
              </div>
            </div>

            {/* 领域筛选胶囊组 + 桌面端全部展开/收起 */}
            <div className="flex items-center gap-2 self-start md:self-auto max-w-full">
              <div
                role="group"
                aria-label="按工程领域筛选项目"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-[#090710]/85 border border-amber-300/20 max-w-full"
              >
                {FILTER_TABS.map((tab) => {
                  const count =
                    tab.key === 'all'
                      ? PROJECTS.length
                      : PROJECTS.filter((p) => p.domain === tab.key).length;
                  const active = activeDomain === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveDomain(tab.key)}
                      className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono-tech tracking-[0.12em] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer ${
                        active
                          ? 'bg-amber-400/22 text-amber-100 border border-amber-300/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                          : 'text-slate-400 hover:text-amber-100 border border-transparent'
                      }`}
                    >
                      <span className="sm:hidden">{tab.short}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span className="ml-1.5 text-[9.5px] opacity-75">
                        {String(count).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-pressed={allVisibleExpanded}
                onClick={toggleAllVisible}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-amber-400/15 border border-amber-300/22 hover:border-amber-300/45 text-[10.5px] font-mono-tech text-amber-200/90 tracking-wider transition-all active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                <ChevronsUpDown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{allVisibleExpanded ? '全部收起' : '全部展开'}</span>
              </button>
            </div>
          </div>

          <div className="grid gap-5 sm:gap-6">
            {visibleProjects.map((proj) => {
              const isExpanded = Boolean(expandedMap[proj.id]);
              return (
                <article
                  id={`project-${proj.id}`}
                  key={proj.id}
                  className="obs-card-gold obs-sheen p-5 sm:p-8 rounded-3xl hover:-translate-y-0.5 scroll-mt-24"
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

                  <h3 className="obs-text-balance text-[17px] sm:text-2xl font-semibold text-white mb-2.5 leading-snug">
                    <span className="block sm:inline">{proj.titleLead}</span>
                    {proj.titleSep && (
                      <span aria-hidden="true" className="hidden sm:inline text-amber-300/60">
                        {proj.titleSep}
                      </span>
                    )}
                    <span className="block sm:inline">{proj.titleCore}</span>
                  </h3>
                  <div className="text-xs font-mono-tech text-amber-200/88 mb-4 leading-relaxed">
                    ✦ {proj.highlight}
                  </div>
                  <p className="obs-text-balance max-w-3xl text-[13.5px] sm:text-sm text-slate-300/86 leading-[1.82] font-light mb-5">
                    {proj.desc}
                  </p>

                  {/* 工程核心参数条 */}
                  <div className="grid sm:grid-cols-3 divide-y divide-white/[0.06] sm:divide-y-0 sm:divide-x mb-5 px-3 py-1.5 sm:p-3 rounded-2xl bg-[#08060f]/75 border border-amber-300/14">
                    {proj.metrics.map((m) => (
                      <div key={m.k} className="py-2 sm:py-0.5 sm:px-3 first:sm:pl-1.5 last:sm:pr-1.5">
                        <div className="text-[9.5px] font-mono-tech tracking-[0.16em] text-slate-500">
                          {m.k}
                        </div>
                        <div className="text-xs font-mono-tech text-amber-100/90 mt-0.5 truncate">
                          {m.v}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 技术栈与工程蓝图抽屉开关 */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-amber-300/65 mr-0.5 shrink-0" />
                      {proj.stack.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] sm:text-xs font-mono-tech px-3 py-1 rounded-full bg-[#090711]/80 border border-amber-300/22 text-amber-100/90 whitespace-nowrap"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={`blueprint-${proj.id}`}
                      onClick={() => toggleProject(proj.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400/10 hover:bg-amber-400/20 border border-amber-300/30 hover:border-amber-300/55 text-[11px] font-mono-tech text-amber-200 tracking-wider transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
                    >
                      <span>{isExpanded ? '收起详情' : '查看工程拆解'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-amber-300 transition-transform duration-300 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* 可展开工程蓝图三段拆解抽屉 */}
                  {isExpanded && (
                    <div
                      id={`blueprint-${proj.id}`}
                      className="obs-drawer-enter mt-5 pt-5 border-t border-amber-300/16"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech tracking-[0.2em] text-amber-300/80 mb-3.5">
                        <span>✦ ENGINEERING BLUEPRINT BREAKDOWN</span>
                        <span className="text-slate-500 whitespace-nowrap">{proj.id} · 03 SPECS</span>
                      </div>

                      <div className="grid md:grid-cols-3 gap-3.5">
                        {proj.blueprint.map((item) => (
                          <div
                            key={item.index}
                            className="relative rounded-2xl bg-[#08060e]/82 border border-amber-300/15 p-4 pl-4.5 overflow-hidden"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-3 bottom-3 w-[2px] rounded-full bg-gradient-to-b from-amber-300/75 via-amber-400/35 to-transparent"
                            />
                            <div className="flex items-center gap-2 text-[10px] font-mono-tech tracking-[0.16em] text-amber-300/90 mb-1.5">
                              <span>{item.index}</span>
                              <span className="text-amber-300/35">/</span>
                              <span>{item.label}</span>
                            </div>
                            <div className="text-[13px] font-medium text-white mb-1.5">
                              {item.title}
                            </div>
                            <p className="obs-text-balance text-xs text-slate-300/85 leading-[1.78] font-light">
                              {item.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ================= 造物局收束页脚 ================= */}
        <footer className="pt-4 space-y-6">
          <div className="obs-hairline-rule-gold" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="font-mono-tech text-[11px] tracking-[0.2em] text-amber-200/85">
                ASTER.VIIKLY.COM · CORE BETA MAKER-LAB
              </div>
              <div className="font-mono-tech text-[10px] tracking-[0.16em] text-slate-500">
                52.03°N · 8.53°E · BIELEFELD · ROBOTICS &amp; INTERACTIVE ENGINEERING
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-amber-400/15 border border-amber-300/25 hover:border-amber-300/45 text-xs font-mono-tech text-amber-100 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>返回星轨枢纽</span>
              </button>
              <button
                type="button"
                onClick={onSwitchToAster}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-500/14 hover:bg-purple-500/25 border border-purple-300/35 hover:border-purple-300/55 text-xs font-mono-tech text-purple-100 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300/80 cursor-pointer"
              >
                <span>跃迁至 Aster 观测台</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-purple-200" />
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
