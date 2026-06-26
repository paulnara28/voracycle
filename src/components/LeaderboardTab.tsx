import { useState, useEffect } from "react";
import { LeaderboardEntry } from "../types";
import { Trophy, Gift, Award, Clock, Star, HeartHandshake, Crown, Cpu } from "lucide-react";
import { logUserActivity, triggerAlert } from "../lib/activity";
// @ts-ignore
import iotDeviceImage from "../assets/images/iot.png";

interface LeaderboardTabProps {
  entries: LeaderboardEntry[];
  points: number;
  setPoints?: (p: number) => void;
  user: {
    username: string;
    phone: string;
    address: string;
    role?: "user" | "owner" | "mitra";
  } | null;
  isMemberPro?: boolean;
  setIsMemberPro?: (v: boolean) => void;
}

export default function LeaderboardTab({ 
  entries, 
  points, 
  setPoints, 
  user,
  isMemberPro,
  setIsMemberPro
}: LeaderboardTabProps) {
  // Reset Timer state
  const [timeLeft, setTimeLeft] = useState("");
  const [myGifts, setMyGifts] = useState<any[]>([]);
  const [showIotMandatoryModal, setShowIotMandatoryModal] = useState(false);
  
  useEffect(() => {
    const loadGifts = () => {
      try {
        const stored = localStorage.getItem("savebite_users_list");
        if (stored && user?.username) {
          const usersList = JSON.parse(stored);
          const curr = usersList.find((u: any) => 
            u.username.toLowerCase() === user.username.toLowerCase() ||
            (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))
          );
          if (curr && curr.gifts) {
            setMyGifts(curr.gifts);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadGifts();
    const interval = setInterval(loadGifts, 2000); // Poll every 2 seconds to keep in sync with owner changes
    return () => clearInterval(interval);
  }, [user]);
  
  useEffect(() => {
    // Show countdown to next July 1, 2026
    const tick = () => {
      const dest = new Date("2026-07-01T00:00:00+07:00").getTime();
      const now = new Date().getTime();
      const diff = dest - now;

      if (diff <= 0) {
        setTimeLeft("00d 00h 00m 00s");
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${d}d ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);


  const handleRedeemVoucher = (cost: number, discountAmount: number) => {
    if (points < cost) {
      triggerAlert(`Maaf, Poin Anda tidak mencukupi untuk menukar Voucher Rp ${discountAmount.toLocaleString("id-ID")}. Kumpulkan lebih banyak poin!`, "warning");
      alert(`Maaf, Poin Anda tidak mencukupi untuk menukar Voucher Rp ${discountAmount.toLocaleString("id-ID")}. Kumpulkan lebih banyak poin!`);
      return;
    }

    const nextPoints = points - cost;
    if (setPoints) {
      setPoints(nextPoints);
    }
    localStorage.setItem("savebite_points", nextPoints.toString());

    try {
      const stored = localStorage.getItem("savebite_users_list");
      if (stored && user?.username) {
        const usersList = JSON.parse(stored);
        const userIndex = usersList.findIndex((u: any) => 
          u.username.toLowerCase() === user.username.toLowerCase() ||
          (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))
        );
        if (userIndex !== -1) {
          const matchedUser = usersList[userIndex];
          
          // Deduct points on user object
          matchedUser.points = nextPoints;

          const newGift = {
            id: "gift_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
            name: `Voucher Belanja Diskon Rp ${discountAmount.toLocaleString("id-ID")}`,
            code: `VR-${cost}-${Math.floor(100000 + Math.random() * 900000)}`,
            discountAmount: discountAmount,
            points: 0,
            status: "terkirim",
            message: `Hasil penukaran ${cost.toLocaleString("id-ID")} Eco Poin oleh ${matchedUser.username}.`,
            timestamp: new Date().toLocaleString("id-ID") + " WIB"
          };

          if (!matchedUser.gifts) {
            matchedUser.gifts = [];
          }
          matchedUser.gifts = [newGift, ...matchedUser.gifts];
          usersList[userIndex] = matchedUser;
          localStorage.setItem("savebite_users_list", JSON.stringify(usersList));
          setMyGifts(matchedUser.gifts);
          
          triggerAlert(`🎉 Sukses! Menukarkan ${cost.toLocaleString("id-ID")} poin dengan Voucher Diskon Rp ${discountAmount.toLocaleString("id-ID")}. Cek Kotak Hadiah Digital Anda!`, "success");
        }
      }
    } catch (e) {
      console.error("Gagal menukarkan voucher:", e);
      triggerAlert("Sistem sibuk, harap coba beberapa saat lagi.", "warning");
    }
  };


  const claimGift = (giftId: string) => {
    try {
      const stored = localStorage.getItem("savebite_users_list");
      if (!stored || !user?.username) return;
      
      const usersList = JSON.parse(stored);
      const userIdx = usersList.findIndex((u: any) => 
        u.username.toLowerCase() === user.username.toLowerCase() ||
        (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))
      );

      if (userIdx !== -1) {
        const u = usersList[userIdx];
        let bonus = 0;
        const updatedGifts = u.gifts.map((g: any) => {
          if (typeof g === "object" && g.id === giftId) {
            bonus = Number(g.points) || 0;
            return {
              ...g,
              status: "diklaim",
              claimedAt: new Date().toLocaleDateString("id-ID")
            };
          }
          return g;
        });

        const nextPoints = u.points + bonus;
        
        usersList[userIdx] = {
          ...u,
          points: nextPoints,
          gifts: updatedGifts
        };

        localStorage.setItem("savebite_users_list", JSON.stringify(usersList));
        setMyGifts(updatedGifts);
        
        // Update live user points inside App state
        if (setPoints) {
          setPoints(nextPoints);
        }
        localStorage.setItem("savebite_points", nextPoints.toString());

        // Find the gift details
        const claimableGift = u.gifts.find((g: any) => typeof g === "object" && g.id === giftId);
        const giftTitle = claimableGift ? claimableGift.name : "Hadiah";

        logUserActivity(u.username, "Klaim Hadiah", `Mengklaim voucher/hadiah "${giftTitle}" dan mengaktifkan bonus +${bonus} Poin`);
        alert(`🎁 Sukses mengklaim hadiah "${giftTitle}"!\nBonus +${bonus} Poin telah diaktifkan ke akun Anda.`);
      }
    } catch (e) {
      console.error("Gagal klaim hadiah:", e);
    }
  };

  return (
    <div className="space-y-8" id="leaderboard-tab-container">
      {/* Title Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <span className="text-[11px] font-mono tracking-[2px] text-[#2e7d32] font-bold block mb-1">
            PAPAN PERINGKAT DAN HADIAH PEDULI LINGKUNGAN
          </span>
          <h2 className="text-3xl font-display font-bold text-[#1a1a1a] tracking-tight uppercase">
            PAPAN PERINGKAT & RECOVERY HADIAH
          </h2>
          <p className="text-xs text-[#555555] font-light mt-1 max-w-2xl">
            Sistem peringkat bulanan untuk mengukur kepedulian dapur kita. Masak bahan makanan yang hampir layu untuk mengumpulkan poin dan mendapatkan kupon potongan belanja murah!
          </p>
        </div>

        {/* Countdown Timer Widget */}
        <div className="bg-[#2e7d32]/10 border border-[#2e7d32] px-4 py-3 text-right rounded-none flex items-center space-x-3">
          <Clock className="w-5 h-5 text-[#2e7d32] animate-pulse" />
          <div className="text-left font-mono">
            <span className="text-[8px] text-[#555555] block tracking-[0.5px]">RESET BULANAN DALAM:</span>
            <span className="text-sm font-bold text-[#2e7d32] tracking-[0.5px]">{timeLeft}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Leaderboard Table (Industrial Design) */}
        <div className="lg:col-span-8 bg-white border border-[#e2e2e2] p-6 rounded-none shadow-sm">
          <div className="flex items-center space-x-2 pb-4 border-b border-[#e2e2e2] mb-4">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span className="font-display font-semibold text-sm tracking-[1px] text-[#1a1a1a]">TOP 10 PENYELAMAT BULAN INI</span>
          </div>

          <div className="overflow-x-auto select-none">
            <table className="w-full text-left font-mono text-xs text-[#555555]">
              <thead>
                <tr className="border-b border-[#e2e2e2] text-[#555555] text-[9px] sm:text-[10px] uppercase font-display tracking-[1px] sm:tracking-[1.5px]">
                  <th className="py-3 px-2">
                    <span className="hidden sm:inline">PERINGKAT</span>
                    <span className="sm:hidden">RANK</span>
                  </th>
                  <th className="py-3 px-3 sm:px-4">
                    <span className="hidden sm:inline">NAMA PENGGUNA DAPUR</span>
                    <span className="sm:hidden">PENGGUNA</span>
                  </th>
                  <th className="py-3 px-3 sm:px-4 text-right">
                    <span className="hidden sm:inline">TOTAL POIN</span>
                    <span className="sm:hidden">POIN</span>
                  </th>
                  <th className="py-3 px-4 text-right hidden sm:table-cell">JUMLAH MEMASAK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e2e2]">
                {entries.map((entry) => {
                  const isTop3 = entry.rank <= 3;
                  const isUser = entry.isCurrentUser;
                  
                  return (
                    <tr 
                      key={entry.rank}
                      className={`hover:bg-[#f5f5f5] transition-colors ${
                        isUser 
                          ? "bg-[#2e7d32]/10 text-[#1a1a1a] font-bold border-l-2 border-[#2e7d32]" 
                          : ""
                      }`}
                    >
                      <td className="py-3 px-2">
                        <div className="flex items-center">
                          <span className={`w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-[9px] sm:text-[10px] font-bold ${
                            entry.rank === 1 
                              ? "bg-amber-500 text-black font-display"
                              : entry.rank === 2
                              ? "bg-slate-300 text-black font-display"
                              : entry.rank === 3
                              ? "bg-amber-700 text-white font-display"
                              : "bg-[#f0f0f0] text-[#555555]"
                          }`}>
                            {entry.rank}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 sm:px-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 matches-tier">
                          <span className={`font-sans text-[11px] sm:text-xs ${isUser ? "text-[#1a1a1a] font-semibold" : "text-[#333]"}`}>
                            {entry.name} {isUser && <span className="text-[#2e7d32] font-mono text-[8px] sm:text-[9px] ml-1 tracking-wider uppercase">[ANDA]</span>}
                          </span>
                          
                          {/* Badge Tier */}
                          {entry.points >= 1000 ? (
                            <span className="bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full text-[8.5px] font-mono font-black uppercase tracking-wider flex items-center gap-0.5 w-max">
                              <Crown className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                              <span>Gold</span>
                            </span>
                          ) : entry.points >= 500 ? (
                            <span className="bg-slate-150 text-slate-700 border border-slate-300 px-2 py-0.5 rounded-full text-[8.5px] font-mono font-black uppercase tracking-wider flex items-center gap-0.5 w-max bg-[#e2e8f0]">
                              <Star className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                              <span>Silver</span>
                            </span>
                          ) : entry.points >= 200 ? (
                            <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full text-[8.5px] font-mono font-black uppercase tracking-wider flex items-center gap-0.5 w-max bg-[#fffbeb]">
                              <Award className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                              <span>Bronze</span>
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-bold text-[#1a1a1a] text-[11px] sm:text-xs">
                        {entry.points}
                        <span className="text-[9px] font-normal text-[#7e7e7e] ml-1 sm:inline hidden">Poin</span>
                      </td>
                      <td className="py-3 px-4 text-right font-light hidden sm:table-cell text-[#777777]">
                        {entry.savesCount} kali memasak
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className="p-3 bg-[#f5f5f5] border border-[#e2e2e2] font-sans text-[11px] text-[#666666] mt-4 font-light">
            * Peringkat di atas diperbarui seketika setiap kali Anda berhasil mengolah makanan dari resep penyelamat dan mengonfirmasi pelaporan di menu resep.
          </div>
        </div>

        {/* Rewards claiming deck */}
        <div className="lg:col-span-4 space-y-6" id="rewards-claiming-sidebar">
          {(() => {
            const myEntry = entries.find(e => e.isCurrentUser);
            const myRank = myEntry ? myEntry.rank : 8; // fallback to 8

            return (
              <>
                {/* Points Status */}
                <div className="bg-white border border-neutral-200 p-6 rounded-3xl text-center shadow-sm relative">
                  <span className="text-[10px] font-mono tracking-[1.5px] text-[#555555] block uppercase">
                    STATUS POIN SAAT INI
                  </span>
                  <div className="my-4 flex justify-center">
                    <div className="aspect-square w-24 bg-gradient-to-br from-[#2e7d32] to-[#388e3c] flex items-center justify-center transform rotate-45 border border-[#fbf5dd] rounded-2xl">
                      <div className="transform -rotate-45 text-center">
                        <span className="text-2xl font-bold font-mono text-[#fbf5dd]">{points}</span>
                        <span className="text-[9px] block text-[#fbf5dd]/90 uppercase tracking-widest font-mono">POIN</span>
                      </div>
                    </div>
                  </div>

                  {/* Personal Tier Badge Indicator */}
                  <div className="mt-2.5 flex justify-center">
                    {points >= 1000 ? (
                      <span className="bg-amber-100 text-amber-800 border border-amber-300 px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1 select-none animate-pulse">
                        <Crown className="w-3 h-3 text-amber-600 shrink-0" />
                        <span>Peringkat Gold</span>
                      </span>
                    ) : points >= 500 ? (
                      <span className="bg-slate-100 text-slate-700 border border-slate-300 px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1 select-none">
                        <Star className="w-3 h-3 text-slate-500 shrink-0" />
                        <span>Peringkat Silver</span>
                      </span>
                    ) : points >= 200 ? (
                      <span className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1 select-none bg-[#fffbeb]">
                        <Award className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>Peringkat Bronze</span>
                      </span>
                    ) : (
                      <span className="bg-neutral-50 text-neutral-500 border border-neutral-200 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 select-none">
                        <span>Dapur Perintis</span>
                      </span>
                    )}
                  </div>
                  
                  <p className="text-xs text-[#555555] font-sans font-light px-2 mt-4 leading-relaxed">
                    Anda berada pada peringkat <span className="font-extrabold text-[#2e7d32]">#{myRank}</span> di Kategori Regional Anda. Tingkatkan peringkat Anda untuk terus menginspirasi komunitas zero-waste Anda!
                  </p>
                </div>

                {/* PENUKARAN VOUCHER POIN */}
                <div className="bg-white border border-neutral-200 p-6 rounded-3xl shadow-sm relative text-left space-y-4">
                  <div className="flex items-center space-x-2 pb-2 border-b border-neutral-100">
                    <Gift className="w-4 h-4 text-[#2e7d32]" />
                    <span className="font-display font-semibold text-xs tracking-[1.5px] text-[#1a1a1a] uppercase">TUKAR VOUCHER BELANJA</span>
                  </div>
                  <p className="text-[11px] text-[#555] font-light leading-relaxed">
                    Tukarkan poin Zero-Waste yang Anda peroleh dari menyelamatkan bahan pangan menjadi voucher potongan harga belanja di Food Rescue Market!
                  </p>
                  
                  <div className="space-y-3">
                    {/* Voucher 10k */}
                    <div className="border border-neutral-150 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-50/50 hover:bg-neutral-50 transition-all">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md uppercase">Voucher Diskon Rp 10.000</span>
                        <p className="text-[11px] text-neutral-500 font-light mt-1">Dapat digunakan di Food Rescue Market untuk semua menu.</p>
                        <p className="text-[10px] font-mono font-bold text-neutral-800 mt-0.5">🏷️ Syarat: 1.000 Eco Poin</p>
                      </div>
                      <button
                        onClick={() => handleRedeemVoucher(1000, 10000)}
                        className={`px-4 py-2 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          points >= 1000
                            ? "bg-[#2e7d32] hover:bg-emerald-800 text-white"
                            : "bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed"
                        }`}
                      >
                        TUKAR 1.000 PTS
                      </button>
                    </div>

                    {/* Voucher 20k */}
                    <div className="border border-neutral-150 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-50/50 hover:bg-neutral-50 transition-all">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md uppercase">Voucher Diskon Rp 20.000</span>
                        <p className="text-[11px] text-neutral-500 font-light mt-1">Dapat digunakan di Food Rescue Market untuk semua menu.</p>
                        <p className="text-[10px] font-mono font-bold text-neutral-800 mt-0.5">🏷️ Syarat: 2.000 Eco Poin</p>
                      </div>
                      <button
                        onClick={() => handleRedeemVoucher(2000, 20000)}
                        className={`px-4 py-2 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          points >= 2000
                            ? "bg-[#2e7d32] hover:bg-emerald-800 text-white"
                            : "bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed"
                        }`}
                      >
                        TUKAR 2.000 PTS
                      </button>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}


          {/* Kotak Voucher & Hadiah Dari Owner */}
          <div className="bg-white border border-[#e2e2e2] p-6 rounded-none shadow-sm space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-[#e2e2e2]">
              <Award className="w-4 h-4 text-[#2e7d32]" />
              <span className="font-display font-semibold text-xs tracking-[1.5px] text-[#1a1a1a]">KOTAK HADIAH DIGITAL SAYA</span>
            </div>
            
            <p className="text-xs text-[#555555] font-sans font-light leading-relaxed">
              Daftar voucher sembako dan apresiasi khusus yang telah dikirimkan oleh Pengelola / Owner sistem untuk akun Anda.
            </p>

            {myGifts.length === 0 ? (
              <div className="p-4 bg-[#fafafa] border border-dashed border-[#ccc] text-center font-mono text-[9px] text-[#7e7e7e] leading-normal uppercase">
                BELUM ADA HADIAH ATAU VOUCHER SEMBAKO. LAPORKAN RESEP SAMPAH PANGAN DI DAPUR UNTUK MEMIKAT PERHATIAN TIM APRESIASI!
              </div>
            ) : (
              <div className="space-y-3">
                {myGifts.map((gift, gIdx) => {
                  const isObject = typeof gift === "object" && gift !== null;
                  const giftId = isObject ? gift.id : `legacy_${gIdx}`;
                  const giftName = isObject ? gift.name : gift;
                  const giftStatus = isObject ? (gift.status || "diklaim") : "diklaim"; // legacy is always claimed
                  const giftCode = isObject ? gift.code : `SBV-${135400 + gIdx * 821}-SGP`;
                  const pointsToAdd = isObject ? (Number(gift.points) || 0) : 0;
                  const msg = isObject ? gift.message : null;
                  const discount = isObject ? (Number(gift.discountAmount) || 0) : 0;

                  return (
                    <div 
                      key={giftId} 
                      className={`border p-4 relative overflow-hidden flex flex-col justify-between transition-all ${
                        giftStatus === "terkirim"
                          ? "border-amber-500 bg-amber-50/10"
                          : giftStatus === "dipakai"
                          ? "border-zinc-300 bg-zinc-50 opacity-60"
                          : "border-[#2e7d32] bg-emerald-50/20"
                      }`}
                    >
                      {/* Decorative punch holes for ticket look */}
                      <div className="absolute top-1/2 -translate-y-1/2 -left-2.5 w-5 h-5 bg-white border-r border-[#2e7d32]/30 rounded-full" />
                      <div className="absolute top-1/2 -translate-y-1/2 -right-2.5 w-5 h-5 bg-white border-l border-[#2e7d32]/30 rounded-full" />
                      
                      <div className="pl-2 flex flex-col space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-[8.5px] font-mono tracking-widest uppercase font-bold ${
                            giftStatus === "terkirim" ? "text-amber-600" : giftStatus === "dipakai" ? "text-zinc-500" : "text-[#2e7d32]"
                          }`}>
                            {discount > 0 ? "KUPON SEMBAKO SAVEBITE" : "HADIAH APRESIASI HIJAU"}
                          </span>
                          
                          <span className={`px-2 py-0.5 font-bold uppercase shrink-0 text-[8px] transform tracking-wider ${
                            giftStatus === "terkirim"
                              ? "bg-amber-500 text-white animate-pulse"
                              : giftStatus === "dipakai"
                              ? "bg-zinc-400 text-white"
                              : "bg-[#2e7d32] text-white"
                          }`}>
                            {giftStatus === "terkirim" ? "TERKIRIM (BELUM DIKLAIM)" : giftStatus === "dipakai" ? "TELAH DIGUNAKAN" : "SIAP PAKAI"}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-tight mt-1">
                          {giftName}
                        </h4>

                        {/* Owner custom message bubble */}
                        {msg && (
                          <div className="bg-[#1a1a1a]/5 border-l-2 border-[#2e7d32] p-2 text-[10.5px] text-neutral-600 font-sans leading-relaxed italic rounded-none my-1">
                            <span className="font-semibold block text-[8px] uppercase tracking-wider text-[#2e7d32] not-italic mb-0.5">Pesan Owner:</span>
                            "{msg}"
                          </div>
                        )}

                        {/* Reward parameters */}
                        <div className="text-[10px] font-mono text-zinc-600 space-y-1">
                          {pointsToAdd > 0 && (
                            <div className="flex justify-between items-center bg-white/70 px-2 py-1 border border-dashed border-[#ccc]">
                              <span>Bonus Poin:</span>
                              <span className="font-bold text-emerald-800">+{pointsToAdd} Poin</span>
                            </div>
                          )}
                          {discount > 0 && (
                            <div className="flex justify-between items-center bg-white/70 px-2 py-1 border border-dashed border-[#2e7d32]/30">
                              <span>Potongan Belanja:</span>
                              <span className="font-bold text-[#e22718]">Rp {discount.toLocaleString("id-ID")}</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        {giftStatus === "terkirim" ? (
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => claimGift(giftId)}
                              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-display text-[10px] font-black uppercase py-2 px-3 tracking-[1.5px] transition-all rounded-none shadow-xs border border-transparent cursor-pointer"
                            >
                              KLAIM APRESIASI & AKTIFKAN +{pointsToAdd} POIN
                            </button>
                          </div>
                        ) : (
                          <div className="mt-2.5 font-mono text-[9px] text-zinc-500 flex justify-between items-center border-t border-dashed border-[#2e7d32]/25 pt-2">
                            <span className={giftStatus === "dipakai" ? "line-through text-zinc-400" : ""}>KODE: {giftCode}</span>
                            <span className="text-[8.5px] font-sans font-medium text-slate-500 italic block">
                              {giftStatus === "dipakai" ? "Telah dipotong saat belanja" : "Bisa digunakan saat checkout Belanja Murah"}
                            </span>
                          </div>
                        )}

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Gamifikasi rules info */}
          <div className="bg-[#f5f5f5] border border-[#e2e2e2] p-5 rounded-none space-y-3">
            <span className="text-[10px] font-mono tracking-[1px] text-[#777777] block uppercase">MITRA PENYELAMATAN SAMPAH</span>
            <div className="flex items-center justify-between text-xs text-[#555555] font-semibold font-mono tracking-wider italic">
              <span> tokopedia </span>
              <span> sayurbox </span>
              <span> shopee </span>
              <span> grabmart </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory IoT Device Alert Modal */}
      {showIotMandatoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-md animate-fadeIn" id="iot-mandatory-modal">
          <div className="bg-white border-2 border-amber-300 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-scaleIn flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 border-b border-amber-100 text-center relative">
              <div className="w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-2.5 text-amber-600">
                <Crown className="w-6 h-6 animate-bounce" />
              </div>
              <h3 className="text-lg font-display font-black text-neutral-900 uppercase tracking-tight">👑 KLAIM MEMBER PRO BERHASIL!</h3>
              <p className="text-[11px] text-neutral-500 font-sans mt-1">Status Keanggotaan Premium VoraCycle Anda Telah Aktif</p>
            </div>

            {/* Modal Body with Product Photo */}
            <div className="p-6 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-neutral-200 shadow-sm aspect-video relative bg-neutral-50">
                <img 
                  src={iotDeviceImage} 
                  alt="Alat IoT VoraCycle" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-2.5 right-2.5 bg-red-650 text-white text-[8px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-md">
                  Wajib Dimiliki
                </span>
              </div>

              <div className="space-y-2 text-center">
                <h4 className="text-xs font-mono font-bold text-amber-800 uppercase tracking-wider">⚠️ PERHATIAN: AKTIVASI ALAT IOT DIPERLUKAN</h4>
                <p className="text-xs text-neutral-600 leading-relaxed font-sans font-light">
                  Agar fitur bio-konverter cerdas dan dashboard mikro-ternak otomatis pada menu <span className="font-bold text-emerald-700">MEMBER PRO 👑</span> dapat berfungsi sepenuhnya, Anda diharuskan membeli alat tambahan:
                </p>
              </div>

              {/* Pricing Cards */}
              <div className="flex justify-center pt-1">
                <div className="bg-emerald-50 border-2 border-emerald-200/60 p-4 rounded-2xl text-center space-y-1 w-full max-w-[240px] shadow-sm">
                  <span className="text-[10px] font-mono text-emerald-600 uppercase font-black block tracking-wider">SALDO VORAPAY</span>
                  <span className="text-lg font-mono font-bold text-emerald-700 block">Rp 150.000</span>
                </div>
              </div>

              <p className="text-[10px] text-neutral-450 text-center font-serif leading-relaxed italic">
                *Pembelian atau pengklaiman alat ini dapat Anda selesaikan langsung di dalam tab "👑 MEMBER PRO".
              </p>
            </div>

            {/* Modal Footer */}
            <div className="bg-neutral-50 p-5 border-t border-neutral-100 flex justify-center">
              <button
                type="button"
                id="btn-confirm-iot-requirement"
                onClick={() => {
                  setShowIotMandatoryModal(false);
                }}
                className="w-full py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white font-display font-extrabold text-[11px] uppercase tracking-wider rounded-2xl cursor-pointer text-center transition-all shadow-md"
              >
                SAYA MENGERTI & BUKA MEMBER PRO 👑
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
