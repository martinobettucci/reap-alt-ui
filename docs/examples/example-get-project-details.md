# Get Project Details

Retrieve complete details and configuration for a video project.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Query Parameters

| Name      | Type   | Required | Description                                      | Default |
|-----------|--------|----------|--------------------------------------------------|---------|
| projectId | string | required | Unique identifier of the project to retrieve     | enter projectId |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-project-details?page=1&pageSize=100';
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
```

```json
{
  "id": "6901c7bffba66157e4c618b5",
  "title": "2025-10-27 19-10-30",
  "thumbnail": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6901c7bffba66157e4c618b5/6901c7bffba66157e4c618b5-thumbnail.jpg?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=JuUJBWnyK4bFESK1CnzPpo230BA%3D&Expires=1762470674",
  "billedDuration": 15,
  "status": "completed",
  "projectType": "clipping",
  "source": "Upload",
  "genre": "screenshare",
  "topics": [
    ""
  ],
  "clipDurations": [
    [
      60,
      90
    ],
    [
      30,
      60
    ]
  ],
  "selectedStart": 0,
  "selectedEnd": 905,
  "reframeClips": true,
  "exportResolution": 1080,
  "exportOrientation": "portrait",
  "captionsPreset": "system_deep_diver",
  "enableCaptions": true,
  "enableEmojis": false,
  "enableHighlights": false,
  "language": "en",
  "dubbingLanguage": null,
  "translateTranscription": false,
  "translationLanguages": [],
  "metadata": {
    "width": 1920,
    "height": 1080,
    "aspectRatio": "16:9",
    "size": 469349094,
    "bitrate": 4148841,
    "fps": 50,
    "duration": 905.022,
    "rotation": 0,
    "resolution": 1080,
    "codec": "h264",
    "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
    "codecTag": "avc1",
    "format": "mov,mp4,m4a,3gp,3g2,mj2",
    "formatFullName": "QuickTime / MOV"
  },
  "urls": {
    "audioFile": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6901c7bffba66157e4c618b5/6901c7bffba66157e4c618b5-audio.m4a?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=QiyvyeqVaZbJE2%2BTsbxYwF%2FapBk%3D&Expires=1762470674",
    "videoFile": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6901c7bffba66157e4c618b5/6901c7bffba66157e4c618b5-video-1080p.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=fLut1dCJIYynxYJ%2Bi4EaiTUUjG4%3D&Expires=1762470674"
  },
  "createdAt": 1761724351,
  "updatedAt": 1761724865
}
```