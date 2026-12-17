import {audit,sample} from './quality.mjs';
const $=id=>document.getElementById(id);const el=(t,text,cls)=>{const e=document.createElement(t);e.textContent=text;if(cls)e.className=cls;return e};
function render(){try{
 const text=$('input').value;if(text.length>500000)throw new Error('Input exceeds size limit.');
 const r=audit(JSON.parse(text));
 $('metrics').replaceChildren(...[['Fictional rows',r.total],['Valid rows',r.validRows],['Rows with issues',r.invalidRows],['Issues',r.issues.length]].map(([k,v])=>{const d=document.createElement('div');d.append(el('span',k),el('strong',v));return d}));
 $('fields').replaceChildren(...Object.entries(r.counts).map(([key,c])=>{const d=el('div','','field'),bar=el('div','','bar');for(const type of ['valid','missing','invalid']){const b=el('span','',type);b.style.width=(100*c[type]/r.total)+'%';bar.append(b)}d.append(el('strong',key),el('small',c.valid+' valid · '+c.missing+' missing · '+c.invalid+' invalid'),bar);return d}));
 $('issues').replaceChildren(...r.issues.map(x=>{const tr=document.createElement('tr');tr.append(...[x.row,x.field,x.reason].map(v=>el('td',v)));return tr}));$('status').textContent='Validation completed. No clinical interpretation.';
 }catch(e){$('status').textContent=e.message;$('metrics').replaceChildren();$('fields').replaceChildren();$('issues').replaceChildren()}}
$('run').addEventListener('click',render);$('reset').addEventListener('click',()=>{$('input').value=JSON.stringify(sample,null,2);render()});$('input').value=JSON.stringify(sample,null,2);render();
