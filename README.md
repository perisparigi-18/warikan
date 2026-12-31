# Warikan

Warikan (割り勘) is Japanese for splitting the bill.

An installable web app for two people to split expenses. It works offline and syncs through Firebase.

No expenses are stored in this repository. They live in Firestore, and only the two logins named in the database rules can open them. Never commit expense files, passwords or service-account keys here.

- `index.html`, `style.css`, `app.js`: the app
- `store.js`, `settings.js`: sign-in and data storage
- `sw.js`: keeps the app available offline
- `firestore.rules`: the access rules to paste into the Firebase console

After changing a file, run `npm install && npm run build`, then commit. GitHub Pages publishes the `main` branch.
