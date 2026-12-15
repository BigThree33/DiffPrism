import { z } from 'zod';

/**
 * DiffPrism 核心数据契约（Single Source of Truth）
 * ---------------------------------------------------------------------------
 * 原则：先定清楚跨模块流转的数据结构，再由 AST 引擎、插件、CLI、MCP 与 Web UI
 * 严格遵循这套契约实现，避免 AI 改代码时上下游字段漂移。
 */

/** 语义分层风险等级：P0 契约高危置顶 / P1 逻辑风险高亮 / P2 样板样式默认折叠 */
export const RiskTierSchema = z.enum(['P0', 'P1', 'P2']);
export type RiskTier = z.infer<typeof RiskTierSchema>;

export const RISK_TIER_ORDER: Record<RiskTier, number> = {
  P0: 0,
  P1: 1,
  P2: 2,
};

/** 单个变更文件的基础 Diff 元数据 */
export const DiffFileSchema = z.object({
  path: z.string().min(1),
  status: z.enum(['added', 'modified', 'deleted', 'renamed']),
  previousPath: z.string().optional(),
  additions: z.number().int().nonnegative(),
  deletions: z.number().int().nonnegative(),
});
export type DiffFile = z.infer<typeof DiffFileSchema>;

/** AST 提取出的符号级契约变更（由 ts-morph / TS Compiler API 确定性生成） */
export const AstSymbolChangeSchema = z.object({
  filePath: z.string().min(1),
  symbolName: z.string().min(1),
  kind: z.enum([
    'interface',
    'typeAlias',
    'function',
    'component',
    'class',
    'enum',
    'variable',
    'codeConnect',
  ]),
  changeType: z.enum(['added', 'modified', 'removed']),
  isExported: z.boolean(),
  isBreaking: z.boolean(),
  line: z.number().int().positive(),
  summary: z.string().min(1),
});
export type AstSymbolChange = z.infer<typeof AstSymbolChangeSchema>;

/** 依赖影响面（Blast Radius）：从改动节点出发的 1-hop / 2-hop 下游波及范围 */
export const ImpactedNodeSchema = z.object({
  filePath: z.string().min(1),
  hop: z.number().int().min(1).max(3),
  viaSymbol: z.string().optional(),
  reason: z.string().min(1),
});
export type ImpactedNode = z.infer<typeof ImpactedNodeSchema>;

export const BlastRadiusSchema = z.object({
  changedFiles: z.array(z.string()),
  impactedNodes: z.array(ImpactedNodeSchema),
  maxHopEvaluated: z.number().int().min(1).max(3),
});
export type BlastRadius = z.infer<typeof BlastRadiusSchema>;

/** 审查告警（区分确定性静态门禁 vs 异源 LLM 语义复核，杜绝黑盒混为一谈） */
export const AuditFindingSchema = z.object({
  id: z.string().min(1),
  pluginId: z.string().min(1),
  source: z.enum(['deterministic', 'llm']),
  severity: z.enum(['error', 'warning', 'info']),
  tier: RiskTierSchema,
  filePath: z.string().min(1),
  line: z.number().int().positive().optional(),
  title: z.string().min(1),
  detail: z.string().min(1),
  suggestion: z.string().optional(),
  /** 仅用于 LLM 复核结果的置信度过滤（0~1），确定性规则恒为 1 */
  confidence: z.number().min(0).max(1).default(1),
});
export type AuditFinding = z.infer<typeof AuditFindingSchema>;

/** 分层审阅地图中的单个逻辑分组（Review Map Group） */
export const ReviewGroupSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  tier: RiskTierSchema,
  collapsedByDefault: z.boolean(),
  files: z.array(DiffFileSchema),
  symbolChanges: z.array(AstSymbolChangeSchema),
  findings: z.array(AuditFindingSchema),
});
export type ReviewGroup = z.infer<typeof ReviewGroupSchema>;

/** 一次完整 DiffPrism 分析输出的顶层报告（CLI / MCP / Web UI 共用同一份结构） */
export const ReviewReportSchema = z.object({
  schemaVersion: z.literal('1.0'),
  generatedAt: z.string().datetime(),
  repoRoot: z.string().min(1),
  baseRef: z.string().min(1),
  headRef: z.string().min(1),
  stats: z.object({
    totalFiles: z.number().int().nonnegative(),
    totalAdditions: z.number().int().nonnegative(),
    totalDeletions: z.number().int().nonnegative(),
    p0Lines: z.number().int().nonnegative(),
    p1Lines: z.number().int().nonnegative(),
    p2FoldedLines: z.number().int().nonnegative(),
    blockingErrors: z.number().int().nonnegative(),
  }),
  blastRadius: BlastRadiusSchema,
  groups: z.array(ReviewGroupSchema),
});
export type ReviewReport = z.infer<typeof ReviewReportSchema>;

/** 按风险等级（P0 -> P1 -> P2）稳定排序审阅分组 */
export function sortReviewGroupsByRisk(groups: readonly ReviewGroup[]): ReviewGroup[] {
  return [...groups].sort((a, b) => RISK_TIER_ORDER[a.tier] - RISK_TIER_ORDER[b.tier]);
}
