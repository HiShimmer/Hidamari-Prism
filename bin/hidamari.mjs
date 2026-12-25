/* Hidamari · Deep Autumn | Modified 2026-12-24 | GPL-3.0-only | See NOTICE */
// Local, manual launcher. No logon tasks or registry entries.
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {getPaths, readConfig, writeConfig, readRuntimeState} from '../src/config/store.mjs';
import {art,posters,preset} from '../src/config/hidamari.mjs';
import {readSpectrumAsset} from '../src/config/spectrum.mjs';
import {createDefaultConfig} from '../src/config/schema.mjs';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {probeCodexPackageSync,launchCodexViaHelperSync} from '../src/platform/codex-env.mjs';
import {runDaemon,readExistingDaemonPid,stopDaemonAndWait} from '../src/daemon/daemon.mjs';

function prepare(checkOnly=false) {
  if(checkOnly){
    for(const asset of [...art.values(),...posters.values()]){
      if(!readSpectrumAsset(asset))throw Error('素材缺失或发生变化 '+asset.file);
    }
  }
  const base=createDefaultConfig();
  const theme=preset(art.has('@autumn-breeze')?'@autumn-breeze':'@autumn');
  const first={...base,...theme,language:'zh-CN',bubbleStyle:'aura',wallpaper:{...base.wallpaper,...theme.wallpaper}};
  compileRuntimeBundle(first);
  if(checkOnly){
    console.log('通过离线检查 · Node '+process.versions.node+' · '+art.size+' 款壁纸及预览 · 主题编译正常');
    return;
  }
  if(!fs.existsSync(getPaths().configFile))writeConfig(first);
  const cfg=readConfig();
  console.log('陽だまり · '+(cfg.wallpaper.name || 'Prism')+' · Alt + Shift + P');
}

async function main(action){
  if(action==='check')return prepare(true);
  if(action==='launch' && process.platform!=='win32')throw Error('深秋启动器仅支持 Windows 商店版 Codex。');
  if(action==='session')return runDaemon({sessionOnly:true});
  if(action==='stop'){
    if(readExistingDaemonPid())await stopDaemonAndWait();
    console.log('主题已停止。请完全退出 Codex，再用官方入口启动，以关闭本次调试端口。');
    return;
  }
  if(!['prepare','launch'].includes(action))throw Error('Unknown action');
  prepare();
  if(action==='prepare')return;
  const info=probeCodexPackageSync({force:true});
  if(!info.ok)throw Error('未识别到 Windows 商店版 Codex。');
  if(info.bareCodexRunning)throw Error('普通版 Codex 还在运行。请保存工作，从托盘完全退出，再双击「启动陽だまり」。');
  const launched=launchCodexViaHelperSync();
  if(!launched.ok || launched.bareCodexRunning)throw Error('未能开启主题，请完全退出后重试。');
  if(!readExistingDaemonPid()){
    const child=spawn(process.execPath,[fileURLToPath(import.meta.url),'session'],
      {detached:true,stdio:'ignore',windowsHide:true});
    child.unref();
  }
  for(let i=0;i<45;i++){
    await wait(1000);
    const state=readRuntimeState();
    if(state?.attachedWindows>0 && state.daemonPid===readExistingDaemonPid())return;
  }
  throw Error('尚未确认主题加载，请保留工作并使用「停止陽だまり」。完全退出后可用官方 Codex 入口。');
}
main(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1});
