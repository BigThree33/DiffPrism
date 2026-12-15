# DiffPrism Eval Benchmark（阶段三 · Week 7）

> 决定项目在简历与面试中含金量的核心模块：**用可复现数据证明“确定性 AST + 影响面裁剪 + 异源审查”优于纯 LLM 盲审 Diff。**

## 评测方案

1. **数据集（目标 50～100 个 TS PR 样本）**：
   - 从主流开源 TypeScript/React/Vue 仓库挑选真实 PR + 人工注入典型 AI Coding 缺陷（Breaking Props Change、未判空下游崩溃、循环依赖、Design Token 硬编码、Figma Code Connect 属性漂移、鉴权边界遗漏）。
2. **核心对照指标（Baseline: 纯 LLM 喂全量 Diff vs DiffPrism 混合架构）**：
   - **Recall（关键缺陷检出率）**：高危契约与逻辑 Bug 检出比例；
   - **FPR（False Positive Rate，误报率）**：低价值废话/误报评论占比（目标压至 `< 15%`）；
   - **Token Reduction（Token 消耗压缩比）**：经 AST 影响面与 P0/P1 裁剪后的上下文成本降幅；
   - **Human Review Time（人工审阅耗时）**：P2 样板折叠前后的阅读行数缩减比例。
