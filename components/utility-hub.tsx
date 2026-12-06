'use client';
import {useEffect,useState} from 'react';
import {Search,Image as Photo,FileText,Calculator,Sparkles,Receipt,SquareDashed,Layers} from 'lucide-react';
import {tools} from '@/lib/tools';

type Entry={href:string;title:string;description:string};
const filters=['All Tools','AI Tools','Image','PDF','Calculators'];
const featured=['/tools/image-resizer','/tools/gst-calculator','/tools/merge-pdf','/tools/image-compressor','/studio/career','/studio/bill-maker'];
const icons=[SquareDashed,Calculator,FileText,Photo,Sparkles,Receipt];
const titles=['Exam Photo Resizer','GST Calculator','Merge PDF','Image Compressor','AI Resume','Invoice Maker'];
export function UtilityHub({studios}:{studios:Entry[]}){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All Tools'),[expanded,setExpanded]=useState(false);
 useEffect(()=>{
  const sync=()=>{
   const next=filters.find(name=>location.hash==='#hub-'+encodeURIComponent(name));
   if(next){setCategory(next);setQuery('');setExpanded(false);document.getElementById('utility-hub')?.scrollIntoView();}
  };
  sync();window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);
  return()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync)};
 },[]);
 const entries=[...tools.map(t=>({...t,href:'/tools/'+t.slug})),...studios.map(s=>({...s,category:'Studio'}))];
 const ranked=entries.map(entry=>{
  const index=featured.indexOf(entry.href);
  const groups=[entry.category];
  if(/\bAI\b/i.test(entry.title))groups.push('AI Tools');
  if(entry.category==='Studio'&&/image|photo|background|vector/i.test(entry.title))groups.push('Image');
  if(/calculator|profit-margin/i.test(entry.href))groups.push('Calculators');
  return {...entry,label:index<0?entry.title:titles[index],index,groups};
 }).sort((a,b)=>(a.index<0?100:a.index)-(b.index<0?100:b.index));
 const term=query.trim().toLowerCase();
 const matches=ranked.filter(t=>(category==='All Tools'||t.groups.includes(category))&&[t.label,t.title,t.description,...t.groups].join(' ').toLowerCase().includes(term));
 const limited=!expanded&&!term&&category==='All Tools';
 return <section id="utility-hub" className="utility-hub">
  <header className="hub-intro"><span className="cloud-hero-kicker"><Sparkles size={15} aria-hidden="true"/> YOUR EVERYDAY CREATIVE WORKSPACE</span><h1>All your tools. <span>One place.</span></h1>
   <p>Create, edit and convert with AI, image, PDF and business tools.</p>
   <label className="hub-search"><Search aria-hidden="true"/><input type="search" aria-label="Search tools" placeholder="Find your favorite tool…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
   <nav aria-label="Filter tools" className="hub-filters">{filters.map(name=><button type="button" key={name} aria-pressed={category===name} onClick={()=>{setCategory(name);setExpanded(false);if(location.hash.startsWith('#hub-'))history.replaceState(null,'',location.pathname+location.search);}}>{name}</button>)}</nav>
  </header>
  <h2>{category==='All Tools'?'All Utility Tools':category}</h2>
  <div className="hub-grid">{(limited?matches.slice(0,6):matches).map(tool=>{
   const Icon=icons[tool.index]??Layers;
   return <a href={tool.href} key={tool.href} className="hub-card"><span className={'hub-icon tone-'+tool.index}><Icon aria-hidden="true"/></span><div><h3>{tool.label}</h3><p>{tool.description}</p></div></a>;
  })}</div>
  {limited&&matches.length>6&&<button type="button" className="hub-more" onClick={()=>setExpanded(true)}>Show all {matches.length} tools</button>}
  {!matches.length&&<p role="status">No tools found. <button className="hub-more" onClick={()=>{setQuery('');setCategory('All Tools')}}>Clear filters</button></p>}
 </section>;
}
