# English Learner Web App

A web-based vocabulary learning application with text import, translation, and quiz features.

## Features

- **Vocabulary Management**: Add and edit vocabulary with automatic translation
- **Text Import**: Import text and select words to add to vocabulary
- **Smart Translation**: Uses DeepL API with caching for efficiency
- **Quiz Mode**: Test your vocabulary knowledge
- **Directory Organization**: Organize vocabulary into colored directories
- **Local Storage**: All data stored locally in your browser

## Setup

### Quick Start (Mock Translation)
1. Open `index.html` in a modern web browser
2. Translations will use mock/demo mode automatically
3. Start learning!

### Using Real DeepL API

**⚠️ Important: Browser CORS Limitation**

DeepL's API doesn't support direct browser calls due to CORS restrictions. The app now uses:
1. **CORS Proxy** (corsproxy.io) - Temporarily bypasses CORS for testing
2. **Mock Translation Fallback** - Works offline with basic translations

**For Production Use:**
- Create a backend server/API to handle DeepL requests
- Or use serverless functions (Netlify, Vercel, Cloudflare Workers)
- Or use the Flutter app which doesn't have CORS issues

## Usage

### Getting a DeepL API Key
1. Go to https://www.deepl.com/pro-api
2. Sign up for a free account (500,000 characters/month free)
3. Copy your API key from the account settings
4. The app will try to use it via CORS proxy, with mock fallback

### Creating Directories
1. Choose a mode (Vocabulary, Import Text, or Quiz)
2. Click the + button to create a new directory
3. Give it a name and color

### Adding Vocabulary
- **Manual Entry**: Type English words and get automatic Hungarian translations
- **Text Import**: Paste text, select words, and they'll be translated and saved

### Taking Quizzes
1. Select one or more directories
2. Answer questions in both English→Hungarian and Hungarian→English

## Translation Modes

The app works in 3 modes:
1. **Real API via CORS proxy** - Uses corsproxy.io (may be slow/unreliable)
2. **Mock Translation** - Basic word-by-word translation for testing
3. **Cached Translations** - Reuses previously translated phrases

Check browser console for translation status and any errors.

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge)

## Note

All data is stored locally in your browser. Clearing browser data will delete your vocabulary.
