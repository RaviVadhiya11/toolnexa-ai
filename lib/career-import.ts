// File parsing stays on device. No uploads or remote document parsing.
const maxFile=5*1024*1024,maxXml=2*1024*1024;
async function unzipDocument(bytes:Uint8Array):Promise<string>{
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=-1;
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===bytes.length){end=i;break}
 if(end<0)throw Error('Invalid Word archive');
 const count=v.getUint16(end+10,true);let p=v.getUint32(end+16,true);
 if(count>1500||v.getUint16(end+4,true)!==0||v.getUint16(end+6,true)!==0)throw Error('Unsupported Word archive');
 for(let i=0;i<count;i++){
  if(p+46>bytes.length||v.getUint32(p,true)!==0x02014b50)throw Error('Invalid Word directory');
  const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),compressed=v.getUint32(p+20,true),size=v.getUint32(p+24,true),n=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),comment=v.getUint16(p+32,true),offset=v.getUint32(p+42,true);
  if(p+46+n+extra+comment>bytes.length)throw Error('Invalid Word directory');
  const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+n));p+=46+n+extra+comment;
  if(name!=='word/document.xml')continue;
  if(flags&1||size>maxXml||compressed>maxFile||offset+30>bytes.length||v.getUint32(offset,true)!==0x04034b50)throw Error('Unsupported or oversized Word content');
  const start=offset+30+v.getUint16(offset+26,true)+v.getUint16(offset+28,true);
  if(start+compressed>bytes.length)throw Error('Invalid Word content');
  const packed=bytes.slice(start,start+compressed);let raw:Uint8Array;
  if(method===0){raw=packed;if(raw.length!==size)throw Error('Invalid Word size')}
  else if(method===8){
   if(typeof DecompressionStream==='undefined')throw Error('This browser cannot decompress Word files. Use TXT instead.');
   const reader=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
   const chunks:Uint8Array[]=[];let total=0;
   try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>maxXml||total>size)throw Error('Word content exceeds safe size');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
   if(total!==size)throw Error('Invalid Word size');raw=new Uint8Array(total);let at=0;for(const chunk of chunks){raw.set(chunk,at);at+=chunk.length}
  }else throw Error('Unsupported Word compression');
  return new TextDecoder().decode(raw);
 }
 throw Error('No Word document text found');
}
export async function importCareerText(file:File):Promise<string>{
 if(file.size>maxFile)throw Error('Select a file under 5 MB.');
 const name=file.name.toLowerCase();let text='';
 if(name.endsWith('.txt'))text=await file.text();
 else if(name.endsWith('.docx')){
  const xml=await unzipDocument(new Uint8Array(await file.arrayBuffer()));
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Unsupported XML declarations');
  const parsed=new DOMParser().parseFromString(xml,'application/xml');
  if(parsed.querySelector('parsererror'))throw Error('Invalid Word XML');
  const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  text=Array.from(parsed.getElementsByTagNameNS(ns,'p')).map(p=>Array.from(p.getElementsByTagNameNS(ns,'t')).map(t=>t.textContent||'').join('')).join('\n');
 }else if(name.endsWith('.pdf')){
  // Same-origin pinned Mozilla PDF.js assets copied during build; loaded only on demand.
  const moduleUrl='/career-pdf/pdf.mjs';
  const pdfjs:typeof import('pdfjs-dist')=await import(/* webpackIgnore: true */ moduleUrl);
  pdfjs.GlobalWorkerOptions.workerSrc='/career-pdf/pdf.worker.mjs';
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,stopAtErrors:true});
  try{const doc=await task.promise;if(doc.numPages>20)throw Error('PDF import supports up to 20 pages.');const lines:string[]=[];let total=0;
   for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i);const content=await page.getTextContent();const line=content.items.map(x=>'str' in x?x.str+(x.hasEOL?'\n':' '):'').join('');total+=line.length;if(total>30000)throw Error('Resume text exceeds 30,000 characters.');lines.push(line);page.cleanup()}text=lines.join('\n\n');
  }finally{await task.destroy()}
 }else throw Error('Choose PDF, DOCX or TXT.');
 if(!text.trim())throw Error('No selectable text found. Scanned PDFs require OCR, which is not included.');
 if(text.length>30000)throw Error('Resume text exceeds 30,000 characters.');return text.trim();
}
