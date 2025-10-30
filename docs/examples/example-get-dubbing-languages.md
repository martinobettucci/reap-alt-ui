# Get Dubbing Languages

Retrieve all supported languages for video dubbing.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-dubbing-languages?page=1&pageSize=100';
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
  "sourceLanguages": [
    {
      "code": "<string>",
      "name": "<string>"
    }
  ],
  "targetLanguages": [
    {
      "code": "<string>",
      "name": "<string>"
    }
  ]
}
```
