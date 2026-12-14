const BLOCKED_TERMS = [
  'nigger',
  'nigga',
  'faggot',
  'kike',
  'spic',
  'chink',
  'tranny',
  'retard',
  'kill yourself',
  'kys',
];

const URL_REGEX = /https?:\/\/[^\s]+|www\.[^\s]+/gi;

export function sanitizeConfession(raw: string): { ok: boolean; text: string; reason?: string } {
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return { ok: false, text: '', reason: 'Empty confession.' };
  }

  if (cleaned.length > 140) {
    return { ok: false, text: cleaned.slice(0, 140) };
  }

  // Strip spammy links
  const withoutUrls = cleaned.replace(URL_REGEX, '[link]').trim();
  if (!withoutUrls) {
    return { ok: false, text: '', reason: 'Links are not allowed.' };
  }

  const lower = withoutUrls.toLowerCase();
  for (const term of BLOCKED_TERMS) {
    if (lower.includes(term)) {
      return { ok: false, text: '', reason: 'Blocked content.' };
    }
  }

  return { ok: true, text: withoutUrls };
}
