# Retroverse

Build something retro, get something retro.

Retroverse is a Hack Club YSWS (You Ship, We Ship). You make a project that feels like it fell out of another decade, ship it, and trade the hours you put in for real retro gear from the shop.

This repo is the landing page.

## What counts as retro?

Pretty much anything from the '70s through Y2K, in spirit:

- a pixel game with a tiny colour palette
- a text adventure or a BBS you can dial into
- a GeoCities-style homepage with a guestbook and a hit counter
- a chiptune synth or drum machine
- a fake desktop OS in the browser
- hardware with old soul: macropads, handhelds, a speaker in a cassette shell

It doesn't have to use old tech. It just has to feel old.

## How it works

1. **Build** something retro and track your time with [Hackatime](https://hackatime.hackclub.com).
2. **Ship** it with a demo link and the code open source on GitHub.
3. **Shop**: your approved hours turn into tapes, which you can spend in the shop.

Open to teens aged 13 to 18. It's free.

## Running it locally

There's no build step. It's plain HTML, CSS and JS.

```
git clone <this repo>
cd Retroverse
```

Then open `index.html` in a browser. If you'd rather use a local server:

```
npx serve .
```

## Files

```
index.html   the whole page
styles.css   all the styling
script.js    boot screen, sounds, idea machine, stickers, pixel icons
favicon.svg  the little "h" tile
references/  the moodboard the design started from
```

## Things to update before launch

- **RSVP link**: paste it into `RSVP_URL` at the top of `script.js`. Every RSVP button on the page uses it.
- **Shop**: the items are teaser categories marked "Soon" with `??? tapes` prices. Swap in the real catalogue when it's ready.
- **Dates**: the FAQ says "Soon™" for now.

## Little extras

- The boot screen plays once per visit. Press any key to skip it.
- Buttons, cartridges and the FAQ make little square-wave bleeps. The SND checkbox in the menu bar turns them off.
- The CRT checkbox adds scanlines and a bit of flicker.
- The stickers next to the computer can be dragged around.
- Click a cartridge to blow the dust off it.
- "Insert coin" takes a normal modern app and drops it into an old era, like "a to-do list on a pager that only shows numbers".
- The visit counter in the footer only counts your own visits, stored in your browser.
- Try the Konami code.

Made by teenagers, for teenagers, with [Hack Club](https://hackclub.com). Be kind, rewind.
