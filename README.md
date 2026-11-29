# Retroverse

Make something that feels old, and we'll send you something old.

Retroverse is a Hack Club YSWS (You Ship, We Ship) for teens. You build a project with an old-school vibe, ship it, and trade the hours you put in for real retro gear from the shop.

This repo is the landing page. It's built to look like a real teenager's homepage from 1998: starry tiled background, WordArt title, a scrolling marquee, grey Windows 95 buttons, tables, an "under construction" sign and a guestbook (which is the RSVP). It only uses fonts that come with your computer, so there's nothing extra to load.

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
script.js    the idea button, checklist, visit counter and shop icons
favicon.svg  the little star icon
og.png       preview image for when the link gets shared
references/  the moodboard we started from
```

## Before launch

- Paste the RSVP link into `RSVP_URL` at the top of `script.js`. All the RSVP and "sign the guestbook" buttons use it. Until then they pop up a "not open yet" message.
- Swap the shop placeholders for the real items.
- Change "Soon!" in the FAQ to the actual start date.
- Once there's a real domain, change `og:image` in `index.html` to the full URL, otherwise most sites won't show the preview.

## Fun stuff in the page

- "Gimme an idea" drops a normal app into an old year, like "a to-do list on a pager".
- The "before you ship" checklist remembers what you've ticked.
- The visit counter only counts your own visits, it's saved in your browser.
- "Last updated" shows when the page file was last changed, the classic way.
