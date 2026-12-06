# Memory Lane Photobooks

| File | Purpose |
|---|---|
| index.html | Landing page (colorful, links to sign-in) |
| signin.html | Sign in with Google |
| dashboard.html | User home (create / continue / preview) |
| editor.html | Page count, layouts, split sizes, photo upload, text, save |
| preview.html | User's flip preview (arrows or swipe) |
| admin.html | Admin home: all saved books, newest first |
| admin-view.html | Admin flip preview + "Download all pages" (JPG zip) |
| js/firebase.js | Config, Google login, guards, admin email list |
| js/layout.js | Layout engine + high-res JPG export |
| js/viewer.js | Flip viewer |
| firestore.rules / storage.rules / cors.json | Security + image export setup |

## Setup (about 15 minutes)
1. console.firebase.google.com -> create a project.
2. **Authentication** -> Sign-in method -> enable **Google**. Under Settings -> Authorized domains, add your domain.
3. **Firestore Database** -> create. Paste `firestore.rules` into Rules.
4. **Storage** -> create (needs the Blaze pay-as-you-go plan; free quota is generous). Paste `storage.rules` into Rules.
5. Project settings -> Your apps -> Web app -> copy the config into `js/firebase.js`.
6. Put the admin Gmail in `ADMIN_EMAILS` (js/firebase.js) AND in `firestore.rules`.
7. Allow image export: in Google Cloud Shell run
   `gsutil cors set cors.json gs://YOUR_PROJECT.appspot.com`
8. Deploy: `npm i -g firebase-tools && firebase login && firebase init hosting` (public folder = this folder, single-page app = No) then `firebase deploy`.
   (ES modules need http(s): for local testing run `npx serve .`, not double-click.)

## Notes
- Gallery access: the "+" button opens the device photo picker; the browser/phone handles permission, no extra code needed.
- Admin download is one zip containing a folder named after the Gmail name before "@", with 1.jpg, 2.jpg, ... Browsers cannot silently create folders on disk, so the zip is the reliable way.
- Photos are resized to 2000px; the export is 3000x2000 per page. For real print quality, raise the 2000 in editor.html and the size in renderJpg.

## Demo mode
While js/firebase.js still has the YOUR_... placeholders, the site runs in demo mode (data kept in this browser, fake Google sign-in). To try the admin side in demo mode, add "demo@gmail.com" to ADMIN_EMAILS. Paste your real Firebase config to switch to the real thing.
