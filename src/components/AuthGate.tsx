import React, { useState } from "react";
import { 
  User, 
  Lock, 
  Phone, 
  MapPin, 
  Sparkles, 
  ShieldAlert, 
  FileText, 
  CheckCircle,
  HelpCircle,
  Eye,
  EyeOff
} from "lucide-react";
import { motion } from "motion/react";
import { getSavedUsers, saveUsersList, logUserActivity } from "../lib/activity";
import voracycleLogo from "../assets/images/voracycle.png";

interface AuthGateProps {
  onAuthSuccess: (userData: {
    username: string;
    phone: string;
    address: string;
    role?: "user" | "owner" | "mitra";
    isJustRegistered?: boolean;
  }) => void;
}


export default function AuthGate({ onAuthSuccess }: AuthGateProps) {
  const [isRegister, setIsRegister] = useState(true);
  
  // Registration States
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Login States
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Error & Status Feedback
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Form Validation backstops
    if (!username.trim()) {
      setErrorMessage("Nama pengguna wajib diisi!");
      return;
    }
    if (password.length < 4) {
      setErrorMessage("Kata sandi harus minimal 4 karakter!");
      return;
    }
    if (!phone.trim()) {
      setErrorMessage("Nomor HP/WhatsApp diperlukan untuk verifikasi!");
      return;
    }
    if (!address.trim()) {
      setErrorMessage("Alamat dapur/rumah lengkap wajib dicantumkan!");
      return;
    }

    if (username.trim().toLowerCase() === "owner") {
      setErrorMessage("Nama pengguna 'owner' dicadangkan khusus untuk sistem!");
      return;
    }

    const userData = {
      username: username.trim(),
      password: password,
      phone: phone.trim(),
      address: address.trim(),
      isRegistered: true
    };

    try {
      // Save user to simulated DB (localStorage)
      localStorage.setItem("savebite_registered_user", JSON.stringify(userData));
      
      // Save user to unified users list for owner dashboard management
      const currentUsersList = getSavedUsers();
      const userExists = currentUsersList.some(
        u => u.username.toLowerCase() === userData.username.toLowerCase()
      );
      
      if (!userExists) {
        const newUserObj = {
          id: "u_" + Date.now(),
          username: userData.username,
          phone: userData.phone,
          address: userData.address,
          points: 0,
          savesCount: 0,
          joinedAt: new Date().toISOString().split("T")[0],
          role: "user" as const,
          gifts: [],
          password: userData.password,
          voraPayBalance: 0,
          savedFridgeItems: [],
          savedPointLogs: [],
          savedRescuedItemsList: [],
          savedVoraPayTxs: [],
          isMemberPro: false
        };
        currentUsersList.push(newUserObj);
        saveUsersList(currentUsersList);
      }

      // Reset statistics inside localStorage for the new register session to 0
      localStorage.setItem("savebite_points", "0");
      localStorage.setItem("savebite_logs", JSON.stringify([]));
      localStorage.setItem("savebite_fridge", JSON.stringify([]));
      localStorage.setItem("savebite_rescued_items_list", JSON.stringify([]));
      localStorage.setItem("savebite_vorapay_balance", "0");
      localStorage.setItem("savebite_vorapay_txs", JSON.stringify([]));
      localStorage.setItem("savebite_member_pro", "false");
      localStorage.setItem("savebite_iot_device", "false");
      localStorage.setItem("savebite_iot_eggs_harvest", "0");
      localStorage.setItem("savebite_iot_feed_level", "0");

      // Log the realtime user activity
      logUserActivity(userData.username, "Pendaftaran Akun", `Terdaftar di platform dari alamat: ${userData.address}. Memulai segar dengan 0 Poin, 0 Emisi, dan 0 Rekor Memasak.`);

      localStorage.setItem("savebite_active_session", JSON.stringify({
        username: userData.username,
        phone: userData.phone,
        address: userData.address,
        role: "user",
        isJustRegistered: true
      }));

      setSuccessMessage("🎉 Pendaftaran berhasil! Selamat datang di ekosistem VoraCycle.");
      
      // Auto success transition
      setTimeout(() => {
        onAuthSuccess({
          username: userData.username,
          phone: userData.phone,
          address: userData.address,
          role: "user",
          isJustRegistered: true
        });
      }, 1500);

    } catch (err) {
      setErrorMessage("Terjadi kesalahan sistem saat mendaftar.");
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const normUser = loginUsername.trim();
    if (!normUser) {
      setErrorMessage("Nama pengguna wajib diisi!");
      return;
    }
    if (!loginPassword) {
      setErrorMessage("Kata sandi wajib diisi!");
      return;
    }

    // Owner Login check (Requirement 5: user: owner, password: owner12)
    if (normUser.toLowerCase() === "owner" && loginPassword === "owner12") {
      const ownerSession = {
        username: "owner",
        phone: "08122334455",
        address: "Kantor Pusat VoraCycle, Jogja",
        role: "owner" as const
      };
      
      localStorage.setItem("savebite_active_session", JSON.stringify(ownerSession));
      logUserActivity("owner", "Login Owner", "Pemilik sistem berhasil masuk ke panel kontrol utama.");
      setSuccessMessage("🔓 Akses OWNER Disetujui! Membuka gerbang otoritas pimpinan...");
      
      setTimeout(() => {
        onAuthSuccess(ownerSession);
      }, 1200);
      return;
    }

    try {
      const allUsers = getSavedUsers();
      const matchedUser = allUsers.find(
        (u) => u.username.toLowerCase() === normUser.toLowerCase()
      );

      if (matchedUser) {
        const storedPassword = matchedUser.password || "1234";
        if (storedPassword === loginPassword) {
          const sessionObj = {
            username: matchedUser.username,
            phone: matchedUser.phone,
            address: matchedUser.address,
            role: matchedUser.role || "user"
          };

          localStorage.setItem("savebite_active_session", JSON.stringify(sessionObj));
          logUserActivity(
            matchedUser.username,
            sessionObj.role === "owner" ? "Login Owner" : "Login Pengguna",
            `Grup otentikasi: Berhasil masuk ke akun dengan peran ${sessionObj.role.toUpperCase()}.`
          );

          setSuccessMessage(
            sessionObj.role === "owner"
              ? "🔓 Akses OWNER Disetujui! Membuka gerbang otoritas pimpinan..."
              : "🔓 Akses disetujui! Mempersiapkan dashboard..."
          );

          if (sessionObj.role !== "owner") {
            localStorage.setItem("savebite_points", String(matchedUser.points));
          }

          setTimeout(() => {
            onAuthSuccess(sessionObj);
          }, 1200);
          return;
        }
      }

      // Fallback fallback check to savebite_registered_user if not in getSavedUsers list
      const savedUserRaw = localStorage.getItem("savebite_registered_user");
      if (savedUserRaw) {
        const savedUser = JSON.parse(savedUserRaw);
        if (
          savedUser.username.toLowerCase() === normUser.toLowerCase() &&
          savedUser.password === loginPassword
        ) {
          const sessionObj = {
            username: savedUser.username,
            phone: savedUser.phone,
            address: savedUser.address,
            role: "user" as const
          };

          localStorage.setItem("savebite_active_session", JSON.stringify(sessionObj));
          logUserActivity(savedUser.username, "Login Pengguna", "Grup otentikasi: Berhasil masuk ke akun.");

          setSuccessMessage("🔓 Akses disetujui! Mempersiapkan dashboard kulkas...");

          setTimeout(() => {
            onAuthSuccess(sessionObj);
          }, 1200);
          return;
        }
      }

      setErrorMessage("Nama pengguna atau kata sandi Anda salah!");

    } catch (err) {
      setErrorMessage("Mengalami kendala internal dalam proses otentikasi.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-center items-center p-4 relative font-sans overflow-hidden">
      {/* Decorative background grids */}
      <div className="absolute inset-0 opacity-10 pointer-events-none select-none z-0">
        <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] bg-[#2e7d32] rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] right-[5%] w-[350px] h-[350px] bg-[#e22718] rounded-full blur-[100px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-white border border-[#e2e2e2] p-6 sm:p-8 rounded-none relative z-10 space-y-6 shadow-2xl"
      >
        
        {/* Brand Header Mark */}
        <div className="flex flex-col items-center text-center pb-4 border-b border-[#e2e2e2]">
          <img
            src={voracycleLogo}
            alt="VoraCycle"
            className="h-16 w-auto object-contain"
          />
        </div>

        {/* Info Box explaining why users must register */}
        <div className="bg-[#f5f5f5] border border-[#e2e2e2] p-3 text-xs text-[#555555] font-sans leading-relaxed flex items-start space-x-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="font-light">
            Sistem memerlukan pengenalan identitas Anda untuk mencatat status poin zero-waste keluarga, resep masakan pintar, serta alamat distribusi sisa pangan.
          </p>
        </div>

        {/* View Switch Tab Toggle Buttons */}
        <div className="grid grid-cols-2 border border-[#e2e2e2] p-1 bg-[#f5f5f5] select-none">
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setErrorMessage(null);
            }}
            className={`py-2 text-[10px] sm:text-xs font-mono font-bold uppercase transition-all ${
              isRegister 
                ? "bg-[#2e7d32] text-[#fbf5dd]" 
                : "text-[#555555] hover:text-[#2e7d32]"
            }`}
          >
            01. DAFTAR AKUN
          </button>
          
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setErrorMessage(null);
            }}
            className={`py-2 text-[10px] sm:text-xs font-mono font-bold uppercase transition-all ${
              !isRegister 
                ? "bg-[#2e7d32] text-[#fbf5dd]" 
                : "text-[#555555] hover:text-[#2e7d32]"
            }`}
          >
            02. MASUK USER
          </button>
        </div>

        {/* Errors & Success alert states */}
        {errorMessage && (
          <div className="bg-red-50 border-l-2 border-[#e22718] p-3.5 text-xs font-mono text-red-900 flex items-start space-x-2 animate-pulse">
            <ShieldAlert className="w-4 h-4 text-[#e22718] shrink-0 mt-[1px]" />
            <div>
              <span className="font-bold">PENDINGAT SISTEM:</span>
              <p className="font-sans font-light text-red-705 mt-1">{errorMessage}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-50 border-l-2 border-emerald-500 p-3.5 text-xs font-mono text-emerald-900 flex items-start space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-[1px]" />
            <div>
              <span className="font-bold text-emerald-600">PROSES SELESAI:</span>
              <p className="font-sans font-light text-emerald-800 mt-1">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Formulir Content area */}
        {isRegister ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Nama Pengguna */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
                Nama Lengkap / Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
                <input
                  type="text"
                  required
                  placeholder="Ketik nama lengkap..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-4 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none"
                />
              </div>
            </div>

            {/* Kata Sandi */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
                Password (Min 4 Karakter)
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={4}
                  placeholder="Masukkan katasandi..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-10 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#1a1a1a] transition-colors focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Nomor HP */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
                No HP / WhatsApp Aktif
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 08123456789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-4 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none"
                />
              </div>
            </div>

            {/* Alamat */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
                Alamat Rumah atau Dapur Lengkap
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-[#777777]" />
                <textarea
                  required
                  rows={2}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, dan kota..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-2.5 pl-10 pr-4 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none resize-none"
                />
              </div>
            </div>

            {/* Register trigger button */}
            <button
              type="submit"
              className="w-full bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 transition-all py-3.5 text-xs font-display font-bold tracking-[1.5px] uppercase rounded-none mt-2 flex items-center justify-center space-x-1"
            >
              <span>DAFTAR AKUN SEKARANG</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4 py-2">
            {/* Nama Pengguna login */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
                Nama Pengguna / Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama terdaftar..."
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-4 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none"
                />
              </div>
            </div>

            {/* Kata Sandi login */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  placeholder="Ketik password akun..."
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-10 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#1a1a1a] transition-colors focus:outline-none"
                  aria-label={showLoginPassword ? "Hide password" : "Show password"}
                >
                  {showLoginPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Login trigger button */}
            <button
              type="submit"
              className="w-full bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 transition-all py-3.5 text-xs font-display font-bold tracking-[1.5px] uppercase rounded-none mt-4 flex items-center justify-center space-x-1"
            >
              <span>MASUK KE SISTEM</span>
            </button>
          </form>
        )}

        {/* Footer info label */}
        <div className="text-[10px] text-[#7e7e7e] text-center font-mono uppercase">
          SISTEM KEAMANAN TERENKRIPSI VORACYCLE v2.0
        </div>
      </motion.div>
    </div>
  );
}
