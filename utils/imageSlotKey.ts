export function makeImageSlotKey(type: string, description: string): string {
  const raw = `${type}::${description}`.toLowerCase().trim();
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  const slug = raw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  return `${slug || 'image'}-${Math.abs(hash).toString(36)}`;
}
