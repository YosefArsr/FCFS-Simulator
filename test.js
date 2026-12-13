'use strict';
const assert = require('node:assert/strict');
const FCFSSimulator = require('./script.js');
const p = (pid, arrival, burst) => ({ pid, arrival, burst });
function finish(input) {
  const sim = new FCFSSimulator(input);
  while (!sim.finished) sim.step();
  return sim;
}
function results(sim) {
  return sim.completed.map(x => [x.pid, x.completion, x.turnaround, x.waiting]);
}
function timeline(sim) {
  return sim.timeline.map(x => [x.process?.pid ?? 'Idle', x.start, x.end]);
}
const tests = {
  'all six demo scenarios'() {
    const expected = {
      mixed: [['P1','P2','P3','P4'],14,11,23,12],
      basic: [['P1','P2','P3'],9,8,17,9],
      simultaneous: [['P3','P1','P2'],7,9,16,7],
      idle: [['P1','P2','P3'],14,0,5,5],
      convoy: [['P1','P2','P3','P4'],13,27,40,13],
      unsorted: [['P2','P4','P3','P1'],10,9,19,10]
    };
    const presets = FCFSSimulator.DEMO_SCENARIOS;
    assert.equal(Object.keys(presets).length, 6);
    for (const [key, [order,time,waiting,turnaround,busy]] of Object.entries(expected)) {
      const s = finish(presets[key].data.map(row => p(...row)));
      assert.deepEqual(s.completed.map(x => x.pid), order, key);
      assert.equal(s.time,time,key);
      assert.equal(s.completed.reduce((sum,x)=>sum+x.waiting,0),waiting,key);
      assert.equal(s.completed.reduce((sum,x)=>sum+x.turnaround,0),turnaround,key);
      assert.equal(s.busyTime,busy,key);
    }
  },
  sample() {
    const s = finish([p('P1',0,5),p('P2',1,3),p('P3',1,2),p('P4',12,2)]);
    assert.deepEqual(results(s), [['P1',5,5,0],['P2',8,7,4],['P3',10,9,7],['P4',14,2,0]]);
    assert.deepEqual(timeline(s), [['P1',0,5],['P2',5,8],['P3',8,10],['Idle',10,12],['P4',12,14]]);
    assert.equal(s.utilization.toFixed(2), '85.71');
  },
  'unsorted input and equal arrivals'() {
    const s = finish([p('Z',3,1),p('B',0,3),p('A',0,2),p('Y',3,1)]);
    assert.deepEqual(results(s).map(x => x[0]), ['B','A','Z','Y']);
  },
  'initial idle and later idle'() {
    const s = finish([p('A',3,2),p('B',8,1)]);
    assert.deepEqual(timeline(s), [['Idle',0,3],['A',3,5],['Idle',5,8],['B',8,9]]);
    assert.equal(s.utilization.toFixed(2),'33.33');
  },
  'non-preemptive with queue at boundaries'() {
    const s = new FCFSSimulator([p('A',0,4),p('B',1,1),p('C',4,1)]);
    s.step(); assert.equal(s.current.pid,'A'); assert.equal(s.queue[0].pid,'B');
    s.step(); s.step(); s.step(); assert.equal(s.current.pid,'B'); assert.equal(s.queue[0].pid,'C');
    s.step(); s.step(); assert.deepEqual(results(s),[['A',4,4,0],['B',5,4,3],['C',6,2,1]]);
  },
  'single process and finished step'() {
    const s = finish([p('A',0,1)]); s.step(); assert.equal(s.time,1); assert.equal(s.utilization,100);
  },
  'empty input'() {
    const s = finish([]); s.step(); assert.equal(s.time,0); assert.equal(s.utilization,0);
  },
  'input remains unchanged'() {
    const input = [p('A',0,2),p('B',1,1)]; const original = JSON.stringify(input);
    finish(input); assert.equal(JSON.stringify(input),original);
  },
  'deterministic random workloads against independent FCFS formula'() {
    let seed = 42;
    const rand = n => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) % n);
    for (let i = 0; i < 200; i++) {
      const input = Array.from({length:1+rand(15)},(_,j)=>p(String(j),rand(25),1+rand(10)));
      let time = 0;
      const expected = [...input].sort((a,b)=>a.arrival-b.arrival).map(x=>{
        time = Math.max(time,x.arrival)+x.burst;
        return [x.pid,time,time-x.arrival,time-x.arrival-x.burst];
      });
      const s = finish(input);
      assert.deepEqual(results(s),expected);
      assert.equal(s.busyTime,input.reduce((a,x)=>a+x.burst,0));
      assert.equal(s.timeline.reduce((a,x)=>a+x.end-x.start,0),s.time);
    }
  }
};
for (const [name, test] of Object.entries(tests)) { test(); console.log(`PASS: ${name}`); }
console.log(`${Object.keys(tests).length} test groups passed.`);
