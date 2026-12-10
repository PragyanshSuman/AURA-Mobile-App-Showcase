<div align="center">

# Aura · Mobile App Showcase

**The showcase website for Aura, a native Android reading app for phones and tablets.**

Paper-real pages, a spoiler-safe Story Companion that uses no AI model, an offline dictionary,<br>
a 3D reading room with an owl librarian, encrypted sync and study groups — all shown on one page, with live demos you can try.

![Static site](https://img.shields.io/badge/static%20site-no%20build%20step-d4af6a?style=flat-square&labelColor=1a140e)
![No network requests](https://img.shields.io/badge/network%20requests-none-d4af6a?style=flat-square&labelColor=1a140e)
![WebGL2](https://img.shields.io/badge/reading%20room-WebGL2-d4af6a?style=flat-square&labelColor=1a140e)
![Android app](https://img.shields.io/badge/app-Android%20·%20Kotlin%20·%20Compose-d4af6a?style=flat-square&labelColor=1a140e)

[Run it](#run-it) · [What's on the page](#whats-on-the-page) · [Live demos](#live-demos) · [Reading room](#the-reading-room) · [Structure](#structure)

<br>

<img src="docs/media/hero.webp" alt="The top of the showcase: The reading engine that understands your book, beside a tablet and a phone showing Aura" width="100%">

</div>

<br>

## Run it

It's a static site with no build step and no dependencies. Open `index.html` directly, or serve the folder:

```sh
git clone https://github.com/PragyanshSuman/AURA-Mobile-App-Showcase.git
cd AURA-Mobile-App-Showcase
python -m http.server 8080
```

Then open **<http://localhost:8080>**. To publish it, upload the folder to any static host, such as GitHub Pages, Netlify or Cloudflare Pages. The site makes no network requests: the fonts and images are all in the repository.

<br>

## What's on the page

| Page | What it is |
|---|---|
| `index.html` | The tour: every part of the app, with real screenshots and interactive demos |
| `features.html` | The complete feature index, grouped and searchable |

<table>
<tr>
<td width="50%"><img src="docs/media/library.webp" alt="The library section: A library at night, walnut, lamplight, old gold"><br><sub><b>The library</b>: Home, Discover and shelves, with a quote for every day of the year</sub></td>
<td width="50%"><img src="docs/media/reading.webp" alt="The page section: Set like a printed book, turned like paper, with a two-page spread"><br><sub><b>The page</b>: set like a printed book, turned like paper</sub></td>
</tr>
<tr>
<td><img src="docs/media/gallery.webp" alt="A gallery of screenshots taken from the app on an Android tablet"><br><sub><b>Screens</b>: straight from the app, running on an Android tablet</sub></td>
<td><img src="docs/media/privacy.webp" alt="The privacy section: Everything stays on this device"><br><sub><b>Privacy</b>: local-first, no trackers, no language model</sub></td>
</tr>
</table>

<br>

## Live demos

Everything on the page runs in the browser with plain JavaScript.

<table>
<tr>
<td width="50%"><img src="docs/media/companion.webp" alt="The Story Companion demo on Pride and Prejudice, with a reading-position slider and the spoiler dial"><br><sub><b>Story Companion</b>: move "how far you've read" and watch the answers change. Recap, timeline, character map, Explain and Ask the book, limited to the pages you've read.</sub></td>
<td width="50%"><img src="docs/media/dictionary.webp" alt="The dictionary demo choosing the meaning of let that fits the sentence"><br><sub><b>Dictionary</b>: picks the sense that fits the sentence, with Webster's 1913 for older books</sub></td>
</tr>
<tr>
<td><img src="docs/media/librarian.webp" alt="The librarian demo: a barn owl that knows every page"><br><sub><b>The librarian</b>: ask in your own words, typos and all, and the owl finds it</sub></td>
<td><img src="docs/media/exam.webp" alt="The owl's exam: a fill-in-the-gap card made from a highlight"><br><sub><b>The owl's exam</b>: fill-in-the-gap cards from your own highlights, with Leitner boxes</sub></td>
</tr>
</table>

- **Type & layout:** six reading themes, four presets, size, spacing, fonts, justification, hyphenation, paper texture, bionic emphasis, focus mode, highlighting with undo, a ribbon bookmark and read-aloud with word-by-word sync.
- **Page curl:** drag to turn a page, with a spring that settles it.
- **The secret bookcase:** tap the crimson book.

<br>

## The reading room

<img src="docs/media/room-walk.webp" alt="Looking around the live 3D reading room: bookcases, a fireplace, an owl on its perch, red armchairs and a grandfather clock" width="100%">

The app's own 3D room, ported from its OpenGL ES 3.0 source to WebGL2 (`js/room3d.js`): HDR lighting, shadow maps, 4× MSAA, bloom, ray-marched light shafts, procedural textures, flickering lamps and fire, five kinds of weather, three times of day and synthesised sound.

Walk and look around, then touch the globe, clock, ladder, fire, drawers, owl, book spines or the lever that opens the secret bookcase. The room starts at your real time of day. Browsers without WebGL2 get a drawing of the room instead.

<br>

## On phones

<img src="docs/media/phones.webp" alt="The showcase on three phones: the top of the page, the page section and the Story Companion" width="100%">

<br>

## The feature index

<img src="docs/media/features.webp" alt="The feature index: Everything Aura does, in one place, with a search box and grouped lists" width="100%">

Every feature in the app, in 25 groups. Type to filter, for example "spoiler", "owl", "PDF" or "TalkBack".

<br>

## Structure

```text
index.html              the tour
features.html           the complete feature index
css/style.css           all styles
js/main.js              the page's demos
js/room3d.js            the live WebGL2 reading room
assets/fonts/           Cormorant Garamond and Inter (SIL OFL)
assets/licenses/        font licences
assets/img/screens/     screenshots from the app
assets/img/room.svg     the reading-room drawing (shown while loading, and without WebGL2)
assets/img/favicon.svg
docs/media/             the screenshots and animation in this README
```

**Branches.** `main` is the published version. New work happens on `dev` and is merged into `main` when it's ready.

**Related:** [Aura for the web](https://github.com/PragyanshSuman/Aura), the full web version of the app.

<br>

## Credits

Fonts: Cormorant Garamond and Inter, under the SIL Open Font License (see `assets/licenses`). Quoted book text is from public-domain Project Gutenberg editions.

<div align="center">
<br>
<sub>Made for readers by <a href="https://github.com/PragyanshSuman">PragyanshSuman</a>.</sub>
</div>
