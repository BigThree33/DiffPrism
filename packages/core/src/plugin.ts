import type { AstSymbolChange, AuditFinding, BlastRadius, DiffFile } from './contracts.js';

/**
 * 规则插件上下文：所有确定性插件共享同一份预处理结果，避免重复解析 AST。
 */
export interface RulePluginContext {
  repoRoot: string;
  diffFiles: readonly DiffFile[];
  symbolChanges: readonly AstSymbolChange[];
  blastRadius: BlastRadius;
}

/**
 * 可插拔治理规则插件契约
 * - 通用插件示例：ts-contract-guard / arch-safety-guard
 * - 特色垂直插件示例：design-system-guard（Design Token & Figma Code Connect 守卫）
 */
export interface RulePlugin {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  run(ctx: RulePluginContext): Promise<AuditFinding[]> | AuditFinding[];
}

export class PluginRegistry {
  private readonly plugins = new Map<string, RulePlugin>();

  register(plugin: RulePlugin): void {
    if (this.plugins.has(plugin.id)) {
      throw new Error(`RulePlugin "${plugin.id}" is already registered.`);
    }
    this.plugins.set(plugin.id, plugin);
  }

  list(): RulePlugin[] {
    return Array.from(this.plugins.values());
  }

  async runAll(ctx: RulePluginContext): Promise<AuditFinding[]> {
    const results: AuditFinding[] = [];
    for (const plugin of this.plugins.values()) {
      const findings = await plugin.run(ctx);
      results.push(...findings);
    }
    return results;
  }
}
