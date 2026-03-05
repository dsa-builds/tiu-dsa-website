# TIU-DSA Website — Complete Deployment Guide
**Author:** Payel Jannat Maliha, VP & Website Builder  
**Tech Stack:** React + Vite + Firebase + Vercel  
**Cost:** 100% Free  
**Estimated total setup time:** 90–120 minutes

---

## What This Guide Covers

| Step | What You'll Do | Time |
|------|---------------|------|
| 1 | Install tools on your computer | 15 min |
| 2 | Set up Firebase (free database) | 20 min |
| 3 | Configure your project files | 10 min |
| 4 | Test locally on your computer | 10 min |
| 5 | Push code to GitHub | 10 min |
| 6 | Deploy to Vercel (live URL) | 10 min |
| 7 | Connect Google Drive gallery | 5 min |
| 8 | Seed initial member data | 10 min |
| 9 | Excel connections (export/import) | 5 min |
| 10 | Maintenance & updates | Reference |

---

## STEP 1 — Install Required Tools

> Do this once. If you already have these, skip ahead.

### Install Node.js (required to run React)

1. Go to **https://nodejs.org**
2. Download the **LTS** version (green button)
3. Run the installer — click Next through everything
4. Open a terminal (on Mac: Terminal app; on Windows: Command Prompt or PowerShell)
5. Verify it works by typing:
   ```
   node --version
   ```
   You should see something like `v20.x.x`

### Install Git (required to upload to GitHub)

1. Go to **https://git-scm.com/downloads**
2. Download for your OS and install with default settings
3. Verify:
   ```
   git --version
   ```

### Create accounts you'll need (all free):

| Service | URL | Purpose |
|---------|-----|---------|
| GitHub | https://github.com | Stores your code |
| Firebase | https://firebase.google.com | Your database (free tier) |
| Vercel | https://vercel.com | Hosts your website (free) |

Sign up for all three using your Google account — it's fastest.

---

## STEP 2 — Set Up Firebase (Your Database)

Firebase is Google's free database. It replaces the `window.storage` that only worked inside Claude.ai.

**Free limits (Spark plan — you will NOT exceed these):**
- 1 GB data storage
- 50,000 reads per day
- 20,000 writes per day
- Real-time sync included

### 2.1 — Create a Firebase Project

1. Go to **https://console.firebase.google.com**
2. Click **"Create a project"**
3. Name it: `tiu-dsa-website`
4. **Disable** Google Analytics (not needed)
5. Click **"Create project"** → wait 30 seconds → Click **"Continue"**

### 2.2 — Set Up Firestore Database

1. In your Firebase project, click **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll secure it later)
4. Select region: `asia-east2` (Hong Kong — closest to Japan)
5. Click **"Enable"**

### 2.3 — Seed Your Initial Member Data

1. In Firestore, click **"Start collection"**
2. Collection ID: `members`
3. Add the first document:
   - Document ID: `s24229555`
   - Add these fields:
     ```
     name         (string)  → Payel Jannat Maliha
     email        (string)  → s24229555@al.tiu.ac.jp
     studentId    (string)  → 24229555
     major        (string)  → Digital Business & Innovation
     role         (string)  → Vice President
     joined       (string)  → 2024-09-01
     payment      (string)  → Confirmed
     ```
   - For progress (map type):
     ```
     progress     (map)
       Excel       → Completed
       SQL         → In Progress
       Power BI    → In Progress
       Tableau     → Not Started
     ```
4. Click **"Save"**

> Repeat this for other founding members, or use the **Import from Excel** button in the Admin panel after deployment.

### 2.4 — Set Firestore Security Rules

1. In Firestore, click the **"Rules"** tab
2. Replace everything with the content from `firestore.rules` in your project folder
3. Click **"Publish"**

### 2.5 — Get Your Firebase Config Keys

