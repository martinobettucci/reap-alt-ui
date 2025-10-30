# Get All Projects

Retrieve all automation projects in your studio.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Query Parameters

| Name     | Type    | Description                                               | Default |
|----------|---------|-----------------------------------------------------------|---------|
| page     | integer | Page number for pagination                                | 1       |
| pageSize | integer | Number of projects to return per page (maximum 100)       | 100     |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-all-projects?page=1&pageSize=100';
const options = { method: 'GET', headers: { Authorization: 'Bearer <token>' }, body: undefined };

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
  "projects": [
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
  ],
  "currentPage": 123,
  "totalPages": 123,
  "totalProjects": 123
}
```
