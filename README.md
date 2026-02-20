# Suhu Aiceng Landing Page

80s kung-fu themed landing page with modern UI copy, product CTAs, and Duitku checkout integration.

## Run

1. Install dependencies:

```bash
npm install
```

2. Copy env template and fill your Duitku values:

```bash
copy .env.example .env
```

3. Start server:

```bash
npm start
```

4. Open `http://localhost:3000`

## Notes

- Checkout endpoint: `POST /api/duitku/checkout`
- The server generates Duitku signature on backend (do not expose API key on frontend).
- Sandbox is used when `DUITKU_IS_PRODUCTION=false`.
