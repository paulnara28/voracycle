import { useState, useEffect } from "react";
import { FridgeItem, PointLog, MarketItem, LeaderboardEntry } from "./types";
import { 
  INITIAL_FRIDGE_ITEMS, 
  INITIAL_MARKETPLACE_ITEMS, 
  INITIAL_LEADERBOARD 
} from "./data";

// Component imports
import Header from "./components/Header";
import Footer from "./components/Footer";
import FridgeTab from "./components/FridgeTab";
import ScannerTab from "./components/ScannerTab";
import RecipeTab from "./components/RecipeTab";
import CalendarTab from "./components/CalendarTab";
import LeaderboardTab from "./components/LeaderboardTab";
import MarketplaceTab from "./components/MarketplaceTab";
import TipsTab from "./components/TipsTab";
import OwnerTab from "./components/OwnerTab";
import VoraPayTab from "./components/VoraPayTab";
import ProMemberTab from "./components/ProMemberTab";
import MStripeDivider from "./components/MStripeDivider";
import AuthGate from "./components/AuthGate";
import PrivacyModal from "./components/PrivacyModal";
import TermsModal from "./components/TermsModal";
import ProfileSettingsModal from "./components/ProfileSettingsModal";
import { motion, AnimatePresence } from "motion/react";
// @ts-ignore
import wasteVoraLogo from "./assets/images/voracycle.png";

import { Leaf, Award, Sparkles, Plus, AlertCircle, ArrowRight, Layers, Camera, Calendar, Trophy, ShoppingBag, Wallet, HelpCircle, User, RefreshCw, Crown, Cloud, CloudLightning, CloudOff, Bell, Inbox, Gift, AlertTriangle } from "lucide-react";
import { logUserActivity, getSavedUsers, saveUsersList, triggerAlert } from "./lib/activity";
import { setupRealtimeSync } from "./lib/firebase";

function getIndonesianGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) {
    return "Selamat Pagi!";
  } else if (hour >= 11 && hour < 15) {
    return "Selamat Siang!";
  } else if (hour >= 15 && hour < 18.5) {
    return "Selamat Sore!";
  } else {
    return "Selamat Malam!";
  }
}

