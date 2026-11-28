import {TILES,name,parse,compact,validate,counts} from './core.js';
const $=s=>document.querySelector(s);
let inputMode='hand',draft=[],rows=null,worker=null,lastResult=null,history=[];
const initial=()=>({hand:parse('123m123p123789sEE'),melds:[],visible:[],round:'E',seat:'E',flowers:0,analysisMode:'cut',winningIndex:13});
let state=initial();
try{const saved=JSON.parse(localStorage.getItem('mcr-hand-lab-v2')||localStorage.getItem('mcr-hand-lab-v1'));if(saved){validate(saved);state={...initial(),...saved};if(!saved.analysisMode)state.analysisMode=state.hand.length+3*state.melds.length===13?'ting':'cut';}}catch{}
const taskTitle={cut:'切牌',ting:'听牌',win:'和牌'};
function face(t){return `<img src="tiles/${t}.svg" alt="${name(t)}" draggable="false">`;}
function tile(t,attrs=''){return `<button type="button" class="tile" title="${name(t)}" aria-label="${name(t)}" ${attrs}>${face(t)}</button>`;}
function miniature(t){return `<span class="tile" title="${name(t)}">${face(t)}</span>`;}
function save(){try{localStorage.setItem('mcr-hand-lab-v2',JSON.stringify(state));}catch{}}
function empty(text='录入牌面后，点击分析。'){return `<div class="empty"><span>聽</span><h3>${text}</h3><p>自摸与点和并排显示，偶然条件用小字附注。</p></div>`;}
function stale(){if(worker){worker.terminate();worker=null;}rows=null;lastResult=null;$('#export').disabled=true;$('#calculate').disabled=false;$('#calculate').textContent='分析'+taskTitle[state.analysisMode];$('#summary').innerHTML='';$('#results').innerHTML=empty();$('#resultnote').textContent='';$('#error').textContent='';save();}
function renderEditor(){
 const all=counts([...state.hand,...state.visible,...state.melds.flatMap(m=>m.tiles),...draft]);
 if(state.winningIndex>=state.hand.length)state.winningIndex=state.hand.length-1;
 $('#hand').innerHTML=state.hand.map((t,i)=>state.analysisMode==='win'?`<span class="handpiece ${i===state.winningIndex?'winning':''}">${tile(t,`data-winning="${i}" aria-pressed="${i===state.winningIndex}"`)}<button class="remove-piece" data-remove="${i}" aria-label="移除${name(t)}">×</button>${i===state.winningIndex?'<small>和牌张</small>':''}</span>`:tile(t,`data-remove="${i}"`)).join('')||'<span class="muted">从下方添加手牌</span>';
 const need=state.analysisMode==='ting'?13:14;
 $('#count').textContent=`${state.hand.length+state.melds.length*3} / ${need} 张`;
 $('#handhint').textContent=state.analysisMode==='win'?'点击指定和牌张 · × 移除':'点击手牌移除';
 $('#taskhint').textContent=`${taskTitle[state.analysisMode]}模式需要 ${need} 张有效牌。杠按三张计。`;
 $('#resulttitle').textContent=taskTitle[state.analysisMode]+'分析';
 $('#melds').innerHTML=state.melds.map((m,i)=>`<div class="meld"><label>${{chi:'吃',peng:'碰',mingGang:'明杠',anGang:'暗杠'}[m.type]}</label>${m.tiles.map(miniature).join('')}<button data-remove-meld="${i}" aria-label="移除此副面子">×</button></div>`).join('');
 $('#visible').innerHTML=state.visible.map((t,i)=>tile(t,`data-remove-seen="${i}"`)).join('')||'<span class="muted">暂未录入其他明牌</span>';
 $('#seen-count').textContent=state.visible.length+' 张';
 $('#draft').innerHTML=draft.length?`<div class="meld">${draft.map(miniature).join('')}<button id="cancel-draft">取消待选</button></div>`:'';
 $('#palette').innerHTML=[TILES.slice(0,9),TILES.slice(9,18),TILES.slice(18,27),TILES.slice(27)].map(ts=>`<div class="tilerow">${ts.map(t=>tile(t,`data-add="${t}" ${all[t]>=4?'disabled':''}`)).join('')}</div>`).join('');
 $('#modehint').textContent={hand:'选牌加入手牌。',chi:'依次选择同花色连续三张牌。',peng:'选一张牌，加入对应的碰。',mingGang:'选一张牌，加入对应的明杠（包括加杠）。',anGang:'选一张牌，加入对应的暗杠。',visible:'选牌加入其他已见牌；不重复填写自己的副露。'}[inputMode];
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===inputMode));
 document.querySelectorAll('[data-task]').forEach(b=>{b.classList.toggle('active',b.dataset.task===state.analysisMode);b.setAttribute('aria-pressed',b.dataset.task===state.analysisMode);});
 $('#historybar').innerHTML=history.length?`<button id="go-back">返回${taskTitle[history.at(-1).analysisMode]}结果</button><span>${history.map(s=>taskTitle[s.analysisMode]).concat(taskTitle[state.analysisMode]).join(' / ')}</span>`:'';
 for(const key of ['round','seat','flowers'])$('#'+key).value=state[key];
 $('#notation').value=compact(state.hand);
}
function add(t){try{
 const used=counts([...state.hand,...state.visible,...state.melds.flatMap(m=>m.tiles),...draft]);
 if(inputMode==='hand'||inputMode==='visible'){state[inputMode==='hand'?'hand':'visible'].push(t);}
 else if(inputMode==='chi'){
  draft.push(t);if(draft.length===3){const sorted=[...draft].sort((a,b)=>TILES.indexOf(a)-TILES.indexOf(b)),a=sorted.map(x=>Number(x[0]));
   if(sorted.some(x=>x.length!==2||x[1]!==sorted[0][1])||a[1]!==a[0]+1||a[2]!==a[1]+1){draft=[];throw Error('吃牌须为同花色连续三张，请重新选择。');}
   if(state.melds.length>=4){draft=[];throw Error('最多四副面子。');}state.melds.push({type:'chi',tiles:sorted});draft=[];
  }
 }else{if(state.melds.length>=4)throw Error('最多四副面子。');const n=inputMode==='peng'?3:4;if(used[t]+n>4)throw Error(`${name(t)}不足 ${n} 张，请先从手牌移除对应牌。`);state.melds.push({type:inputMode,tiles:Array(n).fill(t)});}
 state.winningIndex=state.hand.length-1;stale();renderEditor();
}catch(e){$('#error').textContent=e.message;renderEditor();}}
function transition(next){history.push(structuredClone(state));state=next;draft=[];inputMode='hand';stale();renderEditor();calculate();}
$('#flowers').innerHTML=Array.from({length:9},(_,i)=>`<option value="${i}">${i} 张</option>`).join('');
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.add)add(d.add);
 if(d.remove!==undefined){const i=Number(d.remove);state.hand.splice(i,1);if(i<state.winningIndex)state.winningIndex--;stale();renderEditor();}
 if(d.winning!==undefined){state.winningIndex=Number(d.winning);stale();renderEditor();if(state.hand.length+3*state.melds.length===14)calculate();}
 if(d.removeSeen!==undefined){state.visible.splice(Number(d.removeSeen),1);stale();renderEditor();}
 if(d.removeMeld!==undefined){state.melds.splice(Number(d.removeMeld),1);stale();renderEditor();}
 if(d.mode){inputMode=d.mode;draft=[];renderEditor();}
 if(d.task){history=[];state.analysisMode=d.task;state.winningIndex=Math.min(state.winningIndex,state.hand.length-1);stale();renderEditor();const n=state.hand.length+3*state.melds.length;if(n===(d.task==='ting'?13:14))calculate();}
 if(b.id==='cancel-draft'){draft=[];renderEditor();}
 if(b.id==='go-back'){state=history.pop();draft=[];stale();renderEditor();calculate();}
 if(d.example){
  const task=state.analysisMode;state=initial();state.analysisMode=task;
  if(d.example==='low'){state.hand=parse('345m33456p789s');state.melds=[{type:'peng',tiles:parse('222m')}];}
  if(d.example==='pairs')state.hand=parse('11223344556677m');
  if(d.example==='kong'){state.hand=parse('123m123p789sEE');state.melds=[{type:'anGang',tiles:parse('1111s')}];}
  if(task==='ting')state.hand.pop();state.winningIndex=state.hand.length-1;draft=[];history=[];stale();renderEditor();calculate();
 }
 if(d.toTing!==undefined){const r=rows[Number(d.toTing)],next=structuredClone(state);next.hand.splice(next.hand.indexOf(r.cut),1);next.visible.push(r.cut);next.analysisMode='ting';next.winningIndex=next.hand.length-1;transition(next);}
 if(d.toWin!==undefined){const [ri,wi]=d.toWin.split(':').map(Number),r=rows[ri],w=r.waits[wi],next=structuredClone(state);if(r.cut){next.hand.splice(next.hand.indexOf(r.cut),1);next.visible.push(r.cut);}next.hand.push(w.tile);next.winningIndex=next.hand.length-1;next.analysisMode='win';transition(next);}
});
for(const k of ['round','seat','flowers'])$('#'+k).onchange=e=>{state[k]=k==='flowers'?Number(e.target.value):e.target.value;stale();};
$('#clear').onclick=()=>{const task=state.analysisMode;state={...initial(),hand:[],analysisMode:task,winningIndex:-1};draft=[];history=[];stale();renderEditor();};
$('#import').onclick=()=>{try{const h=parse($('#notation').value);if(h.some(t=>counts([...h,...state.visible,...state.melds.flatMap(m=>m.tiles)])[t]>4))throw Error('录入后有牌超过四张。');state.hand=h;state.winningIndex=h.length-1;draft=[];history=[];stale();renderEditor();}catch(e){$('#error').textContent=e.message;}};
function basic(w,self){return w.cases.find(c=>c.self===self&&!c.last&&!c.kong&&!c.conditional);}
function mainScore(c,label){return `<span class="main-score ${c.legal?'pass':'fail'}"><span>${label}</span><strong>${c.total}<small> 番</small></strong>${!c.legal?'<small>不足起和</small>':''}</span>`;}
function occasionPreview(w){
 const pick=(self,last,kong,fourth)=>w.cases.find(c=>c.self===self&&c.last===last&&c.kong===kong&&c.fourth===fourth);
 const forced=!!basic(w,false)?.fourth,parts=[];
 const pair=(label,a,b)=>{if(a||b)parts.push(`<span>${label} <b>${a?.total??'—'} / ${b?.total??'—'}</b></span>`);};
 if(!forced)pair('绝张',pick(true,false,false,true),pick(false,false,false,true));
 pair('海底',pick(true,true,false,forced),pick(false,true,false,forced));
 const rob=pick(false,false,true,false),kong=pick(true,false,true,forced);
 if(rob)parts.push(`<span>抢杠 <b>${rob.total}</b></span>`);
 if(kong)parts.push(`<span>杠开 <b>${kong.total}</b></span>`);
 return `<div class="occasion-preview">${forced?'<span>已计绝张</span>':''}${parts.join('')}</div>`;
}
function occasional(w){const cases=w.cases.filter(c=>c.last||c.kong||c.conditional);return `<details class="occasion"><summary>偶然条件 <span>${cases.length} 种</span></summary><div class="occasions">${cases.map(c=>`<div><span>${c.title.replace('普通荣和','点和').replace('普通自摸','自摸')}${c.conditional?' <i>假设</i>':''}</span><b class="${c.legal?'pass':'fail'}">${c.total} 番</b></div>`).join('')}</div></details>`;}
function waitCard(w,ri,wi){const self=basic(w,true),ron=basic(w,false);return `<div class="wait-card ${w.remaining===0?'exhausted':''}"><div class="wait-top">${tile(w.tile,`data-to-win="${ri}:${wi}" ${w.remaining===0?'disabled':''}`)}<div class="score-pair">${mainScore(self,'自摸')}${mainScore(ron,'点和')}</div><span class="remaining">${w.remaining===0?'无剩余':'余 '+w.remaining+' 张'}</span></div>${occasionPreview(w)}${occasional(w)}</div>`;}
function renderResults(){
 if(!rows)return;
 if(state.analysisMode==='win'){renderWinning(rows[0].waits[0]);return;}
 const displayed=rows.map((r,i)=>({...r,index:i})).filter(r=>r.waits.length);
 $('#summary').innerHTML=state.analysisMode==='cut'?`<div class="statbar"><span><strong>${displayed.length}</strong>种听牌切法</span><span>点击切牌进入听牌 · 点击听牌张进入和牌</span></div>`:`<div class="statbar"><span><strong>${rows[0].waits.length}</strong>种听牌</span><span>至多 ${rows[0].remaining} 张 · 点击牌面查看和牌</span></div>`;
 $('#results').innerHTML=displayed.length?displayed.map(r=>`<article class="cutrow flat-result">${r.cut?`<div class="discard-column"><span>切</span>${tile(r.cut,`data-to-ting="${r.index}"`)}<small>${r.waits.length} 种 / ${r.remaining} 张</small></div>`:''}<div class="wait-grid">${r.waits.map((w,wi)=>waitCard(w,r.index,wi)).join('')}</div></article>`).join(''):empty(state.analysisMode==='cut'?'没有能直接听牌的切法':'当前手牌未听牌');
}
function renderWinning(w){
 const self=basic(w,true),ron=basic(w,false);
 $('#summary').innerHTML=`<div class="win-caption">${miniature(w.tile)}<div><h3>和 ${name(w.tile)}</h3><p>总番含花牌，8 番门槛不含花牌。</p></div></div>`;
 function fanPanel(c,label){return `<section class="fan-panel">${mainScore(c,label)}${state.flowers?`<p class="muted">本体 ${c.base} 番 + 花牌 ${state.flowers} 番</p>`:''}<div class="fan-rows">${c.fans.map(f=>`<div><span>${f.name}</span><strong>${f.points}<small> 番</small></strong></div>`).join('')}</div>${c.fourth?'<p class="muted">已见三张，自动计和绝张。</p>':''}</section>`;}
 $('#results').innerHTML=`<div class="fan-panels">${fanPanel(self,'自摸')}${fanPanel(ron,'点和')}</div><div class="winning-occasions">${occasionPreview(w)}${occasional(w)}</div><details class="all-fans"><summary>偶然条件的完整番种明细</summary><div class="tablewrap"><table><thead><tr><th>条件</th><th>番数</th><th>番种</th></tr></thead><tbody>${w.cases.filter(c=>c.last||c.kong||c.conditional).map(c=>`<tr><td>${c.title.replace('普通荣和','点和')}${c.conditional?'<span class="hinttag">条件假设</span>':''}</td><td>${c.total} 番</td><td class="fanlist">${c.fans.map(f=>`${f.name} ${f.points}`).join(' · ')}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function calculate(){try{
 if(draft.length)throw Error('请先完成或取消待选的吃牌。');validate(state);
 const n=state.hand.length+3*state.melds.length,need=state.analysisMode==='ting'?13:14;
 if(n!==need)throw Error(`${taskTitle[state.analysisMode]}模式需要 ${need} 张有效牌，当前 ${n} 张。`);
 $('#error').textContent='';$('#calculate').disabled=true;$('#calculate').textContent='计算中…';$('#results').innerHTML='<div class="loading" role="status">正在分析…</div>';$('#summary').innerHTML='';
 if(worker)worker.terminate();worker=new Worker('worker.js');
 worker.onmessage=e=>{if(e.data.progress)return;$('#calculate').disabled=false;$('#calculate').textContent='重新分析';
  if(e.data.error){$('#error').textContent=e.data.error;$('#results').innerHTML=empty('请检查牌面');worker.terminate();worker=null;return;}
  rows=e.data.rows;lastResult={input:structuredClone(state),...e.data,engine:'gb-mahjong-js 2.2.1 + fixes',remainingMeaning:'未知枚数上界，非实际牌墙枚数'};
  $('#export').disabled=false;$('#resultnote').textContent=state.analysisMode==='win'?'自摸、点和分别取最高番方案。':'绿色表示本体够 8 番；小字的两个番数按自摸 / 点和排列。';renderResults();worker.terminate();worker=null;save();
 };
 worker.onerror=e=>{$('#error').textContent='计算失败：'+e.message;$('#calculate').disabled=false;$('#calculate').textContent='重新分析';};worker.postMessage(structuredClone(state));
}catch(e){$('#error').textContent=e.message;}}
$('#calculate').onclick=calculate;
$('#export').onclick=()=>{if(!lastResult)return;const out={...lastResult,rows:state.analysisMode==='cut'?lastResult.rows.filter(r=>r.waits.length):lastResult.rows},u=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='mcr-analysis.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
stale();renderEditor();
