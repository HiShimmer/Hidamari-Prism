/* Hidamari · Deep Autumn | Modified 2026-12-25 | GPL-3.0-only | See NOTICE */
/* Codex Prism · GPL-3.0-only · Files are selected by the normalized config, never by an arbitrary path. */
import fs from 'node:fs';
import {hidamari,art} from '../config/hidamari.mjs';
import { resolveWallpaperFilePath } from '../config/store.mjs';
import { SPECTRUM, readSpectrumAsset, spectrumVideo, spectrumReading } from '../config/spectrum.mjs';

export function activeMediaKey(cfg, homeDir) {
  const wp = cfg.wallpaper;
  if (!cfg.enabled || !wp.enabled || wp.scene || !wp.file) return '';
  if (hidamari(wp.file)) return wp.file;
  if (wp.file === SPECTRUM.file) return SPECTRUM.file + (cfg.smartVideo ? '' : ':single');
  const full = resolveWallpaperFilePath(wp.file, homeDir);
  if (!full) return '';
  try {
    const st = fs.statSync(full);
    return wp.file + ':' + st.size + ':' + Math.trunc(st.mtimeMs);
  } catch {
    return '';
  }
}

export function selectWallpaperFile(wallpaper, patch) {
  const selected = patch.file === SPECTRUM.file ? SPECTRUM : hidamari(patch.file) || wallpaper.library.find(x => x.file === patch.file);
  for (const field of ['library', 'file', 'mime', 'kind', 'name']) delete patch[field];
  if (selected) Object.assign(patch, selected);
}

// Only our two hash-checked files use this 12 x 1 s fragmented layout.
// Read top-level box lengths once instead of scanning large blobs in each renderer.
function boundaries(bytes) {
  const offsets=[];
  for(let at=0; at<bytes.length;) {
    const length=bytes.readUInt32BE(at);
    if (length<8 || at+length>bytes.length) throw new Error('Invalid Spectrum fragment');
    if (bytes.toString('ascii',at+4,at+8)==='moof') offsets.push(at);
    at+=length;
  }
  if (offsets.length!==12) throw new Error('Unexpected Spectrum duration');
  return [...offsets,bytes.length];
}

// Deliver each slice separately so a full base64 string is never allocated by the daemon.
// The renderer consumes and deletes this per-window queue in __codexPrismApplyHostState.
export async function transferWallpaper(session, cfg, homeDir, readAsset=readSpectrumAsset) {
  const file = cfg.wallpaper.file;
  const builtIn=hidamari(file);
  let bytes = file === SPECTRUM.file
    ? readAsset(spectrumVideo)
    : builtIn ? readAsset(art.get(file)) : fs.readFileSync(resolveWallpaperFilePath(file, homeDir));
  let fallback=null;
  if (builtIn && !bytes && file!=='@autumn') {
    bytes=readAsset(art.get('@autumn'));
    if(bytes)fallback={...hidamari('@autumn'),kind:'image'};
  }
  await session.evaluate('window.__codexPrismIncomingMedia = []; true;');
  if (!bytes) return builtIn ? {enabled:false} : null;
  const queue='window.__codexPrismIncomingMedia';
  // New autumn renderers can consume each slice as it arrives. Keep the
  // string protocol for older renderers and other wallpaper sources.
  const decoder = builtIn && !fallback && cfg.wallpaper.kind==='video'
    ? '(window.__codexPrismApplyHostState?.mediaPart ?? (s=>s))' : '';
  async function send(data, target) {
    const chunkBytes=150_000;
    for(let offset=0;offset<data.length;offset+=chunkBytes) {
      const chunk=data.toString('base64',offset,offset+chunkBytes);
      const payload=JSON.stringify(chunk);
      await session.evaluate(target+'.push('+(decoder?decoder+'('+payload+')':payload)+'); true;');
    }
  }
  await send(bytes,queue);
  if(file===SPECTRUM.file) {
    const low=cfg.smartVideo ? readSpectrumAsset(spectrumReading) : null;
    const index=[boundaries(bytes),low && boundaries(low)];
    await session.evaluate(queue+'.index='+JSON.stringify(index)+'; '+queue+'.low=[]; true;');
    if(low) await send(low,queue+'.low');
  }
  return fallback;
}
