import {redirect} from 'next/navigation';
import type {Metadata} from 'next';
export const metadata:Metadata={alternates:{canonical:'/tools/resume-builder'}};
export default function CareerStudioAlias(){redirect('/tools/resume-builder')}
