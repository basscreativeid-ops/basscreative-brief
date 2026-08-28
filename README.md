# BassCreative Brief

A small client discovery portal for collecting project context before storyboard and production work starts.

It is built with Next.js and TypeScript, saves form progress in the browser, generates a PDF copy of each brief, and can send completed briefs by email through Resend.

![BassCreative Brief](docs/preview.png)

## What it includes

- Six short project-brief steps
- Required-field validation
- Conditional questions
- Local autosave
- File uploads with local persistence
- Review screen before submission
- PDF generation without the browser print dialog
- Email delivery through a server route
- WhatsApp fallback when email is unavailable
- Responsive desktop and mobile layout

## Tech

- Next.js App Router
- React
- TypeScript
- Plain CSS
- IndexedDB and `localStorage`
- Resend API

## Run it locally

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd basscreative-brief
```

If you downloaded the project as a ZIP, extract it and open the extracted folder in your terminal instead.

### 2. Install dependencies

```bash
npm install
```

### 3. Create your environment file

Copy `.env.example` to `.env.local`.

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Then edit `.env.local`:

```env
BRIEF_TO_EMAIL=you@example.com
BRIEF_FROM_EMAIL=BassCreative <brief@example.com>
RESEND_API_KEY=re_xxxxxxxxx
```

The email variables are optional during local development. If they are missing, the form still generates and downloads the PDF.

### WhatsApp contact

The public contact used by the completion CTA lives in `config/site.ts`:

```ts
contact: {
  whatsappNumber: "6287887240019",
  whatsappName: "Bass",
}
```

If you fork the project, replace those values with your own contact. You can also override them at deploy time with `NEXT_PUBLIC_WHATSAPP_NUMBER` and `NEXT_PUBLIC_WHATSAPP_NAME`.

Use international number format without `+`, spaces, or dashes. For an Indonesian number starting with `08`, replace the first `0` with `62`.

### 4. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 5. Check the project before pushing

```bash
npm run typecheck
npm run lint
npm run build
```

Or run all three:

```bash
npm run check
```

## Set up email delivery

Email delivery uses [Resend](https://resend.com/).

1. Create a Resend account.
2. Verify a sending domain in Resend.
3. Create an API key.
4. Set `RESEND_API_KEY` in `.env.local` and in your hosting provider.
5. Set `BRIEF_FROM_EMAIL` to an address on the verified sending domain.
6. Set `BRIEF_TO_EMAIL` to the inbox that should receive new briefs.

The API key is only read inside the server route. Do not prefix it with `NEXT_PUBLIC_` and do not commit `.env.local`.

## Push it to GitHub

Create an empty repository on GitHub, then run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

The included `.gitignore` excludes local environment files, build output, logs, and dependencies.

## Deploy on Netlify

### 1. Import the repository

In Netlify:

1. Choose **Add new project**.
2. Choose **Import an existing project**.
3. Connect GitHub.
4. Select this repository.
5. Let Netlify detect the Next.js project.

The repository includes `netlify.toml`, so the build command is already set to:

```text
npm run build
```

### 2. Add environment variables

Open the project's environment-variable settings in Netlify and add:

```text
BRIEF_TO_EMAIL
BRIEF_FROM_EMAIL
RESEND_API_KEY
```

The WhatsApp CTA already uses the public contact in `config/site.ts`. Only add `NEXT_PUBLIC_WHATSAPP_NUMBER` or `NEXT_PUBLIC_WHATSAPP_NAME` in Netlify if you want to override that config without editing the repository. Redeploy after changing a `NEXT_PUBLIC_` variable because those values are included at build time.

### 3. Add a custom domain

After the first deploy succeeds:

1. Open **Domain management** in Netlify.
2. Choose **Add a domain you already own**.
3. Enter the domain or subdomain you want to use, for example `brief.example.com`.
4. Netlify will show the DNS record it expects.
5. Open your domain provider's DNS manager.
6. Add the record exactly as Netlify shows it.
7. Wait for DNS verification and HTTPS provisioning to finish.

For a subdomain, this is commonly a CNAME record pointing to the Netlify hostname, but use the value Netlify gives you rather than guessing it.

## Updating the live site

Once Netlify is connected to GitHub, the normal workflow is:

```bash
git add .
git commit -m "Describe the change"
git push
```

Netlify will build and deploy the new commit automatically.

## Project structure

```text
app/
  api/brief-submit/route.ts
  globals.css
  layout.tsx
  page.tsx

config/
  site.ts

components/brief/
  steps/
  BriefApp.tsx
  ChoiceGroup.tsx
  Field.tsx
  FormControls.tsx
  ReferenceList.tsx
  ReviewScreen.tsx
  StepLayout.tsx
  SuccessScreen.tsx
  TagInput.tsx
  UploadField.tsx

hooks/
  use-brief-form.ts
  use-file-preview.ts

lib/brief/
  browser-storage.ts
  constants.ts
  format.ts
  pdf.ts
  submission.ts
  types.ts
  validation.ts
  whatsapp.ts
```

`BriefApp.tsx` handles the screen flow. Each form step lives in its own component. Validation, browser storage, PDF generation, submission, and WhatsApp handling are kept outside the UI components.

## Notes

Uploaded files are kept locally in IndexedDB while the brief is being filled out. Small attachments can be forwarded with the email submission; larger files are still listed in the generated brief instead of making the submission fail silently.

The UI uses Montserrat through `next/font/google`, so Next.js handles the font during the build.

## License

MIT. See [LICENSE](LICENSE).
