# HamMate（火腿助手）— 设计文档

## 架构总览

纯前端单页应用（SPA），无后端、无账号系统。React 19 + Vite + TypeScript + Tailwind CSS，vite-plugin-pwa 提供离线与安装能力，部署到 GitHub Pages。

```
用户 ──► PWA（React SPA）
          ├── 数据层：题库 JSON（静态打包）+ localStorage（用户数据）
          ├── 页面：刷题 / 模拟考试 / 频段 / 指南 / 日志（P1）
          └── 工具库：抽题与判分（quiz.ts）、存储封装（storage.ts）
```

## 数据模型

```typescript
// 题库题目（与 question-bank-a-2025.json 的字段一一对应）
interface Question {
  id: string;        // 题号，如 "MC1-0003"（MC1=单选，MC2=多选）
  chapter: string;   // 章节，如 "1.1.1 法规依据与管理机构"
  question: string;  // 题干原文
  options: string[]; // 选项数组，顺序即 A/B/C/D
  answer: string;    // 答案字母，如 "A" 或 "AC"
  type: 'single' | 'multiple';
}

// 章节进度（localStorage: hammate.progress）
interface ChapterProgress {
  [chapter: string]: {
    done: string[];  // 已做题号
    wrong: string[]; // 答错题号
  };
}

// 错题本（localStorage: hammate.wrong）：题号数组
type WrongList = string[];

// 模拟考试会话（内存中维护，交卷后可保存成绩到 hammate.exams）
interface ExamSession {
  questions: Question[];          // 40 题
  answers: Record<string, string[]>; // 题号 → 用户所选字母
  startedAt: number;              // 开始时间戳
  timeLeft: number;               // 剩余秒数（40 分钟）
}

// 通联日志（localStorage: hammate.qso）
interface QSOEntry {
  id: string;
  datetime: string;   // ISO 时间
  callsign: string;   // 对方呼号
  band: string;       // 如 "144MHz"
  mode: string;       // 如 "FM"
  rst: string;        // 信号报告，如 "59"
  notes: string;
}

// 频段条目（src/data/bands.ts，静态数据）
interface BandEntry {
  band: string;       // 如 "144–148 MHz"
  name: string;       // 如 "2 米波段"
  usage: string;      // 用途，如 "话音联络 / 卫星业务 / 中继"
  range: string;      // 细分频率范围
  notes: string;      // 注意事项
  source: string;     // 依据题号，如 "MC1-0193"
}
```

## 核心算法

### 模拟考试抽题

1. 把题库按 `type` 分成单选池（547 题）与多选池（136 题）。
2. 单选池随机抽 32 道，多选池随机抽 8 道（Fisher–Yates 洗牌后取前 N 道）。
3. 40 道题合并后再洗牌一次，避免单选多选扎堆。
4. 每次开始考试重新抽取；同一场考试内题目顺序固定。

### 判分

- 单选：用户所选字母 == `answer` 即 1 分，否则 0 分。
- 多选：用户所选字母集合与 `answer` 字母集合完全相等才 1 分（少选、多选、错选都 0 分），与真实考试规则一致。
- 总分 40 分，≥ 30 分通过。

### 图解映射

唯一带图解的题目是 MC1-0665，对应图片 `data/LK0944.jpg`。映射关系写在 `src/lib/quiz.ts`：

```typescript
export const QUESTION_IMAGES: Record<string, string> = {
  'MC1-0665': '/images/LK0944.jpg',
};
```

构建时把图片拷入 `public/images/`。

## 组件划分

| 组件/页面 | 职责 |
|---|---|
| `App.tsx` | 底部 Tab 导航，五个页面之间切换 |
| `pages/PracticePage.tsx` | 章节列表 + 刷题会话（需求 1、2） |
| `pages/ExamPage.tsx` | 模拟考试：抽题、倒计时、答题、交卷、回顾（需求 3） |
| `pages/BandsPage.tsx` | 频段表 + 用途筛选（需求 4） |
| `pages/GuidesPage.tsx` | 四类指南（需求 5） |
| `pages/LogbookPage.tsx` | 通联日志增删查（需求 7，P1） |
| `components/QuestionCard.tsx` | 题目展示：题干、选项（单选/多选）、图解、答后反馈 |
| `components/ChapterList.tsx` | 章节列表与进度 |
| `components/BottomNav.tsx` | 底部导航栏 |
| `lib/quiz.ts` | 抽题、判分、章节索引、图解映射 |
| `lib/storage.ts` | localStorage 读写封装（键名统一 `hammate.*` 前缀） |

## 频段与指南内容来源

内容事实以题库题目为准，整理时对照以下题目（答案即正确口径）：

- 频段范围与业务地位：MC1-0193（2 米波段）、MC1-0194（0.7 米波段）、MC1-0195（430–440MHz 次要业务）、章节 1.7.1、1.7.2
- 话音段与卫星段：MC1-0236、MC1-0237（144.035–145.800MHz 话音段）、MC1-0241、MC1-0242（卫星段）
- 中继频差：MC1-0110、MC1-0282
- 呼号分区：章节 1.4.2（我国业余电台分区号）
- 拿证与设台：章节 1.2.1、1.3.2、1.4.1
- 通联术语：章节 2.1.5（拼写字母表）、2.2.1（CQ 呼叫与信号报告）、2.4.1（Q 简语）、2.4.2（常用缩语）

整理时如发现题目表述与常识冲突，以题目答案为准；题目里没有的信息标注"待核实"，不编造。

## PWA 配置

- `vite-plugin-pwa`，`registerType: 'autoUpdate'`。
- 预缓存：应用外壳（index.html、JS、CSS）+ 题库 JSON + 图解图片，保证首次加载后离线可刷题。
- Manifest：name "HamMate 火腿助手"，中文，`display: standalone`，主题色深蓝；图标放在 `public/icons/`（需要 192px 与 512px 各一张，简单起见可用纯色 + 字母 H 的 SVG 转 PNG，或让 Kiro 生成占位图后用户再替换）。

## 部署

- GitHub Pages：`vite.config.ts` 里 `base: '/hammate/'`（仓库名 hammate），用 GitHub Actions 或 `gh-pages` 分支发布。
- 发布后验证：公开链接打开、刷题可用、断网后刷新仍可用。

## 测试策略

- 单元测试（Vitest，如脚手架自带则用它；否则先不引测试框架，改做手动验证）：
  - 抽题：每次抽 40 题，单选恰好 32、多选恰好 8，无重复题号。
  - 判分：单选对/错；多选全对、少选、多选、错选四种情况。
- 手动验收清单（每个任务做完后过一遍）：
  - 刷题：章节列表题数与题库一致；答对答错反馈正确；错题进错题本；刷新后进度还在。
  - 考试：40 分钟倒计时走字；到时自动交卷；得分与逐题回顾正确。
  - 离线：首次加载后开飞行模式，刷新页面仍能刷题。
