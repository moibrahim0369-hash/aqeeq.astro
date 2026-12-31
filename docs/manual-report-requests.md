# Manual report requests (phase 1)

Preview entry: `/report-request/` (optional `?report=year-2027`, `karmic-tail`, or `life-path`). Requires an existing verified site account. This new flow neither replaces nor grants access through the current paid checkout. It does not add any price by default, charge anyone, send a message, generate a report, or upload an image. The page is not linked from live products or included in a sitemap at this stage.

## Operator workflow (private Supabase workspace)

1. In the Table Editor, find a `manual_report_requests` row with status `requested`. Open its exact order ID when deciding the quote. No contact, birth or payment details need to be collected to create the request.
2. In one update, enter `amount_minor` in hundredths, `currency` (EGP or USD), and plain text `transfer_details`, then set status to `quoted`. The signed-in customer sees the quote in their own page. Keep payment instructions free of private customer data. Do not change a quote in place after publishing it; close and reissue if needed, checking for submitted references first.
3. Check `manual_report_transfer_refs` in the dashboard for the exact order ID. Verify the transfer independently against actual receipts before marking the order `verified`. Do not treat a reference as proof or reuse one transaction for two orders. Verification only changes the order status here. Delivery remains a separate manual step, using the approved product-specific workflow.
4. To close an unfulfilled order, change status to `closed`. Existing rows remain private. Establish the retention window before enabling live ordering, then delete obsolete records and references in accordance with it.

## Release gates

Run `node --test tests/manual-report-requests.test.cjs` with pinned PGlite 0.6.3 (the test uses synthetic accounts, no live payments). Before enabling customer-facing links, apply the migration in an isolated Supabase environment and confirm the Data API grants with two browser accounts and guest mode. Verify the quote/review steps as the owner. Only then apply the reviewed migration to the verified project and update the approved product entry links. The normal site account is used for sign-in; existing paid access and prices are unaffected.

Keep telemetry off this route. Do not send the order ID, transfer reference or file to analytics. Telegram is optional support, not payment storage. Add a link only after confirming the official destination. A later attachment phase needs private storage, server-side size/type checks, scoped access, retention and deletion, and explicit testing. Do not add a public attachment link, auto-tag payment as verified, or put a privileged key in frontend code.
