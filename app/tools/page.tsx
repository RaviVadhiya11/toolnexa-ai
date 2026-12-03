import Link from 'next/link';
import type {Metadata} from 'next';
import {tools,categories} from '@/lib/tools';
import {toolSeo} from '@/lib/tool-seo-data';
export const metadata:Metadata={title:'Online Tools Directory – PDF, Image, Business & Developer',description:'Browse 60 online tools for PDF files, image conversions, invoices, text and developer tasks. Preview in your browser; paid plans unlock exports.',alternates:{canonical:'/tools'}};
import {Suspense} from 'react';
import {ToolList} from '@/components/tool-list';
import {Sparkles,Layers3} from 'lucide-react';
export default function ToolsPage(){return <div className="premium-tools-page">
 <header className="premium-tools-header"><div><span className="premium-tools-eyebrow"><Sparkles size={14}/> 60 ONLINE UTILITIES · NEON GLASS 3D</span><h1>Discover <span>60 Powerful Tools</span></h1><p>Find the right tool for text, images, PDFs, development and business tasks. Start with 3 shared free runs daily; subscribe for higher limits.</p></div><div className="premium-tools-mark" aria-hidden="true"><Layers3 size={56}/></div></header>
 <section className="tools-studio-spotlight" aria-labelledby="tools-studio-spotlight-title">
  <div className="tools-studio-spotlight-top">
   <span className="tools-studio-spotlight-kicker"><Sparkles size={15} aria-hidden="true"/> CREATOR WORKSPACES</span>
   <span className="tools-studio-spotlight-count">14 Studios</span>
  </div>
  <div className="tools-studio-spotlight-content">
   <h2 id="tools-studio-spotlight-title">Create more with <span>ToolNexa Studio</span></h2>
   <p>Transcribe audio, enhance images, make vectors, resize passport photos, create invoices and ZIP files—all in one workspace.</p>
  </div>
  <div className="tools-studio-spotlight-tags" aria-label="Featured Studio capabilities">
   <span>✦ Image &amp; Vector</span><span>✦ Passport &amp; Social</span><span>✦ ZIP &amp; PDF</span>
  </div>
  <div className="tools-studio-spotlight-actions">
   <Link className="tools-studio-primary" href="/studio">Explore All Studios <Sparkles size={17} aria-hidden="true"/></Link>
   <nav className="tools-studio-shortcuts" aria-label="Popular Studio tools">
    <Link href="/studio/career">AI Resume &amp; Career <span aria-hidden="true">↗</span></Link>
    <Link href="/studio/ai-voice">AI Voice &amp; Notes <span aria-hidden="true">↗</span></Link>
    <Link href="/studio/image-to-vector">Image to Vector <span aria-hidden="true">↗</span></Link>
    <Link href="/studio/passport-social">Passport Photos <span aria-hidden="true">↗</span></Link>
    <Link href="/studio/bill-maker">Bill &amp; Invoice <span aria-hidden="true">↗</span></Link>
    <Link href="/studio/zip-maker">ZIP Maker <span aria-hidden="true">↗</span></Link>
   </nav>
  </div>
 </section>
 <Suspense fallback={<div className="panel mt-5">Loading tools…</div>}><ToolList/></Suspense>
 <section className="tool-detail-info mt-5" aria-labelledby="directory-heading"><h2 id="directory-heading">Browse all tools by category</h2><p>Find a specific tool by its task, format or category.</p>{categories.filter(category=>category!=='All').map(category=><details key={category} className="mt-4"><summary className="font-semibold">{category} tools</summary><div className="tool-related-grid mt-2">{tools.filter(tool=>tool.category===category).map(tool=><Link key={tool.slug} href={'/tools/'+tool.slug} className="tool-related-card"><strong>{toolSeo[tool.slug].title}</strong></Link>)}</div></details>)}</section>
 </div>}
