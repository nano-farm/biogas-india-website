# Biogas India

Biogas India is a static educational website about portable biogas plants. It explains the working principle, visible components, capacity classes, applications, and learning resources. It is not a shop.

The site is associated with [BioPower](https://biopower.co.in/).

## What this version includes

- A single-page homepage with the planned sections, navigation, and footer
- Responsive layout for desktop, tablet, and mobile
- Original illustrations of the portable plant form (white ribbed tank, green conical top, central pipe, inlet, and outlet)
- Placeholders for the 1 m³, 2 m³, and 3 m³ interactive models
- A reserved 3D viewer area without inactive controls
- A video library with placeholders and reserved YouTube embed slots
- SEO files: title, description, canonical placeholder, Open Graph tags, `sitemap.xml`, and `robots.txt`

No backend, database, account system, or payment flow is included.

## Local preview

From the project root:

```bash
python3 -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.

A local server is required for the model-file checks. Opening `index.html` directly from disk can block those checks.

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

## Adding the 3D models

The reserved files are:

- `assets/models/plant-1m3.glb`
- `assets/models/plant-2m3.glb`
- `assets/models/plant-3m3.glb`

`assets/models/manifest.json` records whether each file is published. All three flags start as `false`, so the page does not request missing GLB files. If a flag is false, or the file is missing, the card and viewer keep the placeholder: “Interactive 3D model is being prepared.”

When a real GLB is added:

1. Copy the file to the matching path above.
2. Set the matching flag in `assets/models/manifest.json` to `true`.
3. Keep the `data-model` and `data-capacity` attributes on the capacity card and on `#model-viewer-root`.
4. Replace the temporary “model file found” branch in `mountFutureViewer()` with the chosen viewer, for example Three.js or `<model-viewer>`.
5. Load `plant-1m3.glb`, `plant-2m3.glb`, or `plant-3m3.glb` according to the selected capacity.

The planned viewer features are rotation, zoom, component highlighting, component selection, exploded view, and component descriptions. Add those controls only when they operate on a real model.

Do not commit empty or fake GLB files.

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
js/video-library.js
assets/images/
assets/icons/
assets/videos/
assets/models/
sitemap.xml
robots.txt
```
