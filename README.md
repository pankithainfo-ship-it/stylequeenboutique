# Style Queen Boutique

A responsive fashion boutique storefront built with React and Vite. It includes a home page, searchable and filterable collections, product details, a persistent shopping bag, shipping and demo payment steps, and an order confirmation page.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to create a production build and `npm run lint` to run ESLint.

## Catalog data

Product, collection, service, and storefront image information lives in [`public/catalog.json`](./public/catalog.json). The app requests this file at `/catalog.json`; product images are served locally from `public/images/`.

The shopping bag and wishlist are saved in browser local storage. Order confirmation is kept in session storage. Checkout is a front-end demonstration only: it does not charge a payment method, send an order to a server, or save card details. Do not enter real payment information.
