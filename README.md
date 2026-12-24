# Aven Residences

Custom scripts and styles for the Aven Residences Webflow site.

## Structure

- `src/core` shared helpers
- `src/modules` one feature per module, each exporting an init function
- `src/entries` one bundle per page group, modules run in load order
- `dist` minified bundles served through jsDelivr
- `webflow` copies of the Global/Styles embeds

## Bundles

| Bundle | Where |
| --- | --- |
| `site-head` | site header |
| `site` | site footer, after GSAP and Lenis |
| `home-head`, `home` | Home |
| `residences` | Residences |
| `residence` | Residence template |
| `location` | Location |
| `amenities` | Amenities |
| `about` | About |
| `forms` | Contact, Book a viewing, Residence template, after intl-tel-input and flatpickr |

## Release

```sh
npm install
npm run format
npm run build
```

Commit and push, then register each changed bundle in Webflow as a hosted script pinned to the commit:

```
https://cdn.jsdelivr.net/gh/shcherbakii/aven-residences@<commit>/dist/<bundle>.js
```

with its SRI hash:

```sh
echo "sha384-$(openssl dgst -sha384 -binary dist/<bundle>.js | openssl base64 -A)"
```
