import React, { useState, useEffect } from "react";
import { 
  Menu, 
  X, 
  User, 
  RefreshCw, 
  Sparkles, 
  Layers, 
  Camera, 
  Calendar, 
  Trophy, 
  ShoppingBag, 
  HelpCircle,
  LogOut,
  Lock,
  Bell,
  Inbox,
  AlertTriangle,
  CheckCircle,
  Check,
  Wallet,
  Crown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
// @ts-ignore
import wasteVoraLogo from "../assets/images/voracycle.png";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  resetAll: () => void;
  points: number;
  user: {
    username: string;
    phone: string;
    address: string;
    role?: "user" | "owner" | "mitra";
    profileImage?: string;
  } | null;
  onLogout: () => void;
  onUpdateProfile?: () => void;
  isMemberPro?: boolean;
  cloudSyncStatus?: "connected" | "syncing" | "offline";
}

export default function Header({ 
  activeTab, 
  setActiveTab, 
  resetAll, 
  points, 
  user, 
  onLogout,
  onUpdateProfile,
  isMemberPro,
  cloudSyncStatus
}: HeaderProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Fitur Notifikasi Terintegrasi
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [readNotifIds, setReadNotifIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_read_notifs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Memuat & memformulasikan notifikasi dinamis sewaktu-waktu sesuai data terkini
  const loadNotifications = () => {
    try {
      const generated: any[] = [];

      // 1. Pesan Selamat Datang Default
      generated.push({
        id: "welcome-notif",
        title: "Selamat Datang di VoraCycle 💚",
        message: "Asisten pencegah sampah dapur Anda. Foto bahan makanan sisa Anda untuk diproses resep AI otomatis!",
        type: "info",
        timestamp: "Sistem Aktif"
      });

      // 2. Alarm Kedaluwarsa Bahan Kulkas sisa <= 3 hari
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

      // 3. Hadiah atau vouchermurah dari Pengelola Sistem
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

      setNotifications(generated);
    } catch (e) {
      console.error("Gagal memuat notifikasi:", e);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000);
    return () => clearInterval(interval);
  }, [points, activeTab]);

  useEffect(() => {
    localStorage.setItem("savebite_read_notifs", JSON.stringify(readNotifIds));
  }, [readNotifIds]);

  const markAllRead = () => {
    const allIds = notifications.map(n => n.id);
    setReadNotifIds(allIds);
  };

  const markAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!readNotifIds.includes(id)) {
      setReadNotifIds(prev => [...prev, id]);
    }
  };

  const toggleNotifPanel = () => {
    setShowNotifications(prev => !prev);
  };

  const unreadCount = notifications.filter(n => !readNotifIds.includes(n.id)).length;

  const baseTabs = [
    { id: "fridge", label: "KULKAS DIGITAL", icon: Layers },
    { id: "scanner", label: "KAMERA DETEKSI AI", icon: Camera },
    { id: "recipe", label: "RESEP AI OTOMATIS", icon: Sparkles },
    { id: "calendar", label: "KALENDER DAPUR", icon: Calendar },
    { id: "leaderboard", label: "PERINGKAT & HADIAH", icon: Trophy },
    { id: "marketplace", label: "FOOD RESCUE MARKET", icon: ShoppingBag },
    { id: "vorapay", label: "DOMPET VORAPAY", icon: Wallet },
    { id: "tips", label: "EDUKASI MAKANAN", icon: HelpCircle },
    ...(isMemberPro ? [{ id: "pro", label: "IoT VORASPROUT 🌱", icon: Crown }] : [])
  ];

  const mitraTabs = [
    { id: "marketplace", label: "MANAGE FOOD RESCUE", icon: ShoppingBag },
    { id: "vorapay", label: "DOMPET VORAPAY", icon: Wallet }
  ];

  const tabs = user?.role === "owner" 
    ? [{ id: "owner", label: "OWNER CONSOLE", icon: Lock }]
    : user?.role === "mitra"
      ? mitraTabs
      : baseTabs;


  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsDrawerOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#e2e2e2]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 flex items-center justify-between h-16">
        {/* LOGO */}
        <div 
          className="flex items-center space-x-3 cursor-pointer select-none"
          onClick={() => handleTabClick(user?.role === "owner" ? "owner" : "fridge")}
          id="brand-logo-container"
        >
          <img 
            src={wasteVoraLogo} 
            alt="VoraCycle" 
            className="w-8 h-8 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-xl tracking-[1px] text-[#1a1a1a] leading-none">
                VORACYCLE
              </span>
              {cloudSyncStatus && (
                <div 
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-mono uppercase tracking-wider font-extrabold border ${
                    cloudSyncStatus === "connected"
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : "bg-amber-50 text-amber-600 border-amber-200 animate-pulse"
                  }`}
                  title={cloudSyncStatus === "connected" ? "Terhubung & Sinkronisasi dengan Firebase" : "Sedang Menyinkronkan..."}
                >
                  <span className={`w-1 h-1 rounded-full ${cloudSyncStatus === "connected" ? "bg-emerald-500" : "bg-amber-500"}`} />
                  {cloudSyncStatus === "connected" ? "Cloud" : "Sync"}
                </div>
              )}
            </div>
            <span className="text-[9px] font-mono tracking-[2px] text-[#2e7d32] leading-none mt-[2px] font-bold">
              CEGAH SAMPAH PANGAN
            </span>
          </div>
        </div>

        {/* NAVIGATION LINKS (Desktop/Tablet Large) */}
        <nav className="hidden lg:flex items-center h-full space-x-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => handleTabClick(tab.id)}
                className={`relative px-4 h-16 flex items-center space-x-2 text-xs font-display font-medium tracking-[1px] transition-all duration-300 ${
                  isActive 
                    ? "text-[#2e7d32] bg-[#f9f9f9]" 
                    : "text-[#555555] hover:text-[#2e7d32] hover:bg-[#f5f5f5]"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] flex">
                    <div className="w-1/3 bg-[#2e7d32]" />
                    <div className="w-1/3 bg-[#388e3c]" />
                    <div className="w-1/3 bg-[#e22718]" />
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* RIGHT ACTION BUTTONS */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Points Status Badge */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 bg-white border border-[#e2e2e2] px-2 sm:px-3 py-1.5 rounded-none font-mono text-[10px] sm:text-[11px] select-none">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#2e7d32] shrink-0" />
            <span className="text-[#555555] font-sans font-light hidden sm:inline">JUMLAH POIN:</span>
            <span className="text-[#555555] font-sans font-light sm:hidden">POIN:</span>
            <span className="font-bold text-black text-xs leading-none">{points}</span>
          </div>

          {/* Integrated Notification Bell button with dynamic badge */}
          <div className="relative" id="notification-bell-container">
            <button
              onClick={toggleNotifPanel}
              title="Notifikasi Aktivitas"
              className={`p-2 border transition-all duration-200 relative bg-white rounded-none flex items-center justify-center ${
                showNotifications 
                  ? "border-[#2e7d32] text-[#2e7d32]" 
                  : "border-[#e2e2e2] text-[#555555] hover:text-[#1a1a1a] hover:border-[#1a1a1a]"
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#e22718] text-white rounded-full text-[9px] flex items-center justify-center font-mono font-bold animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#e2e2e2] shadow-2xl z-50 rounded-none overflow-hidden"
                >
                  {/* Header */}
                  <div className="p-3 bg-[#f5f5f5] border-b border-[#e2e2e2] flex items-center justify-between font-sans">
                    <div className="flex items-center space-x-1.5 flex-1">
                      <Bell className="w-4 h-4 text-[#2e7d32]" />
                      <span className="font-display font-bold text-xs uppercase tracking-[1px] text-[#1a1a1a]">NOTIFIKASI AKTIVITAS</span>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-[10px] text-[#2e7d32] hover:underline font-mono font-bold uppercase"
                      >
                        TANDAI SEMUA DIBACA
                      </button>
                    )}
                  </div>

                  {/* Body List */}
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#e2e2e2]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#7e7e7e] font-sans flex flex-col items-center justify-center space-y-2">
                        <Inbox className="w-8 h-8 text-[#cccccc]" />
                        <span>Tidak ada notifikasi aktivitas baru.</span>
                      </div>
                    ) : (
                      notifications.map((notif) => {
                        const isRead = readNotifIds.includes(notif.id);
                        
                        // Select type styles & icons
                        let icon = <Inbox className="w-3.5 h-3.5" />;
                        let colorClass = "bg-[#f5f5f5] text-[#555555] border-[#e2e2e2]";

                        if (notif.type === "danger") {
                          icon = <AlertTriangle className="w-3.5 h-3.5 text-[#e22718]" />;
                          colorClass = "bg-[#e22718]/10 border-[#e22718]/30";
                        } else if (notif.type === "warning") {
                          icon = <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />;
                          colorClass = "bg-amber-500/10 border-amber-500/30";
                        } else if (notif.type === "gift") {
                          icon = <Trophy className="w-3.5 h-3.5 text-[#2e7d32]" />;
                          colorClass = "bg-[#2e7d32]/10 border-[#2e7d32]/30";
                        } else if (notif.type === "info") {
                          icon = <Sparkles className="w-3.5 h-3.5 text-blue-600" />;
                          colorClass = "bg-blue-500/10 border-blue-500/30";
                        }

                        return (
                          <div 
                            key={notif.id} 
                            onClick={(e) => markAsRead(notif.id, e)}
                            className={`p-3.5 font-sans transition-all duration-150 relative cursor-pointer text-left hover:bg-[#f9f9f9] ${
                              !isRead ? "bg-emerald-50/20 font-medium" : "opacity-75"
                            }`}
                          >
                            {!isRead && (
                              <div className="absolute top-3.5 right-3.5 w-1.5 h-1.5 bg-[#2e7d32] rounded-full" />
                            )}
                            <div className="flex items-start space-x-2.5">
                              <div className={`p-1.5 border mt-0.5 ${colorClass} shrink-0`}>
                                {icon}
                              </div>
                              <div className="space-y-0.5 flex-1">
                                <h4 className="text-xs font-bold text-[#1a1a1a] leading-tight uppercase flex items-center">
                                  {notif.title}
                                </h4>
                                <p className="text-[11px] text-[#555555] font-light leading-relaxed">
                                  {notif.message}
                                </p>
                                <span className="text-[9px] font-mono text-[#7e7e7e] block pt-1 uppercase">
                                  {notif.timestamp}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Footer */}
                  <div className="p-2 border-t border-[#e2e2e2] text-center bg-[#fcfcfc]">
                    <span className="text-[9px] font-mono text-[#7e7e7e] uppercase">
                      SISTEM DETEKSI BAHAN PANGAN EXCLUSIVE - v2.0
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Reset button to clear cached localStorage data */}
          <button
            onClick={resetAll}
            title="Reset Database Kulkas"
            className="p-2 border border-[#e2e2e2] text-[#555555] hover:text-[#1a1a1a] hover:border-[#1a1a1a] transition-colors rounded-none bg-white font-mono"
            id="reset-state-button"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          
          <div className="hidden sm:flex items-center space-x-3 px-1">
            <button
              onClick={() => onUpdateProfile?.()}
              title="Ubah & Pengaturan Profil"
              className="flex items-center space-x-2 p-1 text-[#555555] text-xs font-mono bg-[#f5f5f5] border border-[#e2e2e2] hover:border-[#2e7d32] hover:bg-emerald-50/40 transition-all h-9 px-2.5 cursor-pointer max-w-[160px]"
            >
              {user?.profileImage && ["avocado", "chef", "broccoli", "apple", "lemon", "cookie"].includes(user.profileImage) ? (
                <span className="text-base select-none shrink-0 leading-none">
                  {user.profileImage === "avocado" ? "🥑" :
                   user.profileImage === "chef" ? "🧑‍🍳" :
                   user.profileImage === "broccoli" ? "🥦" :
                   user.profileImage === "apple" ? "🍎" :
                   user.profileImage === "lemon" ? "🍋" : "🍪"}
                </span>
              ) : user?.profileImage ? (
                <div className="w-4 h-4 rounded-full overflow-hidden border border-[#2e7d32]/30 shrink-0">
                  <img 
                    src={user.profileImage} 
                    alt="P" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <User className="w-3.5 h-3.5 text-[#2e7d32] shrink-0" />
              )}
              <span className="truncate uppercase font-bold text-[#1a1a1a] tracking-wide" title={user?.username}>
                {user?.username || "USER"}
              </span>
            </button>
            
            <button
              onClick={() => {
                setShowLogoutConfirm(true);
              }}
              title="Keluar / Logout Akun"
              className="p-2 border border-[#e2e2e2] text-[#555555] hover:text-[#e22718] hover:border-[#e22718] transition-colors rounded-none bg-white h-9 w-9 flex items-center justify-center"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Hamburger Menu Trigger on Mobile/Tablet */}
          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="lg:hidden p-2 border border-[#e2e2e2] text-[#555555] hover:text-[#1a1a1a] hover:border-[#1a1a1a] transition-colors rounded-none bg-white"
            id="hamburger-menu-button"
            aria-label="Toggle Navigation Menu"
          >
            {isDrawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>
      
      {/* Touch-optimized horizontal quick tab scrollbar for mobile beneath the main bar */}
      <div className="lg:hidden py-2 px-3 bg-white border-t border-[#e2e2e2] overflow-x-auto whitespace-nowrap scrollbar-none flex space-x-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`px-3 py-1.5 text-[10px] sm:text-xs font-display font-bold tracking-[0.5px] rounded-none transition-all flex items-center space-x-1.5 shrink-0 ${
                isActive 
                  ? "bg-[#2e7d32] text-[#fbf5dd] border border-[#2e7d32]" 
                  : "bg-[#f5f5f5] border border-[#e2e2e2] text-[#555555] hover:text-[#2e7d32]"
              }`}
            >
              <TabIcon className="w-3 h-3" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Slide-out Side Drawer menu for Mobile using AnimatePresence */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* Backdrop element */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsDrawerOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />

            {/* Sidebar drawer body */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed right-0 top-0 bottom-0 w-4/5 max-w-xs bg-white border-l border-[#e2e2e2] z-50 p-6 flex flex-col justify-between shadow-2xl"
            >
              <div>
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-6 border-b border-[#e2e2e2] mb-6">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-[2px] h-4 items-center">
                      <div className="w-[2px] h-4 bg-[#2e7d32] transform -skew-x-12" />
                      <div className="w-[2px] h-4 bg-[#388e3c] transform -skew-x-12" />
                      <div className="w-[2px] h-4 bg-[#e22718] transform -skew-x-12" />
                    </div>
                    <span className="font-display font-extrabold text-[#1a1a1a] text-base tracking-[1px]">
                      MENU SAVEBITE
                    </span>
                  </div>
                  <button 
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-1.5 border border-[#e2e2e2] text-[#555555] hover:text-[#1a1a1a] rounded-none"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Point count inside menu */}
                <div className="bg-[#f5f5f5] border border-[#e2e2e2] p-4 mb-6">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono text-[#777777] tracking-wider uppercase">SALDO POIN ANDA</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#2e7d32]" />
                  </div>
                  <div className="font-mono font-bold text-lg text-[#1a1a1a]">
                    {points} <span className="text-xs font-sans font-light text-[#555555]">Poin Zero-Waste</span>
                  </div>
                </div>

                {/* Navigation lists with beautiful borders */}
                <nav className="flex flex-col space-y-1">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const TabIcon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => handleTabClick(tab.id)}
                        className={`w-full py-3.5 px-4 text-xs font-display font-bold tracking-[1px] transition-all flex items-center space-x-3.5 rounded-none border-l-2 ${
                          isActive 
                            ? "bg-[#2e7d32] text-[#fbf5dd] border-[#2e7d32]" 
                            : "text-[#555555] hover:text-[#2e7d32] hover:bg-[#f5f5f5] border-transparent"
                        }`}
                      >
                        <TabIcon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-[#fbf5dd]" : "text-[#7e7e7e]"}`} />
                        <span className="text-left font-semibold uppercase">{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom profile info row */}
              <div className="pt-4 border-t border-[#e2e2e2] flex flex-col space-y-3">
                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    onUpdateProfile?.();
                  }}
                  title="Pengaturan Profil"
                  className="flex items-center space-x-3 text-[#555555] text-xs text-left w-full hover:bg-emerald-50/30 p-1.5 transition-all outline-none border border-transparent hover:border-[#e2e2e2]"
                >
                  <div className="w-9 h-9 rounded-none border border-[#e2e2e2] bg-[#f5f5f5] flex items-center justify-center shrink-0 overflow-hidden">
                    {user?.profileImage && ["avocado", "chef", "broccoli", "apple", "lemon", "cookie"].includes(user.profileImage) ? (
                      <span className="text-xl select-none leading-none">
                        {user.profileImage === "avocado" ? "🥑" :
                         user.profileImage === "chef" ? "🧑‍🍳" :
                         user.profileImage === "broccoli" ? "🥦" :
                         user.profileImage === "apple" ? "🍎" :
                         user.profileImage === "lemon" ? "🍋" : "🍪"}
                      </span>
                    ) : user?.profileImage ? (
                      <img 
                        src={user.profileImage} 
                        alt="P" 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <User className="w-4 h-4 text-[#2e7d32]" />
                    )}
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[#1a1a1a] font-bold font-mono truncate uppercase flex items-center gap-1">
                      {user?.username || "PENGGUNA"}
                      <span className="text-[8px] px-1 bg-[#2e7d32] text-white rounded-none scale-90 font-sans tracking-normal select-none">EDIT</span>
                    </span>
                    <span className="text-[10px] text-[#777777] truncate font-sans font-light">
                      {user?.phone || "+62-xxx"}
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    setShowLogoutConfirm(true);
                  }}
                  className="w-full bg-[#f5f5f5] border border-[#e2e2e2] hover:bg-red-50 hover:border-[#e22718] text-[#555555] hover:text-[#e22718] transition-all py-2 text-[10px] font-mono tracking-wider flex items-center justify-center space-x-1.5 uppercase"
                >
                  <LogOut className="w-3 h-3 text-[#e22718]" />
                  <span>KELUAR AKUN</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* CUSTOM LOGOUT CONFIRMATION DIALOG */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-white border border-[#e2e2e2] p-6 z-10 text-center space-y-5 shadow-2xl"
            >
              <div className="mx-auto w-10 h-10 border border-[#e22718]/40 bg-red-50 flex items-center justify-center rounded-none text-[#e22718]">
                <LogOut className="w-5 h-5" />
              </div>
              
              <div className="space-y-1.5">
                <h4 className="font-display font-extrabold text-[#1a1a1a] text-base uppercase tracking-tight">
                  KONFIRMASI KELUAR
                </h4>
                <p className="text-xs text-[#555555] font-sans font-light leading-relaxed">
                  Apakah Anda yakin ingin keluar dari akun VoraCycle Anda? ID sesi aktif Anda akan dihapus dari peranti ini.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="py-2.5 bg-[#f5f5f5] border border-[#e2e2e2] hover:border-[#7e7e7e] text-[#555555] hover:text-[#1a1a1a] text-[11px] font-mono font-bold uppercase transition-colors rounded-none"
                >
                  BATAL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLogoutConfirm(false);
                    onLogout();
                  }}
                  className="py-2.5 bg-[#e22718] hover:bg-red-700 text-white text-[11px] font-mono font-bold uppercase transition-all rounded-none"
                >
                  KELUAR
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
