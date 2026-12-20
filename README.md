Here is the updated `README.md` with your repository URL and GitHub Pages configuration filled in:

```markdown
# RADIN Kuwait — Corporate Website

Static single-page corporate website for **RADIN Wholesale & Retail Trading Company W.L.L.** (Est. 2016), Kuwait's supplier of plumbing, sanitary, electrical, hardware, safety, tools, and garden products.

* **Live Site:** [https://www.radinkuwait.com/](https://www.radinkuwait.com/)
* **Repository:** [https://github.com/radinkuwait/website](https://github.com/radinkuwait/website)

## Featured Brands

* **RYDOX**
* **SAHAND**
* **WALLES**
* **WERKLAND**

## Features

* **Animated SVG Intro Screen (`#radin-intro`):** Stroke-draw and fill logo animation with a **Skip intro** button, automatically disabled when `prefers-reduced-motion` is enabled.
* **Sticky Navigation Bar:** Brand logo, smooth-scrolling section links (`About`, `Products`, `Brands`, `Group companies`, `Contact`), and a **Business enquiries** CTA button.
* **Hero Carousel (`#home`):** Full-width multi-slide banner with blurred background photography, gradient overlays, dot/arrow controls, and a 4-column category switcher covering Plumbing & Sanitary, Electrical & Cables, Hardware & Tools, and an additional slide.
* **Company Overview (`#about`):** Company story, founder highlight, purpose (mission/vision) cards, core values grid, and a 5-step journey timeline.
* **Product Categories & Showcase (`#products`, `#showcase`):** Responsive category cards and a horizontally scrollable, snap-aligned product showcase carousel with category filters.
* **Brands Section (`#brands`):** 4-column showcase for own brands alongside partner and offered brand listings.
* **Group Companies & Contact (`#companies`, `#contact`):** Dark-themed group overview section and footer.
* **SEO & Social Metadata:**
  * Canonical URL (`https://www.radinkuwait.com/`)
  * Open Graph tags (`og:type`, `og:title`, `og:description`, `og:url`)
  * Schema.org `Organization` JSON-LD structured data listing company details, country (`KW`), and core brands.
* **Responsive & Accessible Styling:** Mobile-first CSS grid/flexbox layouts with breakpoints at `850px`, `800px`, `760px`, `750px`, `700px`, `650px`, `550px`, and `480px`.

## Tech Stack

* **HTML5** (single-file architecture)
* **CSS3** (embedded styles, CSS custom properties, Flexbox/Grid, keyframe animations)
* **Assets:** Inline SVG logo and base64-encoded PNG/JPEG imagery
* **Typography:** [Allura](https://fonts.google.com/specimen/Allura) via Google Fonts with `Arial, Helvetica, sans-serif` fallbacks

## Project Structure

```text
website/
├── index.html   # Complete self-contained website (HTML, CSS, inline assets)
└── README.md    # Project documentation
```

## Getting Started

No build step or package manager is required.

1. Clone the repository:
   ```bash
   git clone [https://github.com/radinkuwait/website.git](https://github.com/radinkuwait/website.git)
   cd website
   ```
2. Open `index.html` directly in any modern web browser, or serve it locally:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

## Deployment

This site is hosted via **GitHub Pages** from the `main` branch (`/ (root)`) and mapped to the custom domain `radinkuwait.com` (via GoDaddy DNS).

To publish updates:
```bash
git add index.html README.md
git commit -m "Update website"
git push origin main
```

## Notes

* Because all images are base64-encoded inline, `index.html` has a larger file size than a typical asset-separated site; consider extracting images into an `assets/` folder later if you want browser-level image caching.

```
