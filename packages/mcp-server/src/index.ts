import { z } from 'zod';
import { RiskTierSchema } from '@diffprism/core';

/**
 * DiffPrism MCP Server 工具入参契约（Week 4 接入 @modelcontextprotocol/sdk）
 * 供 Cursor / Claude Code / Antigravity 在提交代码前左移自检。
 */
export const AnalyzeDiffImpactInputSchema = z.object({
  repoRoot: z.string().min(1).describe('本地 Git 仓库根目录绝对路径'),
  baseRef: z.string().default('HEAD').describe('对比基准分支或提交（默认 HEAD）'),
  maxHop: z.number().int().min(1).max(3).default(2).describe('依赖影响面遍历深度'),
  minTier: RiskTierSchema.default('P1').describe('最低返回风险等级'),
});

export type AnalyzeDiffImpactInput = z.infer<typeof AnalyzeDiffImpactInputSchema>;

export const PLANNED_MCP_TOOLS = [
  'analyze_diff_impact',
  'check_contract_drift',
  'audit_design_system_tokens',
] as const;
