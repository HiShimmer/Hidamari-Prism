/* Hidamari · Deep Autumn | 2026-12-25 | GPL-3.0-only */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {parseGallery, art, preset} from '../src/config/hidamari.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';
import {getDataRoot} from '../src/config/store.mjs';
import {transferWallpaper} from '../src/daemon/wallpaper-media.mjs';

const rows=JSON.parse(fs.readFileSync(new URL('../assets/hidamari/gallery.json',import.meta.url),'utf8'));
test('manual release has its own settings directory',()=>{
  assert.equal(path.basename(getDataRoot()),'.hidamari-prism');
});
test('a new loop needs just one validated gallery entry',()=>{
  const extra={...rows[1],id:'@autumn-sunset',name:'Sunset',fps:60};
  const gallery=parseGallery([...rows,extra]);
  assert.deepEqual(gallery.themes.at(-1),{file:extra.id,name:'Sunset',mime:'video/mp4'});
  assert.equal(gallery.rates.get(extra.id),60);
  assert.deepEqual(gallery.art.get(extra.id),extra.media);
  assert.deepEqual(gallery.posters.get(extra.id),extra.poster);
});
test('reject duplicate IDs, wrong media types, oversized clips and unsafe asset paths',()=>{
  for(const patch of [{id:'@autumn'},{id:'@spectrum'},{fps:0},{fps:'24'},{name:''},{mime:'video/webm'},
    ...[{size:999999999},{sha256:'abc'},{file:'assets/hidamari/../other.mp4'},{file:'file:///elsewhere.mp4'},
        {file:'assets/hidamari/wrong.png'}].map(change=>({media:{...rows[1].media,...change}}))]){
    assert.throws(()=>parseGallery([rows[0],{...rows[1],...patch}]));
  }
  assert.throws(()=>parseGallery(rows.slice(1)));
});
test('missing video falls back to checked still, never changes the stored selection',async()=>{
  const cfg=normalizeConfig(preset('@autumn-breeze'));
  const context=vm.createContext({window:{}});
  const session={evaluate:expr=>vm.runInContext(expr,context)};
  const fallback=await transferWallpaper(session,cfg,undefined,a=>a===art.get('@autumn')?Buffer.from('still'):null);
  assert.equal(fallback.kind,'image');
  assert.equal(fallback.file,'@autumn');
  assert.equal(Buffer.from(context.window.__codexPrismIncomingMedia[0],'base64').toString(),'still');
  assert.deepEqual(await transferWallpaper(session,cfg,undefined,()=>null),{enabled:false});
  assert.equal(context.window.__codexPrismIncomingMedia.length,0);
  assert.equal(cfg.wallpaper.file,'@autumn-breeze');
});
test('legacy renderers keep the base64 protocol, new renderers decode video slices on arrival',async()=>{
  const cfg=normalizeConfig(preset('@autumn-breeze'));
  const bytes=Buffer.alloc(340001,0x9e);
  for(const streaming of [true,false]){
    const host=()=>{};
    if(streaming)host.mediaPart=s=>Buffer.from(s,'base64');
    const context=vm.createContext({window:{__codexPrismApplyHostState:host}});
    const session={evaluate:expr=>vm.runInContext(expr,context)};
    await transferWallpaper(session,cfg,undefined,()=>bytes);
    const parts=context.window.__codexPrismIncomingMedia;
    assert.equal(parts.length,3);
    assert.equal(typeof parts[0],streaming?'object':'string');
    assert.deepEqual(Buffer.concat(parts.map(s=>Buffer.from(s,'base64'))),bytes);
  }
});
