# Retroverse

Make something that feels old, and we'll send you something old.

Retroverse is a Hack Club YSWS (You Ship, We Ship) for teens. You build a project with an old-school vibe, ship it, and trade the hours you put in for real retro gear from the shop.

This repo is the landing page. It uses photos of real old hardware, big type and plain HTML, CSS and JS.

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
script.js    RSVP buttons and "pick one for me"
img/         photos of the hardware
favicon.svg  the orange R
og.png       preview image for when the link gets shared
references/  the moodboard we started from
```

## Before launch

- Paste the RSVP link into `RSVP_URL` at the top of `script.js`. All the RSVP buttons use it. Until then they say RSVPs aren't open yet.
- Replace the shop photos and names with the real items. The current ones are examples, not confirmed prizes.
- Add the start date to the "When does it start?" question.
- Once there's a real domain, change `og:image` in `index.html` to the full URL, otherwise most sites won't show the preview.

## Photo credits

Photos were resized, and some backgrounds cleaned or trimmed. The same credits are in the page footer, keep them there if you keep the photos.

| File | Photo | Credit | Licence |
| --- | --- | --- | --- |
| img/computer.jpg | [Commodore 64](https://www.flickr.com/photos/14829735@N00/52816405092) | dullhunk | Public domain mark |
| img/handheld.jpg | [Game Boy](https://www.rawpixel.com/image/6111533/photo-image-public-domain-vintage-technology) | rawpixel | CC0 |
| img/instant.jpg | [Polaroid camera](https://www.rawpixel.com/image/6113744/photo-image-polaroid-frame-public-domain) | rawpixel | CC0 |
| img/walkman.jpg | [Walkman](https://www.flickr.com/photos/40781985@N08/53387861781) | Norisa1 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| img/camera.jpg | [Kodak Pony 135](https://www.flickr.com/photos/7467877@N07/13625372544) | CapCase | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| img/floppy.jpg | [Floppy disk](https://www.flickr.com/photos/190213398@N06/51925161734) | 30pincom | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
