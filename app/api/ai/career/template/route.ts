import {NextRequest,NextResponse} from 'next/server';
import {verifyStudioMember} from '@/lib/studio-membership';
export const runtime='nodejs';
export async function POST(request:NextRequest){
 const reply=(value:object,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
 if(request.headers.get('origin')!==request.nextUrl.origin)return reply({error:'Invalid origin'},403);
 try{const member=await verifyStudioMember();if('error' in member)return reply({error:member.status===403?'Paid membership required for premium template export':member.error},member.status);return reply({authorized:true})}catch{return reply({error:'Membership verification unavailable'},503)}
}
