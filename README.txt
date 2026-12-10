# Laundry Hisab

A small installable web app for an ironing/laundry business.

## Included
- Add and edit customer names and optional phone numbers.
- Daily date-based entries per customer.
- Press pieces at ₹8 each, bedsheets at ₹30 each, dry-clean pieces at ₹80 each.
- Daily amount is calculated automatically.
- Monthly customer totals, payments received and remaining balance.
- Previous month records remain available through the month selector.
- JSON backup and restore.

## Install on Android
1. Upload/extract this folder to a static HTTPS host (for example, your own website).
2. Open the hosted `index.html` in Chrome on Android.
3. Use Chrome menu -> Add to Home screen / Install app.

This is a Progressive Web App (PWA), not a compiled APK. An Android Studio/SDK build environment is required to package it as an APK.

## Important data note
Data is stored in the browser on this device. Use Backup data regularly and keep the JSON file safe. Clearing browser data or changing phones can remove local records unless you restore a backup.

## Prices
Change the calculation in `app.js` if your rates change:
- Press: ₹8
- Bedsheet: ₹30
- Dry clean: ₹80
