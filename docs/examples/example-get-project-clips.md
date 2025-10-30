# Get Project Clips

Retrieve all clips generated from a video project.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Query Parameters

| Name      | Type    | Required | Description                                  | Default |
|-----------|---------|----------|----------------------------------------------|---------|
| projectId | string  | required | Unique identifier of the project             | enter projectId |
| page      | integer | optional | Page number for pagination                   | 1       |
| pageSize  | integer | optional | Number of clips to return per page (maximum 100) | 100     |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-project-clips?page=1&pageSize=100';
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
  "clips": [
    {
      "id": "<string>",
      "projectId": "<string>",
      "clipUrl": "<string>",
      "startTime": 123,
      "endTime": 123,
      "duration": 123,
      "topic": "<string>",
      "title": "<string>",
      "caption": "<string>",
      "language": "<string>",
      "translateTranscription": true,
      "translationLanguages": [
        {}
      ],
      "viralityScore": 123,
      "reframeClips": true,
      "exportResolution": 123,
      "exportOrientation": "<string>",
      "captionsPreset": "<string>",
      "enableCaptions": true,
      "enableEmojies": true,
      "enableHighlights": true,
      "metadata": {},
      "createdAt": 123,
      "updatedAt": 123
    }
  ],
  "currentPage": 123,
  "totalPages": 123,
  "totalClips": 123
}
```

```json
{
  "clips": [
    {
      "id": "68eb5f336be03e91b40ede83",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f336be03e91b40ede83/media/Promesses_et_r_alit_s_de_l_IA-68eb5f336be03e91b40ede83-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=EWjfy0ZrSqt4tIz0tfiIH7n1QCM%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 285.172,
      "endTime": 317.559,
      "duration": 32.387,
      "topic": "Promesses commerciales et réalité de l'intelligence artificielle",
      "title": "Promesses et réalités de l'IA",
      "caption": "Les promesses de l'IA sont parfois exagérées ! Découvrez pourquoi il faut rester vigilant et comment obtenir des résultats fiables grâce à votre expertise. #intelligenceartificielle #promesses #réalité #marketing #expertise",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 7.6,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 55089141,
        "bitrate": 13607296,
        "fps": 50,
        "duration": 32.388,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255795,
      "updatedAt": 1760256991
    },
    {
      "id": "68eb5f306be03e91b40ede7f",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f306be03e91b40ede7f/media/L_IA_n_est_pas_l_automatisation-68eb5f306be03e91b40ede7f-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=RmWwyEkzm34l%2FCjC0%2FjLIKpZ0%2FU%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 112.283,
      "endTime": 151.47,
      "duration": 39.187,
      "topic": "Mythes et réalités sur l'intelligence artificielle",
      "title": "L'IA n'est pas l'automatisation",
      "caption": "L'intelligence artificielle n'est pas de l'automatisation ! Découvrez pourquoi il reste essentiel d'interagir avec la machine et quelles sont les attentes réalistes à avoir. #intelligenceartificielle #mythes #réalité #innovation #comptabilité",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 7.5,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 53778563,
        "bitrate": 10978577,
        "fps": 50,
        "duration": 39.188,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255792,
      "updatedAt": 1760256775
    },
    {
      "id": "68eb5f346be03e91b40ede84",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f346be03e91b40ede84/media/L_IA_l_automatisation_et_l_humain-68eb5f346be03e91b40ede84-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=Mmsg6%2B0mIbp1kMoAxDQGAxbW4%2F8%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 324.52,
      "endTime": 352.909,
      "duration": 28.38900000000001,
      "topic": "Distinction entre automatisation, IA et rôle de l'humain",
      "title": "L'IA, l'automatisation et l'humain",
      "caption": "Automatisation ou IA ? Découvrez la différence et pourquoi l'humain reste au cœur des processus pour valider et obtenir les meilleurs résultats. #automatisation #IA #humain #processus #expertise",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 7.4,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 53068237,
        "bitrate": 14954064,
        "fps": 50,
        "duration": 28.39,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255796,
      "updatedAt": 1760256517
    },
    {
      "id": "68eb5f336be03e91b40ede82",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f336be03e91b40ede82/media/Pourquoi_l_IA_d_oit_certains_pros-68eb5f336be03e91b40ede82-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=7U4Yuvzp7FFL6mepP0yyQrEvNKk%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 236.304,
      "endTime": 270.664,
      "duration": 34.359999999999985,
      "topic": "Déception des professionnels face à l'IA et conseils pour mieux l'utiliser",
      "title": "Pourquoi l'IA déçoit certains pros",
      "caption": "Beaucoup de pros sont déçus par l'IA car ils attendent trop d'elle. Découvrez comment adopter la bonne méthode pour en tirer le meilleur et éviter les frustrations. #intelligenceartificielle #conseils #professionnels #gestion #innovation",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 7.3,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 24105875,
        "bitrate": 5612543,
        "fps": 50,
        "duration": 34.36,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255795,
      "updatedAt": 1760257380
    },
    {
      "id": "68eb5f2f6be03e91b40ede7d",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f2f6be03e91b40ede7d/media/Automatisation_vs_IA_g_n_rative-68eb5f2f6be03e91b40ede7d-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=CuHhbPy6%2BWHy8fYYFCoSbR34dzQ%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 25.751,
      "endTime": 50.503,
      "duration": 24.752,
      "topic": "Différence fondamentale entre automatisation et IA générative",
      "title": "Automatisation vs IA générative",
      "caption": "Découvrez la distinction essentielle entre automatisation et intelligence artificielle générative : pourquoi l'humain reste indispensable et comment chaque approche transforme le travail quotidien. #intelligenceartificielle #automatisation #innovation #comptabilité #technologie",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 7.2,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 35232617,
        "bitrate": 11387400,
        "fps": 50,
        "duration": 24.752,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255791,
      "updatedAt": 1760257158
    },
    {
      "id": "68eb5f326be03e91b40ede81",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f326be03e91b40ede81/media/Exp_rimentation_et_prompts_IA-68eb5f326be03e91b40ede81-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=fV0bYQsomO9y8U7QXlYwHm4TwDg%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 195.64,
      "endTime": 232.138,
      "duration": 36.49800000000002,
      "topic": "Importance de l'expérimentation et des prompts dans l'usage de l'IA",
      "title": "Expérimentation et prompts IA",
      "caption": "L'expérimentation avec les prompts est la clé pour tirer le meilleur de l'IA ! Découvrez comment varier les données et les instructions pour obtenir des résultats optimaux. #IA #prompt #expérimentation #innovation #compétences",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 7,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 32665378,
        "bitrate": 7159731,
        "fps": 50,
        "duration": 36.499,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255794,
      "updatedAt": 1760257612
    },
    {
      "id": "68eb5f316be03e91b40ede80",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f316be03e91b40ede80/media/Workflow_humain_et_IA_mode_d_emploi-68eb5f316be03e91b40ede80-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=qR9ieBzSBzElZWcvmZz6%2FUbeBvY%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 156.794,
      "endTime": 188.149,
      "duration": 31.35499999999999,
      "topic": "Interaction entre humain et IA pour obtenir des résultats",
      "title": "Workflow humain et IA : mode d'emploi",
      "caption": "Comment l'humain collabore avec l'IA pour obtenir des résultats concrets ? Découvrez le workflow idéal et les étapes pour maximiser l'efficacité de vos outils intelligents. #workflow #IA #collaboration #efficacité #technologie",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 6.9,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 26089679,
        "bitrate": 6656379,
        "fps": 50,
        "duration": 31.356,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255793,
      "updatedAt": 1760257581
    },
    {
      "id": "68eb5f306be03e91b40ede7e",
      "projectId": "68eb5df66be03e91b40ede40",
      "clipUrl": "https://reap-video-main-bkt-prod.s3-accelerate.amazonaws.com/studios/68163296afbd24960c3a7971/videos/68eb5df66be03e91b40ede40/clips/68eb5f306be03e91b40ede7e/media/L_automatisation_expliqu_e_simplement-68eb5f306be03e91b40ede7e-framed-with-text.mp4?AWSAccessKeyId=AKIAQE43KLS4OKALAEG2&Signature=2rCN42Xv8uLTyLtxt3%2FrQzi9FuE%3D&Expires=1762470811",
      "clipWithCaptionsUrl": null,
      "startTime": 77.518,
      "endTime": 112.303,
      "duration": 34.785,
      "topic": "Fonctionnement de l'automatisation dans le travail",
      "title": "L'automatisation expliquée simplement",
      "caption": "Comment fonctionne réellement l'automatisation ? Découvrez les étapes clés et exemples concrets qui illustrent son impact sur la gestion des tâches et le reporting. #automatisation #workflow #gestion #productivité #comptabilité",
      "language": "fr",
      "translateTranscription": false,
      "translationLanguages": [],
      "viralityScore": 6.8,
      "reframeClips": true,
      "exportResolution": 1440,
      "exportOrientation": "portrait",
      "captionsPreset": "system_beasty",
      "enableCaptions": true,
      "enableEmojis": false,
      "enableHighlights": false,
      "metadata": {
        "width": 1440,
        "height": 2560,
        "aspectRatio": "9:16",
        "size": 28871695,
        "bitrate": 6639842,
        "fps": 50,
        "duration": 34.786,
        "rotation": 0,
        "resolution": 1440,
        "codec": "h264",
        "codecFullName": "H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10",
        "codecTag": "avc1",
        "format": "mov,mp4,m4a,3gp,3g2,mj2",
        "formatFullName": "QuickTime / MOV"
      },
      "createdAt": 1760255792,
      "updatedAt": 1760257840
    }
  ],
  "currentPage": 1,
  "totalPages": 1,
  "totalClips": 8
}
```
