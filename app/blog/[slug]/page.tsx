import {FreePlanAds} from '@/components/free-plan-ads';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {guides} from '@/lib/learning-guides';
import {SeoJsonLd} from '@/components/seo-json-ld';
import {CANONICAL_SITE_URL} from '@/lib/site-url';
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return guides.map(g=>({slug:g.id}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const g=guides.find(x=>x.id===slug);
 if(!g)return {title:'Guide not found',robots:{index:false,follow:false}};
 const path='/blog/'+g.id;
 const description=g.steps[0].slice(0,160);
 return {title:g.title,description,alternates:{canonical:path},openGraph:{title:g.title,description,url:CANONICAL_SITE_URL+path,type:'article'},twitter:{card:'summary',title:g.title,description}};
}
export default async function GuidePage({params}:Props){
 const {slug}=await params;const g=guides.find(x=>x.id===slug);if(!g)notFound();
 const related=guides.filter(x=>x.id!==g.id&&x.href.split('/')[1]===g.href.split('/')[1]).slice(0,3);
 return <article className="legal-page"><SeoJsonLd data={{'@context':'https://schema.org','@type':'Article',headline:g.title,mainEntityOfPage:CANONICAL_SITE_URL+'/blog/'+g.id,author:{'@type':'Organization',name:'ToolNexa AI'},publisher:{'@type':'Organization',name:'ToolNexa AI'}}}/><header className="legal-hero"><p><Link href="/blog">Learning Center</Link> / Tutorial</p><h1>{g.title}</h1></header><div className="legal-content"><section><h2>Step-by-step instructions</h2>{g.steps.map((step,i)=><div key={i}><h3>Step {i+1}</h3><p>{step}</p></div>)}<h2>What to check</h2><p>{g.tip}</p><p>Free usage is limited and exports may require an eligible subscription. <Link href="/pricing">Compare plans</Link>.</p><p><Link href={g.href}>Open the related tool →</Link></p></section><section><h2>More tutorials</h2>{related.map(x=><p key={x.id}><Link prefetch={false} href={'/blog/'+x.id}>{x.title}</Link></p>)}<Link href="/blog">All tutorials</Link></section></div><FreePlanAds/></article>
}
