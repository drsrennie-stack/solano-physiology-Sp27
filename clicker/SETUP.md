# BIO 005 clicker: one-time setup

This takes about five minutes. You only do it once for the whole term.

1. Make a new Google Sheet in your Drive. Name it "BIO 005 clicker votes".
2. In the sheet, open Extensions, then Apps Script.
3. Delete the starter code. Paste in everything from Code.gs in this folder, then save.
4. Click Project Settings (the gear). Under Script Properties, add a property named TEACHER_KEY. Its value can be any word only you know. That word lets you clear the votes for a card.
5. Click Deploy, then New deployment. Choose Web app.
   - Execute as: Me
   - Who has access: Anyone
6. Click Deploy and approve the permissions Google asks for. Copy the Web app URL. It ends in /exec.
7. Open inclass/clicker-config.js. Paste the URL between the quotes on the url line. Paste your teacher word on the key line if you want the Clear votes button to work. Push that one file.

That's it. Every Core prediction and Problem solver with arrows or A to D choices now shows a QR code on the slide.

## What gets stored

Each vote is one row in the votes tab: the time, the lesson and date, the card number, a random code for the phone, and the choice. No names, emails or student IDs are collected. If a student votes twice, only their last vote counts.

## If you change Code.gs later

Use Deploy, then Manage deployments, then edit the existing deployment and pick a new version. The URL stays the same.
