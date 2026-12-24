# Cyzer Reuben holding page

A coming soon page for Cyzer Reuben, a London estate agent. It is a pitch piece built from the Figma design for their full site, so it is set to `noindex`.

Live at https://cyzerreuben.chrisrowe.dev

## Working on it

The site is plain HTML, CSS and JavaScript in `site/`, with no build step. To run it locally:

```
python3 -m http.server 8000 --directory site
```

`./deploy.sh` publishes it to Cloudflare Pages.

## Placeholders

The phone number is the dummy one from the design, and the WhatsApp, Instagram and LinkedIn icons don't link anywhere yet. The mailing list field checks the address and shows a thank you message, but nothing is sent or stored.

## Fonts

Playfair Display and Poppins are the fonts in the design. The design also uses Beaufort Pro, which needs a paid licence, so this page uses Belleza in its place with figures from Quattrocento. All four are on Google Fonts under the SIL Open Font License.

The photography and the wordmark belong to their owners and are not covered by any open licence.
