# Tim Print Shop | Studio

A local-first desktop invoicing and quotation app for small businesses. Works fully offline with data persisted on your device — even after closing and reopening the app.

---

## Features

- **Invoices, Quotes & Credit Notes** — Create, edit, delete, cancel (void), and convert quotes to invoices; issue credit notes against invoices
- **History quick actions** — PDF, Print, Record payment, Convert, Cancel and Delete from History or the Dashboard detail panel; bulk CSV export, mark-paid, cancel and delete; search, customer/type/date-range filters, tabs (including Quotes and Expired Quotes), sorting and pagination
- **Payments ledger** — Record multiple part-payments per invoice (date, method, reference) with automatic balance/status updates; remove payments from the editor
- **Customer address book** — Save/reuse details, search and sort customers, per-customer invoiced/outstanding totals, and start an invoice or quote from a customer
- **Service catalogue** — Default prices with optional category, unit, SKU, cost (feeds margin reporting) and stock (decremented on first save of a document using that SKU)
- **Document preview** — Live preview with Classic, Modern, Minimal, and Official templates; per-line discounts, per-line VAT-exempt flags, and VAT-inclusive pricing
- **PDF export** — Download documents as PDF (with a selectable text layer) or print; a native Save dialog is used in the desktop app
- **Autosave & safety** — Drafts autosave locally and are restored after reopening; unsaved-change warnings, Discard, a confirmation before changing a Paid invoice, and created/updated timestamps
- **Recurring invoices** — Tick “Monthly recurring” on an invoice and a fresh copy is generated on its monthly anniversary while the app is opened
- **Reports** — Date-range dashboard with VAT (net of credit notes), ageing debtors, top customers, quote conversion and margin figures, exportable to CSV
- **Job Calculator** — Sidebar page for per-m² pricing: width/height in mm × quantity of identical pieces at a preset rate (Print only R150/m², Print only R100/m², Print & Cut R200/m², editable per job), PVC Print and A0–A6 Print services with fully custom rates (A-size services lock the sheet dimensions; vinyl services let you type your own size) — with one-click transfer of the calculated line into a new invoice or quote
- **Expenses** — Track dated business expenses by category with VAT (input) amounts; they feed the dashboard VAT report
- **Backup & restore** — JSON backup (full data, with merge or replace restore and an automatic pre-restore copy), an optional **password-encrypted** JSON backup (AES-GCM; the password cannot be recovered — keep it safe), PDF backup report, and a reminder if no backup has been downloaded for 30 days
- **CSV import/export** — Export/import customers (duplicates are skipped on import), export all documents, and export reports
- **Configurable settings** — Currency symbol, number format, VAT rate, document-number prefixes, default due days and default payment terms
- **Local storage** — All data stays on your device in `localStorage`; no cloud account required
- **Dark mode** — Toggle between light and dark themes
- **Loading animation** — Animated splash/loading indicators during startup and when saving tasks
- **Toast notifications** — Confirmation messages after saving/exporting

---

## Windows 7 Support

This app is built with **Electron v26**, the last Electron version that officially supports **Windows 7 / 8 / 8.1**.

- Recommended: Windows 7 SP1 or later (64-bit or 32-bit)
- Also works on: Windows 10, Windows 11

---

## Installation

### Prerequisites

- **Node.js** installed on your machine
- This project folder: `TimPrintShop/`

### Install dependencies

Open a terminal in the project folder:

```cmd
cd C:\Users\Abbey\Downloads\TimPrintShop
npm install
```

This installs:
- `electron@^26` — Desktop app runtime
- `lottie-web` — Loading animations
- `electron-builder` — For creating Windows installers

---

## Running the App

### Development mode

```cmd
cd C:\Users\Abbey\Downloads\TimPrintShop
npm start
```

The app window opens directly to the Dashboard.

### Create a Windows installer

```cmd
cd C:\Users\Abbey\Downloads\TimPrintShop
npm run dist
```

This produces an NSIS installer in the `dist/` folder:
- `Tim Print Shop Setup x64.exe` — for 64-bit Windows 7+
- `Tim Print Shop Setup ia32.exe` — for 32-bit Windows 7+

Run the installer on any Windows 7+ machine to install the app like a normal desktop program.

---

## Project Structure

```
TimPrintShop/
├── index.html        # App UI + all logic (invoices, quotes, customers, backup)
├── main.js           # Electron main process (window, app lifecycle)
├── preload.js        # Secure bridge between Electron and renderer
├── zero-animation.json # (unused Lottie source; the splash uses inline animated SVG in index.html)
├── logo.png          # Business logo
├── package.json      # App manifest, scripts, build config
├── package-lock.json # Dependency lock file
├── node_modules/     # Installed dependencies
├── dist/             # Output folder for Windows installers (after npm run dist)
├── tests/
│   └── smoke.test.js # `npm test` — renderer parse, feature wiring, money maths, encrypted-backup round-trip
└── README.md         # This file
```

---

## Data Storage

All data is stored locally in your browser's `localStorage` under the key `tps-studio-v1`:

- **Documents** — Invoices and quotes (items, totals, status, payments)
- **Customers** — Saved customer address book
- **Catalogue** — Service prices
- **Business settings** — Company name, address, banking details, logo, theme accent

### Important

- Data persists when you close and reopen the app
- Data is tied to this app installation — clearing app data may erase records
- **Always export a backup** before clearing data or moving to a new computer

---

## Backup & Restore

### JSON Backup (Full)
Exports everything: documents, customers, catalogue, business details (including banking information).
- **Download backup** — Saves a `.json` file with today's date (the app reminds you if no backup has been downloaded for 30 days)
- **Download encrypted backup** — Same contents encrypted with a password (AES-GCM/PBKDF2). Restoring an encrypted backup asks for the password first; if you lose it, the backup cannot be recovered
- **Restore backup** — Choose **MERGE** to merge a backup into current records (current business settings are kept, colliding document numbers are renumbered) or **REPLACE** to overwrite everything. Either way a `pre-restore` copy of your current data is downloaded first

### PDF Backup Report
Generates a PDF report containing:
- Business details
- All saved documents with totals and status
- All customers

### CSV (Customers Only)
- **Export customers CSV** — Downloads customer list (opens in Excel / Google Sheets)
- **Import customers CSV** — Bulk import customers from a CSV file

CSV format:
```
Name,Company,Phone,Email,Address
John Doe,ACME Corp,073 123 4567,john@acme.com,123 Main St
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + S` | Save document (in the editor) |
| `Ctrl + P` | Print document preview (in the editor) |

---

## Troubleshooting

**App won't start / stuck on splash**
- Make sure you ran `npm install` first
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

**Electron cache errors on Windows 7**
- These are non-fatal warnings and can be ignored. The app will still run.

**PDF export fails**
- Ensure your logo (if set) is a valid image under 2 MB
- Try reducing logo size if the PDF is large

**Backup restore fails**
- Make sure you're selecting a valid `.json` file exported from this app
- The file structure must match what the app expects

---

## License

MIT License. Free to use for personal and business purposes.

---

## Support

If you encounter issues:
1. Export a backup first (to avoid data loss)
2. Reinstall the app
3. Restore from backup if needed

Built with Electron + Lottie Web.