Create Reframe
Automatically reframe videos for different aspect ratios


Authorization
Authorization

string<bearer>
required
Bearer authentication header of the form Bearer <token>, where <token> is your auth token.

Bearer
enter bearer token

Body
uploadId

string
required
Upload ID from a previously uploaded file

enter uploadId
genre

string
Video genre for better AI analysis

talking
orientation

string
Target orientation

portrait
disableAutoSplit

boolean
Whether to disable automatic splitting into segments


select disableAutoSplit
reframeClips

string
false
exportOrientation

string
landscape
exportResolution

string
720
enableEmojies

string
false
enableHighlights

string
false
Create Reframe


Copy
const url = 'https://public.reap.video/api/v1/automation/create-reframe?page=1&pageSize=100';
const options = {
  method: 'POST',
  headers: {Authorization: 'Bearer <token>', 'Content-Type': 'application/json'},
  body: '{"uploadId":"<string>","genre":"talking","orientation":"portrait","disableAutoSplit":"false","reframeClips":"false","exportOrientation":"landscape","exportResolution":"720","enableEmojies":"false","enableHighlights":"false"}'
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