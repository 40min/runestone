import { coastal } from "../../theme/coastalStone";

export const LEARNED_COLORS = coastal.learned;

export const buildLearnedDistributionGradient = (counts: number[]) => {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total <= 0) return coastal.colors.track;

  let cumulativePercentage = 0;
  const segments = counts.map((count, index) => {
    const start = cumulativePercentage;
    cumulativePercentage += (count / total) * 100;
    return `${LEARNED_COLORS[index % LEARNED_COLORS.length]} ${start}% ${cumulativePercentage}%`;
  });

  return `conic-gradient(${segments.join(", ")})`;
};

export const getActiveSegmentCount = (value: number, total: number) => {
  if (value <= 0 || total <= 0) return 0;
  return Math.max(1, Math.round((value / total) * 6));
};
