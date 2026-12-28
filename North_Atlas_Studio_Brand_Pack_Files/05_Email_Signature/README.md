# North Atlas Studio Email Signature

Created: 2026-07-14

Files:

- `email-signature.html` - styled signature for Gmail or other HTML-capable email clients.
- `email-signature-with-banner.html` - banner-style signature option.
- `email-signature.txt` - plain-text fallback for cold outreach or clients that strip HTML.
- `email-signature-banner.svg` - small branded banner, 600x150, for places where a banner is useful.
- `email-signature-banner.png` - PNG export of the small banner, safer for email clients than SVG.

The HTML signature uses the PNG logo on the live site, because Gmail does not show SVG images:

`https://www.northatlasstudio.com/assets/site/icon-512.png`

Keep that file on the site, or the logo disappears from sent emails.

The small banner is intentionally separate from the default signature. Use it sparingly; cold outreach
usually performs better with the lighter text-and-mark signature.

Important: the banner HTML uses a local image path (`email-signature-banner.png`). For Gmail or another
email client, upload/insert the PNG directly or host it at a public URL and replace the image source.

Brand slogan:

`Find out where you’re losing customers and time.`

Brand service line:

`AI consulting · Implementation · Training · Websites`
