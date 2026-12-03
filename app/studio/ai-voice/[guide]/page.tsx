import {FreePlanAds} from '@/components/free-plan-ads';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {voiceGuides} from '@/lib/voice-guides';
export function generateStaticParams(){return voiceGuides.map(g=>({guide:g.slug}))}
export const dynamicParams=false;
export async function generateMetadata({params}:{params:Promise<{guide:string}>}):Promise<Metadata>{
 const {guide}=await params;const g=voiceGuides.find(x=>x.slug===guide);if(!g)return {};
 return {title:g.title,description:g.description,alternates:{canonical:'/studio/ai-voice/'+g.slug},openGraph:{title:g.title,description:g.description,type:'website'}};
}
export default async function VoiceGuide({params}:{params:Promise<{guide:string}>}){
 const {guide}=await params;const g=voiceGuides.find(x=>x.slug===guide);if(!g)notFound();
 return <main className="studio-home suite-home voice-page"><header className="voice-hero"><Link className="voice-back" href="/studio/ai-voice">← Voice Studio</Link><h1>{g.title}</h1><p>{g.description}</p></header><section className="studio-panel voice-guide"><h2>How to use this workflow</h2><p>{g.steps}</p><Link className="button" href="/studio/ai-voice">Open AI Voice Studio</Link><h2>Tips and limitations</h2><p>{g.tip}</p><h2>Usage and privacy</h2><p>Cloud AI requires sign-in, consent and available quota. Free includes three short requests per UTC month; paid accounts receive up to 120 minutes or 100 requests, whichever is reached first. Source files are limited to 20 MB. See <Link href="/pricing">plans</Link> and <Link href="/privacy">privacy policy</Link>.</p><h2>Related workflows</h2><div className="tool-related-grid">{voiceGuides.filter(x=>x.slug!==g.slug).map(x=><Link className="tool-related-card" key={x.slug} href={'/studio/ai-voice/'+x.slug}>{x.title}</Link>)}</div></section><FreePlanAds/></main>
}
