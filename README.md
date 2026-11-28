# Priyanka General Store

A simple web app for a neighbourhood grocery shop: keep a list of products with
pictures, prices and stock, and work out prices by weight and change for customers.

## What it does

- **Products**: add, edit and delete products with a name, category, unit, price and stock.
  Products are grouped by category, with search and category buttons.
- **Pictures**: the shop's own photos are built in. Other products get a branded packet
  photo found automatically from [Open Food Facts](https://world.openfoodfacts.org),
  with a button to try other pictures.
- **Prices by weight**: for kg and litre items, each card shows the price of 1 kg, ½ kg,
  250 g and 150 g, works out the price of any weight, and the weight for any amount.
- **Change calculator**: enter the bill and what the customer gave to see the change
  and which notes and coins to return.
- **Opening animation**: the shop's signboard lights up and the shutter rolls up.

Prices are in Indian rupees. Products are saved in the browser on the device you use.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev     # development version at http://localhost:5173
npm start       # finished version with security headers at http://localhost:4173
```

## Change the shop's details

Most settings are in [`src/config.js`](src/config.js): the store name and tagline,
currency, units, categories, built-in photos and the products on the hero shelf.
Built-in photos live in [`public/images`](public/images); see
[`CREDITS.txt`](public/images/CREDITS.txt) for where each one came from.

## Deploy

The project is set up for [Vercel](https://vercel.com): import the repository, or run
`npx vercel --prod`. Build settings and security headers are in [`vercel.json`](vercel.json).

## Built with

React 19 and Vite.
