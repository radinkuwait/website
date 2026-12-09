# RADIN Kuwait website (multi-page)

Static site: no build step, no dependencies. Open index.html in a browser, or upload the
whole folder to any web host.

    index.html       Home: hero, journey numbers, product categories, story + brands teasers
    about.html       Story, founder, vision / mission, core values
    products.html    Filterable poster grid (?cat=electrical etc.), lightbox viewer
    brands.html      Own brands + marquee of brands offered
    companies.html   Retail network
    contact.html     Contact details with copy buttons
    css/styles.css   One stylesheet for all pages (cascade layers + table of contents)
    js/main.js       One script for all pages; each feature skips pages without its markup
    assets/img/      The 55 images that were embedded in the original file, extracted
    sitemap.xml, robots.txt

Header, footer and page-header markup are repeated in each HTML file. To change the nav,
edit the <header> block in all six files.

Fonts (Archivo, Allura) load from Google Fonts; the site falls back to system fonts offline.
Page-to-page fades use cross-document View Transitions (Chromium, Safari 18.2+); other
browsers navigate normally.
