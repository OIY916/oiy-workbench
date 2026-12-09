import type { DimensionKey, WorkbenchState } from "../types/workbench";

const DIMENSION_ORDER: DimensionKey[] = ["income", "workflow", "content", "explore"];

export function buildPortfolioSummaryMarkdown(state: WorkbenchState): string {
  const totalScore = DIMENSION_ORDER.reduce((sum, k) => sum + state.dimensions[k].score, 0);
  const topGoals = state.goals.filter((g) => g.inTop5);
  const completedMilestones = DIMENSION_ORDER.flatMap((k) =>
    state.dimensions[k].milestones
      .filter((m) => m.done)
      .map((m) => `- [${state.dimensions[k].name}] ${m.title}`)
  );

  const lines: string[] = [
    `# ${state.profile.nickname}（${state.profile.handle}）阶段复盘与成果清单`,
    ``,
    `> 身份定位：${state.profile.role}  `,
    `> 累计资产分：**${totalScore} 分**（目标 ${state.profile.goalScore} 分） · 累计记录 **${state.ledger.length} 笔**`,
    ``,
    `## 一、当前核心主线（减法清单 Top ${topGoals.length}）`,
    ...topGoals.map((g, i) => `${i + 1}. [${g.doneToday ? "x" : " "}] ${g.title}（#${g.tag}）`),
    ``,
    `## 二、四维资产分布`,
    ...DIMENSION_ORDER.map((k) => {
      const d = state.dimensions[k];
      return `- **${d.name}**：${d.score} 分（${d.entriesCount} 笔进账，最近更新 ${d.lastUpdated}）`;
    }),
    ``,
    `## 三、已点亮里程碑`,
    ...(completedMilestones.length > 0 ? completedMilestones : ["- 暂无已勾选里程碑"]),
    ``,
    `## 四、近期进账流水（可直接贴进作品集/复盘帖）`,
    ...state.ledger.slice(0, 12).map(
      (item) => `- ${item.createdAt}｜**${state.dimensions[item.dimension].name}** +${item.points}分：${item.title}`
    ),
  ];

  return lines.join("\n");
}

export function buildManualMarkdown(state: WorkbenchState): string {
  const header = [
    `# ${state.profile.nickname} · 个人使用说明书`,
    ``,
    `> 账号：${state.profile.nickname}（${state.profile.handle}）｜${state.profile.role}`,
    `> 原则：${state.profile.tagline}`,
    ``,
  ];

  const body = state.manualSections.flatMap((sec) => [`## ${sec.title}`, ``, sec.content, ``]);
  return [...header, ...body].join("\n");
}

export function downloadTextFile(filename: string, content: string, mime = "text/markdown;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
