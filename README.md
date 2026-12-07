# G&H VENTURES websites

One responsive frontend for the parent G&H VENTURES landing page, the detailed GH Alexa home-services page, and the GH Bharat Digital Point page.

## Run locally

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

The Vite development proxy sends `/api` and `/media` to `http://127.0.0.1:8000` by default. Change `VITE_BACKEND_ORIGIN` if Django runs elsewhere. The backend reads its own MySQL settings from its `.env` file.

## Page routes

- `/` — G&H VENTURES home and brand selector
- `/alexa` — appliance, beauty, home-care, and handyman services
- `/bharat` — digital-service landing page and catalog

The public pages have no login, search, or cart. Service enquiries open WhatsApp with the relevant G&H number and service text. Call and WhatsApp controls stay fixed at the lower-left corner.

All published site text, logos, hero images, categories, subcategories, service cards, and partner-brand images come from the Django read-only API. Development mode can show local preview content if the API is not running. Production pages show an availability message if the brand API is unavailable.

The Alexa homepage uses the site's Homepage title, copy, and image for its first banner. Add active Alexa `SiteSection` entries whose keys start with `banner-` to add carousel slides from Django Admin. Its service tiles and service groups come from the editable category, subcategory, and service-card records.

The verified Google Maps embed appears in the contact footer after its URL is added to the site in Django Admin. The map field starts blank until the location pin is confirmed.

The final domain and hosting are not chosen. A production static host must route `/alexa` and `/bharat` to the app entry page and set `VITE_API_BASE_URL` to the final API origin. No deployment project or server configuration is included here.
