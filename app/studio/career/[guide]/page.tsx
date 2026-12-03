import {FreePlanAds} from '@/components/free-plan-ads';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {careerGuides} from '@/lib/career-guides';
import {SeoJsonLd} from '@/components/seo-json-ld';
import {CANONICAL_SITE_URL} from '@/lib/site-url';
export const dynamicParams=false;
export function generateStaticParams(){return careerGuides.map(g=>({guide:g.slug}))}
export async function generateMetadata({params}:{params:Promise<{guide:string}>}):Promise<Metadata>{
 const {guide}=await params;const g=careerGuides.find(x=>x.slug===guide);if(!g)return {robots:{index:false,follow:false}};
 const path='/studio/career/'+g.slug,url=CANONICAL_SITE_URL+path;
 return {title:g.title,description:g.description,alternates:{canonical:path},openGraph:{type:'article',url,title:g.title,description:g.description,siteName:'ToolNexa AI'},twitter:{card:'summary',title:g.title,description:g.description}};
}
export default async function CareerGuidePage({params}:{params:Promise<{guide:string}>}){
 const {guide}=await params;const g=careerGuides.find(x=>x.slug===guide);if(!g)notFound();
 const url=CANONICAL_SITE_URL+'/studio/career/'+g.slug;
 const schema={'@context':'https://schema.org','@graph':[{'@type':'Article',headline:g.title,description:g.description,url,mainEntityOfPage:url,inLanguage:'en',author:{'@id':CANONICAL_SITE_URL+'#organization'},publisher:{'@id':CANONICAL_SITE_URL+'#organization'}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:CANONICAL_SITE_URL},{'@type':'ListItem',position:2,name:'Career Studio',item:CANONICAL_SITE_URL+'/tools/resume-builder'},{'@type':'ListItem',position:3,name:g.title,item:url}]}]};
 return <article className="legal-page"><SeoJsonLd data={schema}/><header className="legal-hero"><Link href="/tools/resume-builder">← Career Studio</Link><p className="legal-kicker">TOOLNEXA LEARNING CENTER · CAREER</p><h1>{g.title}</h1><p>{g.description}</p><Link className="button" href="/tools/resume-builder">Open Resume &amp; Career Studio</Link></header><div className="legal-content">{g.sections.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}<section><h2>{g.faq[0]}</h2><p>{g.faq[1]}</p><p>See <Link href="/pricing">usage and plans</Link> and <Link href="/privacy">privacy policy</Link>. Review your documents before applying.</p></section><section><h2>Related career guides</h2><ul>{careerGuides.filter(x=>x.slug!==g.slug).map(x=><li key={x.slug}><Link href={'/studio/career/'+x.slug}>{x.title}</Link></li>)}</ul></section></div><FreePlanAds/></article>;
}
