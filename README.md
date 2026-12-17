# plutos-operating-system.github.io

The website for [Plutos OS](https://github.com/plutos-operating-system/plutos-os), served at **https://plutos-operating-system.github.io/**.

It is plain HTML, CSS and JavaScript with no build step. GitHub Pages publishes the `main` branch as it is.

| File | What it is |
|---|---|
| `index.html` | The landing page |
| `ask.html` | What you can ask Plutos, and what it can't do yet |
| `how.html` | How the Plutos Agent Protocol works, with a small invoice to try |
| `build.html` | How to make an app for Plutos |
| `install.html`, `roadmap.html` | Installing, and what comes next |
| `blog/` | The posts, and `feed.xml` for the ones with a date |
| `assets/site.css` | Styles. The colours are the Plutos blue look's, each named after its job |
| `assets/site.js` | The "say yes" example, the invoice, the copy buttons, and links to the old one-page site |
| `assets/fonts/` | Unbounded, Inter and IBM Plex Mono (SIL Open Font License), self-hosted so the pages make no third-party requests |
| `assets/brand/` | Logo, icons and the share image, from `brand/` in plutos-os |

Every example runs only in the visitor's browser. Nothing is sent anywhere.

The top and bottom of each page are written out in every file, so change them in all of them.

The apt repository stays at `https://plutos-operating-system.github.io/plutos-os/`, published by the plutos-os release workflow. This site never touches it.

## Adding a post

Copy a post in `blog/`, and add it to `blog/index.html`. When it has a date, take out its `noindex` line and add it to `blog/feed.xml`.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Wording rules

Same as `marketing/README.md` in plutos-os: no "world's first" claims, never promise "no malware", and label design targets as targets. The pages say plainly which parts exist today.

## License

[Apache-2.0](LICENSE). The fonts are under the SIL Open Font License 1.1.
