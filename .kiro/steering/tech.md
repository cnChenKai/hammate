# HamMate（火腿助手）— 技术栈与约定

## 技术栈

- **框架**：React 19 + Vite + TypeScript（strict 模式）
- **样式**：Tailwind CSS，移动端优先
- **PWA**：vite-plugin-pwa（Service Worker 缓存应用与题库，离线可用，可安装）
- **数据**：题库 JSON（`data/question-bank-a-2025.json`）作为静态资源打包进应用；用户数据（进度、错题、日志）只用 `localStorage`，不接任何后端
- **部署**：GitHub Pages（静态托管）

## 常用命令

```bash
npm run dev      # 本地开发
npm run build    # 构建（提交前必须通过）
npm run preview  # 本地预览构建产物
```

## 开发约定

- 界面语言：中文。代码标识符用英文，注释用中文。
- 组件按功能分目录（见 structure.md），一个组件一个文件。
- 题库数据是只读的：代码里不修改 JSON 内容；题目原文照录，不"修正"错字。
- 所有用户数据读写都经过 `src/lib/storage.ts` 统一封装，不要在组件里直接操作 `localStorage`。
- 判分规则写在 `src/lib/quiz.ts` 并加单元测试：单选答案相等即对；多选必须选全且不多选才算对（与真实考试一致）。
- 模拟考试抽题：单选题池随机抽 32 道，多选题池随机抽 8 道，合并后打乱顺序；每次考试重新抽。
- 频段与指南内容：必须以题库相关题目为事实依据（design.md 里有题目编号对照），无法溯源的数值标注"待核实"，不编造。
- 每个任务做完后跑 `npm run build` 验证通过再继续下一个任务。

## 依赖原则

- 能用 React + 标准库解决的不引新库。只允许引入：`vite-plugin-pwa`（PWA 必需）。
- 不引入路由库：用底部 Tab + 状态切换页面，MVP 够用。
