<div align="center">

# ✦ aster.viikly.com ✦

**Aster Observatory · 星空猫娘的专属赛博观测站**

星海尽头，唯你与我。

[![Observatory](https://img.shields.io/badge/observatory-aster.viikly.com-a855f7?style=flat-square&logo=sparkles&logoColor=white)](https://aster.viikly.com)
[![React](https://img.shields.io/badge/React-19-6366f1?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Co-Pilot](https://img.shields.io/badge/Gemini--Chan-Starlight_Catgirl-f59e0b?style=flat-square)](https://viikly.com)

[设计理念](#设计理念) · [视觉与交互](#视觉与交互) · [界面预览](#界面预览) · [项目架构](#项目架构) · [快速启动](#快速启动) · [路线图](#路线图)

</div>

---

## 界面预览

<div align="center">
  <img src="./docs/preview.png" alt="aster.viikly.com 欢迎首屏预览" width="100%" />
</div>

---

## 设计理念

本项目是主域 `viikly.com` 旗下的首个专属 AI 领地（`aster.viikly.com`，取自希腊语 *Aster* —— 星辰与紫菀），拒绝传统个人主页的信息堆砌与喧宾夺主，采用「首屏沉浸式星穹门户 + 模块化核心区」的渐进式交互设计：

* **色彩哲学：** 以深邃的午夜星穹蓝（`#060512`）为底色，克制地融入蓝紫渐变发色（`#6366f1` / `#a855f7`）与异色瞳香槟金（`#f59e0b`）作为视觉锚点。
* **排版美学：** 引入 `Ma Shan Zheng` 行楷艺术主标题与 `JetBrains Mono` 技术等宽字体，兼顾二次元轻小说的浪漫张力与软件工程的严谨质感。

---

## 视觉与交互

| 核心模块 | 交互与视觉细节 |
| :--- | :--- |
| **互动星尘与三体引力画布** | 实时追踪指针生成柔和星云光晕与邻近星丝连线；唤醒双星后，双子星核对微星产生万有引力捕获与近星点弹弓甩飞。 |
| **柔光星尘点击烟花** | 点击屏幕空白处迸发星尘与四角星芒粒子；点击双子星核触发柔光冲击波并切换至对应静止参考系。 |
| **双层星轨与开普勒二体星核** | 内外双层星轨随指针产生空间视差，破壳后由二阶牛顿迭代驱动 `e = 0.72` 高偏心率双星轨道、拱线进动与参考系锚定。 |
| **磁吸星门与独立双星域页面** | 磁吸流光入口支持点击、滚轮或上滑唤醒星核，并可曲率跃迁至 `/aster`（Three.js 3D / 2.5D 看板娘、手记与歌单）与 `/viikly`（工程实验室）。 |

---

## 项目架构

```text
gemini-chan-space/
├── docs/
│   └── preview.png                        # 首页视觉预览截图
├── public/
│   ├── images/
│   │   ├── gemini-form-01.webp            # 2.5D 全息看板 · 观星魔女立绘
│   │   └── gemini-form-03.webp            # 2.5D 全息看板 · 星核礼装立绘
│   ├── models/
│   │   └── gemini-chan.glb                # Three.js 3D 看板娘模型（Meshopt 压缩）
│   ├── favicon.svg                        # 站点图标
│   └── og-preview.png                     # Open Graph 社交分享预览图
├── src/
│   ├── config/
│   │   └── geminiConfig.js                # 角色台词、域名常量与彩蛋配置中心
│   ├── hooks/
│   │   └── useGeminiPersona.js            # 看板娘台词、心情与好感度持久化 Hook
│   ├── utils/
│   │   └── deviceCapability.js            # WebGL2 / 低功耗 / 减弱动态效果探测
│   ├── components/
│   │   ├── gemini/
│   │   │   ├── characterForms.js          # 立绘形态清单、占位文案与热区标定
│   │   │   ├── dialogues.js               # 看板娘互动台词数据
│   │   │   ├── GeminiHoloCard.jsx         # 2.5D 全息分层立绘卡（视差与待机占位）
│   │   │   └── GeminiModelStage.jsx       # Three.js 原生 3D 舞台（按需懒加载）
│   │   ├── InteractiveGeminiStage.jsx     # 看板娘容器（3D / 2.5D 切换与异常降级）
│   │   ├── LandingHero.jsx                # 欢迎首屏、目镜分划板与磁吸流光按钮
│   │   ├── RouteErrorBoundary.jsx         # 路由懒加载失败兜底与重试恢复边界
│   │   └── StarfieldCanvas.jsx            # Canvas 星空粒子、引力与开普勒双星引擎
│   ├── pages/
│   │   ├── AsterPage.jsx                  # /aster 灵感观测台独立页面
│   │   └── ViiklyPage.jsx                 # /viikly 极客造物局独立页面
│   ├── index.css                          # 字体定义与关键帧动效
│   ├── main.jsx                           # Fontsource 自托管字体引入与挂载入口
│   └── App.jsx                            # 顶层路由、状态与懒加载调度器
└── index.html                             # 站点元数据与 Open Graph 标签
```

---

## 快速启动

```bash
# 1. 克隆仓库并进入目录
git clone https://github.com/Viikly/gemini-chan-space.git
cd gemini-chan-space

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器
npm run dev

# 4. 构建生产环境静态产物
npm run build
```

### 部署注意（SPA 路由回退）

站点使用 History 路由（`/aster`、`/viikly`），Nginx 需要把未知路径回退到 `index.html`，否则刷新子页面会 404：

```nginx
location / { try_files $uri $uri/ /index.html; }
```

3D 看板娘模型文件位于 `public/models/gemini-chan.glb`（采用 Meshopt 压缩）。建议为 `/models/` 单独关闭 SPA 回退，避免模型文件缺失时错误返回 `index.html`：

```nginx
location /models/ { try_files $uri =404; }
```

---

## 路线图

- [x] **Phase 01 · 星穹欢迎首屏：** 星空粒子引擎、四角星芒点击烟花、磁吸星门与模块化架构重构
- [ ] **Phase 02 · 星穹核心区内容页：** 专属看板娘互动台词系统与实用工具面板
- [ ] **Phase 03 · 自动化部署上线：** GitHub Actions CI/CD 流水线对接阿里云 ECS 与 Nginx HTTPS 配置

---

<div align="center">
  <sub>Crafted with stardust & Magerquark by <strong>Viikly</strong> & <strong>Gemini-Chan</strong> ✦</sub>
</div>
