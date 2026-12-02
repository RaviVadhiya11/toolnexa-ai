# Voice Studio pilot
- Route: /studio/ai-voice. Existing 60 utilities remain unchanged.
- Server-only GEMINI_API_KEY and VOICE_AI_ENABLED=true are required for AI processing. Keep disabled until provider/consent tests pass. The existing reserve_social_ai_usage RPC (3/account/day, 30 global/day) is shared with social AI; no new database migration required. No paid minute entitlements are claimed.
- Manual notes, recording, audio preview, TXT export and print are available independently. Recording and upload are converted to mono 16 kHz PCM, max 90 seconds; source size max 20 MB.
- Smoke test in a preview deployment: signed-out rejection, microphone permission, WAV and MP3, non-English speech, translation, malformed/oversize input, daily quota, copy, text export and print on Android and desktop. Verify no audio payload logging. Check canonical metadata and sitemap after launch.
- Enable only after provider audio support, quotas, budget and privacy review are confirmed. Longer recordings, video decoding beyond supported browser audio, timestamped subtitles, DOCX export, and paid monthly-minute accounting remain follow-up work.
