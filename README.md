# OM Textiles website (blush-pink theme)

One page (`index.html`) on GitHub Pages. Products come from a Google Sheet,
so adding a design never means editing page code.

## Files
- `index.html` the whole site (header, collection, about, contact, photo popup)
- `style.css` colours and layout. The colours are at the top under `:root`.
- `catalog.js` reads the sheet and draws the products. No edits needed.
- `config.js` YOUR settings (sheet link, WhatsApp number, address). Keep your own copy.
- `products.csv` sample products, used only when no sheet link is set
- `shop.html` and `about.html` just forward old links to the new page
- `images/` product photos

`slideshow.js` is no longer used. You can delete it from GitHub.

## Optional lines for config.js
Your config.js already has SHEET_CSV_URL, WHATSAPP_NUMBER and SHOP_NAME. To show
your shop address and a map link, add these two lines (inside the braces, with
a comma after the line above them):

    ADDRESS: "Your full shop address, Surat, Gujarat",
    MAP_URL: "https://maps.app.goo.gl/your-map-link"

Without them the site shows "Surat, Gujarat" and no map link.

## Sheet columns (one row per design)
| Column | What to type |
|---|---|
| id | Unique code, e.g. S001 |
| name | Design name |
| category | Sarees, Lehengas, Kurtis... a new word becomes a new menu item automatically |
| price | A number, e.g. 1250 |
| fabric | Optional |
| colors | Separate with a semicolon: Red;Royal Blue;Green |
| photos | Photo file names or full links, separated by a semicolon |
| tag | Optional label, e.g. Bridal, Festival |
| available | yes or no (no shows "Sold out") |
| description | Optional. Put it in quotes if it has a comma |

The older starter-sheet columns also work: `color`, `stock`, `occasion`, `work`,
and `image1` to `image5` for photos.

## Photos
1. Resize each photo to about 800 pixels wide and under 300 KB first.
2. Name files simply, e.g. s001-front.jpg (no spaces).
3. Upload them into the `images` folder on GitHub (open the folder first, then Add file > Upload files).
4. Type the file names in the `photos` column, separated by a semicolon.
5. A design with 2 or more photos gets a "photos" badge. Tapping it opens the popup with big photo, arrows and thumbnails.
6. The big arch photo on the home page is the first photo of your newest design that has one.
Links from Google Drive will not work as photos. Use the images folder.

## Published sheet warning
A sheet published to the web is readable by anyone with the link. Keep cost
prices and supplier details out of that tab.
