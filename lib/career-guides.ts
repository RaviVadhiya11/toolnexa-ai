export type CareerGuide={slug:string;title:string;description:string;sections:[string,string][];faq:[string,string]};
export const careerGuides:CareerGuide[]=[
  {
    "slug": "resume-templates",
    "title": "Professional Resume Templates: Choose an ATS-Friendly Layout",
    "description": "Compare single-column resume layouts, choose a template for your experience and prepare a readable resume using ToolNexa Career Studio.",
    "sections": [
      [
        "Choose a layout for your application",
        "A simple single-column layout is a useful starting point for online applications. ToolNexa offers three standard designs and 17 additional paid-export variants based on five header/layout styles and two font families. Use the ATS Classic design for straightforward reading, or a restrained color accent for a human-reviewed application."
      ],
      [
        "Build the content before styling",
        "Start with your name, target role, current contact details and a concise summary. Add work experience in reverse chronological order, using consistent dates. For a first job, relevant projects and education can carry more weight than a long experience section."
      ],
      [
        "Example: turn a duty into evidence",
        "Instead of 'Responsible for stock', write 'Checked stock counts each week and flagged discrepancies to the store manager', if that accurately describes your work. Add measurable results only when you can substantiate them."
      ],
      [
        "Review the actual export",
        "Choose A4 or US Letter according to the employer's instructions. Check the exported file for clipped text, unwanted page breaks and readable headings. Avoid decorative elements that hide important information. Paid designs can be previewed before purchase; free downloads use standard templates and the shared tool allowance."
      ]
    ],
    "faq": [
      "Does a template guarantee ATS acceptance?",
      "No. The templates use readable single-column content, but applicant tracking systems and employers differ. Test text selection and follow each employer's file requirements."
    ]
  },
  {
    "slug": "ats-resume-checker",
    "title": "ATS Resume Checker Guide: Compare Job Description Keywords",
    "description": "Learn how to compare resume keywords with a job description, interpret the match percentage and improve an application without inventing qualifications.",
    "sections": [
      [
        "Understand what the score measures",
        "Career Studio computes word overlap between the resume's career fields and the pasted job description. It also displays a separate checklist for resume completeness. It does not connect to an employer's ATS, simulate its proprietary scoring, or predict interview selection."
      ],
      [
        "A worked keyword example",
        "If a job description mentions Python, SQL and React, and your resume lists Python and SQL, the simple overlap for those three terms is two out of three, about 67%. In a longer posting the calculation also considers other unique words, so it is not a weighted assessment of technical requirements."
      ],
      [
        "Decide which gaps actually matter",
        "Read the posting again and separate mandatory qualifications from preferred skills and general company language. Add a missing term only if your actual experience supports it. Different spellings, abbreviations and synonyms may be counted separately."
      ],
      [
        "Run a final readability check",
        "Use recognizable headings such as Experience, Education and Skills. Keep date formats consistent and select text in the exported PDF to check that it is readable. A high overlap score cannot compensate for irrelevant experience or inaccurate information."
      ]
    ],
    "faq": [
      "Can this checker score a PDF against a real employer ATS?",
      "No. Import a supported text PDF or Word file, review and transfer the text into the resume fields, then compare keywords locally. Scanned documents require separate OCR."
    ]
  },
  {
    "slug": "ai-cover-letter",
    "title": "AI Cover Letter Generator Guide: Tailor a Job Application",
    "description": "Draft a targeted cover letter from accurate resume details and a vacancy using the optional paid Career Studio AI assistant.",
    "sections": [
      [
        "Prepare facts before writing",
        "Use the employer's actual job title, a relevant responsibility and one or two verified examples from your work or studies. Remove confidential information from the posting and resume before using cloud AI. A generic letter that repeats the resume often wastes the reader's time."
      ],
      [
        "Choose a clear structure",
        "Use an opening that identifies the role and why it interests you, a middle paragraph linking your evidence to the vacancy and a short closing. For instance, a retail applicant might mention handling customer queries and organizing inventory, but only if those duties are real."
      ],
      [
        "Generate and revise the draft",
        "Open Career Studio, complete your resume details, paste the job description and choose Cover letter from the AI task list. Verified paid membership, consent, sign-in and available shared text AI quota are required. Review the result in the editable output box."
      ],
      [
        "Check names, claims and delivery",
        "Remove placeholders, verify the company name and ensure every claim is accurate. Adapt the tone to the role, avoid unsupported praise and copy the final text into the required application field or document. The assistant generates a draft, not an automatic job application."
      ]
    ],
    "faq": [
      "Is the cover letter AI free?",
      "Manual editing is available locally, but the cover letter AI task requires verified paid membership. Daily shared text AI and provider capacity limits apply."
    ]
  },
  {
    "slug": "resume-pdf-download",
    "title": "Resume PDF Maker Guide: Export a Readable A4 or Letter Resume",
    "description": "Prepare a selectable-text resume PDF, choose A4 or US Letter and check page breaks and non-Latin text before sending your application.",
    "sections": [
      [
        "Choose the requested page size",
        "A4 is 210 × 297 mm; US Letter is 8.5 × 11 inches. Choose the size requested in the job posting rather than guessing from the employer's location. Use the paper-size selector in Career Studio and keep your content concise."
      ],
      [
        "Use the right export option",
        "Download PDF creates a real text-based PDF using the selected layout and supported built-in Latin fonts. If your resume contains Hindi, Gujarati or other unsupported scripts, use Print / Save PDF instead and inspect the browser's result. Standard templates are available within the free shared allowance."
      ],
      [
        "Check the file as a recipient",
        "Open the exported document in a different PDF viewer. Select and copy a paragraph, verify contact details and inspect every page for cutoff content. If text becomes garbled or fonts are missing, use the print option or another supported format."
      ],
      [
        "Keep the editable source",
        "Save a local draft only on a trusted device; it contains personal information. Download a TXT copy or use paid Word DOCX export when appropriate. The DOCX export has a clean text layout and does not reproduce every visual template."
      ]
    ],
    "faq": [
      "Why does direct download reject some languages?",
      "The direct PDF writer uses built-in fonts with limited character support. Browser print can preserve more scripts, but the resulting text and rendering still need checking."
    ]
  },
  {
    "slug": "resume-import",
    "title": "Import a Resume from PDF or Word: Edit Existing Career Details",
    "description": "Extract text locally from supported PDF, DOCX and TXT files, review the result and rebuild an editable resume without uploading your source document.",
    "sections": [
      [
        "Check the source format",
        "The import supports text-based PDF, DOCX and TXT up to 5 MB. PDF imports are limited to 20 pages and extracted text to 30,000 characters. Legacy DOC and scanned image-only resumes are not supported by this importer."
      ],
      [
        "Extract and inspect",
        "Choose Import PDF / Word / TXT in Career Studio. Review the extracted text in the import box. Text from columns, tables, headers or unusual fonts may appear in a different order; formatting and images are not preserved."
      ],
      [
        "Transfer content into the editor",
        "Copy the relevant information into the name, target role, contact, summary, experience, education, skills and projects fields. Do not assume the importer has classified sections or checked factual accuracy. Remove obsolete phone numbers and unnecessary sensitive details."
      ],
      [
        "Keep privacy and backups in mind",
        "The import runs in the browser. Cloud AI is a separate optional action that sends career text and job description to configured providers after consent. Keep the original file and delete saved local drafts on shared devices."
      ]
    ],
    "faq": [
      "Can I import a scanned resume?",
      "Not directly. Use separate OCR to obtain selectable text and check the transcription before importing or pasting it."
    ]
  },
  {
    "slug": "international-cv",
    "title": "International CV and Resume Guide for Job Applications",
    "description": "Prepare a resume for international applications with a clear layout, appropriate paper size, relevant experience and careful translation.",
    "sections": [
      [
        "Read the individual vacancy",
        "Resume and CV terminology varies across countries and professions. A short job-focused resume may be preferred for commercial roles, while academic applications can request a longer record of research, publications and teaching. Follow the specific employer's instructions."
      ],
      [
        "Adapt without inventing details",
        "Use clear date formats, expand unfamiliar abbreviations and explain qualifications accurately. Do not present a foreign degree as an equivalent credential unless the equivalence has been established. Avoid adding personal information such as passport numbers or unnecessary identification details."
      ],
      [
        "Choose a format and language",
        "Career Studio offers A4 and US Letter, including International CV and Academic CV visual variants among the paid designs. These are layout variants, not jurisdiction-specific compliance templates. The paid translation task can draft text in a listed language; check names, dates and terminology manually."
      ],
      [
        "Review the application package",
        "Compare your resume against the role, prepare a relevant cover letter if requested and check the file type the application portal accepts. Export a readable PDF or paid DOCX. Keep a version for each application without overwriting the original."
      ]
    ],
    "faq": [
      "Does the tool verify visa eligibility or local hiring requirements?",
      "No. It is a document-writing workspace, not an immigration, legal or credential verification service. Use the employer's instructions and official sources for those requirements."
    ]
  }
];
