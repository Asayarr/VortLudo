<div align="center">

<img src="./app-icon.png" width="96" height="96" alt="VortLudo Icon" />

# VortLudo · 世界语《小丑牌》

**Esperanta Karto-Ludo** — 一款 100% 本地离线可玩、暗黑像素牌桌风的世界语单词卡牌肉鸽（在线网页版 & Windows x64 桌面端）

[![Play Online](https://img.shields.io/badge/Play%20Online-GitHub%20Pages-38c26d?style=flat-square)](https://asayarr.github.io/VortLudo/)
[![Release](https://img.shields.io/github/v/release/Asayarr/VortLudo?style=flat-square&color=38c26d)](https://github.com/Asayarr/VortLudo/releases/latest)
[![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Windows%20x64-2e8df0?style=flat-square)](#在线网页版与桌面端下载)
[![Stack](https://img.shields.io/badge/Tauri%20v2-React%2019%20%2B%20TypeScript-f5b935?style=flat-square)](#技术栈与目录结构)
[![Vocab](https://img.shields.io/badge/Vocab-800%20Words%20%28ZH%2FEN%2FEO%29%20%2B%2045%20Tabelvortoj-c482ff?style=flat-square)](#核心特色)
[![Tests](https://img.shields.io/badge/Vitest-960%20Passing-38c26d?style=flat-square)](#本地开发与构建)

[立即在线试玩（Web）](https://asayarr.github.io/VortLudo/) · [English (`?lang=en`)](https://asayarr.github.io/VortLudo/?lang=en) · [Esperanto (`?lang=eo`)](https://asayarr.github.io/VortLudo/?lang=eo) · [下载桌面版](https://github.com/Asayarr/VortLudo/releases/latest) · [核心玩法](#牌型阶梯与基础分) · [自定义词表](#自定义导入词表)

</div>

---

## 项目简介

**VortLudo** 将《小丑牌（Balatro）》的牌桌肉鸽构筑快感与世界语 16 条基本语法及粘着构词法深度融合：

- **四花色对应四大实词词性**：`♠ 名词 (-o)` · `♥ 形容词 (-a)` · `♣ 动词 (-i)` · `♦ 副词 (-e)`
- **打词卡、答词义、叠小丑、改材质、撕补充包、升星球牌型、博弈跳关标签**
- 左上角常驻 **Q 版像素风柴门霍夫博士（Dr. L. L. Zamenhof）** 陪玩吐槽，外加内置 2 分钟真牌桌实操新手教程，零门槛即可上手。

---

## 在线网页版与桌面端下载

### 在线网页版（免下载 · 桌面 / 手机 / 平板浏览器直玩）

- **简体中文界面**：[https://asayarr.github.io/VortLudo/](https://asayarr.github.io/VortLudo/)
- **English Interface & Definitions**：[https://asayarr.github.io/VortLudo/?lang=en](https://asayarr.github.io/VortLudo/?lang=en)
- **Pura Esperanto (PIV-stila)**：[https://asayarr.github.io/VortLudo/?lang=eo](https://asayarr.github.io/VortLudo/?lang=eo)

> 网页版完整包含 800 词中/英/纯世界语三语释义库、词根派生树、45 关联词矩阵、24 成就与 8 款柴门霍夫皮肤、10 大硬核挑战、像素战报卡 PNG 导出、手机/平板触屏适配、WebGL 旋涡桌布、Web Audio 自适应配乐音效与 `mespeak` 离线世界语朗读，进度自动保存在本地浏览器 `localStorage`（仅老板键 `F9` / `Ctrl+Alt+H` 与窗口置顶 `F8` 为 Windows 桌面端专属）。
>
> *Por internaciaj samideanoj*: Ekde v1.5.0, VortLudo plene subtenas **la anglan (`?lang=en`)** kaj **puran Esperanton kun PIV-stilaj difinoj (`?lang=eo`)** por ĉiuj 800 vortoj, kune kun poŝtelefona / tabulkomputila tuŝ-interfaco!

### Windows x64 桌面端（单文件约 4.2 MB · 100% 离线）

前往 [GitHub Releases](https://github.com/Asayarr/VortLudo/releases/latest) 下载：

| 发行文件 | 说明 |
| :--- | :--- |
| `VortLudo-v1.6.1-Windows-x64.exe` | 单文件绿色免安装版，下载双击即玩（约 4.2 MB） |
| `VortLudo-v1.6.1-Windows-x64.zip` | 便携压缩包（内含 `VortLudo.exe` 与 `README.md`） |
| `SHA256SUMS.txt` | 发行包 SHA-256 校验值 |

> **运行要求**：Windows 10 / 11（64 位），使用系统内置 Edge WebView2 运行时；无需联网，全部词库、音效与世界语语音合成均 100% 本地离线运行。

---

## 核心特色

### 1. 庞大世界语知识体系与图鉴
- **800 精选内置词库（中 / EN / 纯 EO 三语释义）+ 74 枚原创 12×12 像素图标（v1.5 国际版升级）**：覆盖 6 大主题卡包（核心、KS 社交旅行、自然、生活、思维情感、词缀派生），全量词条自带英文释义与 PIV 风格纯世界语释义；顶栏一键切换 `中文 / EN / EO`，牌桌答题、词卡与图鉴搜索同步切换。
- **可视化「词根派生树（Radika Arbo）」**：在词典中按词根将词族展开为「核心基词 → 单层词缀派生 → 多层复合派生」三层分支树，支持 x-法/中文搜索、按规模/熟记率/字母排序，点击节点即可离线朗读与查看 IPA/例句。
- **45 关联词互动矩阵（Tabelvortoj）**：完整收录 `ki- / ti- / i- / ĉi- / neni-` × `-u / -o / -a / -e / -el / -al / -am / -om / -es` 五行九列矩阵，内置 **探索图鉴**（悬停拆解公式 + 朗读 + 记忆口诀）与 **盲填速测模式**（点亮永久存档并联动局内小丑）。
- **100% 离线世界语电子合成发音（eSpeak `eo`）**：内置标准世界语语音表、音节重音与 IPA 标注（如 `mal-sa-nu-LE-jo`），支持 `75–150 WPM` 语速调节与试听，任意内置词及自定义词均可离线朗读。

### 2. 原汁原味的暗黑像素牌桌肉鸽
- **6 步交互式新手教程（Lernilo）**：由柴门霍夫博士手把手带打的 2 分钟实操局，覆盖反义对决、钢铁手牌、词族燃火、小丑左右排序、撕魔导修牌包、跳关标签与毕业考官实战（不污染正式统计，自带防翻车护栏）。
- **60fps《小丑牌》级物理动效与像素粒子演出（v1.3）**：纯 TS 弹簧阻尼 3D 词卡（独立相位呼吸摇曳、选中保留 3D 倾斜与动态阴影、悬停邻牌避让、FLIP 排序滑移、世界语绿星 3D 翻牌、弃牌凌空右飞）、60fps 像素粒子画布（筹码/倍率/×倍率爆发、玻璃碎裂多边形碴、旋转金币弧线飞入、计分盒真像素橘焰/蓝紫等离子火、过关彩带）、滚轮跳字 HUD、过关逐行响币 Cash-Out 点钞，并完整支持低功耗与系统减弱动态降级。
- **逐张锚定结算演出 & 三阶爆分火焰（v1.6 升级）**：打出牌、留在手牌中的钢铁卡与顶部小丑渐进加速逐一弹跳摇晃并弹出对应数值气泡；实时分数达标燃起**橙红烈焰**，超目标 `2×` 升级为**蓝紫烈焰**，突破 `100,000`（无尽 `50,000+` 或 `5×` 目标）更触发**三阶超新星紫焰**；支持 `1× / 2×` 倍速切换、点击快进，以及**手牌直接拖曳重排**（精准控制左右计分顺序与重触发卡位）。
- **6 套特色起始牌组 & 5 阶筹码难度（v1.4）**：开局可自由切换「绿星经典 / 构词狂人 / 玻璃赌徒 / 词族速攻 / KS 漫游 / 极简修牌」6 套构筑牌组，并挑战白 / 红 / 绿 / 黑 / 金 5 阶累积筹码难度，通关 Ante 8 后在对应牌组加盖专属筹码印章。
- **10 枚商店永久优惠券（Kuponoj · v1.4）**：每个 Ante 在商店限量刷新 1 枚全局永久增益券（手牌上限 +1、出牌/弃牌 +1、绿星金库利息翻倍、全场 75 折、货架扩容、小丑王冠 +1 槽位、闪光工坊 5 选 1 补充包、观星天文台等），跨刷新留存并在顶栏实时展示徽章。
- **30 张词缀小丑牌（v1.4 扩容）**：涵盖成长连击、词缀重触发、尾牌三响、手牌钢铁/黄金共鸣、玻璃碎裂复利、金币转倍率、动词/副词花色流、错词涅槃赏金、星轨共鸣，以及彩蛋 `KS-Volontulo` 与联动 45 关联词矩阵的 **`45 宫格大师（Tabel-Mastro）`**。支持顶部 `◀ ▶` 按钮或**鼠标直接拖拽**自由调整结算顺序。
- **4 种卡牌材质 + 3 种闪卡镀层 + 4 种蜡封印章（v1.6 三层自由叠加）**：
  - **材质**：玻璃卡（答对 `×2`，答错必碎 / 答对 25% 碎裂移除）、钢铁卡（留手牌每次结算 `×1.5`）、黄金卡（留手牌过关 `+$3`）、幸运卡（35% `+15` 倍率 / 20% `+$4`）。
  - **镀层**：闪箔（`+50` 筹码）、全息（`+10` 倍率）、多彩（`×1.5` 倍率），均带鼠标联动反光特效。
  - **蜡封（Sigeloj · v1.6）**：红蜡封（计分与留手钢铁额外重触发 `+1` 次）、蓝蜡封（过关留手自动将最终牌型升 `+1` 级）、金蜡封（答对计分每次 `+$3`）、紫蜡封（主动弃牌免费生成 1 张随机卷轴）。
- **商店 5 类密封补充包、幽灵秘典与负片/多彩小丑（v1.6）**：新增高风险高回报**幽灵秘典包（Spektrapako）**——内含 8 张幽灵卡（灵质负片 `NEG +1` 小丑槽、虹彩献祭附魔多彩小丑 `×1.5`、四色蜡封烙印、幽灵玻璃化、稀有**黑洞奇点** 10 牌型全员 `+1` 级）；商店亦有概率自然刷出**负片小丑**，满槽可直接突破上限扩槽；左侧 HUD 点击「牌堆」可随时打开**牌库检视器**查看四花色、蜡封统计与 `≥3` 同根词族雷达。
- **10 大 Balatro 风格预设硬核挑战（Defioj · v1.5）**：在开局配置页一键切换「10 大挑战」页签——体验**玻璃大炮、无丑独行、反义世界、铁壁零弃、黄金银行家、词缀工厂、极简十六牌、KS 环游马拉松、闪电快答、十王试炼** 10 种定制规则与专属牌库，通关永久加盖挑战印章。
- **24 项成就墙 + 8 款可解锁 Q 版柴门霍夫像素皮肤 + 像素战报卡 PNG 导出（v1.5）**：解锁成就自动点亮衣橱里的限定像素皮肤（经典绿星、KS 志愿者荧光绿马甲、墨镜牌神、词根侦探、星际宇航员、构词大魔导、金筹大帝、霓虹赛博博士），结算界面支持一键生成 1600×920 高清像素战报海报并下载 PNG 或复制到剪贴板。
- **3 栏盲注路线 & 6 种跳关标签 & 10 位 Boss 考官 & Ante 1–8 + 无尽指数宇宙（v1.6）**：包含 10 种特色 Boss 机制、4 种出牌答题模式（世→中/英/纯世、释义→世、构词拼装、真假快判），通关 Ante 8 后进入真正陡峭指数攀升的**无尽模式（Ante 9–15+）**，支持科学计数法（`1.80e6` / `4.20e7`）防溢出显示、无尽阶位徽章与无尽阵亡里程碑战报。

### 3. 100% 原创视听、移动端触屏与桌面端摸鱼体验
- **全自研视听引擎**：WebGL 实时流动旋涡桌布 Shader、CRT 扫描线滤镜、Web Audio 自适应 3 氛围 Lo-fi 爵士配乐（牌局/商店/Boss 无缝切换）与连击升调复古音效，提供省电模式开关。
- **中 / 英 / 世界语三语界面 + 手机/平板触屏响应式（v1.5）**：支持 `?lang=zh|en|eo` 直达；手机与平板浏览器自动切换为顶置紧凑 HUD、横向触控手牌与单列弹窗，随手掏出手机也能搓牌背词。
- **三档字体自由切换（v1.6.1）**：顶栏 `Aa` 一键循环切换「**复古像素** / **正文清晰（标题像素混排）** / **全界面清晰**」，设置面板内置实时对比预览并自动持久化，亦支持 `?font=pixel|hybrid|clean` URL 参数直达（如 `?lang=en&font=clean`），拉丁字母与世界语带帽字母 `ĉ ĝ ĥ ĵ ŝ ŭ` 阅读零别扭。
- **Windows 桌面增强**：无边框像素顶栏、全局老板键（`Ctrl+Alt+H`）隐藏至系统托盘并自动静音、`F8` 窗口置顶、`F11` 全屏切换、原子写入本机自动存档。

---

## 牌型阶梯与基础分

| 阶梯 | 牌型（中文 / Esperanto） | 组成条件 | 基础筹码 × 倍率 |
| :---: | :--- | :--- | :---: |
| 1 | **词根大满贯** · *Radika Kvaropo* | 4 张共享同一词根 | `100 × 8` |
| 2 | **词族三连** · *Vortfamilio* | 3 张共享同一词根 | `65 × 6` |
| 3 | **同性四连** · *Samspeca Kvaropo* | 4 张同一词性花色 | `50 × 5` |
| 4 | **同缀三连** · *Afiksa Triopo* | 至少 3 张共享同一前/后缀 | `40 × 4` |
| 5 | **四性拼盘** · *Plena Frazo* | 4 张覆盖 `-o / -a / -i / -e` 全部词性 | `35 × 4` |
| 6 | **反义对决** · *Kontraŭparo* | 包含同词根的 `X` 与 `mal-X` | `35 × 3` |
| 7 | **同性三连** · *Gramatika Triopo* | 3 张同一词性花色 | `30 × 3` |
| 8 | **同根对子** · *Vortparo* | 2 张共享同一词根 | `25 × 2` |
| 9 | **同性双连** · *Samspeca Paro* | 2 张同一词性花色 | `15 × 2` |
| 10 | **单词** · *Unuopa Vorto* | 任意 1 张答对的词卡 | `10 × 1` |

> 可通过商店购买「星球卷轴（Planedoj）」或拆开「天体星球包」永久提升任意牌型的等级与基础分。

---

## 快捷键速查

| 按键 | 功能 |
| :--- | :--- |
| `1` – `9` | 选中 / 取消选中对应手牌（支持扩容至 8–9 张手牌） |
| `Space` / `Enter` | 出牌作答（答题弹窗中按 `1`–`4` 选答案，按 `R` 重听发音） |
| `D` | 弃掉已选词卡并重抽 |
| `Esc` | 关闭当前弹窗或清空选中手牌 |
| `V` / `H` | 打开「词典图鉴」/ 打开「10 级牌型交互演示台」 |
| `F8` | 窗口置顶开关 |
| `F9` / `Ctrl+Alt+H` | 老板键：隐藏至系统托盘并自动静音 BGM（`Ctrl+Alt+H` 为全局热键） |
| `F11` | 全屏 / 窗口切换 |

---

## 自定义导入词表

打开 **词典图鉴 → 导入词表**，粘贴 JSON 数组即可导入本机并自动参与抽牌、朗读与词根树分组（自动识别 `-o / -a / -i / -e` 词性并自动转换 `cx gx hx jx sx ux` 为带帽字母）：

```json
[
  {
    "eo": "biciklo",
    "zh": "自行车",
    "exEo": "Mi veturas per biciklo.",
    "exZh": "我骑自行车出行。"
  },
  {
    "eo": "cxokolado",
    "zh": "巧克力",
    "exEo": "La ĉokolado estas dolĉa.",
    "exZh": "巧克力很甜。"
  }
]
```

---

## 技术栈与目录结构

- **桌面壳**：Tauri v2（Rust + `tauri-plugin-global-shortcut` + 系统托盘）
- **前端界面**：React 19 + TypeScript 5.9 + Vite 7 + Zustand 5
- **离线发音与音频**：`mespeak`（eSpeak `eo` 语音包）+ 纯 Web Audio API 实时合成
- **测试框架**：Vitest 3（17 个测试文件，960 条自动化校验）

```text
VortLudo/
├── src/
│   ├── audio/        # Web Audio 合成音效、自适应 Lo-fi BGM、离线世界语 TTS
│   ├── components/   # 牌桌 UI、开局配置与挑战、成就皮肤衣橱、战报卡弹窗、词卡特效、补充包、词根树、45 关联词、柴门霍夫
│   ├── data/         # 800 词库与 EN/EO 释义、74 像素图标、6 牌组、5 筹码、10 挑战、24 成就、8 皮肤、10 优惠券、30 小丑、45 关联词
│   ├── engine/       # 牌型判定、计分引擎、构词与音韵、SM-2、成就判定、Canvas 战报卡、教程状态机、Zustand Store 与单测
│   ├── i18n/         # 简体中文 / English / Esperanto 三语词典
│   ├── motion/       # 纯 TS 60fps 弹簧物理、FLIP 布局滑移、滚轮数字与粒子 FX 事件总线
│   ├── platform/     # Tauri 桌面桥接与浏览器降级
│   └── styles/       # 暗黑像素主题、60fps 动效、v1.5/v1.6 样式、三档字体模式与手机/平板响应式样式
├── src-tauri/        # Rust 原生窗口、全局快捷键、托盘与原子存档读写
└── scripts/          # 像素应用图标生成脚本
```

### 存档位置
- **Windows 桌面版**：`%APPDATA%\com.asayarr.vortludo\save.json`（临时文件写入后原子替换，防意外断电损档）
- **在线网页版 / 浏览器预览**：自动存储至当前浏览器 `localStorage`（`vortludo-save`）

---

## 本地开发与构建

前置环境：Node.js 20+、`pnpm` 10+、Rust 1.80+（Windows MSVC 工具链）。

```powershell
# 安装依赖
pnpm install

# 运行全部单元测试（960 项）
pnpm test

# 类型检查与前端生产构建
pnpm build

# 启动桌面热更新开发预览
pnpm tauri dev

# 构建 Release 单文件 Windows 可执行程序
# 产物位置：src-tauri/target/release/vortludo.exe
pnpm tauri build --no-bundle
```

---

## 贡献者与致谢

### Contributors
- **[@Asayarr](https://github.com/Asayarr)** — 项目发起、玩法策划、世界语构词校验与测试验收
- **Antigravity (Google DeepMind)** — 架构设计、全栈开发、原创像素视觉/Shader/合成配乐引擎、网页版适配与自动化测试协作

### 原创与致谢
- 玩法机制致敬《Balatro（小丑牌）》，本仓库全部视觉、Shader、像素图标、柴门霍夫肖像、合成音乐与代码均为 **100% 原创实现**，不包含任何第三方商业游戏素材。
- 字体使用开源 `@fontsource/pixelify-sans`；离线语音基于开源 `mespeak` / eSpeak 世界语语音数据。
- 献给所有热爱世界语的同道（Samideanoj）与 KS 志愿者们！
