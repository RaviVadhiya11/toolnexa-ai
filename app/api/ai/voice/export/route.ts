import {NextRequest,NextResponse} from 'next/server';
import {voiceEntitlement} from '@/lib/voice-entitlement';
import {voiceDocx,srt,validateCues} from '@/lib/voice-export';
export const runtime='nodejs';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const error=(message:string,status:number)=>NextResponse.json({error:message},{status,headers});
export async function POST(request:NextRequest){
 try{
  if(request.headers.get('origin')!==request.nextUrl.origin)return error('Invalid origin',403);
  if(!(request.headers.get('content-type')||'').startsWith('application/json'))return error('Expected JSON',415);
  if(Number(request.headers.get('content-length')||0)>200000)return error('Export too large',413);
  const member=await voiceEntitlement();
  if('error' in member)return error(member.error,member.status);
  if(!member.premium)return error('Premium membership required',403);
  const raw=await request.text();if(raw.length>200000)return error('Export too large',413);
  const body=JSON.parse(raw);
  if(body?.format==='docx'&&typeof body.text==='string'&&body.text.trim()&&body.text.length<=100000){
   const doc=await voiceDocx(body.text);
   return new NextResponse(await doc.arrayBuffer(),{headers:{...headers,'Content-Type':doc.type,'Content-Disposition':'attachment; filename="toolnexa-voice-notes.docx"'}});
  }
  if(body?.format==='srt'){
   const cues=validateCues(body.cues,300);
   if(!cues.length)return error('Valid subtitle cues required',400);
   return new NextResponse(srt(cues),{headers:{...headers,'Content-Type':'application/x-subrip; charset=utf-8','Content-Disposition':'attachment; filename="toolnexa-subtitles.srt"'}});
  }
  return error('Invalid export request',400);
 }catch{return error('Unable to create export',400)}
}
