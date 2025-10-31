export type ViralityLevel = 'excellent' | 'strong' | 'steady' | 'watch' | 'unknown';

export interface ViralityBadge {
  label: string;
  level: ViralityLevel;
  className: string;
  description: string;
}

export const getViralityBadge = (score: number | null | undefined): ViralityBadge => {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return {
      label: 'No score',
      level: 'unknown',
      className: 'bg-slate-800/80 text-slate-300',
      description: 'Virality score unavailable'
    };
  }

  if (score >= 8) {
    return {
      label: 'Excellent',
      level: 'excellent',
      className: 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40',
      description: 'High viral potential'
    };
  }

  if (score >= 6) {
    return {
      label: 'Strong',
      level: 'strong',
      className: 'bg-sky-500/20 text-sky-200 border border-sky-500/40',
      description: 'Great candidate for sharing'
    };
  }

  if (score >= 4) {
    return {
      label: 'Steady',
      level: 'steady',
      className: 'bg-amber-500/20 text-amber-200 border border-amber-500/40',
      description: 'Worth testing on secondary channels'
    };
  }

  return {
    label: 'Needs review',
    level: 'watch',
    className: 'bg-rose-500/20 text-rose-200 border border-rose-500/40',
    description: 'Consider iterating before publishing'
  };
};
