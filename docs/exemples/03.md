Get Upload URL
Get a presigned URL to upload video files to Reap


Authorization
Authorization

string<bearer>
required
Bearer authentication header of the form Bearer <token>, where <token> is your auth token.

Bearer
enter bearer token

Body
filename

string
required
Name of the file to upload (must include file extension)

enter filename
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
genre

string
talking
orientation

string
portrait
disableAutoSplit

string
false
Get Upload URL


Copy
const url = 'https://public.reap.video/api/v1/automation/get-upload-url?page=1&pageSize=10';
const options = {
  method: 'POST',
  headers: {Authorization: 'Bearer <token>', 'Content-Type': 'application/json'},
  body: '{"filename":"<string>","reframeClips":"false","exportOrientation":"landscape","exportResolution":"720","enableEmojies":"false","enableHighlights":"false","genre":"talking","orientation":"portrait","disableAutoSplit":"false"}'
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