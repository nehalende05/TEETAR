export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const sec = Math.max(0, Math.floor(diffMs / 1000));
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const days = Math.floor(hr / 24);
  if (days < 7) return `${days}d`;
  const d = new Date(isoDate);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatCompactCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) {
    const val = (n / 1000).toFixed(n >= 10_000 ? 0 : 1);
    return `${val.replace(/\.0$/, '')}K`;
  }
  const val = (n / 1_000_000).toFixed(1);
  return `${val.replace(/\.0$/, '')}M`;
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#[a-zA-Z0-9_]+/g) ?? [];
  return Array.from(new Set(matches.map((tag) => tag.slice(1).toLowerCase())));
}

export function extractMentions(text: string): string[] {
  const matches = text.match(/@[a-zA-Z0-9_]+/g) ?? [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase())));
}

export function generateReportRef(): string {
  const year = new Date().getFullYear();
  const code = Math.floor(1000 + Math.random() * 9000);
  return `TTR-${year}-${code}`;
}

export function detectHostileTone(text: string): boolean {
  const lower = text.toLowerCase();
  const signals = ['idiot', 'stupid', 'shut up', 'trash', 'loser', 'moron', 'pathetic', 'hate you'];
  return signals.some((word) => lower.includes(word));
}

export function detectExternalUrl(text: string): boolean {
  return /https?:\/\/[^\s]+/i.test(text);
}

export function detectSuspiciousMessage(text: string): { suspicious: boolean; reason?: string } {
  const lower = text.toLowerCase();
  if (/free\s*(crypto|airdrop|bitcoin|nitro)|claim\s*prize|verify\s*wallet|bit\.ly|tinyurl/i.test(lower)) {
    return {
      suspicious: true,
      reason: 'Contains link or giveaway phrasing commonly associated with phishing or spam.',
    };
  }
  return { suspicious: false };
}
