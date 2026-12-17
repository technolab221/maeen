# Live quizzes: Firebase setup

This site uses the Firebase project `maeen-fiqh` (database in Belgium). To publish changed rules, run `npx firebase-tools deploy --only database` in this folder.

The steps below are for connecting a different project.

1. **Create the project.** Open https://console.firebase.google.com, choose **Create a project**, name it `maeen`, and turn Google Analytics off.
2. **Create the database.** Go to **Build → Realtime Database → Create database**. Pick the location nearest your users and start in **locked mode**.
3. **Add the security rules.** In the database's **Rules** tab, replace everything with the contents of `live/database.rules.json`, then **Publish**.
4. **Turn on sign-in.** Go to **Build → Authentication → Get started → Sign-in method** and enable **Google** (choose your support email) and **Anonymous**.
5. **Allow the site.** In **Authentication → Settings → Authorized domains**, add `technolab221.github.io` (and your own domain if you add one).
6. **Copy the settings.** In **Project settings → General → Your apps**, click the web icon `</>`, register an app named `maeen`, and copy the `firebaseConfig` values into `js/live-config.js`.

Create the database before step 6, otherwise `databaseURL` is missing from the settings.

The values in `firebaseConfig` are not secret: every visitor's browser receives them. Access is controlled by the security rules.

## Limits

The free Spark plan allows 100 simultaneous connections to the database, counting the host and every open player or host page. Larger events need the pay-as-you-go Blaze plan.

## Data kept

| Data | Who can read it | How long |
|---|---|---|
| Host's quizzes and groups | That host only | Until the host deletes them |
| Game, nicknames, answers, scores | People with the game code; answers only the host | Deleted when the host ends the game. Abandoned games are removed the next time that host opens the dashboard after 12 hours |
| Answer key during a game | The host only | Deleted with the game |

## Checks

```powershell
node --test tests/live.test.js
```

`live/rules.check.js` tests the security rules offline; its header explains how to run it. After changing `database.rules.json`, publish the new rules in the Firebase console too.
