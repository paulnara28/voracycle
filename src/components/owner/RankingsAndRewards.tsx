import React from "react";
import { AppUser, LeaderboardEntry } from "../../types";
import { 
  Trophy, 
  Gift, 
  UserCheck, 
  Flame, 
  Sparkles, 
  Award,
  Coins,
  Send,
  MessageSquare
} from "lucide-react";

interface RankingsAndRewardsProps {
  users: AppUser[];
  leaderboard: LeaderboardEntry[];
  rewardForm: any;
  setRewardForm: (val: any) => void;
  handleRewardSubmit: (e: React.FormEvent) => void;
}

export default function RankingsAndRewards({
  users,
  leaderboard,
  rewardForm,
  setRewardForm,
  handleRewardSubmit
}: RankingsAndRewardsProps) {

  // Metallic badge styling for rankings
  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 text-amber-950 font-bold border-2 border-yellow-200 shadow-sm animate-pulse shrink-0">
          <Trophy className="w-4 h-4" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 via-neutral-300 to-slate-400 text-slate-900 font-bold border-2 border-neutral-100 shadow-sm shrink-0">
          <Award className="w-4 h-4" />
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-600 via-orange-550 to-amber-700 text-amber-50 font-bold border-2 border-amber-500/20 shadow-sm shrink-0">
          <Flame className="w-4 h-4 text-orange-200" />
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center w-8 h-8 rounded-full border border-neutral-200 text-neutral-500 font-mono text-xs font-bold bg-neutral-50 shrink-0">
        {rank}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="owner-rankings-rewards-block">
      
      {/* Gift rewarding panel on the Left (lg:col-span-5) */}
      <div className="lg:col-span-5 bg-white border border-neutral-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
        <div className="space-y-4">
          <div className="border-b border-neutral-100 pb-3 flex items-center gap-2">
            <div className="p-2 bg-emerald-50 rounded-xl">
              <Gift className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-base font-display font-extrabold text-neutral-900 uppercase tracking-tight">
                Anugerah Pahlawan Pangan
              </h4>
              <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                Kirim bonus koin prestasi & voucher pangan instan.
              </p>
            </div>
          </div>

          <p className="text-xs text-neutral-500 font-sans font-light leading-relaxed">
            Berikan suntikan apresiasi kepada masyarakat Yogyakarta yang gigih menyusun rencana masak anti sisa. Hadiah akan dikirim secara langsung ke dalam dasbor hadiah penerima.
          </p>

          <form onSubmit={handleRewardSubmit} className="space-y-4 text-xs font-sans text-neutral-700">
            <div className="space-y-1">
              <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Pilih User Penerima</label>
              <select
                required
                value={rewardForm.userId}
                onChange={(e) => setRewardForm({...rewardForm, userId: e.target.value})}
                className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 p-3 rounded-xl outline-none focus:bg-white focus:border-emerald-600 text-xs font-bold"
              >
                <option value="">-- PlLIH AKUN USER --</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.username.toUpperCase()} (Saldo: {u.points} Poin - Jogja)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Bonus Eco Poin (+)</label>
                <div className="relative">
                  <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                  <input
                    type="number"
                    min={0}
                    required
                    value={rewardForm.pointsToAdd || ""}
                    onChange={(e) => setRewardForm({...rewardForm, pointsToAdd: Number(e.target.value)})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-950 py-2.5 pl-9 pr-3 rounded-xl outline-none focus:bg-white focus:border-emerald-600 font-mono text-xs font-bold"
                    placeholder="Contoh: 150"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Pilihan Hadiah Preset</label>
                <select
                  value={rewardForm.presetReward}
                  onChange={(e) => setRewardForm({...rewardForm, presetReward: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 p-2.5 rounded-xl outline-none focus:bg-white focus:border-emerald-600 font-sans"
                >
                  <option value="Voucher Sembako Rp50.000">Voucher Rp50k</option>
                  <option value="Voucher Sembako Rp100.000">Voucher Rp100k</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Atau Ketik Kustom Hadiah (Opsional)</label>
              <input
                type="text"
                placeholder="Misal: Sertifikat Duta Pangan Lestari Jogja"
                value={rewardForm.customReward}
                onChange={(e) => setRewardForm({...rewardForm, customReward: e.target.value})}
                className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 rounded-xl outline-none focus:bg-white focus:border-emerald-600 hover:border-neutral-300 text-xs transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-emerald-800 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                Pesan Khusus Pemberitahuan (Muncul di Kotak Hadiah)
              </label>
              <textarea
                placeholder="Tulis ucapan terima kasih karena kontribusi melestarikan sisa kulkas..."
                value={rewardForm.customMessage}
                onChange={(e) => setRewardForm({...rewardForm, customMessage: e.target.value})}
                rows={2}
                className="w-full bg-emerald-50/40 border border-emerald-100 text-neutral-800 p-2.5 outline-none focus:bg-white focus:border-emerald-600 rounded-xl text-xs font-sans transition-all resize-none shadow-inner"
              />
            </div>
          </form>
        </div>

        <div className="pt-4">
          <button
            onClick={handleRewardSubmit}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-black py-3.5 px-4 rounded-xl text-xs tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 shadow-md shadow-emerald-600/10 active:scale-95 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Salurkan Apresiasi Sekarang
          </button>
        </div>
      </div>

      {/* Leaderboard visualization on the Right (lg:col-span-7) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="p-4 bg-gradient-to-r from-neutral-50 to-white border border-neutral-100 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-mono font-bold text-neutral-800 uppercase tracking-widest">
              Live Leaderboard Yogyakarta
            </span>
          </div>
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 text-[9px] font-mono whitespace-nowrap uppercase font-bold tracking-widest rounded-full flex items-center gap-1 shadow-sm">
            <Sparkles className="w-3 h-3 text-amber-500 animate-spin" />
            Auto Calibrated
          </span>
        </div>

        <div className="bg-white border border-neutral-100 rounded-3xl p-2 shadow-sm divide-y divide-neutral-50 max-h-[510px] overflow-y-auto">
          {leaderboard.map((u, index) => (
            <div 
              key={index} 
              className={`p-4 flex items-center justify-between rounded-2xl transition-all duration-200 ${
                u.isCurrentUser 
                  ? "bg-emerald-50/60 border border-emerald-100/50" 
                  : "hover:bg-neutral-55/40 hover:bg-neutral-50/50"
              }`}
            >
              <div className="flex items-center gap-3.5">
                {/* Ranking Metallic element */}
                {getRankBadge(u.rank)}

                <div>
                  <div className="font-display font-extrabold text-neutral-900 uppercase text-xs flex items-center gap-1.5">
                    {u.name}
                    {u.isCurrentUser && (
                      <span className="bg-emerald-100 text-emerald-800 text-[8px] px-1.5 font-sans font-bold uppercase rounded rounded-full border border-emerald-200">Anda</span>
                    )}
                  </div>
                  <div className="text-[10px] text-neutral-400 font-mono mt-0.5 uppercase tracking-wider">
                    RESEP TERSELAMATKAN: <span className="font-bold text-neutral-700">{u.savesCount} Kali</span>
                  </div>
                </div>
              </div>

              <div className="text-right font-mono shrink-0">
                <div className="text-neutral-950 font-black text-sm pr-1">{u.points.toLocaleString("id-ID")}</div>
                <div className="text-[8px] text-neutral-400 uppercase tracking-wider font-bold">ECO POIN</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
