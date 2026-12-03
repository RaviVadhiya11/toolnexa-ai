export type Resume={name:string;role:string;contact:string;summary:string;experience:string;education:string;skills:string;projects:string};
export const emptyResume:Resume={name:'',role:'',contact:'',summary:'',experience:'',education:'',skills:'',projects:''};
export const templates=[{id:'ats',name:'ATS Classic',color:'#153252'},{id:'modern',name:'Modern Blue',color:'#175eae'},{id:'executive',name:'Executive Slate',color:'#334155'}] as const;
export const sections=[['summary','Professional Summary'],['experience','Experience'],['education','Education'],['skills','Skills'],['projects','Projects & Certifications']] as const;
export function resumeText(r:Resume,contact=true){return [r.name,r.role,contact?r.contact:'',...sections.flatMap(([key,label])=>r[key].trim()?[label,r[key].trim()]:[])].filter(Boolean).join('\n\n')}
const stop=new Set('the and for with that this from you your are will have has our their job role work years experience ability required preferred must including excellent strong about into team skills candidate'.split(' '));
function words(s:string){return s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#.-]*/gu)||[]}
export function matchJob(resume:string,job:string){
 const r=new Set(words(resume)),terms=[...new Set(words(job).filter(w=>w.length>2&&!stop.has(w)))].slice(0,150);
 const matched=terms.filter(w=>r.has(w)),missing=terms.filter(w=>!r.has(w));
 return {matched,missing,total:terms.length,percent:terms.length?Math.round(100*matched.length/terms.length):null};
}
export const careerModes=['summary','improve','cover-letter','linkedin','interview','application-email','translate'] as const;
export type CareerMode=typeof careerModes[number];
export const freeModes:readonly CareerMode[]=['summary','improve'];
export function isCareerMode(v:unknown):v is CareerMode{return careerModes.includes(v as CareerMode)}
export function validateResume(v:unknown):Resume|null{
 if(!v||typeof v!=='object')return null;
 const r=v as Record<string,unknown>,out={...emptyResume};
 for(const key of Object.keys(out) as (keyof Resume)[]){if(typeof r[key]!=='string'||(r[key] as string).length>6000)return null;out[key]=r[key] as string}
 return resumeText(out).length<=16000?out:null;
}
