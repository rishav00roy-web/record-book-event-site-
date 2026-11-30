# Record Book of India: website

A three-page static site for Record Book of India (recordbookofindia.com).

- `index.html`: home, with the hero, category flip board, steps, WhatsApp channel QR and sponsor strip
- `records.html`: record categories, each with its own WhatsApp enquiry button
- `register.html`: registration form that opens WhatsApp with the details typed in, plus the FAQ

There is no build step. Upload the folder to any static host, or turn on GitHub Pages for the `main` branch.

## Before going live

- Paste the WhatsApp channel invite link into `CHANNEL_URL` at the top of `assets/js/site.js`. Phones then show a "Join channel" button; desktop keeps the QR code.
- Replace every `TODO` box on the home page (search the HTML for `TODO`) with real content: verification steps, a certificate photo, fees, past record holders and who runs the organisation.

Animations use GSAP and components from the Annnimate starter pack. The fonts are Barlow and Barlow Condensed (SIL Open Font License, see `assets/fonts/OFL.txt`).
