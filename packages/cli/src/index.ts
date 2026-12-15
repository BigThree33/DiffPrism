#!/usr/bin/env node
import { RISK_TIER_ORDER } from '@diffprism/core';

/**
 * DiffPrism CLI 入口（Week 1 起步骨架）
 * 计划子命令：
 *   - diffprism analyze [--base main]   分析当前仓库 Git Diff 并输出分层风险摘要
 *   - diffprism check   [--strict]      CI / 本地确定性门禁模式（有 P0 error 返回非 0 退出码）
 */
function main(): void {
  const args = process.argv.slice(2);
  const command = args[0] ?? 'help';

  if (command === 'help' || command === '--help' || command === '-h') {
    console.log('DiffPrism CLI v0.1.0');
    console.log('Risk tiers:', Object.keys(RISK_TIER_ORDER).join(' -> '));
    console.log('');
    console.log('Planned Week 1 commands:');
    console.log('  diffprism analyze [--base <ref>]   分析 Git Diff 与 AST 契约变更');
    console.log('  diffprism check   [--strict]       运行确定性规则门禁');
    return;
  }

  console.log(`[DiffPrism] Command "${command}" is scaffolded and ready for Week 1 implementation.`);
}

main();
