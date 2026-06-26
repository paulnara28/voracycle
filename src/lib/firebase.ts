import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";
import { AppUser, MarketItem, UserActivityLog } from "../types";

// Firebase Config loaded from firebase-applet-config.json
const firebaseConfig = {
  projectId: "logical-haven-1wrl4",
  appId: "1:738822107032:web:ed72b2d7359682790005ed",
  apiKey: "AIzaSyD6GVVG7HXX2cygb-IQBbJXKqFR34nkspA",
  authDomain: "logical-haven-1wrl4.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-bc56a690-be31-4fd7-9b77-9b1da0c008a8",
  storageBucket: "logical-haven-1wrl4.firebasestorage.app",
  messagingSenderId: "738822107032"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Collection helper for persistent shared app state
const DOC_USERS = doc(db, "app_data", "users");
const DOC_MARKET = doc(db, "app_data", "market");
const DOC_ACTIVITY_LOGS = doc(db, "app_data", "activity_logs");
const DOC_SUPPORT_CHATS = doc(db, "app_data", "support_chats");

// Semaphore flag to prevent infinite loops during sync
export let isSyncingFromFirebase = false;

// Delayed activation of local storage bridge to prevent blank initialization from overwriting Firebase
export let isBridgeActive = false;

// Local cache to deduplicate real-time snapshot and upload triggers to avoid infinite loops
let lastSyncedUsersStr = "";
let lastSyncedMarketStr = "";
let lastSyncedActivityLogsStr = "";
let lastSyncedSupportChatsStr = "";

// Force activate bridge after 2.5 seconds as a safety backup
if (typeof window !== "undefined") {
  setTimeout(() => {
    if (!isBridgeActive) {
      console.log("[FirebaseSync] Safety timeout reached, activating local storage bridge.");
      isBridgeActive = true;
    }
  }, 2500);
}

/**
 * Uploads user list to Firestore
 */
export async function syncUsersToFirebase(users: AppUser[]): Promise<void> {
  if (isSyncingFromFirebase || !isBridgeActive) return;
  const str = JSON.stringify(users);
  if (str === lastSyncedUsersStr) return; // Skip identical data to prevent loops
  
  lastSyncedUsersStr = str;
  try {
    await setDoc(DOC_USERS, { list: users, updatedAt: Date.now() }, { merge: true });
  } catch (error) {
    console.error("Error syncing users to Firebase:", error);
  }
}

/**
 * Downloads user list from Firestore
 */
export async function fetchUsersFromFirebase(): Promise<AppUser[] | null> {
  try {
    const snap = await getDoc(DOC_USERS);
    if (snap.exists()) {
      const list = snap.data().list || null;
      if (list) {
        lastSyncedUsersStr = JSON.stringify(list);
      }
      return list;
    }
  } catch (error) {
    console.error("Error fetching users from Firebase:", error);
  }
  return null;
}

/**
 * Uploads market items to Firestore
 */
export async function syncMarketToFirebase(items: MarketItem[]): Promise<void> {
  if (isSyncingFromFirebase || !isBridgeActive) return;
  const str = JSON.stringify(items);
  if (str === lastSyncedMarketStr) return; // Skip identical data
  
  lastSyncedMarketStr = str;
  try {
    await setDoc(DOC_MARKET, { list: items, updatedAt: Date.now() }, { merge: true });
  } catch (error) {
    console.error("Error syncing market items to Firebase:", error);
  }
}

/**
 * Downloads market items from Firestore
 */
export async function fetchMarketFromFirebase(): Promise<MarketItem[] | null> {
  try {
    const snap = await getDoc(DOC_MARKET);
    if (snap.exists()) {
      const list = snap.data().list || null;
      if (list) {
        lastSyncedMarketStr = JSON.stringify(list);
      }
      return list;
    }
  } catch (error) {
    console.error("Error fetching market items from Firebase:", error);
  }
  return null;
}

/**
 * Uploads activity logs to Firestore
 */
export async function syncActivityLogsToFirebase(logs: UserActivityLog[]): Promise<void> {
  if (isSyncingFromFirebase || !isBridgeActive) return;
  const str = JSON.stringify(logs);
  if (str === lastSyncedActivityLogsStr) return; // Skip identical data
  
  lastSyncedActivityLogsStr = str;
  try {
    await setDoc(DOC_ACTIVITY_LOGS, { list: logs, updatedAt: Date.now() }, { merge: true });
  } catch (error) {
    console.error("Error syncing activity logs to Firebase:", error);
  }
}

/**
 * Uploads support chats to Firestore
 */
export async function syncSupportChatsToFirebase(chats: any[]): Promise<void> {
  if (isSyncingFromFirebase || !isBridgeActive) return;
  const str = JSON.stringify(chats);
  if (str === lastSyncedSupportChatsStr) return; // Skip identical data
  
  lastSyncedSupportChatsStr = str;
  try {
    await setDoc(DOC_SUPPORT_CHATS, { list: chats, updatedAt: Date.now() }, { merge: true });
  } catch (error) {
    console.error("Error syncing support chats to Firebase:", error);
  }
}

/**
 * Set up real-time listener for multi-device sync
 */
export function setupRealtimeSync(callbacks: {
  onUsersUpdate?: (users: AppUser[]) => void;
  onMarketUpdate?: (items: MarketItem[]) => void;
  onActivityLogsUpdate?: (logs: UserActivityLog[]) => void;
  onSupportChatsUpdate?: (chats: any[]) => void;
}) {
  const unsubscribers: (() => void)[] = [];
  
  let usersDone = false;
  let marketDone = false;
  
  const checkActivation = () => {
    if (usersDone && marketDone) {
      isBridgeActive = true;
      console.log("[FirebaseSync] Initial database sync complete. Active bridge enabled.");
    }
  };

  if (callbacks.onUsersUpdate) {
    const unsub = onSnapshot(DOC_USERS, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.list) {
          const str = JSON.stringify(data.list);
          if (str !== lastSyncedUsersStr) {
            lastSyncedUsersStr = str;
            isSyncingFromFirebase = true;
            callbacks.onUsersUpdate!(data.list);
            isSyncingFromFirebase = false;
          }
        }
      }
      usersDone = true;
      checkActivation();
    }, (err) => {
      console.error("Realtime sync users error:", err);
      usersDone = true;
      checkActivation();
    });
    unsubscribers.push(unsub);
  } else {
    usersDone = true;
  }

  if (callbacks.onMarketUpdate) {
    const unsub = onSnapshot(DOC_MARKET, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.list) {
          const str = JSON.stringify(data.list);
          if (str !== lastSyncedMarketStr) {
            lastSyncedMarketStr = str;
            isSyncingFromFirebase = true;
            callbacks.onMarketUpdate!(data.list);
            isSyncingFromFirebase = false;
          }
        }
      }
      marketDone = true;
      checkActivation();
    }, (err) => {
      console.error("Realtime sync market error:", err);
      marketDone = true;
      checkActivation();
    });
    unsubscribers.push(unsub);
  } else {
    marketDone = true;
  }

  if (callbacks.onActivityLogsUpdate) {
    const unsub = onSnapshot(DOC_ACTIVITY_LOGS, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.list) {
          const str = JSON.stringify(data.list);
          if (str !== lastSyncedActivityLogsStr) {
            lastSyncedActivityLogsStr = str;
            isSyncingFromFirebase = true;
            callbacks.onActivityLogsUpdate!(data.list);
            isSyncingFromFirebase = false;
          }
        }
      }
    }, (err) => console.error("Realtime sync activity logs error:", err));
    unsubscribers.push(unsub);
  }

  if (callbacks.onSupportChatsUpdate) {
    const unsub = onSnapshot(DOC_SUPPORT_CHATS, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.list) {
          const str = JSON.stringify(data.list);
          if (str !== lastSyncedSupportChatsStr) {
            lastSyncedSupportChatsStr = str;
            isSyncingFromFirebase = true;
            callbacks.onSupportChatsUpdate!(data.list);
            isSyncingFromFirebase = false;
          }
        }
      }
    }, (err) => console.error("Realtime sync support chats error:", err));
    unsubscribers.push(unsub);
  }

  return () => {
    unsubscribers.forEach(unsub => unsub());
  };
}

