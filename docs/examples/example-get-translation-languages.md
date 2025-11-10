# Get Translation Languages

Retrieve all supported languages for translation and clipping automation jobs.

## Authorization

| Header        | Type          | Required | Description                                                                 |
|---------------|---------------|----------|-----------------------------------------------------------------------------|
| Authorization | string<bearer> | required | Bearer authentication header of the form `Bearer <token>`, where `<token>` is your auth token. |

**Bearer**: enter bearer token.

## Example Request

```javascript
const url = 'https://public.reap.video/api/v1/automation/get-translation-languages';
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
      "code": "en",
      "name": "English"
    },
    {
      "code": "zh",
      "name": "中文"
    },
    {
      "code": "de",
      "name": "Deutsch"
    },
    {
      "code": "es",
      "name": "Español"
    },
    {
      "code": "ru",
      "name": "Русский"
    },
    {
      "code": "ko",
      "name": "한국어"
    },
    {
      "code": "fr",
      "name": "Français"
    },
    {
      "code": "ja",
      "name": "日本語"
    },
    {
      "code": "pt",
      "name": "Português"
    },
    {
      "code": "tr",
      "name": "Türkçe"
    },
    {
      "code": "pl",
      "name": "Polski"
    },
    {
      "code": "ca",
      "name": "Català"
    },
    {
      "code": "nl",
      "name": "Nederlands"
    },
    {
      "code": "ar",
      "name": "العربية"
    },
    {
      "code": "sv",
      "name": "Svenska"
    },
    {
      "code": "it",
      "name": "Italiano"
    },
    {
      "code": "id",
      "name": "Bahasa Indonesia"
    },
    {
      "code": "hi",
      "name": "हिन्दी"
    },
    {
      "code": "fi",
      "name": "Suomi"
    },
    {
      "code": "vi",
      "name": "Tiếng Việt"
    },
    {
      "code": "he",
      "name": "עברית"
    },
    {
      "code": "uk",
      "name": "Українська"
    },
    {
      "code": "el",
      "name": "Ελληνικά"
    },
    {
      "code": "ms",
      "name": "Bahasa Melayu"
    },
    {
      "code": "cs",
      "name": "Čeština"
    },
    {
      "code": "ro",
      "name": "Română"
    },
    {
      "code": "da",
      "name": "Dansk"
    },
    {
      "code": "hu",
      "name": "Magyar"
    },
    {
      "code": "ta",
      "name": "தமிழ்"
    },
    {
      "code": "no",
      "name": "Norsk"
    },
    {
      "code": "th",
      "name": "ไทย"
    },
    {
      "code": "ur",
      "name": "اردو"
    },
    {
      "code": "hr",
      "name": "Hrvatski"
    },
    {
      "code": "bg",
      "name": "Български"
    },
    {
      "code": "lt",
      "name": "Lietuvių"
    },
    {
      "code": "la",
      "name": "Latina"
    },
    {
      "code": "mi",
      "name": "Māori"
    },
    {
      "code": "ml",
      "name": "മലയാളം"
    },
    {
      "code": "cy",
      "name": "Cymraeg"
    },
    {
      "code": "sk",
      "name": "Slovenčina"
    },
    {
      "code": "te",
      "name": "తెలుగు"
    },
    {
      "code": "fa",
      "name": "فارسی"
    },
    {
      "code": "lv",
      "name": "Latviešu"
    },
    {
      "code": "bn",
      "name": "বাংলা"
    },
    {
      "code": "sr",
      "name": "Српски"
    },
    {
      "code": "az",
      "name": "Azərbaycan dili"
    },
    {
      "code": "sl",
      "name": "Slovenščina"
    },
    {
      "code": "kn",
      "name": "ಕನ್ನಡ"
    },
    {
      "code": "et",
      "name": "Eesti"
    },
    {
      "code": "mk",
      "name": "Македонски"
    },
    {
      "code": "br",
      "name": "Brezhoneg"
    },
    {
      "code": "eu",
      "name": "Euskara"
    },
    {
      "code": "is",
      "name": "Íslenska"
    },
    {
      "code": "hy",
      "name": "Հայերեն"
    },
    {
      "code": "ne",
      "name": "नेपाली"
    },
    {
      "code": "mn",
      "name": "Монгол"
    },
    {
      "code": "bs",
      "name": "Bosanski"
    },
    {
      "code": "kk",
      "name": "Қазақ тілі"
    },
    {
      "code": "sq",
      "name": "Shqip"
    },
    {
      "code": "sw",
      "name": "Kiswahili"
    },
    {
      "code": "gl",
      "name": "Galego"
    },
    {
      "code": "mr",
      "name": "मराठी"
    },
    {
      "code": "pa",
      "name": "ਪੰਜਾਬੀ"
    },
    {
      "code": "si",
      "name": "සිංහල"
    },
    {
      "code": "km",
      "name": "ខ្មែរ"
    },
    {
      "code": "sn",
      "name": "ChiShona"
    },
    {
      "code": "yo",
      "name": "Yorùbá"
    },
    {
      "code": "so",
      "name": "Soomaaliga"
    },
    {
      "code": "af",
      "name": "Afrikaans"
    },
    {
      "code": "oc",
      "name": "Occitan"
    },
    {
      "code": "ka",
      "name": "ქართული"
    },
    {
      "code": "be",
      "name": "Беларуская"
    },
    {
      "code": "tg",
      "name": "Тоҷикӣ"
    },
    {
      "code": "sd",
      "name": "سنڌي"
    },
    {
      "code": "gu",
      "name": "ગુજરાતી"
    },
    {
      "code": "am",
      "name": "አማርኛ"
    },
    {
      "code": "yi",
      "name": "ייִדיש"
    },
    {
      "code": "lo",
      "name": "ລາວ"
    },
    {
      "code": "uz",
      "name": "Oʻzbekcha"
    },
    {
      "code": "fo",
      "name": "Føroyskt"
    },
    {
      "code": "ht",
      "name": "Kreyòl Ayisyen"
    },
    {
      "code": "ps",
      "name": "پښتو"
    },
    {
      "code": "tk",
      "name": "Türkmençe"
    },
    {
      "code": "nn",
      "name": "Nynorsk"
    },
    {
      "code": "mt",
      "name": "Malti"
    },
    {
      "code": "sa",
      "name": "संस्कृतम्"
    },
    {
      "code": "lb",
      "name": "Lëtzebuergesch"
    },
    {
      "code": "my",
      "name": "မြန်မာဘာသာ"
    },
    {
      "code": "bo",
      "name": "བོད་ཡིག"
    },
    {
      "code": "tl",
      "name": "Tagalog"
    },
    {
      "code": "mg",
      "name": "Malagasy"
    },
    {
      "code": "as",
      "name": "অসমীয়া"
    },
    {
      "code": "tt",
      "name": "Татар теле"
    },
    {
      "code": "haw",
      "name": "ʻŌlelo Hawaiʻi"
    },
    {
      "code": "ln",
      "name": "Lingála"
    },
    {
      "code": "ha",
      "name": "Hausa"
    },
    {
      "code": "ba",
      "name": "Башҡорт теле"
    },
    {
      "code": "jw",
      "name": "Basa Jawa"
    },
    {
      "code": "su",
      "name": "Basa Sunda"
    },
    {
      "code": "yue",
      "name": "粵語"
    }
  ],
  "targetLanguages": [
    {
      "code": "en",
      "name": "English"
    }
  ]
}
```
