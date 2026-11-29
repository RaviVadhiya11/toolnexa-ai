export type Guide={id:string;title:string;href:string;steps:string[];tip:string};
export const guides:Guide[]=[...[
 {id:'pdf',title:'Combine PDF files without losing your original documents',href:'/tools/merge-pdf',steps:['Keep the source PDFs in a separate folder. Name them in the order they should appear, such as 01-cover.pdf and 02-report.pdf.','Open the PDF merge utility and select the files in the intended order. Check orientation and page order before processing. Password-protected PDFs need to be unlocked with permission first.','After export, open the result in a PDF viewer. Check the first and last page of each original document and compare the total page count. Keep the originals until the combined file is verified.'],tip:'Merging is different from compressing. If a document contains large scanned photographs, structural PDF optimization alone may not reduce its size substantially.'},
 {id:'images',title:'Choose PNG, JPEG or WebP for the right image task',href:'/tools/image-to-png',steps:['Choose PNG for transparent logos and screenshots with crisp text. Choose JPEG for photographs where a smaller file is more important than transparency.','Choose WebP for web graphics when the destination supports it. Check the actual output dimensions and file size rather than assuming a format will always be smaller.','Save a new copy and preview it against both light and dark backgrounds. If a logo has transparent edges, make sure the output format preserves the alpha channel.'],tip:'Changing a file extension does not convert the image. Repeated JPEG exports can introduce visible compression artifacts.'},
 {id:'background',title:'Prepare a clean transparent product or logo image',href:'/studio/background-remove',steps:['Start with a sharp photo with a clear separation between the subject and the background. Avoid tiny source images if edge detail matters.','Use the background removal workspace. Inspect fine edges, hair and shadows at a larger preview size; automatic removal may need a cleaner source image.','Export to a format that supports transparency, such as PNG, if your plan allows it. Open the result against a contrasting background to check for halos or unwanted opaque patches.'],tip:'Automatic background removal is not a guarantee of perfect edges. Keep the original photo for later edits.'},
 {id:'invoice',title:'Prepare and check a professional invoice before sharing',href:'/tools/invoice-generator',steps:['Enter your business and customer details, a unique invoice number and the correct invoice date. Only add tax registration details that actually apply to your business.','Add item descriptions, quantities, unit prices, discounts and applicable taxes. Compare the subtotal and final amount with your own records before exporting.','Preview the A4 layout, check the payment instructions and signature, and keep a copy of the issued invoice. For GST or other legal requirements, consult current official guidance or an accountant.'],tip:'An invoice template does not determine whether a transaction is tax compliant. Verify the required fields and tax treatment for your own business.'},
 {id:'writing',title:'Write useful titles and captions with AI responsibly',href:'/tools/ai-title-hashtag-generator',steps:['Write a clear topic and choose the intended platform. Specify the audience and purpose without entering private information or confidential customer data.','Review generated suggestions for accuracy, tone and relevance. Remove unsupported claims and avoid stuffing unrelated hashtags into captions.','Adapt the selected title into your own words and check it against the actual content before publishing. Offline and optional online AI modes may produce different results.'],tip:'AI suggestions are drafts, not verified facts. Never rely on a generated claim without checking it.'}
],...[
  {
    "id": "pdf-compression",
    "title": "Reduce PDF size without damaging readable text",
    "href": "/tools/pdf-compressor",
    "steps": [
      "Check the original size and identify whether the PDF contains scanned photos or selectable text. Keep a backup before attempting compression.",
      "Run the structural optimizer on a copy. Compare the output size to the original; a PDF with already optimized objects may not shrink much.",
      "Open the result and check page count, text selection and image readability. If scan images dominate the file, a separate image downsampling workflow may be needed."
    ],
    "tip": "Structural optimization is not a promise of a particular size reduction."
  },
  {
    "id": "split-pdf",
    "title": "Extract selected pages from a PDF",
    "href": "/tools/split-pdf",
    "steps": [
      "Open the original PDF and note the viewer page positions, which can differ from printed page numbers.",
      "Select the PDF and choose the desired pages or range using the available controls. Preserve the original for recovery.",
      "Check the extracted pages for missing attachments or content and compare the first and last page with your notes."
    ],
    "tip": "Avoid accidentally sharing confidential pages from the original file."
  },
  {
    "id": "rotate-pdf",
    "title": "Correct sideways pages in a scanned PDF",
    "href": "/tools/rotate-pdf",
    "steps": [
      "Identify which pages are sideways or upside down. A quarter turn is 90 degrees; an upside-down page requires 180 degrees.",
      "Choose the rotation and affected pages. Leave the page selection blank only if every page needs the same rotation.",
      "Inspect the exported document in a separate viewer and confirm that pages which were already upright remain unchanged."
    ],
    "tip": "Page rotation changes orientation, not the quality of the underlying scan."
  },
  {
    "id": "reorder-pdf",
    "title": "Put PDF pages in the correct order",
    "href": "/tools/reorder-pdf",
    "steps": [
      "Write down the current page positions and the desired order before editing. For a three-page document, 3,1,2 moves the last page to the front.",
      "Enter each page exactly once in the reorder tool. Avoid duplicate or missing positions.",
      "After export, check the sequence, page count and any references to earlier page numbers."
    ],
    "tip": "Reordering does not rewrite printed page labels or a table of contents."
  },
  {
    "id": "image-resizing",
    "title": "Resize images for websites without stretching",
    "href": "/tools/image-resizer",
    "steps": [
      "Find the maximum dimensions requested by the website. Decide whether the image should fit inside a box or fill it by cropping.",
      "Keep the original aspect ratio when adjusting dimensions unless distortion is intentional. For example, 1600 by 1200 pixels scales to 800 by 600.",
      "Preview the new file at the size visitors will actually see. Compare sharpness and dimensions before replacing your original."
    ],
    "tip": "Upscaling cannot recover detail that was never captured."
  },
  {
    "id": "image-compression",
    "title": "Balance image quality and file size",
    "href": "/tools/image-compressor",
    "steps": [
      "Make a copy of the source and identify whether it is a photo or a graphic with sharp text.",
      "Choose a supported output format and adjust quality gradually. Compare the resulting file size with the original and inspect edges and gradients.",
      "Check the file on a mobile screen as well as at full size. Stop reducing quality once visible artifacts become distracting."
    ],
    "tip": "A smaller file is not always better if important visual information is lost."
  },
  {
    "id": "image-to-pdf",
    "title": "Turn a photo into a readable PDF",
    "href": "/tools/image-to-pdf",
    "steps": [
      "Start with a sharp, upright image. Crop unnecessary background and verify that text is legible before conversion.",
      "Use the image-to-PDF utility with the supported image file. Keep the original photo separately.",
      "Open the exported PDF and check page boundaries, orientation and text legibility before sharing."
    ],
    "tip": "An image-only PDF does not automatically become searchable or editable text."
  },
  {
    "id": "passport-photo",
    "title": "Prepare a passport-style photo for a specific application",
    "href": "/studio/passport-social",
    "steps": [
      "Read the exact dimensions, background and head-position rules from the organization requesting the photo. Requirements vary by country and purpose.",
      "Use the sizing studio to crop a recent photo without stretching the face. Avoid beauty filters or alterations that change appearance.",
      "Check output dimensions and background, then verify the printed size using a ruler if a physical photo is required."
    ],
    "tip": "A sizing tool cannot certify that an application authority will accept the photograph."
  },
  {
    "id": "zip-archive",
    "title": "Organize a group of files into a ZIP archive",
    "href": "/studio/zip-maker",
    "steps": [
      "Collect the files in a folder and remove temporary or duplicate copies. Use meaningful names for the recipient.",
      "Add the intended files to the ZIP workspace. Keep within the plan and browser limits, especially for large archives.",
      "Open the finished ZIP with an archive viewer and check its contents before sending."
    ],
    "tip": "Already compressed media such as JPEG or MP4 may not shrink much in a ZIP archive."
  },
  {
    "id": "json-formatting",
    "title": "Format and inspect JSON before sharing it",
    "href": "/tools/json-formatter",
    "steps": [
      "Start with a small non-sensitive JSON example and check whether the input is valid JSON rather than JavaScript object syntax.",
      "Format the input to make nested objects and arrays easier to inspect. JSON requires double-quoted strings and does not allow trailing commas.",
      "Compare the structure with the expected data and copy the result only after checking it."
    ],
    "tip": "Formatting is not schema validation; never paste API keys or private customer records into an unfamiliar tool."
  },
  {
    "id": "csv-json",
    "title": "Convert a CSV table into structured JSON",
    "href": "/tools/csv-to-json",
    "steps": [
      "Check the header row for unique column names and inspect whether quoted values contain commas or line breaks.",
      "Convert a small sample first. Verify that each row becomes the expected record and that numbers with leading zeros are not accidentally changed.",
      "Review missing values, date strings and special characters before converting the full file."
    ],
    "tip": "CSV conventions vary; do not assume every spreadsheet export uses the same delimiter or encoding."
  },
  {
    "id": "qr-code",
    "title": "Create a QR code that people can actually scan",
    "href": "/tools/qr-code-generator",
    "steps": [
      "Use a short HTTPS destination that you control, and check that it opens before encoding it.",
      "Generate the QR code and preserve clear contrast and whitespace around the pattern. Avoid covering essential parts with a logo.",
      "Scan the output using a second device and test the printed version at its intended size."
    ],
    "tip": "A static QR code contains its original destination; it will not automatically change when your URL changes."
  },
  {
    "id": "word-count",
    "title": "Check word count for an article or application",
    "href": "/tools/word-counter",
    "steps": [
      "Copy only the section that counts toward the limit, excluding references or headings if the instructions say so.",
      "Paste the text into the counter and compare the result with the required word or character limit.",
      "Review hyphenated words, emoji and punctuation against the rules of the receiving platform."
    ],
    "tip": "Different word-counting systems may treat punctuation and languages differently."
  },
  {
    "id": "utm-campaign",
    "title": "Build trackable campaign links without private data",
    "href": "/tools/utm-campaign-builder",
    "steps": [
      "Choose a destination URL and consistent source, medium and campaign names, such as newsletter, email and spring-launch.",
      "Generate the tagged URL and open it in a browser to confirm that the destination still loads.",
      "Use the same naming scheme across links so your analytics reports are easier to interpret."
    ],
    "tip": "Never put email addresses, account IDs or other personal information in campaign parameters."
  },
  {
    "id": "seo-metadata",
    "title": "Write accurate search titles and meta descriptions",
    "href": "/tools/seo-meta-generator",
    "steps": [
      "Identify the specific task a page solves and the language your intended visitors use. Give each page a distinct descriptive title.",
      "Write a concise description that explains the real benefit and any important limitations. Avoid invented ratings or promises of guaranteed results.",
      "Generate the markup and check that it matches the visible page content and canonical URL."
    ],
    "tip": "Search engines may rewrite snippets, and metadata alone cannot guarantee ranking."
  }
]];
