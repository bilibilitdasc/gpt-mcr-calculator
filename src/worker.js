import {analyze} from './core.js';
self.onmessage=e=>{try{const start=performance.now();const rows=analyze(e.data,(done,total)=>self.postMessage({progress:{done,total}}));self.postMessage({rows,ms:Math.round(performance.now()-start)});}catch(e){self.postMessage({error:e.message});}};
