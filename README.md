# InventoryForm

A small Next.js app with a single form that submits to an n8n webhook.

## Fields

| Field  | Control                        | Rule                          |
| ------ | ------------------------------ | ----------------------------- |
| Branch | Searchable combobox            | Required, must be in config   |
| Date   | Date picker (`YYYY-MM-DD`)     | Required                      |
| Month  | Number                         | Required, 1–12                |
| Year   | Text, prefilled `2026`         | Required, 4 digits            |
| GR     | File picker / drag & drop      | Optional, single `.xlsx`      |

## Configure

Edit [`src/config.ts`](src/config.ts) — it is the only file you need to touch:

```ts
export const WEBHOOK_URL = "";      // Tab 1 — full form → returns Drive JSON → opens spreadsheet
export const WEBHOOK_URL_GR = "";   // Tab 2 — file only → returns plain text → shown verbatim
export const BRANCHES = ["Branch A", "Branch B", "Branch C"];
export const ACCEPT = ".xlsx";
```

## Tabs

| Tab            | Fields                          | Webhook       | On success                          |
| -------------- | ------------------------------- | ------------- | ----------------------------------- |
| Create New     | Branch, Date, Month, Year, GR   | `WEBHOOK_URL` | Opens the spreadsheet in a new tab (parses the Drive JSON) |
| Update GR      | Branch, GR                      | `WEBHOOK_URL_GR` | Shows the response text as-is       |

Both post `multipart/form-data` — Create New sends `branch`, `date`, `month`, `year` and `GR` when a file is chosen; Update GR sends `branch` plus `GR` when a file is chosen. Switching tabs discards the other tab's input.

On the n8n side, use a **Webhook** node and read the file from the binary property `GR`.

> **CORS:** the browser posts straight to n8n, so the webhook must accept cross-origin
> requests. If the request fails with a CORS error, either enable CORS for that
> workflow in n8n or proxy the call through a Next.js route handler.

## Run

PowerShell on this machine blocks the `npm.ps1` shim, so use `npm.cmd`:

```bash
npm.cmd run dev     # http://localhost:3000
npm.cmd run build   # production build
npm.cmd run lint    # eslint
```
