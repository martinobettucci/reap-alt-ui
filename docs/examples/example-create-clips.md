# Create Clips

Create AI-powered short clips from long-form videos.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Request Body

| Field               | Type    | Required | Default    | Description                                                                                   |
|---------------------|---------|----------|------------|-----------------------------------------------------------------------------------------------|
| sourceUrl           | string  | optional | —          | YouTube URL to process (alternative to `uploadId`). Enter sourceUrl.                          |
| uploadId            | string  | optional | —          | Upload ID from a previously uploaded file (alternative to `sourceUrl`). Enter uploadId.       |
| reframeClips        | boolean | optional | —          | Whether to automatically reframe clips for different aspect ratios. Select reframeClips.      |
| exportOrientation   | string  | optional | landscape  | Output orientation for the clips.                                                             |
| exportResolution    | integer | optional | 720        | Output resolution for the clips.                                                              |
| captionsPreset      | string  | optional | —          | Caption style preset ID (use null to disable captions). Enter captionsPreset.                 |
| enableEmojies       | boolean | optional | —          | Whether to add emojis to captions. Select enableEmojies.                                      |
| enableHighlights    | boolean | optional | —          | Whether to highlight keywords in captions. Select enableHighlights.                           |
| language            | string  | optional | —          | Primary language of the video content (auto-detected if not provided). Enter language.        |
| translationLanguage | string  | optional | —          | Language to translate captions to. Enter translationLanguage.                                 |
| genre               | string  | optional | talking    | Video genre for better AI analysis.                                                           |
| selectedStart       | number  | optional | —          | Start time in seconds for processing (processes entire video if not specified). Enter selectedStart. |
| selectedEnd         | number  | optional | —          | End time in seconds for processing (processes entire video if not specified). Enter selectedEnd. |
| orientation         | string  | optional | portrait   | orientation.                                                                                  |
| disableAutoSplit    | string  | optional | false      | disableAutoSplit.                                                                             |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/create-clips?page=1&pageSize=100';
const options = {
  method: 'POST',
  headers: { Authorization: 'Bearer <token>', 'Content-Type': 'application/json' },
  body: '{"sourceUrl":"<string>","uploadId":"<string>","reframeClips":"false","exportOrientation":"landscape","exportResolution":"720","captionsPreset":"<string>","enableEmojies":"false","enableHighlights":"false","language":"<string>","translationLanguage":"<string>","genre":"talking","selectedStart":123,"selectedEnd":123,"orientation":"portrait","disableAutoSplit":"false"}'
};

try {
  const response = await fetch(url, options);
  const data = await response.json();
  console.log(data);
} catch (error) {
  console.error(error);
}
```

## Example Response

```json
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
```
