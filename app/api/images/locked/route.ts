import { NextRequest, NextResponse } from 'next/server';
import { mkdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { supabase } from '@/lib/supabase';

const MANIFEST_PATH = join(process.cwd(), 'data', 'locked-images.json');
const PUBLIC_DIR = join(process.cwd(), 'public', 'locked-images');

type LockedImageRecord = {
  url: string;
  prompt: string;
  timestamp: number;
};

type Manifest = Record<string, LockedImageRecord>;

async function readManifest(): Promise<Manifest> {
  try {
    const raw = await readFile(MANIFEST_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function writeManifest(manifest: Manifest): Promise<void> {
  await mkdir(join(process.cwd(), 'data'), { recursive: true });
  await writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8');
}

function parseDataUrl(dataUrl: string): { buffer: Buffer; ext: string; contentType: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  const contentType = match[1];
  const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
  return { buffer: Buffer.from(match[2], 'base64'), ext, contentType };
}

export async function GET() {
  try {
    const images = await readManifest();
    return NextResponse.json({ images });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to load locked images' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const key = String(body.key || '').trim();
    const url = String(body.url || '');
    const prompt = String(body.prompt || '');
    const timestamp = Number(body.timestamp) || Date.now();
    if (!key || !url) {
      return NextResponse.json({ error: 'key and url are required' }, { status: 400 });
    }

    let storedUrl = url;

    if (url.startsWith('data:image')) {
      const parsed = parseDataUrl(url);
      if (!parsed) {
        return NextResponse.json({ error: 'Invalid image data' }, { status: 400 });
      }

      await mkdir(PUBLIC_DIR, { recursive: true });
      const fileName = `${key}.${parsed.ext}`;
      await writeFile(join(PUBLIC_DIR, fileName), parsed.buffer);
      storedUrl = `/locked-images/${fileName}`;

      if (supabase) {
        try {
          const filePath = `locked/${fileName}`;
          await supabase.storage.from('images').upload(filePath, parsed.buffer, {
            contentType: parsed.contentType,
            upsert: true,
          });
          const { data } = supabase.storage.from('images').getPublicUrl(filePath);
          if (data?.publicUrl) storedUrl = data.publicUrl;
        } catch (storageError) {
          console.warn('Supabase lock upload failed, using local file', storageError);
        }
      }
    }

    const manifest = await readManifest();
    const image: LockedImageRecord = { url: storedUrl, prompt, timestamp };
    manifest[key] = image;
    await writeManifest(manifest);

    return NextResponse.json({ success: true, image });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to lock image' }, { status: 500 });
  }
}
