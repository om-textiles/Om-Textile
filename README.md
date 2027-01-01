# OM Textiles website

Plain HTML/CSS/JS on GitHub Pages. Products come from a spreadsheet, so adding
a design never means editing page code.

## Files
- `index.html` home, `shop.html` all products (category buttons + search), `about.html` address and phone
- `products.csv` the sample product list (used until you connect a Google Sheet)
- `config.js` the only settings file: sheet link and WhatsApp number
- `catalog.js`, `slideshow.js`, `style.css` the engine and styling. No edits needed.
- `images/` product photos (see below)

You can delete the old `sarees.html` and `lehengas.html` from GitHub. Nothing links to them now.

## Product sheet columns (one row per design)
| Column | What to type |
|---|---|
| id | A unique code, e.g. S001, K014 |
| name | Design name |
| category | Sarees, Lehengas, Kurtis... A new word here becomes a new category button automatically |
| price | A number, e.g. 1250 (the ₹ sign is added for you) |
| fabric | Optional |
| colors | Separate with a semicolon: Red;Royal Blue;Green |
| photos | File names separated by a semicolon: s001-red.jpg;s001-blue.jpg. Leave empty for a colour placeholder |
| tag | Optional small label, e.g. Bridal, Daily Wear |
| available | yes or no (no shows "Sold out") |
| description | Optional, one or two lines. Put it in quotes if it has a comma |

## Connect a Google Sheet (do this once)
1. Go to sheets.google.com, create a blank sheet, then File > Import > Upload `products.csv` > "Replace spreadsheet".
2. File > Share > Publish to web. Pick the products tab (not "Entire document"), choose "Comma-separated values (.csv)", click Publish, copy the link.
3. Open `config.js` on GitHub, paste the link between the quotes of SHEET_CSV_URL, commit.
4. From then on: add or edit a row in the sheet, and the site updates within a few minutes.

Warning: a published sheet is readable by anyone with the link. Keep cost prices, supplier names and stock counts in a different tab or file, never in the published tab.

## Photos
1. Resize each photo to about 800 pixels wide and under 300 KB before uploading. Hundreds of large photos will make the site slow.
2. Name files simply: s001-red.jpg (no spaces).
3. Upload them into the `images` folder on GitHub (open the folder first, then Add file > Upload files).
4. Type the file names in the `photos` column.

## WhatsApp button
Put your number in `config.js` (digits only, with country code, e.g. 919876543210). Each available product then shows an "Enquire on WhatsApp" button with the product name filled in.

## Rename the brand later
Search all `.html` files and `config.js` for "OM Textiles" and replace.
