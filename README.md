# Biogas India

Biogas India is a static educational website about portable biogas plants. It explains the working principle, visible components, capacity classes, applications, and learning resources. It is not a shop.

The site is associated with [BioPower](https://biopower.co.in/).

## What this version includes

- A single-page homepage with the planned sections, navigation, and footer
- Responsive layout for desktop, tablet, and mobile
- Original illustrations of the portable plant form (white ribbed tank, green conical top, central pipe, inlet, and outlet)
- Interactive 3D models of the 1 m³, 2 m³, and 3 m³ plants, opened from the capacity cards or the Explore 3D section
- A video library with placeholders and reserved YouTube embed slots
- SEO files: title, description, canonical placeholder, Open Graph tags, `sitemap.xml`, and `robots.txt`

No backend, database, account system, or payment flow is included.

## Local preview

From the project root:

```bash
python3 -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.

A local server is required for the 3D models. Browsers block them when `index.html` is opened directly from disk.

## Canonical URL

The published hostname is not known until Cloudflare Pages is connected. These files currently use the placeholder:

`https://biogas-india.pages.dev/`

After the first deployment, replace that host in:

- `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`)
- `404.html` (`canonical`)
- `sitemap.xml`
- `robots.txt`

If a custom domain is connected later, use that domain instead.

## Cloudflare Pages

Do not treat this README as a deployment. The first connection and deploy should be done manually.

1. Sign in to the Cloudflare dashboard and open **Workers & Pages**.
2. Choose **Create** and connect the GitHub repository `nano-farm/biogas-india-website`.
3. Use these build settings:
   - **Framework preset:** None
   - **Build command:** leave blank
   - **Build output directory:** `/` (the project root)
   - **Root directory:** leave blank, or `/`
4. Save and deploy. Cloudflare Pages will publish the static files from `main`.
5. Later pushes to `main` on GitHub deploy automatically when the Pages project is connected to this repository.
6. To add a custom domain later, open the Pages project, choose **Custom domains**, and follow Cloudflare’s DNS instructions. Update the canonical URLs listed above after the domain is live.

No environment variables are required for this version.

This repository does not create Cloudflare resources, change DNS, or attach a domain.

## 3D models

- `js/model-viewer.js` connects the buttons, part list, and descriptions. It is small and loads with the page.
- `js/plant-viewer.js` draws the model. It loads with the Three.js bundle in `js/vendor/three/` only when a visitor opens a model.
- `assets/models/` holds the GLB files and `manifest.json`, which records which ones are published.

Visitors can rotate, zoom, reset the view, and highlight the six named parts. To replace a model, keep the file name and the part names listed in `assets/models/README.md`. Part descriptions are in the `PARTS` object in `js/model-viewer.js`.

The models are visual reconstructions. Do not present their dimensions as product specifications.

## Adding educational videos

Video entries live in `js/video-library.js`.

1. Upload the approved educational video to YouTube.
2. Set that entry’s `youtubeId` to the YouTube video ID only, not the full URL.
3. Keep unused entries empty so the placeholder remains.

The page embeds `https://www.youtube-nocookie.com/embed/<id>` only when an ID is present. Do not add unrelated videos.

Local video files can be stored in `assets/videos/` if a later version needs them.

## Project layout

```text
index.html
404.html
css/style.css
css/responsive.css
js/main.js
js/navigation.js
js/model-viewer.js
js/plant-viewer.js
js/video-library.js
js/vendor/three/
assets/images/
assets/icons/
assets/videos/
assets/models/
sitemap.xml
robots.txt
```
