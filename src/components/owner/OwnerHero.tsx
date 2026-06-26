import React from "react";
import { Shield, RefreshCw } from "lucide-react";

interface OwnerHeroProps {
  totalUsers: number;
  totalMarketItems: number;
  onResetAll: () => void;
}

export default function OwnerHero({
  totalUsers,
  totalMarketItems,
  onResetAll,
}: OwnerHeroProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white rounded-3xl p-6 lg:p-8 shadow-xl border border-emerald-800/50">
      {/* Visual Ambient Light glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            Sesi Otentik: Pengelola Utama (Owner)
          </div>
          
          <h2 className="text-3xl lg:text-4xl font-display font-black tracking-tight leading-none bg-gradient-to-r from-white via-neutral-100 to-neutral-300 bg-clip-text text-transparent">
            KONSOL KENDALI UTAMA
          </h2>
          <p className="text-sm text-emerald-100/80 font-sans font-light max-w-2xl leading-relaxed">
            Selamat datang di panel administrasi <span className="font-semibold text-white">VoraCycle</span>. Monitor pertumbuhan pahlawan pangan lokal Anda, kalibrasi saldo VoraPay secara real-time, saring bukti masak, serta kendalikan stok belanja murah dengan efisiensi maksimal.
          </p>
        </div>

        {/* Info Grid Cards */}
        <div className="flex flex-col sm:flex-row items-stretch gap-4 w-full md:w-auto shrink-0 md:bg-black/20 p-4 rounded-2xl md:backdrop-blur-sm border border-emerald-500/10">
          <div className="flex-1 sm:flex-initial sm:min-w-[140px] bg-white/5 md:bg-transparent p-3 rounded-xl border border-white/5 md:border-none">
            <span className="text-[10px] text-emerald-300/80 uppercase font-mono tracking-wider block">Total Pengguna</span>
            <span className="text-3xl font-display font-extrabold text-white block mt-1">{totalUsers}</span>
            <span className="text-[10px] text-emerald-200/60 block mt-0.5">Akun terdaftar</span>
          </div>

          <div className="flex-1 sm:flex-initial sm:min-w-[140px] bg-white/5 md:bg-transparent p-3 rounded-xl border border-white/5 md:border-none">
            <span className="text-[10px] text-emerald-300/80 uppercase font-mono tracking-wider block">Katalog Bahan</span>
            <span className="text-3xl font-display font-extrabold text-white block mt-1">{totalMarketItems}</span>
            <span className="text-[10px] text-emerald-200/60 block mt-0.5">Komoditas aktif</span>
          </div>

          <div className="flex-1 sm:flex-initial flex flex-col justify-center sm:min-w-[150px]">
            <button
              type="button"
              onClick={onResetAll}
              className="group flex items-center justify-center gap-2 w-full bg-rose-600/20 hover:bg-rose-600/90 hover:text-white text-rose-300 border border-rose-500/30 px-4 py-3 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-all duration-300"
            >
              <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
              Reset Sistem
            </button>
            <span className="text-[9px] text-center text-rose-300/50 mt-1.5 block">Hapus seluruh database</span>
          </div>
        </div>
      </div>
    </div>
  );
}
