// Firebase Configuration and Service
const firebaseConfig = {
    apiKey: "AIzaSyAnT7c-7frxgUCQ-UUj47Fzpktf4xIcXAA",
    authDomain: "langlearner-519ff.firebaseapp.com",
    databaseURL: "https://langlearner-519ff-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "langlearner-519ff",
    storageBucket: "langlearner-519ff.firebasestorage.app",
    messagingSenderId: "800073000542",
    appId: "1:800073000542:web:a44a3a8a9027bad941b6cf",
    measurementId: "G-CTFQ65983J"
};

class FirebaseService {
    constructor() {
        this.initialized = false;
        this.db = null;
        this.initializeFirebase();
    }

    initializeFirebase() {
        try {
            if (typeof firebase !== 'undefined' && !firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
                this.db = firebase.database();
                this.initialized = true;
                console.log('Firebase initialized successfully');
            } else if (typeof firebase !== 'undefined' && firebase.apps.length > 0) {
                this.db = firebase.database();
                this.initialized = true;
            }
        } catch (error) {
            console.error('Firebase initialization error:', error);
            this.initialized = false;
        }
    }

    sanitizeKey(key) {
        return key.replace(/[\.\$#\[\]\/]/g, '_');
    }

    async saveDirectories(directories) {
        if (!this.initialized) throw new Error('Firebase not initialized');
        
        const directoriesRef = this.db.ref('directories');
        const updates = {};
        
        directories.forEach(dir => {
            updates[this.sanitizeKey(dir.id)] = dir;
        });
        
        await directoriesRef.set(updates);
    }

    async loadDirectories() {
        if (!this.initialized) throw new Error('Firebase not initialized');
        
        const snapshot = await this.db.ref('directories').once('value');
        const data = snapshot.val();
        
        if (!data) return [];
        
        return Object.values(data);
    }

    watchDirectories(callback) {
        if (!this.initialized) return () => {};
        
        const directoriesRef = this.db.ref('directories');
        
        const listener = directoriesRef.on('value', (snapshot) => {
            const data = snapshot.val();
            callback(data ? Object.values(data) : []);
        });
        
        // Return unsubscribe function
        return () => directoriesRef.off('value', listener);
    }

    async saveDirectory(directory) {
        if (!this.initialized) throw new Error('Firebase not initialized');
        
        const dirRef = this.db.ref(`directories/${this.sanitizeKey(directory.id)}`);
        await dirRef.set(directory);
    }

    async deleteDirectory(directoryId) {
        if (!this.initialized) throw new Error('Firebase not initialized');
        
        const dirRef = this.db.ref(`directories/${this.sanitizeKey(directoryId)}`);
        await dirRef.remove();
    }

    async updateDirectoryImportText(directoryId, importText) {
        if (!this.initialized) throw new Error('Firebase not initialized');
        
        const textRef = this.db.ref(`directories/${this.sanitizeKey(directoryId)}/importText`);
        await textRef.set(importText);
    }

    watchDirectoryImportText(directoryId, callback) {
        if (!this.initialized) return () => {};
        
        const textRef = this.db.ref(`directories/${this.sanitizeKey(directoryId)}/importText`);
        
        const listener = textRef.on('value', (snapshot) => {
            callback(snapshot.val() || '');
        });
        
        return () => textRef.off('value', listener);
    }

    async saveTranslation(phrase, translation) {
        if (!this.initialized) throw new Error('Firebase not initialized');
        
        const cacheRef = this.db.ref(`translationCache/${this.sanitizeKey(phrase)}`);
        await cacheRef.set({
            phrase: phrase,
            translation: translation,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    }

    async loadTranslationCache() {
        if (!this.initialized) throw new Error('Firebase not initialized');
        
        const snapshot = await this.db.ref('translationCache').once('value');
        const data = snapshot.val();
        
        if (!data) return {};
        
        // Convert Firebase object to Map
        const cache = {};
        Object.keys(data).forEach(key => {
            const value = data[key];
            if (value && typeof value === 'object' && value.phrase && value.translation) {
                // New format with object structure
                cache[value.phrase] = value.translation;
            } else if (typeof value === 'string') {
                // Old format - just the string (for backward compatibility)
                cache[key] = value;
            }
        });
        
        return cache;
    }
}

// Storage Service
class StorageService {
    constructor() {
        this.STORAGE_KEY = 'englishlearner_directories';
        this.VIEW_PREF_KEY = 'englishlearner_view_preference';
        this.CACHE_KEY = 'englishlearner_translation_cache';
        this.firebaseService = new FirebaseService();
        this.useFirebase = this.firebaseService.initialized;
        
        if (this.useFirebase) {
            console.log('Using Firebase for storage');
        } else {
            console.warn('Firebase not available, using localStorage only');
        }
    }

    async loadDirectories() {
        if (this.useFirebase) {
            try {
                const dirs = await this.firebaseService.loadDirectories();
                // Normalize directories to ensure all fields exist
                const normalizedDirs = dirs.map(dir => ({
                    id: dir.id,
                    name: dir.name,
                    color: dir.color,
                    words: (dir.words || []).map(word => ({
                        id: word.id || generateId(),
                        text: word.text || '',
                        translation: word.translation || '',
                        notes: word.notes || null,
                        isLearned: word.isLearned || false,
                        lastReviewed: word.lastReviewed || null,
                        strength: word.strength || null
                    })),
                    isEditable: dir.isEditable !== undefined ? dir.isEditable : true,
                    importText: dir.importText || ''
                }));
                // Also save normalized data to localStorage as backup
                this.saveDirectoriesLocal(normalizedDirs);
                return normalizedDirs;
            } catch (error) {
                console.error('Error loading from Firebase:', error);
                return this.loadDirectoriesLocal();
            }
        } else {
            return this.loadDirectoriesLocal();
        }
    }

    loadDirectoriesLocal() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        if (data) {
            return JSON.parse(data);
        }
        return [];
    }

    async saveDirectories(directories) {
        // Always save to localStorage
        this.saveDirectoriesLocal(directories);
        
        // Also save to Firebase if available
        if (this.useFirebase) {
            try {
                await this.firebaseService.saveDirectories(directories);
            } catch (error) {
                console.error('Error saving to Firebase:', error);
            }
        }
    }

    saveDirectoriesLocal(directories) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(directories));
    }

    async saveDirectory(directory) {
        if (this.useFirebase) {
            try {
                await this.firebaseService.saveDirectory(directory);
            } catch (error) {
                console.error('Error saving directory to Firebase:', error);
            }
        }
    }

    async deleteDirectory(directoryId) {
        if (this.useFirebase) {
            try {
                await this.firebaseService.deleteDirectory(directoryId);
            } catch (error) {
                console.error('Error deleting directory from Firebase:', error);
            }
        }
    }

    async updateDirectoryImportText(directoryId, importText) {
        if (this.useFirebase) {
            try {
                await this.firebaseService.updateDirectoryImportText(directoryId, importText);
            } catch (error) {
                console.error('Error updating import text in Firebase:', error);
            }
        }
    }

    watchDirectories(callback) {
        if (this.useFirebase) {
            return this.firebaseService.watchDirectories(callback);
        }
        return () => {};
    }

    watchDirectoryImportText(directoryId, callback) {
        if (this.useFirebase) {
            return this.firebaseService.watchDirectoryImportText(directoryId, callback);
        }
        return () => {};
    }

    async saveTranslation(phrase, translation) {
        // Save to localStorage cache
        const cache = this.loadTranslationCacheLocal();
        cache[phrase] = translation;
        localStorage.setItem(this.CACHE_KEY, JSON.stringify(cache));
        
        // Save to Firebase
        if (this.useFirebase) {
            try {
                await this.firebaseService.saveTranslation(phrase, translation);
            } catch (error) {
                console.error('Error saving translation to Firebase:', error);
            }
        }
    }

    async loadTranslationCache() {
        if (this.useFirebase) {
            try {
                return await this.firebaseService.loadTranslationCache();
            } catch (error) {
                console.error('Error loading translation cache from Firebase:', error);
                return this.loadTranslationCacheLocal();
            }
        } else {
            return this.loadTranslationCacheLocal();
        }
    }

    loadTranslationCacheLocal() {
        const data = localStorage.getItem(this.CACHE_KEY);
        if (data) {
            return JSON.parse(data);
        }
        return {};
    }

    loadViewPreference() {
        const pref = localStorage.getItem(this.VIEW_PREF_KEY);
        return !(pref === 'false'); // Default to list view
    }

    saveViewPreference(isListView) {
        localStorage.setItem(this.VIEW_PREF_KEY, isListView.toString());
    }
}

// Translation Service
class TranslationService {
    constructor(apiKey, useMock = false) {
        this.apiKey = apiKey || '08618e0d-a0d6-4baa-a131-72d10a48f336:fx';
        this.baseUrl = 'https://api-free.deepl.com/v2';
        this.useMock = useMock;
        // Use CORS proxy to bypass browser restrictions
        this.corsProxy = 'https://corsproxy.io/?';
    }

