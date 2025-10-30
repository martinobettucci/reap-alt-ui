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

```json
{
  "presets": [
    {
      "id": "system_deep_diver",
      "name": "Deep Diver",
      "source": "system"
    },
    {
      "id": "system_popline",
      "name": "Popline",
      "source": "system"
    },
    {
      "id": "system_beasty",
      "name": "Beasty",
      "source": "system"
    },
    {
      "id": "system_pet",
      "name": "Pet",
      "source": "system"
    },
    {
      "id": "system_zen",
      "name": "Zen",
      "source": "system"
    },
    {
      "id": "system_mozi",
      "name": "Mozi",
      "source": "system"
    },
    {
      "id": "system_tech_talk",
      "name": "Tech Talk",
      "source": "system"
    },
    {
      "id": "system_yc",
      "name": "YC",
      "source": "system"
    },
    {
      "id": "system_playfair",
      "name": "Playfair",
      "source": "system"
    },
    {
      "id": "system_popping",
      "name": "Popping",
      "source": "system"
    },
    {
      "id": "system_drive",
      "name": "Drive",
      "source": "system"
    },
    {
      "id": "system_playdate",
      "name": "Playdate",
      "source": "system"
    },
    {
      "id": "system_galaxy",
      "name": "Galaxy",
      "source": "system"
    },
    {
      "id": "system_turban",
      "name": "Turban",
      "source": "system"
    },
    {
      "id": "system_flipper",
      "name": "Flipper",
      "source": "system"
    },
    {
      "id": "system_spell",
      "name": "Spell",
      "source": "system"
    },
    {
      "id": "system_youshaei",
      "name": "Youshaei",
      "source": "system"
    },
    {
      "id": "system_pod_p",
      "name": "Pod P",
      "source": "system"
    },
    {
      "id": "system_noah",
      "name": "Noah",
      "source": "system"
    },
    {
      "id": "system_phantom",
      "name": "Phantom",
      "source": "system"
    },
    {
      "id": "studio_68163296afbd24960c3a7971_1750496732",
      "name": "youtube 1",
      "source": "user"
    }
  ],
  "currentPage": 1,
  "totalPages": 1,
  "totalPresets": 21
}
```