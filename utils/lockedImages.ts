import { GenImageResult } from './imageGenerator';

export type LockedImageRecord = {
  url: string;
  prompt: string;
  timestamp: number;
};

type Manifest = Record<string, LockedImageRecord>;

let manifestCache: Manifest | null = null;
let manifestPromise: Promise<Manifest> | null = null;

export async function loadLockedImagesManifest(): Promise<Manifest> {
  if (manifestCache) return manifestCache;
  if (!manifestPromise) {
    manifestPromise = fetch('/api/images/locked')
      .then(async (res) => {
        if (!res.ok) return {};
        const data = await res.json();
        return (data.images || {}) as Manifest;
      })
      .catch(() => ({} as Manifest))
      .then((manifest) => {
        manifestCache = manifest;
        return manifest;
      });
  }
  return manifestPromise;
}

export async function getLockedImage(key: string): Promise<LockedImageRecord | null> {
  const manifest = await loadLockedImagesManifest();
  return manifest[key] || null;
}

export async function persistLockedImage(
  key: string,
  image: GenImageResult,
  type: string
): Promise<LockedImageRecord> {
  const response = await fetch('/api/images/locked', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      key,
      url: image.url,
      prompt: image.prompt,
      timestamp: image.timestamp,
      type,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to save locked image');
  }

  const data = await response.json();
  const record: LockedImageRecord = data.image || {
    url: image.url,
    prompt: image.prompt,
    timestamp: image.timestamp,
  };

  manifestCache = {
    ...(manifestCache || {}),
    [key]: record,
  };

  return record;
}
