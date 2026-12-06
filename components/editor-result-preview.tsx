'use client';
import {useEffect,useState} from 'react';
import {EditorPdfPreview} from '@/components/editor-pdf-preview';
import {FileText,Image as ImageIcon} from 'lucide-react';
/** Uses only generated local blobs; no network upload and no extra download action. */
export function EditorResultPreview({blob,name}:{blob:Blob;name:string}){
 const [url,setUrl]=useState(''),[failed,setFailed]=useState(false);
 const image=['image/png','image/jpeg','image/webp','image/gif','image/bmp'].includes(blob.type);
 const pdf=blob.type==='application/pdf';
 useEffect(()=>{setFailed(false);if(!image){setUrl('');return;}const url=URL.createObjectURL(blob);setUrl(url);return()=>URL.revokeObjectURL(url)},[blob,image]);
 return <div className="editor-result-preview"><div className="editor-result-head"><strong>{image?'Output image':pdf?'PDF document ready':'Generated file ready'}</strong><small>{(blob.size/1024/1024).toFixed(2)} MB</small></div>
 {pdf?<EditorPdfPreview blob={blob}/>:image&&url&&!failed?<div className="editor-result-image"><img src={url} alt="Generated output image" onError={()=>setFailed(true)}/></div>:<div className="editor-result-meta">{pdf?<FileText size={32}/>:<ImageIcon size={32}/>}<span>{name}</span><small>{image?'Image preview unavailable in this browser.':pdf?'Use the verified download action to open the complete PDF.':'Use the download action to save the generated file.'}</small></div>}
 </div>
}
