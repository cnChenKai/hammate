# HamMate（火腿助手）— 实施任务清单

按顺序执行，一次一个任务，做完跑 `npm run build` 验证通过再继续。

- [x] 1. 项目脚手架
  - [x] 1.1 用 Vite 创建 React + TypeScript 项目，装 Tailwind CSS 与 vite-plugin-pwa
  - [x] 1.2 复制 `data/question-bank-a-2025.json` 与 `data/LK0944.jpg` 到项目中（JSON 用 import 引入，图片放 `public/images/`）
  - [x] 1.3 按 structure.md 建好 `src/` 目录结构（types、lib、data、components、pages）
  - [x] 1.4 跑通 `npm run dev`，浏览器能看到默认页
  - _需求：需求 6_

- [x] 2. 数据层与工具库
  - [x] 2.1 写 `src/types.ts`（Question、ChapterProgress、ExamSession、QSOEntry、BandEntry）
  - [x] 2.2 写 `src/lib/quiz.ts`：加载题库、章节索引、抽题算法、判分函数、图解映射
  - [x] 2.3 写 `src/lib/storage.ts`：localStorage 读写封装（`hammate.*` 前缀）
  - [x] 2.4 验证：题库加载后共 683 题（547 单选 + 136 多选），章节 50 个；抽题每次 32 单选 + 8 多选、无重复
  - _需求：需求 9、需求 3_

- [x] 3. 应用外壳与导航
  - [x] 3.1 写 `App.tsx`：底部 Tab 导航（刷题 / 考试 / 频段 / 指南 / 日志），移动端优先布局，桌面端居中窄栏
  - [x] 3.2 写 `components/BottomNav.tsx`
  - [x] 3.3 五个页面先放占位内容，导航切换可用
  - _需求：需求 6_

- [x] 4. 刷题功能
  - [x] 4.1 写 `components/QuestionCard.tsx`：题干、选项（单选单选 / 多选多选）、图解显示、答后反馈（对错 + 正确答案）
  - [x] 4.2 写 `components/ChapterList.tsx`：章节列表、每章题数与已做题数
  - [x] 4.3 写 `pages/PracticePage.tsx`：选章节 → 逐题练习 → 进度保存（localStorage）→ 答错进错题本
  - [x] 4.4 验证：刷一章题，刷新页面后进度还在；答错的题出现在错题本
  - _需求：需求 1、需求 2_

- [x] 5. 错题本
  - [x] 5.1 在刷题页内加"错题本"入口：错题列表、错题总数
  - [x] 5.2 错题重做：答对移出、答错保留；一键清空（需确认）
  - _需求：需求 2_

- [x] 6. 模拟考试
  - [x] 6.1 写 `pages/ExamPage.tsx`：开始考试（抽 40 题）→ 逐题作答（上一题/下一题）→ 40 分钟倒计时（到时自动交卷）
  - [x] 6.2 交卷后显示得分、通过/未通过（≥30 通过）、用时
  - [x] 6.3 考试回顾：逐题显示自己的答案、正确答案与对错
  - [x] 6.4 验证：做一次完整考试，判分与回顾正确；倒计时到时自动交卷
  - _需求：需求 3_

- [x] 7. 频段查询
  - [x] 7.1 写 `src/data/bands.ts`：A 类频段数据（144–148MHz、430–440MHz 及细分用途、卫星段、中继频差），每条标注依据题号，无法溯源的标"待核实"
  - [x] 7.2 写 `pages/BandsPage.tsx`：频段表展示 + 按用途筛选
  - _需求：需求 4_

- [x] 8. 操作指南
  - [x] 8.1 写 `src/data/guides.ts`：拿证流程、设台流程、呼号分区表、通联术语（Q 简语、拼写字母表、信号报告），无法溯源的标"待核实"
  - [x] 8.2 写 `pages/GuidesPage.tsx`：四类指南展示
  - _需求：需求 5_

- [x] 9. 通联日志（P1）
  - [x] 9.1 写 `pages/LogbookPage.tsx`：新建日志（日期、呼号、频段、模式、信号报告、备注）、列表倒序、按呼号/频段搜索、删除（需确认）
  - [x] 9.2 数据存 localStorage（`hammate.qso`）
  - _需求：需求 7_

- [x] 10. 考试资讯（P1）
  - [x] 10.1 在指南页内加"考试资讯"条目：2027 年考试计划与报名入口链接，时间与链接标注"待核实"
  - _需求：需求 8_

- [ ] 11. PWA、部署与提交材料
  - [x] 11.1 配好 vite-plugin-pwa 与 Manifest（含 192px、512px 图标占位图）
  - [x] 11.2 验证离线：首次加载后开飞行模式，刷新页面仍能刷题
  - [ ] 11.3 `vite.config.ts` 设 `base: '/hammate/'`，部署到 GitHub Pages，拿到公开链接并验证
  - [x] 11.4 写项目 README.md（含 P2 Roadmap：QSL 卡片管理、摩尔斯电码练习、中继台地图）
  - [ ] 11.5 确认仓库根目录有 `.kiro` 且未被 .gitignore 忽略；确认 LICENSE（MIT）在仓库里
  - _需求：需求 6、需求 9_
