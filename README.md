# Stardeck

A flashcard app for your iPhone. It runs from the Home Screen, works offline and keeps your cards on the phone.

## Put it online (free, once)

Do this on a computer.

1. Unzip `stardeck-app.zip`. You get a folder named `stardeck`.
2. Sign in at github.com, or create a free account.
3. Choose **+** at the top right, then **New repository**. Name it `stardeck`, choose **Public**, and choose **Create repository**.
4. Choose **uploading an existing file**. Open the `stardeck` folder, select every file inside it, and drag them onto the page. Drag the files, not the folder. Then choose **Commit changes**.
5. Open **Settings** in the repository, then **Pages**. Under **Source** pick **Deploy from a branch**. Under **Branch** pick `main` and `/ (root)`, then **Save**.
6. Wait a few minutes, up to 10. Your app is at `https://YOUR-USERNAME.github.io/stardeck/`.

The repository holds only the app, never your cards. They stay on your devices unless you turn on sign-in below.

**Already online under the old name, Recall?** Keep that repository and its address, and upload the new files there. Your cards are tied to the address, so a new one would open empty.

## Put it on your iPhone

1. Open your app's address in **Safari**.
2. Tap **Share**, then **Add to Home Screen**. If you see **Open as Web App**, leave it on. Tap **Add**.
3. Open Stardeck from the new icon and add your cards there. Cards made in the Safari tab stay in the tab.

**The icon is only a letter S?** The phone didn't load the icon. Close the Safari tab, open the address again in Safari, wait for the page to finish, and add it again. Before you delete an icon you have used, save a backup or sign in, because deleting it deletes the cards stored with it.

## Put it on your Mac

- **Safari** (macOS Sonoma 14 or later): open the address, choose **File**, then **Add to Dock**, then **Add**.
- **Chrome**: open the address, choose the three dots, **Cast, Save, and Share**, then **Install**.

## Put it on Windows

- **Edge**: open the address, choose the three dots, **Apps**, then **Install**.
- **Chrome**: open the address, choose the three dots, **Cast, Save, and Share**, then **Install**.

Each device starts with its own cards. Turn on sign-in to share them, or move them with Settings > Save a backup and Restore.

## Turn on reminders

In Stardeck, open **Settings**, then **Reminders**, and turn them on. On an iPhone you need iOS 16.4 or later and the Home Screen app.

They work at once while Stardeck is open. To get them when it is closed, follow the three steps on that page. They add two things to your repository:

- a schedule file, `.github/workflows/reminders.yml`, which runs `remind.mjs` at your times
- a secret for each device, `STARDECK_PHONE` or `STARDECK_COMPUTER`, which lets GitHub reach that device

The message GitHub sends is empty. Stardeck writes the words on your device from what it has saved there, so no card or streak leaves it.

If reminders stop:

- GitHub can run late, or now and then skip a night, when it is busy.
- GitHub turns schedules off after 60 days with no changes to a public repository. Open **Actions**, then **Stardeck reminders**, and choose **Enable workflow**.
- If GitHub emails you that a run failed, open the run to see why. An expired code is replaced from Settings > Reminders.

## Turn on sign-in (optional, free, about 10 minutes)

Sign-in saves your cards and progress to a private account, so they follow you to every device. It uses Firebase, a Google service, in a project that you own. Menu names can shift a little over time.

**Email sign-in**

1. Go to console.firebase.google.com, sign in, and create a project. You can say no to Analytics. Stay on the free Spark plan.
2. Open **Authentication**, choose **Get started**, and turn on **Email/Password**.
3. Open **Firestore Database** and choose **Create database**. Pick a location near you and **production mode**.
4. On its **Rules** tab, replace everything with this and choose **Publish**. It means each person can reach only their own cards.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/docs/{key} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

5. Open **Project settings** (the gear), and under **Your apps** add a **Web** app. Copy its `apiKey` and `projectId` into `account.js`, between the quotes.
6. Upload `account.js` to your GitHub repository. Open the app twice, and **Sign in** appears on Home and in Settings.

The `apiKey` only names your project. It is not a password and is safe in a public repository. The rules in step 4 are what protect your cards, so don't skip them.

**Continue with Google**

1. In Firebase, open **Authentication**, then **Sign-in method**, and turn on **Google**. Under **Web SDK configuration**, copy the **Web client ID** into `googleClientId` in `account.js`.
2. Go to console.cloud.google.com, pick the same project, and open **APIs & Services**, then **Credentials**. Open the web client with that ID.
3. Under **Authorized redirect URIs** add your app's exact address, with the slash at the end: `https://YOUR-USERNAME.github.io/stardeck/`. Save, and give it a few minutes.
4. Upload `account.js` again.

If two devices change the same card while apart, the newest change wins. Very large photos stay on the device they were added on.

## Keep your cards safe

Deleting the app from the Home Screen can delete its cards. In the app, Settings > Save a backup puts a copy in Files.

## Updating to a newer version

Upload the new files to the same repository, replacing the old ones. **Leave out `account.js` once you have filled it in**, or your sign-in settings will be erased. Your cards stay on the phone. Open the app twice to see the change. The name under a Home Screen icon is set when you add it, so an older icon may still say Recall. Don't delete the icon to fix that unless you have a backup or are signed in, because deleting it can delete your cards.

## Files

- `index.html`: the whole app. The scheduler is the first script, `FSRS`.
- `account.js`: your sign-in settings, empty until you fill them in.
- `remind.mjs`: the small script GitHub runs to send reminders.
- `sw.js`: keeps an offline copy. The app updates itself the second time you open it after you change a file.
- `manifest.webmanifest`, `font.woff2`, `apple-touch-icon.png`, `icon-*.png`: name, font and icons.

## Explore

Each deck is a planet, with its cards as the stars around it and as places to walk to. Exploring never changes review dates. The cards you light come back the next day as a short check. The facts you can find are in `FOUND` in `index.html`.

## Quizzes

A quiz, started from Home, picks random cards from the deck and difficulties you choose, using the last button you pressed for each card. A quiz pays the normal amount per question times 2 for an A+, 1.5 for an A, 1.25 for a B, 1 for a C, 0.75 for a D and 0.25 for an F. Change these in `GRADES` in `index.html`.

## How rewards work

Every card you study makes 1 stardust, plus whatever your things in Your Reality add. Hard, Medium and Easy pay the same. A card you waited longer to review pays extra. Nothing earns by itself. Horizons and new universes leave echoes, which add 5% each for good. The game's items, prices, upgrades and achievements are in the script called `RE` in `index.html`, so they are easy to change. Settings > Stars and rewards turns it all off.

Scheduler: FSRS-6 with its published default weights (github.com/open-spaced-repetition).
Font: Atkinson Hyperlegible Next, SIL Open Font License.
