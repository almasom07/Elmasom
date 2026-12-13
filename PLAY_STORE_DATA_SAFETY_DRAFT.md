# Google Play Data safety preparation — Elmasom

Status: internal working draft only. Do not submit these answers until the owner has verified every item against the production build, current SDK inventory, storage configuration and final deletion workflow.

## Known product behavior from the current repository and backend
- Optional customer accounts use Supabase Auth (email and password); guest checkout is available.
- Checkout collects customer name, phone number, email address, city and full delivery address, plus products, quantities, payment method and order details.
- Customers may upload payment receipt files and add a note when submitting payment evidence.
- Customer support includes text messages, attachments and voice notes.
- Customers can save favorites. Guest favorites may be stored locally; signed-in favorites are synchronized to Supabase.
- The store collects product reviews (name, email, rating and comment) and out-of-stock notification email subscriptions.
- Order and status emails are sent through a Google Apps Script / Gmail mail bridge configured in Supabase Edge Function secrets.
- Supabase stores authentication, orders, product/customer data, support content and uploaded files. Vercel hosts the web storefront.
- The app uses HTTPS endpoints for Supabase, Vercel and the mail bridge. Verify all deployed endpoints before claiming encryption in transit.
- The app is intended for adults aged 18 and over. The owner confirms there are no advertising SDKs or in-app advertisements.
- In-app account deletion is implemented through an authenticated Supabase Edge Function. It deletes the Auth account and favorites and anonymizes personal contact/delivery details on eligible completed or cancelled orders. Orders still being processed block immediate deletion. A public deletion information page is also provided; verify it is deployed and accessible before Play submission.
- Product, quantity, amount, payment and order-status records may remain in minimized/anonymized form for accounting, transaction evidence, disputes, security or legal obligations. Payment evidence may also be retained while needed for those purposes.
- No card number, card PIN, bank login password, wallet private key or one-time password field is part of the checkout flow. Do not describe receipt upload as card processing.

## Likely Data safety categories to review in Play Console
These are review prompts, not final declarations:
- Personal info: name, email address, phone number, physical address.
- Financial info / user-generated files: payment receipt evidence and related payment notes. Confirm Google's exact category mapping before submission.
- Messages: customer support text and attachments.
- Audio: voice notes recorded by a user in support chat.
- App activity: favorites and relevant product/order interactions, if transmitted or linked to an account.
- Other data: order history, order identifiers and delivery details as applicable to Play Console categories.

## Purposes to verify
- App functionality: accounts, checkout, order fulfillment, delivery coordination, order tracking, favorites and restock requests.
- Customer support: respond to customer questions and support conversations.
- Account management: sign-in and account recovery/confirmation.
- Security and fraud prevention: rate limiting and service protection.
- Communications: transactional order/status notifications.

## Service providers / sharing review
- Supabase: authentication, database, storage and Edge Functions.
- Vercel: website hosting and delivery.
- Google Apps Script / Gmail: transactional email bridge.
Confirm the current contracts, locations, sub-processors and exact data sent to each provider. Do not mark data as “not shared” until provider processing has been reconciled with Google's definitions.

## Required confirmations before submitting
- [ ] Inventory the exact production Android SDKs and any analytics, crash reporting, advertising, attribution or push services.
- [ ] Confirm all data collected by the app, website and embedded SDKs, including whether IP/device diagnostics are logged by providers.
- [ ] Confirm which data is encrypted in transit and at rest by each provider.
- [ ] Confirm whether each data type is optional or required and whether it is processed ephemerally.
- [ ] Test in-app account deletion with a dedicated test account: successful deletion, active-order rejection, and completed/cancelled-order anonymization.
- [ ] Confirm handling and retention periods for support messages/attachments, uploaded receipts and provider-side logs.
- [ ] Confirm retention periods and legal/accounting exceptions with the business owner.
- [ ] Deploy and browser-test the public account deletion resource before Play submission.
- [ ] Reconcile all Data safety answers with the final Android release bundle and the actual backend behavior.
- [ ] Recheck the final answers against the live release candidate and Google's current Data safety form.
