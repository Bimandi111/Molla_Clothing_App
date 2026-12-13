# MOLLA local API setup

The app sends requests to an Express API. The API connects to MySQL; the mobile app must never connect directly to MySQL or contain its password.

## 1. Load the database in HeidiSQL

1. Open your local MySQL session in HeidiSQL.
2. Open `database/molla_app.sql` in the Query tab.
3. Execute the entire file. It creates/uses `molla_app`, makes the 16 normalized tables, and inserts catalog/reference rows only (products, categories, variants, images, and collections). It does not contain customer, cart, or order data. `INSERT IGNORE` skips catalog rows already present.

## 2. Configure the API

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `DB_USER` and `DB_PASSWORD` to the same MySQL credentials used by your HeidiSQL session. Keep `DB_NAME=molla_app`.
3. Replace `JWT_SECRET` with a random secret of at least 32 characters. Never put this file in the mobile app or commit it.
4. From the project folder, run `npm run api`. It should report that the API is listening on port 3000.
5. Check `http://localhost:3000/api/health` in your browser; it should return `{"status":"ok","database":"molla_app"}`.

## 3. Point Expo at the API

Create a project-root `.env` file containing:

```dotenv
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

For Expo Go on a physical phone, replace `localhost` with your computer's IPv4 address (find it with `ipconfig`, usually something like `192.168.1.25`). Keep the phone and computer on the same Wi-Fi and allow Node.js through Windows Firewall on private networks. Android emulators may use `10.0.2.2` in place of `localhost`.

Then run Expo in a second terminal with `npm run start`. Restart Expo after changing the API URL.

## Included backend features

- Products, categories, search and sale filtering
- AsyncStorage-backed guest wishlist and bag that sync into the account at sign-in
- Account registration/sign-in with bcrypt password hashes and signed bearer tokens
- Token-protected wishlist and persistent shopping bag
- Quantity/stock validation and transactional order placement
- Cash-on-delivery checkout and customer order history

Card payments need a payment provider before they can be accepted. The current checkout stores delivery details on the order and uses cash on delivery.

## API routes

- `GET /api/health`, `/api/categories`, `/api/products`, `/api/products/:id`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/wishlist`, `POST|DELETE /api/wishlist/:productId`
- `GET /api/cart`, `POST|PUT /api/cart/items`, `PATCH|DELETE /api/cart/items/:variantId`
- `POST|GET /api/orders`



