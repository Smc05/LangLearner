# Firebase Setup for Web App

## Quick Setup Steps

### 1. Register Web App in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Open your project: **langlearner-519ff**
3. Click on the ⚙️ (gear icon) → Project settings
4. Scroll down to "Your apps" section
5. Click on the **</>** (Web) icon to add a web app
6. Enter a nickname (e.g., "LangLearner Web")
7. Click "Register app"
8. Copy the web API key and app ID from the configuration

### 2. Update Firebase Config in app.js

Open `webapp/app.js` and update the `firebaseConfig` object (around line 2):

```javascript
const firebaseConfig = {
    apiKey: "YOUR_WEB_API_KEY",        // Replace with Web API key from step 1
    authDomain: "langlearner-519ff.firebaseapp.com",
    databaseURL: "https://langlearner-519ff-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "langlearner-519ff",
    storageBucket: "langlearner-519ff.firebasestorage.app",
    messagingSenderId: "800073000542",
    appId: "YOUR_WEB_APP_ID"           // Replace with Web App ID from step 1
};
```

### 3. Verify Firebase Realtime Database Rules

In Firebase Console → Realtime Database → Rules tab, ensure rules allow read/write:

**For Development:**
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

**For Production (recommended):**
```json
{
  "rules": {
    "directories": {
      ".read": true,
      ".write": true
    },
    "translationCache": {
      ".read": true,
      ".write": true
    }
  }
}
```

### 4. Test the Web App

1. Open `index.html` in a web browser or serve it using a local server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx http-server
   
   # Using Live Server in VS Code
   Right-click index.html → Open with Live Server
   ```

2. Open browser console (F12) to check for Firebase initialization:
   - Should see: "Firebase initialized successfully"
   - Should see: "Using Firebase for storage"

3. Test real-time sync:
   - Create a directory in the web app
   - Open the Flutter app → it should appear automatically
   - Add a word in Flutter → it should sync to web app

## Features with Firebase

✅ **Real-time Directory Sync**: Directories created/deleted sync across all devices  
✅ **Real-time Import Text**: Text editing syncs in real-time (500ms debounce)  
✅ **Translation Cache**: Translations saved to Firebase (1s debounce)  
✅ **Offline Fallback**: LocalStorage used when Firebase is unavailable  
✅ **Cursor Preservation**: Cursor position maintained during real-time updates  

## Troubleshooting

### "Firebase not initialized"
- Check that Web API Key and App ID are correctly set in `app.js`
- Verify Firebase SDK scripts are loaded in HTML files
- Check browser console for errors

### Data not syncing
- Verify Firebase Realtime Database rules allow read/write
- Check network tab in browser dev tools for Firebase requests
- Ensure both devices are connected to the internet

### LocalStorage fallback
- Web app automatically falls back to localStorage if Firebase fails
- Check console for Firebase errors
- Verify Firebase project is active and billing is enabled

## Database Structure

```
langlearner-519ff-rtdb/
├── directories/
│   ├── <directory-id>/
│   │   ├── id: string
│   │   ├── name: string
│   │   ├── color: string (hex)
│   │   ├── importText: string
│   │   └── words: array
│   │       └── { id, text, translation }
│   └── ...
└── translationCache/
    └── <sanitized-phrase>: translation
```

## Security Notes

⚠️ **Important**: The current development rules allow unrestricted access. For production:

1. Add Firebase Authentication
2. Implement user-specific security rules
3. Add rate limiting for translations
4. Consider Cloud Functions for sensitive operations

## API Limits

- **Firebase Realtime Database**: 100 concurrent connections on free tier
- **DeepL Translation**: 500,000 characters/month on free tier
- Web app includes CORS proxy and mock translation fallback

---

For Flutter app Firebase setup, see: `../FIREBASE_SETUP.md`
