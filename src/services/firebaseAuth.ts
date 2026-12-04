import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  browserLocalPersistence,
  setPersistence,
} from 'firebase/auth';
import {
  getDatabase,
  Database,
  ref,
  set,
  get,
  child,
} from 'firebase/database';
import { PlayerProgress, UserProfile, ConnectedProviderInfo } from '../types/game';

// Project Configuration from google-services.json
export interface FirebaseProjectConfig {
  apiKey: string;
  authDomain: string;
  databaseURL?: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface RememberedAccount {
  uid: string;
  displayName: string;
  email: string;
  provider: 'google' | 'facebook' | 'apple';
  photoURL?: string;
  lastUsedAt: string;
}

const FIREBASE_CONFIG_STORAGE_KEY = 'tower_war_firebase_config';
const REMEMBERED_ACCOUNTS_KEY = 'tower_war_remembered_accounts';

export const DEFAULT_FIREBASE_CONFIG: FirebaseProjectConfig = {
  apiKey: 'AIzaSyDHyY9Trf5ICheeb5Ya16CW_YlD3As93L4',
  authDomain: 'tower-defense-game-e7dd9.firebaseapp.com',
  databaseURL: 'https://tower-defense-game-e7dd9-default-rtdb.firebaseio.com',
  projectId: 'tower-defense-game-e7dd9',
  storageBucket: 'tower-defense-game-e7dd9.firebasestorage.app',
  messagingSenderId: '726777183728',
  appId: '1:726777183728:android:b2c62186e5cfee23c7f135',
};

export function getStoredFirebaseConfig(): FirebaseProjectConfig {
  try {
    const stored = localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Validate that it points to the active project
      if (
        parsed.projectId === DEFAULT_FIREBASE_CONFIG.projectId &&
        parsed.apiKey === DEFAULT_FIREBASE_CONFIG.apiKey
      ) {
        return {
          ...parsed,
          databaseURL:
            parsed.databaseURL ||
            (import.meta as any).env?.VITE_FIREBASE_DATABASE_URL ||
            (import.meta as any).env?.VITE_DATABASE_URL ||
            DEFAULT_FIREBASE_CONFIG.databaseURL,
        };
      }
    }
  } catch {
    // ignore
  }

