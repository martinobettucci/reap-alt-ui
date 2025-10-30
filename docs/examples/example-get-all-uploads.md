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
