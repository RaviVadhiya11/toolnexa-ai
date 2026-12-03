import {mkdir,copyFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const dest=resolve('public/career-pdf');await mkdir(dest,{recursive:true});
for(const file of ['pdf.mjs','pdf.worker.mjs'])await copyFile(resolve('node_modules/pdfjs-dist/legacy/build',file),resolve(dest,file));
