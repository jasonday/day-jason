# Jason by Day

A static blog built with [Eleventy](https://www.11ty.dev/) and edited with [Sveltia CMS](https://sveltiacms.app/).

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install once, first. |
| `npm start` | Run the real site at `http://localhost:8080`. |
| `npm run build` | Test the color engine, then build the site into `dist/`. |

## Page color

Any post, project or page can set one color:

```yaml
color: "#ff7a4d"
```

That color becomes the background exactly as given. `lib/palette.js` works out everything else as darker and lighter shades of the same hue, stepping each text shade until it measurably passes contrast:

- Body text aims for 7:1 and never falls below 4.5:1. Mid-toned colors cannot reach 7:1 with any text color, even black or white.
- Quiet text is at least 4.5:1, and meaningful lines at least 3:1.
- Text on the pale and dark panels is at least 7:1.

`npm test` checks every pairing for 5,832 colors sampled across sRGB. A value that is not a hex color stops the build. Pages with no color use the site color.

Main images are printed in the page color. Images inside the text keep their own colors, because charts and screenshots can depend on them.

## Black and white

The button in the header lets readers switch the whole site to black on white. Their choice is kept in a first-party cookie named `mono` for one year, and removed when they switch back. Images inside the text keep their own colors. Without JavaScript the button is not shown.

## SVG artwork in the page color

Add an SVG like any other image, with a description. If the file uses `currentColor`, it is drawn in the page's text color:

```svg
<path fill="currentColor" d="..."/>
<path stroke="currentColor" fill="none" d="..."/>
```

For other shades of the same page color, add a class next to `currentColor`:

| Class | Shade |
| --- | --- |
| none | The text color |
| `page-soft` | A quieter version of the text color |
| `page-light` | The pale panel color |
| `page-dark` | The darkest shade |

```svg
<path class="page-light" fill="currentColor" d="..."/>
```

Mid-toned and dark pages have light text, so the default color is light there too. SVGs without `currentColor` keep their own colors.

## External links

Links to other sites inside posts, projects and pages open in a new tab, with an icon and a note for screen readers. This happens at build time, so just add the link as usual. To leave one alone, write it as HTML with `class="no-indicator"`.

## Editing with the CMS

The editor is at `/admin/`.

- **On this computer:** run `npm start`, open `http://localhost:8080/admin/index.html` in Chrome or Edge, choose "Work with Local Repository", and pick this folder. No account setup is needed. Changes are saved as files for you to commit.
- **On the live site:** choose "Sign In with Token" and use a GitHub token with read and write access to this repository's contents. For a normal GitHub sign-in button, set up an [OAuth client](https://sveltiacms.app/en/docs/backends/github) and add its `base_url` to `src/admin/config.yml`.
- **Just looking:** add `?demo` to the address to try an empty editor that saves nothing to the repository.

## Hosting

Any static host works: build command `npm run build`, output folder `dist`, Node 22 or later. `src/_headers` is read by Netlify and Cloudflare Pages.
