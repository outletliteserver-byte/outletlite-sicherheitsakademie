import assert from 'node:assert/strict';
import { scoreTask, buildExam } from '../app/src/lib/study.ts';
import { EXAM_CONFIG } from '../app/src/lib/exam-config.ts';

const cfg = EXAM_CONFIG.sachkunde;
const single = { id:'s1', section:'r01', level:1, type:'single', de:{q:'q',options:['a','b','c','d'],explanation:'e',correct:[1]}, ar:{q:'q',options:['a','b','c','d'],explanation:'e',correct:[1]}, correct:[1] };
const multi = { id:'m1', section:'r01', level:2, type:'multiple', de:{q:'q',options:['a','b','c','d'],explanation:'e',correct:[0,2]}, ar:{q:'q',options:['a','b','c','d'],explanation:'e',correct:[0,2]}, correct:[0,2] };

// boundary: unanswered = 0
assert.deepEqual(scoreTask(single, [], cfg).points, 0);
assert.deepEqual(scoreTask(multi, [], cfg).points, 0);
// full correct single
assert.deepEqual(scoreTask(single, [1], cfg), { points: 1, max: 1, correctCount: 1, correctSelected: 1, wrongSelected: 0 });
// wrong single
assert.deepEqual(scoreTask(single, [0], cfg).points, 0);
// full correct multi
assert.deepEqual(scoreTask(multi, [0,2], cfg).points, 2);
assert.deepEqual(scoreTask(multi, [2,0], cfg).points, 2);
// partial credit: one correct out of two
assert.deepEqual(scoreTask(multi, [0], cfg).points, 1);
assert.deepEqual(scoreTask(multi, [2], cfg).points, 1);
// wrong additional selection reduces: one correct + one wrong => (1-1)/2*2 = 0
assert.deepEqual(scoreTask(multi, [0,1], cfg).points, 0);
// one correct + two wrong => (1-2)/2*2 => clamped to 0
assert.deepEqual(scoreTask(multi, [0,1,3], cfg).points, 0);
// all wrong
assert.deepEqual(scoreTask(multi, [1,3], cfg).points, 0);
// all selected including correct and wrong: (2-2)/2*2 = 0
assert.deepEqual(scoreTask(multi, [0,1,2,3], cfg).points, 0);
// duplicate selections ignored
assert.deepEqual(scoreTask(single, [1,1,1], cfg).points, 1);

// exam composition sanity
const bySection = new Map();
const sections = [];
const questions = [];
for (let s=1;s<=12;s++){
  const id = 'r'+String(s).padStart(2,'0');
  const arr=[];
  for(let i=0;i<120;i++){
    const isMulti = i%3===0;
    const q={id:`${id}-${i}`,section:id,level:1,type:isMulti?'multiple':'single',de:{q:'q',options:['a','b','c','d'],explanation:'e',correct:isMulti?[0,2]:[1]},ar:{q:'q',options:['a','b','c','d'],explanation:'e',correct:isMulti?[0,2]:[1]},correct:isMulti?[0,2]:[1]};
    arr.push(q); questions.push(q);
  }
  bySection.set(id, arr);
  sections.push({id,nameDe:id,nameAr:id,sg:s,short:id,icon:'x',count:arr.length,levels:[40,40,40]});
}
const exam = buildExam({records:{},bookmarks:[],oralSeen:{},exams:[],oralResults:[],dayLog:{},streak:{current:0,best:0,last:''},settings:{track:'sachkunde'},version:2,tracks:{sachkunde:{records:{},bookmarks:[],oralSeen:{},exams:[],oralResults:[],dayLog:{},streak:{current:0,best:0,last:''}}, unterrichtung:{records:{},bookmarks:[],oralSeen:{},exams:[],oralResults:[],dayLog:{},streak:{current:0,best:0,last:''}}}}, sections, bySection, 82, {targetSingle:44,targetMultiple:38});
assert.equal(exam.length, 82);
const uniq = new Set(exam.map(q=>q.id));
assert.equal(uniq.size, 82);
const multiCount = exam.filter(q=>q.type==='multiple').length;
const singleCount = exam.filter(q=>q.type!=='multiple').length;
assert.equal(multiCount, 38);
assert.equal(singleCount, 44);
const totalPoints = exam.reduce((sum,q)=> sum + (q.type==='multiple'?2:1), 0);
assert.equal(totalPoints, 120);

// pass/fail boundary by points
function total(exQs, pickFn){
  let pts=0,max=0; for(const q of exQs){const sel=pickFn(q); const sc=scoreTask(q, sel, cfg); pts+=sc.points; max+=sc.max;} return {pts,max};
}
// 0 points
const r0 = total(exam, ()=>[]);
assert.equal(r0.pts, 0); assert.equal(r0.max, 120); assert.equal(r0.pts >= 60, false);
// max points
const rMax = total(exam, (q)=> (q.correct ?? q.de.correct));
assert.equal(rMax.pts, 120); assert.equal(rMax.pts >= 60, true);
// 59 points boundary: make exactly 59 single-correct selections out of 120
let got=0; const r59 = total(exam, (q)=>{ const need = 59-got; const max = (q.type==='multiple'?2:1); if(need<=0) return []; if(max===1){got+=1; return q.correct ?? q.de.correct;} // multi gives 2; take 1 point partial
  if(need>=2){got+=2; return q.correct ?? q.de.correct;} // need 1
  got+=1; return [(q.correct??q.de.correct)[0]]; });
assert.equal(r59.pts, 59); assert.equal(r59.pts >= 60, false);
// 60 points boundary
got=0; const r60 = total(exam, (q)=>{ const need = 60-got; const max = (q.type==='multiple'?2:1); if(need<=0) return []; if(max===1){got+=1; return q.correct ?? q.de.correct;} if(need>=2){got+=2; return q.correct ?? q.de.correct;} got+=1; return [(q.correct??q.de.correct)[0]]; });
assert.equal(r60.pts, 60); assert.equal(r60.pts >= 60, true);

console.log('OK scoring tests passed');