1. In Firebase Console, click the **gear icon ⚙** → **"Project settings"**
2. Scroll to **"Your apps"** section
3. Click the web icon **`</>`** → name it `tiu-dsa-web` → click **"Register app"**
4. You'll see a code block like this:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "tiu-dsa-website.firebaseapp.com",
     projectId: "tiu-dsa-website",
     storageBucket: "tiu-dsa-website.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123:web:abc123"
   };
   ```
5. **Keep this page open** — you'll need these values in Step 3.

---

## STEP 3 — Configure Your Project

### 3.1 — Put the Project Files Together

You have received a folder called `tiu-dsa` containing these files:
```
tiu-dsa/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── .env.example
├── firestore.rules
└── src/
    ├── main.jsx
    ├── App.jsx          ← Your full website
    ├── firebase.js      ← Database connection
    └── utils/
        └── excelExport.js  ← Excel import/export
```

### 3.2 — Create Your Environment Variables File

1. In the `tiu-dsa` folder, make a copy of `.env.example`
2. Rename the copy to `.env.local`
3. Open `.env.local` in any text editor (Notepad, VS Code, TextEdit)
4. Fill in your Firebase values from Step 2.5:

```env
VITE_FIREBASE_API_KEY=AIza...your_actual_key...
VITE_FIREBASE_AUTH_DOMAIN=tiu-dsa-website.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tiu-dsa-website
VITE_FIREBASE_STORAGE_BUCKET=tiu-dsa-website.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc123
```

> ⚠️ **IMPORTANT:** Never share `.env.local` with anyone. Never upload it to GitHub. The `.gitignore` file already prevents this automatically.

---

## STEP 4 — Test Locally

Open your terminal, navigate to the `tiu-dsa` folder, then run:

```bash
# Install all dependencies (only needed once)
npm install

# Start the development server
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in 800ms
  ➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in your browser. Your website should load.

**Test checklist before going live:**
- [ ] Home page loads correctly
- [ ] Navigation works (all 8 pages)
- [ ] Join form submits (use an @al.tiu.ac.jp email)
- [ ] New member appears in Firestore Console after submitting
- [ ] Cohort leaderboard shows real member data
- [ ] Admin panel accessible with your VP email (s24229555@al.tiu.ac.jp)
- [ ] Excel Export button downloads a .xlsx file
- [ ] Gallery page loads (Google Drive link, see Step 7)

Stop the server anytime with `Ctrl + C`.

---

## STEP 5 — Push Code to GitHub

GitHub stores your code and connects to Vercel for deployment.

### 5.1 — Create a GitHub Repository

1. Go to **https://github.com/new**
2. Repository name: `tiu-dsa-website`
3. Set to **Public** (required for free Vercel deployment)
4. Do NOT initialize with README
5. Click **"Create repository"**

### 5.2 — Upload Your Code

In your terminal inside the `tiu-dsa` folder:

```bash
# Initialize git
git init

# Add all files
git add .

# Make your first commit
git commit -m "Initial TIU-DSA website deployment"

# Connect to GitHub (replace YOUR_GITHUB_USERNAME)
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/tiu-dsa-website.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Your code is now on GitHub. You can view it at `https://github.com/YOUR_GITHUB_USERNAME/tiu-dsa-website`

> ✅ Note: `.env.local` is in `.gitignore`, so your Firebase keys are **not** uploaded.

---

## STEP 6 — Deploy to Vercel (Make It Live)

Vercel gives you a free public URL, automatic HTTPS, and re-deploys whenever you push code changes.

### 6.1 — Import Your Repository

1. Go to **https://vercel.com/new**
2. Sign in with GitHub
3. Click **"Import"** next to `tiu-dsa-website`
4. Framework preset: **Vite** (Vercel auto-detects this)
5. Click **"Environment Variables"** → Add all 6 variables from your `.env.local`:

| Name | Value |
|------|-------|
| `VITE_FIREBASE_API_KEY` | Your API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Your auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Your project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Your storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Your sender ID |
| `VITE_FIREBASE_APP_ID` | Your app ID |

6. Click **"Deploy"**

Wait ~2 minutes. Vercel will give you a URL like:
```
https://tiu-dsa-website.vercel.app
```

**This is your live website, accessible to everyone worldwide! 🎉**

### 6.2 — Get a Custom Domain (Optional, Still Free)

If TIU can provide a subdomain like `dsa.tiu.ac.jp`, ask IT to point it to your Vercel URL.

Alternatively, Vercel gives you a permanent free URL — the `.vercel.app` domain works perfectly.

---

## STEP 7 — Connect Google Drive Gallery

