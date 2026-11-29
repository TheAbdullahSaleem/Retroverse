# Retroverse

Build something retro, get something retro.

Retroverse is a Hack Club YSWS (You Ship, We Ship). You make something that feels like it's from another decade, ship it, and get retro gear for it.

- RSVP: https://rsvp.soon.it/retroverse/
- Slack channel: https://hackclub.enterprise.slack.com/archives/C0CMKPA6G2D

## The page

It's dressed up as an old one-bit desktop: black screen edge, grey menu bar, striped windows, and photos dithered down to pure black and white. The mascot is a little pixel-art computer that has just picked up the phone: its pupils follow your mouse (or your last tap) and it blinks now and then, unless your device asks for reduced motion. There's a dark mode too: it follows your device until you press the half-filled circle in the menu bar, then remembers what you picked.

Plain HTML, CSS and a little JavaScript. No build step and no backend. Open `index.html`, or run:

```
npx serve .
```

## Files

```
index.html    the whole page, mascot and pixel icons included
styles.css    styling
script.js     the two links, light and dark, the menu clock, the ideas window, the mascot's eyes
img/*.png     dithered pictures the page shows
img/*.jpg     the photos they were made from
favicon.svg   the mascot's face, 16 by 16
favicon.png, apple-touch-icon.png   the same face for browsers and home screens that want a PNG
og.png        preview image for when the link gets shared
references/   what we took inspiration from
```

To change a link, edit `RSVP_URL` or `SLACK_URL` at the top of `script.js`. `index.html` has the same addresses for people browsing without JavaScript, so update those too.

## If you change the dotted background

The dots are one pixel wide, so they flicker badly if they scroll. That is why they are a separate layer held still behind the page (`main::before` in `styles.css`) and not an ordinary background.

## Before launch

- Click RSVP and the Slack link once each and check they open what you expect.
- Check the FAQ answers about age and cost against the official rules.
- Swap the shop examples for the real items. They are not confirmed prizes.
- Add the start date to "When does it start?".
- Once there's a real domain, change `og:image` in `index.html` to the full URL, otherwise most sites won't show the preview.

## Photo credits

The photos were cut out from their backgrounds and converted to black and white with Atkinson dithering. The same credits are in the page footer; keep them there if you keep the pictures.

| Files | Photo | Credit | Licence |
| --- | --- | --- | --- |
| img/computer | [Commodore 64](https://www.flickr.com/photos/14829735@N00/52816405092) | dullhunk | Public domain mark |
| img/handheld | [Game Boy](https://www.rawpixel.com/image/6111533/photo-image-public-domain-vintage-technology) | rawpixel | CC0 |
| img/instant | [Polaroid camera](https://www.rawpixel.com/image/6113744/photo-image-polaroid-frame-public-domain) | rawpixel | CC0 |
| img/walkman | [Walkman](https://www.flickr.com/photos/40781985@N08/53387861781) | Norisa1 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| img/camera | [Kodak Pony 135](https://www.flickr.com/photos/7467877@N07/13625372544) | CapCase | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| img/floppy.jpg (not on the page now) | [Floppy disk](https://www.flickr.com/photos/190213398@N06/51925161734) | 30pincom | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
