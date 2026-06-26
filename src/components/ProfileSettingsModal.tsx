import React, { useState, useEffect } from "react";
import { 
  X, 
  User, 
  MapPin, 
  Lock, 
  Eye, 
  EyeOff, 
  Camera, 
  Check, 
  Upload, 
  Image as ImageIcon 
} from "lucide-react";
import { motion } from "motion/react";
import { getSavedUsers } from "../lib/activity";

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: {
    username: string;
    phone: string;
    address: string;
    role?: "user" | "owner" | "mitra";
    profileImage?: string;
  } | null;
  onSave: (updatedData: {
    username: string;
    address: string;
    password?: string;
    profileImage?: string;
  }) => void;
}

const PRESET_AVATARS = [
  { id: "avocado", emoji: "🥑", label: "Avocado", bg: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { id: "chef", emoji: "🧑‍🍳", label: "Chef", bg: "bg-amber-50 border-amber-200 text-amber-800" },
  { id: "broccoli", emoji: "🥦", label: "Broccoli", bg: "bg-green-50 border-green-200 text-green-800" },
  { id: "apple", emoji: "🍎", label: "Apple", bg: "bg-red-50 border-red-200 text-red-800" },
  { id: "lemon", emoji: "🍋", label: "Lemon", bg: "bg-yellow-50 border-yellow-200 text-yellow-800" },
  { id: "cookie", emoji: "🍪", label: "Cookie", bg: "bg-orange-50 border-orange-200 text-orange-800" },
];

export default function ProfileSettingsModal({ 
  isOpen, 
  onClose, 
  currentUser, 
  onSave 
}: ProfileSettingsModalProps) {
  const [username, setUsername] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load current values on open
  useEffect(() => {
    if (isOpen && currentUser) {
      setUsername(currentUser.username);
      setAddress(currentUser.address);
      setProfileImage(currentUser.profileImage || "avocado");
      setErrorMsg(null);
      setSuccessMsg(null);

      // Find user records to grab password
      try {
        const list = getSavedUsers();
        const found = list.find(u => u.username.toLowerCase() === currentUser.username.toLowerCase());
        if (found && found.password) {
          setPassword(found.password);
        } else {
          setPassword("1234"); // default fallback
        }
      } catch (e) {
        setPassword("1234");
      }
    }
  }, [isOpen, currentUser]);

  if (!isOpen || !currentUser) return null;

  // Handler for custom image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 200 * 1024) {
      setErrorMsg("Ukuran foto profil kustom maksimal 200 KB agar hemat penyimpanan.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfileImage(reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!username.trim()) {
      setErrorMsg("Nama lengkap tidak boleh kosong!");
      return;
    }

    if (password.length < 4) {
      setErrorMsg("Kata sandi minimal berisi 4 karakter.");
      return;
    }

    if (!address.trim()) {
      setErrorMsg("Alamat dapur/rumah lengkap wajib diisi!");
      return;
    }

    // Check if username conflicts with another existing user
    try {
      const list = getSavedUsers();
      const conflict = list.some(
        u => u.username.toLowerCase() === username.trim().toLowerCase() && 
             u.username.toLowerCase() !== currentUser.username.toLowerCase()
      );
      if (conflict) {
        setErrorMsg(`Nama "${username}" sudah digunakan oleh akun lain!`);
        return;
      }
    } catch (e) {
      console.error(e);
    }

    onSave({
      username: username.trim(),
      address: address.trim(),
      password: password,
      profileImage: profileImage
    });

    setSuccessMsg("Profil Anda berhasil diubah!");
    
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  // Helper to render Avatar Preview
  const renderAvatarPreview = () => {
    const isPreset = PRESET_AVATARS.some(av => av.id === profileImage);
    if (isPreset) {
      const preset = PRESET_AVATARS.find(av => av.id === profileImage);
      return (
        <div className={`w-20 h-20 rounded-full border-4 border-[#2e7d32] ${preset?.bg} flex items-center justify-center text-4xl shadow-md`}>
          {preset?.emoji}
        </div>
      );
    } else if (profileImage.startsWith("data:image")) {
      return (
        <div className="w-20 h-20 rounded-full border-4 border-[#2e7d32] overflow-hidden shadow-md">
          <img 
            src={profileImage} 
            alt="Custom Profile" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      );
    } else {
      return (
        <div className="w-20 h-20 rounded-full border-4 border-[#2e7d32] bg-[#f0f8f0] flex items-center justify-center text-[#2e7d32] shadow-md">
          <User className="w-10 h-10" />
        </div>
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-md"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 220 }}
        className="relative w-full max-w-md bg-white border border-[#e2e2e2] shadow-2xl overflow-hidden rounded-none z-10 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 bg-[#fcfcfc] border-b border-[#e2e2e2] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-[3px] h-5 bg-[#2e7d32]" />
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-[#1a1a1a]">
              Pengaturan Profil
            </h3>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 border border-[#e2e2e2] text-[#555555] hover:text-[#1a1a1a] transition-all bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
          {errorMsg && (
            <div className="bg-red-50 border-l-2 border-[#e22718] p-3 text-xs text-red-900 font-medium">
              ⚠️ Peringatan: {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border-l-2 border-[#2e7d32] p-3 text-xs text-emerald-900 font-medium">
              🎉 Berhasil: {successMsg}
            </div>
          )}

          {/* Avatar Settings */}
          <div className="space-y-3.5">
            <span className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
              1. Pilih / Unggah Gambar Profil
            </span>

            <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#f8f8f8] p-4 border border-[#edeae1]">
              {renderAvatarPreview()}

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <p className="text-[11px] text-[#555555] leading-relaxed">
                  Pilih salah satu maskot buah organik di bawah, atau unggah foto Anda sendiri.
                </p>
                <label className="inline-flex items-center space-x-1.5 bg-white border border-[#e2e2e2] px-3 py-1.5 text-[10px] font-mono hover:border-emerald-600 hover:text-emerald-700 transition-all cursor-pointer">
                  <Upload className="w-3 h-3" />
                  <span>UNGGAH FOTO (.JPG / .PNG)</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                    className="hidden" 
                  />
                </label>
              </div>
            </div>

            {/* Presets Grid */}
            <div className="grid grid-cols-6 gap-2">
              {PRESET_AVATARS.map((av) => {
                const isSelected = profileImage === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setProfileImage(av.id);
                      setErrorMsg(null);
                    }}
                    className={`aspect-square border flex flex-col items-center justify-center rounded-none relative transition-all hover:scale-105 ${
                      isSelected 
                        ? "border-[#2e7d32] bg-emerald-50 scale-105" 
                        : "border-[#e2e2e2] bg-white hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-2xl mt-0.5">{av.emoji}</span>
                    <span className="text-[8px] font-sans font-medium text-[#777777] mt-1">{av.label}</span>
                    {isSelected && (
                      <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-[#2e7d32] flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Username (Name) Settings */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
              2. Nama Lengkap / Username
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
              <input
                type="text"
                required
                placeholder="Ubah nama pengguna..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-4 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none"
              />
            </div>
          </div>

          {/* Address Settings */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
              3. Alamat Rumah / Dapur Lengkap
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-[#777777]" />
              <textarea
                required
                rows={2}
                placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-2.5 pl-10 pr-4 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none resize-none"
              />
            </div>
          </div>

          {/* Password Settings */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono tracking-wider text-[#7e7e7e] block uppercase">
              4. Password Akun
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={4}
                placeholder="Atur kata sandi baru..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-[#e2e2e2] focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-10 font-sans font-light placeholder-[#999999] outline-none transition-all rounded-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#1a1a1a] transition-colors focus:outline-none"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Action Trigger */}
          <button
            type="submit"
            className="w-full bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 transition-all py-3.5 text-xs font-display font-bold tracking-[1.5px] uppercase rounded-none mt-4 flex items-center justify-center space-x-1.5"
          >
            <span>SIMPAN PERUBAHAN</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}
