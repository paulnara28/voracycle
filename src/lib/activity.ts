import { AppUser, UserActivityLog } from "../types";
import { syncUsersToFirebase, syncActivityLogsToFirebase } from "./firebase";

// Seed default users if they don't exist
export function getSavedUsers(): AppUser[] {
  const DEFAULT_USERS_LIST: AppUser[] = [
    { id: "u1", username: "Ibu Rahmawati (Menteng)", phone: "08111222333", address: "Gg. Menteng VII No. 12, Jakarta", points: 4250, savesCount: 38, joinedAt: "2026-05-15", role: "user", gifts: ["Sertifikat Pangan Hijau"], password: "1234", voraPayBalance: 320000 },
    { id: "u2", username: "Jessica Clara (Anak Kos)", phone: "08122334455", address: "Kebayoran Baru No. 4, Jakarta", points: 3950, savesCount: 32, joinedAt: "2026-05-20", role: "user", gifts: [], password: "1234", voraPayBalance: 125000 },
    { id: "u3", username: "Yoga Saputra (Pekerja)", phone: "08133445566", address: "Bantul Indah No. 15, Bantul, DIY", points: 3400, savesCount: 29, joinedAt: "2026-05-24", role: "user", gifts: ["Voucher Sembako Murah"], password: "1234", voraPayBalance: 280000 },
    { id: "u4", username: "Amelia Putri", phone: "08123456780", address: "Sleman, D.I. Yogyakarta", points: 3100, savesCount: 25, joinedAt: "2026-06-01", role: "user", gifts: [], password: "1234", voraPayBalance: 150000 },
    { id: "u5", username: "Budi Santoso", phone: "08176543210", address: "Wirobrajan, Kota Jogja, DIY", points: 2850, savesCount: 21, joinedAt: "2026-06-02", role: "user", gifts: [], password: "1234", voraPayBalance: 195000 },
    { id: "u7", username: "Rian Hidayat", phone: "08121111222", address: "Kotagede, Kota Jogja, DIY", points: 2500, savesCount: 18, joinedAt: "2026-06-02", role: "user", gifts: [], password: "1234", voraPayBalance: 85000 },
    { id: "u8", username: "Siti Sundari", phone: "08132222333", address: "Gondokusuman, Kota Jogja, DIY", points: 2100, savesCount: 15, joinedAt: "2026-06-03", role: "user", gifts: [], password: "1234", voraPayBalance: 250000 },
    { id: "u6", username: "Paul", phone: "08129876543", address: "Jl. Kaliurang KM 8, Sleman, Jogja", points: 1950, savesCount: 12, joinedAt: "2026-06-03", role: "user", gifts: [], password: "1234", voraPayBalance: 150000 },
    { id: "u9", username: "Dani Wijaya", phone: "08194444555", address: "Depok, Sleman, DIY", points: 1800, savesCount: 11, joinedAt: "2026-06-04", role: "user", gifts: [], password: "1234", voraPayBalance: 90000 },
    { id: "u10", username: "Yusuf Lubis", phone: "08155555666", address: "Kasihan, Bantul, DIY", points: 1550, savesCount: 9, joinedAt: "2026-06-04", role: "user", gifts: [], password: "1234", voraPayBalance: 110000 },
    { id: "u11", username: "Kevin Sanjaya", phone: "08166666777", address: "Jetis, Kota Jogja, DIY", points: 1200, savesCount: 7, joinedAt: "2026-06-05", role: "user", gifts: [], password: "1234", voraPayBalance: 175000 }
  ];

  try {
    const stored = localStorage.getItem("savebite_users_list");
    if (!stored) {
      localStorage.setItem("savebite_users_list", JSON.stringify(DEFAULT_USERS_LIST));
      // Sync initial data to Firebase
      syncUsersToFirebase(DEFAULT_USERS_LIST);
      return DEFAULT_USERS_LIST;
    }
    return JSON.parse(stored);
  } catch {
    return DEFAULT_USERS_LIST;
  }
}

export function saveUsersList(users: AppUser[]): void {
  localStorage.setItem("savebite_users_list", JSON.stringify(users));
  // Keep Firebase in sync
  syncUsersToFirebase(users);
}

// Log a real-time activity
export function logUserActivity(username: string, feature: string, description: string, cookedPhoto?: string): void {
  try {
    const timestamp = new Date().toLocaleTimeString("id-ID", { 
      hour: "2-digit", 
      minute: "2-digit", 
      second: "2-digit" 
    }) + " WIB";
    
    const newLog: UserActivityLog = {
      id: "act_" + Date.now() + "_" + Math.random().toString(36).substring(2, 5),
      username,
      feature,
      description,
      timestamp,
      cookedPhoto
    };

    const storedLogs = localStorage.getItem("savebite_all_activity_logs");
    const logs: UserActivityLog[] = storedLogs ? JSON.parse(storedLogs) : [];
    
    // Unshift to place latest logs at the top
    logs.unshift(newLog);
    
    // Cap logs at 100 entries to prevent localStorage bloating
    const cappedLogs = logs.slice(0, 100);
    localStorage.setItem("savebite_all_activity_logs", JSON.stringify(cappedLogs));
    
    // Keep Firebase in sync
    syncActivityLogsToFirebase(cappedLogs);
  } catch (error) {
    console.error("Gagal mencatat log aktivitas:", error);
  }
}

export function getSavedActivityLogs(): UserActivityLog[] {
  try {
    // Return some seed logs if empty, representing actual user traffic in real-time
    const storedLogs = localStorage.getItem("savebite_all_activity_logs");
    if (!storedLogs) {
      const initialLogs: UserActivityLog[] = [
        { id: "act_1", username: "Ibu Rahmawati (Menteng)", feature: "Belanja Murah", description: "Membeli Roti Croissant Coklat Butter seharga Rp12.000", timestamp: "05:12:33 WIB" },
        { id: "act_2", username: "Jessica Clara (Anak Kos)", feature: "Deteksi AI", description: "Memindai Kulkas - Menemukan Tomat Merah dan Susu Sapi UHT", timestamp: "04:55:12 WIB" },
        { id: "act_3", username: "Yoga Saputra (Pekerja)", feature: "Resep Pintar AI", description: "Memasak resep 'Tumis Ayam Brokoli Sehat' dengan bahan krisis", timestamp: "04:42:01 WIB" },
        { id: "act_4", username: "Paul", feature: "Pendaftaran Akun", description: "Melakukan pendaftaran akun baru", timestamp: "04:20:15 WIB" }
      ];
      localStorage.setItem("savebite_all_activity_logs", JSON.stringify(initialLogs));
      return initialLogs;
    }
    return JSON.parse(storedLogs);
  } catch {
    return [];
  }
}

export function triggerAlert(message: string, type: "success" | "info" | "warning" = "success"): void {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("show-app-alert", { detail: { message, type } });
    window.dispatchEvent(event);
  }
}

