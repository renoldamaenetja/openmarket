OPENMARKET — START HERE

1. Extract this ZIP to a normal folder, for example Documents\OPENMARKET.
2. Open that exact folder in VS Code (the folder containing package.json).
3. Open Terminal in VS Code.
4. Run: npm install
5. Copy .env.example to .env.local.
6. Edit .env.local and add the official WhatsApp support number and supplier email when available.
7. Run: npm run dev
8. Open: http://localhost:3000

If PowerShell says package.json cannot be found, the terminal is in the wrong folder. Use cd to enter the extracted OPENMARKET_Developer_Handover folder, then run npm install.

IMPORTANT: This is a development build. Live customer payments, R250 onboarding payments, supplier payouts, courier bookings and live order creation are not enabled. The operations SQL migration must be applied to the correct Supabase project before delivery-zone and return-request database features can work. No delivery fees are preloaded; only verified fees should be configured.
