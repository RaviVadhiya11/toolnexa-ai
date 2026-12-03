// Pure export helpers. SRT timings are approximate AI estimates, validated against audio duration.
import {packageImagesAsZip} from './studio-batch-zip';
export type Cue={start:number;end:number;text:string};
export function validateCues(value:unknown,duration:number):Cue[]{
 if(!Array.isArray(value)||value.length>100||!Number.isFinite(duration))return [];
 const result:Cue[]=[];let previous=0;
 for(const c of value){
  if(!c||typeof c.start!=='number'||typeof c.end!=='number'||!Number.isFinite(c.start)||!Number.isFinite(c.end)||typeof c.text!=='string'||c.start<previous||c.end<=c.start||c.end>duration||c.text.trim().length<1||c.text.length>500)return [];
  result.push({start:c.start,end:c.end,text:c.text.trim()});previous=c.end;
 }
 return result;
}
function srtTime(t:number){const ms=Math.round(t*1000);return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0')}
export function srt(cues:Cue[]){return cues.map((c,i)=>(i+1)+'\n'+srtTime(c.start)+' --> '+srtTime(c.end)+'\n'+c.text.replace(/\r/g,'').replace(/\n{2,}/g,'\n')+'\n').join('\n')}
function xml(t:string){return t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!))}
export async function voiceDocx(text:string,title='ToolNexa Voice Notes'){
 const paragraphs=text.split(/\r?\n/).map(line=>'<w:p><w:r><w:t xml:space="preserve">'+xml(line)+'</w:t></w:r></w:p>').join('');
 const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr><w:t>'+xml(title)+'</w:t></w:r></w:p>'+paragraphs+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';
 const entries=[
 ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
 ['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
 ['word/document.xml',doc]
 ];
 const zip=await packageImagesAsZip(entries.map(([name,value])=>({name,blob:new Blob([value])})),true);
 return new Blob([zip],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
