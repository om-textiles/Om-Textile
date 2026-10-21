# OM Textiles catalog website

A responsive, blush-pink saree catalog inspired by the design reference. It includes search, category filters, sorting, product detail popups with multiple photos, and WhatsApp enquiries.

## Files
- `index.html` — page structure
- `style.css` — colors, layout, responsive design
- `script.js` — product catalog, search/filtering, product gallery
- `config.js` — store details and Google Sheets URL

## Important hosting note
GitHub Pages terms restrict using GitHub Pages as free hosting for an online business/e-commerce site. Before publishing this for a real retail business, review the current GitHub Pages terms. You can keep the source code on GitHub and deploy the same static site to a host whose terms permit commercial use.

## Connect Google Sheets

1. Create a Google Sheet with a tab named `Products`.
2. Put these exact column headers in row 1:

   `id | name | category | occasion | price | fabric | work | color | stock | description | image1 | image2 | image3 | image4 | image5`

   Use separate columns for each image URL. You can add `image6`, `image7`, etc. if needed.
3. Add one row per saree. Example:

   `SR001 | Banarasi Silk Saree | Banarasi | Wedding | 1499 | Silk blend | Zari work | Red | Available | Traditional saree | https://.../front.jpg | https://.../pallu.jpg | https://.../border.jpg`
4. In Google Sheets, use **File → Share → Publish to web**. Select the `Products` sheet/tab and choose **Comma-separated values (.csv)**, then publish.
5. Copy the published CSV URL and paste it into `sheetCsvUrl` in `config.js`.
6. Save and redeploy. The website will read the sheet and display its products. A published sheet is public: do not put private stock costs, supplier details, customer data, or other confidential information in it.
7. Test that the published CSV URL opens in a browser and that the image URLs are publicly viewable.

## Images
This starter expects each `image1`, `image2`, etc. cell to contain a public HTTPS image URL. Google Sheets is the product-data source, not the image storage service. For lots of product photos, use an image hosting service such as Cloudinary and paste the resulting public image URLs into the sheet. Use one unique product ID per saree and keep it consistent.

## Store configuration
Edit `config.js`:
- `whatsappNumber`: country code + number, digits only, e.g. `919876543210`
- `storeAddress`: your store address
- `mapUrl`: Google Maps URL for the shop
- `sheetCsvUrl`: published CSV URL

## Before launch
- Replace demo products with your actual catalog.
- Replace the hero photo with a licensed photo of your own product or a photo you have permission to use.
- Check every image URL, price, stock status, phone number, map link, and category.
- The demo product images are illustrative and should not be treated as your inventory.
- This is a catalog only; it does not process payments or orders automatically.
