# DiffPrism Web Review Map（阶段二 · Week 6 启动）

> 在 `@diffprism/core`（AST 契约解析 + Blast Radius + 规则插件）和 `@diffprism/cli` 跑稳之前，先保持本目录轻量，避免陷入“先装修前端壳子、底座空心”的陷阱。

## 规划三栏审阅界面

1. **左栏 · Blast Radius 影响面图谱**：可视化展示本次 Diff 修改的符号节点与 1-hop / 2-hop 受波及的下游文件/组件；
2. **中栏 · Review Map 三层语义 Diff**：按 `P0 契约高危` / `P1 逻辑风险` / `P2 样板折叠` 重组代码改动，默认折叠样式与格式化噪音；
3. **右栏 · 确定性门禁 & 异源 LLM 审阅清单**：清晰区分 100% 确定性静态报错与高置信度语义建议，支持一键复制修复指令回传给 Coding Agent。
