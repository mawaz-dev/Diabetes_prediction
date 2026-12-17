export const fields=['signal_a','signal_b','signal_c'];
export const sample=[
 {record_id:'SYN-001',signal_a:0.8,signal_b:1.2,signal_c:-0.3},
 {record_id:'SYN-002',signal_a:null,signal_b:0.4,signal_c:1.1},
 {record_id:'SYN-003',signal_a:-1.4,signal_b:7,signal_c:0.2},
 {record_id:'SYN-003',signal_a:0.3,signal_b:0.2,signal_c:null},
 {record_id:'SYN-005',signal_a:0.2,signal_b:-1.1,signal_c:1.4}
];
export function audit(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>1000)throw new Error('Supply 1–1000 fictional records.');
 const counts=Object.fromEntries(fields.map(f=>[f,{missing:0,invalid:0,valid:0}])),seen=new Set(),issues=[];let invalidRows=0;
 for(let i=0;i<rows.length;i++){
  const r=rows[i];let bad=false;
  const note=(field,reason)=>{issues.push({row:i+1,field,reason});bad=true};
  if(!r||Array.isArray(r)||typeof r!=='object'){note('record','Expected an object');for(const f of fields)counts[f].missing++;invalidRows++;continue}
  if(typeof r.record_id!=='string'||!/^SYN-\d{3,6}$/.test(r.record_id))note('record_id','Expected fictional SYN-NNN identifier');
  else if(seen.has(r.record_id))note('record_id','Duplicate identifier');else seen.add(r.record_id);
  for(const key of Object.keys(r))if(!['record_id',...fields].includes(key))note(key,'Unexpected field; omit any personal data');
  for(const f of fields){
   if(r[f]===null||r[f]===undefined){counts[f].missing++;note(f,'Missing signal')}
   else if(typeof r[f]!=='number'||!Number.isFinite(r[f])||r[f]<-5||r[f]>5){counts[f].invalid++;note(f,'Not a finite number in the fictional [-5,5] schema')}
   else counts[f].valid++;
  }
  if(bad)invalidRows++;
 }
 return {total:rows.length,validRows:rows.length-invalidRows,invalidRows,counts,issues};
}
