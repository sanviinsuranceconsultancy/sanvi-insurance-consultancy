SANVI INSURANCE CONSULTANCY - STARTER APP

1) Extract this ZIP.
2) Copy the contents into your existing folder: sanvi-insurance-consultancy (replace files when asked).
3) Open that folder in VS Code.
4) In Terminal run: npm install
5) Then run: npm run dev
6) Open the local URL shown by Vite (usually http://localhost:5173).

Firebase project config is already entered in src/firebase.js.
This starter uses Firebase Authentication and Cloud Firestore.

IMPORTANT:
- Do not add real customer records until Firestore rules are tested.
- The existing rules must allow reads/creates for the policies collection and users collection.
- PDF uploads are not included because Firebase Storage requested a billing upgrade.
- Scheduled push notifications are not included yet.
- PWA manifest is included; final hosting/deployment and icon setup remain.
- The commission card currently shows all policies for owner and only own/assigned policies for employee in the UI. Database rules must remain the source of enforcement.
