import React from "react";
import { X, Shield, Eye, Lock, Server, Sparkles } from "lucide-react";

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyModal({ isOpen, onClose }: PrivacyModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 sm:p-6" id="privacy-policy-modal">
      {/* Backdrop blur element */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Wrapper */}
      <div className="relative bg-white border border-[#e2e2e2] w-full max-w-2xl max-h-[85vh] overflow-y-auto z-10 p-6 sm:p-8 rounded-none flex flex-col justify-between shadow-2xl">
        
        {/* Header Area */}
        <div>
          <div className="flex justify-between items-center pb-4 border-b border-[#e2e2e2] mb-6">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-[#e22718]" />
              <span className="text-[10px] font-mono tracking-[2px] text-[#1a1a1a] font-bold uppercase">
                KEBIJAKAN PRIVASI VORACYCLE v2.0
              </span>
            </div>
            
            <button
              onClick={onClose}
              className="p-1.5 border border-[#e2e2e2] hover:border-[#2e7d32] text-[#7e7e7e] hover:text-[#2e7d32] transition-colors bg-[#f5f5f5]"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Title Section */}
          <div className="space-y-3">
            <h3 className="text-xl sm:text-2xl font-display font-extrabold text-[#1a1a1a] uppercase tracking-tight leading-tight">
              KEBIJAKAN PRIVASI PENGGUNA
            </h3>
            <p className="text-xs text-[#555555] font-sans font-light leading-relaxed">
              Selamat datang di Kebijakan Privasi VoraCycle. Kami sangat menghargai integritas informasi Anda dan berkomitmen untuk mengamankan data fungsional yang Anda berikan demi kebaikan pelestarian pangan nasional.
            </p>
          </div>

          {/* Policy Sections */}
          <div className="mt-6 space-y-6 text-xs text-[#555555] font-sans font-light leading-relaxed">
            
            {/* Section 1 */}
            <div className="space-y-2 p-4 bg-[#f5f5f5] border border-[#e2e2e2]">
              <div className="flex items-center space-x-2 text-[#1a1a1a] font-bold font-mono text-[11px] uppercase">
                <Eye className="w-3.5 h-3.5 text-[#2e7d32]" />
                <span>1. INFORMASI YANG KAMI KUMPULKAN</span>
              </div>
              <p>
                Guna mempermudah koordinasi sisa stok makanan dan pengelolaan poin, kami mencatat:
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-1 text-[11px] text-[#444444]">
                <li><strong className="text-[#1a1a1a] font-semibold">Identitas Dasar:</strong> Nama Lengkap atau Nama Pengguna (Username).</li>
                <li><strong className="text-[#1a1a1a] font-semibold">Kontak Aktif:</strong> Nomor HP/WhatsApp (digunakan untuk otentikasi login serta komunikasi koordinasi sisa pangan).</li>
                <li><strong className="text-[#1a1a1a] font-semibold">Alamat Fisik:</strong> Detail lokasi dapur atau rumah Anda untuk mempermudah deteksi sitemap rescue terdekat di Daerah Istimewa Yogyakarta.</li>
                <li><strong className="text-[#1a1a1a] font-semibold">Data Stok Kulkas:</strong> Jenis bahan pangan, foto/gambar pindaian AI, dan estimasi waktu basi.</li>
              </ul>
            </div>

            {/* Section 2 */}
            <div className="space-y-2 p-4 bg-[#f5f5f5] border border-[#e2e2e2]">
              <div className="flex items-center space-x-2 text-[#1a1a1a] font-bold font-mono text-[11px] uppercase">
                <Server className="w-3.5 h-3.5 text-[#e22718]" />
                <span>2. PENGGUNAAN & PROTEKSI INFORMASI</span>
              </div>
              <p>
                Semua data disimpan secara lokal pada peramban peranti Anda (<strong className="text-[#1a1a1a]">Local Storage</strong>) dan terenkripsi secara aman saat melakukan pemrosesan data dengan API Kecerdasan Buatan (Gemini AI). Kami berkomitmen:
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-1 text-[11px] text-[#444444]">
                <li>Tidak memperjualbelikan data login, nomor HP, atau alamat fisik Anda kepada pihak periklanan manapun.</li>
                <li>Menggunakan gambar kulkas yang diunggah semata-mata untuk deteksi bahan otomatis menggunakan visi komputer AI.</li>
                <li>Memuat peringkat zero-waste Anda di papan skor demi menyemarakkan persahabatan kelestarian alam antar-komunitas.</li>
              </ul>
            </div>

            {/* Section 3 */}
            <div className="space-y-4 p-4 bg-[#f5f5f5] border border-[#e2e2e2]">
              <div className="flex items-center space-x-2 text-[#1a1a1a] font-bold font-mono text-[11px] uppercase">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>3. AKSES & PENGHAPUSAN AKUN</span>
              </div>
              <p>
                Anda memegang kendali penuh atas informasi pribadi Anda. Bila Anda memilih untuk **Keluar Akun (Logout)** atau melakukan **Reset Data**, seluruh log aktivitas, poin zero-waste, dan session token Anda akan segera diseka bersih dari memori penyimpanan lokal browser demi menjaga kerahasiaan kedaulatan digital keluarga Anda.
              </p>
            </div>

          </div>
        </div>

        {/* Modal Buttons */}
        <div className="mt-8 pt-4 border-t border-[#e2e2e2] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3.5 bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-transparent text-xs font-display font-bold tracking-[1.5px] uppercase transition-all rounded-none"
          >
            SAYA MENGERTI
          </button>
        </div>

      </div>
    </div>
  );
}
