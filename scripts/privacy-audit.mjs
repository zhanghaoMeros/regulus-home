import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
const allowed=new Set(['.gitignore','LICENSE','README.md','README.zh-CN.md','THIRD_PARTY_NOTICES.md','package.json','package-lock.json','src/config.js','src/index.js','src/icons.js','src/style.css','src/viewer.js','scripts/build.mjs','scripts/serve.mjs','scripts/privacy-audit.mjs','tests/config.test.js','dist/regulus-home.js','dist/THREE-LICENSE.txt','examples/dashboard.yaml','examples/preview-data.js','examples/preview.html','examples/overview-demo.png','examples/mobile-demo.png']);
let violations=[];
async function walk(dir=''){for(const ent of await fs.readdir(path.join(root,dir),{withFileTypes:true})){const rel=dir?dir+'/'+ent.name:ent.name;if(dir===''&&['node_modules','.git'].includes(ent.name))continue;if(ent.isDirectory())await walk(rel);else if(!allowed.has(rel))violations.push('Unexpected file: '+rel);}}
await walk();
const textPatterns=[
 ['IPv4',/(?<![\w.])(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|100\.(?:6[4-9]|[789]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3})(?![\w.])/g],
 ['MAC',/(?:[0-9a-f]{2}:){5}[0-9a-f]{2}/gi],
 ['private key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
 ['GitHub token',/\b(?:gh[pousr]_[a-zA-Z0-9]{20,}|github_pat_[a-zA-Z0-9_]{20,})\b/g],
 ['JWT',/\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/g],
 ['absolute Windows user path',/\b[A-Z]:[\\/]Users[\\/]/gi],
 ['NAS path',/\/mnt\/(?:user|disk\d+|cache)\//g],
 ['phone number',/(?<!\d)1[3-9]\d{9}(?!\d)/g],
 ['serial-number-like HA integration identifier',/\b(?:cuco_cn_\d+|[a-z0-9_]+_cn_\d{6,})\b/gi],
];
for(const f of allowed){if(f==='scripts/privacy-audit.mjs'||f.endsWith('.png'))continue;let text;try{text=await fs.readFile(path.join(root,f),'utf8')}catch{continue}
 for(const [name,re] of textPatterns){const n=[...text.matchAll(re)].length;if(n)violations.push(f+': '+name+' ('+n+' match(es), value suppressed)');}
}
if(violations.length){console.error(violations.join('\n'));process.exitCode=1}else console.log('Privacy audit passed: allow-listed files only; no common private-network IDs, credentials or private filesystem paths.');