1. Create a folder in Google Drive called **"TIU-DSA Photos"**
2. Upload your club photos organized into subfolders
3. Right-click the main folder → **"Share"** → **"Anyone with the link"** → **Viewer**
4. Copy the folder URL — it looks like:
   ```
   https://drive.google.com/drive/folders/1aBcDeFgHiJkLmNoPqRsTuVwXyZ
   ```
5. The folder ID is the part after `/folders/`:
   ```
   1aBcDeFgHiJkLmNoPqRsTuVwXyZ
   ```
6. Open `src/App.jsx`, find this line (around line 584):
   ```javascript
   const DRIVE = "https://drive.google.com/drive/folders/YOUR_FOLDER_ID_HERE";
   ```
7. Replace `YOUR_FOLDER_ID_HERE` with your actual folder ID:
   ```javascript
   const DRIVE = "https://drive.google.com/drive/folders/1aBcDeFgHiJkLmNoPqRsTuVwXyZ";
   ```
8. Save the file, commit and push:
   ```bash
   git add src/App.jsx
   git commit -m "Connect real Google Drive gallery"
   git push
   ```
   Vercel auto-deploys within 2 minutes.

---

## STEP 8 — Seed All Member Data

You have two options:

### Option A: Manual (for small numbers)
Add each member directly in Firestore Console (same as Step 2.3).

### Option B: Import from Excel (recommended for 5+ members)

1. Create an Excel file with these columns in Sheet 1 named **"Member Roster"**:
   ```
   #  |  Name  |  Student ID  |  Email  |  Major  |  Role  |  Joined  |  Payment  |  Excel  |  SQL  |  Power BI  |  Tableau
   ```
2. Fill in member data
3. Go to your live Admin panel at `/admin` (login as VP first)
4. Click **"⬆ Import from Excel"**
5. Select your file — all members will be saved to Firebase instantly

---

## STEP 9 — Excel Connections (Full Guide)

### Export to Excel

- Go to Admin panel → Click **"⬇ Export to Excel"**
- Downloads `TIU-DSA_Members_YYYY-MM-DD.xlsx` with 3 sheets:
  - **Member Roster** — all member data
  - **Payment Summary** — confirmed vs pending, total fees collected
  - **Leaderboard** — ranked by progress score with completion %

### Import from Excel

- Prepare a `.xlsx` file using the **Member Roster** format (see Step 8, Option B)
- Admin panel → **"⬆ Import from Excel"**
- All rows are saved/updated in Firebase

### Live Google Sheets Sync (Advanced — Optional)

If you want a Google Sheet that auto-updates with member data:

