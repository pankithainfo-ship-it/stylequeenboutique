# Style Queen Boutique

A responsive fashion boutique storefront built with React and Vite. It includes a home page, searchable and filterable collections, product details, a persistent shopping bag, shipping and demo payment steps, and an order confirmation page.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to create a production build and `npm run lint` to run ESLint.

## Catalog data

Product details live in [`public/products.json`](./public/products.json), independently from [`public/catalog.json`](./public/catalog.json), which contains collection, service, and storefront information. The app fetches both JSON files and uses their data to render product cards, product pages, and collection filters. Product images are served locally from `public/images/`.

The shopping bag and wishlist are saved in browser local storage. When shipping details are submitted with **Continue to payment**, the local Vite API appends them to `data/shipping-details.json`. That file is git-ignored because it contains personal information. The API listens on `127.0.0.1`; this file-based storage is for local prototyping, not a publicly deployed store.

Order confirmation is kept in session storage. Checkout does not charge a payment method or save card details. Do not enter real payment information.
