# LedgerByte Web

Finance website for ledgerbyte.io. Technology services belong on ledgerbyte.co.

## Website Updates

Use [Noone9029/ledgerbyte-site](https://github.com/Noone9029/ledgerbyte-site) for
all `ledgerbyte.io` website updates. Start a separate branch from the latest
`main`, make and verify the requested changes, and push that branch to this same
repository. Open a pull request against `main` for Ahmad to review and approve
the merge. Preparing an update does not include merging or a production deploy.

Include the affected routes, verification results, any configuration changes,
and screenshots when the appearance changes. See `AGENTS.md` for the standing
workflow and repository guidelines.

## Local Development

```powershell
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Verification

Create a preview build before running the browser or SEO suites. Next.js
evaluates response headers and static metadata at build time; setting preview
variables only when starting the test server does not update that build.
Stop any existing local test server first so Playwright serves the new build.

```powershell
npm run build:preview
npm run test:content
npm run test:visuals
npm run test:analytics
npm run test:aeo
npm run test:seo
npm run test:seo:preview
npm run test:e2e
npm run lint
```

`npm test` runs the content and artwork checks, creates a preview build, then
runs the browser suite. Use `npm run build` for a build with the deployment's
own environment settings.

`test:content` verifies visible marketing copy against the immutable provenance
subset in `content-source/ledgerbyte-site-archive-v2`. Playwright covers all
public routes at desktop, tablet, and mobile sizes, plus accessibility,
reduced-motion, JavaScript-disabled rendering, redirects, menus, service links,
FAQs, and contact states.

## Contact Delivery

The contact form validates each enquiry server-side and submits it by email
through Resend. It reports acceptance only after Resend returns an enquiry ID;
provider acceptance does not confirm inbox delivery. If sending fails or email
delivery is unavailable, the form keeps the visitor's entered details.

Configure Resend to enable email form delivery:

```dotenv
RESEND_API_KEY=
CONTACT_FROM_EMAIL="LedgerByte Website <website@your-verified-domain>"
CONTACT_TO_EMAIL=info@ledgerbyte.io
```

WhatsApp is a separate action chosen by the visitor. Contact-page WhatsApp links
carry the selected service and recognized market, without copying the form's
personal fields or message. The visitor reviews and sends the draft inside
WhatsApp. Direct email, phone, and WhatsApp links work without Resend credentials.
Never commit production values.

Set `CONTACT_EMAIL_DISABLED=true` for automated checks so they cannot send real
email enquiries. The Playwright web-server configuration sets this by default.

## Search and Analytics

SEO metadata, canonical paths, target intent, and modification dates are
centralized in `src/content/seo.json`. Production uses
`https://ledgerbyte.io`; Vercel previews are `noindex`, while permanent
redirects preserve legacy URLs for current finance services. Retired technology URLs return 404.

Google Analytics is optional:

```dotenv
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
GOOGLE_SITE_VERIFICATION=google-verification-token
```

The implementation records contact channel clicks, consultation CTA clicks,
form starts, and successful leads. It does not send visitor-entered personal
information to analytics. See `docs/SEO-OPERATIONS.md` for the domain cutover,
Search Console, profile consistency, and ongoing content checklist.
