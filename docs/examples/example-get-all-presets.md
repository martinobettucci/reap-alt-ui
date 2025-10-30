# Get All Presets

Retrieve all available caption presets for your studio.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Query Parameters

| Name     | Type    | Description                                               | Default |
|----------|---------|-----------------------------------------------------------|---------|
| page     | integer | Page number for pagination                                | 1       |
| pageSize | integer | Number of presets to return per page (maximum 100)        | 100     |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-all-presets?page=1&pageSize=100';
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
  "401": {},
  "429": {},
  "500": {},
  "presets": [
    {
      "id": "<string>",
      "name": "<string>",
      "source": "<string>"
    }
  ],
  "currentPage": 123,
  "totalPages": 123,
  "totalPresets": 123
}
```
