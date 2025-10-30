Get Project Details
Retrieve complete details and configuration for a video project


Authorization
Authorization

string<bearer>
required
Bearer authentication header of the form Bearer <token>, where <token> is your auth token.

Bearer
enter bearer token

Query
projectId

string
required
Unique identifier of the project to retrieve

enter projectId
Get Project Details


Copy
const url = 'https://public.reap.video/api/v1/automation/get-project-details?page=1&pageSize=100';
const options = {method: 'GET', headers: {Authorization: 'Bearer <token>'}, body: undefined};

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
  "updatedAt": 123,
  "sourceVideo": "<string>",
  "videoFile": "<string>"
}