# Elmasom Android release readiness

## Current state
- Android application ID: `com.elmasom.store`
- Display name: `Elmasom`
- Debug APK CI is available from `.github/workflows/native-build.yml`.
- Signed release workflow: `.github/workflows/android-release.yml`.
- The release workflow creates an Android App Bundle (AAB) and a signed APK. It is manual-only and requires signing secrets.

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

## Not yet completed
- No Play Console developer account has been purchased or configured.
- No upload keystore or signing secrets have been created/configured.
- No signed AAB has been built yet.
- No store listing or privacy policy has been published.
- No public release has been submitted.
