# ABC Buddy 1.0.0

Two installable learning apps for young children, in one repository.

| Folder | Main language | Second language |
|---|---|---|
| `english-urdu/` | English | Urdu |
| `norsk-english/` | Norsk | English |

---

## Description 1: English + اردو

**ABC Buddy English–Urdu** helps young children learn letters, numbers and words. English comes first, and Urdu follows on the same card.

- **Letters:** A to Z, each with a picture word. Swap in your own word and photo.
- **Numbers:** 1 to 20 with counting pictures. Add your own numbers.
- **Words:** family, animals, food and more, with spelling. Add words, photos and categories.
- **Draw:** trace capital letters, small letters and digits with a finger.
- **Games:** Find it, Pop balloons, Memory and Build the word, with stars and stickers.
- **Your voice:** record a parent or grandparent saying any word.
- **Works offline** after the first visit, and picks up new versions when online.

<div dir="rtl" lang="ur">

**اے بی سی بڈی (انگریزی – اردو)** چھوٹے بچوں کو حروف، گنتی اور الفاظ سکھانے والی ایپ ہے۔ پہلے انگریزی آتی ہے اور ساتھ اردو۔

- **حروف:** اے سے زیڈ تک، ہر حرف کے ساتھ تصویر اور لفظ۔ آپ اپنا لفظ اور تصویر بھی لگا سکتے ہیں۔
- **گنتی:** ایک سے بیس تک، گننے والی تصویروں کے ساتھ۔ مزید نمبر بھی شامل کیے جا سکتے ہیں۔
- **الفاظ:** خاندان، جانور، کھانا اور بہت کچھ، ہجے کے ساتھ۔
- **لکھنا:** انگریزی حروف اور ہندسوں پر انگلی پھیر کر لکھنے کی مشق۔
- **کھیل:** ڈھونڈو، غبارے پھوڑو، یادداشت اور لفظ بناؤ، ستاروں اور اسٹیکرز کے ساتھ۔
- **اپنی آواز:** امی، ابو، نانی یا دادی کی آواز میں لفظ ریکارڈ کریں۔
- **انٹرنیٹ کے بغیر** بھی چلتی ہے، اور انٹرنیٹ ملنے پر نیا ورژن لے لیتی ہے۔

</div>

---

## Beskrivelse 2: Norsk + English

**ABC Buddy Norsk–English** hjelper små barn å lære bokstaver, tall og ord. Norsk kommer først, og engelsk står under.

- **Bokstaver:** A til Å, hver med et bildeord. Bytt til egne ord og bilder.
- **Tall:** 1 til 20 med tellebilder. Legg til egne tall.
- **Ord:** familie, dyr, mat og mer, med staving. Legg til ord, bilder og kategorier.
- **Tegn:** følg store og små bokstaver og tall med fingeren.
- **Lek:** Finn den, Sprett ballonger, Huskespill og Bygg ordet, med stjerner og klistremerker.
- **Egen stemme:** ta opp en voksen som sier ordet.
- **Virker uten nett** etter første besøk, og henter nye versjoner når enheten er på nett.

**In English:** A Norwegian-first app with English under every word. It covers letters A to Å, numbers, words, tracing, four games, stickers, family photos and your own voice recordings, and it works offline.

---

## Put it on GitHub (once)

1. Unzip the file on a computer.
2. On github.com create a **public** repository, for example `abc-buddy`. (Free GitHub Pages needs a public one. Only the app code goes there.)
3. **Add file > Upload files**, drag in everything *inside* the `abc-buddy` folder (the folders too), then **Commit changes**.
4. **Settings > Pages > Deploy from a branch > main > / (root) > Save**.
5. After a few minutes: `https://YOURNAME.github.io/abc-buddy/`

## Install on a phone or tablet

- **Android:** open the app you want in Chrome > menu > **Install app**.
- **iPhone / iPad:** open it in Safari > Share > **Add to Home Screen**.

Both apps can be installed side by side. Each keeps its own words, photos and stars.

## Release an update (owner only)

Upload the changed files to the same repository and raise the number in `version.json`. Devices that are online get the new version.

## Licence

Copyright © 2026 Saher Tariq. Free to use, change and share for non-commercial purposes, with credit. Kindergartens, schools, teachers and tutors may use it freely in their teaching, paid or unpaid. Selling the app, charging for access or adding adverts needs written permission. See [LICENSE.txt](LICENSE.txt).

**Bugs and new features:** please [open an issue](../../issues). Do not attach backup files or photos of children.

## Your photos and recordings

- The app saves them in its own storage on your device and never uploads them.
- **Save a backup** makes a file that contains them. If you send or upload that file, they go with it.
- Your phone's own cloud backup or photo sync works outside the app. Check its settings.

## Updates keep your content

Added words, photos, recordings, numbers and stars are stored apart from the app files, so an update replaces the app and leaves them in place. They are lost if you clear the browser's site data, delete the home-screen app on iPhone/iPad, or move to a different web address. **Save a backup first.**

Owner: to keep this true, don't rename the storage name (`abcb3-` in `shared/app.js`) or the English words in `shared/data.js`, which identify your edits to starter words.

## Good to know

- **Urdu speech** depends on the device having an Urdu voice. iPhone and iPad have none, so use **Record**. On Android, install it through *Speech Services by Google*.
- Deleting the home-screen icon on iPhone/iPad also deletes saved words. Save a backup first.
- Please have a fluent reader check the Urdu.

## Suggested next features

1. **Parent lock** on settings and delete buttons, so a child can't remove words. (I would do this first.)
2. **Urdu alphabet** (ا ب پ) with sounds and tracing.
3. **Play-time timer** that ends with a friendly "see you tomorrow".
4. **Progress page** showing which letters and numbers need practice.
5. **Colours, shapes, days and months.**
6. **Child profiles**, each with their own stars and stickers.
7. **Family word pack** you can send to grandparents' devices.
8. **Short sentences and picture stories** ("The cat is on the bed").
