# Create Dubbing

Create AI-powered voice dubbing for videos in different languages.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Request Body

| Field           | Type   | Required | Default    | Description                                                                                   |
|-----------------|--------|----------|------------|-----------------------------------------------------------------------------------------------|
| uploadId        | string | required | —          | Upload ID from a previously uploaded file via the Upload API. Enter uploadId.                 |
| sourceLanguage  | string | required | —          | Language code of the original video content (e.g., “en-US”, “es-ES”). Enter sourceLanguage.   |
| targetLanguage  | string | required | —          | Language code for the dubbing target (e.g., “fr-FR”, “de-DE”). Enter targetLanguage.          |
| reframeClips    | string | optional | false      | reframeClips.                                                                                 |
| exportOrientation | string | optional | landscape | exportOrientation.                                                                            |
| exportResolution | string | optional | 720        | exportResolution.                                                                             |
| enableEmojies   | string | optional | false      | enableEmojies.                                                                                |
| enableHighlights| string | optional | false      | enableHighlights.                                                                             |
| genre           | string | optional | talking    | genre.                                                                                        |
| orientation     | string | optional | portrait   | orientation.                                                                                  |
| disableAutoSplit| string | optional | false      | disableAutoSplit.                                                                             |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/create-dubbing?page=1&pageSize=100';
const options = {
  method: 'POST',
  headers: { Authorization: 'Bearer <token>', 'Content-Type': 'application/json' },
  body: '{"uploadId":"<string>","sourceLanguage":"<string>","targetLanguage":"<string>","reframeClips":"false","exportOrientation":"landscape","exportResolution":"720","enableEmojies":"false","enableHighlights":"false","genre":"talking","orientation":"portrait","disableAutoSplit":"false"}'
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
  "language": "<string>",
  "dubbingLanguage": "<string>",
  "metadata": {},
  "urls": {},
  "createdAt": 123,
  "updatedAt": 123
}
```
