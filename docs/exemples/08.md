Create Clips
Create AI-powered short clips from long-form videos


Authorization
Authorization

string<bearer>
required
Bearer authentication header of the form Bearer <token>, where <token> is your auth token.

Bearer
enter bearer token

Body
sourceUrl

string
YouTube URL to process (alternative to uploadId)

enter sourceUrl
uploadId

string
Upload ID from a previously uploaded file (alternative to sourceUrl)

enter uploadId
reframeClips

boolean
Whether to automatically reframe clips for different aspect ratios


select reframeClips
exportOrientation

string
Output orientation for the clips

landscape
exportResolution

integer
Output resolution for the clips

720
captionsPreset

string
Caption style preset ID (use null to disable captions)

enter captionsPreset
enableEmojies

boolean
Whether to add emojis to captions


select enableEmojies
enableHighlights

boolean
Whether to highlight keywords in captions


select enableHighlights
language

string
Primary language of the video content (auto-detected if not provided)

enter language
translationLanguage

string
Language to translate captions to

enter translationLanguage
genre

string
Video genre for better AI analysis

talking
selectedStart

number
Start time in seconds for processing (processes entire video if not specified)

enter selectedStart
selectedEnd

number
End time in seconds for processing (processes entire video if not specified)

enter selectedEnd
orientation

string
portrait
disableAutoSplit

string
false
Create Clips


Copy
const url = 'https://public.reap.video/api/v1/automation/create-clips?page=1&pageSize=100';
const options = {
  method: 'POST',
  headers: {Authorization: 'Bearer <token>', 'Content-Type': 'application/json'},
  body: '{"sourceUrl":"<string>","uploadId":"<string>","reframeClips":"false","exportOrientation":"landscape","exportResolution":"720","captionsPreset":"<string>","enableEmojies":"false","enableHighlights":"false","language":"<string>","translationLanguage":"<string>","genre":"talking","selectedStart":123,"selectedEnd":123,"orientation":"portrait","disableAutoSplit":"false"}'
};

try {
  const response = await fetch(url, options);
  const data = await response.json();
  console.log(data);
} catch (error) {
  console.error(error);
}

200

Copy
{
  "id": "<string>",
  "title": "<string>",
  "thumbnail": "<string>",
  "billedDuration": 123,
  "status": "<string>",
  "projectType": "<string>",
  "source": "<string>",
  "genre": "<string>",
  "topics": [
    {}
  ],
  "clipDurations": [
    {}
  ],
  "selectedStart": 123,
  "selectedEnd": 123,
  "reframeClips": true,
  "exportResolution": 123,
  "exportOrientation": "<string>",
  "captionsPreset": "<string>",
  "enableCaptions": true,
  "enableEmojies": true,
  "enableHighlights": true,
  "language": "<string>",
  "dubbingLanguage": "<string>",
  "translateTranscription": true,
  "translationLanguages": [
    {}
  ],
  "metadata": {},
  "urls": {},
  "createdAt": 123,
  "updatedAt": 123
}