'use client';
import {useEffect,useState} from 'react';
import {Search,Image as Photo,FileText,Calculator,Sparkles,Receipt,SquareDashed,Layers,ArrowRight,Crown,WandSparkles,Scissors,UserRound,Play,Clapperboard} from 'lucide-react';
import {tools} from '@/lib/tools';

type Entry={href:string;title:string;description:string};
const filters=['All Tools','AI Tools','Image','PDF','Calculators'];
const featured=['/tools/image-resizer','/tools/gst-calculator','/tools/merge-pdf','/tools/image-compressor','/studio/career','/studio/bill-maker'];
const icons=[SquareDashed,Calculator,FileText,Photo,Sparkles,Receipt];
const titles=['Exam Photo Resizer','GST Calculator','Merge PDF','Image Compressor','AI Resume','Invoice Maker'];
const prismFeatured=[
 {href:'#hub-AI%20Tools',title:'AI Tools',description:'Write, generate and summarize with AI tools.',icon:Sparkles,tone:'violet'},
 {href:'#hub-Image',title:'Image Tools',description:'Edit, convert, compress and enhance images.',icon:Photo,tone:'lavender'},
 {href:'#hub-PDF',title:'PDF Tools',description:'Merge, split, compress and organize PDFs.',icon:FileText,tone:'red'},
 {href:'/studio/bill-maker',title:'Invoice Maker',description:'Create invoices and print-ready bills.',icon:Receipt,tone:'green'},
 {href:'/studio/background-remove',title:'Background Remover',description:'Remove backgrounds and preview cutouts.',icon:Scissors,tone:'lavender'},
 {href:'/studio/enhance',title:'Image Upscale',description:'Enhance images and preview high-resolution exports.',icon:WandSparkles,tone:'blue'},
 {href:'/studio/career',title:'Resume Builder',description:'Create and refine your professional resume.',icon:UserRound,tone:'violet'},
 {href:'/tools/youtube-thumbnail-downloader',title:'YouTube Thumbnail Downloader',description:'Preview and save available video thumbnails.',icon:Play,tone:'red'}
] as const;
function PrismArtwork(){
 return <div className="prism-art" aria-hidden="true">
  <div className="prism-orbit"/><div className="prism-orbit orbit-two"/>
  <div className="prism-float prism-float-left"><WandSparkles size={34}/></div>
  <div className="prism-float prism-float-right"><Crown size={34}/></div>
  <div className="prism-laptop"><div className="prism-screen">
   <div className="prism-screen-brand"><Sparkles size={20}/> ToolNexa <b>AI</b></div>
   <div className="prism-screen-grid">{[Sparkles,Photo,FileText,WandSparkles,Clapperboard,Receipt].map((Icon,i)=><span key={i}><Icon size={29}/></span>)}</div>
  </div><div className="prism-keyboard"><span/></div></div>
 </div>;
}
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
  <header className="hub-intro prism-intro">
   <div className="prism-hero"><div className="prism-hero-copy">
    <span className="prism-hero-kicker"><Crown size={15} aria-hidden="true"/> ALL-IN-ONE AI TOOLS PLATFORM</span>
    <h1>Powerful <span>AI Tools</span> for Creators, Professionals &amp; Everyone</h1>
    <p>All your tools. One place. Create, edit, convert and enhance with AI, image, PDF and business tools.</p>
    <div className="prism-hero-actions"><a className="button" href="/tools"><Sparkles size={18}/> Explore All Tools <ArrowRight size={16}/></a><a className="button outline" href="/pricing"><Crown size={18}/> Upgrade to Premium</a></div>
   </div><PrismArtwork/></div>
   <form className="hub-search" role="search" onSubmit={event=>{event.preventDefault();setExpanded(true);document.getElementById('prism-tool-results')?.scrollIntoView({block:'start'})}}>
    <Search aria-hidden="true"/><input type="search" aria-label="Search tools" placeholder="Search for tools…" value={query} onChange={e=>setQuery(e.target.value)}/><button className="button" type="submit">Search Tools</button>
   </form>
   <nav aria-label="Filter tools" className="hub-filters"><span className="prism-popular">Popular:</span>{filters.map(name=><button type="button" key={name} aria-pressed={category===name} onClick={()=>{setCategory(name);setExpanded(false);if(location.hash.startsWith('#hub-'))history.replaceState(null,'',location.pathname+location.search);}}>{name}</button>)}</nav>
  </header>
  <h2 id="prism-tool-results">{category==='All Tools'?'All Utility Tools':category}</h2>
  {limited?<div className="prism-feature-grid">{prismFeatured.map(tool=><a href={tool.href} key={tool.href} className={"prism-feature-card tone-"+tool.tone}><div className="prism-feature-copy"><tool.icon size={21} aria-hidden="true"/><h3>{tool.title}</h3><p>{tool.description}</p><span className="prism-feature-arrow" aria-hidden="true"><ArrowRight size={16}/></span></div><div className="prism-card-art" aria-hidden="true"><tool.icon size={41} strokeWidth={1.65}/></div></a>)}</div>:<div className="hub-grid">{matches.map(tool=>{
   const Icon=icons[tool.index]??Layers;
   return <a href={tool.href} key={tool.href} className="hub-card"><span className={'hub-icon tone-'+tool.index}><Icon aria-hidden="true"/></span><div><h3>{tool.label}</h3><p>{tool.description}</p></div></a>;
  })}</div>}
  {limited&&matches.length>8&&<button type="button" className="hub-more" onClick={()=>setExpanded(true)}>Show all {matches.length} tools</button>}
  {!matches.length&&<p role="status">No tools found. <button className="hub-more" onClick={()=>{setQuery('');setCategory('All Tools')}}>Clear filters</button></p>}
 </section>;
}
