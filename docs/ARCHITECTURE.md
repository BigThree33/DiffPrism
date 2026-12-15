# DiffPrism 系统架构设计

> **工程原则：契约先行（Contract-First）+ 确定性优先（Deterministic-First）+ 小步可测。**
> 凡是编译器、AST、依赖图能 100% 确定判断的问题，绝不浪费大模型 Token 去猜。

## 1. 五层处理流水线

```mermaid
flowchart TD
    A["Git Diff / PR Patch"] --> B["Layer 1: AST 与类型契约解析 (ts-morph / TS Compiler API)"]
    B --> C["Layer 2: 仓库依赖图与影响面分析 (Dependency Graph & Blast Radius)"]
    C --> D["Layer 3: 确定性门禁与可插拔规则引擎 (Core Rules + Design System / Code Connect 插件)"]
    D --> E["Layer 4: 语义风险分层 (P0 契约高危 / P1 逻辑风险 / P2 样板折叠)"]
    E --> F1["Web Review Map 审阅台 (apps/web)"]
    E --> F2["异源 LLM 深度复核 + 团队规范 RAG (仅喂 P0/P1 精简上下文)"]
    E --> F3["MCP Server 左移自检 (packages/mcp-server)"]
    F2 --> G["Eval Benchmark 量化评估 (Recall / FPR / Token 压缩比)"]
```

## 2. 各模块边界与职责

| 模块 | 包名 | 职责边界 | 明确不做什么 |
| :--- | :--- | :--- | :--- |
| 核心引擎 | `@diffprism/core` | 数据契约（Zod + TS）、Diff 解析、AST 符号提取、依赖图/Blast Radius、风险分层、插件注册表 | 不直接依赖浏览器 DOM，不耦合具体 Git 平台 UI |
| 命令行 | `@diffprism/cli` | 读取本地 `git diff`（工作区 / 暂存区 / 分支对比）、调用 `@diffprism/core` 输出终端报告或 JSON、作为 CI 门禁返回退出码 | 不放核心分析算法 |
| MCP 服务 | `@diffprism/mcp-server` | 通过 stdio 暴露 `analyze_diff_impact`、`check_contract_drift` 等工具，让 Coding Agent 提交前自检 | 不重复实现分析逻辑，纯薄封装 `@diffprism/core` |
| Web 审阅台 | `apps/web` | 可视化展示影响面图谱、红/黄/灰三层折叠 Diff、规则与 LLM 审查告警 | 不在前端直接跑重型 AST 解析 |
| 评测体系 | `evals/` | 维护 50～100 个标注 PR 样本，自动计算 Recall、FPR、Token 消耗与延迟对比 | 不混入生产代码 |

## 3. 插件化策略（通用底座 80% + 垂直尖刀 20%）

所有确定性检查均实现 `RulePlugin` 接口（见 `packages/core/src/plugin.ts`）：
1. **通用插件 `ts-contract-guard`**：检测导出类型/函数签名 Breaking Change、新增未处理的 `null/undefined` 返回、绕过类型系统的 `any` / `@ts-ignore`；
2. **通用插件 `arch-safety-guard`**：检测新增循环依赖、敏感信息硬编码、违背项目请求层/安全红线规范；
3. **特色插件 `design-system-guard`**：检测组件对外 `Props` 漂移、硬编码颜色/间距违背 Design Token、`*.figma.tsx` Figma Code Connect 属性/枚举失配。

## 4. 数据契约入口

所有跨模块数据结构统一定义在 `packages/core/src/contracts.ts`，通过 **TypeScript 严格类型 + Zod 运行时校验** 作为唯一事实来源（Single Source of Truth）。
