import {test} from 'node:test';import assert from 'node:assert/strict';import {parse,validate,score,analyze,scenarios} from '../src/core.js';
const state=(h,extra={})=>({hand:parse(h),melds:[],visible:[],round:'E',seat:'E',flowers:0,...extra});const ctx={self:false,last:false,kong:false,fourth:false};
test('低番、花牌不够起和、偶然番重新算番',()=>{const s=state('345m33456p789s',{melds:[{type:'peng',tiles:parse('222m')}],flowers:8});const h=parse('345m3456p789s');const r=score(s,h,'3p',ctx);assert.equal(r.base,1);assert.equal(r.total,9);assert.equal(r.legal,false);assert.ok(score(s,h,'3p',{...ctx,last:true}).legal);});
test('七对和十三幺听牌枚举',()=>{let r=analyze(state('1122334455667m'));assert.ok(r[0].waits.some(w=>w.tile==='7m'&&w.cases.some(c=>c.fans.some(f=>f.name==='连七对'))));r=analyze(state('19m19p19sESWNCFP'));assert.equal(r[0].waits.length,13);});
test('切牌去重与切牌计入明牌余量',()=>{const s=state('123m123p123789sEE');const rs=analyze(s);assert.equal(rs.length,13);const w=rs.find(r=>r.cut==='E').waits.find(w=>w.tile==='E');assert.equal(w.remaining,2);assert.ok(w.cases.every(c=>!c.fourth&&!(!c.self&&c.kong)));});
test('绝张假设、强制绝张与抢杠限制',()=>{const h=parse('12789m123p123sEE');let s=state('12789m123p123sEE');let cs=scenarios(s,h,'3m',null);assert.ok(cs.some(c=>c.fourth&&c.conditional));assert.ok(cs.some(c=>c.kong&&!c.self));s.visible=parse('333m');cs=scenarios(s,h,'3m',null);assert.ok(cs.filter(c=>!c.kong).every(c=>c.fourth));assert.ok(!cs.some(c=>c.kong&&!c.self));});
test('杠上开花仅在有杠时枚举',()=>{let s=state('123m123p789sEE',{analysisMode:'win'});assert.ok(!scenarios(s,s.hand,'E',null).some(c=>c.self&&c.kong));s.melds=[{type:'anGang',tiles:parse('1111s')}];assert.ok(scenarios(s,s.hand,'E',null).some(c=>c.self&&c.kong&&c.last));});
test('过量、格式和非法副露拒绝',()=>{assert.throws(()=>validate(state('11111m123p789sEE')),/超过四张/);assert.throws(()=>parse('123x'));assert.throws(()=>validate(state('123m123p789sEE',{melds:[{type:'chi',tiles:parse('124m')}]})),/连续/);});
test('已用尽的牌保留零余量但不凭空造第五张',()=>{const s=state('123m123p123789sE',{visible:parse('EEE')});const w=analyze(s)[0].waits.find(w=>w.tile==='E');assert.equal(w.remaining,0);});
test('一色四节高不误识别不连续刻子',()=>{const s=state('111222333555mE');const r=score(s,s.hand,'E',ctx);assert.ok(!r.fans.some(f=>f.name==='一色四节高'));});
test('特殊牌型妙手回春不重复计自摸',()=>{const s=state('667788p1123388s');const r=score(s,s.hand,'2s',{...ctx,self:true,last:true});assert.equal(r.total,34);assert.ok(!r.fans.some(f=>f.name==='自摸'));const o=state('19m19p19sESWNCFP');const q=score(o,o.hand,'E',{...ctx,self:true,last:true});assert.ok(!q.fans.some(f=>f.name==='自摸'));});
test('和牌模式尊重指定和牌张并限制有效张数',()=>{const s=state('123m123p123789sEE',{analysisMode:'win',winningIndex:13});const rows=analyze(s);assert.equal(rows.length,1);assert.equal(rows[0].waits[0].tile,'E');assert.ok(rows[0].waits[0].cases.some(c=>c.self));assert.throws(()=>analyze({...s,hand:parse('123m123p123789sE')}),/14/);assert.throws(()=>analyze({...s,winningIndex:99}),/请选择/);});
test('切牌转听牌再转和牌，番数与明牌不变',()=>{const s=state('123m123p123789sEE',{analysisMode:'cut'});const row=analyze(s).find(r=>r.cut==='1m'),w=row.waits.find(w=>w.tile==='4m');const next=structuredClone(s);next.hand.splice(next.hand.indexOf(row.cut),1);next.visible.push(row.cut);next.analysisMode='ting';const tw=analyze(next)[0].waits.find(x=>x.tile===w.tile);assert.deepEqual(tw,w);next.hand.push(w.tile);next.winningIndex=next.hand.length-1;next.analysisMode='win';assert.deepEqual(analyze(next)[0].waits[0].cases,w.cases);});
test('听牌与切牌模式张数检查',()=>{assert.throws(()=>analyze(state('123m123p123789sEE',{analysisMode:'ting'})),/13/);assert.throws(()=>analyze(state('123m123p123789sE',{analysisMode:'cut'})),/14/);});

test('切牌、听牌不枚举杠开，进入和牌才解锁（含组合条件）',()=>{
 const s=state('123m123p789sEE',{analysisMode:'cut',melds:[{type:'anGang',tiles:parse('1111s')}]});
 const rs=analyze(s);assert.ok(rs.some(r=>r.waits.length));assert.ok(rs.every(r=>r.waits.every(w=>w.cases.every(c=>!(c.self&&c.kong)))));
 const r=rs.find(r=>r.cut==='1m'),w=r.waits.find(w=>w.tile==='4m');
 const next=structuredClone(s);next.hand.splice(next.hand.indexOf(r.cut),1);next.visible.push(r.cut);next.analysisMode='ting';
 const tw=analyze(next)[0].waits.find(x=>x.tile===w.tile);assert.deepEqual(tw,w);assert.ok(tw.cases.every(c=>!(c.self&&c.kong)));
 next.hand.push(w.tile);next.winningIndex=next.hand.length-1;next.analysisMode='win';
 const cases=analyze(next)[0].waits[0].cases;assert.ok(cases.some(c=>c.self&&c.kong&&!c.last));assert.ok(cases.some(c=>c.self&&c.kong&&c.last));
 assert.deepEqual(cases.filter(c=>!(c.self&&c.kong)),tw.cases);
});
