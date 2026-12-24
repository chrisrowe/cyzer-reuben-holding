# Cyzer Reuben holding page

A coming soon page for Cyzer Reuben, a London estate agent. It is a pitch piece built from the Figma design for their full site, so it is set to `noindex`.

Live at https://cyzerreuben.chrisrowe.dev

## Working on it

The site is plain HTML, CSS and JavaScript in `site/`, with no build step. To run it locally:

```
python3 -m http.server 8000 --directory site
```

`./deploy.sh` publishes it to Cloudflare Pages.

## Hidden sections

Only the hero is showing. The menu, the intro section and the footer are still in `site/index.html`, switched off with the `hidden` attribute. To bring them back, remove those attributes and the `hero-only` class on `body`, then point "Keep in touch" at `#contact` again.

Those sections contain placeholders: a dummy phone number, social icons that don't link anywhere and a mailing list field that doesn't send or store anything.

## Fonts

Playfair Display and Poppins are the fonts in the design. The design also uses Beaufort Pro, which needs a paid licence, so this page uses Belleza in its place with figures from Quattrocento. All four are on Google Fonts under the SIL Open Font License.

The photography and the wordmark belong to their owners and are not covered by any open licence.
