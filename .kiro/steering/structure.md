# HamMate（火腿助手）— 仓库结构

```
hammate/
├── .kiro/
│   ├── steering/          # 产品/技术/结构说明（本文件所在处）
│   └── specs/hammate/     # requirements.md / design.md / tasks.md
├── data/
│   ├── question-bank-a-2025.json   # A 类题库 683 题（构建时拷入 public 或 import）
│   └── LK0944.jpg                  # 题目 MC1-0665 的图解
├── public/
│   └── icons/             # PWA 图标（manifest 用）
├── src/
│   ├── main.tsx           # 入口
│   ├── App.tsx            # 底部 Tab 导航 + 页面切换
│   ├── index.css          # Tailwind 入口与全局样式
│   ├── types.ts           # Question / ExamSession / QSOEntry 等类型
│   ├── data/
│   │   ├── bands.ts       # 频段表数据（以题库题目为依据）
│   │   └── guides.ts      # 指南内容数据
│   ├── lib/
│   │   ├── quiz.ts        # 抽题、判分、章节索引
│   │   └── storage.ts     # localStorage 读写封装
│   ├── components/
│   │   ├── QuestionCard.tsx    # 题目展示（单选/多选/图解）
│   │   ├── ChapterList.tsx     # 章节列表
│   │   └── BottomNav.tsx       # 底部导航
│   └── pages/
│   │   ├── PracticePage.tsx    # 刷题
│   │   ├── ExamPage.tsx        # 模拟考试
│   │   ├── BandsPage.tsx       # 频段查询
│   │   ├── GuidesPage.tsx      # 指南
│   │   └── LogbookPage.tsx     # 通联日志（P1）
├── index.html
├── vite.config.ts         # 含 PWA 插件配置；GitHub Pages 部署时 base 设为 /hammate/
├── package.json
├── LICENSE                # MIT
└── README.md              # 项目说明 + P2 Roadmap
```

## 命名约定

- 组件文件：PascalCase（如 `QuestionCard.tsx`）；工具函数文件：camelCase（如 `quiz.ts`）。
- localStorage 键统一加 `hammate.` 前缀：`hammate.progress`、`hammate.wrong`、`hammate.exams`、`hammate.qso`。
- 题目图解按题号映射：`MC1-0665 → LK0944.jpg`，映射关系写在 `src/lib/quiz.ts` 里，不要散落在组件中。

## 重要提醒

- `.kiro` 目录必须保留在仓库根目录，**不要**加进 `.gitignore`（Kiroween 提交要求）。
- `data/` 下的题库 JSON 是应用数据的一部分，构建时要确保打进包里（import 或拷入 public）。
