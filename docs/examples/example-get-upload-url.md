# Get Upload URL

Get a presigned URL to upload video files to Reap.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Request Body

| Field             | Type   | Required | Default    | Description                                          |
|-------------------|--------|----------|------------|------------------------------------------------------|
| filename          | string | required | —          | Name of the file to upload (must include file extension). Enter filename. |
| reframeClips      | string | optional | false      | reframeClips.                                       |
| exportOrientation | string | optional | landscape  | exportOrientation.                                  |
| exportResolution  | string | optional | 720        | exportResolution.                                   |
| enableEmojies     | string | optional | false      | enableEmojies.                                      |
| enableHighlights  | string | optional | false      | enableHighlights.                                   |
| genre             | string | optional | talking    | genre.                                              |
| orientation       | string | optional | portrait   | orientation.                                        |
| disableAutoSplit  | string | optional | false      | disableAutoSplit.                                   |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-upload-url?page=1&pageSize=10';
const options = {
  method: 'POST',
  headers: { Authorization: 'Bearer <token>', 'Content-Type': 'application/json' },
  body: '{"filename":"<string>","reframeClips":"false","exportOrientation":"landscape","exportResolution":"720","enableEmojies":"false","enableHighlights":"false","genre":"talking","orientation":"portrait","disableAutoSplit":"false"}'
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
  "uploadUrl": "<string>",
  "id": "<string>",
  "fileName": "<string>",
  "fileType": "<string>",
  "fileSize": 123,
  "contentType": "<string>",
  "status": "<string>",
  "createdAt": 123,
  "updatedAt": 123
}
```
