import {NextRequest,NextResponse} from 'next/server';
import {verifyStudioMember} from '@/lib/studio-membership';
import {validateResume,resumeText} from '@/lib/career';
import {voiceDocx} from '@/lib/voice-export';
export const runtime='nodejs';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const error=(message:string,status:number)=>NextResponse.json({error:message},{status,headers});
export async function POST(request:NextRequest){
 try{
  if(request.headers.get('origin')!==request.nextUrl.origin)return error('Invalid origin',403);
  if(!(request.headers.get('content-type')||'').startsWith('application/json'))return error('Expected JSON',415);
  if(Number(request.headers.get('content-length')||0)>70000)return error('Input too large',413);
  const member=await verifyStudioMember();if('error' in member)return error(member.status===403?'Premium membership required':member.error,member.status);
  const raw=await request.text();if(raw.length>70000)return error('Input too large',413);
  const resume=validateResume(JSON.parse(raw));if(!resume||!resume.name.trim())return error('Enter a valid resume and name',400);
  const doc=await voiceDocx(resumeText({...resume,name:''}),resume.name);
  return new NextResponse(await doc.arrayBuffer(),{headers:{...headers,'Content-Type':doc.type,'Content-Disposition':'attachment; filename="toolnexa-resume.docx"'}});
 }catch{return error('Unable to export resume',400)}
}
