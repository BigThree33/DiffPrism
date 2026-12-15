# DiffPrism

> **把 AI 一次吐出的千行 Git Diff，折射成「契约红区 / 逻辑黄区 / 样板折叠区」的 TypeScript 全栈代码审查与治理平台。**

## 为什么做 DiffPrism？

在 Vibe Coding 时代，AI Agent 两分钟就能改动 15 个文件、1000+ 行代码，但人类的审查带宽并没有变宽：
- **大 Diff 失焦**：样式微调、导入重排与核心接口破坏混在一起，看 30 秒就失去耐心；
- **依赖盲区**：只看 `git diff` 局部文本，看不出改坏一个公共类型/函数会波及下游多少页面；
- **纯 LLM 审查噪音高**：同源盲区 + 废话评论疲劳 + 缺乏确定性门禁。

**DiffPrism** 采用 **「确定性 AST 静态底座 + 依赖影响面图 + 语义分层审阅台 + 异源 LLM 复核 + MCP 左移自检」** 的混合架构：
1. **AST 契约解析（`ts-morph` / TypeScript Compiler API）**：0 幻觉提取对外导出符号、Props/API 类型契约变更与编译诊断；
2. **影响面图（Blast Radius）**：基于仓库依赖图做 1-hop / 2-hop 遍历，精准定位受波及的下游文件与调用方；
3. **语义分层（Review Map）**：自动按 `P0 契约高危` / `P1 逻辑风险` / `P2 样板折叠` 组织审查流；
4. **可插拔规则插件**：通用 TypeScript/安全规则 + 特色 **Design System & Figma Code Connect 契约守卫插件**；
5. **Shift-Left MCP Server**：直接接入 Cursor / Claude Code / Antigravity，让 AI 写完代码先自检再交人验收；
6. **Eval 评测集**：用真实与注入故障的 PR Benchmark 量化检出率（Recall）、误报率（FPR）与 Token 降本。

## 仓库结构

```text
DiffPrism/
├── docs/
│   ├── ARCHITECTURE.md       # 五层系统架构、数据流与插件机制设计
│   └── ROADMAP.md            # 8 周 MVP 交付计划与简历量化指标目标
├── packages/
│   ├── core/                 # @diffprism/core：契约定义、AST 解析、依赖图、规则插件与风险分级引擎
│   ├── cli/                  # @diffprism/cli：本地 Git Diff 分析与门禁命令行工具
│   └── mcp-server/           # @diffprism/mcp-server：供 AI Coding Agent 调用的自检 MCP 服务
├── apps/
│   └── web/                  # 交互式 Review Map & 影响面可视化审阅台（阶段二启动）
└── evals/                    # PR Benchmark 评测集与 Recall / FPR / Token 成本评估脚本
```

## 快速开始

```bash
# 安装依赖
npm install

# 运行全仓类型检查
npm run typecheck

# 运行单元测试
npm test
```

## 文档导航

- 系统架构与核心概念：[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- 8 周 MVP 路线图：[docs/ROADMAP.md](./docs/ROADMAP.md)
- 核心数据契约（建议第一个阅读的文件）：[packages/core/src/contracts.ts](./packages/core/src/contracts.ts)
