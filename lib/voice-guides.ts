export const voiceGuides=[
  {
    "slug": "audio-to-text",
    "title": "Audio to Text Converter Online",
    "description": "Transcribe voice recordings to editable text with ToolNexa AI. Learn supported audio formats, monthly limits and how to review your transcript.",
    "steps": "Start with a quiet recording and a clear speaker. Upload audio or use the microphone, sign in and consent to cloud processing. Review names, numbers, and unclear words against the source.",
    "tip": "A good transcript is useful for meeting follow-up, accessibility and searchable notes. Free includes basic transcription and summary; Premium adds translations and advanced outputs."
  },
  {
    "slug": "mp3-to-text",
    "title": "MP3 to Text Converter Online",
    "description": "Turn MP3 speech into editable text with a browser-based upload and AI transcription workflow.",
    "steps": "Choose an MP3 under 20 MB. The browser decodes supported files and converts the audio into mono PCM. Free clips are up to 90 seconds; Premium recordings up to five minutes use multiple requests.",
    "tip": "Music, overlapping voices and heavy compression may reduce accuracy. Keep the original audio and check the transcript before sharing."
  },
  {
    "slug": "ai-meeting-notes",
    "title": "AI Meeting Notes Generator",
    "description": "Generate a basic meeting summary or Premium notes and action items from short meeting audio excerpts.",
    "steps": "Record with permission from all participants. Upload the recording and select the summary or Premium action items output. Long meetings need selected excerpts or multiple batches.",
    "tip": "Check who owns each task and confirm deadlines with participants. The AI must not be treated as an authoritative meeting record."
  },
  {
    "slug": "ai-subtitle-generator",
    "title": "AI Subtitle Generator & SRT Export",
    "description": "Create approximate timed subtitle cues from supported audio and export SRT with an active Premium subscription.",
    "steps": "Upload a clear recording. Premium AI can estimate the start and end times of spoken cues. Preview the cues and download SRT when timing data is available.",
    "tip": "Timing is approximate, not frame-accurate. Import the SRT into your video editor and check every cue. Unsupported video codecs should be converted to audio first."
  },
  {
    "slug": "voice-translator",
    "title": "AI Voice Translator Online",
    "description": "Generate a translated text version of a recording with Premium multilingual Voice Studio.",
    "steps": "Choose a supported language after your paid membership is verified. Upload speech or record a memo, consent to processing, and review the translation against the original.",
    "tip": "Translation is text output, not dubbed audio. Names, idioms, accents and mixed-language speech can cause errors."
  },
  {
    "slug": "video-to-text",
    "title": "Video Audio to Text Online",
    "description": "Convert the audio track of browser-decodable video into editable AI text.",
    "steps": "Choose a supported MP4 or WebM whose audio your browser can decode. If decoding fails, extract the audio using your preferred editor and upload the audio file instead.",
    "tip": "ToolNexa processes speech audio only, not video frames or on-screen text. The same file-size and duration limits apply."
  },
  {
    "slug": "lecture-notes",
    "title": "AI Lecture Notes Generator",
    "description": "Make editable study notes, summaries and Premium flashcards from short lecture excerpts.",
    "steps": "Select a small recording segment with permission. Generate a summary or Premium study notes and flashcards. For a longer lecture, select sections by topic.",
    "tip": "Check equations, technical terms and definitions against your course material. AI flashcards are revision aids, not a replacement for original sources."
  },
  {
    "slug": "whatsapp-audio-to-text",
    "title": "WhatsApp Voice Note to Text",
    "description": "Transcribe a saved WhatsApp voice message using a supported audio file upload.",
    "steps": "Save or export a voice note from WhatsApp to your device first. Upload the saved file in Voice Studio; OGG and Opus depend on browser decoding support.",
    "tip": "The tool does not connect to your WhatsApp account or access messages automatically. Obtain the speaker's permission before uploading and avoid sensitive messages."
  }
] as const;
