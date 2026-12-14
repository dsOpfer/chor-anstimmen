# Chor anstimmen – Android-App

Diese App verpackt die Web-App (`../index.html`) in eine echte Android-App (Expo, WebView).
Die Daten gehören der App und bleiben erhalten, wenn in Chrome die Browserdaten gelöscht werden.
Sie werden erst beim Deinstallieren der App gelöscht.

## Bauen
Automatisch über GitHub Actions („Android-App bauen“), sobald sich `index.html` oder dieser Ordner ändert,
oder manuell im Tab **Actions → Android-App bauen → Run workflow**.
Einmalig nötig: Repository-Secret **EXPO_TOKEN** (expo.dev → Account settings → Access tokens).
Die fertige APK erscheint auf https://expo.dev unter Projekte → chor-anstimmen → Builds.

Lokal: `npm install`, `node embed.js`, `npx eas-cli@latest build -p android --profile preview`.
