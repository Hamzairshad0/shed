# Tycon Engineering: demo website

A small website for Tycon Engineering SMC (Pvt) Ltd, Lahore and Islamabad. They do tensile and car parking shades, PEB and industrial sheds, office containers, razor wire and fencing, and gates and fabrication.

The site is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or serve the folder with any web server.

## What's in it

- Home page (`index.html`): hero slider, service cards, project gallery with filter and lightbox, FAQ, contact form.
- One page per service: `tensile-shades.html`, `office-containers.html`, `razor-wire-fencing.html`, `peb-industrial-sheds.html`, `gates-fabrication.html`. Their "Check your price" buttons open the home page calculator with that service picked (`./?calc=fence#calculator`).
- `projects.html` (full photo gallery), `about.html` and `contact.html`.
- Every page uses the same header and footer. If you change the menu or footer, change it in every `.html` file.
- Price calculator for 5 structure types. It draws a live blueprint and shows an estimate in PKR.
  - Rates live in `RATES` at the top of `js/main.js`. They are placeholders for the demo, not Tycon's real prices.
- "Send request" emails the enquiry through FormSubmit (formsubmit.co). The address is `MAIL_TO` in `js/main.js`; a new address must be activated from the first email it gets. "Send on WhatsApp" opens WhatsApp with the details filled in.

## Content sources

- Phone, address, hours and rating come from Tycon's Google Business Profile. Services come from their Facebook page.
- Project photos are Tycon's own Google Business Profile photos, loaded from Google's image server.
- The folding shed, pool shed, canopy, office container, fencing, gate and workshop photos are stock images from Pexels.
- The logo mark is a placeholder until the real logo file is added.
