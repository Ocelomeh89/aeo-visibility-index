import { Client, Cluster, Prompt, Run } from "@prisma/client";

type ClientWithRelations = Client & {
  clusters: (Cluster & {
    prompts: (Prompt & { runs: Run[] })[];
  })[];
};

export type ReportData = {
  clientName: string;
  businessType: string | null;
  reportDate: string;
  visibilityIndex: number; // 0-100
  visibilityTier: "Emerging" | "Growing" | "Strong";
  wins: { cluster: string; prompt: string }[];
  gaps: { cluster: string; prompt: string }[];
  actions: string[];
};

export function computeReport(client: ClientWithRelations): ReportData {
  const wins: { cluster: string; prompt: string }[] = [];
  const gaps: { cluster: string; prompt: string }[] = [];
  const allScores: number[] = [];
  const actionsSet = new Set<string>();

  for (const cluster of client.clusters) {
    for (const prompt of cluster.prompts) {
      const runs = prompt.runs || [];
      const mentionedRuns = runs.filter((r) => r.brandMentioned);
      const avgScore =
        runs.length > 0
          ? runs.reduce(
              (s, r) => s + (r.visibilityScore + r.accuracyScore + r.competitiveScore) / 3,
              0
            ) / runs.length
          : 0;

      if (runs.length > 0) allScores.push(avgScore);

      if (mentionedRuns.length > 0) {
        wins.push({ cluster: cluster.name, prompt: prompt.text });
      } else if (runs.length > 0) {
        gaps.push({ cluster: cluster.name, prompt: prompt.text });
      }

      for (const run of runs) {
        if (run.suggestedAction?.trim()) {
          actionsSet.add(run.suggestedAction.trim());
        }
      }
    }
  }

  const avgOverall =
    allScores.length > 0
      ? (allScores.reduce((a, b) => a + b, 0) / allScores.length) * (100 / 2) // scale 0-2 to 0-100
      : 0;

  let visibilityTier: "Emerging" | "Growing" | "Strong" = "Emerging";
  if (avgOverall >= 66) visibilityTier = "Strong";
  else if (avgOverall >= 33) visibilityTier = "Growing";

  return {
    clientName: client.name,
    businessType: client.businessType,
    reportDate: new Date().toISOString().slice(0, 10),
    visibilityIndex: Math.round(avgOverall),
    visibilityTier,
    wins,
    gaps,
    actions: Array.from(actionsSet),
  };
}
