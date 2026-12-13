# Elmasom Android release readiness

## Current state
- Android application ID: `com.elmasom.store`
- Display name: `Elmasom`
- Debug APK CI is available from `.github/workflows/native-build.yml`.
- Signed release workflow is available from `.github/workflows/android-release.yml` on `main` and can build from `feature/native-app-foundation`.
- The signed release workflow has already completed successfully once and produced `app-release.aab` and `app-release.apk` in the `elmasom-android-release-1.0.0` artifact.
- The upload keystore and four GitHub Actions signing secrets have been configured by the owner. Never print, request, or commit their values.

## Required one-time signing setup
Create and securely back up an Android upload keystore. Never commit the keystore or passwords to Git. Add these four repository Actions secrets before running the release workflow:
- `ANDROID_KEYSTORE_BASE64`: base64 encoding of the JKS/PKCS12 keystore file.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: key alias.
- `ANDROID_KEY_PASSWORD`: key password.

Keep at least two encrypted backups of the keystore and passwords in separate secure locations. Loss of the upload key can complicate future updates. Do not share the private key or passwords in chat.

## Release workflow
1. Open GitHub Actions → Android Release Build → Run workflow.
2. Use a new, increasing `version_code` for every Play upload; set the public `version_name`.
3. Download the workflow artifact and retain the AAB securely.
4. Upload the AAB to Google Play Console internal testing first.
5. Verify the Play App Signing enrollment and keep the upload key backup.

## Before public release
- Publish a privacy policy at a stable HTTPS URL that accurately describes data collection, account deletion, order processing, payment receipts, support messages/voice notes, analytics, retention, and contact details.
- Complete Play Console Data safety, app access instructions, target audience, content rating, ads declaration, and app category.
- Prepare final 512×512 store icon, feature graphic, phone screenshots, short and full descriptions.
- Test the release-signed build on real Android devices, including upgrade installation from the previous release.
- Provide a public account/data deletion route if account creation is enabled, and ensure the deletion process matches actual backend retention and legal requirements.
- Review current Play Console testing and production-access requirements for the developer account before scheduling launch.

## Remaining pre-launch work
- No Play Console developer account has been purchased or configured.
- A signed AAB and signed APK have been built successfully; the owner installed and tested the release APK.
- A new debug APK build including the premium Android welcome screen has passed CI; the owner still needs to install and visually test this newer build.
- Store listing and privacy policy are drafts only and have not been published.
- Play Console developer registration is intentionally deferred until the owner has the one-time registration fee.
- No public release has been submitted.


## Latest welcome-screen build
- Commit: `06597f32730b13e56f860ddba84bfc5240b0bb93`
- Storefront CI: passed.
- Native Android debug build: passed.
- Artifact: `elmasom-android-debug` from GitHub Actions run `49118605028`.
- The welcome screen is shown on each fresh native app launch; pressing Start shopping enters the existing storefront. It does not appear on every internal navigation.
- The owner must install the latest APK and confirm the welcome screen layout and language switch on a real device before we call the UI verified.
- The account drawer now offers customers an in-app email request to delete their account. The public deletion-request page has been committed to `main` at `public/delete-account.html`, but it is not yet live: the Vercel deployment API returned its free daily deployment limit (100/day). Do not submit the external URL to Play Console until a successful public deployment and browser test.

## Owner confirmations still required
- Confirm the business legal name and postal address for the privacy notice.
- Approve real retention periods for orders, receipts, support messages and voice notes.
- Confirm target age group and whether analytics, advertising or crash-reporting services are used.
- Approve and test the account/data deletion process before Play submission.
- Publish and test `https://elmasom.vercel.app/delete-account.html`; the Vercel daily free deployment quota currently blocks deployment.


## Latest customer account deletion request work
- In-app account drawer now includes a customer-only "Request account deletion" action. It opens an email draft addressed to store support with the signed-in account email; support must verify the request and process deletion. It deliberately does not delete records directly from the public client.
- Public deletion-request page source is committed on `main` at `public/delete-account.html`. It is not yet published because Vercel returned its free daily deployment quota limit. The page URL must be tested after the next available deployment.
- Google Play requires both an in-app deletion path and a public web resource when accounts can be created. Do not submit until both paths are live and verified.

## Build the current branch after the latest source changes
The Native App Build workflow is now also present on the default branch so GitHub exposes its manual Run workflow control. In GitHub Actions:
1. Select **Native App Build**.
2. Select **Run workflow**.
3. Choose branch `feature/native-app-foundation`.
4. Wait for the run to finish successfully, then download artifact `elmasom-android-debug`.


## Account deletion implementation — 13 December 2026
- Added Supabase migration `secure_customer_account_deletion` and a locked-down `process_customer_account_deletion(uuid)` database function. Only the Supabase `service_role` can execute it; `anon` and `authenticated` cannot.
- Deployed Supabase Edge Function `delete-customer-account` (JWT verification enabled). It verifies the signed-in user, blocks store-admin accounts, refuses deletion while any linked order is not delivered or cancelled, anonymizes personal customer/order fields, removes favorites, then deletes the Auth account.
- In-app account deletion now invokes the authenticated Edge Function after a confirmation prompt. This change is on `feature/native-app-foundation`; a new Android build and device test are still required.
- The public bilingual deletion page now explains the in-app path, the active-order restriction, and the transaction records that may remain. The page source is committed on both `main` and `feature/native-app-foundation`; it is not confirmed live until a successful Vercel deployment and browser test.
- No real customer account was deleted and no existing order/customer records were changed during implementation. The live database currently contains pending orders; deletion testing must use a dedicated test account with no customer orders.
- Remaining verification: test with a dedicated test account; test active-order rejection and completed/cancelled-order anonymization; verify final UI build; confirm uploaded receipt retention and provider-side logs/retention; deploy and browser-test the public deletion URL.
