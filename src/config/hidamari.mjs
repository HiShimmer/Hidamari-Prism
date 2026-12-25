/* Hidamari · Deep Autumn | Modified 2026-12-25 | GPL-3.0-only | See NOTICE */
import {readFileSync} from 'node:fs';

// The renderer receives metadata only. File names are relative to this package,
// never sourced from a client setting or an arbitrary filesystem directory.
export function parseGallery(rows) {
  if (!Array.isArray(rows) || rows.length>32) throw Error('壁纸清单格式或数量错误');
  const themes=[], art=new Map(), posters=new Map(), rates=new Map();
  function asset(entry,ext,limit) {
    if(typeof entry?.file!=='string' || !/^assets\/hidamari\/[\p{L}\p{N}_ -]+\.[a-z0-9]+$/u.test(entry.file) ||
      !entry.file.endsWith(ext) || !Number.isSafeInteger(entry.size) || entry.size<=0 ||
      entry.size>limit || !/^[0-9a-f]{64}$/.test(entry.sha256)) throw Error('壁纸清单包含无效素材');
    return Object.freeze({file:entry.file,size:entry.size,sha256:entry.sha256});
  }
  for(const {id,name,mime,media,poster,fps} of rows) {
    const video=mime==='video/mp4';
    if(typeof id!=='string' || !/^@autumn(?:-[a-z0-9-]{1,40})?$/.test(id) || art.has(id) ||
      typeof name!=='string' || !name.trim() || name.length>50 ||
      (!video && mime!=='image/png') || (video && !(Number.isFinite(fps)&&fps>=1&&fps<=120)))
      throw Error('壁纸 ID、名称、格式或帧率无效');
    themes.push(Object.freeze({file:id,name,mime}));
    art.set(id,asset(media,video?'.mp4':'.png',(video?50:25)*1024*1024));
    posters.set(id,asset(poster,'.jpg',128*1024));
    if(video)rates.set(id,fps);
  }
  if(themes[0]?.file!=='@autumn' || themes[0].mime!=='image/png')throw Error('首项须为 @autumn 静景');
  return {themes:Object.freeze(themes),art,posters,rates};
}

const source=readFileSync(new URL('../../assets/hidamari/gallery.json',import.meta.url),'utf8');
export const {themes,art,posters,rates}=parseGallery(JSON.parse(source.replace(/^\uFEFF/,'')));
export const hidamari=file=>themes.find(item=>item.file===file);

export function preset(file) {
  const image=hidamari(file);
  if(!image) throw Error('Unknown Hidamari preset');
  return {
    enabled:true, themeMode:'dark', darkPalette:'warm', lightPreset:'alabaster',
    accent:'follow', autoTint:false, cornerStyle:'balanced',
    liquidGlass:true, glassStrength:62, intensity:68,
    ambientGlow:false, highRefresh:false, titleStyle:'clear',
    wallpaper:{...image, enabled:true, scene:'',kind:image.mime.startsWith('video/')?'video':'image',fit:'cover',position:'center',
      dim:0,blur:0,panelAlpha:56,bubbleAlpha:85,convOverlay:0},
  };
}
