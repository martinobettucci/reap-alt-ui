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

```json
{
  "projects": [
    {
      "id": "6903b394b06f4734ec51b18e",
      "title": "test-upload",
      "thumbnail": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6903b394b06f4734ec51b18e/6903b394b06f4734ec51b18e-thumbnail.jpg?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=S7d0woZ4MGI%2Fvg5lCaipH88moK4%3D&Expires=1762470554",
      "billedDuration": 24,
      "status": "completed",
      "projectType": "clipping",
      "source": "Upload",
      "genre": "talking",
      "topics": [],
      "clipDurations": [],
      "selectedStart": 0,
      "selectedEnd": 1465.7596,
      "reframeClips": true,
      "exportResolution": 1080,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": false,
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
        "size": 459813325,
        "bitrate": 2509624,
        "fps": 30,
        "duration": 1465.7596,
        "rotation": 0,
        "resolution": 1080,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "urls": {
        "audioFile": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6903b394b06f4734ec51b18e/6903b394b06f4734ec51b18e-audio.m4a?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=mabLMSTBhzV1SRGACsQYf0xsgUA%3D&Expires=1762470554",
        "videoFile": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6903b394b06f4734ec51b18e/6903b394b06f4734ec51b18e-video-1080p.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=C4dEcMWcIjDkw5uyGtR3O31n0h8%3D&Expires=1762470554"
      },
      "createdAt": 1761850260,
      "updatedAt": 1761854339
    },
    {
      "id": "6903a7eeb06f4734ec51b18c",
      "title": "Comprendre l'IA - Le cerveau d’une IA : comment elle apprend à partir de données (Ep.2)",
      "thumbnail": "https://i.ytimg.com/vi_webp/MXZ_-XqELII/maxresdefault.webp",
      "billedDuration": 20,
      "status": "processing",
      "projectType": "clipping",
      "source": "Youtube",
      "genre": "talking",
      "topics": [],
      "clipDurations": [],
      "selectedStart": 0,
      "selectedEnd": 1180,
      "reframeClips": true,
      "exportResolution": 1080,
      "exportOrientation": "portrait",
      "captionsPreset": "studio_68163296afbd24960c3a7971_1750496732",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": true,
      "language": "en",
      "dubbingLanguage": null,
      "translateTranscription": false,
      "translationLanguages": [],
      "metadata": {
        "width": 1920,
        "height": 1080,
        "aspectRatio": "16:9",
        "size": 147174399,
        "bitrate": 997764,
        "fps": 30,
        "duration": 1180.0333,
        "rotation": 0,
        "resolution": 1080,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "urls": {
        "audioFile": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6903a7eeb06f4734ec51b18c/6903a7eeb06f4734ec51b18c-audio.m4a?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=jY7zyLNx74p0el1NsQG613sMGjU%3D&Expires=1762470555",
        "videoFile": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/6903a7eeb06f4734ec51b18c/6903a7eeb06f4734ec51b18c-video-1080p.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=G%2Buydc2kKyNv5FTQOYbXvd4p%2BrI%3D&Expires=1762470555"
      },
      "createdAt": 1761847278,
      "updatedAt": 1761847553
    }
  ],
  "currentPage": 1,
  "totalPages": 57,
  "totalProjects": 113
}
```
