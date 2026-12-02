import Link from 'next/link';
import type {Metadata} from 'next';
import {voiceGuides} from '@/lib/voice-guides';
import {VoiceStudio} from '@/components/voice-studio';
import {ToolSearchGuide} from '@/components/tool-search-guide';
import {toolMetadata} from '@/lib/tool-seo';
import {Mic,AudioLines,ArrowLeft} from 'lucide-react';
export const metadata:Metadata=toolMetadata('studio/ai-voice','/studio/ai-voice');
export default function VoicePage(){return <main className="studio-home suite-home voice-page">
 <header className="voice-hero">
  <div className="voice-hero-top"><Link href="/studio" className="voice-back"><ArrowLeft size={16}/> All studios</Link><span className="voice-hero-kicker">TOOLNEXA AI · VOICE WORKSPACE</span></div>
  <div className="voice-hero-title"><span className="voice-hero-icon"><Mic size={28}/></span><h1>AI Voice <span>Studio</span></h1><AudioLines className="voice-hero-art" aria-hidden="true"/></div>
  <p>AI voice to text &amp; smart notes. Create transcripts, summaries, translations and email drafts from short audio recordings. Edit and export your results.</p>
 </header>
 <VoiceStudio/>
 <section className="studio-panel voice-guide"><h2>How to convert audio to text online</h2><ol><li>Record a short voice memo or upload a supported audio file.</li><li>Choose a translation language, review the privacy notice and sign in for cloud AI processing.</li><li>Review the transcript, meeting summary, study notes and action items. Edit anything that needs correction.</li><li>Copy the result, download a text file or use your browser print dialog to save a PDF. Premium users can also export Word documents and review estimated subtitles.</li></ol>
 <h2>For students, creators and professionals</h2><p>Turn lecture excerpts into revision notes and flashcards, short meeting recordings into follow-up tasks, and spoken ideas into editable email drafts. Review the original recording before publishing or sharing.</p>
 <h2>Frequently asked questions</h2><h3>Can I transcribe MP3 or WAV audio?</h3><p>Yes, if your browser can decode the file. Free clips must be 90 seconds or shorter; Premium recordings can be up to 5 minutes, split into 90-second requests. Source files must be under 20 MB. The browser converts audio into a standard mono WAV before cloud processing.</p><h3>Does the tool support multilingual notes?</h3><p>The AI attempts to preserve the original transcript and can generate a translation in one of the listed languages. Accuracy depends on accent, audio quality and language.</p><h3>Are recordings private?</h3><p>Audio preview and manual editing happen in the browser. Cloud AI generation explicitly sends audio to Google Gemini through our server; avoid confidential information and obtain consent. See our <Link href="/privacy">privacy policy</Link>.</p><h3>Is the AI available for free?</h3><p>Cloud AI requires sign-in and activation. Free includes 3 clips per UTC month with transcription and a basic summary. Active paid subscribers receive up to 120 minutes or 100 clips per UTC month, whichever is reached first, and advanced outputs. Each request is at most 90 seconds and daily service capacity applies. Premium includes DOCX export, estimated-timing SRT subtitles when available and optional device-local saved notes. Manual notes and local text export remain available without AI.</p></section>
 <section className="studio-panel voice-guide"><h2>Explore voice and audio workflows</h2><div className="tool-related-grid">{voiceGuides.map(g=><Link className="tool-related-card" key={g.slug} href={'/studio/ai-voice/'+g.slug}>{g.title}</Link>)}</div></section>
 <ToolSearchGuide seoKey="studio/ai-voice" studio/>
 </main>}
