import React, { useState, useEffect, Dispatch, SetStateAction, FormEvent } from "react";
import { 
  Wallet, 
  Plus, 
  ArrowUpRight, 
  TrendingUp, 
  RefreshCw, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  History, 
  Landmark, 
  Sparkles,
  QrCode,
  CreditCard,
  Smartphone,
  Building,
  Coins,
  Receipt,
  Copy
} from "lucide-react";
import { logUserActivity, triggerAlert } from "../lib/activity";

interface VoraPayTabProps {
  voraPayBalance: number;
  setVoraPayBalance: Dispatch<SetStateAction<number>>;
  user: {
    username: string;
    phone: string;
    address: string;
  } | null;
}

interface WalletTx {
  id: string;
  type: "topup" | "purchase" | "transfer" | "withdraw";
  amount: number;
  description: string;
  timestamp: string;
  status: "Berhasil" | "Tertunda" | "Ditolak";
}

export default function VoraPayTab({ voraPayBalance, setVoraPayBalance, user }: VoraPayTabProps) {
  const [transactions, setTransactions] = useState<WalletTx[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_vorapay_txs");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Gagal mengambil riwayat transaksi VoraPay:", e);
    }
    // Default initial transactions
    return [
      {
        id: "tx_init_1",
        type: "topup",
        amount: 100000,
        description: "Saldo Awal Pendaftaran Akun",
        timestamp: new Date(Date.now() - 3600000 * 24 * 2).toLocaleString("id-ID") + " WIB",
        status: "Berhasil"
      },
      {
        id: "tx_init_2",
        type: "topup",
        amount: 50000,
        description: "Bonus Pengguna Baru VoraPay",
        timestamp: new Date(Date.now() - 3600000 * 24).toLocaleString("id-ID") + " WIB",
        status: "Berhasil"
      }
    ];
  });

  const [topUpAmount, setTopUpAmount] = useState<string>("");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [transferTarget, setTransferTarget] = useState<string>("");
  const [transferAmount, setTransferAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingTopUpAmount, setPendingTopUpAmount] = useState<number | null>(null);
  const [topUpStep, setTopUpStep] = useState<number>(1);
  const calculatedFee = Math.round((pendingTopUpAmount || 0) * 0.007);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [uploadedReceipt, setUploadedReceipt] = useState<string | null>(null);

  // States for Withdrawal (Tarik Uang)
  const [withdrawAmount, setWithdrawAmount] = useState<string>("");
  const [withdrawMethod, setWithdrawMethod] = useState<string>("BCA");
  const [withdrawAccountNum, setWithdrawAccountNum] = useState<string>("");
  const [withdrawAccountName, setWithdrawAccountName] = useState<string>("");
  const [isWithdrawing, setIsWithdrawing] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem("savebite_vorapay_txs", JSON.stringify(transactions));
  }, [transactions]);

  // Sync approved/rejected states from savebite_pending_topups
  useEffect(() => {
    try {
      const storedPending = localStorage.getItem("savebite_pending_topups");
      if (storedPending) {
        const pendingList = JSON.parse(storedPending);
        setTransactions(prev => {
          let dirty = false;
          const updated = prev.map(tx => {
            const match = pendingList.find((p: any) => p.id === tx.id);
            if (match) {
              const newStatus = match.status === "Approved" ? "Berhasil" : match.status === "Rejected" ? "Ditolak" : "Tertunda";
              if (tx.status !== newStatus) {
                dirty = true;
                return { ...tx, status: newStatus };
              }
            }
            return tx;
          });
          return dirty ? updated : prev;
        });
      }
    } catch (e) {
      console.warn("Gagal sinkron status transaksi:", e);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    triggerAlert(msg, "success");
    setTimeout(() => setToastMessage(null), 4000);
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(p);
  };

  const handleTopUp = (amount: number) => {
    if (isNaN(amount) || amount <= 0) {
      triggerAlert("Jumlah isi ulang tidak valid!", "warning");
      alert("Jumlah isi ulang tidak valid!");
      return;
    }
    setPendingTopUpAmount(amount);
    setTopUpStep(2);
    setSelectedMethod(null);
  };

  const executeAutoTopUp = () => {
    if (!pendingTopUpAmount) return;
    setIsProcessing(true);
    
    setTimeout(() => {
      try {
        const topupId = "topup_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
        setVoraPayBalance(prev => prev + pendingTopUpAmount);

        let methodLabel = "OTOMATIS";
        if (selectedMethod === "qris") methodLabel = "QRIS";
        if (selectedMethod === "va") methodLabel = "Virtual Account";
        if (selectedMethod === "bank_transfer") methodLabel = "Bank Transfer";
        if (selectedMethod === "bank_digital") methodLabel = "Bank Digital";

        const newTx: WalletTx = {
          id: topupId,
          type: "topup",
          amount: pendingTopUpAmount,
          description: `Top Up Saldo via ${methodLabel}`,
          timestamp: new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID") + " WIB",
          status: "Berhasil"
        };
        setTransactions(prev => [newTx, ...prev]);

        const calculatedFee = Math.round(pendingTopUpAmount * 0.007);
        logUserActivity(
          user?.username || "Guest",
          "VoraPay Wallet",
          `Melakukan top-up saldo otomatis sebesar ${formatPrice(pendingTopUpAmount)} via ${methodLabel} (Biaya Layanan 0.7%: ${formatPrice(calculatedFee)}).`
        );

        showToast(`⚡ Top Up Berhasil! Belanja Anda lancar, ${formatPrice(pendingTopUpAmount)} telah ditambahkan ke saldo.`);
        setPendingTopUpAmount(null);
        setTopUpStep(1);
        setSelectedMethod(null);
        setSelectedBank(null);
        setCustomAmount("");
      } catch (e) {
        console.error("Gagal melakukan topup otomatis:", e);
      } finally {
        setIsProcessing(false);
      }
    }, 1250);
  };

  const handleTransfer = (e: FormEvent) => {
    e.preventDefault();
    const amountNum = parseInt(transferAmount);
    if (!transferTarget.trim()) {
      triggerAlert("Harap masukkan nama pengguna penerima.", "warning");
      alert("Harap masukkan nama pengguna penerima.");
      return;
    }
    if (isNaN(amountNum) || amountNum <= 0) {
      triggerAlert("Jumlah transfer tidak valid.", "warning");
      alert("Jumlah transfer tidak valid.");
      return;
    }
    if (amountNum > voraPayBalance) {
      triggerAlert("Saldo VoraPay Anda tidak mencukupi untuk melakukan transfer ini.", "warning");
      alert("Saldo VoraPay Anda tidak mencukupi untuk melakukan transfer ini.");
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setVoraPayBalance(prev => prev - amountNum);
      const newTx: WalletTx = {
        id: "tx_" + Date.now(),
        type: "transfer",
        amount: amountNum,
        description: `Transfer Saldo ke @${transferTarget}`,
        timestamp: new Date().toLocaleString("id-ID") + " WIB",
        status: "Berhasil"
      };
      setTransactions(prev => [newTx, ...prev]);

      logUserActivity(
        user?.username || "Guest",
        "VoraPay Wallet",
        `Melakukan transfer saldo VoraPay sebesar ${formatPrice(amountNum)} ke pengguna @${transferTarget}`
      );

      setIsProcessing(false);
      setTransferAmount("");
      setTransferTarget("");
      showToast(`💸 Transfer sebesar ${formatPrice(amountNum)} ke ${transferTarget} berhasil diproses!`);
    }, 1500);
  };

  const handleWithdraw = (e: FormEvent) => {
    e.preventDefault();
    const amountNum = parseInt(withdrawAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      triggerAlert("Jumlah penarikan tidak valid.", "warning");
      alert("Jumlah penarikan tidak valid.");
      return;
    }
    if (amountNum < 10000) {
      triggerAlert("Minimal penarikan adalah Rp 10.000.", "warning");
      alert("Minimal penarikan adalah Rp 10.000.");
      return;
    }
    if (amountNum > voraPayBalance) {
      triggerAlert("Saldo VoraPay Anda tidak mencukupi untuk penarikan ini.", "warning");
      alert("Saldo VoraPay Anda tidak mencukupi untuk penarikan ini.");
      return;
    }
    if (!withdrawAccountNum.trim() || !withdrawAccountName.trim()) {
      triggerAlert("Mohon isi nomor rekening/E-wallet dan nama pemilik secara lengkap.", "warning");
      alert("Mohon isi nomor rekening/E-wallet dan nama pemilik secara lengkap.");
      return;
    }

    setIsWithdrawing(true);
    setTimeout(() => {
      setVoraPayBalance(prev => prev - amountNum);
      const newTx: WalletTx = {
        id: "tx_wd_" + Date.now(),
        type: "withdraw",
        amount: amountNum,
        description: `Tarik Uang via ${withdrawMethod} ke Rekening ${withdrawAccountNum} a.n. ${withdrawAccountName}`,
        timestamp: new Date().toLocaleString("id-ID") + " WIB",
        status: "Berhasil"
      };
      setTransactions(prev => [newTx, ...prev]);

      logUserActivity(
        user?.username || "Guest",
        "VoraPay Wallet",
        `Melakukan penarikan saldo VoraPay sebesar ${formatPrice(amountNum)} ke ${withdrawMethod} (${withdrawAccountNum}) a.n. ${withdrawAccountName}.`
      );

      setIsWithdrawing(false);
      setWithdrawAmount("");
      setWithdrawAccountNum("");
      setWithdrawAccountName("");
      showToast(`🏧 Penarikan uang sebesar ${formatPrice(amountNum)} ke ${withdrawMethod} berhasil diproses & langsung cair ke rekening!`);
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn" id="vorapay-container">
      {/* Title */}
      <div>
        <span className="text-[11px] font-mono tracking-[2px] text-indigo-600 font-bold block mb-1">
          DOMPET DIGITAL PENYELAMAT LINGKUNGAN
        </span>
        <h2 className="text-3xl font-display font-bold text-[#1a1a1a] tracking-tight uppercase">
          VoraPay Wallet
        </h2>
        <p className="text-xs text-[#555555] font-light mt-1 max-w-2xl">
          Gunakan dompet digital eksklusif VoraCycle untuk melakukan transaksi belanja hemat surplus pangan tanpa ribet. Lakukan penghematan, isi ulang, dan pantau pengeluaran Anda.
        </p>
      </div>

      {toastMessage && (
        <div className="p-4 bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-sans flex items-center space-x-3 shadow-sm transition-all duration-300">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Cards and Topup */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main VoraPay Card Card */}
          <div className="relative bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-950 p-6 shadow-xl text-white overflow-hidden border border-indigo-600/20">
            {/* Gloss pattern design */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] font-mono tracking-[3px] text-indigo-300 uppercase font-bold block">DOMPET DIGITAL RESMI</span>
                <span className="text-2xl font-black font-display tracking-wider block">VoraPay</span>
              </div>
              <ShieldCheck className="w-7 h-7 text-indigo-300" />
            </div>

            <div className="mt-10 mb-4">
              <span className="text-[10px] font-mono text-indigo-300 block">TOTAL SALDO AKTIF</span>
              <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight block mt-1">
                {formatPrice(voraPayBalance)}
              </span>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-between items-center text-[10px] font-mono text-indigo-200">
              <div>
                <span className="block opacity-60 uppercase">NAMA</span>
                <span className="font-bold text-white uppercase mt-0.5 block">{user?.username || "Pahlawan Pangan"}</span>
              </div>
              <div className="text-right">
                <span className="block opacity-60 uppercase">STATUS DOMPET</span>
                <span className="font-bold uppercase text-emerald-400 mt-0.5 block">AKTIF & TERVERIFIKASI</span>
              </div>
            </div>
          </div>

          {/* Quick Actions / Custom Top Up */}
          <div className="bg-white border border-[#e2e2e2] p-6 shadow-sm overflow-hidden relative">
            
            {/* Step Indicators */}
            <div className="flex items-center justify-between mb-5 border-b border-neutral-100 pb-3 select-none">
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <span className={`w-5 h-5 flex items-center justify-center text-[10px] font-mono font-bold rounded-full ${topUpStep >= 1 ? "bg-indigo-600 text-white" : "bg-neutral-200 text-neutral-600"}`}>1</span>
                <span className={`text-[9px] font-mono tracking-wider uppercase font-bold ${topUpStep === 1 ? "text-indigo-600" : "text-neutral-400"}`}>Nominal</span>
              </div>
              <div className="h-[1px] bg-neutral-200 flex-1 mx-1 sm:mx-2" />
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <span className={`w-5 h-5 flex items-center justify-center text-[10px] font-mono font-bold rounded-full ${topUpStep >= 2 ? "bg-indigo-600 text-white" : "bg-neutral-200 text-neutral-600"}`}>2</span>
                <span className={`text-[9px] font-mono tracking-wider uppercase font-bold ${topUpStep === 2 ? "text-indigo-600" : "text-neutral-400"}`}>Metode</span>
              </div>
              <div className="h-[1px] bg-neutral-200 flex-1 mx-1 sm:mx-2" />
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <span className={`w-5 h-5 flex items-center justify-center text-[10px] font-mono font-bold rounded-full ${topUpStep >= 3 ? "bg-indigo-600 text-white" : "bg-neutral-200 text-neutral-600"}`}>3</span>
                <span className={`text-[9px] font-mono tracking-wider uppercase font-bold ${topUpStep === 3 ? "text-indigo-600" : "text-neutral-400"}`}>Rincian</span>
              </div>
              <div className="h-[1px] bg-neutral-200 flex-1 mx-1 sm:mx-2" />
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <span className={`w-5 h-5 flex items-center justify-center text-[10px] font-mono font-bold rounded-full ${topUpStep >= 4 ? "bg-indigo-600 text-white" : "bg-neutral-200 text-neutral-600"}`}>4</span>
                <span className={`text-[9px] font-mono tracking-wider uppercase font-bold ${topUpStep === 4 ? "text-indigo-600" : "text-neutral-400"}`}>Konfirmasi</span>
              </div>
            </div>

            {topUpStep === 1 ? (
              <>
                <div className="pb-3 border-b border-[#e2e2e2] mb-4">
                  <span className="text-[9px] font-mono tracking-[1px] text-[#7e7e7e] uppercase block">ISI ULANG SALDO - STEP 1</span>
                  <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5">PILIH NOMINAL</h3>
                  <p className="text-xs text-[#555] font-light leading-relaxed">
                    Pilih atau masukkan nominal isi ulang saldo VoraPay Anda secara aman dan cepat.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[20000, 50000, 100000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleTopUp(val)}
                        disabled={isProcessing}
                        className="p-3 border border-[#ccc] hover:border-indigo-600 bg-white hover:bg-indigo-50/10 text-slate-800 hover:text-indigo-700 transition-colors text-xs font-mono font-bold text-center flex flex-col justify-center items-center rounded-none cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 mb-1.5" />
                        <span>+{val / 1000}K</span>
                      </button>
                    ))}
                  </div>

                  {/* Custom top up */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">Nominal Kustom (Rupiah)</label>
                    <div className="flex space-x-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400">Rp</span>
                        <input
                          type="number"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          placeholder="Masukkan jumlah..."
                          className="w-full bg-white border border-[#ccc] focus:border-indigo-600 pl-9 pr-3 py-2.5 outline-none text-xs font-mono font-bold"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTopUp(parseInt(customAmount))}
                        disabled={isProcessing || !customAmount || isNaN(parseInt(customAmount))}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-mono px-5 text-xs font-bold uppercase transition-colors rounded-none disabled:opacity-50 cursor-pointer"
                      >
                        Lanjut
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : topUpStep === 2 ? (
              <div className="space-y-4 animate-fadeIn">
                <div className="pb-3 border-b border-[#e2e2e2]">
                  <span className="text-[9px] font-mono tracking-[1px] text-indigo-600 uppercase font-bold block">ISI ULANG SALDO - STEP 2</span>
                  <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5">Pilih Metode Pembayaran</h3>
                  <p className="text-xs text-neutral-500 font-light mt-1">
                    Pilih salah satu metode pembayaran yang Anda inginkan di bawah ini untuk nominal isi ulang <strong className="text-indigo-600 font-mono font-bold">{formatPrice(pendingTopUpAmount || 0)}</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* QRIS */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("qris")}
                    className={`p-4 border transition-all text-left flex items-start space-x-3 cursor-pointer ${
                      selectedMethod === "qris" 
                        ? "border-indigo-600 bg-indigo-50/20 shadow-sm" 
                        : "border-[#e0e0e0] hover:border-neutral-400 bg-white"
                    }`}
                  >
                    <div className={`p-2 rounded-xl transition-colors ${selectedMethod === "qris" ? "bg-indigo-600 text-white" : "bg-neutral-100 text-neutral-600"}`}>
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-800">QRIS Instan</h4>
                      <p className="text-[10px] text-neutral-500 font-light mt-0.5">Menggunakan QR Code Dinamis</p>
                    </div>
                  </button>

                  {/* Virtual Account */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("va")}
                    className={`p-4 border transition-all text-left flex items-start space-x-3 cursor-pointer ${
                      selectedMethod === "va" 
                        ? "border-indigo-600 bg-indigo-50/20 shadow-sm" 
                        : "border-[#e0e0e0] hover:border-neutral-400 bg-white"
                    }`}
                  >
                    <div className={`p-2 rounded-xl transition-colors ${selectedMethod === "va" ? "bg-indigo-600 text-white" : "bg-neutral-100 text-neutral-600"}`}>
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-800">Virtual Account</h4>
                      <p className="text-[10px] text-neutral-500 font-light mt-0.5">BCA, Mandiri, BNI, BRI, Danamon</p>
                    </div>
                  </button>

                  {/* Bank Transfer */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("bank_transfer")}
                    className={`p-4 border transition-all text-left flex items-start space-x-3 cursor-pointer ${
                      selectedMethod === "bank_transfer" 
                        ? "border-indigo-600 bg-indigo-50/20 shadow-sm" 
                        : "border-[#e0e0e0] hover:border-neutral-400 bg-white"
                    }`}
                  >
                    <div className={`p-2 rounded-xl transition-colors ${selectedMethod === "bank_transfer" ? "bg-indigo-600 text-white" : "bg-neutral-100 text-neutral-600"}`}>
                      <Building className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-800">Bank Transfer</h4>
                      <p className="text-[10px] text-neutral-500 font-light mt-0.5">Manual BSI, Mandiri, Bank Jateng</p>
                    </div>
                  </button>

                  {/* Bank Digital */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("bank_digital")}
                    className={`p-4 border transition-all text-left flex items-start space-x-3 cursor-pointer ${
                      selectedMethod === "bank_digital" 
                        ? "border-indigo-600 bg-indigo-50/20 shadow-sm" 
                        : "border-[#e0e0e0] hover:border-neutral-400 bg-white"
                    }`}
                  >
                    <div className={`p-2 rounded-xl transition-colors ${selectedMethod === "bank_digital" ? "bg-indigo-600 text-white" : "bg-neutral-100 text-neutral-600"}`}>
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-800">Bank Digital</h4>
                      <p className="text-[10px] text-neutral-500 font-light mt-0.5">SeaBank, Bank Jago, Allo Bank</p>
                    </div>
                  </button>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTopUpStep(3);
                      setSelectedBank(null);
                    }}
                    disabled={!selectedMethod}
                    className="flex-grow bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-mono py-3 text-xs font-bold uppercase tracking-wider transition-colors rounded-none text-center flex justify-center items-center gap-1.5 cursor-pointer"
                  >
                    <span>Lanjut ke Rincian</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTopUpStep(1);
                      setPendingTopUpAmount(null);
                    }}
                    className="px-5 bg-white text-neutral-600 hover:text-neutral-800 border border-neutral-300 font-mono py-3 text-xs uppercase font-bold transition-all cursor-pointer"
                  >
                    Kembali
                  </button>
                </div>
              </div>
            ) : topUpStep === 3 ? (
              <div className="space-y-4 animate-fadeIn">
                <div className="pb-3 border-b border-[#e2e2e2]">
                  <span className="text-[9px] font-mono tracking-[1px] text-indigo-600 uppercase font-bold block">ISI ULANG SALDO - STEP 3</span>
                  <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5">DETAIL PEMBAYARAN</h3>
                  <p className="text-xs text-neutral-500 font-light mt-1">
                    {selectedMethod === "qris" 
                      ? "Pindai QR Code di bawah untuk menyelesaikan pembayaran secara instan." 
                      : "Silakan pilih Bank Anda untuk menampilkan rincian rekening pembayaran."}
                  </p>
                </div>

                {/* QRIS FLOW */}
                {selectedMethod === "qris" && (
                  <div className="text-center space-y-4 py-4">
                    <div className="p-4 bg-white inline-block border-4 border-slate-900 rounded-none shadow-md mx-auto select-none">
                      <svg className="w-36 h-36 mx-auto" viewBox="0 0 21 21" shapeRendering="crispEdges">
                        <path d="M0 0h7v7H0zm14 0h7v7h-7zM0 14h7v7H0z" fill="#0f172a"/>
                        <path d="M1 1h5v5H1zm14 0h5v5h-5zM1 15h5v5H1z" fill="#fff"/>
                        <path d="M2 2h3v3H2zm14 0h3v3h-3zM2 16h3v3H2z" fill="#0f172a"/>
                        <path d="M9 1h1v1H9zm1 2h1v1h-1zm1-2h1v1h-1zm-2 4h1v1H9zm4-1h2v1h-2zm-3 2h1v3h-1zm3 0h1v1h-1zm1 1h2v1h-2zm-1 2h1v1h-1zm3-3h1v1h-1zm-3-1v-1h1v1zM9 14h1v1H9zm2 1h1v1h-1zm0 2h1v2h-1zm4-1h2v1h-2zm1-2h1v1h-1zm-2 2h1v2h-1zm3 1h1v1h-1z" fill="#0f172a"/>
                      </svg>
                    </div>
                    <div>
                      <span className="font-mono text-[9px] uppercase font-extrabold bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-1 tracking-widest">QRIS STANDAR NASIONAL</span>
                      <p className="text-[11px] text-neutral-600 max-w-sm mx-auto mt-2 font-normal leading-relaxed">
                        Pindai Barcode di atas menggunakan aplikasi e-wallet (OVO, GoPay, Dana, LinkAja, ShopeePay) atau Mobile Banking Anda.
                      </p>
                    </div>
                  </div>
                )}

                {/* VIRTUAL ACCOUNT FLOW */}
                {selectedMethod === "va" && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-mono font-bold text-neutral-500 uppercase block">PILIH BANK VIRTUAL ACCOUNT</label>
                    <div className="grid grid-cols-2 gap-2">
                      {["BCA", "MANDIRI", "BNI", "BRI"].map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`p-3 border text-xs font-mono font-bold text-center uppercase tracking-wider cursor-pointer transition-all ${
                            selectedBank === bank 
                              ? "bg-indigo-600 text-white border-indigo-700" 
                              : "bg-white text-slate-800 border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>

                    {selectedBank ? (
                      <div className="p-4 bg-slate-50 border border-slate-200">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wide block">KODE BAYAR VIRTUAL ACCOUNT {selectedBank}</span>
                        <div className="flex items-center justify-between mt-1 pt-1">
                          <code className="text-sm font-mono font-extrabold text-[#1a1a1a] tracking-wider">
                            {selectedBank === "BCA" && "880708123456789a"}
                            {selectedBank === "MANDIRI" && "896008123456789a"}
                            {selectedBank === "BNI" && "827708123456789a"}
                            {selectedBank === "BRI" && "801208123456789a"}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              const code = selectedBank === "BCA" ? "880708123456789a" : selectedBank === "MANDIRI" ? "896008123456789a" : selectedBank === "BNI" ? "827708123456789a" : "801208123456789a";
                              navigator.clipboard.writeText(code);
                              showToast(`📋 Kode VA ${selectedBank} berhasil disalin!`);
                            }}
                            className="text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 cursor-pointer font-mono text-[10px] font-bold"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-neutral-500 font-light mt-3 pt-2 border-t border-slate-200">
                          <strong>Atas Nama:</strong> VoraPay - {user?.username?.toUpperCase() || "MEMBER"}<br/>
                          <strong>Petunjuk:</strong> Masukkan kode virtual di atas pada menu transfer virtual account aplikasi mobile banking Anda.
                        </p>
                      </div>
                    ) : (
                      <div className="p-6 border border-dashed border-neutral-300 text-center text-xs text-neutral-400">
                        Harap pilih salah satu bank di atas untuk menampilkan nomor Virtual Account.
                      </div>
                    )}
                  </div>
                )}

                {/* BANK TRANSFER FLOW */}
                {selectedMethod === "bank_transfer" && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-mono font-bold text-neutral-500 uppercase block">PILIH BANK TRANSFER MANUAL</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["BSI", "MANDIRI", "BANK JATENG"].map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`p-2.5 border text-[10px] font-mono font-bold text-center uppercase tracking-wider cursor-pointer transition-all ${
                            selectedBank === bank 
                              ? "bg-indigo-600 text-white border-indigo-700" 
                              : "bg-white text-slate-800 border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>

                    {selectedBank ? (
                      <div className="p-4 bg-slate-50 border border-slate-200">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wide block">NOMOR REKENING TRANSFER ({selectedBank})</span>
                        <div className="flex items-center justify-between mt-1 pt-1">
                          <code className="text-sm font-mono font-extrabold text-[#1a1a1a] tracking-wider">
                            {selectedBank === "BSI" && "4569990123"}
                            {selectedBank === "MANDIRI" && "137001122334"}
                            {selectedBank === "BANK JATENG" && "2033445566"}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              const code = selectedBank === "BSI" ? "4569990123" : selectedBank === "MANDIRI" ? "137001122334" : "2033445566";
                              navigator.clipboard.writeText(code);
                              showToast(`📋 No. Rekening ${selectedBank} berhasil disalin!`);
                            }}
                            className="text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 cursor-pointer font-mono text-[10px] font-bold"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-neutral-500 font-light mt-3 pt-2 border-t border-slate-200">
                          <strong>Atas Nama:</strong> YAYASAN VORACYCLE LINGKUNGAN<br/>
                          <strong>Petunjuk:</strong> Silakan transfer secara manual ke nomor rekening di atas.
                        </p>
                      </div>
                    ) : (
                      <div className="p-6 border border-dashed border-neutral-300 text-center text-xs text-neutral-400">
                        Harap pilih salah satu bank di atas untuk menampilkan nomor rekening transfer.
                      </div>
                    )}
                  </div>
                )}

                {/* BANK DIGITAL FLOW */}
                {selectedMethod === "bank_digital" && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-mono font-bold text-neutral-500 uppercase block">PILIH BANK BANK DIGITAL</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["SEABANK", "BANK JAGO", "ALLO BANK"].map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`p-2.5 border text-[10px] font-mono font-bold text-center uppercase tracking-wider cursor-pointer transition-all ${
                            selectedBank === bank 
                              ? "bg-indigo-600 text-white border-indigo-700" 
                              : "bg-white text-slate-800 border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>

                    {selectedBank ? (
                      <div className="p-4 bg-slate-50 border border-slate-200">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wide block">NOMOR REKENING / NO HP ({selectedBank})</span>
                        <div className="flex items-center justify-between mt-1 pt-1">
                          <code className="text-sm font-mono font-extrabold text-[#1a1a1a] tracking-wider">
                            {selectedBank === "SEABANK" && "901888332211"}
                            {selectedBank === "BANK JAGO" && "102288334455"}
                            {selectedBank === "ALLO BANK" && "081234567890"}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              const code = selectedBank === "SEABANK" ? "901888332211" : selectedBank === "BANK JAGO" ? "102288334455" : "081234567890";
                              navigator.clipboard.writeText(code);
                              showToast(`📋 No. Tujuan ${selectedBank} berhasil disalin!`);
                            }}
                            className="text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 cursor-pointer font-mono text-[10px] font-bold"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-neutral-500 font-light mt-3 pt-2 border-t border-slate-200">
                          <strong>Atas Nama:</strong> VORACYCLE COOP LOGISTIK<br/>
                          <strong>Petunjuk:</strong> Transfer menggunakan fitur transfer bank digital Anda ke no tujuan di atas demi kelancaran proses.
                        </p>
                      </div>
                    ) : (
                      <div className="p-6 border border-dashed border-neutral-300 text-center text-xs text-neutral-400">
                        Harap pilih salah satu bank digital di atas untuk menampilkan nomor rekening digital.
                      </div>
                    )}
                  </div>
                )}

                {/* Back / Continue Buttons */}
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setTopUpStep(4)}
                    disabled={selectedMethod !== "qris" && !selectedBank}
                    className="flex-grow bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-mono py-3 text-xs font-bold uppercase tracking-wider transition-colors rounded-none text-center flex justify-center items-center gap-1.5 cursor-pointer"
                  >
                    <span>Lanjut ke Konfirmasi</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTopUpStep(2);
                      setSelectedBank(null);
                    }}
                    className="px-5 bg-white text-neutral-600 hover:text-neutral-800 border border-neutral-300 font-mono py-3 text-xs uppercase font-bold transition-all cursor-pointer"
                  >
                    Kembali
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-fadeIn">
                <div className="pb-3 border-b border-[#e2e2e2]">
                  <span className="text-[9px] font-mono tracking-[1px] text-indigo-600 uppercase font-bold block">ISI ULANG SALDO - STEP 4</span>
                  <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5">KONFIRMASI INVOICE</h3>
                  <p className="text-xs text-neutral-500 font-light mt-1">
                    Silakan tinjau detail pengisian saldo Anda. Sistem menambahkan biaya administrasi yang dikenakan per transaksi.
                  </p>
                </div>

                {/* Bill details */}
                <div className="p-4 bg-slate-50 border border-slate-200 space-y-2.5 rounded-none">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-500">Nominal Pengisian</span>
                    <span className="font-mono font-bold text-neutral-800">{formatPrice(pendingTopUpAmount || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-500">Metode Pembayaran</span>
                    <span className="font-sans font-bold text-indigo-600 uppercase text-[10px] bg-indigo-50 border border-indigo-100 px-2 py-0.5">
                      {selectedMethod === "qris" && "QRIS Instan"}
                      {selectedMethod === "va" && `Virtual Account (${selectedBank})`}
                      {selectedMethod === "bank_transfer" && `Bank Transfer (${selectedBank})`}
                      {selectedMethod === "bank_digital" && `Bank Digital (${selectedBank})`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-500 flex items-center gap-1">
                      Biaya Layanan
                      <span className="text-[8px] bg-neutral-200 px-1 py-0.5 font-bold rounded-sm text-neutral-600 uppercase">0.7% Per Top-Up</span>
                    </span>
                    <span className="font-mono font-bold text-rose-600">{formatPrice(calculatedFee)}</span>
                  </div>
                  <div className="h-[1px] border-t border-neutral-300 border-dashed my-2" />
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-neutral-800">Total Tagihan</span>
                    <span className="font-mono font-extrabold text-sm text-indigo-700 bg-white border border-indigo-100 px-2.5 py-1">
                      {formatPrice((pendingTopUpAmount || 0) + calculatedFee)}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 border border-amber-200 text-[10px] text-amber-900 leading-tight flex items-start space-x-2">
                  <Coins className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    <strong>Skema sandbox otomatis berbayar:</strong> Biaya Layanan 0.7% ({formatPrice(calculatedFee)}) ditambahkan sebagai biaya transaksi penguji API real-time, sisa dana Anda akan langsung kami tambahkan secara penuh ke dompet VoraPay sebesar <strong>{formatPrice(pendingTopUpAmount || 0)}</strong>.
                  </p>
                </div>

                {/* Bottom Trigger Action bar */}
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={executeAutoTopUp}
                    disabled={isProcessing}
                    className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white font-mono py-3.5 text-xs font-bold uppercase tracking-wider transition-colors rounded-none disabled:opacity-50 text-center flex justify-center items-center gap-1.5 cursor-pointer"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>MEMPROSES TOP-UP...</span>
                      </>
                    ) : (
                      <span>BAYAR & ISI SALDO SEKARANG ⚡</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTopUpStep(3);
                    }}
                    disabled={isProcessing}
                    className="px-5 bg-white text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-300 font-mono py-3.5 text-xs uppercase font-bold transition-all cursor-pointer"
                  >
                    Kembali
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sandbox Transfer Money */}
          <div className="bg-white border border-[#e2e2e2] p-6 shadow-sm">
            <div className="pb-3 border-b border-[#e2e2e2] mb-4">
              <span className="text-[9px] font-mono tracking-[1px] text-[#7e7e7e] uppercase block">SINERGI SOSIAL</span>
              <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5">TRANSFER VoraPay VOUCHER</h3>
              <p className="text-xs text-[#555] font-light leading-relaxed">
                Bagikan berkah pangan! Transfer saldo VoraPay Anda ke sesama pengguna VoraCycle di seluruh Indonesia secara langsung.
              </p>
            </div>

            <form onSubmit={handleTransfer} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">Username Penerima</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">@</span>
                    <input
                      type="text"
                      required
                      value={transferTarget}
                      onChange={(e) => setTransferTarget(e.target.value)}
                      placeholder="contoh: rendi"
                      className="w-full bg-white border border-[#ccc] focus:border-indigo-600 pl-7 pr-3 py-2 outline-none text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">Jumlah Transfer (Rp)</label>
                  <input
                    type="number"
                    required
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="Minimal Rp 5.000"
                    className="w-full bg-white border border-[#ccc] focus:border-indigo-600 px-3 py-2 outline-none text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing || !transferAmount || !transferTarget}
                className="w-full bg-indigo-600 text-white hover:bg-indigo-700 font-mono py-2.5 text-xs font-bold uppercase tracking-wider transition-colors rounded-none disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <span>KIRIM SEKARANG</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Tarik Saldo / Cash Withdrawal */}
          <div className="bg-white border border-[#e2e2e2] p-6 shadow-sm mt-6">
            <div className="pb-3 border-b border-[#e2e2e2] mb-4">
              <span className="text-[9px] font-mono tracking-[1px] text-indigo-600 font-bold uppercase block">OTOMATIS LANGSUNG CAIR</span>
              <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5">TARIK SALDO (WITHDRAW)</h3>
              <p className="text-xs text-[#555] font-light leading-relaxed mt-1">
                Tarik saldo VoraPay Anda langsung ke rekening bank atau e-wallet pilihan Anda secara instan dan tanpa potongan biaya.
              </p>
            </div>

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">Metode Penarikan</label>
                  <select
                    value={withdrawMethod}
                    onChange={(e) => setWithdrawMethod(e.target.value)}
                    className="w-full bg-white border border-[#ccc] focus:border-indigo-600 px-3 py-2 outline-none text-xs font-mono font-bold"
                  >
                    <option value="BCA">BANK BCA</option>
                    <option value="MANDIRI">BANK MANDIRI</option>
                    <option value="BRI">BANK BRI</option>
                    <option value="BNI">BANK BNI</option>
                    <option value="BSI">BANK BSI</option>
                    <option value="BANK JATENG">BANK JATENG</option>
                    <option value="GOPAY">GOPAY (E-WALLET)</option>
                    <option value="OVO">OVO (E-WALLET)</option>
                    <option value="DANA">DANA (E-WALLET)</option>
                    <option value="SHOPEEPAY">SHOPEEPAY (E-WALLET)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">Jumlah Penarikan (Rp)</label>
                  <input
                    type="number"
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="Minimal Rp 10.000"
                    min="10000"
                    className="w-full bg-white border border-[#ccc] focus:border-indigo-600 px-3 py-2 outline-none text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">Nomor Rekening / No HP</label>
                  <input
                    type="text"
                    required
                    value={withdrawAccountNum}
                    onChange={(e) => setWithdrawAccountNum(e.target.value)}
                    placeholder="contoh: 8807081234567 / 0812..."
                    className="w-full bg-white border border-[#ccc] focus:border-indigo-600 px-3 py-2 outline-none text-xs font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">Nama Pemilik Rekening</label>
                  <input
                    type="text"
                    required
                    value={withdrawAccountName}
                    onChange={(e) => setWithdrawAccountName(e.target.value)}
                    placeholder="contoh: rendi"
                    className="w-full bg-white border border-[#ccc] focus:border-indigo-600 px-3 py-2 outline-none text-xs font-sans font-bold"
                  />
                </div>
              </div>

              <div className="p-3 bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-900 leading-tight flex items-start space-x-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Penarikan Otomatis Realtime:</strong> Dana ditarik secara instan ke rekening Anda tanpa biaya transfer (Rp 0). Keamanan transaksi dilindungi oleh enkripsi standard VoraPay.
                </p>
              </div>

              <button
                type="submit"
                disabled={isWithdrawing || !withdrawAmount || !withdrawAccountNum || !withdrawAccountName}
                className="w-full bg-indigo-600 text-white hover:bg-indigo-700 font-mono py-3 text-xs font-bold uppercase tracking-wider transition-colors rounded-none disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
              >
                {isWithdrawing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>MEMPROSES PENARIKAN INSTAN...</span>
                  </>
                ) : (
                  <>
                    <span>TARIK SALDO SEKARANG 🏧</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Statements / Historic transaction logs */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#e2e2e2] p-6 shadow-sm flex flex-col justify-between h-full min-h-[400px]">
            <div>
              <div className="pb-3 border-b border-[#e2e2e2] mb-4 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono tracking-[1px] text-[#7e7e7e] uppercase block">RIWAYAT TRANSAKSI</span>
                  <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5 text-left">MUTASI REKENING</h3>
                </div>
                <History className="w-5 h-5 text-indigo-500" />
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {transactions.length === 0 ? (
                  <p className="text-center text-xs text-[#7e7e7e] font-mono py-12">Belum ada transaksi di VoraPay Wallet Anda.</p>
                ) : (
                  transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3 bg-neutral-50 hover:bg-neutral-100/70 border border-[#e2e2e2] transition-colors flex justify-between items-center"
                    >
                      <div className="space-y-1.5 min-w-0 pr-2">
                        <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 border ${
                          tx.type === "topup"
                            ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                            : tx.type === "transfer"
                            ? "bg-blue-50 border-blue-300 text-blue-700"
                            : tx.type === "withdraw"
                            ? "bg-amber-50 border-amber-300 text-amber-700"
                            : "bg-red-50 border-red-300 text-red-700"
                        } uppercase`}>
                          {tx.type === "topup" ? "TOP UP" : tx.type === "transfer" ? "TRANSFER" : tx.type === "withdraw" ? "TARIK TUNAI" : "BELANJA"}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-slate-800 truncate uppercase mt-1">{tx.description}</p>
                          <span className="text-[9px] font-mono text-slate-500 block">{tx.timestamp}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`text-sm font-mono font-black ${
                          tx.type === "topup" ? "text-emerald-600" : "text-rose-600"
                        }`}>
                          {tx.type === "topup" ? "+" : "-"}{tx.amount.toLocaleString("id-ID")}
                        </span>
                        <span className="text-[8.5px] text-[#2c3e50]/70 font-bold block bg-neutral-200/50 px-1 py-0.5 mt-1 border border-neutral-300/30">
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#e2e2e2] mt-6 flex items-center space-x-2.5 text-[10px] font-mono text-indigo-700 bg-indigo-50/20 p-3">
              <Landmark className="w-4 h-4 text-indigo-500 shrink-0" />
              <p className="leading-tight font-light">
                Seluruh dana terjamin aman oleh sistem sandbox VoraCycle dan dilindungi enkripsi standard perbankan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
