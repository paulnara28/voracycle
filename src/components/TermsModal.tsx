import React from "react";
import { X, FileText, CheckCircle, Scale, Sparkles, AlertTriangle } from "lucide-react";

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TermsModal({ isOpen, onClose }: TermsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 sm:p-6" id="terms-conditions-modal">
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
              <Scale className="w-4 h-4 text-[#e22718]" />
              <span className="text-[10px] font-mono tracking-[2px] text-[#1a1a1a] font-bold uppercase">
                SYARAT & KETENTUAN LAYANAN v2.0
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
              KESEPAKATAN PENGGUNA VORACYCLE
            </h3>
            <p className="text-xs text-[#555555] font-sans font-light leading-relaxed">
              Dengan mengakses, mendaftar, atau menggunakan aplikasi penghemat makanan pintar VoraCycle, Anda menyatakan kesetujuan mutlak atas syarat & ketentuan operasional di bawah ini.
            </p>
          </div>

          {/* Terms Sections */}
          <div className="mt-6 space-y-6 text-xs text-[#555555] font-sans font-light leading-relaxed">
            
            {/* Rule 1 */}
            <div className="space-y-2 p-4 bg-[#f5f5f5] border border-[#e2e2e2]">
              <div className="flex items-center space-x-2 text-[#1a1a1a] font-bold font-mono text-[11px] uppercase">
                <CheckCircle className="w-3.5 h-3.5 text-[#2e7d32]" />
                <span>1. KEABSAHAN & KEPEMILIKAN AKUN</span>
              </div>
              <p>
                Setiap pengguna wajib memberikan rincian nama asli, nomor HP aktif, serta alamat yang valid selama pendaftaran. Pendaftaran ini bersifat mandiri dan wajib digunakan secara bijak untuk kepentingan preservasi kuliner tanpa unsur penipuan, manipulasi akun leaderboard, atau penyalahgunaan fitur klaim bahan pangan.
              </p>
            </div>

            {/* Rule 2 */}
            <div className="space-y-2 p-4 bg-[#f5f5f5] border border-[#e2e2e2]">
              <div className="flex items-center space-x-2 text-[#1a1a1a] font-bold font-mono text-[11px] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>2. REKOMENDASI RESEP PINTAR AI</span>
              </div>
              <p>
                Fitur generator menu resep pintar dipandu oleh mesin kecerdasan buatan (Gemini AI). Walaupun dikonfigurasi untuk ketahanan pangan maksimal:
              </p>
              <p className="text-[11px] border-l-2 border-[#2e7d32] pl-3 italic text-[#444444]">
                <em>"Pengguna tetap wajib melakukan pemeriksaan kelayakan fisik bahan (bau, warna, jamur) sebelum memasak. VoraCycle tidak bertanggung jawab atas keracunan atau dampak sediaan makanan yang diakibatkan oleh kelalaian pengecekan kualitas bahan pangan dapur mandiri."</em>
              </p>
            </div>

            {/* Rule 3 */}
            <div className="space-y-2 p-4 bg-[#f5f5f5] border border-[#e2e2e2]">
              <div className="flex items-center space-x-2 text-[#1a1a1a] font-bold font-mono text-[11px] uppercase">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>3. ATURAN BERBAGI BAHAN MAKANAN (MARKETPLACE)</span>
              </div>
              <p>
                Jika Anda memublikasikan kelebihan bahan pangan di panel pertukaran VoraCycle:
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-1 text-[11px] text-[#444444]">
                <li>Makanan basi, kedaluwarsa ekstrim, atau busuk **STRICTLY DILARANG** untuk diposting.</li>
                <li>Seluruh sediaan surplus food wajib diserahkan dalam wadah higienis tertutup.</li>
                <li>Pengguna bersepakat melakukan pengambilan secara kekeluargaan di pos koordinasi sitemap resmi Jogja yang terdaftar.</li>
              </ul>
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
            SAYA SETUJU & PATUH
          </button>
        </div>

      </div>
    </div>
  );
}