    // Mock translation for testing without API
    async mockTranslate(text, sourceLang = 'EN', targetLang = 'HU') {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Simple word-by-word mock translation
        const mockDict = {
            'hello': 'helló', 'world': 'világ', 'cat': 'macska', 'dog': 'kutya',
            'house': 'ház', 'car': 'autó', 'book': 'könyv', 'water': 'víz',
            'food': 'étel', 'time': 'idő', 'day': 'nap', 'night': 'éjszaka',
            'good': 'jó', 'bad': 'rossz', 'big': 'nagy', 'small': 'kicsi',
            'yes': 'igen', 'no': 'nem', 'please': 'kérem', 'thank you': 'köszönöm',
            'helló': 'hello', 'világ': 'world', 'macska': 'cat', 'kutya': 'dog',
            'ház': 'house', 'autó': 'car', 'könyv': 'book', 'víz': 'water'
        };
        
        const lowerText = text.toLowerCase();
        if (mockDict[lowerText]) {
            return mockDict[lowerText];
        }
        
        // For longer texts, just add a prefix
        return sourceLang === 'EN' ? `[HU] ${text}` : `[EN] ${text}`;
    }

    async translate(text, sourceLang = 'EN', targetLang = 'HU') {
        // Use mock translation if enabled
        if (this.useMock) {
            return this.mockTranslate(text, sourceLang, targetLang);
        }

        try {
            // Try with CORS proxy
            const url = `${this.corsProxy}${encodeURIComponent(this.baseUrl + '/translate')}`;
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `DeepL-Auth-Key ${this.apiKey}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    text: text,
                    source_lang: sourceLang,
                    target_lang: targetLang
                })
            });

            if (!response.ok) {
                console.warn('DeepL API failed, falling back to mock translation');
                return this.mockTranslate(text, sourceLang, targetLang);
            }

            const data = await response.json();
            return data.translations[0].text;
        } catch (error) {
            console.error('Translation error:', error);
            console.log('Using mock translation as fallback');
            // Fallback to mock translation on error
            return this.mockTranslate(text, sourceLang, targetLang);
        }
    }

    async translateReverse(text) {
        return this.translate(text, 'HU', 'EN');
    }

    async translateBatch(texts, sourceLang = 'EN', targetLang = 'HU') {
        // Use mock or fallback to individual translations
        if (this.useMock) {
            return Promise.all(texts.map(text => this.mockTranslate(text, sourceLang, targetLang)));
        }

        try {
            const url = `${this.corsProxy}${encodeURIComponent(this.baseUrl + '/translate')}`;
            const params = new URLSearchParams();
            texts.forEach(text => params.append('text', text));
            params.append('source_lang', sourceLang);
            params.append('target_lang', targetLang);

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `DeepL-Auth-Key ${this.apiKey}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params
            });

            if (!response.ok) {
                throw new Error('Batch translation failed');
            }

            const data = await response.json();
            return data.translations.map(t => t.text);
        } catch (error) {
            console.error('Batch translation error:', error);
            // Fallback to individual translations
            return Promise.all(texts.map(text => this.translate(text, sourceLang, targetLang)));
        }
    }
}

// Utility functions
function generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        mode: params.get('mode'),
        directoryId: params.get('directoryId')
    };
}

function navigateBack() {
    window.history.back();
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StorageService, TranslationService, generateId, getUrlParams, navigateBack };
}