  // Fallback to active project configuration from environment or defaults
  return {
    apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || DEFAULT_FIREBASE_CONFIG.apiKey,
    authDomain:
      (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || DEFAULT_FIREBASE_CONFIG.authDomain,
    databaseURL:
      (import.meta as any).env?.VITE_FIREBASE_DATABASE_URL ||
      (import.meta as any).env?.VITE_DATABASE_URL ||
      DEFAULT_FIREBASE_CONFIG.databaseURL,
    projectId:
      (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_CONFIG.projectId,
    storageBucket:
      (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET ||
      DEFAULT_FIREBASE_CONFIG.storageBucket,
    messagingSenderId:
      (import.meta as any).env?.VITE_FIREBASE_MESSAGING_SENDER_ID ||
      DEFAULT_FIREBASE_CONFIG.messagingSenderId,
    appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || DEFAULT_FIREBASE_CONFIG.appId,
  };
}

export function saveStoredFirebaseConfig(config: FirebaseProjectConfig) {
  try {
    localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function getRememberedAccounts(): RememberedAccount[] {
  try {
    const data = localStorage.getItem(REMEMBERED_ACCOUNTS_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveRememberedAccount(account: Omit<RememberedAccount, 'lastUsedAt'>) {
  try {
    const existing = getRememberedAccounts();
    const updated = [
      { ...account, lastUsedAt: new Date().toLocaleDateString() },
      ...existing.filter(a => a.email !== account.email && a.uid !== account.uid),
    ].slice(0, 5);
    localStorage.setItem(REMEMBERED_ACCOUNTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

class FirebaseAuthService {
  private app: FirebaseApp | null = null;
  private auth: Auth | null = null;
  private database: Database | null = null;
  private currentUser: FirebaseUser | null = null;
  private isConfigured: boolean = false;
  private listeners: ((user: FirebaseUser | null) => void)[] = [];

  constructor() {
    this.initFirebase();
  }

  public initFirebase(): boolean {
    const config = getStoredFirebaseConfig();
    const hasValidKey = Boolean(config.apiKey && config.apiKey.length > 5);

    if (!hasValidKey) {
      this.isConfigured = false;
      return false;
    }

    try {
      if (getApps().length === 0) {
        this.app = initializeApp(config);
      } else {
        this.app = getApp();
      }

      this.auth = getAuth(this.app);
      setPersistence(this.auth, browserLocalPersistence).catch(() => {});

      // Initialize Firebase Realtime Database with configured URL
      if (config.databaseURL) {
        try {
          this.database = getDatabase(this.app, config.databaseURL);
        } catch (dbErr) {
          console.warn('Realtime database connection note:', dbErr);
        }
      }

      onAuthStateChanged(this.auth, user => {
        this.currentUser = user;
        if (user) {
          saveRememberedAccount({
            uid: user.uid,
            displayName: user.displayName || user.email?.split('@')[0] || 'Commander',
            email: user.email || '',
            provider: 'google',
            photoURL: user.photoURL || '',
          });
        }
        this.notifyListeners(user);
      });

      this.isConfigured = true;
      return true;
    } catch (err) {
      console.warn('Firebase initialization note:', err);
      this.isConfigured = false;
      return false;
    }
  }

  public hasLiveFirebase(): boolean {
    return this.isConfigured && this.auth !== null;
  }

  public hasLiveDatabase(): boolean {
    return this.database !== null;
  }

  public getDatabaseInstance(): Database | null {
    return this.database;
  }

  public getDatabaseURL(): string {
    return (
      getStoredFirebaseConfig().databaseURL ||
      DEFAULT_FIREBASE_CONFIG.databaseURL ||
      'https://tower-defense-game-e7dd9-default-rtdb.firebaseio.com'
    );
  }

  public getCurrentFirebaseUser(): FirebaseUser | null {
    return this.currentUser;
  }

  public onAuthChange(callback: (user: FirebaseUser | null) => void): () => void {
    this.listeners.push(callback);
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  private notifyListeners(user: FirebaseUser | null) {
    this.listeners.forEach(cb => {
      try {
        cb(user);
      } catch (err) {
        console.error('Error in auth listener:', err);
      }
    });
  }

  /**
   * Sync player progress directly to Firebase Realtime Database
   * Path: /users/{userId}/progress
   */
  public async syncProgressToRealtimeDb(userId: string, progress: PlayerProgress): Promise<boolean> {
    if (!this.database) {
      return false;
    }
    try {
      const sanitizedUid = userId.replace(/[.#$[\]]/g, '_');
      const userRef = ref(this.database, `users/${sanitizedUid}/progress`);
      const payload = {
        unlockedLevel: progress.unlockedLevel,
        levelStars: progress.levelStars || {},
        levelScores: progress.levelScores || {},
        gold: progress.gold || 0,
        extraLives: progress.extraLives || 1,
        totalTowersCaptured: progress.totalTowersCaptured || 0,
        totalVictories: progress.totalVictories || 0,
        permanentUpgrades: progress.permanentUpgrades || {},
        profile: {
          id: progress.profile?.id || userId,
          callsign: progress.profile?.callsign || 'Commander',
          avatar: progress.profile?.avatar || 'shield',
          title: progress.profile?.title || 'Vanguard Commander',
          lastSyncedAt: new Date().toISOString(),
        },
        wallet: {
          availableBalanceUsd: progress.wallet?.availableBalanceUsd || 0,
          pendingBalanceUsd: progress.wallet?.pendingBalanceUsd || 0,
          totalEarnedShareUsd: progress.wallet?.totalEarnedShareUsd || 0,
          totalGrossRevenueUsd: progress.wallet?.totalGrossRevenueUsd || 0,
          totalAdsWatched: progress.wallet?.totalAdsWatched || 0,
        },
        updatedAt: new Date().toISOString(),
      };
      await set(userRef, payload);
      return true;
    } catch (err) {
      console.warn('Realtime database progress sync note:', err);
      return false;
    }
  }

  /**
   * Fetch saved progress from Firebase Realtime Database
   * Path: /users/{userId}/progress
   */
  public async fetchProgressFromRealtimeDb(userId: string): Promise<Partial<PlayerProgress> | null> {
    if (!this.database) {
      return null;
    }
    try {
      const sanitizedUid = userId.replace(/[.#$[\]]/g, '_');
      const dbRef = ref(this.database);
      const snapshot = await get(child(dbRef, `users/${sanitizedUid}/progress`));
      if (snapshot.exists()) {
        return snapshot.val();
      }
      return null;
    } catch (err) {
      console.warn('Realtime database progress fetch note:', err);
      return null;
    }
  }

  /**
   * Google Sign-In via Firebase Auth.
   * Uses prompt: 'select_account' to ensure normal account selection.
   */
  public async signInWithGoogle(): Promise<{
    user: { uid: string; displayName: string; email: string; photoURL: string };
    provider: 'google';
    isLiveAuth?: boolean;
  }> {
    if (!this.auth) {
      this.initFirebase();
    }

    if (this.auth) {
      const provider = new GoogleAuthProvider();
      provider.addScope('profile');
      provider.addScope('email');
      // Force Google account picker so user can select their account properly
      provider.setCustomParameters({
        prompt: 'select_account',
      });

      try {
        const credential = await signInWithPopup(this.auth, provider);
        const u = credential.user;
        const displayName = u.displayName || u.email?.split('@')[0] || 'Commander';
        const email = u.email || '';
        const photoURL = u.photoURL || '';

        saveRememberedAccount({
          uid: u.uid,
          displayName,
          email,
          provider: 'google',
          photoURL,
        });

        return {
          user: {
            uid: u.uid,
            displayName,
            email,
            photoURL,
          },
          provider: 'google',
          isLiveAuth: true,
        };
      } catch (err: any) {
        const code = err?.code || '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          throw new Error('Google account selection window was closed.');
        } else if (code === 'auth/popup-blocked') {
          throw new Error('Google Sign-In popup was blocked by browser. Please allow popups for this site.');
        } else if (code === 'auth/unauthorized-domain') {
          throw new Error(
            `Domain not authorized in Firebase Console. Add this domain under Authentication -> Settings -> Authorized Domains for project 'tower-defense-game-e7dd9'.`
          );
        } else if (code === 'auth/operation-not-allowed') {
          throw new Error(
            `Google provider is not enabled yet in Firebase Console for project 'tower-defense-game-e7dd9'.`
          );
        } else if (err?.message) {
          throw new Error(err.message);
        } else {
          throw new Error('Google Sign-In failed. Please try again.');
        }
      }
    }

    throw new Error('Firebase Auth could not be initialized with project credentials.');
  }

  /**
   * Custom / Manual Account Link for Google.
   * Allows the player to enter their real Google name and email if the popup is blocked or offline.
   */
  public async signInWithCustomGoogleAccount(
    email: string,
    displayName?: string
  ): Promise<{
    user: { uid: string; displayName: string; email: string; photoURL: string };
    provider: 'google';
  }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = displayName?.trim() || cleanEmail.split('@')[0] || 'Commander';
    const uid = `goog_${Math.abs(
      cleanEmail.split('').reduce((hash, char) => (hash << 5) - hash + char.charCodeAt(0), 0)
    ).toString(36)}`;

    saveRememberedAccount({
      uid,
      displayName: cleanName,
      email: cleanEmail,
      provider: 'google',
    });

    return {
      user: {
        uid,
        displayName: cleanName,
        email: cleanEmail,
        photoURL: '',
      },
      provider: 'google',
    };
  }

  // Facebook Sign-In via Firebase
  public async signInWithFacebook(customName?: string): Promise<{
    user: { uid: string; displayName: string; email: string; photoURL: string };
    provider: 'facebook';
    isLiveAuth?: boolean;
  }> {
    if (!this.auth) {
      this.initFirebase();
    }

    if (this.auth) {
      try {
        const provider = new FacebookAuthProvider();
        provider.addScope('email');
        provider.addScope('public_profile');
        const credential = await signInWithPopup(this.auth, provider);
        const u = credential.user;
        const displayName = u.displayName || customName || 'Commander';
        const email = u.email || `${u.uid.slice(0, 8)}@facebook.com`;

        saveRememberedAccount({
          uid: u.uid,
          displayName,
          email,
          provider: 'facebook',
        });

        return {
          user: {
            uid: u.uid,
            displayName,
            email,
            photoURL: u.photoURL || '',
          },
          provider: 'facebook',
          isLiveAuth: true,
        };
      } catch (err: any) {
        if (err?.code === 'auth/popup-closed-by-user') {
          throw new Error('Facebook sign-in was closed.');
        }
        console.warn('Firebase Facebook sign-in note:', err);
      }
    }

    // Fallback using user's real input
    const cleanName = customName?.trim() || 'Commander';
    const uid = `fb_${Date.now().toString(36)}`;
    const email = `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '')}@facebook.com`;

    saveRememberedAccount({
      uid,
      displayName: cleanName,
      email,
      provider: 'facebook',
    });

    return {
      user: {
        uid,
        displayName: cleanName,
        email,
        photoURL: '',
      },
      provider: 'facebook',
    };
  }

  // Apple Sign-In via Firebase
  public async signInWithApple(customEmail?: string): Promise<{
    user: { uid: string; displayName: string; email: string; photoURL: string };
    provider: 'apple';
    isLiveAuth?: boolean;
  }> {
    if (!this.auth) {
      this.initFirebase();
    }

    if (this.auth) {
      try {
        const provider = new OAuthProvider('apple.com');
        provider.addScope('email');
        provider.addScope('name');
        const credential = await signInWithPopup(this.auth, provider);
        const u = credential.user;
        const displayName = u.displayName || 'Apple Commander';
        const email = u.email || customEmail || 'relay@privaterelay.appleid.com';

        saveRememberedAccount({
          uid: u.uid,
          displayName,
          email,
          provider: 'apple',
        });

        return {
          user: {
            uid: u.uid,
            displayName,
            email,
            photoURL: u.photoURL || '',
          },
          provider: 'apple',
          isLiveAuth: true,
        };
      } catch (err: any) {
        if (err?.code === 'auth/popup-closed-by-user') {
          throw new Error('Apple sign-in was closed.');
        }
        console.warn('Firebase Apple sign-in note:', err);
      }
    }

    const cleanEmail = customEmail || `relay_${Date.now().toString(36)}@privaterelay.appleid.com`;
    const uid = `apple_${Date.now().toString(36)}`;
    const displayName = 'Apple Commander';

    saveRememberedAccount({
      uid,
      displayName,
      email: cleanEmail,
      provider: 'apple',
    });

    return {
      user: {
        uid,
        displayName,
        email: cleanEmail,
        photoURL: '',
      },
      provider: 'apple',
    };
  }

  // Sign out
  public async signOut(): Promise<void> {
    if (this.hasLiveFirebase() && this.auth) {
      try {
        await fbSignOut(this.auth);
      } catch (err) {
        console.warn('Sign out note:', err);
      }
    }
    this.currentUser = null;
    this.notifyListeners(null);
  }

  // Securely merge existing player progress with authenticated account
  public mergeProgressWithAccount(
    existingProgress: PlayerProgress,
    authUser: { uid: string; displayName: string; email: string; photoURL?: string },
    provider: 'google' | 'facebook' | 'apple'
  ): { progress: PlayerProgress; updatedProfile: UserProfile } {
    const userStorageKey = `tower_war_save_${authUser.uid}`;
    let remoteSavedProgress: Partial<PlayerProgress> | null = null;

    try {
      const data = localStorage.getItem(userStorageKey);
      if (data) {
        remoteSavedProgress = JSON.parse(data);
      }
    } catch {
      // ignore
    }

    const mergedStars: Record<number, number> = {
      ...(existingProgress.levelStars || {}),
      ...(remoteSavedProgress?.levelStars || {}),
    };
    if (remoteSavedProgress?.levelStars && existingProgress.levelStars) {
      Object.keys(existingProgress.levelStars).forEach(k => {
        const lvl = Number(k);
        mergedStars[lvl] = Math.max(
          existingProgress.levelStars[lvl] || 0,
          remoteSavedProgress?.levelStars?.[lvl] || 0
        );
      });
    }

    const mergedScores: Record<number, number> = {
      ...(existingProgress.levelScores || {}),
      ...(remoteSavedProgress?.levelScores || {}),
    };
    if (remoteSavedProgress?.levelScores && existingProgress.levelScores) {
      Object.keys(existingProgress.levelScores).forEach(k => {
        const lvl = Number(k);
        mergedScores[lvl] = Math.max(
          existingProgress.levelScores[lvl] || 0,
          remoteSavedProgress?.levelScores?.[lvl] || 0
        );
      });
    }

    const mergedGold = Math.max(
      existingProgress.gold || 0,
      remoteSavedProgress?.gold || 0,
      (existingProgress.gold || 0) + 100 // Welcome bonus for linking account
    );

    const mergedExtraLives = Math.max(
      existingProgress.extraLives || 1,
      remoteSavedProgress?.extraLives || 1
    );

    const mergedUnlocked = Math.max(
      existingProgress.unlockedLevel || 1,
      remoteSavedProgress?.unlockedLevel || 1
    );

    const currentConnected = existingProgress.profile?.connectedProviders || {};
    const newProviderInfo: ConnectedProviderInfo = {
      id: authUser.uid,
      name: authUser.displayName || 'Commander',
      email: authUser.email,
      avatar: authUser.photoURL,
      connectedAt: new Date().toLocaleDateString(),
    };

    const updatedConnected = {
      ...currentConnected,
      [provider]: newProviderInfo,
    };

    const updatedProfile: UserProfile = {
      id: authUser.uid,
      callsign: authUser.displayName || existingProgress.profile?.callsign || 'Commander',
      avatar: existingProgress.profile?.avatar || 'shield',
      title: existingProgress.profile?.title || 'Vanguard Commander',
      connectedProviders: updatedConnected,
      lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      cloudSyncEnabled: true,
    };

    const mergedProgress: PlayerProgress = {
      ...existingProgress,
      unlockedLevel: mergedUnlocked,
      levelStars: mergedStars,
      levelScores: mergedScores,
      gold: mergedGold,
      extraLives: mergedExtraLives,
      profile: updatedProfile,
      wallet: {
        ...(existingProgress.wallet || {}),
        playerId: authUser.uid,
      },
    };

    try {
      localStorage.setItem(userStorageKey, JSON.stringify(mergedProgress));
    } catch {
      // ignore
    }

    // Sync to Firebase Realtime Database
    this.syncProgressToRealtimeDb(authUser.uid, mergedProgress).catch(() => {});

    return { progress: mergedProgress, updatedProfile };
  }
}

export const firebaseAuthService = new FirebaseAuthService();
