import { describe, expect, it } from 'vitest';
import {
  PluginRegistry,
  ReviewReportSchema,
  sortReviewGroupsByRisk,
  type ReviewGroup,
  type RulePlugin,
} from './index.js';

describe('@diffprism/core contracts', () => {
  it('sorts review groups strictly by P0 -> P1 -> P2 risk tier', () => {
    const groups: ReviewGroup[] = [
      {
        id: 'styles',
        title: '样式与格式化样板',
        tier: 'P2',
        collapsedByDefault: true,
        files: [],
        symbolChanges: [],
        findings: [],
      },
      {
        id: 'contracts',
        title: '公共 Props / API 契约变更',
        tier: 'P0',
        collapsedByDefault: false,
        files: [],
        symbolChanges: [],
        findings: [],
      },
      {
        id: 'logic',
        title: '业务逻辑变更',
        tier: 'P1',
        collapsedByDefault: false,
        files: [],
        symbolChanges: [],
        findings: [],
      },
    ];

    const sorted = sortReviewGroupsByRisk(groups);
    expect(sorted.map((g) => g.tier)).toEqual(['P0', 'P1', 'P2']);
  });

  it('validates a complete ReviewReport payload via Zod schema', () => {
    const parsed = ReviewReportSchema.parse({
      schemaVersion: '1.0',
      generatedAt: '2026-12-15T15:30:00.000Z',
      repoRoot: 'D:/DiffPrism',
      baseRef: 'main',
      headRef: 'HEAD',
      stats: {
        totalFiles: 1,
        totalAdditions: 24,
        totalDeletions: 6,
        p0Lines: 12,
        p1Lines: 8,
        p2FoldedLines: 10,
        blockingErrors: 0,
      },
      blastRadius: {
        changedFiles: ['src/components/Button.tsx'],
        impactedNodes: [
          {
            filePath: 'src/components/Button.figma.tsx',
            hop: 1,
            viaSymbol: 'ButtonProps',
            reason: 'Figma Code Connect 绑定引用了已修改的 ButtonProps',
          },
        ],
        maxHopEvaluated: 2,
      },
      groups: [],
    });

    expect(parsed.blastRadius.impactedNodes).toHaveLength(1);
  });

  it('registers plugins uniquely and runs all plugins in registration order', async () => {
    const registry = new PluginRegistry();
    const dummyPlugin: RulePlugin = {
      id: 'demo-guard',
      name: 'Demo Guard',
      description: 'Smoke test plugin',
      run: () => [
        {
          id: 'demo-1',
          pluginId: 'demo-guard',
          source: 'deterministic',
          severity: 'warning',
          tier: 'P0',
          filePath: 'src/Button.tsx',
          line: 12,
          title: 'Breaking Props change detected',
          detail: 'Removed exported prop "size" without deprecation.',
          confidence: 1,
        },
      ],
    };

    registry.register(dummyPlugin);
    expect(() => registry.register(dummyPlugin)).toThrow(/already registered/);

    const findings = await registry.runAll({
      repoRoot: 'D:/DiffPrism',
      diffFiles: [],
      symbolChanges: [],
      blastRadius: { changedFiles: [], impactedNodes: [], maxHopEvaluated: 2 },
    });

    expect(findings).toHaveLength(1);
    expect(findings[0]?.pluginId).toBe('demo-guard');
  });
});
