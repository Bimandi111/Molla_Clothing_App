# MOLLA Fashion App

A mobile-first fashion storefront built with Expo, React Native, TypeScript, and Expo Router. The product catalog is loaded from the local REST API when it is available; bundled sample data keeps the screens usable before setup. Guest wishlist and bag data persist locally with AsyncStorage; after sign-in, those items are synced to MySQL. Signed-in changes are stored in MySQL.

## Start the app

```powershell
npm run start
```

Scan the QR code with Expo Go, or press `w` to open the web preview. To connect MySQL, follow [README-backend.md](README-backend.md).

## Screens

- Home: editorial banner, new arrivals, categories, trending pieces, and MOLLA edit
- Categories and search: audience/category browsing and product search
- Wishlist and profile: account-linked saved products and account details
- Product and bag: variant selection, persistent cart, stock validation, checkout, and order history

The app talks to MySQL through `backend/server.js`; database credentials stay in the API's ignored `backend/.env` file.

