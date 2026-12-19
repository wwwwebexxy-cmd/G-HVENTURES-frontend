# G&H VENTURES website suite — product brief

## Capability map

| Capability | Responsibility | Depends on |
|---|---|---|
| Parent landing | G&H Ventures identity, company details, vision, mission, and brand links | Content API |
| Alexa site | Home services catalog and WhatsApp enquiries | Content API |
| Bharat site | Digital services landing page and WhatsApp enquiries | Content API |
| Content dashboard | Django admin for logos, images, site copy, categories, subcategories, services, and repair-brand list | MySQL content models |

Build order: MySQL-backed content API and dashboard → shared brand navigation → Alexa and Bharat page layouts.

## Objective

Present G&H VENTURES as the parent brand. From the parent header, visitors can open GH Alexa or GH Bharat Digital Point. Alexa has a detailed service catalog inspired by the structure of MannuBhai; Bharat has a compact digital-services landing page inspired by Effizent. The reference sites guide section hierarchy only; G&H content, marks, and images remain its own.

## Tech stack

- Frontend: React 19.3.1, Vite 8.4.1, Node.js 22.12 or newer.
- Backend: Django 5.2 LTS, Django REST Framework, MySQL, Pillow, and `python-dotenv`.
- Admin content editing uses Django's session-based admin. Public API is read-only; no JWT is used.

## Commands

- Frontend dev: `npm run dev`
- Frontend build: `npm run build`
- Frontend preview: `npm run preview`
- Backend local server: `python manage.py runserver`
- Backend database: `python manage.py migrate`
- Initial content: `python manage.py seed_site_content`
- Admin user creation: `python manage.py createsuperuser`

## Project structure

- `src/components/` — parent, brand, catalog, and contact interface components.
- `src/api.js` — public site-content contract.
- `src/previewData.js` — local-only preview when the API is unavailable in development.
- `public/brands/` — user-provided G&H, Alexa, and Bharat logos.
- Backend `content/` — models, admin, serializers, read-only API, image validation, and starter-content command.
- `gh_ventures_backend/` — Django settings, admin/API routes, and WSGI/ASGI entry points.

## Code style

Keep visual components focused and use the API's plain-text copy directly, which React renders as text rather than HTML:

```jsx
<p className="preserve-lines">{section.body}</p>
```

Brand colors come from each site's editable values. Public service calls link directly to WhatsApp and do not create carts or orders.

## Verification approach

No test suite is added in this initial setup. The frontend build command checks the production bundle. Backend setup depends on the real new MySQL credentials in `.env`; apply migrations and inspect the Django admin after those are provided.

## Boundaries

- Always use G&H Ventures' own MySQL settings, content, logos, and environment values.
- Keep real credentials in the ignored backend `.env`; the committed `.env.example` contains placeholders only.
- Ask before creating cloud resources, pushing, or deploying. The final domain and deployment environment are still undecided.
- Alexa includes service search, a Why Choose Us section, and a WhatsApp enquiry form.
- Do not add public login, JWT, refresh/blacklist tokens, cart, app-download banner, or city-list sections.

## Success criteria

- `/` opens the G&H Ventures landing page with clickable Alexa and Bharat logos.
- `/alexa` and `/bharat` show distinct themes from their supplied logos and brand content.
- Category menus lead to subcategories; selecting a subcategory reveals service cards.
- Every service enquiry opens WhatsApp using the configured number and message.
- Fixed call and WhatsApp shortcuts use the supplied phone numbers.
- Django admin can edit the content and images served by the public read-only API.
- MySQL and deployment configuration remain independent from other projects.
