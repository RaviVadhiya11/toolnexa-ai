'use client';
import dynamic from 'next/dynamic';

function EditorLoading(){return <div className="site-loading" role="status" aria-live="polite"><div className="site-loading-spinner" aria-hidden="true"/><span>Loading editor…</span></div>}
// Keep SSR enabled and split each editor into its own on-demand client chunk.
// Shared auth, entitlement and quota logic stay inside the original editors.
export const CareerStudio=dynamic(()=>import('./career-studio').then(m=>m.CareerStudio),{loading:EditorLoading});
export const BillMaker=dynamic(()=>import('./bill-maker').then(m=>m.BillMaker),{loading:EditorLoading});
export const ToolRunner=dynamic(()=>import('./tool-runner').then(m=>m.ToolRunner),{loading:EditorLoading});
export const AdvancedToolRunner=dynamic(()=>import('./advanced-tool-runner').then(m=>m.AdvancedToolRunner),{loading:EditorLoading});
export const YouTubeThumbnailDownloader=dynamic(()=>import('./youtube-thumbnail-downloader').then(m=>m.YouTubeThumbnailDownloader),{loading:EditorLoading});

export const BackgroundEditor=dynamic(()=>import('./studio-image-suite').then(m=>function BackgroundEditor(){return <m.StudioImageSuite mode="background"/>}),{loading:EditorLoading});
