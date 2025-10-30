# Get All Uploads

Retrieve all uploaded files for your studio.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Query Parameters

| Name     | Type    | Description                                               | Default |
|----------|---------|-----------------------------------------------------------|---------|
| page     | integer | Page number for pagination                                | 1       |
| pageSize | integer | Number of uploads to return per page (maximum 100)        | 10      |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-all-uploads?page=1&pageSize=10';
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
  "uploads": [
    {
      "id": "<string>",
      "fileName": "<string>",
      "fileType": "<string>",
      "fileSize": 123,
      "contentType": "<string>",
      "status": "<string>",
      "createdAt": 123,
      "updatedAt": 123
    }
  ],
  "currentPage": 123,
  "totalPages": 123,
  "totalUploads": 123,
  "upload": {},
  "verified": {},
  "rejected": {}
}
```

```json
{
  "uploads": [
    {
      "id": "6903abd7b06f4734ec51b18d",
      "fileName": "test.mp4",
      "fileType": "video",
      "fileSize": null,
      "contentType": null,
      "status": "upload",
      "createdAt": 1761848279,
      "updatedAt": 1761848279
    },
    {
      "id": "6903a6c3b06f4734ec51b18b",
      "fileName": "test-upload.mp4",
      "fileType": "video",
      "fileSize": 459813301,
      "contentType": "video/mp4",
      "status": "verified",
      "createdAt": 1761846979,
      "updatedAt": 1761850253
    },
    {
      "id": "6903a26bb06f4734ec51b18a",
      "fileName": "secret-satochi.mp4",
      "fileType": "video",
      "fileSize": null,
      "contentType": null,
      "status": "upload",
      "createdAt": 1761845867,
      "updatedAt": 1761845867
    }
  ],
  "currentPage": 1,
  "totalPages": 1,
  "totalUploads": 3
}
```
