import test from 'node:test';import assert from 'node:assert/strict';import {audit,sample} from './quality.mjs';
test('sample quality and independent per-column counts',()=>{const r=audit(sample);assert.equal(r.total,5);assert.equal(r.validRows,2);assert.equal(r.invalidRows,3);assert.equal(r.issues.length,4);assert.equal(r.counts.signal_a.missing,1);assert.equal(r.counts.signal_b.invalid,1);assert.equal(r.counts.signal_c.missing,1)});
test('validated records are not health labels',()=>{assert.equal(audit([{record_id:'SYN-001',signal_a:5,signal_b:0,signal_c:-5}]).validRows,1)});
test('invalid types and additional fields flagged',()=>{const r=audit([{record_id:'SYN-001',signal_a:'1',signal_b:Infinity,signal_c:0,other:'x'}]);assert.equal(r.issues.length,3);assert.equal(r.invalidRows,1)});
test('empty and over-limit input rejected; malformed row reported',()=>{assert.throws(()=>audit([]));assert.throws(()=>audit(Array(1001).fill(sample[0])));assert.equal(audit([null]).invalidRows,1)});