export default function App() {
  // User Authentication session state
  const [user, setUser] = useState<{
    username: string;
    phone: string;
    address: string;
    role?: "user" | "owner" | "mitra";
    profileImage?: string;
  } | null>(() => {
    try {
      const active = localStorage.getItem("savebite_active_session");
      return active ? JSON.parse(active) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<string>("fridge");
  const [isMemberPro, setIsMemberPro] = useState<boolean>(() => {
    return localStorage.getItem("savebite_member_pro") === "true";
  });
  
  // Cloud database synchronization status
  const [cloudSyncStatus, setCloudSyncStatus] = useState<"connected" | "syncing" | "offline">("connected");
  const [isInitialLoadSynced, setIsInitialLoadSynced] = useState<boolean>(false);

  useEffect(() => {
    // Safety fallback: allow editing/saving after 3 seconds even if cloud sync is slow or offline
    const timer = setTimeout(() => {
      setIsInitialLoadSynced(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);
  
  // Mobile Notifications state
  const [showMobileNotifs, setShowMobileNotifs] = useState(false);
  const [mobileNotifs, setMobileNotifs] = useState<any[]>([]);
  const [mobileReadNotifIds, setMobileReadNotifIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_mobile_read_notifs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const loadMobileNotifications = () => {
    try {
      const generated: any[] = [];
      generated.push({
        id: "welcome-notif",
        title: "Selamat Datang di VoraCycle 💚",
        message: "Asisten pencegah sampah dapur Anda. Foto bahan makanan sisa Anda untuk diproses resep AI otomatis!",
        type: "info",
        timestamp: "Sistem Aktif"
      });

      const fridgeStr = localStorage.getItem("savebite_fridge");
      if (fridgeStr) {
        const items = JSON.parse(fridgeStr);
        items.forEach((item: any) => {
          if (item.expiryDays <= 1) {
            generated.push({
              id: `expiry-crit-${item.id}`,
              title: `Bahan Makanan Kritis: ${item.name} ⚠️`,
              message: `Stok "${item.name}" tersisa ${item.expiryDays} hari lagi di kulkas. Segera jalankan resep AI hari ini agar tidak basi!`,
              type: "danger",
              timestamp: "Mendesak"
            });
          } else if (item.expiryDays <= 3) {
            generated.push({
              id: `expiry-warn-${item.id}`,
              title: `Hampir Kedaluwarsa: ${item.name}`,
              message: `Stok "${item.name}" di kulkas tersisa ${item.expiryDays} hari lagi. Rencanakan masakan Anda sekarang.`,
              type: "warning",
              timestamp: "Peringatan"
            });
          }
        });
      }

      const activeSession = localStorage.getItem("savebite_active_session");
      if (activeSession) {
        const parsedUser = JSON.parse(activeSession);
        const usersListStr = localStorage.getItem("savebite_users_list");
        if (usersListStr) {
          const users = JSON.parse(usersListStr);
          const activeUserRecord = users.find((u: any) => u.username.toLowerCase() === parsedUser.username.toLowerCase());
          if (activeUserRecord && activeUserRecord.gifts) {
            activeUserRecord.gifts.forEach((gift: any) => {
              const giftId = typeof gift === "object" && gift !== null ? (gift.id || "id") : `legacy-${Math.random()}`;
              const giftTitle = typeof gift === "object" && gift !== null ? (gift.name || gift.title || "Voucher") : String(gift);
              const giftDesc = typeof gift === "object" && gift !== null ? (gift.message || "Apresiasi khusus") : "Sertifikat pahlawan pangan";
              const giftDate = typeof gift === "object" && gift !== null ? (gift.sentAt || "Baru saja") : "Baru saja";

              generated.push({
                id: `gift-${giftId}`,
                title: `Apresiasi Sembako Baru 🎁`,
                message: `Anda mendapat kiriman hadiah "${giftTitle}" (${giftDesc}) dari Pengelola. Silakan periksa di tab Peringkat & Hadiah.`,
                type: "gift",
                timestamp: giftDate
              });
            });
          }
        }
      }

      setMobileNotifs(generated);
    } catch (e) {
      console.error("Gagal memuat notifikasi mobile:", e);
    }
  };

  useEffect(() => {
    loadMobileNotifications();
    const interval = setInterval(loadMobileNotifications, 5000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    localStorage.setItem("savebite_mobile_read_notifs", JSON.stringify(mobileReadNotifIds));
  }, [mobileReadNotifIds]);

  const mobileUnreadCount = mobileNotifs.filter(n => !mobileReadNotifIds.includes(n.id)).length;
  
  // Footer Interactive Modals States
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [globalAlert, setGlobalAlert] = useState<{ message: string; type: "success" | "info" | "warning" } | null>(null);

  useEffect(() => {
    const handleAlert = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string; type: "success" | "info" | "warning" }>;
      if (customEvent.detail) {
        setGlobalAlert(customEvent.detail);
      }
    };
    window.addEventListener("show-app-alert", handleAlert);
    return () => window.removeEventListener("show-app-alert", handleAlert);
  }, []);

  useEffect(() => {
    if (globalAlert) {
      const timer = setTimeout(() => {
        setGlobalAlert(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [globalAlert]);

  // Initial restore of user's historical state from local cached users list if logged in
  useEffect(() => {
    if (user) {
      try {
        const usersListRaw = localStorage.getItem("savebite_users_list");
        if (usersListRaw) {
          const usersList = JSON.parse(usersListRaw);
          const matched = usersList.find((u: any) => u.username.toLowerCase() === user.username.toLowerCase() || 
            (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul")));
          if (matched) {
            if (matched.points !== undefined) {
              setPoints(matched.points);
              localStorage.setItem("savebite_points", matched.points.toString());
            }
            if (matched.voraPayBalance !== undefined) {
              setVoraPayBalance(matched.voraPayBalance);
              localStorage.setItem("savebite_vorapay_balance", matched.voraPayBalance.toString());
            }
            if (matched.isMemberPro !== undefined) {
              setIsMemberPro(matched.isMemberPro);
              localStorage.setItem("savebite_member_pro", matched.isMemberPro ? "true" : "false");
            }
            if (matched.savedFridgeItems) {
              setFridgeItems(matched.savedFridgeItems);
              localStorage.setItem("savebite_fridge", JSON.stringify(matched.savedFridgeItems));
            }
            if (matched.savedPointLogs) {
              setPointLogs(matched.savedPointLogs);
              localStorage.setItem("savebite_logs", JSON.stringify(matched.savedPointLogs));
            }
            if (matched.savedRescuedItemsList) {
              setRescuedItems(matched.savedRescuedItemsList);
              localStorage.setItem("savebite_rescued_items_list", JSON.stringify(matched.savedRescuedItemsList));
            }
            if (matched.savedVoraPayTxs) {
              localStorage.setItem("savebite_vorapay_txs", JSON.stringify(matched.savedVoraPayTxs));
            }
          }
        }
      } catch (e) {
        console.error("Gagal memulihkan sesi pengguna dari database lokal:", e);
      }
    }
  }, [user?.username]);

  // Real-time synchronization with Firebase Firestore
  useEffect(() => {
    setCloudSyncStatus("syncing");
    
    const unsubscribe = setupRealtimeSync({
      onUsersUpdate: (newUsers) => {
        setCloudSyncStatus("syncing");
        const stored = localStorage.getItem("savebite_users_list");
        if (JSON.stringify(newUsers) !== stored) {
          localStorage.setItem("savebite_users_list", JSON.stringify(newUsers));
          
          // Re-sync local React states for the current user if they changed on another device!
          if (user) {
            const matched = newUsers.find((u: any) => u.username.toLowerCase() === user.username.toLowerCase());
            if (matched) {
              if (matched.points !== undefined) setPoints(matched.points);
              if (matched.voraPayBalance !== undefined) setVoraPayBalance(matched.voraPayBalance);
              if (matched.isMemberPro !== undefined) setIsMemberPro(matched.isMemberPro);
              if (matched.savedFridgeItems) setFridgeItems(matched.savedFridgeItems);
              if (matched.savedPointLogs) setPointLogs(matched.savedPointLogs);
              if (matched.savedRescuedItemsList) {
                setRescuedItems(matched.savedRescuedItemsList);
                localStorage.setItem("savebite_rescued_items_list", JSON.stringify(matched.savedRescuedItemsList));
              }
              if (matched.savedVoraPayTxs) {
                localStorage.setItem("savebite_vorapay_txs", JSON.stringify(matched.savedVoraPayTxs));
              }
            }
          }
        }
        setIsInitialLoadSynced(true);
        setCloudSyncStatus("connected");
      },
      onMarketUpdate: (newMarket) => {
        setCloudSyncStatus("syncing");
        const stored = localStorage.getItem("savebite_market");
        if (JSON.stringify(newMarket) !== stored) {
          localStorage.setItem("savebite_market", JSON.stringify(newMarket));
          setMarketplaceItems(newMarket);
        }
        setCloudSyncStatus("connected");
      }
    });

    return () => {
      unsubscribe();
    };
  }, [user]);

  const handleProfileUpdate = (updatedData: {
    username: string;
    address: string;
    password?: string;
    profileImage?: string;
  }) => {
    if (!user) return;
    const oldUsername = user.username;
    const updatedSession = {
      ...user,
      username: updatedData.username,
      address: updatedData.address,
      profileImage: updatedData.profileImage
    };

    localStorage.setItem("savebite_active_session", JSON.stringify(updatedSession));
    setUser(updatedSession);

    try {
      const allUsers = getSavedUsers();
      const updatedList = allUsers.map(u => {
        if (u.username.toLowerCase() === oldUsername.toLowerCase()) {
          return {
            ...u,
            username: updatedData.username,
            address: updatedData.address,
            password: updatedData.password || u.password,
            profileImage: updatedData.profileImage
          };
        }
        return u;
      });
      saveUsersList(updatedList);
    } catch (e) {
      console.error("Gagal menyinkronkan pembaruan profil di basis data:", e);
    }

    logUserActivity(
      updatedData.username,
      "Perbarui Profil",
      `Berhasil memperbarui data diri & foto/maskot profil.`
    );
  };

  // Redirect owner and mitra immediately to their permitted consoles
  useEffect(() => {
    if (user?.role === "owner" && activeTab !== "owner") {
      setActiveTab("owner");
    } else if (user?.role === "mitra" && activeTab !== "marketplace" && activeTab !== "vorapay") {
      setActiveTab("marketplace");
    }
  }, [user, activeTab]);

  // Log real-time menu accesses as user navigates the application
  useEffect(() => {
    if (!user) return;

    const tabNames: Record<string, string> = {
      fridge: "Kulkas Digital",
      scanner: "Kamera Deteksi AI (Scanner)",
      recipe: "Resep AI Otomatis (Generator)",
      calendar: "Kalender Dapur (Kedaluwarsa)",
      leaderboard: "Peringkat & Hadiah Pahlawan",
      marketplace: "Belanja Murah (Grosir Sisa Pangan)",
      vorapay: "Dompet Digital VoraPay",
      tips: "Tips Cegah Basi (Preservasi)",
      owner: "Owner Console (Sistem Kontrol)"
    };

    const tabName = tabNames[activeTab] || activeTab;
    logUserActivity(
      user.username,
      "Akses Halaman",
      `Mengakses halaman ${tabName} secara realtime.`
    );
  }, [activeTab, user?.username]);

  // Sync points and voraPay balance from user database whenever active session, active tab, or logged-in user changes!
  useEffect(() => {
    if (user && user.role !== "owner") {
      const usersList = getSavedUsers();
      const matched = usersList.find((u: any) => u.username.toLowerCase() === user.username.toLowerCase());
      if (matched) {
        setPoints(matched.points);
        localStorage.setItem("savebite_points", matched.points.toString());
        if (matched.voraPayBalance !== undefined) {
          setVoraPayBalance(matched.voraPayBalance);
          localStorage.setItem("savebite_vorapay_balance", matched.voraPayBalance.toString());
        }
      }
    }
  }, [user, activeTab]);

  const handleLogout = () => {
    localStorage.removeItem("savebite_active_session");
    setUser(null);
  };

  // Load state from localStorage or fallback to defaults
  const [fridgeItems, setFridgeItems] = useState<FridgeItem[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_fridge");
      const parsed = saved ? JSON.parse(saved) : INITIAL_FRIDGE_ITEMS;
      const seenIds = new Set<string>();
      return parsed.map((item: any) => {
        let id = item.id;
        if (!id || seenIds.has(id)) {
          id = "item_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
        }
        seenIds.add(id);
        return { ...item, id };
      });
    } catch {
      return INITIAL_FRIDGE_ITEMS;
    }
  });

  const [pointLogs, setPointLogs] = useState<PointLog[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_logs");
      const parsed = saved ? JSON.parse(saved) : [];
      const seenIds = new Set<string>();
      return parsed.map((item: any) => {
        let id = item.id;
        if (!id || seenIds.has(id)) {
          id = "log_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
        }
        seenIds.add(id);
        return { ...item, id };
      });
    } catch {
      return [];
    }
  });

  const [rescuedItems, setRescuedItems] = useState<{
    id: string;
    name: string;
    quantity: string;
    category: string;
    rescuedAt: string;
    estimatedSavings: number;
  }[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_rescued_items_list");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Gagal mengambil data penghematan:", e);
    }
    return [
      { id: "res_1", name: "Roti Tawar", quantity: "4 lembar", category: "Karbohidrat", rescuedAt: "07/06/2026", estimatedSavings: 12000 },
      { id: "res_2", name: "Susu Sapi UHT", quantity: "500ml", category: "Dairy", rescuedAt: "06/06/2026", estimatedSavings: 15000 },
      { id: "res_3", name: "Daging Ayam Sisa", quantity: "200g", category: "Daging", rescuedAt: "05/06/2026", estimatedSavings: 25000 },
      { id: "res_4", name: "Tomat Merah", quantity: "3 buah", category: "Sayuran", rescuedAt: "04/06/2026", estimatedSavings: 10000 }
    ];
  });

  const [marketplaceItems, setMarketplaceItems] = useState<MarketItem[]>(() => {
    const saved = localStorage.getItem("savebite_market");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length >= 45) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    localStorage.setItem("savebite_market", JSON.stringify(INITIAL_MARKETPLACE_ITEMS));
    return INITIAL_MARKETPLACE_ITEMS;
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const usersList = getSavedUsers();
      const activeObj = localStorage.getItem("savebite_active_session");
      const currentUsername = activeObj ? JSON.parse(activeObj).username : "Paul";
      
      const filtered = usersList.filter((u: any) => u.role !== "owner");
      const mapped = filtered.map((u: any) => {
        const isCurrent = u.username.toLowerCase() === currentUsername.toLowerCase() || (currentUsername.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"));
        return {
          rank: 0,
          name: isCurrent ? `Anda ${u.username.includes("Paul") ? "" : `(${u.username})`}` : u.username,
          points: u.points,
          savesCount: u.savesCount ?? Math.max(2, Math.floor(u.points / 120)),
          isCurrentUser: isCurrent ? true : undefined
        };
      });

      const sorted = mapped.sort((a, b) => b.points - a.points);
      return sorted.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
    } catch {
      return INITIAL_LEADERBOARD;
    }
  });

  const [points, setPoints] = useState<number>(() => {
    const saved = localStorage.getItem("savebite_points");
    return saved ? parseInt(saved) : 1950; // starts at Rank 8 score
  });

  const [voraPayBalance, setVoraPayBalance] = useState<number>(() => {
    try {
      const activeSes = localStorage.getItem("savebite_active_session");
      if (activeSes) {
        const parsed = JSON.parse(activeSes);
        if (parsed.role === "mitra") {
          const saved = localStorage.getItem("savebite_vorapay_balance");
          return saved ? parseInt(saved) : 0;
        }
      }
    } catch {}
    const saved = localStorage.getItem("savebite_vorapay_balance");
    return saved ? parseInt(saved) : 150000; // starts with Rp 150.000
  });

  useEffect(() => {
    localStorage.setItem("savebite_vorapay_balance", voraPayBalance.toString());
  }, [voraPayBalance]);

  // Save changes to localStorage on modifications
  useEffect(() => {
    localStorage.setItem("savebite_fridge", JSON.stringify(fridgeItems));
  }, [fridgeItems]);

  useEffect(() => {
    localStorage.setItem("savebite_logs", JSON.stringify(pointLogs));
  }, [pointLogs]);

  useEffect(() => {
    localStorage.setItem("savebite_market", JSON.stringify(marketplaceItems));
  }, [marketplaceItems]);

  useEffect(() => {
    localStorage.setItem("savebite_board", JSON.stringify(leaderboard));
  }, [leaderboard]);

  // Sync points state & derive the leaderboard layout dynamically in complete alignment
  useEffect(() => {
    if (!isInitialLoadSynced) {
      return;
    }
    localStorage.setItem("savebite_points", points.toString());
    try {
      const activeObj = localStorage.getItem("savebite_active_session");
      const currentUsername = activeObj ? JSON.parse(activeObj).username : (user?.username || "Paul");
      
      const usersList = getSavedUsers();
      // Sync the logged-in user's points and save counts in the users database
      const updatedUsers = usersList.map((u: any) => {
        if (u.username.toLowerCase() === currentUsername.toLowerCase() || 
            (currentUsername.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))) {
          
          const rescuedRaw = localStorage.getItem("savebite_rescued_items_list");
          const rescued = rescuedRaw ? JSON.parse(rescuedRaw) : [];

          const txsRaw = localStorage.getItem("savebite_vorapay_txs");
          const txs = txsRaw ? JSON.parse(txsRaw) : [];

          return { 
            ...u, 
            points,
            voraPayBalance,
            isMemberPro,
            savesCount: rescued.length,
            savedFridgeItems: fridgeItems,
            savedPointLogs: pointLogs,
            savedRescuedItemsList: rescued,
            savedVoraPayTxs: txs
          };
        }
        return u;
      });

      if (JSON.stringify(updatedUsers) !== JSON.stringify(usersList)) {
        saveUsersList(updatedUsers);
      }

      // Derive the leaderboard directly from the updated users database
      const filtered = updatedUsers.filter((u: any) => u.role !== "owner");
      const mapped = filtered.map((u: any) => {
        const isCurrent = u.username.toLowerCase() === currentUsername.toLowerCase() || (currentUsername.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"));
        return {
          rank: 0,
          name: isCurrent ? `Anda ${u.username.includes("Paul") ? "" : `(${u.username})`}` : u.username,
          points: u.points,
          savesCount: u.savesCount ?? Math.max(2, Math.floor(u.points / 120)),
          isCurrentUser: isCurrent ? true : undefined
        };
      });

      // Sort & Rank
      const sorted = mapped.sort((a, b) => b.points - a.points);
      const ranked = sorted.map((entry, idx) => ({ ...entry, rank: idx + 1 }));

      // Check if board changed to avoid unnecessary render/state loop cycles
      const hasChanged = JSON.stringify(ranked) !== JSON.stringify(leaderboard);
      if (hasChanged) {
        setLeaderboard(ranked);
      }
    } catch (e) {
      console.error("Gagal sinkronisasi data leaderboard & user list:", e);
    }
  }, [points, user, pointLogs, fridgeItems, voraPayBalance, isMemberPro, leaderboard, isInitialLoadSynced]);

  // Add Item operation
  const addToFridge = (name: string, quantity: string, category: string, expiryDays: number) => {
    const newItem: FridgeItem = {
      id: "item_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9),
      name,
      quantity,
      category,
      expiryDays,
      addedAt: new Date().toISOString().split("T")[0]
    };

    setFridgeItems(prev => [newItem, ...prev]);
    logUserActivity(
      user?.username || "Guest", 
      "Kulkas Digital", 
      `Menambahkan bahan baru ke kulkas: ${name} (${quantity})`
    );
  };

  // Consume Items operation (e.g. used in cooking)
  const consumeItems = (itemIds: string[]) => {
    const matchedItems = fridgeItems.filter(item => itemIds.includes(item.id));
    const matchedNames = matchedItems.map(item => item.name).join(", ");
    
    // Add to saved rescued items list
    try {
      const stored = localStorage.getItem("savebite_rescued_items_list");
      const list = stored ? JSON.parse(stored) : [
        { id: "res_1", name: "Roti Tawar", quantity: "4 lembar", category: "Karbohidrat", rescuedAt: "07/06/2026", estimatedSavings: 12000 },
        { id: "res_2", name: "Susu Sapi UHT", quantity: "500ml", category: "Dairy", rescuedAt: "06/06/2026", estimatedSavings: 15000 },
        { id: "res_3", name: "Daging Ayam sisa", quantity: "200g", category: "Daging", rescuedAt: "05/06/2026", estimatedSavings: 22000 },
        { id: "res_4", name: "Tomat Merah", quantity: "3 buah", category: "Sayuran", rescuedAt: "04/06/2026", estimatedSavings: 8000 }
      ];
      
      const newRescues = matchedItems.map(item => {
        let savingsCost = 10000;
        const cat = item.category.toUpperCase();
        if (cat === "SAYURAN") savingsCost = 10000;
        else if (cat === "DAGING") savingsCost = 25000;
        else if (cat === "DAIRY") savingsCost = 18000;
        else if (cat === "KARBOHIDRAT") savingsCost = 12000;
        else if (cat === "BUMBU") savingsCost = 5000;
        
        return {
          id: "res_" + Date.now() + "_" + Math.random().toString(36).substring(2, 5),
          name: item.name,
          quantity: item.quantity,
          category: item.category,
          rescuedAt: new Date().toLocaleDateString("id-ID"),
          estimatedSavings: savingsCost
        };
      });
      const updatedList = [...newRescues, ...list];
      setRescuedItems(updatedList);
      localStorage.setItem("savebite_rescued_items_list", JSON.stringify(updatedList));
    } catch (e) {
      console.error("Gagal menyimpan masakan ke penghematan:", e);
    }

    setFridgeItems(prev => prev.filter(item => !itemIds.includes(item.id)));
    logUserActivity(
      user?.username || "Guest", 
      "Kulkas Digital", 
      `Menggunakan/memasak bahan kulkas: ${matchedNames || "Bahan masakan"}`
    );
  };

  // Award Points log writer
  const addPointsLog = (action: string, pts: number, itemName: string) => {
    const newLog: PointLog = {
      id: "log_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9),
      action,
      points: pts,
      itemName,
      date: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
    };

    setPointLogs(prev => [newLog, ...prev]);

    // Increase total count of user's recipe saves in leaderboard too
    setLeaderboard(prev => prev.map(entry => {
      if (entry.isCurrentUser) {
        return { ...entry, savesCount: entry.savesCount + 1 };
      }
      return entry;
    }));

    logUserActivity(
      user?.username || "Guest", 
      "Resep AI Otomatis", 
      `Mendapat resep & menyelesaikan masak '${itemName}' untuk memperoleh +${pts} Poin.`
    );
  };

  // Reset database state to mock initial
  const resetAll = () => {
    if (window.confirm("Apakah Anda ingin menghapus semua data di kulkas dan mereset ke data awal?")) {
      localStorage.removeItem("savebite_fridge");
      localStorage.removeItem("savebite_logs");
      localStorage.removeItem("savebite_market");
      localStorage.removeItem("savebite_board");
      localStorage.removeItem("savebite_points");
      localStorage.removeItem("savebite_all_activity_logs");
      
      setFridgeItems(INITIAL_FRIDGE_ITEMS);
      setPointLogs([]);
      setMarketplaceItems(INITIAL_MARKETPLACE_ITEMS);
      setLeaderboard(INITIAL_LEADERBOARD);
      setPoints(1950);
      setActiveTab("fridge");

      logUserActivity(
        user?.username || "Guest", 
        "Database Sistem", 
        "Melakukan reset paksa keseluruhan database Kulkas Digital dan Poin."
      );
    }
  };


  if (!user) {
    return (
      <AuthGate 
        onAuthSuccess={(userData: any) => {
          if (userData.role !== "owner") {
            const usersList = getSavedUsers();
            const matched = usersList.find((u: any) => u.username.toLowerCase() === userData.username.toLowerCase());
            
            if (userData.isJustRegistered || !matched) {
              // Reset all states to 0/empty for newly registered user
              setPoints(0);
              setPointLogs([]);
              setFridgeItems([]);
              setVoraPayBalance(0);
              setIsMemberPro(false);
              setRescuedItems([]);
              localStorage.setItem("savebite_points", "0");
              localStorage.setItem("savebite_logs", JSON.stringify([]));
              localStorage.setItem("savebite_fridge", JSON.stringify([]));
              localStorage.setItem("savebite_rescued_items_list", JSON.stringify([]));
              localStorage.setItem("savebite_vorapay_balance", "0");
              localStorage.setItem("savebite_vorapay_txs", JSON.stringify([]));
              localStorage.setItem("savebite_member_pro", "false");
              localStorage.setItem("savebite_iot_device", "false");
              localStorage.setItem("savebite_iot_feed_level", "0");
              localStorage.setItem("savebite_iot_eggs_harvest", "0");
            } else {
              // Existing user: Restore their full historical states
              const savedPoints = matched.points !== undefined ? matched.points : 0;
              setPoints(savedPoints);
              localStorage.setItem("savebite_points", savedPoints.toString());

              const userFridge = matched.savedFridgeItems || [];
              setFridgeItems(userFridge);
              localStorage.setItem("savebite_fridge", JSON.stringify(userFridge));

              const userLogs = matched.savedPointLogs || [];
              setPointLogs(userLogs);
              localStorage.setItem("savebite_logs", JSON.stringify(userLogs));

              const userRescued = matched.savedRescuedItemsList || [];
              setRescuedItems(userRescued);
              localStorage.setItem("savebite_rescued_items_list", JSON.stringify(userRescued));

              const userBalance = matched.voraPayBalance !== undefined ? matched.voraPayBalance : 150000;
              setVoraPayBalance(userBalance);
              localStorage.setItem("savebite_vorapay_balance", userBalance.toString());

              const userTxs = matched.savedVoraPayTxs || [];
              localStorage.setItem("savebite_vorapay_txs", JSON.stringify(userTxs));

              const userIsPro = matched.isMemberPro || false;
              setIsMemberPro(userIsPro);
              localStorage.setItem("savebite_member_pro", userIsPro ? "true" : "false");
            }
          }
          setUser(userData);
        }} 
      />
    );
  }

  // Hitung muatan terselamatkan secara real-time untuk dashboard mobile
  const rescuedCount = rescuedItems.length; 
  const totalWeightSaved = (12.4 + rescuedCount * 0.4).toFixed(1).replace(".", ",");
  const carbonCO2Saved = (rescuedCount * 1.8).toFixed(1).replace(".", ",");

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] selection:bg-[#2e7d32] selection:text-[#fbf5dd] flex flex-col justify-between">
      
      {/* GLOBAL CUSTOM ALERT */}
      <AnimatePresence>
        {globalAlert && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-sm px-4"
          >
            <div className={`p-4 rounded-2xl shadow-xl border flex items-start gap-3 backdrop-blur-md ${
              globalAlert.type === "success" 
                ? "bg-emerald-900/95 border-emerald-500/30 text-white" 
                : globalAlert.type === "warning"
                  ? "bg-[#3a1512]/95 border-red-500/30 text-white"
                  : "bg-neutral-900/95 border-neutral-700 text-white"
            }`}>
              <div className="mt-0.5 shrink-0">
                {globalAlert.type === "success" && <Sparkles className="w-5 h-5 text-emerald-400" />}
                {globalAlert.type === "warning" && <AlertCircle className="w-5 h-5 text-rose-400" />}
                {globalAlert.type === "info" && <Leaf className="w-5 h-5 text-blue-400" />}
              </div>
              <div className="flex-1 text-xs font-sans font-medium leading-relaxed">
                {globalAlert.message}
              </div>
              <button 
                onClick={() => setGlobalAlert(null)}
                className="text-white/60 hover:text-white shrink-0 text-[10px] font-mono font-bold uppercase tracking-wider bg-white/10 px-1.5 py-0.5 rounded cursor-pointer active:scale-95 transition-all"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* HEADER SECTION (Desktop) */}
      <div className="hidden lg:block w-full">
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          resetAll={resetAll} 
          points={points} 
          user={user}
          onLogout={handleLogout}
          onUpdateProfile={() => setShowProfileSettings(true)}
          isMemberPro={isMemberPro}
          cloudSyncStatus={cloudSyncStatus}
        />
      </div>

      {/* MOBILE HEADER & DASHBOARD (Mobile/Tablet) */}
      <div className="lg:hidden bg-white px-6 py-5 space-y-5 max-w-md mx-auto w-full select-none border-b border-[#e2e2e2]">
        {/* Row 1: Nama Aplikasi & Circle Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display font-extrabold text-lg text-[#2e7d32] tracking-[0.5px] uppercase">
              VoraCycle
            </span>
            {cloudSyncStatus && (
              <div 
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-mono uppercase tracking-wider font-extrabold border ${
                  cloudSyncStatus === "connected"
                    ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                    : "bg-amber-50 text-amber-600 border-amber-200 animate-pulse"
                }`}
              >
                <span className={`w-1 h-1 rounded-full ${cloudSyncStatus === "connected" ? "bg-emerald-500" : "bg-amber-500"}`} />
                {cloudSyncStatus === "connected" ? "Cloud" : "Sync"}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Notification Bell for Mobile */}
            <button
              onClick={() => setShowMobileNotifs(true)}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-[#eaeaea] shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:scale-105 active:scale-95 transition-all text-[#555555] relative cursor-pointer"
              title="Notifikasi"
            >
              <Bell className="w-5 h-5 text-[#2e7d32]" />
              {mobileUnreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#e22718] text-white rounded-full text-[10px] flex items-center justify-center font-mono font-bold animate-pulse">
                  {mobileUnreadCount}
                </span>
              )}
            </button>

            {/* Logout button */}
            <button 
              onClick={() => {
                if (window.confirm("Ingin logout dari akun?")) {
                  handleLogout();
                }
              }}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-[#eaeaea] shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:scale-105 active:scale-95 transition-all overflow-hidden p-1 cursor-pointer"
              title="Logout"
            >
              <img 
                src={wasteVoraLogo} 
                alt="VoraCycle Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </button>
          </div>
        </div>

        {/* Row 2: Good Morning! & Profile Avatar */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-black text-[#1a1a1a] tracking-tight">
              {getIndonesianGreeting()}
            </h2>
            <p className="text-[9px] uppercase font-mono tracking-wider text-[#7e7e7e] mt-0.5 font-bold">
              PEJUANG PANGAN: {user?.username}
            </p>
          </div>
          <button 
            onClick={() => setShowProfileSettings(true)}
            className="w-10 h-10 rounded-full border-2 border-[#2e7d32] bg-white flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all overflow-hidden"
            title="Pengaturan Profil"
          >
            {user?.profileImage && ["avocado", "chef", "broccoli", "apple", "lemon", "cookie"].includes(user.profileImage) ? (
              <span className="text-xl leading-none select-none">
                {user.profileImage === "avocado" ? "🥑" :
                 user.profileImage === "chef" ? "🧑‍🍳" :
                 user.profileImage === "broccoli" ? "🥦" :
                 user.profileImage === "apple" ? "🍎" :
                 user.profileImage === "lemon" ? "🍋" : "🍪"}
              </span>
            ) : user?.profileImage ? (
              <img 
                src={user.profileImage} 
                alt="Profile Mascot" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <User className="w-5 h-5 text-[#2e7d32]" />
            )}
          </button>
        </div>

        {/* Card: Food Waste Saved */}
        {user?.role !== "mitra" && user?.role !== "owner" && (
          <div className="bg-gradient-to-br from-[#4bc056] to-[#14481d] p-6 rounded-[24px] text-white relative shadow-lg overflow-hidden min-h-[160px] flex flex-col justify-between">
            <div>
              <span className="text-white/90 text-sm font-medium tracking-wide uppercase font-sans">
                Emisi Karbon Diselamatkan
              </span>
              <div className="text-5xl font-display font-black tracking-tight mt-2 text-white">
                {carbonCO2Saved} kg
              </div>
            </div>
            <div className="flex items-center justify-between mt-4 z-10">
              <span className="text-white/80 text-xs font-light tracking-wide uppercase font-sans font-bold">
                Bulan ini
              </span>
              
              {/* Premium, high-contrast organic basil leaf SVG illustration in bottom right */}
              <div className="absolute bottom-2 right-2 opacity-95 transition-all hover:scale-110">
                <svg className="w-20 h-20" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Left Leaf */}
                  <path d="M40 90C40 60 70 30 100 20C90 50 60 80 40 90Z" fill="url(#basil-leaf-grad-1)" />
                  <path d="M40 90C55 75 75 60 100 20" stroke="#fbf5dd" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                  {/* Right Leaf */}
                  <path d="M50 95C70 70 95 65 110 50C105 75 80 90 50 95Z" fill="url(#basil-leaf-grad-2)" />
                  <path d="M50 95C65 85 85 80 110 50" stroke="#fbf5dd" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                  
                  <defs>
                    <linearGradient id="basil-leaf-grad-1" x1="40" y1="90" x2="100" y2="20" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#c2f0c2" />
                      <stop offset="50%" stopColor="#81c784" />
                      <stop offset="100%" stopColor="#a3e635" />
                    </linearGradient>
                    <linearGradient id="basil-leaf-grad-2" x1="50" y1="95" x2="110" y2="50" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#4caf50" />
                      <stop offset="100%" stopColor="#a3e635" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        )}

        {!isMemberPro && user?.role !== "mitra" && user?.role !== "owner" && (
          <div 
            onClick={() => {
              setActiveTab("pro");
              const el = document.getElementById("mobile-view-container") || document.getElementById("app-main-content") || window;
              el.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="bg-amber-50 border border-amber-200 rounded-[20px] p-4 flex items-center justify-between shadow-sm cursor-pointer hover:bg-amber-100/80 transition-all group animate-fadeIn"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                <Crown className="w-4.5 h-4.5 animate-bounce" />
              </div>
              <div className="text-left">
                <h4 className="text-[11px] font-black text-amber-950 uppercase tracking-wide">Gabung Member Pro 👑</h4>
                <p className="text-[9.5px] text-amber-800 font-sans mt-0.5 leading-normal font-light">
                  Akses IoT VoraSprout, pemantau sensor & asisten resep AI tanpa batas!
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 transition-transform group-hover:translate-x-1" />
          </div>
        )}

        {/* 3 Beige Cards aligned horizontally */}
        {user?.role !== "mitra" && user?.role !== "owner" && (
          <div className="grid grid-cols-3 gap-3">
            {/* Card 1: Kulkas */}
            <div 
              onClick={() => setActiveTab("fridge")}
              className={`bg-[#f6f3eb] hover:bg-[#edeae1] border border-[#edeae1] rounded-2xl p-3 flex flex-col items-center justify-center text-center space-y-1 transition-all hover:scale-105 cursor-pointer active:scale-95 shadow-sm min-h-[96px] ${activeTab === "fridge" ? "ring-2 ring-[#2e7d32]" : ""}`}
              id="mobile-nav-fridge"
            >
              <Layers className="w-5 h-5 text-[#2e7d32]" />
              <span className="text-[10px] font-display font-extrabold text-[#2e7d32] uppercase tracking-[0.5px]">Kulkas</span>
            </div>
            
            {/* Card 2: Pindai */}
            <div 
              onClick={() => setActiveTab("scanner")}
              className={`bg-[#f6f3eb] hover:bg-[#edeae1] border border-[#edeae1] rounded-2xl p-3 flex flex-col items-center justify-center text-center space-y-1 transition-all hover:scale-105 cursor-pointer active:scale-95 shadow-sm min-h-[96px] ${activeTab === "scanner" ? "ring-2 ring-[#2e7d32]" : ""}`}
              id="mobile-nav-scanner"
            >
              <Camera className="w-5 h-5 text-[#2e7d32]" />
              <span className="text-[10px] font-display font-extrabold text-[#2e7d32] uppercase tracking-[0.5px]">Pindai AI</span>
            </div>

            {/* Card 3: Resep AI */}
            <div 
              onClick={() => setActiveTab("recipe")}
              className={`bg-[#f6f3eb] hover:bg-[#edeae1] border border-[#edeae1] rounded-2xl p-3 flex flex-col items-center justify-center text-center space-y-1 transition-all hover:scale-105 cursor-pointer active:scale-95 shadow-sm min-h-[96px] ${activeTab === "recipe" ? "ring-2 ring-[#2e7d32]" : ""}`}
              id="mobile-nav-recipe"
            >
              <Sparkles className="w-5 h-5 text-[#2e7d32]" />
              <span className="text-[10px] font-display font-extrabold text-[#2e7d32] uppercase tracking-[0.5px]">Resep AI</span>
            </div>
          </div>
        )}

        {/* Dynamic Mobile Navigator tabs row for general pages */}
        <div className="flex items-center space-x-2 overflow-x-auto whitespace-nowrap scrollbar-none py-1.5 border-t border-[#f0f0f0]">
          {(user?.role === "mitra" 
            ? [
                { id: "marketplace", label: "Manage Market", icon: ShoppingBag },
                { id: "vorapay", label: "VoraPay", icon: Wallet }
              ]
            : user?.role === "owner"
              ? [
                  { id: "owner", label: "Owner Console", icon: Trophy }
                ]
              : [
                  { id: "calendar", label: "Kalender", icon: Calendar },
                  { id: "leaderboard", label: "Peringkat", icon: Trophy },
                  { id: "marketplace", label: "Pasar", icon: ShoppingBag },
                  { id: "vorapay", label: "VoraPay", icon: Wallet },
                  { id: "tips", label: "Tips", icon: HelpCircle },
                  { id: "pro", label: isMemberPro ? "IoT VoraSprout 🌱" : "Member Pro 👑", icon: Crown }
                ]
          ).map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 text-[9px] font-display font-bold uppercase tracking-[0.5px] rounded-full transition-all flex items-center space-x-1 shrink-0 ${
                  isActive 
                    ? "bg-[#2e7d32] text-white font-black" 
                    : "bg-[#f5f5f5] text-[#555555] border border-[#e2e2e2] hover:bg-[#eef7ee]"
                }`}
              >
                <Icon className="w-2.5 h-2.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* HERO / CALLOUT BAND (M-PRESERVATION COCKPIT) */}
      <section className="hidden lg:block bg-white border-b border-[#e2e2e2]" id="hero-cockpit">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6 sm:py-10 md:py-16">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6">
            <div>
              <span className="text-[10px] sm:text-xs font-mono tracking-[2px] sm:tracking-[3px] text-[#2e7d32] font-black uppercase">
                ASISTEN DAPUR PENCEGAH SAMPAH
              </span>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight mt-1 sm:mt-2 text-[#1a1a1a] uppercase leading-none">
                VORACYCLE
              </h1>
              <p className="text-xs sm:text-sm text-[#555555] font-sans font-light mt-2 sm:mt-3 max-w-xl leading-relaxed">
                Aplikasi pintar pelacak tanggal kedaluwarsa makanan di rumah Anda. Foto bahan pangan Anda, buat resep masakan lezat sebelum basi, dan kurangi sampah dapur keluarga secara cerdas.
              </p>
            </div>

            {/* Micro banner indicator */}
            <div className="hidden md:block bg-[#f5f5f5] border-l-2 border-[#2e7d32] p-4 font-mono text-[11px] text-[#444444] leading-relaxed max-w-xs shrink-0">
              <span className="text-[#1a1a1a] font-bold block uppercase mb-1">DETEKSI AI PINTAR</span>
              Pindai bahan makanan menggunakan kamera HP, lacak sisa hari penyimpanan, dan dapatkan inspirasi memasak instan.
            </div>
          </div>
        </div>
        <MStripeDivider />
      </section>

      {/* MAIN VIEWPORT PORT */}
      <main className="max-w-[1440px] mx-auto px-4 lg:px-8 py-12 w-full flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {activeTab === "owner" && user?.role === "owner" && (
              <OwnerTab 
                marketplaceItems={marketplaceItems}
                setMarketplaceItems={setMarketplaceItems}
                leaderboard={leaderboard}
                setLeaderboard={setLeaderboard}
                points={points}
                setPoints={setPoints}
              />
            )}

            {activeTab === "fridge" && (
              <FridgeTab 
                items={fridgeItems} 
                setItems={setFridgeItems} 
                pointLogs={pointLogs} 
                setActiveTab={setActiveTab}
                rescuedItems={rescuedItems}
                setRescuedItems={setRescuedItems}
              />
            )}


            {activeTab === "scanner" && (
              <ScannerTab 
                addToFridge={addToFridge} 
                setPoints={setPoints} 
              />
            )}

            {activeTab === "recipe" && (
              <RecipeTab 
                fridgeItems={fridgeItems} 
                points={points} 
                setPoints={setPoints} 
                consumeItems={consumeItems}
                addPointsLog={addPointsLog}
                user={user}
              />
            )}

            {activeTab === "calendar" && (
              <CalendarTab 
                items={fridgeItems} 
              />
            )}

            {activeTab === "leaderboard" && (
              <LeaderboardTab 
                entries={leaderboard} 
                points={points} 
                setPoints={setPoints}
                user={user}
                isMemberPro={isMemberPro}
                setIsMemberPro={setIsMemberPro}
              />
            )}

            {activeTab === "pro" && (
              <ProMemberTab 
                user={user}
                points={points}
                setPoints={setPoints}
                voraPayBalance={voraPayBalance}
                setVoraPayBalance={setVoraPayBalance}
                fridgeItems={fridgeItems}
                setFridgeItems={setFridgeItems}
                isMemberPro={isMemberPro}
                setIsMemberPro={setIsMemberPro}
              />
            )}

            {activeTab === "marketplace" && (
              <MarketplaceTab 
                items={marketplaceItems} 
                setItems={setMarketplaceItems} 
                points={points} 
                setPoints={setPoints}
                addToFridge={addToFridge}
                user={user}
                voraPayBalance={voraPayBalance}
                setVoraPayBalance={setVoraPayBalance}
              />
            )}

            {activeTab === "vorapay" && (
              <VoraPayTab 
                voraPayBalance={voraPayBalance} 
                setVoraPayBalance={setVoraPayBalance} 
                user={user}
              />
            )}

            {activeTab === "tips" && (
              <TipsTab 
                points={points}
                setPoints={setPoints}
                addPointsLog={addPointsLog}
                user={user}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* SYSTEM DRIFT BANNER / ADVISORY CTA (Rhythm element: photo-band → content → photo-band) */}
      <section className="relative overflow-hidden bg-white py-20 px-8 border-t border-[#e2e2e2]">
        {/* Ambient Dark background image over canvas */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
          <img 
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=1200" 
            alt="M Cookpit Kitchen Background" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover filter grayscale contrast-125"
          />
        </div>

        <div className="max-w-[1440px] mx-auto relative z-10 text-center space-y-6">
          <span className="text-[10px] font-mono tracking-[4px] text-[#2e7d32] font-bold block uppercase">
            TANTANGAN DAPUR MINIM SAMPAH
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-extrabold text-[#1a1a1a] uppercase tracking-tight max-w-xl mx-auto leading-none">
            JADI PAHLAWAN PENYELAMAT MAKANAN
          </h2>
          <p className="text-xs text-[#555555] font-sans font-light max-w-md mx-auto leading-relaxed">
            Gunakan bahan makanan sisa Anda untuk memasak resep baru tingkat nasional. Kumpulkan apresiasi poin zero-waste dan dapatkan tips dapur ramah lingkungan terbaik.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setActiveTab("leaderboard")}
              className="px-8 py-3.5 border border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white transition-all text-xs font-display font-bold uppercase tracking-[1.5px] rounded-none bg-transparent inline-flex items-center space-x-2"
            >
              <span>LIHAT PAPAN PERINGKAT</span>
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </div>

          {!isMemberPro && user?.role !== "mitra" && user?.role !== "owner" && (
            <div className="mt-8 pt-6 border-t border-dashed border-amber-300 max-w-xl mx-auto flex flex-col items-center space-y-4 animate-bounce-slow">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center shadow-md max-w-md w-full relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-neutral-950 text-[9px] font-mono font-black uppercase px-3 py-1 rounded-full shadow-sm tracking-wider">
                  FITUR PREMIUM 🌱
                </span>
                <Crown className="w-8 h-8 text-amber-500 mx-auto mt-2 mb-2 animate-pulse" />
                <h4 className="text-sm font-display font-extrabold text-neutral-950 uppercase tracking-wide">
                  Upgrade Keanggotaan Member Pro 👑
                </h4>
                <p className="text-xs text-neutral-600 font-sans font-light mt-1.5 leading-relaxed">
                  Gabung dengan <strong>Member Pro</strong> untuk menikmati akses penuh IoT VoraSprout, pemantau sensor suhu & kelembaban, serta asisten AI resep penyelamat pangan tanpa batas!
                </p>
                <div className="mt-4">
                  <button
                    onClick={() => {
                      setActiveTab("pro");
                      const el = document.getElementById("mobile-view-container") || document.getElementById("app-main-content") || window;
                      el.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 py-3 px-6 rounded-xl text-xs font-display font-extrabold uppercase tracking-widest shadow-md transition-all cursor-pointer"
                  >
                    Mulai Berlangganan Pro Sekarang 👑
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER SECTION */}
      <Footer 
        onOpenPrivacy={() => setShowPrivacy(true)}
        onOpenTerms={() => setShowTerms(true)}
        onContactSupport={() => {
          setActiveTab("tips");
          // Smooth scroll to content
          const el = document.getElementById("mobile-view-container") || document.getElementById("app-main-content") || window;
          el.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {/* FOOTER DIALOG OVERLAYS */}
      <PrivacyModal 
        isOpen={showPrivacy} 
        onClose={() => setShowPrivacy(false)} 
      />
      <TermsModal 
        isOpen={showTerms} 
        onClose={() => setShowTerms(false)} 
      />

      {/* PROFILE SETTINGS OVERLAY */}
      <AnimatePresence>
        {showProfileSettings && (
          <ProfileSettingsModal
            isOpen={showProfileSettings}
            onClose={() => setShowProfileSettings(false)}
            currentUser={user}
            onSave={handleProfileUpdate}
          />
        )}
      </AnimatePresence>

      {/* MOBILE NOTIFICATIONS DIALOG */}
      <AnimatePresence>
        {showMobileNotifs && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-sm animate-fadeIn font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-neutral-100 flex flex-col max-h-[85vh]"
            >
              {/* Modal Header */}
              <div className="p-5 bg-gradient-to-r from-emerald-800 to-emerald-950 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-700/50 flex items-center justify-center">
                    <Bell className="w-4.5 h-4.5 text-emerald-300 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-display font-black uppercase text-sm tracking-wide">Notifikasi VoraCycle</h3>
                    <p className="text-[10px] text-emerald-300 font-mono">Mobile Activity Feed</p>
                  </div>
                </div>
                {mobileUnreadCount > 0 && (
                  <button
                    onClick={() => {
                      const allIds = mobileNotifs.map(n => n.id);
                      setMobileReadNotifIds(allIds);
                    }}
                    className="text-[10px] bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full font-mono font-bold uppercase transition-all"
                  >
                    Tandai Semua Dibaca
                  </button>
                )}
              </div>

              {/* Modal Body / Scrollable List */}
              <div className="p-5 overflow-y-auto space-y-3.5 flex-1 bg-neutral-50 max-h-[50vh]">
                {mobileNotifs.length === 0 ? (
                  <div className="py-12 text-center text-neutral-400 space-y-2">
                    <Inbox className="w-10 h-10 mx-auto text-neutral-300" />
                    <p className="text-xs font-bold">Tidak Ada Notifikasi Baru</p>
                    <p className="text-[10px] text-neutral-400">Semua aktivitas sistem berjalan dengan lancar.</p>
                  </div>
                ) : (
                  mobileNotifs.map((notif) => {
                    const isRead = mobileReadNotifIds.includes(notif.id);
                    return (
                      <div
                        key={notif.id}
                        onClick={() => {
                          if (!isRead) {
                            setMobileReadNotifIds(prev => [...prev, notif.id]);
                          }
                        }}
                        className={`p-4 rounded-2xl border transition-all relative cursor-pointer ${
                          isRead
                            ? "bg-white border-neutral-100 text-neutral-600"
                            : "bg-emerald-50/40 border-emerald-100 text-neutral-850 shadow-sm"
                        }`}
                      >
                        {/* Unread indicator */}
                        {!isRead && (
                          <span className="absolute top-4 right-4 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                        )}

                        <div className="flex gap-3">
                          <div className="mt-0.5 shrink-0">
                            {notif.type === "danger" ? (
                              <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                                <AlertTriangle className="w-4 h-4" />
                              </div>
                            ) : notif.type === "warning" ? (
                              <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                                <AlertTriangle className="w-4 h-4" />
                              </div>
                            ) : notif.type === "gift" ? (
                              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                                <Gift className="w-4 h-4" />
                              </div>
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                                <Leaf className="w-4 h-4" />
                              </div>
                            )}
                          </div>

                          <div className="space-y-1 pr-4">
                            <h4 className={`text-xs font-bold leading-tight ${isRead ? "text-neutral-700" : "text-neutral-900 font-extrabold"}`}>
                              {notif.title}
                            </h4>
                            <p className="text-[11px] leading-relaxed text-neutral-500 font-light">
                              {notif.message}
                            </p>
                            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-400 block pt-0.5">
                              {notif.timestamp}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-white border-t border-neutral-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMobileNotifs(false)}
                  className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Tutup Panel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
