# Riry-s-Fine-Closet
### Riry's Fine Closet

- A small online boutique for hand-picked clothing and accessories. Visitors browse a clothes rail, filter and sort the closet, save pieces they like, fill a bag, and send the order to Riry on WhatsApp. It is plain HTML, CSS and JavaScript, so there is nothing to install and no server to run.

### Features
Hanging category tags in the hero that filter the shop (Dresses, Tops, Bottoms, Outerwear, Accessories)
Filter chips and sorting by featured, price (low to high or high to low) and name
Saved pieces: tap the heart on a card, then use "Saved" in the header to see only those
Shopping bag with quantity controls and a running total
WhatsApp checkout: the bag becomes a ready-to-send message to Riry
Remembers visitors: the bag and saved pieces are kept in the browser between visits
Accessible and responsive: works on phones, supports keyboard use, visible focus, a skip link, and reduced motion
Project structure
- Riry-s-Fine-Closet/
├── README.md    # This file
├── Riry.html    # Page structure and content
├── riry.css     # Colours, fonts, layout, responsive rules
└── riry.js      # Product data, filtering, saved pieces, bag, checkout

Every file starts with a comment explaining what it contains, and riry.css and riry.js are split into numbered sections.

Run it
Download or clone the folder.
Open Riry.html in any browser.

That is all. The page loads two fonts (Fraunces and Karla) from Google Fonts, so they need an internet connection. Without one, the page falls back to Georgia and the system font.

Make it yours
Add or change products

Open riry.js and edit the PRODUCTS list. Each product looks like this:

js
{ id: 11, name: "Wool scarf", category: "Accessories", price: 1800,
  color: "#9db4a0", size: "One size", note: "Soft and warm", badge: "New" }
id must be unique.
category must be one of Dresses, Tops, Bottoms, Outerwear or Accessories.
badge is optional ("New", "Last one").
Set the WhatsApp number and currency

At the top of riry.js, change CONFIG:

js
const CONFIG = {
  currency: "KSh",
  whatsapp: "254700000000",   // country code + number, no "+" or spaces
  shopName: "Riry's Fine Closet"
};

The number in the file is a placeholder, so checkout will not reach Riry until you replace it.

Use real photos

The cards currently show simple garment drawings generated in riry.js. To use photos:

Create an images/ folder and add one photo per product.
Add an image: "images/wrap-dress.jpg" field to each product.
In renderGrid() and renderBag(), replace garmentSVG(p) with <img src="${p.image}" alt="${p.name}">.
In riry.css, add .card-art img { width: 100%; height: 100%; object-fit: cover; }.
Change the look

All colours and fonts are variables at the top of riry.css under "Design tokens". Change --mulberry, --blush, --sage, --chalk, --ink and --brass to restyle the whole site.

Update the About text

The About and Contact wording is in Riry.html. Replace it with Riry's real story.

- Deploy

Because this is a static site, you can host it free on GitHub Pages, Netlify or Cloudflare Pages. Most hosts expect the entry file to be called index.html, so rename Riry.html first.

Known limits
There is no online payment. Orders are confirmed with Riry on WhatsApp.
Stock is not tracked. If an item sells, remove it from PRODUCTS or add a badge such as "Last one".
The bag and saved pieces live in each visitor's own browser, so Riry does not see them until the order is sent.
Ideas for later
Add a payment option such as M-Pesa through a payment provider
Move products into a products.json file so they are easier to edit
Add a size filter and a search box
Add a photo gallery for each product
- License

Choose a license that suits you (for example MIT) and add it here.