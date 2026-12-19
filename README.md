# Jashwanth Gowda BS

GitHub Pages project URL: https://jashwanth2000.github.io/JashwanthSite/

Open `index.html` directly or serve the directory with `python -m http.server 5174 --bind 127.0.0.1`. No build or package installation is required. Assets and links use relative paths so the same files work at the root of a domain or in a GitHub Pages project.

## Bird movement

Set `FOLLOW_POINTER` near the top of [scripts/flock.js](scripts/flock.js) and reload the page.

- `const FOLLOW_POINTER = false;` keeps the independent flight and waves without tracking the pointer. This is the default.
- `const FOLLOW_POINTER = true;` lets the flock drift toward the mouse, pen or touch position, then ease back after inactivity.

Both settings keep the pause and play button, respect reduced motion and suspend animation when the hero is offscreen.

## Add experience

Edit the `roles` array in [scripts/experience.js](scripts/experience.js). Add one object for each role, newest first. Replace the sample text below with your details.

```js
const roles = [
  {
    title: "Job title",
    company: "Organization",
    period: "Month Year – Present",
    description: "What you built and how it helped.",
  },
];
```

The section and its navigation link appear together when the array has entries. Leave the array empty to hide both. The renderer treats each value as plain text.

## Extend the page

- Edit profile text and contact links in [index.html](index.html). Update both email links if the address changes.
- To add a section, place a `section` with a unique ID, an `h2` and a content container inside `.profile`. Add an anchor with the same fragment to `#links` in page order. [Navigation](scripts/navigation.js) picks up visible links automatically.
- [Main styles](styles/main.css) define the color palette, type, navigation and section layout. [Hero styles](styles/hero.css) cover the opening landscape and controls.
- [Flock animation](scripts/flock.js) owns the canvas and motion control. It starts paused for reduced motion and stops drawing when the hero is offscreen. Removing the script leaves a static landscape.
- Local font licenses are in [assets/fonts](assets/fonts).

## Quick checks

Check the menu and anchors at desktop and phone widths. Move the pointer over the sky, pause the birds, then resume. With reduced motion enabled, check that the birds stay still until played. After adding a role, visit `#experience` and check its heading and active link.
