import React from "react";
import { AppUser } from "../../types";
import { 
  Wallet, 
  Search, 
  CheckCircle, 
  TrendingUp, 
  TrendingDown, 
  ArrowRight,
  Database,
  Coins,
  Activity,
  AlertCircle,
  Building2,
  DollarSign,
  X
} from "lucide-react";
import { logUserActivity } from "../../lib/activity";

interface VoraPayWalletsProps {
  users: AppUser[];
  selectedUserForVoraPay: AppUser | null;
  setSelectedUserForVoraPay: (val: AppUser | null) => void;
  voraAdjustmentAmount: string;
  setVoraAdjustmentAmount: (val: string) => void;
  adjustType: "ADD" | "SUB" | "SET";
  setAdjustType: (val: "ADD" | "SUB" | "SET") => void;
  handleAdjustVoraPay: (e: React.FormEvent) => void;
}

export default function VoraPayWallets({
  users,
  selectedUserForVoraPay,
  setSelectedUserForVoraPay,
  voraAdjustmentAmount,
  setVoraAdjustmentAmount,
  adjustType,
  setAdjustType,
  handleAdjustVoraPay
}: VoraPayWalletsProps) {

  // Owner Financial State
  const [ownerBalance, setOwnerBalance] = React.useState<number>(() => {
    const saved = localStorage.getItem("savebite_owner_withdrawable_balance");
    return saved ? parseInt(saved) : 2450000; 
  });

  const [userRevenue, setUserRevenue] = React.useState<number>(() => {
    const saved = localStorage.getItem("savebite_owner_user_revenue");
    return saved ? parseInt(saved) : 1800000; 
  });

  const [mitraRevenue, setMitraRevenue] = React.useState<number>(() => {
    const saved = localStorage.getItem("savebite_owner_mitra_revenue");
    return saved ? parseInt(saved) : 650000; 
  });

  const [showWithdrawModal, setShowWithdrawModal] = React.useState(false);
  const [withdrawForm, setWithdrawForm] = React.useState({
    bank: "Bank BCA",
    accountNumber: "",
    amount: "100000"
  });

  React.useEffect(() => {
    localStorage.setItem("savebite_owner_withdrawable_balance", ownerBalance.toString());
  }, [ownerBalance]);

  React.useEffect(() => {
    localStorage.setItem("savebite_owner_user_revenue", userRevenue.toString());
  }, [userRevenue]);

  React.useEffect(() => {
    localStorage.setItem("savebite_owner_mitra_revenue", mitraRevenue.toString());
  }, [mitraRevenue]);

  // Dynamically calculate actual cuts and transaction fees
  React.useEffect(() => {
    try {
      const historyStr = localStorage.getItem("savebite_purchase_history");
      let extraMitraCut = 0;
      let extraUserRev = 0;
      
      if (historyStr) {
        const historyList = JSON.parse(historyStr);
        historyList.forEach((order: any) => {
          if (order.amountPaid) {
            // Let's assume the platform takes a 10% platform fee of food rescue orders from Mitra
            extraMitraCut += Math.round(order.amountPaid * 0.10);
          }
        });
      }

      // Check for purchased IoT VoraSprout orders to add to User Revenue
      const ordersStr = localStorage.getItem("savebite_vorasprout_orders");
      if (ordersStr) {
        const orders = JSON.parse(ordersStr);
        extraUserRev += orders.length * 150000; // Rp 150.000 per order
      }

      const calculatedMitraRev = 650000 + extraMitraCut;
      const calculatedUserRev = 1800000 + extraUserRev;
      setMitraRevenue(calculatedMitraRev);
      setUserRevenue(calculatedUserRev);

      // owner Balance is (Calculated Total Revenue) - (Withdrawn amounts)
      const baseAvailable = calculatedMitraRev + calculatedUserRev;
      const withdrawnStr = localStorage.getItem("savebite_owner_withdrawn_amount");
      const withdrawn = withdrawnStr ? parseInt(withdrawnStr) : 0;
      setOwnerBalance(Math.max(0, baseAvailable - withdrawn));

    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleOwnerWithdrawFunds = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(withdrawForm.amount);
    if (!amountNum || amountNum <= 0) {
      alert("Masukkan jumlah penarikan yang valid!");
      return;
    }
    if (!withdrawForm.accountNumber.trim()) {
      alert("Masukkan nomor rekening bank tujuan!");
      return;
    }
    if (amountNum > ownerBalance) {
      alert(`Maaf, saldo owner Anda (${formatPrice(ownerBalance)}) tidak mencukupi untuk penarikan sebesar ${formatPrice(amountNum)}!`);
      return;
    }

    // Process withdrawal
    const nextOwnerBalance = ownerBalance - amountNum;
    setOwnerBalance(nextOwnerBalance);
    
    // Save withdrawn amount to accumulate
    const withdrawnStr = localStorage.getItem("savebite_owner_withdrawn_amount");
    const currentWithdrawn = withdrawnStr ? parseInt(withdrawnStr) : 0;
    localStorage.setItem("savebite_owner_withdrawn_amount", (currentWithdrawn + amountNum).toString());
    localStorage.setItem("savebite_owner_withdrawable_balance", nextOwnerBalance.toString());

    // Log activity
    logUserActivity(
      "Owner",
      "Penarikan Keuangan",
      `Menarik keuntungan platform sebesar Rp ${amountNum.toLocaleString("id-ID")} ke ${withdrawForm.bank} No. Rek ${withdrawForm.accountNumber}.`
    );

    alert(`🎉 Sukses! Penarikan dana keuntungan sistem sebesar Rp ${amountNum.toLocaleString("id-ID")} ke ${withdrawForm.bank} berhasil dikirimkan ke bank Anda!`);
    setShowWithdrawModal(false);
    setWithdrawForm(prev => ({ ...prev, accountNumber: "", amount: "100000" }));
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(p);
  };

  return (
    <div className="space-y-6" id="owner-vorapay-management-block">
      {/* Intro card */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-emerald-950 text-white rounded-3xl p-6 shadow-xl border border-emerald-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase font-bold inline-block mb-2">
            Desentralisasi Digital Ledger
          </span>
          <h3 className="text-xl font-display font-black uppercase tracking-tight leading-none flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-400" />
            Integrasi Hub Dompet VoraPay
          </h3>
          <p className="text-xs text-emerald-200/70 font-sans font-light mt-1 max-w-xl">
            Audit dan atur langsung sisa saldo dompet elektronik VoraPay warga Yogyakarta untuk kompensasi belanja sayur murah atau hadiah kepemimpinan lingkungan secara langsung.
          </p>
        </div>

        <div className="bg-emerald-900/40 border border-emerald-800/60 p-3 rounded-2xl text-[10px] space-y-1.5 font-mono text-emerald-200 shrink-0 select-none">
          <div className="uppercase tracking-wider font-bold text-emerald-400 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5" />
            VoraPay Stat:
          </div>
          <div>Total Ledger: <strong className="text-white">{users.length} Dompet</strong></div>
          <div>Otoritas: <strong className="text-emerald-400 uppercase">Owner / Sinkronis</strong></div>
        </div>
      </div>

      {/* Owner Financial Dashboard Section */}
      <div className="bg-white border border-neutral-100 p-6 rounded-3xl shadow-sm space-y-6">
        <div className="border-b border-neutral-100 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <span className="text-[9px] font-bold text-emerald-600 block uppercase tracking-wider">Laporan Akuntansi Sistem</span>
            <h3 className="text-sm font-display font-black text-neutral-900 uppercase">Aset & Keuntungan Keuangan Platform</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowWithdrawModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-mono font-bold uppercase py-2 px-4 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <span>💸 Tarik Keuntungan Ke Bank</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Card 1: Total Profit */}
          <div className="bg-neutral-50 border border-neutral-200/60 p-4 rounded-2xl flex flex-col justify-between">
            <div>
              <span className="text-[9px] font-mono font-bold text-neutral-500 uppercase">Total Uang Masuk Keseluruhan</span>
              <div className="text-xl font-display font-black text-neutral-900 mt-1">
                {formatPrice(userRevenue + mitraRevenue)}
              </div>
            </div>
            <span className="text-[9px] text-neutral-400 font-sans font-light mt-2 block">Akumulasi pendapatan kotor</span>
          </div>

          {/* Card 2: Revenue from Users */}
          <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex flex-col justify-between">
            <div>
              <span className="text-[9px] font-mono font-bold text-emerald-700 uppercase">Keuntungan Dari User</span>
              <div className="text-xl font-display font-black text-emerald-900 mt-1">
                {formatPrice(userRevenue)}
              </div>
            </div>
            <span className="text-[9px] text-emerald-600 font-sans font-light mt-2 block">Upgrade Pro & Penjualan IoT Composter</span>
          </div>

          {/* Card 3: Revenue from Mitras */}
          <div className="bg-teal-50/50 border border-teal-100 p-4 rounded-2xl flex flex-col justify-between">
            <div>
              <span className="text-[9px] font-mono font-bold text-teal-700 uppercase">Keuntungan Dari Mitra</span>
              <div className="text-xl font-display font-black text-neutral-900 mt-1">
                {formatPrice(mitraRevenue)}
              </div>
            </div>
            <span className="text-[9px] text-teal-600 font-sans font-light mt-2 block">10% Platform Cut dari Food Rescue</span>
          </div>

          {/* Card 4: Withdrawable Balance */}
          <div className="bg-emerald-900 text-white p-4 rounded-2xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 text-white/5 opacity-10 pointer-events-none">
              <Coins className="w-24 h-24" />
            </div>
            <div className="z-10">
              <span className="text-[9px] font-mono font-bold text-emerald-300 uppercase">Saldo Owner Bisa Ditarik</span>
              <div className="text-xl font-display font-black text-white mt-1">
                {formatPrice(ownerBalance)}
              </div>
            </div>
            <span className="text-[9px] text-emerald-200/80 font-sans font-light mt-2 block z-10">Keuntungan bersih siap dicairkan</span>
          </div>
        </div>
      </div>

      {/* WITHDRAWAL TO BANK MODAL OVERLAY FOR OWNER */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowWithdrawModal(false)} />
          <div className="relative w-full max-w-md bg-white border border-neutral-100 p-6 sm:p-8 z-10 text-left space-y-6 shadow-2xl rounded-3xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start pb-3 border-b border-neutral-100">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 block">PENARIKAN SALDO OWNER</span>
                <h3 className="text-base font-display font-black text-neutral-900 uppercase">Tarik Uang Ke Bank</h3>
              </div>
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOwnerWithdrawFunds} className="space-y-4 text-xs font-sans">
              {/* Bank selection */}
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-neutral-500 mb-1">Pilih Bank Tujuan *</label>
                <select
                  value={withdrawForm.bank}
                  onChange={(e) => setWithdrawForm(prev => ({ ...prev, bank: e.target.value }))}
                  className="w-full text-xs px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-emerald-600 rounded-xl text-neutral-800"
                >
                  <option value="Bank BCA">Bank BCA (Bank Central Asia)</option>
                  <option value="Bank Mandiri">Bank Mandiri</option>
                  <option value="Bank BRI">Bank BRI (Bank Rakyat Indonesia)</option>
                  <option value="Bank BNI">Bank BNI (Bank Negara Indonesia)</option>
                  <option value="Bank Syariah Indonesia">Bank Syariah Indonesia (BSI)</option>
                  <option value="Bank CIMB Niaga">Bank CIMB Niaga</option>
                </select>
              </div>

              {/* Account number */}
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-neutral-500 mb-1">Nomor Rekening Tujuan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 8012345678"
                  value={withdrawForm.accountNumber}
                  onChange={(e) => setWithdrawForm(prev => ({ ...prev, accountNumber: e.target.value.replace(/\D/g, "") }))}
                  className="w-full text-xs px-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-emerald-600 rounded-xl text-neutral-800 font-mono"
                />
              </div>

              {/* Quick Presets */}
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-neutral-500 mb-1.5">Pilihan Nominal Penarikan (Preset Cepat)</label>
                <div className="grid grid-cols-3 gap-2">
                  {[100000, 250000, 500000, 1000000, 2000000, 5000000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setWithdrawForm(prev => ({ ...prev, amount: val.toString() }))}
                      className={`border rounded-xl py-2 text-[10px] font-mono font-bold transition-all ${
                        withdrawForm.amount === val.toString()
                          ? "bg-emerald-50 text-emerald-700 border-emerald-500 shadow-sm"
                          : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                      }`}
                    >
                      Rp {val.toLocaleString("id-ID")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom input */}
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-neutral-500 mb-1">Jumlah Tarik Dana (Rp) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] font-bold text-neutral-400">Rp</span>
                  <input
                    type="number"
                    required
                    min="10000"
                    placeholder="Masukkan jumlah lainnya..."
                    value={withdrawForm.amount}
                    onChange={(e) => setWithdrawForm(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full text-xs pl-8 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:outline-none focus:border-emerald-600 rounded-xl text-neutral-800 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Submit and Cancel buttons */}
              <div className="grid grid-cols-2 gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-mono font-bold uppercase tracking-wider rounded-xl transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-bold uppercase tracking-wider rounded-xl transition-all shadow-md"
                >
                  Tarik Saldo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Adjustment debit form panel (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-white border border-neutral-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-neutral-100 pb-3">
              <span className="text-[9px] font-bold text-emerald-600 block uppercase tracking-wider">Aktivasi Suku Bunga & Kredit</span>
              <h4 className="text-xs font-display font-black text-neutral-900 uppercase tracking-tight mt-0.5">Atur & Sesuaikan Saldo Berjalan</h4>
            </div>

            {selectedUserForVoraPay ? (
              <form onSubmit={handleAdjustVoraPay} className="space-y-4">
                {/* Visual Credit Card Frame */}
                <div className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-900 text-white rounded-3xl p-4 shadow-md border border-emerald-700/50 space-y-4 select-none">
                  <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 bg-white/5 rounded-full pointer-events-none" />
                  
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[8px] text-emerald-300 uppercase tracking-widest block font-bold">Pemegang Dompet</span>
                      <strong className="text-sm font-display tracking-wide uppercase font-extrabold">{selectedUserForVoraPay.username}</strong>
                    </div>
                    <Wallet className="w-5 h-5 text-emerald-400" />
                  </div>

                  <div className="pt-2">
                    <span className="text-[8px] text-emerald-300 uppercase tracking-widest block font-bold">Saldo Tersedia Saat Ini</span>
                    <strong className="text-lg font-mono font-black">
                      Rp{(selectedUserForVoraPay.voraPayBalance !== undefined ? selectedUserForVoraPay.voraPayBalance : 150000).toLocaleString("id-ID")}
                    </strong>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-neutral-500 block uppercase tracking-wider">Pilih Aksi Saldo</label>
                  <div className="grid grid-cols-3 gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setAdjustType("ADD")}
                      className={`py-3 px-1 rounded-xl font-bold uppercase tracking-tight text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        adjustType === "ADD" 
                          ? "bg-emerald-600 font-extrabold border border-transparent text-white shadow-sm" 
                          : "bg-neutral-50 border border-neutral-200 text-neutral-500 hover:bg-neutral-100"
                      }`}
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>Top-Up</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustType("SUB")}
                      className={`py-3 px-1 rounded-xl font-bold uppercase tracking-tight text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        adjustType === "SUB" 
                          ? "bg-rose-600 font-extrabold border border-transparent text-white shadow-sm" 
                          : "bg-neutral-50 border border-neutral-200 text-neutral-400 hover:bg-neutral-100"
                      }`}
                    >
                      <TrendingDown className="w-3.5 h-3.5" />
                      <span>Potong</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustType("SET")}
                      className={`py-3 px-1 rounded-xl font-bold uppercase tracking-tight text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        adjustType === "SET" 
                          ? "bg-indigo-600 font-extrabold border border-transparent text-white shadow-sm" 
                          : "bg-neutral-50 border border-neutral-200 text-neutral-500 hover:bg-neutral-100"
                      }`}
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>Set</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-500 block uppercase tracking-wider">
                    {adjustType === "SET" ? "Atur Saldo Mutlak Baru (Rp)" : "Nominal Rupiah (Rp)"}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-neutral-400">Rp</span>
                    <input
                      type="number"
                      min="0"
                      required
                      placeholder={adjustType === "SET" ? "Contoh: 150000" : "Contoh: 25000"}
                      value={voraAdjustmentAmount}
                      onChange={(e) => setVoraAdjustmentAmount(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 focus:bg-white focus:border-emerald-600 outline-none py-2.5 pl-9 pr-3 text-xs font-mono font-bold rounded-xl"
                    />
                  </div>
                  <span className="text-[9px] text-neutral-400 block font-light leading-relaxed">
                    {adjustType === "SET" ? "Tetapkan jumlah saldo akhir yang dimiliki pengguna secara instan." : "Jumlah yang akan ditambahkan/dikurangi dari saldo saat ini."}
                  </span>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider font-sans hover:shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Terapkan Perubahan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedUserForVoraPay(null)}
                    className="px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            ) : (
              <div className="py-16 text-center text-neutral-400 border border-dashed border-neutral-200 rounded-2xl p-4">
                <AlertCircle className="w-8 h-8 text-neutral-300 mx-auto mb-2 animate-bounce" />
                <span className="font-display font-medium text-neutral-700 uppercase tracking-wide block">Atur Saldo Pengguna</span>
                <p className="text-[10px] max-w-xs mx-auto mt-1 leading-normal">
                  Klik tombol <strong className="text-emerald-700 uppercase">&quot;Sesuaikan Saldo →&quot;</strong> dari tabel daftar dompet aktif pengguna di sebelah kanan untuk menyesuaikan atau mengatur saldonya secara langsung.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* List table of active User wallets (lg:col-span-8) */}
        <div className="lg:col-span-8 bg-white border border-neutral-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Ledger Kas Real-Time</span>
            <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 font-bold uppercase rounded-full">
              {users.length} Dompet Aktif
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-neutral-50">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-neutral-400 text-[9px] uppercase tracking-wider">
                  <th className="p-4 pl-6">Nama Pengguna</th>
                  <th className="p-4">Kontak / No HP</th>
                  <th className="p-4 text-right">Saldo Terkini VoraPay</th>
                  <th className="p-4 pr-6 text-right">Intervensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {users.map(u => {
                  const balance = u.voraPayBalance !== undefined ? u.voraPayBalance : 150000;
                  return (
                    <tr key={u.id} className="hover:bg-neutral-50/40 transition-colors">
                      <td className="p-4 pl-6 font-bold text-neutral-900 uppercase text-xs flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block" />
                        {u.username}
                        {u.username.toLowerCase() === "paul" && (
                          <span className="text-[8px] bg-blue-50 text-blue-600 border border-blue-200 px-1.5 py-0.5 rounded-full font-mono uppercase font-extrabold animate-pulse">Sesi Selesai</span>
                        )}
                      </td>
                      <td className="p-4 text-neutral-500 font-mono text-[11px]">
                        {u.phone || "Tidak Ada"}
                      </td>
                      <td className="p-4 text-right font-mono font-black text-emerald-700 text-sm">
                        Rp{balance.toLocaleString("id-ID")}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUserForVoraPay({
                              ...u,
                              voraPayBalance: balance
                            });
                          }}
                          className="text-[10px] bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-100 p-2 rounded-xl transition-all font-mono font-black uppercase tracking-wider flex items-center gap-1 ml-auto active:scale-95 cursor-pointer"
                        >
                          <span>Sesuaikan Saldo</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
