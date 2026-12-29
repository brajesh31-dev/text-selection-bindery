import {specimens,tokens,inspect,edit,Editor} from './model.mjs';
const $=id=>document.getElementById(id),control=$('text'),editor=new Editor(),ns='http://www.w3.org/2000/svg';
function read(){return {text:control.value,start:control.selectionStart,end:control.selectionEnd,direction:control.selectionDirection}}
function svg(tag,attrs){let e=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e}
function printable(s){return s.length?s:'(empty)'}
function draw(id,s){let group=$(id),f=document.createDocumentFragment();for(let i=0;i<s.text.length;i++){let x=12+(i%12)*26,y=12+Math.floor(i/12)*39,unit=s.text.charCodeAt(i),selected=i>=s.start&&i<s.end;f.append(svg('rect',{x,y,width:24,height:35,'data-index':i,'data-selected':String(selected),class:selected?'unit selected':'unit'}));let no=svg('text',{x:x+12,y:y+10,'text-anchor':'middle',class:'number'});no.textContent=String(i);f.append(no);let t=svg('text',{x:x+12,y:y+26,'text-anchor':'middle',class:'number'});t.textContent=unit.toString(16).toUpperCase().padStart(4,'0');f.append(t)}if(s.start===s.end){let x=12+(s.start%12)*26,y=12+Math.floor(s.start/12)*39;f.append(svg('line',{x1:x,y1:y,x2:x,y2:y+35,class:'caret','data-caret':s.start}));}group.replaceChildren(f)}
function receipt(){let s=read(),r=inspect(s);$('native').textContent=s.start+'–'+s.end+' / '+s.direction;$('length').textContent=String(s.text.length);$('safe').textContent=r.safe.start+'–'+r.safe.end;$('boundary').textContent=r.changed?'Adjusted to whole-surrogate boundary.':'Already on whole-surrogate boundaries.';$('before').textContent=printable(r.before);$('selected').textContent=printable(r.selected);$('after').textContent=printable(r.after);$('start').max=String(s.text.length);$('end').max=String(s.text.length);draw('draft-chart',s);return s}
function applied(){let s=editor.current;$('applied').textContent=s.start+'–'+s.end+' / '+s.direction;$('applied-text').textContent=s.text;draw('applied-chart',s);$('history').textContent=String(editor.history.length);$('undo').disabled=!editor.history.length}
function restore(s){control.value=s.text;control.setSelectionRange(s.start,s.end,s.direction);$('start').value=String(s.start);$('end').value=String(s.end);$('direction').value=s.direction;receipt();}
function commit(){let changed=editor.commit(read());receipt();applied();return changed}
// Read-only textareas do not expose reliable caret movement in every browser.
// These explicit keyboard shortcuts use the actual native selection API.
control.addEventListener('keydown',e=>{
  if(e.altKey||e.isComposing)return;
  let s=read();
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&['Home','End'].includes(e.key)){
    e.preventDefault();let at=e.key==='Home'?0:s.text.length;
    control.setSelectionRange(at,at,'forward');receipt();return;
  }
  if(!e.shiftKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();let {safe}=inspect(s),back=safe.direction==='backward';
  let anchor=back?safe.end:safe.start,focus=back?safe.start:safe.end;
  let boundaries=[0];for(let c of s.text)boundaries.push(boundaries.at(-1)+c.length);
  if(e.key==='ArrowRight')focus=boundaries.find(i=>i>focus)??s.text.length;
  else focus=boundaries.filter(i=>i<focus).at(-1)??0;
  control.setSelectionRange(Math.min(anchor,focus),Math.max(anchor,focus),
    focus<anchor?'backward':'forward');receipt();
});
for(let evt of ['select','keyup','pointerup','focus'])control.addEventListener(evt,receipt);
document.addEventListener('selectionchange',()=>{if(document.activeElement===control)receipt()});
$('select-range').addEventListener('click',()=>{let a=$('start').valueAsNumber,b=$('end').valueAsNumber,d=$('direction').value;try{inspect({text:control.value,start:a,end:b,direction:d});control.focus();control.setSelectionRange(a,b,d);receipt();$('status').textContent='Native range selected; applied proof unchanged.';}catch(e){$('status').textContent=e.message;}});
$('apply').addEventListener('click',()=>{let s=read(),{safe}=inspect(s);control.setSelectionRange(safe.start,safe.end,safe.direction);let changed=commit();$('status').textContent=changed?'Selection proof applied.':'Proof unchanged.';});
for(let operation of ['replace','insert-after'])$(operation).addEventListener('click',()=>{try{let s=read(),token=tokens[$('token').value],plan=edit(s,token,operation);control.setRangeText(token,plan.a,plan.b,'select');control.setSelectionRange(plan.next.start,plan.next.end,'forward');if(control.value!==plan.next.text||control.selectionStart!==plan.next.start||control.selectionEnd!==plan.next.end){restore(s);throw Error('Native result did not match bounded edit proof.');}let changed=commit();$('status').textContent=changed?'Native edit applied.':'Proof unchanged.';}catch(e){$('status').textContent=e.message;}});
$('load').addEventListener('click',()=>{control.value=specimens[$('specimen').value];control.setSelectionRange(0,0,'forward');commit();$('status').textContent='Synthetic specimen loaded.';});
$('undo').addEventListener('click',()=>{if(editor.undo()){restore(editor.current);applied();$('status').textContent='Previous applied proof restored.'}});
$('reset').addEventListener('click',()=>{editor.reset();$('specimen').value='folio';$('token').value='dot';restore(editor.current);applied();$('status').textContent='Opening proof restored.'});
restore(editor.current);applied();
