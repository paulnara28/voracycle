import React, { useState, useEffect } from "react";
import { AppUser, MarketItem, UserActivityLog, LeaderboardEntry } from "../types";
import { 
  Users, 
  Trophy, 
  ShoppingBag, 
  History, 
  Trash2, 
  X, 
  Camera, 
  Wallet,
  Cpu,
  MessageSquare,
  Send
} from "lucide-react";
import { getSavedUsers, saveUsersList, getSavedActivityLogs, logUserActivity } from "../lib/activity";

// Imported modular sub-components
import OwnerHero from "./owner/OwnerHero";
import UsersManagement from "./owner/UsersManagement";
import RankingsAndRewards from "./owner/RankingsAndRewards";
import StoreManagement from "./owner/StoreManagement";
import ActivityLogs from "./owner/ActivityLogs";
import CookedPhotosReview from "./owner/CookedPhotosReview";
import VoraPayWallets from "./owner/VoraPayWallets";

interface VoraSproutOrder {
  id: string;
  username: string;
  address: string;
  timestamp: string;
  status: "Diproses" | "Dikemas" | "Kurir" | "Transit" | "Terpasang";
  price: number;
}

interface OwnerTabProps {
  marketplaceItems: MarketItem[];
  setMarketplaceItems: React.Dispatch<React.SetStateAction<MarketItem[]>>;
  leaderboard: LeaderboardEntry[];
  setLeaderboard: React.Dispatch<React.SetStateAction<LeaderboardEntry[]>>;
  points: number;
  setPoints: React.Dispatch<React.SetStateAction<number>>;
}

