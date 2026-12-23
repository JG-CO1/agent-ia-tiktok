// Images de contrôle rapides (un seul navigateur) : node tools/images.mjs ep002 s1 "0 12 60" [echelle]  -> sorties/ep002/s1/ + planche ; "auto" = 2 images par plan
import {bundle} from "@remotion/bundler";import {openBrowser,renderStill,selectComposition} from "@remotion/renderer";import {execFileSync} from "child_process";import fs from "fs";import path from "path";
const [,,id,dos,liste,ech="0.4"]=process.argv;const R=path.resolve(import.meta.dirname,"..");process.chdir(R);const O=`sorties/${id}/${dos}`;fs.mkdirSync(O,{recursive:true});
const nav=(process.env.NAV??"").match(/--browser-executable=(\S+)/)?.[1];
const serveUrl=await bundle({entryPoint:path.join(R,"src/Root.tsx"),outDir:path.join(R,`.paquet-img-${id}`)});
const o={browserExecutable:nav,chromeMode:"headless-shell",chromiumOptions:{gl:"angle"}};const br=await openBrowser("chrome",o);
const composition=await selectComposition({serveUrl,id,puppeteerInstance:br,...o,timeoutInMilliseconds:120000});
let F=liste==="auto"?null:liste.trim().split(/\s+/).map(Number);if(!F){const v=JSON.parse(fs.readFileSync(`episodes/${id.replace("-large","")}/voix.json`));F=v.segments.flatMap(s=>(process.env.UN?[s.d+(s.f-s.d)*0.6]:[s.d+(s.f-s.d)*0.35,s.d+(s.f-s.d)*0.85])).map(t=>Math.round(t*30));}
const err=new Set();for(const f of F){if(f>=composition.durationInFrames)continue;await renderStill({composition,serveUrl,frame:f,output:`${O}/${String(f).padStart(5,"0")}.jpg`,imageFormat:"jpeg",scale:+ech,puppeteerInstance:br,overwrite:true,...o,timeoutInMilliseconds:120000,onBrowserLog:l=>{if(l.type==="error")err.add(l.text.slice(0,300));}});}
await br.close({silent:true});if(err.size)console.log("ERREURS",[...err].slice(0,4));execFileSync("python3",["tools/planche.py",id,dos],{stdio:"inherit"});
