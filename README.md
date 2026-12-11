# Anything to Dashboard (Cloudflare Pages edition)

Turns Excel, CSV, Word, PDF, images, text or web pages into a dashboard and a Financial MIS.
The Gemini API key is stored as a **secret on Cloudflare**. It is never in the HTML or visible to visitors.

## Files
- `index.html` : the whole tool (no secrets inside)
- `functions/api/gemini.js` : Cloudflare Pages Function that adds the key and forwards requests to Gemini

Keep exactly this structure: `functions/` must sit at the repository root, next to `index.html`.

## Deploy
1. Create a free key at https://aistudio.google.com/apikey
2. Push these files to a GitHub repository (public or private).
3. Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git -> pick the repository.
4. Build settings: Framework preset **None**, Build command **empty**, Build output directory **/** (or leave blank).
5. Save and Deploy.
6. Project -> Settings -> Variables and Secrets -> Add:
   - Name `GEMINI_API_KEY`, Type **Secret**, Value = your key (add it for Production and Preview).
7. Deployments -> Retry deployment (secrets apply to the next deployment).
8. Open your `https://<project>.pages.dev` address. The header badge should read **AI ready**.

## Protect your quota
- Cloudflare -> Security -> WAF -> Rate limiting rules: limit `/api/gemini` (for example 20 requests per minute per IP).
- Google AI Studio / Cloud Console: restrict the key to the Generative Language API and set a quota or budget alert.
- Optional: environment variable `ALLOWED_ORIGINS` (comma separated) if you add a custom domain that is not the Pages address.

## Local test
```
npm i -g wrangler
echo GEMINI_API_KEY=your_key_here > .dev.vars     # never commit this file
wrangler pages dev .
```
Add `.dev.vars` to `.gitignore`.
