import {build} from 'esbuild';
await build({entryPoints:['src/app.js','src/worker.js'],outdir:'docs',bundle:true,minify:true,platform:'browser',target:['es2022'],legalComments:'eof'});
