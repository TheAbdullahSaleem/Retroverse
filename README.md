# Retroverse

Make something that feels old, and we'll send you something old.

Retroverse is a Hack Club YSWS (You Ship, We Ship) for teens. You build a project with an old-school vibe, ship it, and trade the hours you put in for real retro gear from the shop.

This repo is the landing page. It's designed like the owner's manual for an old computer, the kind you'd find in a box in your parents' garage, with someone's pen notes in the margins.

## What counts as retro?

Anything that feels like it's from the '70s to around 2000. Some ideas:

- a text adventure
- a dial-up BBS with ASCII art menus
- a black and white paint app
- a chiptune tracker
- a fake Windows 3.1 in the browser
- a virtual pet
- a GeoCities-style homepage
- hardware, like a macropad with a rotary dial or a speaker in a cassette case

It doesn't need to run on an old computer. It just needs to feel old.

## How it works

1. Build something and keep [Hackatime](https://hackatime.hackclub.com) running while you code.
2. Ship it: code on GitHub, a demo link, and a README.
3. Once it's approved, your hours turn into tapes. Spend them in the shop.

Open to anyone 13 to 18, and it's free.

## Running it locally

No build step, it's just HTML, CSS and JS. Clone the repo and open `index.html`, or run:

```
npx serve .
```

## Files

```
index.html   the page
styles.css   styling
script.js    the terminal, idea button, checklist, menu and pixel icons
favicon.svg  the little red-square logo
og.png       preview image for when the link gets shared
references/  the moodboard we started from
```

## Before launch

- Paste the RSVP link into `RSVP_URL` at the top of `script.js`. All the RSVP buttons use it.
- Swap the shop placeholders for the real items.
- Change "Soon!" in the FAQ to the actual start date.
- Once there's a real domain, change `og:image` in `index.html` to the full URL, otherwise most sites won't show the preview.

## Fun stuff hidden in the page

- Click the computer at the top and type `help`.
- The buttons under it switch the screen between green, amber and white.
- The "before you ship" checklist remembers what you've ticked.
- Sound is off by default. Turn it on from the top bar if you want clicks and beeps.
