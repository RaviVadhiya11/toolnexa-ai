export type Resume={name:string;role:string;contact:string;summary:string;experience:string;education:string;skills:string;projects:string};
export const emptyResume:Resume={name:'',role:'',contact:'',summary:'',experience:'',education:'',skills:'',projects:''};
export const templates=[
 {
  "id": "ats",
  "name": "ATS Classic",
  "color": "#153252",
  "layout": "classic",
  "font": "helvetica",
  "paid": false
 },
 {
  "id": "modern",
  "name": "Modern Blue",
  "color": "#175eae",
  "layout": "stripe",
  "font": "helvetica",
  "paid": false
 },
 {
  "id": "executive",
  "name": "Executive Slate",
  "color": "#334155",
  "layout": "center",
  "font": "times",
  "paid": false
 },
 {
  "id": "corporate",
  "name": "Corporate Navy",
  "color": "#172554",
  "layout": "band",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "minimal",
  "name": "Minimal Graphite",
  "color": "#374151",
  "layout": "minimal",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "emerald",
  "name": "Emerald Professional",
  "color": "#047857",
  "layout": "stripe",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "consultant",
  "name": "Consultant Indigo",
  "color": "#4338ca",
  "layout": "classic",
  "font": "times",
  "paid": true
 },
 {
  "id": "academic",
  "name": "Academic CV",
  "color": "#553c2b",
  "layout": "minimal",
  "font": "times",
  "paid": true
 },
 {
  "id": "tech",
  "name": "Tech Cobalt",
  "color": "#1d4ed8",
  "layout": "band",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "finance",
  "name": "Finance Charcoal",
  "color": "#243447",
  "layout": "center",
  "font": "times",
  "paid": true
 },
 {
  "id": "creative",
  "name": "Creative Plum",
  "color": "#7e22ce",
  "layout": "stripe",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "sales",
  "name": "Sales Teal",
  "color": "#0f766e",
  "layout": "band",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "legal",
  "name": "Legal Burgundy",
  "color": "#881337",
  "layout": "classic",
  "font": "times",
  "paid": true
 },
 {
  "id": "health",
  "name": "Healthcare Blue",
  "color": "#0369a1",
  "layout": "minimal",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "graduate",
  "name": "Graduate Violet",
  "color": "#6d28d9",
  "layout": "center",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "engineer",
  "name": "Engineer Steel",
  "color": "#475569",
  "layout": "stripe",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "leadership",
  "name": "Leadership Gold",
  "color": "#785413",
  "layout": "band",
  "font": "times",
  "paid": true
 },
 {
  "id": "research",
  "name": "Research Classic",
  "color": "#365314",
  "layout": "classic",
  "font": "times",
  "paid": true
 },
 {
  "id": "international",
  "name": "International CV",
  "color": "#164e63",
  "layout": "center",
  "font": "helvetica",
  "paid": true
 },
 {
  "id": "modern-serif",
  "name": "Editorial Serif",
  "color": "#9a3412",
  "layout": "minimal",
  "font": "times",
  "paid": true
 }
] as const;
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

export const formats=['A4','Letter'] as const;
export type PaperFormat=typeof formats[number];
export function checkResume(r:Resume){
 const checks=[{label:'Name and target role',pass:!!r.name.trim()&&!!r.role.trim()},{label:'Contact information',pass:/[^\s@]+@[^\s@]+\.[^\s@]+|\+?\d[\d\s()-]{7,}/.test(r.contact)},{label:'Professional summary',pass:r.summary.trim().split(/\s+/).length>=12},{label:'Experience or projects',pass:!!(r.experience.trim()||r.projects.trim())},{label:'Education',pass:!!r.education.trim()},{label:'Skills',pass:!!r.skills.trim()},{label:'Concise content',pass:resumeText(r).length>100&&resumeText(r).length<=9000}];
 return {checks,percent:Math.round(checks.filter(c=>c.pass).length/checks.length*100)};
}
export type TemplateId=typeof templates[number]['id'];
export type SavedResume={id:string;date:string;resume:Resume;template:TemplateId;format:PaperFormat};
export function parseSaved(raw:string):SavedResume[]{
 try{const v:unknown=JSON.parse(raw);if(!Array.isArray(v))return [];return v.filter((x):x is SavedResume=>!!x&&typeof x.id==='string'&&typeof x.date==='string'&&!!validateResume(x.resume)&&templates.some(t=>t.id===x.template)&&formats.includes(x.format)).slice(0,8)}catch{return []}
}