export default function OwnerTab({
  marketplaceItems,
  setMarketplaceItems,
  leaderboard,
  setLeaderboard,
  points,
  setPoints
}: OwnerTabProps) {
  // Active inner tab selector
  const [activeSubTab, setActiveSubTab] = useState<"users" | "rankings" | "store" | "logs" | "photos" | "vorapay" | "vorasprout" | "chats">("users");

  // Submitted photos for cooking review state
  const [submittedPhotos, setSubmittedPhotos] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_submitted_cooked_photos");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("savebite_submitted_cooked_photos", JSON.stringify(submittedPhotos));
  }, [submittedPhotos]);

  const [enlargedPhoto, setEnlargedPhoto] = useState<string | null>(null);

  // VoraPay wallet adjustment states
  const [selectedUserForVoraPay, setSelectedUserForVoraPay] = useState<AppUser | null>(null);
  const [voraAdjustmentAmount, setVoraAdjustmentAmount] = useState<string>("");
  const [adjustType, setAdjustType] = useState<"ADD" | "SUB" | "SET">("ADD");

  // Custom Confirmation Modal Overlay States
  const [confirmDeleteUserObj, setConfirmDeleteUserObj] = useState<{ id: string; username: string } | null>(null);
  const [confirmDeleteMarketObj, setConfirmDeleteMarketObj] = useState<{ id: string; name: string } | null>(null);
  const [confirmClearLogsBox, setConfirmClearLogsBox] = useState(false);

  // State buffers
  const [users, setUsers] = useState<AppUser[]>([]);
  const [logs, setLogs] = useState<UserActivityLog[]>([]);
  const [userQuery, setUserQuery] = useState("");
  const [logQuery, setLogQuery] = useState("");

  // State for VoraSprout IoT orders
  const [vorasproutOrders, setVorasproutOrders] = useState<VoraSproutOrder[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("savebite_vorasprout_orders");
      if (saved) {
        setVorasproutOrders(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, [activeSubTab]);

  // Modals / Adding states
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [updatingUserForm, setUpdatingUserForm] = useState({
    username: "",
    phone: "",
    address: "",
    points: 0,
    savesCount: 0,
    role: "user" as "user" | "owner" | "mitra",
    password: ""
  });

  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    username: "",
    phone: "",
    address: "",
    points: 1950,
    savesCount: 12,
    role: "user" as "user" | "owner" | "mitra",
    password: "1234"
  });

  // Gift rewarding state
  const [rewardForm, setRewardForm] = useState({
    userId: "",
    pointsToAdd: 0,
    presetReward: "Voucher Sembako Rp50.000",
    customReward: "",
    customMessage: ""
  });

  // Grocery Managing States
  const [editingMarketItem, setEditingMarketItem] = useState<MarketItem | null>(null);
  const [updatingMarketForm, setUpdatingMarketForm] = useState({
    name: "",
    category: "Sayuran",
    originalPrice: 0,
    discountPrice: 0,
    vendor: "",
    distance: "1.0 km",
    expiryInfo: "",
    image: "",
    stock: 5
  });

  const [isAddingMarketItem, setIsAddingMarketItem] = useState(false);
  const [newMarketForm, setNewMarketForm] = useState({
    name: "",
    category: "Sayuran",
    originalPrice: 20000,
    discountPrice: 10000,
    vendor: "Dapur Berkah Jogja",
    distance: "1.2 km",
    expiryInfo: "Kedaluwarsa: Besok sore",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400",
    stock: 5
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Fetch initial state
  useEffect(() => {
    setUsers(getSavedUsers());
    setLogs(getSavedActivityLogs());
  }, []);

  // Update unified Leaderboard entries in alignment with changes to user list
  const syncLeaderboardWithUsers = (updatedUsers: AppUser[]) => {
    const formattedUsers: LeaderboardEntry[] = updatedUsers.map(user => {
      return {
        rank: 0, 
        name: user.username,
        points: user.points,
        savesCount: user.savesCount,
        isCurrentUser: user.username.toLowerCase() === "paul" ? true : undefined
      };
    });

    const sorted = [...formattedUsers].sort((a, b) => b.points - a.points);
    const ranked = sorted.map((entry, idx) => ({
      ...entry,
      rank: idx + 1
    }));

    setLeaderboard(ranked);
    localStorage.setItem("savebite_board", JSON.stringify(ranked));
  };

  // --- USER MANAGEMENT HANDLERS ---
  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.username.trim() || !newUserForm.phone.trim() || !newUserForm.address.trim()) {
      triggerToast("Mohon isi semua data formulir user dengan lengkap!");
      return;
    }

    const newUser: AppUser = {
      id: "u_" + Date.now(),
      username: newUserForm.username.trim(),
      phone: newUserForm.phone.trim(),
      address: newUserForm.address.trim(),
      points: Number(newUserForm.points) || 0,
      savesCount: Number(newUserForm.savesCount) || 0,
      joinedAt: new Date().toISOString().split("T")[0],
      role: newUserForm.role,
      gifts: [],
      password: newUserForm.password.trim() || "1234",
      voraPayBalance: newUserForm.role === "mitra" ? 0 : 150000
    };

    const updated = [...users, newUser];
    setUsers(updated);
    saveUsersList(updated);
    syncLeaderboardWithUsers(updated);
    
    setIsAddingUser(false);
    setNewUserForm({
      username: "",
      phone: "",
      address: "",
      points: 1950,
      savesCount: 12,
      role: "user",
      password: "1234"
    });

    logUserActivity("owner", "Manajemen User", `Membuat user akun baru secara manual: ${newUser.username}`);
    triggerToast(`🎉 Sukses membuat akun user untuk ${newUser.username}!`);
  };

  const handleEditUserClick = (u: AppUser) => {
    setEditingUser(u);
    setUpdatingUserForm({
      username: u.username,
      phone: u.phone,
      address: u.address,
      points: u.points,
      savesCount: u.savesCount,
      role: u.role || "user",
      password: u.password || "1234"
    });
  };

  const handleUpdateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const updated = users.map(u => {
      if (u.id === editingUser.id) {
        return {
          ...u,
          username: updatingUserForm.username.trim(),
          phone: updatingUserForm.phone.trim(),
          address: updatingUserForm.address.trim(),
          points: Number(updatingUserForm.points) || 0,
          savesCount: Number(updatingUserForm.savesCount) || 0,
          role: updatingUserForm.role,
          password: updatingUserForm.password.trim() || u.password || "1234"
        };
      }
      return u;
    });

    setUsers(updated);
    saveUsersList(updated);
    syncLeaderboardWithUsers(updated);

    const active = localStorage.getItem("savebite_active_session");
    if (active) {
      const activeObj = JSON.parse(active);
      if (activeObj.username.toLowerCase() === editingUser.username.toLowerCase()) {
        setPoints(Number(updatingUserForm.points) || 0);
        const newActiveObj = {
          ...activeObj,
          username: updatingUserForm.username.trim(),
          phone: updatingUserForm.phone.trim(),
          address: updatingUserForm.address.trim(),
          role: updatingUserForm.role
        };
        localStorage.setItem("savebite_active_session", JSON.stringify(newActiveObj));
      }
    }

    logUserActivity("owner", "Manajemen User", `Memperbarui detail profil, kata sandi, peran (${updatingUserForm.role}), & poin user: ${editingUser.username}`);
    triggerToast(`Detail akun ${updatingUserForm.username} berhasil dirubah!`);
    setEditingUser(null);
  };

  const handleDeleteUser = (userId: string, username: string) => {
    if (username.toLowerCase() === "owner") {
      triggerToast("Otoritas sistem: Akun Owner utama tidak boleh dihapus!");
      return;
    }
    setConfirmDeleteUserObj({ id: userId, username });
  };

  const handleConfirmDeleteUserExecute = () => {
    if (!confirmDeleteUserObj) return;
    const { id: userId, username } = confirmDeleteUserObj;
    const updated = users.filter(u => u.id !== userId);
    setUsers(updated);
    saveUsersList(updated);
    syncLeaderboardWithUsers(updated);

    logUserActivity("owner", "Manajemen User", `Menghapus akun user secara permanen: ${username}`);
    triggerToast(`🗑 Akun user ${username} berhasil dihapus.`);
    setConfirmDeleteUserObj(null);
  };

  // --- REWARD SUMMIT HANDLERS ---
  const handleRewardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardForm.userId) {
      triggerToast("Mohon pilih salah seorang user penerima hadiah!");
      return;
    }

    const pointsNum = Number(rewardForm.pointsToAdd) || 0;
    const giftName = (rewardForm.customReward.trim() || rewardForm.presetReward);

    const selectedIdx = users.findIndex(u => u.id === rewardForm.userId);
    if (selectedIdx === -1) return;

    const updated = [...users];
    const targetUser = updated[selectedIdx];

    const currentGifts = targetUser.gifts || [];
    const newGiftObj = {
      id: "gift_" + Date.now(),
      name: giftName,
      grantedAt: new Date().toISOString().split("T")[0],
      message: rewardForm.customMessage.trim() || "Apresiasi khusus dari VoraCycle",
      claimed: false
    };

    targetUser.points = (targetUser.points || 0) + pointsNum;
    targetUser.gifts = [...currentGifts, newGiftObj];

    setUsers(updated);
    saveUsersList(updated);
    syncLeaderboardWithUsers(updated);

    const active = localStorage.getItem("savebite_active_session");
    if (active) {
      const activeObj = JSON.parse(active);
      if (activeObj.username.toLowerCase() === targetUser.username.toLowerCase()) {
        setPoints(targetUser.points);
      }
    }

    logUserActivity(
      "owner", 
      "Apresiasi Pengelola", 
      `Mengirimkan apresiasi kepada ${targetUser.username}: +${pointsNum} Eco Poin & Hadiah Paket [${giftName}]`
    );

    triggerToast(`🎁 Sukses mengirimkan koin +${pointsNum} & hadiah [${giftName}] ke ${targetUser.username}!`);
    setRewardForm({
      userId: "",
      pointsToAdd: 0,
      presetReward: "Voucher Sembako Rp50.000",
      customReward: "",
      customMessage: ""
    });
  };

  // --- GROCERY CATALOG HANDLERS ---
  const handleCreateMarketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMarketForm.name.trim() || !newMarketForm.vendor.trim() || !newMarketForm.expiryInfo.trim()) {
      triggerToast("Mohon lengkapi semua isian formulir makanan baru!");
      return;
    }

    const newItem: MarketItem = {
      id: "m" + (marketplaceItems.length + 51),
      name: newMarketForm.name.trim(),
      category: newMarketForm.category,
      originalPrice: Number(newMarketForm.originalPrice) || 0,
      discountPrice: Number(newMarketForm.discountPrice) || 0,
      vendor: newMarketForm.vendor.trim(),
      distance: newMarketForm.distance.trim() || "1.0 km",
      expiryInfo: newMarketForm.expiryInfo.trim(),
      image: newMarketForm.image.trim() || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400",
      isSold: false,
      stock: Number(newMarketForm.stock) || 5
    };

    const updated = [newItem, ...marketplaceItems];
    setMarketplaceItems(updated);
    localStorage.setItem("savebite_market", JSON.stringify(updated));

    setIsAddingMarketItem(false);
    setNewMarketForm({
      name: "",
      category: "Sayuran",
      originalPrice: 20000,
      discountPrice: 10000,
      vendor: "Dapur Berkah Jogja",
      distance: "1.2 km",
      expiryInfo: "Kedaluwarsa: Besok sore",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400",
      stock: 5
    });

    logUserActivity("owner", "Katalog Belanja", `Mengunggah bahan makanan segar baru ke Belanja Murah: ${newItem.name} (Stok: ${newItem.stock})`);
    triggerToast(`🥦 Sukses memajang ${newItem.name} di Toko Belanja Murah!`);
  };

  const handleEditMarketClick = (item: MarketItem) => {
    setEditingMarketItem(item);
    setUpdatingMarketForm({
      name: item.name,
      category: item.category,
      originalPrice: item.originalPrice,
      discountPrice: item.discountPrice,
      vendor: item.vendor,
      distance: item.distance || "1.0 km",
      expiryInfo: item.expiryInfo,
      image: item.image,
      stock: item.stock !== undefined ? item.stock : 5
    });
  };

  const handleUpdateMarketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMarketItem) return;

    const updated = marketplaceItems.map(item => {
      if (item.id === editingMarketItem.id) {
        return {
          ...item,
          name: updatingMarketForm.name.trim(),
          category: updatingMarketForm.category,
          originalPrice: Number(updatingMarketForm.originalPrice) || 0,
          discountPrice: Number(updatingMarketForm.discountPrice) || 0,
          vendor: updatingMarketForm.vendor.trim(),
          distance: updatingMarketForm.distance,
          expiryInfo: updatingMarketForm.expiryInfo.trim(),
          image: updatingMarketForm.image.trim(),
          stock: Number(updatingMarketForm.stock) || 0,
          isSold: (Number(updatingMarketForm.stock) || 0) <= 0 ? true : item.isSold
        };
      }
      return item;
    });

    setMarketplaceItems(updated);
    localStorage.setItem("savebite_market", JSON.stringify(updated));

    logUserActivity("owner", "Katalog Belanja", `Memperbarui detail bahan pangan: ${updatingMarketForm.name}`);
    triggerToast("Katalog komoditas toko berhasil diperbarui!");
    setEditingMarketItem(null);
  };

  const toggleMarketItemStatus = (itemId: string, name: string, isSold: boolean) => {
    const updated = marketplaceItems.map(item => {
      if (item.id === itemId) {
        const nextSold = !isSold;
        const nextStock = nextSold ? 0 : (item.stock || 5 <= 0 ? 5 : item.stock);
        return {
          ...item,
          isSold: nextSold,
          stock: nextStock
        };
      }
      return item;
    });

    setMarketplaceItems(updated);
    localStorage.setItem("savebite_market", JSON.stringify(updated));

    logUserActivity("owner", "Katalog Belanja", `Mengubah status ketersediaan pangan ${name} menjadi: ${!isSold ? "HABIS" : "TERSEDIA"}`);
    triggerToast(`Status ${name} diatur menjadi ${!isSold ? "Habis (Sold Out)" : "Tersedia"}`);
  };

  const handleDeleteMarketItem = (itemId: string, name: string) => {
    setConfirmDeleteMarketObj({ id: itemId, name });
  };

  const handleConfirmDeleteMarketExecute = () => {
    if (!confirmDeleteMarketObj) return;
    const { id: itemId, name } = confirmDeleteMarketObj;
    const updated = marketplaceItems.filter(item => item.id !== itemId);
    setMarketplaceItems(updated);
    localStorage.setItem("savebite_market", JSON.stringify(updated));

    logUserActivity("owner", "Katalog Belanja", `Menghapus item pangan ${name} dari sistem`);
    triggerToast(`🗑 Item pangan ${name} berhasil dihapus.`);
    setConfirmDeleteMarketObj(null);
  };

  // --- LOG ACTIVITY JOURNAL HANDLERS ---
  const refreshActivityLogs = () => {
    setLogs(getSavedActivityLogs());
    triggerToast("🔄 Jurnal aktivitas berhasil dimuat ulang!");
  };

  const handleClearAllLogs = () => {
    setConfirmClearLogsBox(true);
  };

  const handleConfirmClearLogsExecute = () => {
    localStorage.setItem("savebite_all_activity_logs", JSON.stringify([]));
    setLogs([]);
    triggerToast("🧹 Jurnal riwayat aktivitas pengelola telah dibersihkan.");
    setConfirmClearLogsBox(false);
  };

  const handleRemoveSingleLog = (logId: string, feature: string) => {
    const remaining = logs.filter(l => l.id !== logId);
    setLogs(remaining);
    localStorage.setItem("savebite_all_activity_logs", JSON.stringify(remaining));
    triggerToast(`Log kategori [${feature}] berhasil dihapus.`);
  };

  // --- COOKED PHOTOS REVIEW METHODS ---
  const handleApprovePhoto = (id: string, username: string, recipeTitle: string) => {
    const current = [...submittedPhotos];
    const itemIdx = current.findIndex(i => i.id === id);
    if (itemIdx === -1) return;

    current[itemIdx].status = "Disetujui";
    setSubmittedPhotos(current);

    const userList = [...users];
    const uIdx = userList.findIndex(u => u.username.toLowerCase() === username.toLowerCase());
    if (uIdx !== -1) {
      userList[uIdx].points = (userList[uIdx].points || 0) + 1;
      userList[uIdx].savesCount = (userList[uIdx].savesCount || 0) + 1;
      setUsers(userList);
      saveUsersList(userList);
      syncLeaderboardWithUsers(userList);

      const active = localStorage.getItem("savebite_active_session");
      if (active) {
        const activeObj = JSON.parse(active);
        if (activeObj.username.toLowerCase() === username.toLowerCase()) {
          setPoints(userList[uIdx].points);
        }
      }
    }

    logUserActivity(
      "owner", 
      "Verifikasi Masakan", 
      `Menyetujui permohonan masakan ${username} (${recipeTitle}): memberikan koin apresiasi +1 Poin!`
    );
    triggerToast(`✔ Masakan ${username} disetujui! +1 Poin disalurkan.`);
  };

  const handleRejectPhoto = (id: string, username: string, recipeTitle: string) => {
    const current = [...submittedPhotos];
    const itemIdx = current.findIndex(i => i.id === id);
    if (itemIdx === -1) return;

    current[itemIdx].status = "Ditolak";
    setSubmittedPhotos(current);

    logUserActivity(
      "owner", 
      "Verifikasi Masakan", 
      `Menolak permohonan foto masakan ${username} untuk sisa pangan [${recipeTitle}] karena alasan bukti visual yang kurang jelas`
    );
    triggerToast(`✖ Foto masakan ${username} ditolak.`);
  };

  const handleDeletePhotoRecord = (id: string) => {
    const current = submittedPhotos.filter(i => i.id !== id);
    setSubmittedPhotos(current);
    triggerToast("Catatan laporan masakan berhasil dihapus.");
  };

  // --- VORAPAY DOMPET METHODS ---
  const handleAdjustVoraPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForVoraPay) return;

    const amountNum = Number(voraAdjustmentAmount);
    if (isNaN(amountNum) || amountNum < 0) {
      triggerToast("Nominal penyesuaian/pengaturan saldo tidak valid!");
      return;
    }

    const currentBalance = selectedUserForVoraPay.voraPayBalance !== undefined ? selectedUserForVoraPay.voraPayBalance : 150000;
    let nextBalance = currentBalance;

    if (adjustType === "ADD") {
      nextBalance = currentBalance + amountNum;
    } else if (adjustType === "SUB") {
      nextBalance = Math.max(0, currentBalance - amountNum);
    } else if (adjustType === "SET") {
      nextBalance = amountNum;
    }

    const updated = users.map(u => {
      if (u.id === selectedUserForVoraPay.id) {
        return {
          ...u,
          voraPayBalance: nextBalance
        };
      }
      return u;
    });

    setUsers(updated);
    saveUsersList(updated);

    const activeSession = localStorage.getItem("savebite_active_session");
    if (activeSession) {
      try {
        const parsed = JSON.parse(activeSession);
        if (parsed.username.toLowerCase() === selectedUserForVoraPay.username.toLowerCase()) {
          localStorage.setItem("savebite_vorapay_balance", nextBalance.toString());
        }
      } catch (err) {}
    }

    let desc = "";
    if (adjustType === "ADD") {
      desc = `Meningkatkan saldo VoraPay @${selectedUserForVoraPay.username} senilai Rp${amountNum.toLocaleString("id-ID")}`;
    } else if (adjustType === "SUB") {
      desc = `Memotong saldo VoraPay @${selectedUserForVoraPay.username} senilai Rp${amountNum.toLocaleString("id-ID")}`;
    } else {
      desc = `Mengatur saldo mutlak VoraPay @${selectedUserForVoraPay.username} menjadi Rp${amountNum.toLocaleString("id-ID")}`;
    }

    logUserActivity(
      "owner", 
      "Top-Up VoraPay", 
      `${desc}. Saldo mutakhir: Rp${nextBalance.toLocaleString("id-ID")}`
    );

    triggerToast(`💳 Saldo VoraPay ${selectedUserForVoraPay.username} diatur ke Rp${nextBalance.toLocaleString("id-ID")}!`);
    setVoraAdjustmentAmount("");
    setSelectedUserForVoraPay(null);
  };

  // Safe reset call
  const handleOwnerResetAll = () => {
    if (window.confirm("Apakah Anda yakin ingin mengatur ulang semua data kulkas, poin/koin, riwayat, dan aktivitas semua pengguna kembali ke setelan pabrik?")) {
      const activeSession = localStorage.getItem("savebite_active_session");
      
      localStorage.removeItem("savebite_fridge");
      localStorage.removeItem("savebite_logs");
      localStorage.removeItem("savebite_market");
      localStorage.removeItem("savebite_board");
      localStorage.removeItem("savebite_points");
      localStorage.removeItem("savebite_all_activity_logs");
      localStorage.removeItem("savebite_users_list");
      localStorage.removeItem("savebite_read_notifs");
      
      if (activeSession) {
        localStorage.setItem("savebite_active_session", activeSession);
      }
      
      alert("Seluruh data pengguna dan sistem berhasil diatur ulang ke bentuk semula!");
      window.location.reload();
    }
  };

  // Search filter implementations
  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(userQuery.toLowerCase()) ||
    u.phone.includes(userQuery) ||
    u.address.toLowerCase().includes(userQuery.toLowerCase())
  );

  const filteredLogs = logs.filter(l => 
    l.username.toLowerCase().includes(logQuery.toLowerCase()) ||
    l.feature.toLowerCase().includes(logQuery.toLowerCase()) ||
    l.description.toLowerCase().includes(logQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-1 sm:px-4" id="owner-workspace-container">
      {/* Toast Alert Popups */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-neutral-900 text-white rounded-2xl py-3.5 px-5 font-sans text-xs flex items-center justify-between gap-4 shadow-xl border border-neutral-800/50 animate-in fade-in slide-in-from-bottom-5 duration-300 max-w-sm">
          <span className="font-medium tracking-wide">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-neutral-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modern Hero Area */}
      <OwnerHero 
        totalUsers={users.length}
        totalMarketItems={marketplaceItems.length}
        onResetAll={handleOwnerResetAll}
      />

      {/* Main Tab Segmented Controller - Highly Aesthetic design */}
      <div className="bg-neutral-100/80 backdrop-blur-md border border-neutral-200/50 p-1.5 rounded-2xl flex flex-wrap gap-1 select-none">
        <button
          type="button"
          onClick={() => setActiveSubTab("users")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "users" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>Kelola User ({users.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("rankings")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "rankings" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <Trophy className="w-4 h-4 shrink-0" />
          <span>Peringkat</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("store")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "store" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <ShoppingBag className="w-4 h-4 shrink-0" />
          <span>Belanja Murah</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("logs")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "logs" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <History className="w-4 h-4 shrink-0" />
          <span>Logs ({logs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("photos")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "photos" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <Camera className="w-4 h-4 shrink-0" />
          <span>Laporan Masak ({submittedPhotos.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("vorapay")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "vorapay" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <Wallet className="w-4 h-4 shrink-0" />
          <span>VoraPay</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("vorasprout")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "vorasprout" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <Cpu className="w-4 h-4 shrink-0" />
          <span>IoT VoraSprout</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("chats")}
          className={`px-4 py-2.5 rounded-xl text-xs font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center space-x-2 flex-1 min-w-[120px] cursor-pointer ${
            activeSubTab === "chats" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/10" : "text-neutral-600 hover:text-emerald-700 hover:bg-white/40"
          }`}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>Live Chat User</span>
        </button>
      </div>

      {/* Transition Area of Active Inner Tab Content */}
      <div className="bg-neutral-50/50 rounded-3xl p-1.5 sm:p-4">
        {activeSubTab === "users" && (
          <UsersManagement 
            users={users}
            userQuery={userQuery}
            setUserQuery={setUserQuery}
            filteredUsers={filteredUsers}
            isAddingUser={isAddingUser}
            setIsAddingUser={setIsAddingUser}
            newUserForm={newUserForm}
            setNewUserForm={setNewUserForm}
            handleCreateUserSubmit={handleCreateUserSubmit}
            editingUser={editingUser}
            setEditingUser={setEditingUser}
            updatingUserForm={updatingUserForm}
            setUpdatingUserForm={setUpdatingUserForm}
            handleUpdateUserSubmit={handleUpdateUserSubmit}
            handleDeleteUser={handleDeleteUser}
            handleEditUserClick={handleEditUserClick}
          />
        )}

        {activeSubTab === "rankings" && (
          <RankingsAndRewards 
            users={users}
            leaderboard={leaderboard}
            rewardForm={rewardForm}
            setRewardForm={setRewardForm}
            handleRewardSubmit={handleRewardSubmit}
          />
        )}

        {activeSubTab === "store" && (
          <StoreManagement 
            marketplaceItems={marketplaceItems}
            isAddingMarketItem={isAddingMarketItem}
            setIsAddingMarketItem={setIsAddingMarketItem}
            newMarketForm={newMarketForm}
            setNewMarketForm={setNewMarketForm}
            handleCreateMarketSubmit={handleCreateMarketSubmit}
            editingMarketItem={editingMarketItem}
            setEditingMarketItem={setEditingMarketItem}
            updatingMarketForm={updatingMarketForm}
            setUpdatingMarketForm={setUpdatingMarketForm}
            handleUpdateMarketSubmit={handleUpdateMarketSubmit}
            toggleMarketItemStatus={toggleMarketItemStatus}
            handleDeleteMarketItem={handleDeleteMarketItem}
            handleEditMarketClick={handleEditMarketClick}
          />
        )}

        {activeSubTab === "logs" && (
          <ActivityLogs 
            logs={logs}
            logQuery={logQuery}
            setLogQuery={setLogQuery}
            filteredLogs={filteredLogs}
            refreshActivityLogs={refreshActivityLogs}
            handleClearAllLogs={handleClearAllLogs}
            handleRemoveSingleLog={handleRemoveSingleLog}
          />
        )}

        {activeSubTab === "photos" && (
          <CookedPhotosReview 
            submittedPhotos={submittedPhotos}
            enlargedPhoto={enlargedPhoto}
            setEnlargedPhoto={setEnlargedPhoto}
            handleApprovePhoto={handleApprovePhoto}
            handleRejectPhoto={handleRejectPhoto}
            handleDeletePhotoRecord={handleDeletePhotoRecord}
          />
        )}

        {activeSubTab === "vorapay" && (
          <VoraPayWallets 
            users={users}
            selectedUserForVoraPay={selectedUserForVoraPay}
            setSelectedUserForVoraPay={setSelectedUserForVoraPay}
            voraAdjustmentAmount={voraAdjustmentAmount}
            setVoraAdjustmentAmount={setVoraAdjustmentAmount}
            adjustType={adjustType}
            setAdjustType={setAdjustType}
            handleAdjustVoraPay={handleAdjustVoraPay}
          />
        )}

        {activeSubTab === "vorasprout" && (
          <div className="bg-white border border-neutral-200 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="pb-3 border-b border-neutral-150">
              <span className="text-[9px] font-mono tracking-[1px] text-emerald-600 font-bold uppercase block">PENGIRIMAN PERANGKAT KELOMPOK PRO</span>
              <h3 className="text-xl font-display font-black text-neutral-900 uppercase mt-0.5">Kelola Pengiriman IoT VoraSprout</h3>
              <p className="text-xs text-neutral-500 font-light mt-0.5">
                Simulasikan dan kelola status pengiriman fisik perangkat komposter cerdas IoT VoraSprout yang dibeli oleh Pro Members.
              </p>
            </div>

            {vorasproutOrders.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-neutral-200 rounded-2xl bg-neutral-50/50 space-y-2">
                <span className="text-3xl">📦</span>
                <p className="text-xs text-neutral-400 font-mono">Belum ada pesanan masuk untuk unit IoT VoraSprout.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-neutral-150 font-mono text-[10px] text-neutral-400 uppercase tracking-wider bg-neutral-50">
                      <th className="py-3 px-4 font-bold">User / Alamat</th>
                      <th className="py-3 px-4 font-bold">Waktu Order</th>
                      <th className="py-3 px-4 font-bold">Harga</th>
                      <th className="py-3 px-4 font-bold">Status Saat Ini</th>
                      <th className="py-3 px-4 font-bold text-right">Aksi Logistik Pemilik</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {vorasproutOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-neutral-50/40">
                        <td className="py-3 px-4">
                          <span className="font-bold text-neutral-800 block">@{order.username}</span>
                          <span className="text-neutral-500 font-light text-[11px] block mt-0.5 max-w-xs truncate">{order.address}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-neutral-500">{order.timestamp}</td>
                        <td className="py-3 px-4 font-mono font-bold text-neutral-800">Rp {order.price.toLocaleString("id-ID")}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] font-mono ${
                            order.status === "Diproses" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                            order.status === "Dikemas" ? "bg-indigo-50 text-indigo-700 border border-indigo-200" :
                            order.status === "Kurir" ? "bg-cyan-50 text-cyan-700 border border-cyan-200" :
                            order.status === "Transit" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                            "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}>
                            {order.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                          {order.status === "Diproses" && (
                            <button
                              onClick={() => {
                                const nextOrders = vorasproutOrders.map(o => o.id === order.id ? { ...o, status: "Dikemas" as const } : o);
                                setVorasproutOrders(nextOrders);
                                localStorage.setItem("savebite_vorasprout_orders", JSON.stringify(nextOrders));
                                localStorage.setItem(`savebite_vorasprout_status_${order.username}`, "Dikemas");
                                logUserActivity("Owner", "Logistik VoraSprout", `Memperbarui pengiriman @${order.username} menjadi [Dikemas]`);
                                setToastMessage(`📦 Sukses mengemas perangkat IoT VoraSprout untuk @${order.username}!`);
                              }}
                              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-mono font-bold text-[9px] uppercase transition-colors cursor-pointer"
                            >
                              Kemas Perangkat
                            </button>
                          )}
                          {order.status === "Dikemas" && (
                            <button
                              onClick={() => {
                                const nextOrders = vorasproutOrders.map(o => o.id === order.id ? { ...o, status: "Kurir" as const } : o);
                                setVorasproutOrders(nextOrders);
                                localStorage.setItem("savebite_vorasprout_orders", JSON.stringify(nextOrders));
                                localStorage.setItem(`savebite_vorasprout_status_${order.username}`, "Kurir");
                                logUserActivity("Owner", "Logistik VoraSprout", `Memperbarui pengiriman @${order.username} menjadi [Kurir]`);
                                setToastMessage(`🚚 Sukses menyerahkan paket @${order.username} ke Kurir VoraLogistik!`);
                              }}
                              className="px-2.5 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded font-mono font-bold text-[9px] uppercase transition-colors cursor-pointer"
                            >
                              Kirim ke Kurir
                            </button>
                          )}
                          {order.status === "Kurir" && (
                            <button
                              onClick={() => {
                                const nextOrders = vorasproutOrders.map(o => o.id === order.id ? { ...o, status: "Transit" as const } : o);
                                setVorasproutOrders(nextOrders);
                                localStorage.setItem("savebite_vorasprout_orders", JSON.stringify(nextOrders));
                                localStorage.setItem(`savebite_vorasprout_status_${order.username}`, "Transit");
                                logUserActivity("Owner", "Logistik VoraSprout", `Memperbarui pengiriman @${order.username} menjadi [Transit]`);
                                setToastMessage(`🛣️ Paket @${order.username} dalam perjalanan kurir!`);
                              }}
                              className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-mono font-bold text-[9px] uppercase transition-colors cursor-pointer"
                            >
                              Kirim (Transit)
                            </button>
                          )}
                          {order.status === "Transit" && (
                            <button
                              onClick={() => {
                                const nextOrders = vorasproutOrders.map(o => o.id === order.id ? { ...o, status: "Terpasang" as const } : o);
                                setVorasproutOrders(nextOrders);
                                localStorage.setItem("savebite_vorasprout_orders", JSON.stringify(nextOrders));
                                localStorage.setItem(`savebite_vorasprout_status_${order.username}`, "Terpasang");
                                logUserActivity("Owner", "Logistik VoraSprout", `Memperbarui pengiriman @${order.username} menjadi [Terpasang]`);
                                setToastMessage(`🌱 Perangkat IoT VoraSprout @${order.username} selesai dipasang!`);
                              }}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-mono font-bold text-[9px] uppercase transition-colors cursor-pointer"
                            >
                              Selesaikan & Pasang
                            </button>
                          )}
                          {order.status === "Terpasang" && (
                            <span className="text-[10px] text-emerald-600 font-bold uppercase font-mono">✅ Selesai Terpasang</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeSubTab === "chats" && (
          <OwnerLiveChat />
        )}
      </div>

      {/* CUSTOM CONFIRMATION OVERLAY: DELETE USER */}
      {confirmDeleteUserObj && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setConfirmDeleteUserObj(null)} />
          <div className="relative w-full max-w-sm bg-white border border-neutral-100 p-6 z-10 text-center space-y-5 shadow-2xl rounded-3xl animate-in zoom-in-95 duration-200">
            <div className="mx-auto w-12 h-12 bg-rose-50 flex items-center justify-center rounded-2xl text-rose-600 border border-rose-100">
              <Trash2 className="w-5 h-5" />
            </div>
            
            <div className="space-y-1.5">
              <h4 className="font-display font-black text-neutral-900 text-base uppercase">
                Hapus Akun User?
              </h4>
              <p className="text-xs text-neutral-500 font-sans font-light leading-relaxed">
                Apakah Anda benar-benar yakin ingin menghapus akun user <strong className="text-neutral-900">&quot;{confirmDeleteUserObj.username}&quot;</strong> secara permanen? Sisa Eco Poin and saldo dompet mereka akan terhapus.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pt-2 font-sans text-xs">
              <button
                type="button"
                onClick={() => setConfirmDeleteUserObj(null)}
                className="py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold uppercase rounded-xl transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteUserExecute}
                className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase rounded-xl transition-all shadow-sm"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION OVERLAY: DELETE MARKET ITEM */}
      {confirmDeleteMarketObj && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setConfirmDeleteMarketObj(null)} />
          <div className="relative w-full max-w-sm bg-white border border-neutral-100 p-6 z-10 text-center space-y-5 shadow-2xl rounded-3xl animate-in zoom-in-95 duration-200">
            <div className="mx-auto w-12 h-12 bg-rose-50 flex items-center justify-center rounded-2xl text-rose-600 border border-rose-100">
              <Trash2 className="w-5 h-5" />
            </div>
            
            <div className="space-y-1.5">
              <h4 className="font-display font-black text-neutral-900 text-base uppercase">
                Hapus Item Katalog?
              </h4>
              <p className="text-xs text-neutral-500 font-sans font-light leading-relaxed">
                Apakah Anda yakin ingin menghapus item pangan <strong className="text-neutral-900">&quot;{confirmDeleteMarketObj.name}&quot;</strong> secara permanen dari menu Toko Belanja Murah?
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pt-2 font-sans text-xs">
              <button
                type="button"
                onClick={() => setConfirmDeleteMarketObj(null)}
                className="py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold uppercase rounded-xl transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteMarketExecute}
                className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase rounded-xl transition-all"
              >
                Hapus Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION OVERLAY: CLEAR ALL LOGS */}
      {confirmClearLogsBox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setConfirmClearLogsBox(false)} />
          <div className="relative w-full max-w-sm bg-white border border-neutral-100 p-6 z-10 text-center space-y-5 shadow-2xl rounded-3xl animate-in zoom-in-95 duration-200">
            <div className="mx-auto w-12 h-12 bg-rose-50 flex items-center justify-center rounded-2xl text-rose-600 border border-rose-100">
              <Trash2 className="w-5 h-5" />
            </div>
            
            <div className="space-y-1.5">
              <h4 className="font-display font-black text-neutral-900 text-base uppercase">
                Kosongkan Semua Logs?
              </h4>
              <p className="text-xs text-neutral-500 font-sans font-light leading-relaxed">
                Apakah Anda benar-benar yakin ingin menyapu bersih seluruh riwayat catatan aktivitas di server Yogyakarta ini? Riwayat audit lama tidak bisa dikembalikan.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pt-2 font-sans text-xs">
              <button
                type="button"
                onClick={() => setConfirmClearLogsBox(false)}
                className="py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold uppercase rounded-xl transition-all"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmClearLogsExecute}
                className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase rounded-xl transition-all"
              >
                Kosongkan Logs
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper component for Owner Live Chat with users
function OwnerLiveChat() {
  const [allChats, setAllChats] = useState<any[]>([]);
  const [activeUser, setActiveUser] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const loadChats = () => {
    try {
      const raw = localStorage.getItem("savebite_support_chats");
      const list = raw ? JSON.parse(raw) : [];
      setAllChats(list);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadChats();
    const interval = setInterval(loadChats, 3000); // poll updates every 3s
    return () => clearInterval(interval);
  }, []);

  // Compute distinct users who have sent support chats
  const chatUsers = Array.from(
    new Set(
      allChats
        .filter((m: any) => m.sender !== "owner" && m.sender !== "Guest")
        .map((m: any) => m.sender)
    )
  ) as string[];

  // Filter messages for currently selected user
  const activeUserMessages = allChats.filter(
    (m: any) =>
      (m.sender === activeUser && m.recipient === "owner") ||
      (m.sender === "owner" && m.recipient === activeUser)
  );

  const handleSendReply = () => {
    if (!replyText.trim() || !activeUser) return;

    const timestamp = new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
    const newMsg = {
      id: "msg_" + Date.now(),
      sender: "owner",
      recipient: activeUser,
      text: replyText.trim(),
      timestamp,
      unread: false
    };

    try {
      const raw = localStorage.getItem("savebite_support_chats");
      const list = raw ? JSON.parse(raw) : [];
      // Mark all previous user messages from this user as read when owner replies
      const updatedList = list.map((m: any) => 
        m.sender === activeUser ? { ...m, unread: false } : m
      );
      updatedList.push(newMsg);
      localStorage.setItem("savebite_support_chats", JSON.stringify(updatedList));
      setReplyText("");
      loadChats();
    } catch (e) {
      console.error(e);
    }
  };

  // Compute unread message counts per user to show nice indicators
  const getUnreadCount = (username: string) => {
    return allChats.filter((m: any) => m.sender === username && m.recipient === "owner" && m.unread).length;
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl shadow-sm grid grid-cols-1 md:grid-cols-12 overflow-hidden h-[540px] text-left">
      
      {/* LEFT PANEL: Users List */}
      <div className="md:col-span-4 border-r border-neutral-200 flex flex-col h-full bg-neutral-50/50">
        <div className="p-4 border-b border-neutral-200 bg-neutral-50">
          <h4 className="text-xs font-mono font-bold tracking-wider text-neutral-400 uppercase">DAFTAR CHAT MASUK</h4>
          <p className="text-[10px] text-neutral-500 font-light mt-0.5">Pilih pahlawan pangan untuk memulai obrolan live support</p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-neutral-100">
          {chatUsers.length === 0 ? (
            <div className="p-8 text-center text-neutral-400 text-xs font-light">
              Belum ada pesan chat masuk dari pengguna.
            </div>
          ) : (
            chatUsers.map((username) => {
              const unread = getUnreadCount(username);
              const lastMsg = allChats.filter((m: any) => m.sender === username || m.recipient === username).pop();
              return (
                <button
                  key={username}
                  onClick={() => setActiveUser(username)}
                  className={`w-full p-4 text-left transition-colors flex items-start justify-between cursor-pointer ${
                    activeUser === username ? "bg-emerald-50/50 border-l-4 border-emerald-600" : "hover:bg-neutral-100/60"
                  }`}
                >
                  <div className="space-y-1 overflow-hidden pr-2">
                    <span className="font-bold text-xs text-neutral-900 block">@{username}</span>
                    <p className="text-[11px] text-neutral-500 truncate font-light">
                      {lastMsg ? lastMsg.text : "Memulai obrolan..."}
                    </p>
                  </div>
                  {unread > 0 && (
                    <span className="bg-rose-500 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0">
                      {unread}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Chat Log */}
      <div className="md:col-span-8 flex flex-col h-full bg-white justify-between">
        {activeUser ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-neutral-200 flex justify-between items-center bg-neutral-50/20">
              <div>
                <span className="text-[9px] font-mono font-bold tracking-wider text-emerald-600 uppercase">LIVE CHAT SUPPORT</span>
                <h4 className="text-xs font-bold text-neutral-900">Sedang mengobrol dengan @{activeUser}</h4>
              </div>
              <button
                onClick={() => {
                  if (confirm(`Apakah Anda yakin ingin menghapus seluruh riwayat chat obrolan dengan @${activeUser}?`)) {
                    const raw = localStorage.getItem("savebite_support_chats") || "[]";
                    const list = JSON.parse(raw);
                    const filtered = list.filter((m: any) => m.sender !== activeUser && m.recipient !== activeUser);
                    localStorage.setItem("savebite_support_chats", JSON.stringify(filtered));
                    setActiveUser(null);
                    loadChats();
                  }
                }}
                className="text-[10px] text-rose-600 hover:text-rose-800 font-mono font-bold uppercase transition-colors"
              >
                Hapus Chat
              </button>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeUserMessages.map((msg: any) => (
                <div key={msg.id} className={`flex ${msg.sender === "owner" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-3xl p-4 text-xs leading-relaxed space-y-1 ${
                    msg.sender === "owner" 
                      ? "bg-zinc-900 text-white rounded-br-none" 
                      : "bg-emerald-50 border border-emerald-150 text-neutral-800 rounded-bl-none"
                  }`}>
                    <span className="text-[8px] font-mono uppercase font-bold tracking-wide opacity-60">
                      {msg.sender === "owner" ? "OWNER (SAYA)" : `@${activeUser.toUpperCase()}`}
                    </span>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span className={`block text-[7px] text-right font-mono mt-1 ${
                      msg.sender === "owner" ? "text-neutral-400" : "text-neutral-500"
                    }`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Reply Input Bar */}
            <div className="p-4 border-t border-neutral-200 flex items-center space-x-3 bg-neutral-50/10">
              <input
                type="text"
                placeholder={`Tulis jawaban balasan resmi kepada @${activeUser}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendReply();
                }}
                className="flex-1 bg-neutral-50 border border-neutral-200 text-xs px-4 py-3 rounded-2xl outline-none focus:border-neutral-900 transition-all"
              />
              <button
                type="button"
                disabled={!replyText.trim()}
                onClick={handleSendReply}
                className="bg-zinc-900 hover:bg-black text-white p-3 rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-neutral-400 space-y-2">
            <span className="text-3xl">💬</span>
            <h4 className="text-xs font-bold text-neutral-700">Tidak Ada Percakapan Terpilih</h4>
            <p className="text-[11px] text-neutral-400 max-w-sm leading-relaxed">
              Silakan pilih salah satu user pahlawan pangan di daftar sebelah kiri untuk meninjau pertanyaan bantuan mereka dan memberikan tanggapan resmi.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
