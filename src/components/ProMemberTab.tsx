import React, { useState, useEffect } from "react";
// @ts-ignore
import iotDeviceImage from "../assets/images/iot.png";
import { 
  Crown, 
  Cpu, 
  Activity, 
  Trash2, 
  CheckCircle, 
  ArrowRight, 
  Sparkles, 
  RotateCw, 
  Database,
  Camera, 
  Coins, 
  Plus, 
  ShoppingBag,
  Bell,
  Hammer,
  AlertTriangle,
  ShieldCheck,
  Landmark,
  Truck,
  Check,
  Thermometer,
  Droplets,
  Scale,
  RefreshCw,
  Info
} from "lucide-react";
import { logUserActivity } from "../lib/activity";
import { FridgeItem } from "../types";

interface ProMemberTabProps {
  user: {
    username: string;
    phone: string;
    address: string;
  } | null;
  points: number;
  setPoints: (p: number) => void;
  voraPayBalance: number;
  setVoraPayBalance: (b: number | ((prev: number) => number)) => void;
  fridgeItems: FridgeItem[];
  setFridgeItems: React.Dispatch<React.SetStateAction<FridgeItem[]>>;
  isMemberPro: boolean;
  setIsMemberPro: (p: boolean) => void;
}

interface VoraSproutOrder {
  id: string;
  username: string;
  address: string;
  timestamp: string;
  status: "Diproses" | "Dikemas" | "Kurir" | "Transit" | "Terpasang";
  price: number;
}

