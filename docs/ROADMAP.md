# DiffPrism 8 周 MVP 路线图（目标：2027 年 2 月底前上线交付）

> **铁律**：每周只交付一个可独立运行、可测试的垂直切片；严禁在底座没跑通前堆砌炫酷前端特效。

## 里程碑总览

| 周期 | 阶段目标 | 可验证交付物 | 简历/工程沉淀 |
| :--- | :--- | :--- | :--- |
| **Week 1** | 吃透契约 + 跑通本地 Git Diff 与 AST 契约提取 | `@diffprism/core` 可解析真实仓库 `git diff`，用 `ts-morph` 提取导出符号与 TS 类型/Props 变更；`cli` 终端打印变更摘要 | 真正掌握 TS Compiler API / AST 实战，能立刻拿来审自己公司组件库 |
| **Week 2** | 仓库依赖图 + Blast Radius 影响面分析 | 构建项目 Import/Symbol 依赖图，支持 1-hop / 2-hop 下游影响文件与调用方追踪 + 完整边界单测 | 复用图遍历建模功底，解决“改一行炸一片”依赖盲区 |
| **Week 3** | 风险分层器（P0/P1/P2）+ 3 个确定性规则插件 | 自动将千行 Diff 分为红/黄/灰三层；上线 `ts-contract-guard` 与 `design-system-guard`（含 Token 硬编码 & Figma Code Connect 校验） | 落地确定性门禁（Deterministic Gate），零幻觉拦截低级与契约错误 |
| **Week 4** | 封装 MCP Server（Shift-Left 左移自检） | `@diffprism/mcp-server` 接入 Cursor / Claude Code / Antigravity，AI 改完代码可自动调用 `analyze_diff_impact` 自检修复 | 落地 2026 核心标准协议 MCP + Zod 严格入参校验 |
| **Week 5** | 异源 LLM 深度复核 + 团队规范 RAG | 仅将 P0/P1 + Blast Radius 精简上下文喂给异源模型，结合项目规范文档做高置信度逻辑审查，严格过滤低价值噪音 | 落地上下文裁剪（Context Engineering）与混合静态+语义审查架构 |
| **Week 6** | Web Review Map 审阅台 MVP（`apps/web`） | 本地启动的交互式审查台：左侧依赖影响图 + 中间红/黄/灰三层折叠 Diff + 右侧契约/告警清单 | 发挥前端交互审美，做出可录制 60 秒震撼演示视频的产品界面 |
| **Week 7** | 搭建 Eval Benchmark 评测集与量化调优 | 收集/构造 50+ 个含真实注入 Bug 与契约破坏的 TS PR 样本，跑通 `纯 LLM` vs `DiffPrism 混合架构` 对比脚本 | 产出一手简历硬指标：Recall 检出率、FPR 误报率、Token 压缩比、审阅耗时降幅 |
| **Week 8** | 开源发布 + 真实反馈迭代 + 简历包装 | 完善中英文 README、录制 60 秒实测演示视频发 GitHub / 掘金 / 小红书 / X；根据反馈修第一批真实 Issue | 完整开源代表作 + 真实社区反馈 + 面试架构讲稿定稿 |

## 明确的 Non-Goals（MVP 阶段坚决不做）

- 不做 Python / Java / Go 多语言支持（MVP 阶段只把 **TypeScript / React / Vue / Node.js** 打穿到极致）；
- 不做多租户企业计费、复杂登录注册后台（先做成开箱即用的本地 CLI + MCP + 本地 Web UI + GitHub Action）；
- 不做“泛泛的聊天机器人式代码问答”，死守 **契约分层 + 影响面 + 确定性门禁** 核心卖点。
