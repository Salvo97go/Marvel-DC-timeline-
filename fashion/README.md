# Fashion Longbox

Longbox for fashion magazines. It's a separate site from the comic Longbox and doesn't load any of its files.

Open `fashion/index.html` in a browser. It has no build step.

## Views

- **Timeline:** one lane per magazine from its first issue to today. Editors sit under each lane and key issues are placed by date.
- **Hunt:** pick a magazine to get every year back to its founding, with one column per seasonal issue. Tap a square to mark it want, hunting or have, and to note the cover, photographer, price, where you found it, and anything else. Each issue has search links to eBay, Etsy, AbeBooks and Google Images.
- **Covers:** key issues plus everything you've marked.
- **Magazines:** each title with its editors and how many issues you own and want.

## Seasons

| Season | Issue |
|---|---|
| Spring | March |
| Easter | April |
| Summer | June, July or August |
| Fall | September |
| Christmas | December, or a Dec/Jan issue |

## Data

`data.js` lists the magazines, their editors and key issues. It only includes facts we're confident about and leaves the rest blank to fill in while hunting.

Your tracking is saved in this browser. Use **Export my list** and **Import** to move it to another device.

## Covers

Each issue shows the first cover it finds, in this order:

1. **Your photo.** Tap an issue, then "Add your photo of the cover." On a phone, that can mean taking a picture of your copy. Photos are shrunk and kept in this browser. Export includes them.
2. **A cover image link** you paste in.
3. **Internet Archive scans.** These are 3,452 public-domain microfilm scans: Vogue from 1892 to 1930 and Harper's Bazaar from 1867 to 1929. When a season has several issues (Vogue was weekly back then), the drawer lets you pick which cover to use. Turn them off with "Archive covers."
4. A drawn masthead card when there's no image.

Run `node fashion/tools/fetch-scans.mjs` to refresh the scan list (`scans.js`). It lists the Internet Archive's "Serials in Microfilm" runs.