export default function ProMemberTab({
  user,
  points,
  setPoints,
  voraPayBalance,
  setVoraPayBalance,
  fridgeItems,
  setFridgeItems,
  isMemberPro,
  setIsMemberPro
}: ProMemberTabProps) {
  const usernameKey = user?.username || "Guest";

  // VoraSprout Status state: "not_purchased", "Diproses", "Dikemas", "Kurir", "Transit", "Terpasang"
  const [voraSproutStatus, setVoraSproutStatus] = useState<string>(() => {
    const saved = localStorage.getItem(`savebite_vorasprout_status_${usernameKey}`);
    return saved || "not_purchased";
  });

  // IoT telemetry states
  const [compostWeight, setCompostWeight] = useState<number>(() => {
    const saved = localStorage.getItem(`savebite_vs_weight_${usernameKey}`);
    return saved ? parseFloat(saved) : 4.2; // in kg
  });
  const [temp, setTemp] = useState<number>(54.2); // Celsius (Thermophilic phase)
  const [humidity, setHumidity] = useState<number>(58); // %
  const [compostProgress, setCompostProgress] = useState<number>(() => {
    const saved = localStorage.getItem(`savebite_vs_progress_${usernameKey}`);
    return saved ? parseInt(saved) : 45; // progress %
  });

  // Actuators
  const [stirrerActive, setStirrerActive] = useState<boolean>(true);
  const [fanActive, setFanActive] = useState<boolean>(true);
  const [heaterActive, setHeaterActive] = useState<boolean>(false);

  // Composter logs history
  const [composterLogs, setComposterLogs] = useState<string[]>(() => {
    const saved = localStorage.getItem(`savebite_vs_logs_${usernameKey}`);
    if (saved) return JSON.parse(saved);
    return [
      "Sistem IoT VoraSprout dihubungkan ke server cloud.",
      "Sensor kelembaban kalibrasi otomatis (58% RH - Optimal).",
      "Suhu termofilik stabil pada 54.2°C untuk mematikan patogen.",
      "Kipas aerasi otomatis menyala demi pasokan oksigen aerobik."
    ];
  });

  // AI Composting QC Scanner States
  const [qcImage, setQcImage] = useState<string | null>(null);
  const [qcIsScanning, setQcIsScanning] = useState<boolean>(false);
  const [qcResult, setQcResult] = useState<any | null>(null);

  // Camera & Custom Upload States
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraStreamSimulated, setCameraStreamSimulated] = useState<boolean>(false);
  const [uploadedImageSrc, setUploadedImageSrc] = useState<string | null>(null);
  const [customBahanName, setCustomBahanName] = useState<string>("");
  const [customBahanWeight, setCustomBahanWeight] = useState<number>(1.2);
  const [customBahanType, setCustomBahanType] = useState<string>("Bahan Organik Campuran");
  const [scanTab, setScanTab] = useState<"preset" | "camera" | "upload">("preset");
  
  // Custom Composting Process States
  const [isDecomposingActive, setIsDecomposingActive] = useState<boolean>(false);
  const [decompositionProgress, setDecompositionProgress] = useState<number>(0);
  const [liveTemp, setLiveTemp] = useState<number>(28.5);
  const [liveHumidity, setLiveHumidity] = useState<number>(75);
  const [currentMaterialProcessing, setCurrentMaterialProcessing] = useState<string>("");

  // Member Pro direct payment and subscription states
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [selectedMethod, setSelectedMethod] = useState<"direct" | "vorapay">("direct");
  const [directMethod, setDirectMethod] = useState<"qris" | "cc" | "bank">("qris");
  const [ccNumber, setCcNumber] = useState<string>("");
  const [ccExpiry, setCcExpiry] = useState<string>("");
  const [ccCvv, setCcCvv] = useState<string>("");
  const [bankName, setBankName] = useState<string>("BCA");

  // Claimable vouchers list
  const [claimableVouchers, setClaimableVouchers] = useState<any[]>([]);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string>("");

  const loadVouchers = () => {
    try {
      const stored = localStorage.getItem("savebite_users_list");
      if (stored && user?.username) {
        const usersList = JSON.parse(stored);
        const curr = usersList.find((u: any) => 
          u.username.toLowerCase() === user.username.toLowerCase() ||
          (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))
        );
        if (curr && curr.gifts) {
          const vouchers = curr.gifts.filter((g: any) => 
            typeof g === "object" && 
            g.name && g.name.toLowerCase().includes("voucher") && 
            g.status !== "digunakan"
          );
          setClaimableVouchers(vouchers);
        }
      }
    } catch (e) {
      console.error("Gagal memuat voucher:", e);
    }
  };

  useEffect(() => {
    if (showUpgradeModal) {
      loadVouchers();
    }
  }, [showUpgradeModal, user]);

  // Compost production history state
  const [compostHistory, setCompostHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem(`savebite_vs_history_${usernameKey}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  // Save history
  useEffect(() => {
    localStorage.setItem(`savebite_vs_history_${usernameKey}`, JSON.stringify(compostHistory));
  }, [compostHistory, usernameKey]);

  // QC Presets
  const qcPresets = [
    {
      id: "preset_veg",
      name: "Sisa Sayuran & Kulit Pisang",
      image: "https://images.unsplash.com/photo-1598512752271-33f913a5af13?auto=format&fit=crop&q=80&w=300",
      type: "Bahan Organik Hijau (Kaya Nitrogen)",
      grade: "A",
      suitability: "SANGAT COCOK & DIREKOMENDASIKAN",
      desc: "Kaya akan Nitrogen dan air. Sempurna untuk mempercepat dekomposisi biomassa dalam VoraSprout. Rasio karbon terhadap nitrogen sangat seimbang.",
      cnRatio: "20:1",
      pointsAward: 1,
      weightAdd: 0.6 // in kg
    },
    {
      id: "preset_egg",
      name: "Cangkang Telur & Ampas Kopi",
      image: "https://images.unsplash.com/photo-1582281224225-4172765be589?auto=format&fit=crop&q=80&w=300",
      type: "Bahan Organik Cokelat (Kaya Kalsium & Karbon)",
      grade: "A",
      suitability: "SANGAT COCOK & DIREKOMENDASIKAN",
      desc: "Cangkang telur menambahkan Kalsium alami untuk memperkuat sel pupuk kompos, sementara ampas kopi menambahkan keasaman seimbang dan nitrogen organik.",
      cnRatio: "25:1",
      pointsAward: 1,
      weightAdd: 0.4
    },
    {
      id: "preset_meat",
      name: "Sisa Daging Masakan (Keju & Lemak)",
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=300",
      type: "Bahan Kompleks Protein",
      grade: "C",
      suitability: "COCOK BERSYARAT (BATASI JUMLAH)",
      desc: "Bisa diolah namun batasi jumlahnya. Lemak dan protein tinggi membutuhkan waktu dekomposisi lebih lama dan dapat memicu bau berlebih jika sirkulasi udara kurang.",
      cnRatio: "12:1",
      pointsAward: 1,
      weightAdd: 0.3
    },
    {
      id: "preset_plastic",
      name: "Kantong Plastik & Kertas Mengkilat",
      image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=300",
      type: "Material Anorganik Non-Biodegradable",
      grade: "F",
      suitability: "DITOLAK SEPENUHNYA (BAHAYA ALAT)",
      desc: "Bahan plastik dan polimer sintetis tidak dapat diurai secara organik. Memasukkannya dapat merusak kipas aerasi, merusak heater, dan menyumbat agitator putar.",
      cnRatio: "0:0",
      pointsAward: 0,
      weightAdd: 0
    }
  ];

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(`savebite_vorasprout_status_${usernameKey}`, voraSproutStatus);
  }, [voraSproutStatus, usernameKey]);

  useEffect(() => {
    localStorage.setItem(`savebite_vs_weight_${usernameKey}`, compostWeight.toString());
  }, [compostWeight, usernameKey]);

  useEffect(() => {
    localStorage.setItem(`savebite_vs_progress_${usernameKey}`, compostProgress.toString());
  }, [compostProgress, usernameKey]);

  useEffect(() => {
    localStorage.setItem(`savebite_vs_logs_${usernameKey}`, JSON.stringify(composterLogs));
  }, [composterLogs, usernameKey]);

  const addLog = (msg: string) => {
    const timeStr = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " WIB";
    setComposterLogs(prev => [`${timeStr} - ${msg}`, ...prev].slice(0, 15));
  };
  // Process purchase of IoT VoraSprout Kit
  const handlePurchaseVoraSprout = (paymentMethod: "vorapay" | "points", bypassCheck: boolean = false) => {
    const costRupiah = 4899999;
    const costPoints = 25000;

    if (paymentMethod === "vorapay") {
      if (voraPayBalance < costRupiah) {
        alert("❌ Saldo VoraPay Anda tidak mencukupi untuk membeli IoT VoraSprout seharga Rp 4.899.999. Silakan lakukan Top Up di tab VoraPay terlebih dahulu.");
        return;
      }
      setVoraPayBalance(prev => prev - costRupiah);
      
      // Save VoraPay transaction record
      try {
        const txs = localStorage.getItem("savebite_vorapay_txs");
        const parsedTxs = txs ? JSON.parse(txs) : [];
        const newTx = {
          id: "tx_vs_" + Date.now(),
          type: "purchase",
          amount: costRupiah,
          description: "Pembelian Perangkat IoT VoraSprout Smart Composter Kit",
          timestamp: new Date().toLocaleString("id-ID") + " WIB",
          status: "Berhasil"
        };
        localStorage.setItem("savebite_vorapay_txs", JSON.stringify([newTx, ...parsedTxs]));
      } catch (err) {
        console.error("Gagal menyimpan transaksi VoraPay:", err);
      }
    } else {
      if (points < costPoints) {
        alert("❌ Poin Zero-Waste Anda tidak mencukupi untuk menukar IoT VoraSprout (Butuh 25.000 Poin).");
        return;
      }
      setPoints(points - costPoints);
    }

    // Initialize delivery order tracking in localStorage
    try {
      const ordersStr = localStorage.getItem("savebite_vorasprout_orders");
      const currentOrders: VoraSproutOrder[] = ordersStr ? JSON.parse(ordersStr) : [];
      
      const newOrder: VoraSproutOrder = {
        id: "vso_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        username: user?.username || "Guest",
        address: user?.address || "Yogyakarta, Indonesia",
        timestamp: new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID") + " WIB",
        status: "Diproses",
        price: costRupiah
      };

      localStorage.setItem("savebite_vorasprout_orders", JSON.stringify([newOrder, ...currentOrders]));
    } catch (e) {
      console.error("Gagal membuat pesanan VoraSprout:", e);
    }

    // Set status to Diproses (Package processing stage)
    setVoraSproutStatus("Diproses");
    
    // If they bought the IoT device directly without top 10, also unlock Pro Member
    if (bypassCheck) {
      setIsMemberPro(true);
      localStorage.setItem("savebite_member_pro", "true");
    }

    logUserActivity(
      usernameKey,
      "Order IoT VoraSprout",
      `Berhasil memesan unit IoT VoraSprout Smart Composter melalui pembayaran ${paymentMethod === "vorapay" ? "Saldo VoraPay Rp 4.899.999" : "25.000 Eco Poin"}.`
    );
    alert("🎉 Pembelian IoT VoraSprout Berhasil!\n\nPesanan Anda seharga Rp 4.899.999 telah terdaftar dan status Member Pro Anda telah diaktifkan secara otomatis. Tim logistik kami akan segera memproses pengiriman unit IoT VoraSprout ke rumah Anda.");
  };

  // Process Upgrade to Member Pro (Rp 120.000 per tahun)
  const handleUpgradeMemberPro = () => {
    setShowUpgradeModal(true);
  };

  const handleConfirmVoraPayUpgrade = () => {
    const selectedVoucher = claimableVouchers.find(v => v.id === selectedVoucherId);
    const voucherDiscount = selectedVoucher ? (Number(selectedVoucher.discountAmount) || 0) : 0;
    const originalCost = 120000;
    const finalCost = Math.max(0, originalCost - voucherDiscount);

    if (voraPayBalance < finalCost) {
      alert(`❌ Saldo VoraPay Anda tidak mencukupi untuk berlangganan Member Pro (Rp ${finalCost.toLocaleString("id-ID")}/tahun). Silakan pilih metode Pembayaran Langsung atau lakukan Top Up di tab VoraPay terlebih dahulu.`);
      return;
    }
    setVoraPayBalance(prev => prev - finalCost);
    setIsMemberPro(true);
    localStorage.setItem("savebite_member_pro", "true");
    
    // Save transaction record
    try {
      const txs = localStorage.getItem("savebite_vorapay_txs");
      const parsedTxs = txs ? JSON.parse(txs) : [];
      const newTx = {
        id: "tx_pro_" + Date.now(),
        type: "purchase",
        amount: finalCost,
        description: `Berlangganan Keanggotaan Member Pro (1 Tahun)${voucherDiscount > 0 ? ` - Potongan Voucher Rp ${voucherDiscount.toLocaleString("id-ID")}` : ""}`,
        timestamp: new Date().toLocaleString("id-ID") + " WIB",
        status: "Berhasil"
      };
      localStorage.setItem("savebite_vorapay_txs", JSON.stringify([newTx, ...parsedTxs]));
    } catch (e) {
      console.error("Gagal menyimpan transaksi VoraPay:", e);
    }

    // Mark voucher as used inside savebite_users_list if selected
    if (selectedVoucherId && user?.username) {
      try {
        const stored = localStorage.getItem("savebite_users_list");
        if (stored) {
          const usersList = JSON.parse(stored);
          const userIdx = usersList.findIndex((u: any) => 
            u.username.toLowerCase() === user.username.toLowerCase() ||
            (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))
          );
          if (userIdx !== -1) {
            const u = usersList[userIdx];
            const updatedGifts = u.gifts.map((g: any) => {
              if (typeof g === "object" && g.id === selectedVoucherId) {
                return {
                  ...g,
                  status: "digunakan",
                  usedAt: new Date().toLocaleString("id-ID") + " WIB"
                };
              }
              return g;
            });
            usersList[userIdx] = {
              ...u,
              gifts: updatedGifts
            };
            localStorage.setItem("savebite_users_list", JSON.stringify(usersList));
          }
        }
      } catch (e) {
        console.error("Gagal memperbarui status voucher terpakai:", e);
      }
    }

    logUserActivity(
      usernameKey,
      "Upgrade Member Pro",
      `Berhasil upgrade ke Member Pro dengan membayar Rp ${finalCost.toLocaleString("id-ID")}/tahun via VoraPay.${voucherDiscount > 0 ? ` (Menggunakan voucher Rp ${voucherDiscount.toLocaleString("id-ID")})` : ""}`
    );
    setSelectedVoucherId("");
    setShowUpgradeModal(false);
    alert(`👑 Selamat! Status keanggotaan Anda kini aktif sebagai Member Pro! Anda sekarang memiliki akses penuh ke IoT VoraSprout dan analisis AI premium.${voucherDiscount > 0 ? ` (Mendapatkan potongan voucher sebesar Rp ${voucherDiscount.toLocaleString("id-ID")})` : ""}`);
  };

  const handleConfirmDirectUpgrade = () => {
    const selectedVoucher = claimableVouchers.find(v => v.id === selectedVoucherId);
    const voucherDiscount = selectedVoucher ? (Number(selectedVoucher.discountAmount) || 0) : 0;
    const originalCost = 120000;
    const finalCost = Math.max(0, originalCost - voucherDiscount);

    setIsMemberPro(true);
    localStorage.setItem("savebite_member_pro", "true");

    let payDetails = "";
    if (directMethod === "qris") payDetails = "QRIS Mandiri Instant";
    else if (directMethod === "cc") payDetails = `Kartu Kredit (**** **** **** ${ccNumber ? ccNumber.slice(-4) : "8821"})`;
    else payDetails = `Transfer Bank ${bankName}`;

    // Mark voucher as used inside savebite_users_list if selected
    if (selectedVoucherId && user?.username) {
      try {
        const stored = localStorage.getItem("savebite_users_list");
        if (stored) {
          const usersList = JSON.parse(stored);
          const userIdx = usersList.findIndex((u: any) => 
            u.username.toLowerCase() === user.username.toLowerCase() ||
            (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))
          );
          if (userIdx !== -1) {
            const u = usersList[userIdx];
            const updatedGifts = u.gifts.map((g: any) => {
              if (typeof g === "object" && g.id === selectedVoucherId) {
                return {
                  ...g,
                  status: "digunakan",
                  usedAt: new Date().toLocaleString("id-ID") + " WIB"
                };
              }
              return g;
            });
            usersList[userIdx] = {
              ...u,
              gifts: updatedGifts
            };
            localStorage.setItem("savebite_users_list", JSON.stringify(usersList));
          }
        }
      } catch (e) {
        console.error("Gagal memperbarui status voucher terpakai:", e);
      }
    }

    logUserActivity(
      usernameKey,
      "Upgrade Member Pro (Langsung)",
      `Berhasil upgrade ke Member Pro dengan pembayaran langsung Rp ${finalCost.toLocaleString("id-ID")}/tahun via ${payDetails}.${voucherDiscount > 0 ? ` (Menggunakan voucher Rp ${voucherDiscount.toLocaleString("id-ID")})` : ""}`
    );
    setSelectedVoucherId("");
    setShowUpgradeModal(false);
    alert(`👑 Selamat! Pembayaran langsung sebesar Rp ${finalCost.toLocaleString("id-ID")} via ${payDetails} BERHASIL!${voucherDiscount > 0 ? ` (Mendapatkan potongan voucher sebesar Rp ${voucherDiscount.toLocaleString("id-ID")})` : ""}\n\nStatus keanggotaan Anda kini aktif sebagai Member Pro! Silakan akses seluruh fitur premium VoraCycle.`);
  };

  // Local shipping/delivery simulator for testing purposes
  const advanceShippingStep = () => {
    let nextStatus = "Diproses";
    if (voraSproutStatus === "Diproses") nextStatus = "Dikemas";
    else if (voraSproutStatus === "Dikemas") nextStatus = "Kurir";
    else if (voraSproutStatus === "Kurir") nextStatus = "Transit";
    else if (voraSproutStatus === "Transit") nextStatus = "Terpasang";

    setVoraSproutStatus(nextStatus);

    // Sync order state in global orders
    try {
      const ordersStr = localStorage.getItem("savebite_vorasprout_orders");
      if (ordersStr) {
        const orders: VoraSproutOrder[] = JSON.parse(ordersStr);
        const updated = orders.map(ord => {
          if (ord.username.toLowerCase() === usernameKey.toLowerCase() && ord.status !== "Terpasang") {
            return { ...ord, status: nextStatus as any };
          }
          return ord;
        });
        localStorage.setItem("savebite_vorasprout_orders", JSON.stringify(updated));
      }
    } catch (e) {
      console.warn(e);
    }

    logUserActivity(
      "Sistem Simulasi",
      "Tracking VoraSprout",
      `Status pengiriman IoT VoraSprout @${usernameKey} diperbarui ke: [${nextStatus}]`
    );

    if (nextStatus === "Terpasang") {
      addLog("Unit IoT VoraSprout berhasil diinstalasi dan terhubung.");
      alert("✨ Selamat! IoT VoraSprout Anda telah tiba, selesai dipasang di rumah, dan kini dashboard kontrol online Anda telah diaktifkan sepenuhnya!");
    } else {
      alert(`🚚 Simulasi Pengiriman: Status paket Anda diperbarui menjadi [${nextStatus.toUpperCase()}]`);
    }
  };

  // Perform AI scan simulation
  const startQcScan = (preset: typeof qcPresets[0]) => {
    setQcIsScanning(true);
    setQcImage(preset.image);
    setQcResult(null);

    setTimeout(() => {
      setQcIsScanning(false);
      setQcResult(preset);
      addLog(`AI Scan QC: Selesai menganalisis kelayakan "${preset.name}". Kelayakan: Grade ${preset.grade}`);
    }, 1500);
  };

  // Simulate Custom Scan from Camera/File
  const startCustomScan = (imageSrc: string, customName: string) => {
    setQcIsScanning(true);
    setQcImage(imageSrc);
    setQcResult(null);

    const nameToUse = customName.trim() || "Sisa Pangan Organik Campuran";
    
    let grade = "A";
    let type = "Bahan Organik Campuran (Kaya Nitrogen)";
    let cnRatio = "22:1";
    let suitability = "SANGAT LAYAK UNTUK DIOLAH";
    let desc = `Hasil analisis AI mengonfirmasi kandungan selulosa tinggi pada "${nameToUse}". Sangat ramah lingkungan untuk mikroba pengurai VoraSprout.`;
    let pointsAward = 1;
    let weightAdd = 1.2;

    const lower = nameToUse.toLowerCase();
    if (lower.includes("plastik") || lower.includes("kaca") || lower.includes("logam") || lower.includes("besi") || lower.includes("kaleng") || lower.includes("kabel")) {
      grade = "F";
      type = "Material Anorganik Non-Biodegradable";
      cnRatio = "0:0";
      suitability = "DITOLAK SEPENUHNYA (BAHAYA ALAT)";
      desc = "Perangkat mendeteksi material sintetis keras yang tidak dapat diurai. Berbahaya untuk pisau pencacah dan agitator VoraSprout.";
      pointsAward = 0;
      weightAdd = 0;
    } else if (lower.includes("daging") || lower.includes("susu") || lower.includes("keju") || lower.includes("tulang") || lower.includes("minyak") || lower.includes("lemak")) {
      grade = "C";
      type = "Bahan Kompleks Protein & Lemak";
      cnRatio = "14:1";
      suitability = "LAYAK DENGAN CATATAN (DIBATASI)";
      desc = "Kandungan lipid tinggi dapat memperlambat laju dekomposisi dan memicu bau jika sirkulasi udara anaerobik. Butuh sirkulasi aerasi intens.";
      pointsAward = 1;
      weightAdd = 0.8;
    }

    setTimeout(() => {
      setQcIsScanning(false);
      setQcResult({
        id: "custom_" + Date.now(),
        name: nameToUse,
        image: imageSrc,
        type,
        grade,
        suitability,
        desc,
        cnRatio,
        pointsAward,
        weightAdd
      });
      addLog(`AI Scan Custom: Selesai menganalisis kelayakan "${nameToUse}". Kelayakan: Grade ${grade}`);
    }, 1500);
  };

  // Run Composting Decomposition Cycle simulation
  const startIoTDecompositionCycle = (bahanName: string, addedWeight: number, addedPoints: number) => {
    if (compostWeight + addedWeight > 15.0) {
      alert("⚠️ Kapasitas VoraSprout penuh! Silakan panen pupuk kompos organik matang Anda terlebih dahulu sebelum memulai siklus dekomposisi baru.");
      return;
    }

    setIsDecomposingActive(true);
    setDecompositionProgress(0);
    setCurrentMaterialProcessing(bahanName);

    let currentPct = 0;
    const interval = setInterval(() => {
      currentPct += 10;
      setDecompositionProgress(currentPct);

      const simulatedTemp = parseFloat((30.0 + (currentPct / 100) * 31.5 + Math.random() * 2).toFixed(1));
      setLiveTemp(simulatedTemp);

      const simulatedHumidity = Math.max(50, Math.round(75 - (currentPct / 100) * 21 + Math.random() * 3));
      setLiveHumidity(simulatedHumidity);

      if (currentPct >= 100) {
        clearInterval(interval);
        setIsDecomposingActive(false);

        const outputYield = parseFloat((addedWeight * 0.75).toFixed(2));

        setCompostWeight(prev => parseFloat((prev + outputYield).toFixed(1)));
        setCompostProgress(prev => Math.min(100, prev + Math.floor(outputYield * 20)));
        setPoints(points + addedPoints);

        const newBatch = {
          id: "batch_" + Date.now(),
          timestamp: new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' }) + " WIB",
          name: bahanName,
          temp: simulatedTemp,
          humidity: simulatedHumidity,
          inputWeight: addedWeight,
          outputCompost: outputYield,
          pointsEarned: addedPoints
        };

        setCompostHistory(prev => [newBatch, ...prev]);

        // Write points update in user storage
        try {
          const usersList = localStorage.getItem("savebite_users_list");
          if (usersList) {
            const parsed = JSON.parse(usersList);
            const updated = parsed.map((u: any) => {
              if (u.username.toLowerCase() === usernameKey.toLowerCase()) {
                return { ...u, points: u.points + addedPoints };
              }
              return u;
            });
            localStorage.setItem("savebite_users_list", JSON.stringify(updated));
          }
        } catch (err) {
          console.warn(err);
        }

        addLog(`Siklus IoT Selesai: Bahan "${bahanName}" terurai menjadi ${outputYield} kg pupuk kompos matang.`);
        logUserActivity(
          usernameKey,
          "IoT VoraSprout Cycle",
          `Selesai memproses dekomposisi biomassa "${bahanName}". Sensor: ${simulatedTemp}°C, ${simulatedHumidity}% RH. Hasil: +${outputYield} kg pupuk.`
        );

        alert(`✨ Sukses Pengolahan Kompos IoT!\n\nProses dekomposisi selesai:\n🔥 Suhu Rata-rata: ${simulatedTemp}°C\n💧 Kelembaban Rata-rata: ${simulatedHumidity}% RH\n📦 Hasil Olahan Kompos: +${outputYield} kg Pupuk Kompos Matang!\n💰 Hadiah Eco Poin: +${addedPoints} Poin`);
        setQcResult(null);
        setQcImage(null);
      }
    }, 200);
  };

  // Apply organic material into composter via active cycle
  const executeCompostAdd = () => {
    if (!qcResult) return;
    if (qcResult.grade === "F") {
      alert("❌ Bahan anorganik tidak dapat dimasukkan ke composter!");
      return;
    }

    startIoTDecompositionCycle(qcResult.name, qcResult.weightAdd, qcResult.pointsAward);
  };

  // Harvest complete compost for rewards
  const harvestCompost = () => {
    if (compostProgress < 100) {
      alert(`⏳ Kompos belum matang sepenuhnya! Saat ini proses dekomposisi baru berjalan ${compostProgress}%. Aktifkan Stirrer Agitator dan Kipas Aerasi untuk mempercepat pembusukan aerobik.`);
      return;
    }

    const profit = Math.floor(compostWeight * 8000); // Rp 8.000 per kg pupuk matang!
    const bonusPoints = 1;

    setVoraPayBalance(prev => prev + profit);
    setPoints(points + bonusPoints);
    setCompostWeight(1.0); // Reset to base weight
    setCompostProgress(0);

    // Save transaction
    try {
      const txs = localStorage.getItem("savebite_vorapay_txs");
      const parsedTxs = txs ? JSON.parse(txs) : [];
      const newTx = {
        id: "tx_compost_" + Date.now(),
        type: "topup",
        amount: profit,
        description: `Penjualan Hasil Pupuk Kompos Matang VoraSprout`,
        timestamp: new Date().toLocaleString("id-ID") + " WIB",
        status: "Berhasil"
      };
      localStorage.setItem("savebite_vorapay_txs", JSON.stringify([newTx, ...parsedTxs]));
    } catch (e) {
      console.error(e);
    }

    addLog("Panen Raya pupuk kompos organik matang berstandar premium selesai.");
    logUserActivity(
      usernameKey,
      "Panen Kompos VoraSprout",
      `Berhasil memanen pupuk kompos premium berbobot tinggi. Hasil penjualan Rp ${profit.toLocaleString("id-ID")} dikreditkan ke saldo VoraPay!`
    );

    alert(`🌱 Panen Raya Pupuk Kompos Premium Berhasil!\n\nPupuk hasil olahan VoraSprout laku terjual ke mitra pertanian Yogyakarta!\n\n💰 Saldo VoraPay: +Rp ${profit.toLocaleString("id-ID")}\n⭐ Bonus Poin: +${bonusPoints} Poin Zero-Waste!`);
  };

  return (
    <div className="space-y-8 font-sans text-neutral-900" id="vorasprout-portal-container">
      {/* Tab Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-neutral-800 to-emerald-950 p-6 rounded-3xl text-white relative shadow-xl overflow-hidden border border-emerald-500/20">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute top-4 right-4 flex items-center space-x-1.5 bg-emerald-500/20 border border-emerald-400/30 px-3.5 py-1 rounded-full">
          <Crown className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-[10px] font-mono tracking-widest text-emerald-300 uppercase font-black">Smart IoT</span>
        </div>

        <div className="max-w-2xl space-y-2">
          <span className="text-[10px] font-mono tracking-[3px] text-emerald-400 uppercase font-bold block">REVOLUSI KOMPOS DIGITAL</span>
          <h2 className="text-3xl font-display font-black uppercase tracking-tight">IoT VoraSprout</h2>
          <p className="text-xs text-neutral-300 font-light leading-relaxed">
            Selamat datang di ekosistem **VoraSprout**. Sinergikan sisa bahan pangan dapur Anda dengan mesin komposter bioteknologi berbasis internet. Proses sisa makanan menjadi pupuk kompos premium berskala tinggi yang bernilai ekonomi.
          </p>
        </div>
      </div>

      {/* Case 1: They are actually NOT member pro yet */}
      {!isMemberPro ? (
        <div className="space-y-8 max-w-xl mx-auto animate-fadeIn">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto border border-amber-100 shadow-sm mb-2">
              <Crown className="w-6 h-6" />
            </div>
            <h3 className="font-display font-black text-2xl text-neutral-900 uppercase tracking-tight">Pilih Akses Keanggotaan Anda</h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Bergabunglah sebagai <strong>Member Pro</strong> untuk mengaktifkan modul kecerdasan buatan (AI) premium kami, resep AI tak terbatas, dan bersiaplah untuk mensinergikan dapur Anda dengan <strong>IoT VoraSprout Smart Composter Kit</strong>.
            </p>
          </div>

          <div className="max-w-md mx-auto">
            {/* Option 1: Paid Subscription Way */}
            <div className="bg-[#1c1c1c] text-white border border-neutral-800 p-8 rounded-3xl flex flex-col justify-between space-y-6 shadow-lg relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-amber-500 text-neutral-950 font-mono font-extrabold text-[8px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                REKOMENDASI
              </div>
              <div className="space-y-4">
                <span className="font-mono text-[9px] font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-1 uppercase rounded-full tracking-wider">Langganan Tahunan</span>
                <h4 className="font-display font-bold text-xl uppercase text-white">Member Pro Mandiri</h4>
                <div className="flex items-baseline space-x-1">
                  <span className="font-mono text-3xl font-black text-amber-400">Rp 120.000</span>
                  <span className="text-[10px] text-neutral-400">/ tahun</span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed font-light">
                  Dapatkan akses penuh secara instan ke dalam fitur <strong>Member Pro</strong>, analisis status limbah organik, serta pembuatan resep AI premium tak terbatas. Setelah berlangganan, Anda juga dapat membeli & mengintegrasikan unit komposter fisik IoT VoraSprout.
                </p>
                <div className="p-4 bg-neutral-900 rounded-xl font-mono text-[10px] text-neutral-400 space-y-1.5 border border-neutral-800">
                  <span className="font-bold text-neutral-200 block mb-1">Keuntungan Langganan:</span>
                  <p>✓ Akses AI Analitik Sampah Premium</p>
                  <p>✓ Resep AI tak terbatas</p>
                  <p>✓ Akses pembelian Unit Fisik IoT VoraSprout</p>
                  <p>✓ Voucher diskon eksklusif Mitra</p>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleUpgradeMemberPro}
                  className="w-full py-3.5 bg-amber-400 hover:bg-amber-500 text-neutral-950 font-display font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer text-center shadow-md font-extrabold"
                >
                  Langganan Sekarang (💳)
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Case 2: Member Pro is ACTIVE */
        <div className="space-y-8 animate-fadeIn">
          
          {/* Sub-case A: IoT Device not purchased yet */}
          {voraSproutStatus === "not_purchased" && (
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/40 border border-emerald-200 p-6 rounded-3xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-sm">
              {/* Product Photo Column */}
              <div className="md:col-span-4 rounded-2xl overflow-hidden border border-emerald-200 shadow-inner bg-white aspect-square relative flex items-center justify-center p-4">
                <img 
                  src={iotDeviceImage} 
                  alt="IoT VoraSprout Smart Composter" 
                  className="w-full h-full object-cover rounded-xl transition-transform hover:scale-105 duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-6 left-6 bg-emerald-600 text-white font-mono font-bold text-[8.5px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  HOT DEALS
                </div>
              </div>

              {/* Product Description Column */}
              <div className="md:col-span-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-emerald-500/20 rounded-lg text-emerald-700">
                    <Cpu className="w-4 h-4 shrink-0 animate-spin-slow" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase tracking-widest">Internet of Things Composter</span>
                </div>
                <h3 className="text-xl font-display font-black text-neutral-900 uppercase leading-tight">IoT VoraSprout Composter Kit</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Mesin daur ulang sampah sisa makanan berbasis IoT (Kapasitas 15 Liter). Dilengkapi dengan motor pengaduk biomassa (Agitator Stirrer) pintar, kipas pasokan aerasi udara aerobik, pemanas pemanas suhu termofilik, serta sensor kelembaban realtime. Menjamin sampah rumah tangga terurai menjadi pupuk kompos steril bebas bau dalam waktu singkat.
                </p>
                <div className="flex flex-wrap gap-2 text-xs font-semibold text-neutral-700 pt-1">
                  <span>💰 Harga Spesial: <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">Rp 4.899.999</span></span>
                </div>
              </div>
 
              {/* Purchase CTAs Column */}
              <div className="md:col-span-3 flex flex-col justify-center">
                <button
                  type="button"
                  onClick={() => handlePurchaseVoraSprout("vorapay")}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-display font-extrabold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer text-center"
                >
                  Beli via VoraPay (💳 Rp 4.899.999)
                </button>
              </div>
            </div>
          )}

          {/* Sub-case B: Delivery shipment is under way */}
          {voraSproutStatus !== "not_purchased" && voraSproutStatus !== "Terpasang" && (
            <div className="bg-white border border-neutral-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <div className="pb-4 border-b border-neutral-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-[9px] font-mono tracking-[1.5px] text-emerald-600 uppercase font-black block">LOKAL LOGISTIK INTEGRATED</span>
                  <h3 className="text-xl font-display font-black text-neutral-900 uppercase mt-0.5">Lacak Pengiriman VoraSprout</h3>
                  <p className="text-xs text-neutral-500 font-light mt-0.5">
                    Paket Anda sedang diurus dan diatur langsung oleh Owner VoraCycle hingga dipasang di rumah Anda.
                  </p>
                </div>
                <div className="bg-neutral-100 border border-neutral-200 px-4 py-2 rounded-xl text-right">
                  <span className="text-[9px] font-mono text-neutral-400 block">JASA EKSPEDISI</span>
                  <span className="text-xs font-mono font-bold text-neutral-800">VoraLogistik Express 🚚</span>
                </div>
              </div>

              {/* Package Details card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-neutral-50 p-5 rounded-2xl border border-neutral-150 font-sans text-xs">
                <div>
                  <span className="text-neutral-400 block uppercase text-[10px] font-mono">Penerima</span>
                  <span className="font-bold text-neutral-800 block mt-1">{user?.username}</span>
                  <span className="text-neutral-500 block mt-0.5">{user?.phone}</span>
                </div>
                <div>
                  <span className="text-neutral-400 block uppercase text-[10px] font-mono">Alamat Pengiriman</span>
                  <span className="font-bold text-neutral-800 block mt-1">{user?.address || "Alamat belum diatur"}</span>
                </div>
                <div>
                  <span className="text-neutral-400 block uppercase text-[10px] font-mono">Nomor Resi Pelacakan</span>
                  <span className="font-mono font-bold text-emerald-600 block mt-1">VRL-SPROUT-{(user?.username || "GUEST").toUpperCase()}-77</span>
                </div>
              </div>

              {/* Progress Tracking Timeline stepper */}
              <div className="relative py-4">
                <div className="absolute left-4 sm:left-1/2 top-4 bottom-4 w-1 bg-neutral-100 -translate-x-1/2 hidden sm:block" />

                <div className="space-y-8 relative">
                  {/* Step 1: Diproses */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="sm:w-1/2 text-left sm:text-right pr-0 sm:pr-8">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase">Pesanan Diterima</h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">Admin VoraCycle sedang memproses pesanan dan melakukan registrasi serial ID IoT Anda.</p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border z-10 ${voraSproutStatus !== "not_purchased" ? "bg-emerald-600 border-emerald-700 text-white" : "bg-neutral-100 border-neutral-200 text-neutral-400"}`}>
                      <Check className="w-4 h-4" />
                    </div>
                    <div className="sm:w-1/2 text-left pl-0 sm:pl-8">
                      <span className="text-[9px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full font-bold">SELESAI</span>
                    </div>
                  </div>

                  {/* Step 2: Dikemas */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="sm:w-1/2 text-left sm:text-right pr-0 sm:pr-8">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase">Perangkat Sedang Dikemas</h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">Alat VoraSprout sedang melalui Quality Control perakitan dan dikemas dengan pelindung antiguncang.</p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border z-10 ${["Dikemas", "Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? "bg-emerald-600 border-emerald-700 text-white animate-pulse" : "bg-white border-neutral-200 text-neutral-400"}`}>
                      {["Dikemas", "Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? <Check className="w-4 h-4" /> : <span className="text-xs font-bold font-mono">2</span>}
                    </div>
                    <div className="sm:w-1/2 text-left pl-0 sm:pl-8">
                      <span className={`text-[9px] font-mono px-2.5 py-0.5 rounded-full font-bold border ${["Dikemas", "Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-neutral-100 text-neutral-400 border-neutral-200"}`}>
                        {["Dikemas", "Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? "SELESAI" : "MENUNGGU"}
                      </span>
                    </div>
                  </div>

                  {/* Step 3: Kurir */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="sm:w-1/2 text-left sm:text-right pr-0 sm:pr-8">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase">Diserahkan ke Kurir</h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">Kurir logistik menjemput composter pintar dari hub perakitan VoraCycle Yogyakarta.</p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border z-10 ${["Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? "bg-emerald-600 border-emerald-700 text-white" : "bg-white border-neutral-200 text-neutral-400"}`}>
                      {["Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? <Check className="w-4 h-4" /> : <span className="text-xs font-bold font-mono">3</span>}
                    </div>
                    <div className="sm:w-1/2 text-left pl-0 sm:pl-8">
                      <span className={`text-[9px] font-mono px-2.5 py-0.5 rounded-full font-bold border ${["Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-neutral-100 text-neutral-400 border-neutral-200"}`}>
                        {["Kurir", "Transit", "Terpasang"].includes(voraSproutStatus) ? "SELESAI" : "MENUNGGU"}
                      </span>
                    </div>
                  </div>

                  {/* Step 4: Transit */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="sm:w-1/2 text-left sm:text-right pr-0 sm:pr-8">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase">Dalam Perjalanan</h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">Paket dalam armada logistik menuju alamat tujuan Anda untuk instalasi pemasangan.</p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border z-10 ${["Transit", "Terpasang"].includes(voraSproutStatus) ? "bg-emerald-600 border-emerald-700 text-white" : "bg-white border-neutral-200 text-neutral-400"}`}>
                      {["Transit", "Terpasang"].includes(voraSproutStatus) ? <Check className="w-4 h-4" /> : <span className="text-xs font-bold font-mono">4</span>}
                    </div>
                    <div className="sm:w-1/2 text-left pl-0 sm:pl-8">
                      <span className={`text-[9px] font-mono px-2.5 py-0.5 rounded-full font-bold border ${["Transit", "Terpasang"].includes(voraSproutStatus) ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-neutral-100 text-neutral-400 border-neutral-200"}`}>
                        {["Transit", "Terpasang"].includes(voraSproutStatus) ? "SELESAI" : "MENUNGGU"}
                      </span>
                    </div>
                  </div>

                  {/* Step 5: Terpasang */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="sm:w-1/2 text-left sm:text-right pr-0 sm:pr-8">
                      <h4 className="text-xs font-bold text-neutral-800 uppercase">Tiba & Terpasang</h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">Alat VoraSprout selesai dipasang di pekarangan Anda, terkoneksi Wi-Fi, dan siap digunakan!</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white border border-neutral-200 flex items-center justify-center shrink-0 z-10 text-neutral-400">
                      <span className="text-xs font-bold font-mono">5</span>
                    </div>
                    <div className="sm:w-1/2 text-left pl-0 sm:pl-8">
                      <span className="text-[9px] font-mono bg-neutral-100 text-neutral-400 border border-neutral-200 px-2.5 py-0.5 rounded-full font-bold">MENUNGGU</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dev Simulation Control Bar */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-start space-x-3 text-left">
                  <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-900 leading-normal">
                    <strong>Simulasi Logistik Interaktif:</strong> Anda dapat menunggu Owner mengupdate status di panel kontrol, atau klik tombol di samping untuk mensimulasikan langkah pengiriman instan secara mandiri demi kemudahan pengujian!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={advanceShippingStep}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-mono font-bold text-xs uppercase rounded-xl tracking-wider transition-colors shrink-0 cursor-pointer"
                >
                  Simulasikan Langkah Pengiriman ⏩
                </button>
              </div>
            </div>
          )}

          {/* Sub-case C: IoT VoraSprout dashboard is fully unlocked! */}
          {voraSproutStatus === "Terpasang" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
              
              {/* Left Column: AI Scan QC Panel for Organic Leftovers */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* AI Composter QC Scanner Module */}
                <div className="bg-white border border-neutral-200 p-6 rounded-3xl shadow-sm space-y-5">
                  <div className="pb-3 border-b border-neutral-150">
                    <span className="text-[9px] font-mono tracking-[1.5px] text-emerald-600 uppercase font-black block">🔬 ANALISIS DETEKSI AI</span>
                    <h3 className="text-lg font-display font-black text-neutral-900 uppercase mt-0.5">AI Scan & QC Kompos</h3>
                    <p className="text-xs text-neutral-500 font-light mt-1 leading-relaxed">
                      Pindai sisa makanan Anda menggunakan Kamera AI atau Unggah Foto untuk mendeteksi kandungan senyawa organik, saringan anorganik, dan rasio C/N kompos.
                    </p>
                  </div>

                  {/* Tab Selector */}
                  <div className="flex border border-neutral-200 p-1 rounded-xl bg-neutral-50 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => { setScanTab("preset"); setQcResult(null); }}
                      className={`flex-1 py-2 text-center rounded-lg transition-colors cursor-pointer ${scanTab === "preset" ? "bg-white text-emerald-700 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
                    >
                      Bahan Sampel
                    </button>
                    <button
                      type="button"
                      onClick={() => { setScanTab("camera"); setQcResult(null); setCameraActive(false); }}
                      className={`flex-1 py-2 text-center rounded-lg transition-colors cursor-pointer ${scanTab === "camera" ? "bg-white text-emerald-700 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
                    >
                      Kamera AI 📸
                    </button>
                    <button
                      type="button"
                      onClick={() => { setScanTab("upload"); setQcResult(null); }}
                      className={`flex-1 py-2 text-center rounded-lg transition-colors cursor-pointer ${scanTab === "upload" ? "bg-white text-emerald-700 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
                    >
                      Unggah Gambar 📤
                    </button>
                  </div>

                  {/* 1. Tab Preset */}
                  {scanTab === "preset" && (
                    <div className="space-y-3">
                      <label className="text-[10px] font-mono font-bold text-neutral-600 uppercase block">PILIH SAMPEL MASAKAN / SAMPAH UNTUK QC:</label>
                      <div className="grid grid-cols-2 gap-2">
                        {qcPresets.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => startQcScan(preset)}
                            disabled={qcIsScanning}
                            className="p-2 border border-neutral-200 hover:border-emerald-600 bg-neutral-50 hover:bg-emerald-50/20 text-left rounded-xl transition-all flex flex-col justify-between cursor-pointer group"
                          >
                            <div className="w-full aspect-[2/1] rounded-lg overflow-hidden mb-1.5 border border-neutral-200">
                              <img src={preset.image} alt={preset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            </div>
                            <div>
                              <span className="text-[10.5px] font-bold text-neutral-800 line-clamp-1">{preset.name}</span>
                              <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded mt-1 inline-block ${
                                preset.grade === "A" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                                preset.grade === "C" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-rose-50 text-rose-700 border border-rose-200"
                              }`}>
                                Grade {preset.grade}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. Tab Kamera AI */}
                  {scanTab === "camera" && (
                    <div className="space-y-3">
                      {!cameraActive ? (
                        <div className="p-6 border-2 border-dashed border-neutral-200 rounded-2xl text-center space-y-3 bg-neutral-50/50">
                          <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                            <Camera className="w-6 h-6 animate-pulse" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-neutral-700">Simulasikan Kamera VoraSprout AI</h4>
                            <p className="text-[10.5px] text-neutral-400 leading-normal max-w-xs mx-auto">
                              Gunakan modul kamera ponsel/perangkat Anda untuk memindai kondisi sisa makanan di dapur Anda secara langsung.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setCameraActive(true);
                              setCameraStreamSimulated(true);
                              addLog("Kamera AI: Mengaktifkan frame sensor kamera IoT...");
                            }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                          >
                            Hubungkan Kamera AI ⚡
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-neutral-700 flex flex-col justify-between p-3">
                            {/* Live streaming simulated UI */}
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05),transparent)] pointer-events-none" />
                            <div className="absolute top-3 left-3 bg-red-600 text-white font-mono font-bold text-[8px] px-2 py-0.5 rounded-full flex items-center space-x-1 uppercase animate-pulse">
                              <span className="w-1 h-1 rounded-full bg-white block" />
                              <span>LIVE STREAM SENSOR</span>
                            </div>
                            <span className="absolute top-3 right-3 text-[9px] font-mono text-emerald-400">RESOLUSI: FHD 1080P</span>
                            
                            {/* Camera overlay grids */}
                            <div className="absolute inset-4 border border-emerald-500/20 pointer-events-none flex items-center justify-center">
                              <div className="w-12 h-12 border-l border-t border-emerald-400 absolute top-0 left-0" />
                              <div className="w-12 h-12 border-r border-t border-emerald-400 absolute top-0 right-0" />
                              <div className="w-12 h-12 border-l border-b border-emerald-400 absolute bottom-0 left-0" />
                              <div className="w-12 h-12 border-r border-b border-emerald-400 absolute bottom-0 right-0" />
                              <div className="w-full h-0.5 bg-emerald-400/10 absolute animate-bounce" />
                            </div>

                            {/* Camera Viewport center helper */}
                            <div className="m-auto text-center space-y-1 z-10">
                              <span className="text-3xl">🥦🍎🍌</span>
                              <span className="text-[10px] font-mono text-neutral-400 block">Posisikan sisa makanan di dalam grid</span>
                            </div>

                            {/* Bottom instruction */}
                            <span className="text-[9px] font-mono text-emerald-400/80 text-center block w-full z-10">
                              Auto-focus: OK | Pencahayaan: Cukup (72%)
                            </span>
                          </div>

                          {/* Inputs for camera custom scan */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-mono font-bold text-neutral-600 uppercase block">NAMA SAMPAH MAKANAN YANG TERLIHAT:</label>
                            <input
                              type="text"
                              value={customBahanName}
                              onChange={(e) => setCustomBahanName(e.target.value)}
                              placeholder="Contoh: Kulit Mangga & Sisa Nasi Putih"
                              className="w-full p-2.5 border border-neutral-200 rounded-xl text-xs"
                            />
                            <div className="flex gap-4">
                              <div className="flex-1 space-y-1">
                                <label className="text-[9px] font-mono font-bold text-neutral-500 block">BERAT (KG):</label>
                                <input
                                  type="number"
                                  min="0.1"
                                  max="5"
                                  step="0.1"
                                  value={customBahanWeight}
                                  onChange={(e) => setCustomBahanWeight(parseFloat(e.target.value) || 1.0)}
                                  className="w-full p-2 border border-neutral-200 rounded-lg text-xs bg-white text-neutral-800"
                                />
                              </div>
                              <div className="flex-1 space-y-1">
                                <label className="text-[9px] font-mono font-bold text-neutral-500 block">GRADE PILIHAN:</label>
                                <select
                                  value={customBahanType}
                                  onChange={(e) => setCustomBahanType(e.target.value)}
                                  className="w-full p-2 border border-neutral-200 rounded-lg text-xs bg-white text-neutral-700"
                                >
                                  <option value="Sisa Sayuran & Buah">Organik Hijau (Grade A)</option>
                                  <option value="Sisa Lauk Daging Lemak">Lemak & Protein (Grade C)</option>
                                  <option value="Kantong Plastik / Bungkus">Anorganik (Grade F)</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const finalName = customBahanName.trim() || "Sisa Buah & Sayuran Segar";
                                let imgUrl = "https://images.unsplash.com/photo-1598512752271-33f913a5af13?auto=format&fit=crop&q=80&w=300";
                                if (customBahanType.includes("Daging")) imgUrl = "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=300";
                                if (customBahanType.includes("Plastik")) imgUrl = "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=300";

                                startCustomScan(imgUrl, finalName);
                                setCameraActive(false);
                              }}
                              disabled={qcIsScanning}
                              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                            >
                              <span>Ambil Foto & Analisis AI 📸</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCameraActive(false)}
                              className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. Tab Unggah Gambar */}
                  {scanTab === "upload" && (
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono font-bold text-neutral-600 uppercase block">UNGGAH DARI PENYIMPANAN ATAU DRAG:</label>
                        
                        <div className="border-2 border-dashed border-neutral-200 hover:border-emerald-500 rounded-2xl p-5 bg-neutral-50/50 hover:bg-emerald-50/5 text-center cursor-pointer transition-all relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                const file = e.target.files[0];
                                const url = URL.createObjectURL(file);
                                setUploadedImageSrc(url);
                                if (!customBahanName) {
                                  const nameClean = file.name.split(".")[0].replace(/[_-]/g, " ");
                                  setCustomBahanName(nameClean.charAt(0).toUpperCase() + nameClean.slice(1));
                                }
                                addLog(`Unggah Gambar: File sisa makanan "${file.name}" berhasil dimuat.`);
                              }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          {uploadedImageSrc ? (
                            <div className="flex flex-col items-center space-y-2">
                              <img src={uploadedImageSrc} alt="Preview" className="w-24 h-24 object-cover rounded-xl border border-neutral-200 shadow-sm mx-auto" />
                              <span className="text-[11px] text-neutral-600 font-bold">Gambar berhasil diunggah!</span>
                              <span className="text-[9px] text-neutral-400">Klik atau geser file lain untuk mengganti</span>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <span className="text-3xl block">📤</span>
                              <span className="text-xs font-bold text-neutral-700 block">Klik untuk pilih gambar sampah dapur</span>
                              <span className="text-[10px] text-neutral-400 block">Mendukung JPEG, PNG hingga kapasitas 10MB</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Custom input fields */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-mono font-bold text-neutral-600 uppercase block">DESKRIPSI / NAMA SISA MAKANAN:</label>
                        <input
                          type="text"
                          value={customBahanName}
                          onChange={(e) => setCustomBahanName(e.target.value)}
                          placeholder="Contoh: Potongan Sawi Layu & Daun Sup"
                          className="w-full p-2.5 border border-neutral-200 rounded-xl text-xs"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[9px] font-mono font-bold text-neutral-500 block mb-1">BERAT ESTIMASI (KG):</label>
                            <input
                              type="number"
                              min="0.1"
                              max="5"
                              step="0.1"
                              value={customBahanWeight}
                              onChange={(e) => setCustomBahanWeight(parseFloat(e.target.value) || 1.0)}
                              className="w-full p-2 border border-neutral-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono font-bold text-neutral-500 block mb-1">JENIS SISA MAKANAN:</label>
                            <select
                              value={customBahanType}
                              onChange={(e) => setCustomBahanType(e.target.value)}
                              className="w-full p-2 border border-neutral-200 rounded-lg text-xs bg-white text-neutral-700"
                            >
                              <option value="Organik Sayur">Sisa Buah & Sayuran (Hijau)</option>
                              <option value="Organik Lemak">Sisa Daging & Lemak (Cokelat)</option>
                              <option value="Anorganik">Bahan Plastik/Anorganik (Tolak)</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const finalImg = uploadedImageSrc || "https://images.unsplash.com/photo-1598512752271-33f913a5af13?auto=format&fit=crop&q=80&w=300";
                          const finalName = customBahanName.trim() || "Sampah Organik Unggahan";
                          startCustomScan(finalImg, finalName);
                        }}
                        disabled={qcIsScanning}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Analisis Kelayakan Kompos AI 🔬
                      </button>
                    </div>
                  )}

                  {/* Scanning State Loader */}
                  {qcIsScanning && (
                    <div className="p-6 border border-emerald-200 bg-emerald-50/20 rounded-2xl text-center space-y-3 animate-pulse">
                      <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-emerald-800 block">VoraSprout AI Sedang Memindai...</span>
                        <span className="text-[10px] text-emerald-600 block">Menghitung rasio serat, keasaman, nitrogen, dan kadar air bahan secara mendalam.</span>
                      </div>
                    </div>
                  )}

                  {/* Scanning Result Card */}
                  {qcResult && !qcIsScanning && (
                    <div className="p-5 border border-neutral-200 bg-neutral-50/50 rounded-2xl space-y-4 animate-fadeIn">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[9px] font-mono text-neutral-400 uppercase block">HASIL QC TERDETEKSI</span>
                          <h4 className="text-sm font-bold text-neutral-800 mt-0.5">{qcResult.name}</h4>
                        </div>
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-black text-sm border ${
                          qcResult.grade === "A" ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
                          qcResult.grade === "C" ? "bg-amber-50 border-amber-300 text-amber-700" : "bg-rose-50 border-rose-300 text-rose-700"
                        }`}>
                          {qcResult.grade}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-neutral-500">Kategori Nutrisi:</span>
                          <span className="font-bold text-neutral-700">{qcResult.type}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-neutral-500">Estimasi Rasio C/N:</span>
                          <span className="font-mono font-bold text-indigo-600">{qcResult.cnRatio}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-neutral-500">Rekomendasi Alat:</span>
                          <span className={`font-bold uppercase text-[9px] px-1.5 py-0.5 rounded ${
                            qcResult.grade === "A" ? "bg-emerald-100 text-emerald-800" :
                            qcResult.grade === "C" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"
                          }`}>{qcResult.suitability}</span>
                        </div>
                      </div>

                      <p className="text-[10.5px] text-neutral-600 leading-normal border-t border-neutral-200 pt-3 font-light">
                        {qcResult.desc}
                      </p>

                      {qcResult.grade !== "F" ? (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={executeCompostAdd}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-sm cursor-pointer"
                          >
                            <span>♻️ Masukkan & Mulai Pengolahan IoT</span>
                          </button>
                          <span className="text-[9px] font-mono text-center text-neutral-400 block uppercase">
                            Memicu sensor suhu, kelembaban, dan dekomposisi biomassa
                          </span>
                        </div>
                      ) : (
                        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-[10.5px] text-rose-800 flex items-start space-x-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <p><strong>QC DITOLAK:</strong> Material ini tidak aman dan dilarang keras dimasukkan karena berpotensi merusak composter.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>


              </div>

              {/* Right Column: IoT Telemetry, Diagrams & Actuators */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* 1. IoT Live Composter Visual Status */}
                <div className="bg-neutral-900 text-white rounded-3xl p-6 shadow-md overflow-hidden relative border border-neutral-800">
                  <div className="absolute top-4 left-4 flex items-center space-x-2 bg-emerald-600 text-white px-3 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold animate-pulse z-10">
                    <span className="w-1.5 h-1.5 rounded-full bg-white block" />
                    <span>VORASPROUT LIVE METRICS</span>
                  </div>

                  <span className="absolute top-4 right-4 text-[10px] font-mono text-neutral-400 uppercase z-10 hidden sm:inline">UNIT #VS-JOGJA-09</span>

                  {/* Composter Visual Chamber */}
                  <div className="relative w-full aspect-[16/9] bg-emerald-950/20 border border-neutral-800 rounded-2xl overflow-hidden mt-6 flex flex-col justify-between p-4 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:16px_16px]">
                    <div className="absolute inset-x-0 h-0.5 bg-emerald-500/10 pointer-events-none z-10 top-0 anim-scanline" />

                    {/* Compost Chamber filling graphic */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-900/40 via-emerald-800/10 to-transparent transition-all duration-500" style={{ height: `${(compostWeight / 15) * 100}%` }} />

                    {isDecomposingActive ? (
                      /* Active Decomposition IoT overlay */
                      <div className="absolute inset-0 bg-neutral-950/85 z-10 p-6 flex flex-col justify-between animate-fadeIn">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono tracking-wider text-emerald-400 font-bold uppercase animate-pulse flex items-center space-x-1.5">
                            <RefreshCw className="w-3 h-3 animate-spin text-emerald-400" />
                            <span>Proses Dekomposisi IoT VoraSprout Aktif...</span>
                          </span>
                          <span className="text-xs font-mono font-bold text-neutral-400">{decompositionProgress}%</span>
                        </div>

                        <div className="text-center space-y-2">
                          <span className="text-4xl animate-bounce inline-block">🔥⚡🔥</span>
                          <p className="text-xs text-white font-bold">Sedang Mengolah Sisa Makanan</p>
                          <p className="text-[11px] text-neutral-400 font-mono">"{currentMaterialProcessing}"</p>
                        </div>

                        <div className="space-y-2">
                          <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden border border-neutral-700">
                            <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${decompositionProgress}%` }} />
                          </div>
                          <div className="flex justify-between text-[8px] font-mono text-neutral-500">
                            <span>Suhu: {liveTemp}°C (Meningkat)</span>
                            <span>Kelembaban: {liveHumidity}% RH (Ekstraksi Air)</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 select-none z-0">
                        <div className="flex items-center space-x-6">
                          <div className="flex flex-col items-center">
                            <span className="text-4xl animate-bounce">🌱</span>
                            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase mt-1">Dekomposisi</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <span className={`text-4xl ${stirrerActive ? "animate-spin-slow" : "opacity-40"}`}>⚙️</span>
                            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase mt-1">Agitator</span>
                          </div>
                          <div className="flex flex-col items-center">
                            <span className={`text-4xl ${fanActive ? "animate-pulse" : "opacity-40"}`}>🌀</span>
                            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase mt-1">Aerator</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sensor stats info bottom right */}
                    <div className="absolute bottom-4 right-4 bg-zinc-950/90 border border-neutral-700/60 p-3 rounded-lg text-[9px] font-mono uppercase space-y-1.5 leading-tight text-right w-44 z-20">
                      <span className="text-emerald-400 font-bold block mb-0.5">📟 STATISTIK REAKTOR</span>
                      <div className="flex justify-between">
                        <span>Bobot Pupuk:</span>
                        <span className="font-bold text-white">{compostWeight.toFixed(1)} / 15 kg</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status Agitator:</span>
                        <span className={`font-bold ${stirrerActive ? "text-emerald-400" : "text-neutral-500"}`}>{stirrerActive ? "BERPUTAR" : "MATI"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Kipas Oksigen:</span>
                        <span className={`font-bold ${fanActive ? "text-emerald-400" : "text-neutral-500"}`}>{fanActive ? "NYALA" : "MATI"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pemanas Tambahan:</span>
                        <span className={`font-bold ${heaterActive ? "text-emerald-400" : "text-neutral-500"}`}>{heaterActive ? "NYALA" : "MATI"}</span>
                      </div>
                    </div>

                    {/* Live data label left */}
                    <div className="absolute bottom-4 left-4 font-mono text-[9px] uppercase text-neutral-400 space-y-0.5 leading-tight pointer-events-none z-10">
                      <div>Fase: Termofilik Aerob</div>
                      <div>Rasio Air: {isDecomposingActive ? liveHumidity : humidity}% RH (Stabil)</div>
                      <div>Suhu Chamber: {isDecomposingActive ? liveTemp : temp}°C</div>
                    </div>
                  </div>

                  {/* Stirrer and Fan switches */}
                  <div className="mt-5 grid grid-cols-3 gap-3 pt-4 border-t border-neutral-800 text-xs font-mono font-bold">
                    <button
                      type="button"
                      disabled={isDecomposingActive}
                      onClick={() => {
                        setStirrerActive(!stirrerActive);
                        addLog(`Perintah dikirim: Mengubah status Agitator Stirrer menjadi ${!stirrerActive ? "AKTIF" : "NONAKTIF"}`);
                      }}
                      className={`p-3 text-center transition-all cursor-pointer border ${isDecomposingActive ? "opacity-30 cursor-not-allowed" : ""} ${
                        stirrerActive ? "bg-emerald-600 text-white border-emerald-700" : "bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white"
                      }`}
                    >
                      Agitator: {stirrerActive ? "ON" : "OFF"}
                    </button>
                    
                    <button
                      type="button"
                      disabled={isDecomposingActive}
                      onClick={() => {
                        setFanActive(!fanActive);
                        addLog(`Perintah dikirim: Mengubah status Kipas Aerasi menjadi ${!fanActive ? "AKTIF" : "NONAKTIF"}`);
                      }}
                      className={`p-3 text-center transition-all cursor-pointer border ${isDecomposingActive ? "opacity-30 cursor-not-allowed" : ""} ${
                        fanActive ? "bg-emerald-600 text-white border-emerald-700" : "bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white"
                      }`}
                    >
                      Kipas: {fanActive ? "ON" : "OFF"}
                    </button>

                    <button
                      type="button"
                      disabled={isDecomposingActive}
                      onClick={() => {
                        setHeaterActive(!heaterActive);
                        const nextTemp = !heaterActive ? 62.1 : 52.4;
                        setTemp(nextTemp);
                        addLog(`Perintah dikirim: Mengubah status Pemanas Reaktor menjadi ${!heaterActive ? "AKTIF" : "NONAKTIF"}. Suhu beralih ke ${nextTemp}°C`);
                      }}
                      className={`p-3 text-center transition-all cursor-pointer border ${isDecomposingActive ? "opacity-30 cursor-not-allowed" : ""} ${
                        heaterActive ? "bg-emerald-600 text-white border-emerald-700" : "bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white"
                      }`}
                    >
                      Pemanas: {heaterActive ? "ON" : "OFF"}
                    </button>
                  </div>
                </div>

                {/* IoT Telemetry Data Indicators */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Digital Telemetry Indicators */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-3xl shadow-sm space-y-4">
                    <div className="pb-2 border-b border-neutral-150">
                      <span className="text-[9px] font-mono tracking-[1px] text-neutral-400 uppercase block">STATUS TELEMETRI SENSOR</span>
                      <h4 className="text-base font-display font-bold text-neutral-800 uppercase mt-0.5">Indikator Reaktor</h4>
                    </div>

                    <div className="space-y-3.5 font-mono text-xs">
                      {/* Weight progress */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-600">
                          <span>Kapasitas Tangki:</span>
                          <span className="font-bold text-neutral-800">{(compostWeight / 15 * 100).toFixed(0)}% ({compostWeight.toFixed(1)} / 15 kg)</span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <div className={`h-full ${compostWeight > 12.0 ? "bg-rose-500" : "bg-emerald-600"}`} style={{ width: `${(compostWeight / 15) * 100}%` }} />
                        </div>
                      </div>

                      {/* Humidity progress */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-600">
                          <span>Kelembaban Biomassa:</span>
                          <span className="font-bold text-neutral-800">{isDecomposingActive ? liveHumidity : humidity}% RH</span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${isDecomposingActive ? liveHumidity : humidity}%` }} />
                        </div>
                      </div>

                      {/* Temperature info */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-600">
                          <span>Suhu Reaktor Chamber:</span>
                          <span className="font-bold text-neutral-800">{isDecomposingActive ? liveTemp : temp}°C</span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500" style={{ width: `${Math.min(100, ((isDecomposingActive ? liveTemp : temp) / 80) * 100)}%` }} />
                        </div>
                      </div>

                      {/* Methane & CO2 */}
                      <div className="pt-2 border-t border-neutral-100 grid grid-cols-2 gap-2 text-[10px]">
                        <div>
                          <span className="text-neutral-400 block uppercase">Gas Metana (CH4)</span>
                          <span className="font-bold text-emerald-600 block mt-0.5">AMAN (0.02 ppm)</span>
                        </div>
                        <div>
                          <span className="text-neutral-400 block uppercase">Karbondioksida (CO2)</span>
                          <span className="font-bold text-indigo-600 block mt-0.5">320 ppm (OPTIMAL)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Realtime Composter Activity Logs */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-3xl shadow-sm flex flex-col justify-between min-h-[220px]">
                    <div>
                      <div className="pb-2 border-b border-neutral-150 mb-3 flex justify-between items-center">
                        <span className="text-[9px] font-mono tracking-[1px] text-neutral-400 uppercase">JURNAL DETEKSI ALAT VORASPROUT</span>
                        <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
                      </div>

                      <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                        {composterLogs.map((logLine, lIdx) => (
                          <div key={lIdx} className="text-[10px] font-mono text-neutral-500 leading-normal border-l border-emerald-250 pl-2">
                            {logLine}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 text-center border-t border-neutral-100 text-[10px] font-mono text-neutral-400 uppercase tracking-wider mt-3">
                      KONEKSI WI-FI: 🟢 TERHUBUNG CLOUD (YA)
                    </div>
                  </div>
                </div>
              </div>

              {/* Daftar Hasil Olahan Kompos Section (Full Width, spanning below the cols) */}
              <div className="lg:col-span-12 bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 mt-8 text-left">
                <div className="pb-3 border-b border-neutral-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[9px] font-mono tracking-[1px] text-emerald-600 uppercase font-bold block">📋 DATA OUTPUT PRODUKSI</span>
                    <h3 className="text-lg font-display font-black text-neutral-900 uppercase mt-0.5">Daftar Hasil Olahan Kompos</h3>
                    <p className="text-xs text-neutral-500 font-light mt-0.5">
                      Histori lengkap dekomposisi IoT VoraSprout, sensor suhu, kelembaban, dan pupuk organik matang yang dihasilkan setiap siklus pengolahan sisa makanan.
                    </p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-150 px-4 py-2 rounded-2xl text-right shrink-0">
                    <span className="text-[9px] font-mono text-emerald-600 block uppercase font-bold">TOTAL SIKLUS</span>
                    <span className="text-xs font-mono font-bold text-emerald-900">{compostHistory.length} Siklus Selesai</span>
                  </div>
                </div>

                {compostHistory.length === 0 ? (
                  <div className="p-8 text-center bg-neutral-50 rounded-2xl border border-neutral-150 space-y-2">
                    <span className="text-3xl">📭</span>
                    <h4 className="text-xs font-bold text-neutral-700">Belum Ada Riwayat Olahan Kompos</h4>
                    <p className="text-[11px] text-neutral-400 max-w-sm mx-auto">
                      Silakan lakukan pemindaian sisa makanan Anda menggunakan Kamera AI atau Unggah Foto di panel kiri untuk memulai proses dekomposisi pertama.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse font-sans text-xs">
                      <thead>
                        <tr className="border-b border-neutral-200 text-neutral-400 uppercase text-[9px] font-mono bg-neutral-50">
                          <th className="py-3 px-4 font-mono">BATCH / WAKTU</th>
                          <th className="py-3 px-4">BAHAN SISA MAKANAN</th>
                          <th className="py-3 px-4 text-center">SENSOR SUHU MAX</th>
                          <th className="py-3 px-4 text-center">KELEMBABAN RH</th>
                          <th className="py-3 px-4 text-right">BOBOT INPUT</th>
                          <th className="py-3 px-4 text-right text-emerald-600">HASIL PUPUK KOMPOS</th>
                          <th className="py-3 px-4 text-center text-amber-600 font-bold">ECO POIN</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {compostHistory.map((batch) => (
                          <tr key={batch.id} className="hover:bg-neutral-50/50 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-neutral-500 text-[10.5px]">
                              <div>{batch.id.replace("batch_", "#VS-B")}</div>
                              <div className="text-[9px] text-neutral-400 font-normal mt-0.5">{batch.timestamp}</div>
                            </td>
                            <td className="py-3.5 px-4 font-bold text-neutral-800">
                              {batch.name}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono">
                              <span className="inline-flex items-center space-x-1 font-bold text-orange-600">
                                <span>🔥 {batch.temp}°C</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono">
                              <span className="inline-flex items-center space-x-1 font-bold text-blue-600">
                                <span>💧 {batch.humidity}% RH</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-neutral-600">
                              {batch.inputWeight.toFixed(1)} kg
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600 bg-emerald-50/30">
                              🌱 +{batch.outputCompost.toFixed(2)} kg
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-600">
                              ⭐ +{batch.pointsEarned} Poin
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      {/* UPGRADE MEMBER PRO CHECKOUT MODAL */}
      {showUpgradeModal && (() => {
        const selectedVoucher = claimableVouchers.find(v => v.id === selectedVoucherId);
        const voucherDiscount = selectedVoucher ? (Number(selectedVoucher.discountAmount) || 0) : 0;
        const originalCost = 120000;
        const finalCost = Math.max(0, originalCost - voucherDiscount);

        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/70 backdrop-blur-md animate-fadeIn">
            <div className="bg-white text-neutral-900 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-neutral-100 flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="p-6 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <Crown className="w-5 h-5 text-amber-200 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-display font-black uppercase text-sm tracking-wide">Aktivasi Member Pro</h3>
                    <p className="text-[10px] text-amber-200 font-mono">Pilih Metode Pembayaran Langganan</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono uppercase tracking-wider block text-amber-200">TOTAL TAGIHAN</span>
                  <span className="text-lg font-mono font-black">Rp {finalCost.toLocaleString("id-ID")}</span>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-6 max-h-[60vh] bg-neutral-50">
                {/* Voucher Selection Section */}
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-900 font-sans font-bold text-xs uppercase tracking-wider">
                    <Coins className="w-4 h-4 text-amber-600 animate-pulse" />
                    <span>Gunakan Voucher Hasil Tukar Poin Eco</span>
                  </div>
                  {claimableVouchers.length === 0 ? (
                    <p className="text-[11px] text-amber-700 font-sans font-light leading-relaxed">
                      Anda tidak memiliki voucher diskon aktif saat ini. Tukarkan Eco Poin Anda di menu <strong>Papan Peringkat</strong> untuk mendapatkan voucher potongan biaya langganan!
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      <select
                        value={selectedVoucherId}
                        onChange={(e) => setSelectedVoucherId(e.target.value)}
                        className="w-full bg-white border border-amber-300 text-neutral-800 rounded-xl text-xs px-3 py-2.5 outline-none font-bold"
                      >
                        <option value="">-- PILIH VOUCHER UNTUK DIKLAIM --</option>
                        {claimableVouchers.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} (Potongan Rp {Number(v.discountAmount).toLocaleString("id-ID")}) - Kode: {v.code}
                          </option>
                        ))}
                      </select>
                      {voucherDiscount > 0 && (
                        <div className="flex justify-between items-center text-[11px] font-mono text-amber-800 font-bold px-1">
                          <span>Potongan Voucher:</span>
                          <span>-Rp {voucherDiscount.toLocaleString("id-ID")}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Step 1: Select Main Payment Method */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block">PILIH SALURAN PEMBAYARAN</span>
                <div className="grid grid-cols-2 gap-3">
                  {/* Direct Payment Option */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("direct")}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      selectedMethod === "direct"
                        ? "border-amber-500 bg-amber-50/50 shadow-sm"
                        : "border-neutral-200 bg-white hover:border-neutral-300"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-neutral-800">Pembayaran Langsung</span>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedMethod === "direct" ? "border-amber-500 bg-amber-500" : "border-neutral-300"}`}>
                        {selectedMethod === "direct" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                    <p className="text-[10px] text-neutral-500 mt-2 font-light">QRIS, Kartu Kredit, atau Transfer Virtual Account</p>
                    <span className="text-[10px] font-mono font-bold text-amber-600 mt-2 block">Instan & Direkomendasikan</span>
                  </button>

                  {/* VoraPay Wallet Option */}
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("vorapay")}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      selectedMethod === "vorapay"
                        ? "border-emerald-500 bg-emerald-50/30 shadow-sm"
                        : "border-neutral-200 bg-white hover:border-neutral-300"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-neutral-800">Saldo VoraPay</span>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedMethod === "vorapay" ? "border-emerald-500 bg-emerald-500" : "border-neutral-300"}`}>
                        {selectedMethod === "vorapay" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                    <p className="text-[10px] text-neutral-500 mt-2 font-light">Dipotong dari dompet digital VoraPay Anda</p>
                    <span className="text-[10px] font-mono font-bold text-emerald-600 mt-2 block">
                      Saldo: Rp {voraPayBalance.toLocaleString("id-ID")}
                    </span>
                  </button>
                </div>
              </div>

              {/* Suboptions for Direct Payment */}
              {selectedMethod === "direct" && (
                <div className="space-y-4 p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block">PILIH METODE METODE LANGSUNG</span>
                  
                  <div className="flex gap-2 border-b border-neutral-100 pb-3">
                    <button
                      type="button"
                      onClick={() => setDirectMethod("qris")}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase border transition-all cursor-pointer ${
                        directMethod === "qris" ? "bg-neutral-900 border-neutral-900 text-white" : "border-neutral-200 text-neutral-500 hover:bg-neutral-50"
                      }`}
                    >
                      QRIS / E-Wallet
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectMethod("cc")}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase border transition-all cursor-pointer ${
                        directMethod === "cc" ? "bg-neutral-900 border-neutral-900 text-white" : "border-neutral-200 text-neutral-500 hover:bg-neutral-50"
                      }`}
                    >
                      Kartu Kredit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectMethod("bank")}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase border transition-all cursor-pointer ${
                        directMethod === "bank" ? "bg-neutral-900 border-neutral-900 text-white" : "border-neutral-200 text-neutral-500 hover:bg-neutral-50"
                      }`}
                    >
                      Transfer VA
                    </button>
                  </div>

                  {/* QRIS Panel */}
                  {directMethod === "qris" && (
                    <div className="space-y-4 text-center py-2">
                      <p className="text-[11px] text-neutral-500 font-light">Scan Kode QRIS di bawah ini dengan aplikasi dompet digital Anda (GoPay, OVO, Dana, LinkAja, atau Mobile Banking).</p>
                      
                      {/* Premium Mock QR Code */}
                      <div className="w-40 h-40 mx-auto bg-neutral-100 border-2 border-dashed border-amber-300 p-2.5 rounded-2xl flex flex-col items-center justify-center relative group">
                        <div className="w-full h-full bg-white rounded-lg flex items-center justify-center p-1.5 shadow-sm">
                          {/* A neat styled representation of QR code */}
                          <div className="grid grid-cols-4 gap-1 w-full h-full p-1 opacity-80">
                            <div className="bg-neutral-900 rounded-sm border-2 border-white" />
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm border-2 border-white" />
                            
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-300 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm" />
                            
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-300 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm" />
                            
                            <div className="bg-neutral-900 rounded-sm border-2 border-white" />
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm" />
                            <div className="bg-neutral-900 rounded-sm border-2 border-white" />
                          </div>
                        </div>
                        <div className="absolute inset-0 bg-neutral-950/50 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                          <span className="text-[10px] font-mono text-white font-bold tracking-wider uppercase">MOCK QRIS ACTIVE</span>
                        </div>
                      </div>
                      <span className="text-[9px] font-mono uppercase bg-amber-50 text-amber-700 border border-amber-100 px-3 py-1 rounded-full font-bold">
                        ⚡ AUTO VERIFIKASI AKTIF
                      </span>
                    </div>
                  )}

                  {/* Credit Card Panel */}
                  {directMethod === "cc" && (
                    <div className="space-y-3 py-1">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-400 font-bold uppercase">Nomor Kartu Kredit</label>
                        <input
                          type="text"
                          placeholder="4111 2222 3333 4444"
                          maxLength={19}
                          value={ccNumber}
                          onChange={(e) => setCcNumber(e.target.value.replace(/[^\d ]/g, ""))}
                          className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-xl focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-neutral-400 font-bold uppercase">Masa Berlaku</label>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            maxLength={5}
                            value={ccExpiry}
                            onChange={(e) => setCcExpiry(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-xl focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-neutral-400 font-bold uppercase">CVV</label>
                          <input
                            type="password"
                            placeholder="***"
                            maxLength={3}
                            value={ccCvv}
                            onChange={(e) => setCcCvv(e.target.value.replace(/[^\d]/g, ""))}
                            className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-xl focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bank Transfer Panel */}
                  {directMethod === "bank" && (
                    <div className="space-y-3 py-1">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-400 font-bold uppercase">Pilih Bank Penerima</label>
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-xl focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none font-sans font-bold text-neutral-700 bg-white cursor-pointer"
                        >
                          <option value="BCA">Bank Central Asia (BCA)</option>
                          <option value="Mandiri">Bank Mandiri (Mandiri)</option>
                          <option value="BNI">Bank Negara Indonesia (BNI)</option>
                          <option value="BRI">Bank Rakyat Indonesia (BRI)</option>
                        </select>
                      </div>
                      <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/60 font-mono text-[10.5px] space-y-1 text-neutral-600">
                        <div className="flex justify-between font-bold text-neutral-800">
                          <span>Nomor Virtual Account:</span>
                          <span className="text-amber-700 select-all">88219000120000</span>
                        </div>
                        <p className="text-[9px] text-neutral-400 leading-relaxed pt-1 font-light">
                          Sistem mendeteksi transaksi secara real-time. Keanggotaan Member Pro langsung aktif setelah Anda mentransfer nominal yang sesuai.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* VoraPay Wallet Insufficiency Warning */}
              {selectedMethod === "vorapay" && voraPayBalance < finalCost && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-3 text-red-700">
                  <Info className="w-5 h-5 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold font-sans">Saldo VoraPay Tidak Mencukupi</h5>
                    <p className="text-[10px] leading-relaxed opacity-90 font-light">
                      Saldo Anda (Rp {voraPayBalance.toLocaleString("id-ID")}) kurang Rp {(finalCost - voraPayBalance).toLocaleString("id-ID")} untuk berlangganan. Silakan gunakan metode <strong>Pembayaran Langsung</strong> agar dapat langsung berlangganan tanpa top up.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-white border-t border-neutral-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="px-5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Batal
              </button>

              {selectedMethod === "direct" ? (
                <button
                  type="button"
                  onClick={handleConfirmDirectUpgrade}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 rounded-xl text-xs font-display font-extrabold uppercase tracking-widest shadow-md transition-all cursor-pointer"
                >
                  Bayar & Aktifkan Member Pro
                </button>
              ) : (
                <button
                  type="button"
                  disabled={voraPayBalance < finalCost}
                  onClick={handleConfirmVoraPayUpgrade}
                  className={`px-6 py-2.5 rounded-xl text-xs font-display font-extrabold uppercase tracking-widest shadow-md transition-all cursor-pointer ${
                    voraPayBalance < finalCost
                      ? "bg-neutral-200 text-neutral-400 cursor-not-allowed shadow-none"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                >
                  Konfirmasi Pembayaran VoraPay
                </button>
              )}
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
