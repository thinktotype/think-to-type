export const DEFAULT_SCORE_PAGE_SIZE = 20;
export const MAX_SCORE_PAGE_SIZE = 50;

export function parseScorePageSize(value: string | null): number | null {
  if (value === null) return DEFAULT_SCORE_PAGE_SIZE;
  if (!/^\d{1,3}$/.test(value)) return null;
  const parsed = Number(value);
  return parsed >= 1 && parsed <= MAX_SCORE_PAGE_SIZE ? parsed : null;
}
