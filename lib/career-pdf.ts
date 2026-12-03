import {sections,resumeText,type Resume,type PaperFormat,templates,type TemplateId} from './career';
export async function careerPdf(resume:Resume,id:TemplateId,format:PaperFormat){
 // jsPDF's built-in fonts support basic Latin/WinAnsi, not complex scripts.
 const text=resumeText(resume);if(/[^\x09\x0a\x0d\x20-\x7e\xa0-\xff\u2013\u2014\u2018\u2019\u201c\u201d\u2022]/u.test(text))throw Error('For non-Latin text, use Print / Save PDF to preserve your script.');
 const {jsPDF}=await import('jspdf');const t=templates.find(x=>x.id===id)!;
 const pdf=new jsPDF({unit:'mm',format:format==='Letter'?'letter':'a4',compress:true});
 const w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight(),m=17,width=w-2*m;
 let y=m;
 const newPage=()=>{pdf.addPage();y=m};
 const line=(str:string,size:number,bold=false,color='#172033',align:'left'|'center'='left',pad=0)=>{
  if(!str.trim())return;pdf.setFont(t.font,bold?'bold':'normal');pdf.setFontSize(size);pdf.setTextColor(color);
  const step=size*.43;const lines=pdf.splitTextToSize(str,width-pad) as string[];
  for(const value of lines){if(y+step>h-m)newPage();pdf.text(value,align==='center'?w/2:m+pad,y+size*.34,{align});y+=step}
 };
 const band=t.layout==='band',center=t.layout==='center';
 if(band){pdf.setFillColor(t.color);pdf.rect(0,0,w,7,'F')}
 if(t.layout==='stripe'){pdf.setFillColor(t.color);pdf.rect(m-4,y,1.5,25,'F')}
 line(resume.name,23,true,t.color,center?'center':'left');line(resume.role,12,true,'#172033',center?'center':'left');line(resume.contact,10,false,'#475569',center?'center':'left');y+=3;
 if(t.layout!=='minimal'){pdf.setDrawColor(t.color);pdf.setLineWidth(.4);pdf.line(m,y,w-m,y)}y+=4;
 for(const [key,label] of sections){if(!resume[key].trim())continue;if(y+15>h-m)newPage();line(label,12,true,t.color);if(t.layout!=='minimal'){pdf.setDrawColor('#cbd5e1');pdf.setLineWidth(.2);pdf.line(m,y,w-m,y)}y+=2;line(resume[key],10.5);y+=4}
 return pdf.output('blob');
}
