# Petina Natural Products — Website Demo

Front-end only (HTML / CSS / JS) site for Petina Natural Products. No backend: the cart is saved in the browser and orders are sent to WhatsApp.

## Pages

- `index.html` — landing page: hero, featured carousel, trending showcase (best sellers / on sale / sold out), brands, pheromone set, shop preview, story, reviews, FAQ & contact
- `shop.html` — full catalogue with filters: search, category, brand, price range, deals, rating, in-stock, sorting, active filter chips, grid density and "load more"

Shop filters are kept in the URL, so links can open the shop pre-filtered, e.g.
`shop.html?cat=perfume`, `shop.html?brand=Petina`, `shop.html?deal=sale&sort=price-asc`.

## Files

- `common.js` — shared by both pages: product data (`PRODUCTS`, `BRANDS`), product cards, cart sidebar with WhatsApp checkout, quick view, header
- `home.js` — landing page only
- `shop.js` — shop page filters
- `styles.css` — all styles

Edit products, prices and the WhatsApp number at the top of `common.js`.

Open `index.html` in a browser to run it. Product images are Unsplash stock photos for demo purposes; prices, descriptions and reviews are placeholders.
