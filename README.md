# Aura — website

The showcase site for **Aura**, a native Android reading app for phones and tablets: paper-real pages, a spoiler-safe Story Companion that uses no AI model, an offline dictionary, a 3D reading room with an owl librarian, encrypted sync and study groups.

## Pages

| File | What it is |
|---|---|
| `index.html` | The tour: every part of the app, with real screenshots and interactive demos |
| `features.html` | The complete, searchable feature index |

## Interactive demos

Everything runs in the browser with plain JavaScript (`js/main.js`) and has no dependencies:

- **Type & layout:** six reading themes, four presets, size, spacing, fonts, justification, hyphenation, paper texture, bionic emphasis, focus mode, highlight with undo, ribbon bookmark and read-aloud word sync
- **Page curl:** drag to turn a page, with spring settling
- **Story Companion:** a reading-position slider, the spoiler dial, recap, timeline, character map, Explain, and Ask the book (BM25 limited to pages you've read, with honest refusals)
- **Dictionary:** sense chosen from context, with Webster's 1913 senses
- **Reading room:** time of day and weather on an illustrated room
- **The secret bookcase**, **the librarian** (fuzzy search) and **the owl's exam** (Leitner boxes)

## Run locally

It is a static site with no build step. Open `index.html`, or serve the folder:

```sh
python -m http.server 8080
# then open http://localhost:8080
```

## Deploy

Upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages…). The site makes no network requests: fonts and images are all local.

## Structure

```
index.html, features.html
css/style.css
js/main.js
assets/fonts/          Cormorant Garamond, Inter (SIL OFL)
assets/licenses/       font licences
assets/img/screens/    screenshots from the app
assets/img/room.svg    reading-room illustration
assets/img/favicon.svg
```

## Credits

Fonts: Cormorant Garamond and Inter, under the SIL Open Font License (see `assets/licenses`). Quoted book text is from public-domain Project Gutenberg editions.
