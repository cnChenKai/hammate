# HamMate 火腿助手

HamMate 是一款移动端优先的业余无线电 A 类备考与通联记录工具。它整合官方题库练习、模拟考试、频段速查、操作指南和本地通联日志。

## 当前功能

- 按章节练习题库，查看答题反馈并保存学习进度；错题可重做和清理。
- 进行 40 题、40 分钟模拟考试，并查看逐题回顾。
- 查询 A 类相关频段、用途、卫星示例与中继频差；频段条目标注题库依据。
- 查看拿证、设台、呼号分区和通联术语指南；未能从题库或官方来源确认的内容标为“待核实”。
- 记录 QSO 日期时间、对方呼号、频段、模式、信号报告和备注；按呼号或频段搜索，删除前确认。日志仅保存在当前设备的浏览器 `localStorage`（`hammate.qso`），不上传。
- 支持安装为 PWA；首次在线加载后可离线打开应用外壳、题库内容和题图。

## 本地运行

需要 Node.js 22 或兼容的较新版本。

```bash
npm ci
npm run dev
```

运行测试和生产构建：

```bash
npm test
npm run build
npm run preview
```

## 题库与信息来源

题库文件为 CRAC 2025 年 A 类题库，共 683 题（547 道单选、136 道多选）；应用保留原始题库 JSON。频段与指南数据在页面中标出题号来源。考试资讯页展示 CRAC 官方栏目与当前考生入口，但 2027 年考试计划及入口对具体批次的适用性仍标注“待核实”，请以正式公告为准。

## 部署

在线体验：[HamMate 火腿助手](https://cnchenkai.github.io/hammate/)。项目部署在 GitHub Pages，仓库名为 `hammate`，Vite `base` 为 `/hammate/`。`.github/workflows/pages.yml` 会在 `main` 或 `master` 分支更新及手动触发时构建并部署。

## P2 Roadmap

- QSL 卡片管理
- 摩尔斯电码练习
- 中继台地图

## License

MIT，详见 [LICENSE](LICENSE)。
