# Create Reframe

Automatically reframe videos for different aspect ratios.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Request Body

| Field            | Type    | Required | Default   | Description                                                                  |
|------------------|---------|----------|-----------|------------------------------------------------------------------------------|
| uploadId         | string  | required | —         | Upload ID from a previously uploaded file. Enter uploadId.                   |
| genre            | string  | optional | talking   | Video genre for better AI analysis.                                          |
| orientation      | string  | optional | portrait  | Target orientation.                                                          |
| disableAutoSplit | boolean | optional | —         | Whether to disable automatic splitting into segments. Select disableAutoSplit. |
| reframeClips     | string  | optional | false     | reframeClips.                                                                |
| exportOrientation| string  | optional | landscape | exportOrientation.                                                           |
| exportResolution | string  | optional | 720       | exportResolution.                                                            |
| enableEmojies    | string  | optional | false     | enableEmojies.                                                               |
| enableHighlights | string  | optional | false     | enableHighlights.                                                            |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/create-reframe?page=1&pageSize=100';
const options = {
  method: 'POST',
  headers: { Authorization: 'Bearer <token>', 'Content-Type': 'application/json' },
  body: '{"uploadId":"<string>","genre":"talking","orientation":"portrait","disableAutoSplit":"false","reframeClips":"false","exportOrientation":"landscape","exportResolution":"720","enableEmojies":"false","enableHighlights":"false"}'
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