/**
 * Patch localStorage.setItem to auto-replicate to Firestore!
 */
export function initializeLocalStorageFirebaseBridge() {
  if (typeof window === "undefined") return;

  const originalSetItem = localStorage.setItem;

  localStorage.setItem = function (key: string, value: string) {
    originalSetItem.call(localStorage, key, value);

    if (isSyncingFromFirebase || !isBridgeActive) return;

    // Detect specific keys and replicate to Firestore
    if (key === "savebite_users_list") {
      try {
        const parsed = JSON.parse(value);
        syncUsersToFirebase(parsed);
      } catch (e) {
        console.error("Bridge users failed:", e);
      }
    } else if (key === "savebite_market") {
      try {
        const parsed = JSON.parse(value);
        syncMarketToFirebase(parsed);
      } catch (e) {
        console.error("Bridge market failed:", e);
      }
    } else if (key === "savebite_all_activity_logs") {
      try {
        const parsed = JSON.parse(value);
        syncActivityLogsToFirebase(parsed);
      } catch (e) {
        console.error("Bridge logs failed:", e);
      }
    } else if (key === "savebite_support_chats") {
      try {
        const parsed = JSON.parse(value);
        syncSupportChatsToFirebase(parsed);
      } catch (e) {
        console.error("Bridge chats failed:", e);
      }
    }
  };
}