1. Create a Google Sheet called "TIU-DSA Live Roster"
2. Go to **Extensions → Apps Script**
3. Paste this script:
   ```javascript
   function syncFromFirebase() {
     // Replace with your Firebase project ID and Web API key
     const PROJECT_ID = "your_project_id_here";
     const API_KEY    = "your_api_key_here";
     
     const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/members?key=${API_KEY}`;
     const response = UrlFetchApp.fetch(url);
     const data = JSON.parse(response.getContentText());
     
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Members") 
                   || SpreadsheetApp.getActiveSpreadsheet().insertSheet("Members");
     
     sheet.clearContents();
     sheet.appendRow(["Name","Student ID","Email","Major","Payment","Excel","SQL","Power BI","Tableau","Score"]);
     
     (data.documents || []).forEach(doc => {
       const f = doc.fields;
       const get = (key) => f?.[key]?.stringValue || "";
       const prog = f?.progress?.mapValue?.fields || {};
       const getP = (k) => prog?.[k]?.stringValue || "Not Started";
       const pts = { Completed: 3, "In Progress": 1, "Not Started": 0 };
       const score = ["Excel","SQL","Power BI","Tableau"].reduce((s,t) => s + (pts[getP(t)] || 0), 0);
       
       sheet.appendRow([
         get("name"), get("studentId"), get("email"), get("major"), get("payment"),
         getP("Excel"), getP("SQL"), getP("Power BI"), getP("Tableau"), score
       ]);
     });
   }
   ```
4. Save and run `syncFromFirebase`
5. To auto-sync: **Triggers → Add Trigger → syncFromFirebase → Time-driven → Every hour**

---

## STEP 10 — Maintenance Guide

### Making Content Updates

**To update text, events, programs, or project info:**
1. Open `src/App.jsx` in any text editor
2. Find the section you want to edit (search for keywords)
3. Make changes
4. In terminal: `git add . && git commit -m "Update [what you changed]" && git push`
5. Vercel auto-deploys in ~2 minutes — done!

### Key Sections in App.jsx and What They Control

| Search for this | What it controls |
|-----------------|-----------------|
| `const OWNER =` | VP name, email, student ID |
| `const PROJECTS =` | Project cards and descriptions |
| `const DEMO_MEMBERS =` | Fallback members shown if Firebase is down |
| `YOUR_FOLDER_ID_HERE` | Google Drive gallery link |
| `albums = [` | Gallery album titles/descriptions |
| Events page | Weekly schedule, upcoming events |

### Adding a New Member Manually

Either use the Admin panel (Import Excel) or go to Firebase Console:
1. Firebase Console → Firestore → `members` collection → Add document
2. Document ID: `s[studentID]` (e.g., `s25001234`)
3. Fill in all fields as shown in Step 2.3

### Updating Member Progress

Members update their own progress in the **Cohort Tracker** page by logging in with their TIU email. Changes save to Firebase in real-time and update the leaderboard instantly.

### Confirming Payments

1. Go to Admin panel (login with VP email: s24229555@al.tiu.ac.jp)
2. Find member → Click **"✓ Confirm"** button
3. Status updates in Firebase immediately — member gets full access

### Monthly Maintenance Checklist

| Task | How Often | How |
|------|-----------|-----|
| Confirm new payments | Weekly | Admin panel → Confirm button |
| Export member data backup | Monthly | Admin panel → Export to Excel → Save file |
| Update event schedule | As needed | Edit App.jsx → push to GitHub |
| Check Firebase usage | Monthly | Firebase Console → Usage tab |
| Review Vercel deployments | Monthly | Vercel dashboard → check for errors |

### Annual Handover (When You Graduate)

1. Go to `src/App.jsx` → find `const OWNER =` → update with new VP details
2. In Firebase Console → Add new VP's email to a "admins" collection (future auth upgrade)
3. Give new VP access to: GitHub repo, Firebase project, Vercel project, Google Drive
4. Transfer via GitHub: Settings → Collaborators → Add new VP's GitHub username

---

## Troubleshooting

### "Firebase: Error (auth/invalid-api-key)"
Your `.env.local` values are wrong or not saved properly. Double-check each value against Firebase Console.

### "Members not loading / leaderboard empty"
- Check Firebase Console → Firestore → make sure `members` collection exists
- Check browser console (F12) for error messages
- Verify Firestore rules allow reads

### "Admin panel says Access Denied"
You need to log in with the VP email `s24229555@al.tiu.ac.jp` through the **Join** page first, then navigate to Admin.

### "Vercel deployment failed"
Go to Vercel dashboard → click on the failed deployment → read the error logs. Most common causes:
- Missing environment variables (check Step 6.1)
- Syntax error in App.jsx (run `npm run build` locally first to catch errors)

### "Excel import doesn't work"
- Make sure Sheet 1 is named exactly: `Member Roster` (capital M, capital R)
- Make sure column headers match exactly as shown in Step 8

---

## Free Tier Limits Reference

| Service | Free Limit | Your Expected Usage |
|---------|------------|---------------------|
| Vercel | 100 GB bandwidth/month | ~1 GB (well within) |
| Firebase Firestore reads | 50,000/day | ~200/day |
| Firebase Firestore writes | 20,000/day | ~50/day |
| Firebase storage | 1 GB | ~1 MB |
| Google Drive | 15 GB | Depends on photos |

**You will never hit these limits** unless the site goes truly viral (10,000+ visitors/day).

---

## Quick Reference — Most Common Commands

```bash
# Start development server (test locally)
npm run dev

# Build for production (check for errors)
npm run build

# Deploy updates (after making changes)
git add .
git commit -m "Describe what you changed"
git push
# (Vercel auto-deploys after push — no extra step needed)
```

---

*Guide written for TIU Data Science & Analytics Club | 2026*  
*Website designed & built by Payel Jannat Maliha, Vice President*
