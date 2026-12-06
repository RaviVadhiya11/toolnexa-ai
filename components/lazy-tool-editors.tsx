'use client';
import dynamic from 'next/dynamic';

function EditorLoading(){return <div className="site-loading" role="status" aria-live="polite"><div className="site-loading-spinner" aria-hidden="true"/><span>Loading editor…</span></div>}
const options={loading:EditorLoading};
// Keep SSR enabled and split each editor into its own on-demand client chunk.
// Shared auth, entitlement and quota logic stay inside the original editors.
export const CareerStudio=dynamic(()=>import('./career-studio').then(m=>m.CareerStudio),options);
export const BillMaker=dynamic(()=>import('./bill-maker').then(m=>m.BillMaker),options);
export const ToolRunner=dynamic(()=>import('./tool-runner').then(m=>m.ToolRunner),options);
export const AdvancedToolRunner=dynamic(()=>import('./advanced-tool-runner').then(m=>m.AdvancedToolRunner),options);
export const YouTubeThumbnailDownloader=dynamic(()=>import('./youtube-thumbnail-downloader').then(m=>m.YouTubeThumbnailDownloader),options);
