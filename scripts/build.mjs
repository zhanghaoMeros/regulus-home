import {build} from 'esbuild';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/index.js'],outfile:'dist/regulus-home.js',bundle:true,format:'esm',target:['es2022'],minify:true,loader:{'.css':'text'},legalComments:'inline',sourcemap:false,define:{'process.env.NODE_ENV':'"production"'}});
await copyFile('node_modules/three/LICENSE','dist/THREE-LICENSE.txt');
console.log('Built self-contained HA module (no third-party CDN).');
