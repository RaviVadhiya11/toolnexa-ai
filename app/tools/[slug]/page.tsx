import Link from 'next/link';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {tools} from '@/lib/tools';
import {toolMetadata} from '@/lib/tool-seo';
import {toolSeo} from '@/lib/tool-seo-data';
import {ToolSearchGuide} from '@/components/tool-search-guide';
import {careerGuides} from '@/lib/career-guides';
import {CareerStudio,BillMaker,ToolRunner,AdvancedToolRunner,YouTubeThumbnailDownloader,BackgroundEditor} from '@/components/lazy-tool-editors';
import {SeoJsonLd} from '@/components/seo-json-ld';
import {CANONICAL_SITE_URL} from '@/lib/site-url';
import '../../studio/studio.css';
// Only published catalogue slugs are routable; avoid soft 404s for arbitrary URLs.
export const dynamicParams=false;
export function generateStaticParams(){return tools.map(t=>({slug:t.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const tool=tools.find(item=>item.slug===slug);
 if(!tool)return {title:'Tool not found',robots:{index:false,follow:false}};
 return toolMetadata(slug,'/tools/'+slug);
}

export default async function ToolPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const tool=tools.find(t=>t.slug===slug);
 if(!tool)notFound();
 const related=tools.filter(t=>t.category===tool.category&&t.slug!==tool.slug).slice(0,3);
 const path='/tools/'+tool.slug;
 const schema={
  '@context':'https://schema.org',
  '@graph':[
   {'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:CANONICAL_SITE_URL},
    {'@type':'ListItem',position:2,name:'All Tools',item:CANONICAL_SITE_URL+'/tools'},
    {'@type':'ListItem',position:3,name:tool.title,item:CANONICAL_SITE_URL+path}
   ]},
   {'@type':'WebApplication',name:tool.title,url:CANONICAL_SITE_URL+path,
    description:toolSeo[slug].description,applicationCategory:'UtilitiesApplication',
    operatingSystem:'Web browser'}
  ]
 };
 if(slug==='background-remover')return <div className="editor-studio-route"><SeoJsonLd data={schema}/><BackgroundEditor/><ToolSearchGuide seoKey={slug}/></div>;
 return <div className="tool-detail-page"><SeoJsonLd data={schema}/>
  <nav className="tool-breadcrumb" aria-label="Breadcrumb"><Link href="/tools">All Tools</Link><span>›</span><span>{tool.category}</span><span>›</span><strong>{tool.title}</strong></nav>
  <header className="tool-detail-hero"><div className="tool-detail-hero-icon">{tool.icon}</div><div className="tool-detail-hero-main"><span className="tool-detail-category">{tool.category} TOOL · FREE DAILY ALLOWANCE</span><h1>{toolSeo[slug].title}</h1><p>{toolSeo[slug].description}</p></div></header>
  <div className="editor-tool-route"><nav className="editor-route-tabs" aria-label="Tool workspace shortcuts"><Link href="/tools">All Tools</Link><Link href="/studio">Creator Studio</Link>{tool.category==='Image'&&<Link href="/studio/enhance">Photo Editor</Link>}{slug==='background-remover'&&<Link className="editor-route-highlight" href="/studio/background-remove">Open Advanced AI Background Editor →</Link>}</nav>
  {slug==='resume-builder'?<CareerStudio/>:slug==='invoice-generator'?<BillMaker/>:slug==='youtube-thumbnail-downloader'?<YouTubeThumbnailDownloader/>:tools.findIndex(t=>t.slug===slug)<20?<ToolRunner key={slug} tool={tool}/>:<AdvancedToolRunner key={slug} tool={tool}/>}</div>
  <section className="tool-detail-info">
   <h2>How to use this tool</h2>
   {slug==='resume-builder'?<div className="tool-info-steps"><div><span>01</span><strong>Enter or import your experience</strong><p>Type your details or extract text from a supported PDF, DOCX or TXT file. Review and transfer each field.</p></div><div><span>02</span><strong>Choose and tailor a design</strong><p>Preview a standard or premium layout, compare job keywords and review optional AI drafts.</p></div><div><span>03</span><strong>Export your application</strong><p>Download a supported text PDF, print for other scripts or export Word with verified paid access.</p></div></div>:slug==='invoice-generator'?<div className="tool-info-steps"><div><span>01</span><strong>Set up your business</strong><p>Add business, customer, logo and signature details.</p></div><div><span>02</span><strong>Build your bill</strong><p>Add items, discounts, tax and payments, then review the live preview.</p></div><div><span>03</span><strong>Export or print</strong><p>Use your existing subscription and daily allowance to save or print the A4 bill.</p></div></div>:slug==='youtube-thumbnail-downloader'?<div className="tool-info-steps">
    <div><span>01</span><strong>Paste a YouTube link</strong><p>The tool automatically detects video, Shorts, live or youtu.be links.</p></div>
    <div><span>02</span><strong>Preview every available size</strong><p>Only real thumbnails are displayed; missing maximum-resolution images are omitted.</p></div>
    <div><span>03</span><strong>Choose quality &amp; download</strong><p>Preview freely, then download the selected original JPG with a verified subscription.</p></div>
   </div>:<>
   <div className="tool-info-steps">
    <div><span>01</span><strong>Enter your input</strong><p>Paste text, set the options or select local files as needed.</p></div>
    <div><span>02</span><strong>Run the tool</strong><p>Review the input and start processing with one click.</p></div>
    <div><span>03</span><strong>Save your result</strong><p>Copy a text result or download the generated file when available.</p></div>
   </div>
   </>}
   <p className="small-note mt-4">Most tools process inputs in your browser. Some advanced tools use open public thumbnail images or optional configured third-party services. Browser capabilities and file formats may limit processing. PDF compressor performs structural optimization rather than image downsampling; background color removal works best on solid backgrounds. Optional Cloud AI for titles and careers sends submitted text to Gemini or configured fallback providers; offline editing remains local. Existing PDF tools cannot open password-protected files.</p>
  </section>
  <ToolSearchGuide seoKey={slug}/>
  {slug==='resume-builder'&&<section className="tool-detail-info"><h2>Career guides and examples</h2><p>Learn how to choose a layout, tailor keywords, prepare a cover letter and check your export before applying.</p><div className="tool-related-grid">{careerGuides.map(g=><Link key={g.slug} className="tool-related-card" href={'/studio/career/'+g.slug}><strong>{g.title}</strong><small>{g.description}</small></Link>)}</div></section>}
  {related.length>0&&<section className="tool-related"><div className="tool-section-heading"><h2>More {tool.category.toLowerCase()} tools</h2><Link href={'/tools?category='+tool.category}>View category →</Link></div><div className="tool-related-grid">{related.map(t=><Link href={'/tools/'+t.slug} key={t.slug} className="tool-related-card"><span>{t.icon}</span><strong>{t.title}</strong><small>{t.description}</small></Link>)}</div></section>}
 </div>;
}
