# Get Project Status

Check the current processing status of a video project.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Query Parameters

| Name      | Type   | Required | Description                                     | Default |
|-----------|--------|----------|-------------------------------------------------|---------|
| projectId | string | required | Unique identifier of the project to check       | enter projectId |

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-project-status?page=1&pageSize=100';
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
  "projectId": "<string>",
  "projectType": "<string>",
  "source": "<string>",
  "status": "<string>",
  "processing": {},
  "completed": {},
  "failed": {},
  "cancelled": {},
  "clipping": {},
  "captions": {},
  "reframe": {},
  "dubbing": {}
}
```

```json
{
  "projectId": "6901c7bffba66157e4c618b5",
  "projectType": "clipping",
  "source": "Upload",
  "status": "completed"
}
```