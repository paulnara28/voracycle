import React, { useState, useEffect } from "react";
import { logUserActivity } from "../lib/activity";
import { chatWithVora } from "../lib/geminiClient";
import { 
  MessageSquare, 
  HelpCircle, 
  Shield, 
  PhoneCall, 
  Thermometer, 
  Wind, 
  FileText, 
  Search, 
  BookOpen, 
  X, 
  Check, 
  CheckSquare, 
  Sparkles, 
  Calendar, 
  Bookmark, 
  BookmarkCheck, 
  ThumbsUp, 
  AlertCircle,
  Send,
  Bot,
  RefreshCw
} from "lucide-react";

interface SavingTip {
  id: string;
  title: string;
  category: string;
  shortDesc: string;
  scientificReason: string;
  steps: string[];
  mythVsFact: {
    question: string;
    answer: "FAKTA!" | "MITOS!" | "MITOS (SANGAT BERBAHAYA)!";
    explanation: string;
  };
  author: string;
  difficulty: "MUDAH" | "SEDANG";
  timeRequired: string;
  popularity: string;
}

const EXTENDED_TIPS: SavingTip[] = [
  {
    id: "banana-ethylene",
    title: "Pisahkan Pisang Dari Buah Lain",
    category: "Buah",
    shortDesc: "Pisang menghasilkan gas kematangan alami tinggi yang mempercepat dekomposisi ekstrem buah lain di sekitarnya.",
    scientificReason: "Saat buah pisang matang, kelenjar selularnya melepaskan gas etilen (C2H4) tingkat tinggi ke udara bebas. Gas ini berfungsi sebagai hormon pematangan alami bagi buah klimakterik lainnya di sekitarnya.",
    steps: [
      "Bungkus bagian pangkal mahkota utama (crown) pisang secara rapi menggunakan plastik wrap kedap udara atau kertas aluminium foil.",
      "Selalu pisahkan jeruk nipis, apel, buah tomat, dan alpukat matang dari tandan pisang.",
      "Gunakan sifat ini sebagai taktik pintar: bila Anda memiliki alpukat mentah keras, gabungkan dalam wadah kertas tertutup bersama pisang selama 24 jam untuk mematangkannya dengan cepat."
    ],
    mythVsFact: {
      question: "Apakah memotong pisang dari tandan membuatnya bertahan lebih lama?",
      answer: "FAKTA!",
      explanation: "Memisahkan buah pisang secara individual lalu membungkus batangnya secara terpisah memperkecil pelepasan konsentrasi gas etilen ekstraselular sehingga dekomposisi sel melambat."
    },
    author: "Tim Pangan Instan VoraCycle",
    difficulty: "MUDAH",
    timeRequired: "1 - 2 Menit",
    popularity: "96% Pengguna Terbantu"
  },
  {
    id: "water-shock",
    title: "Shock Terapi Air Es Sayur Layu",
    category: "Sayuran",
    shortDesc: "Batang wortel, kangkung, bayam, brokoli, dan seledri lemas sebenarnya tidak busuk, melainkan hanya kekurangan sel turgor.",
    scientificReason: "Sel tumbuhan dilapisi dinding sel kaku dan memiliki membran semipermeabel yang menyusut saat dehidrasi. Proses perendaman air es bersuhu rendah memicu proses osmosis cepat yang mengembalikan tekanan turgor internal sel tumbuhan segar.",
    steps: [
      "Potong melintang tipis ujung pangkal bagian batang bawah sayuran (sekitar 0.5 cm) untuk membuka jaringan pipa kapiler.",
      "Siapkan wadah baskom lebar berisi air bersih sejuk, lalu tambahkan 5 - 10 balok es batu.",
      "Rendam seluruh batang dan daun sayuran ke dalam air es selama kurang lebih 15 s/d 30 menit.",
      "Tiriskan sayuran hingga kuyu airnya hilang, sayuran akan kembali renyah tegang seperti baru dipanen dari ladang."
    ],
    mythVsFact: {
      question: "Apakah sayuran yang sudah layu pertanda nutrisi gizinya telah hilang sepenuhnya?",
      answer: "MITOS!",
      explanation: "Layu hanyalah ekspresi hilangnya tekanan air seluler akibat penguapan transpirasi. Vitamin padat, serat pangan, dan mineral esensial di dalamnya tetap utuh selama belum muncul noda busuk hitam."
    },
    author: "Laboratorium Preservasi VoraCycle",
    difficulty: "MUDAH",
    timeRequired: "15 - 30 Menit",
    popularity: "99% Tingkat Keberhasilan"
  },
  {
    id: "bread-preservation",
    title: "Double-Shelfing Roti Tawar Berlebih",
    category: "Bahan Kering",
    shortDesc: "Kelembaban tropis tinggi di Indonesia membuat ragi roti cepat dihinggapi koloni kapang. Membekukannya adalah satu-satunya solusi aman.",
    scientificReason: "Spora kapang bersel tunggal (seperti Aspergillus) tumbuh subur di suhu hangat lembap (25°-30°C). Suhu beku ekstrim di bawah 0°C (Freezer) membekukan ikatan air aktif di sekitar roti, melumpuhkan total aktivitas hidup spora jamur tanpa memecah remah gluten.",
    steps: [
      "Hindari menaruh kemasan roti tawar di atas kulkas atau dekat kompor yang mengeluarkan radiasi panas konstan.",
      "Apabila roti tersisa banyak dan tidak akan habis dalam 3 hari ke depan, pisahkan per 2 lembar masuk ke plastik ziplock kedap udara.",
      "Masukkan bungkusan ke dalam kompartemen pembeku (freezer utama) kulkas Anda. Metode ini menjaga kesegaran roti hingga 3 bulan.",
      "Saat ingin dikonsumsi, tidak perlu menunggu cair. Cukup masukkan lembar roti beku langsung to toaster atau panci teflon kering selama 1.5 - 2 menit."
    ],
    mythVsFact: {
      question: "Apakah menaruh roti tawar di laci pendingin biasa (chiller) akan membuatnya lebih tahan lama?",
      answer: "MITOS (SANGAT BERBAHAYA)!",
      explanation: "Menaruh roti di rak kulkas biasa (bukan freezer) justru mempercepat kristalisasi kristal pati tepung roti (retrogradasi). Hal ini menyebabkan roti menjadi sangat kering, keras, hambar, dan justru mempercepat tumbuhnya jamur di titik kondensasi air."
    },
    author: "Ahli Kuliner Sehat VoraCycle",
    difficulty: "SEDANG",
    timeRequired: "2 - 5 Menit",
    popularity: "91% Mencegah Sampah Roti"
  },
  {
    id: "potato-onion",
    title: "Pemisahan Teritorial Kentang & Bawang",
    category: "Bahan Kering",
    shortDesc: "Gas sekresi kimiawi alami bawang bombay memicu mata kentang aktif melahirkan solanin racun.",
    scientificReason: "Bahan bawang merah and bawang bombay melepaskan kadar uap sulfur organik dan kelembaban spesifik ke sekitarnya. Jika disatukan dengan kentang, gas kentang akan terinduksi kelembaban mikro ini, memicu hormonal kentang bertunas sangat cepat.",
    steps: [
      "Simpan kentang di dalam wadah keranjang bambu terbuka, nampan anyaman berpori, atau kantong kertas cokelat berlubang.",
      "Tempatkan kentang di wilayah gelap sejuk (kolong dapur kering). Suhu kulkas dapat mengubah kandungan pati kentang menjadi gula berlebihan.",
      "Gantung bawang bombay di jaring terpisah berjarak minimal 1.5 meter dari kentang.",
      "Trik cerdas: letakkan satu buah apel matang dalam timbunan kentang Anda untuk menghambat keluarnya mata tunas."
    ],
    mythVsFact: {
      question: "Apakah kentang yang sudah bertunas hijau masih layak dimakan jika tunasnya dipotong?",
      answer: "MITOS (SANGAT BERBAHAYA)!",
      explanation: "Kentang yang berubah warna kehijauan dan bertunas memproduksi konsentrasi racun alami Glikoalkaloid Solanin tinggi. Racun ini tidak hilang walaupun direbus, dan bisa berakibat mual, diare, demam, bahkan pusing akut."
    },
    author: "Tim Ketahanan Pangan Nasional",
    difficulty: "MUDAH",
    timeRequired: "3 Menit Kerja",
    popularity: "94% Tingkatkan Keamanan"
  },
  {
    id: "strawberry-wash",
    title: "Cucian Larutan Cuka Sterilisasi Stroberi",
    category: "Buah",
    shortDesc: "Kelembaban terperangkap di bulu halus stroberi memicu pembusukan instan dalam semalam.",
    scientificReason: "Kandungan asam asetat encer (cuka dapur) bertindak sebagai bahan disinfektan ramah pangan yang mendegradasi dinding sel spora kapang kapiler mikro di buah stroberi tanpa menjalar ke kualitas rasa manis buah.",
    steps: [
      "Jangan memotong tangkai hijau stroberi terlebih dahulu untuk menjaga daging buah tetap tersegel dari air masukan.",
      "Siapkan larutan dengan rasio 3 gelas air bersih dingin dicampur 1 gelas cuka fermentasi putih biasa.",
      "Rendam seluruh stroberi ke dalam larutan asam lunak tersebut selama sekitar 5 menit.",
      "Bilas stroberi dengan air matang bersih dingin guna menyeka sisa larutan cuka, lalu tebarkan di atas handuk kertas hingga kering total.",
      "Simpan stroberi kering di wadah kertas berlubang masuk ke dalam kulkas utama."
    ],
    mythVsFact: {
      question: "Apakah semua buah beri direkomendasikan dicuci bersih begitu sampai di rumah?",
      answer: "MITOS!",
      explanation: "Mencuci buah tanpa mengeringkannya secara sempurna adalah tiket instan stroberi rusak akibat pembusukan kapang keesokan paginya. Cuci buah hanya sesaat menjelang makan, atau gunakan cairan cuka lalu keringkan total."
    },
    author: "Divisi Riset Organik VoraCycle",
    difficulty: "SEDANG",
    timeRequired: "10 Menit",
    popularity: "88% Buah Tahan Lebih Lama"
  },
  {
    id: "egg-storage",
    title: "Letak Presisi Kotak Telur Kulkas",
    category: "Dairy",
    shortDesc: "Ayunan pintu kulkas secara dinamis memicu perubahan suhu mikro yang menurunkan albumen telur.",
    scientificReason: "Fluktuasi suhu yang intens terjadi di pintu kulkas karena selalu terpapar udara luar ruangan saat dibuka. Albumen (putih telur) mengandung rantai molekul protein sensitif yang melonggar jika suhu bergejolak, membuat kuning telur gampang pecah.",
    steps: [
      "Keluarkan telur dari cetakan bundar bawaan yang menempel permanen di pintu kulkas.",
      "Gunakan karton kotak kemasan telur asli dari toko karena karton berpori membantu menyerap kelembaban berlebih.",
      "Tempatkan wadah telur di bagian belakang rak kulkas tengah atau bawah yang suhunya paling dingin dan stabil.",
      "Posisikan bagian telur yang berujung tumpul berada di atas, sebaliknya ujung runcing di bawah demi memosisikan kantong udara stabil di puncak telur.",
      "Jangan mencuci telur sebelum dimasukkan kulkas karena mengikis pelindung alami kutikula pelapis cangkang."
    ],
    mythVsFact: {
      question: "Apakah mencuci telur segar memakai sabun sebelum disimpan itu higienis?",
      answer: "MITOS!",
      explanation: "Mencuci telur justru mengupas kutikula lilin pelapis perlindungan steril cangkang telur. Hal ini memudahkan kuman Salmonella berpindah dari sisa kotoran di luar cangkang merembes masuk ke dalam isi telur."
    },
    author: "Dokter Hewan & Pangan VoraCycle",
    difficulty: "MUDAH",
    timeRequired: "2 Menit",
    popularity: "95% Menghindari Kelembaban"
  }
];

interface TipsTabProps {
  points: number;
  setPoints: React.Dispatch<React.SetStateAction<number>>;
  addPointsLog?: (action: string, pts: number, itemName: string) => void;
  user?: {
    username: string;
    phone: string;
    address: string;
    role?: "user" | "owner" | "mitra";
  } | null;
}

export default function TipsTab({ points, setPoints, addPointsLog, user }: TipsTabProps) {
  const [activeTabSub, setActiveTabSub] = useState<"edu" | "ai" | "owner">("edu");
  const [searchParam, setSearchParam] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [selectedTip, setSelectedTip] = useState<SavingTip | null>(null);
  
  // Storage for applied tip IDs
  const [appliedTips, setAppliedTips] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_applied_tips");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Storage for bookmarked tip IDs
  const [bookmarkedTips, setBookmarkedTips] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("savebite_bookmarked_tips");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // --- AI CHATBOT STATES ---
  const [aiMessages, setAiMessages] = useState<Array<{ sender: "user" | "bot"; text: string; time: string }>>([
    {
      sender: "bot",
      text: "Halo! Saya VoraBot, asisten edukasi pangan pintar VoraCycle. Tanyakan apa saja mengenai tips penyimpanan sayur/buah agar tahan lama, cara mengenali susu basi, resep kreatif dari sisa bahan makanan, hingga tips ramah lingkungan zero waste!",
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
    }
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // --- SUPPORT OWNER CHAT STATES ---
  const [supportMessages, setSupportMessages] = useState<Array<{ id: string; sender: string; recipient: string; text: string; timestamp: string; unread?: boolean }>>([]);
  const [supportInput, setSupportInput] = useState("");

  const usernameKey = user?.username || "Guest";

  // Sync Support Chat with localStorage & add polling
  const loadSupportChats = () => {
    try {
      const raw = localStorage.getItem("savebite_support_chats");
      const list = raw ? JSON.parse(raw) : [];
      // Filter chats involving current user
      const filtered = list.filter((m: any) => 
        (m.sender === usernameKey && m.recipient === "owner") ||
        (m.sender === "owner" && m.recipient === usernameKey)
      );
      setSupportMessages(filtered);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadSupportChats();
    const interval = setInterval(loadSupportChats, 3000); // Poll support replies every 3s
    return () => clearInterval(interval);
  }, [usernameKey]);

  useEffect(() => {
    localStorage.setItem("savebite_applied_tips", JSON.stringify(appliedTips));
  }, [appliedTips]);

  useEffect(() => {
    localStorage.setItem("savebite_bookmarked_tips", JSON.stringify(bookmarkedTips));
  }, [bookmarkedTips]);

  // Show auto-dismiss toast
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleApplyTip = (tip: SavingTip) => {
    if (appliedTips.includes(tip.id)) {
      triggerToast("Tip ini sudah diperbarui sebagai telah diterapkan hari ini.");
      return;
    }

    setAppliedTips(prev => [...prev, tip.id]);

    // Log user activity in real-time
    if (user) {
      logUserActivity(
        user.username,
        "Edukasi Makanan",
        `Menerapkan panduan edukasi pangan: "${tip.title}"`
      );
    }

    triggerToast(`🎉 Sukses! Anda berhasil menandai panduan "${tip.title}" sebagai telah dipraktikkan hari ini!`);
  };

  const handleToggleBookmark = (id: string, title: string) => {
    if (bookmarkedTips.includes(id)) {
      setBookmarkedTips(prev => prev.filter(item => item !== id));
      if (user) {
        logUserActivity(
          user.username,
          "Edukasi Makanan",
          `Menghapus panduan "${title}" dari daftar sematan.`
        );
      }
      triggerToast(`Buku panduan "${title}" dihapus dari daftar simpan.`);
    } else {
      setBookmarkedTips(prev => [...prev, id]);
      if (user) {
        logUserActivity(
          user.username,
          "Edukasi Makanan",
          `Menyimpan/menyematkan panduan "${title}" ke dalam buku tips.`
        );
      }
      triggerToast(`📌 Buku panduan "${title}" berhasil disematkan!`);
    }
  };

  // Log reading of detailed article in real-time
  useEffect(() => {
    if (selectedTip && user) {
      logUserActivity(
        user.username,
        "Edukasi Makanan",
        `Membaca ulasan detail edukasi pangan: "${selectedTip.title}"`
      );
    }
  }, [selectedTip, user]);

  // Handle sending AI message
  const handleSendAiMessage = async (textToSend?: string) => {
    const inputMsg = textToSend || aiInput;
    if (!inputMsg.trim()) return;

    const userTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
    const newMsg = { sender: "user" as const, text: inputMsg, time: userTime };
    setAiMessages(prev => [...prev, newMsg]);
    if (!textToSend) setAiInput("");
    setAiLoading(true);

    try {
      // Map existing messages to history format
      const historyToSend = aiMessages.map(m => ({
        role: m.sender === "user" ? "user" : "model",
        text: m.text
      }));

      const data = await chatWithVora(inputMsg, historyToSend);

      const botTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
      
      if (data && data.text) {
        setAiMessages(prev => [...prev, { sender: "bot", text: data.text, time: botTime }]);
      } else {
        setAiMessages(prev => [...prev, { sender: "bot", text: "Maaf, sistem AI VoraBot sedang sibuk. Silakan ajukan pertanyaan kembali beberapa saat lagi.", time: botTime }]);
      }
    } catch (e: any) {
      const botTime = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
      setAiMessages(prev => [...prev, { sender: "bot", text: `Gagal terhubung dengan server AI: ${e.message || "Silakan coba lagi"}`, time: botTime }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Handle sending message to Owner
  const handleSendSupportMessage = () => {
    if (!supportInput.trim()) return;

    const timestamp = new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
    const newMsg = {
      id: "msg_" + Date.now(),
      sender: usernameKey,
      recipient: "owner",
      text: supportInput.trim(),
      timestamp,
      unread: true
    };

    try {
      const raw = localStorage.getItem("savebite_support_chats");
      const list = raw ? JSON.parse(raw) : [];
      const updatedList = [...list, newMsg];
      localStorage.setItem("savebite_support_chats", JSON.stringify(updatedList));
      setSupportInput("");
      loadSupportChats();

      logUserActivity(
        usernameKey,
        "Live Chat Owner",
        `Mengirim pesan pertanyaan bantuan langsung kepada Owner: "${newMsg.text}"`
      );
    } catch (e) {
      console.error(e);
    }
  };

  // Filter items based on search word and category selector
  const filteredTips = EXTENDED_TIPS.filter(tip => {
    const matchesCategory = activeCategory === "Semua" || tip.category.toLowerCase().includes(activeCategory.toLowerCase()) || (activeCategory === "Kulkas" && tip.title.toLowerCase().includes("kulkas"));
    const matchesSearch = tip.title.toLowerCase().includes(searchParam.toLowerCase()) || 
                          tip.shortDesc.toLowerCase().includes(searchParam.toLowerCase()) ||
                          tip.scientificReason.toLowerCase().includes(searchParam.toLowerCase()) ||
                          tip.category.toLowerCase().includes(searchParam.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ["Semua", "Buah", "Sayuran", "Bahan Kering", "Dairy"];

  return (
    <div className="space-y-8 font-sans" id="tips-tab-container">
      
      {/* Toast Notification HUD */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 md:bottom-12 md:right-12 z-50 max-w-md bg-[#111111] border-l-4 border-emerald-500 text-white p-4 font-mono text-xs shadow-2xl flex items-start space-x-3 rounded-none animate-bounce">
          <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold uppercase text-white block">SISTEM INTEGRASI RECT</span>
            <p className="mt-1 font-sans font-light text-slate-300">{toastMessage}</p>
          </div>
          <button 
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white ml-auto"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header & Title Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 p-1 text-left">
        <div>
          <span className="text-[11px] font-mono tracking-[2px] text-emerald-600 font-black block mb-1 uppercase">
            PORTAL EDUKASI PANGAN & LAYANAN LIVE SUPPORT
          </span>
          <h2 className="text-3xl font-display font-extrabold text-black tracking-tight uppercase leading-none">
            Edukasi Mengenai Makanan
          </h2>
          <p className="text-xs text-[#bbbbbb] font-sans font-light mt-2 max-w-2xl leading-relaxed">
            Pahami tips praktis preservasi pangan organik, berdiskusi instan dengan asisten AI pintar VoraBot, atau hubungi admin platform (Admin) secara real-time untuk bantuan teknis penanganan sampah dapur.
          </p>
        </div>

        {/* Subnavigation Switcher */}
        <div className="flex bg-neutral-100 border border-neutral-200 p-1 rounded-2xl w-full md:w-auto self-stretch md:self-auto shrink-0 shadow-sm">
          <button
            onClick={() => setActiveTabSub("edu")}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              activeTabSub === "edu" ? "bg-white text-emerald-750 shadow-sm border border-neutral-200" : "text-neutral-500 hover:text-neutral-800"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Artikel Edukasi</span>
          </button>
          <button
            onClick={() => setActiveTabSub("ai")}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              activeTabSub === "ai" ? "bg-white text-emerald-750 shadow-sm border border-neutral-200" : "text-neutral-500 hover:text-neutral-800"
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI Chat VoraBot</span>
          </button>
          <button
            onClick={() => setActiveTabSub("owner")}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              activeTabSub === "owner" ? "bg-white text-emerald-750 shadow-sm border border-neutral-200" : "text-neutral-500 hover:text-neutral-800"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Hubungi Admin</span>
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE TAB VIEW */}
      {activeTabSub === "edu" && (
        <div className="space-y-6">
          {/* Filters & Navigation Control Suite */}
          <div className="bg-white border border-[#e2e2e2] p-4 flex flex-col md:flex-row gap-4 justify-between items-center select-none shadow-sm rounded-3xl">
            {/* Search Input Bar */}
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7e7e7e]" />
              <input
                type="text"
                placeholder="Cari kata kunci tips, bahan baku, sayur..."
                value={searchParam}
                onChange={(e) => setSearchParam(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-[#2e7d32] text-xs text-[#1a1a1a] py-3 pl-10 pr-4 font-sans outline-none transition-all rounded-2xl"
              />
              {searchParam && (
                <button 
                  onClick={() => setSearchParam("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7e7e7e] hover:text-[#2e7d32]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto w-full md:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-bold transition-all shrink-0 rounded-xl border ${
                    activeCategory === cat
                      ? "bg-emerald-600 text-white border-emerald-700"
                      : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Layout of Tips Articles */}
          {filteredTips.length === 0 ? (
            <div className="bg-white border border-[#e2e2e2] rounded-3xl p-12 text-center text-[#7e7e7e] font-light text-xs">
              <AlertCircle className="w-8 h-8 text-[#e22718] mx-auto mb-3" />
              <span>Tidak ditemukan ulasan preservasi dengan kata kunci &quot;{searchParam}&quot;. Silakan coba opsi lain.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTips.map((tip) => (
                <div 
                  key={tip.id} 
                  className="bg-white border border-neutral-200 hover:border-emerald-300 transition-all shadow-sm hover:shadow-md flex flex-col justify-between overflow-hidden group rounded-3xl text-left"
                >
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-mono font-bold uppercase bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 text-emerald-700">
                        {tip.category}
                      </span>
                      <div className="flex items-center space-x-1.5 text-[9px] font-mono text-neutral-400">
                        <span>⌛ {tip.timeRequired}</span>
                        <span>•</span>
                        <span>{tip.difficulty}</span>
                      </div>
                    </div>

                    <h3 className="text-base font-display font-black text-neutral-900 group-hover:text-emerald-700 transition-colors uppercase leading-snug">
                      {tip.title}
                    </h3>
                    
                    <p className="text-xs text-neutral-500 font-light line-clamp-3 leading-relaxed">
                      {tip.shortDesc}
                    </p>
                  </div>

                  <div className="px-5 py-4 bg-neutral-50/75 border-t border-neutral-100 flex justify-between items-center text-[11px] font-mono font-bold">
                    <button
                      onClick={() => setSelectedTip(tip)}
                      className="text-emerald-600 hover:text-emerald-800 transition-colors flex items-center space-x-1"
                    >
                      <span>BACA DETAIL EDUKASI</span>
                      <span>→</span>
                    </button>
                    
                    <button
                      onClick={() => handleToggleBookmark(tip.id, tip.title)}
                      className="text-neutral-400 hover:text-amber-500 transition-colors"
                      title="Sematkan panduan ini"
                    >
                      <Bookmark className={`w-4 h-4 ${bookmarkedTips.includes(tip.id) ? "fill-amber-400 text-amber-500" : ""}`} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTabSub === "ai" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
          {/* Panel Chatbot */}
          <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col h-[520px] justify-between">
            {/* Header chat */}
            <div className="pb-3 border-b border-neutral-100 flex items-center space-x-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                <Bot className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">Asisten AI VoraBot</h3>
                <span className="text-[10px] font-mono text-emerald-600 animate-pulse uppercase font-bold">● VoraBot Online & Siap Membantu</span>
              </div>
            </div>

            {/* Area Pesan */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
              {aiMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}>
                  <div className={`max-w-[85%] rounded-3xl p-4 text-xs leading-relaxed space-y-1 text-left ${
                    msg.sender === "user" 
                      ? "bg-emerald-600 text-white rounded-br-none" 
                      : "bg-neutral-50 border border-neutral-150 text-neutral-800 rounded-bl-none"
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span className={`block text-[8px] text-right font-mono font-bold mt-1 ${
                      msg.sender === "user" ? "text-emerald-200" : "text-neutral-400"
                    }`}>
                      {msg.time}
                    </span>
                  </div>
                </div>
              ))}

              {aiLoading && (
                <div className="flex justify-start">
                  <div className="bg-neutral-50 border border-neutral-150 rounded-3xl rounded-bl-none p-4 text-xs text-neutral-500 flex items-center space-x-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                    <span>VoraBot sedang merumuskan jawaban terbaik...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Pesan */}
            <div className="pt-3 border-t border-neutral-100 flex items-center space-x-3">
              <input
                type="text"
                disabled={aiLoading}
                placeholder="Tanyakan resep kreatif, cara cegah makanan basi, durasi simpan..."
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendAiMessage();
                }}
                className="flex-1 bg-neutral-50 border border-neutral-200 text-xs px-4 py-3 rounded-2xl outline-none focus:border-emerald-500 transition-all"
              />
              <button
                type="button"
                disabled={aiLoading || !aiInput.trim()}
                onClick={() => handleSendAiMessage()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white p-3 rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Panel Rekomendasi Pertanyaan */}
          <div className="lg:col-span-4 bg-neutral-50 border border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4 text-left">
            <h4 className="text-xs font-mono font-bold tracking-wider text-neutral-400 uppercase">💡 PRESET PERTANYAAN CEPAT</h4>
            <div className="grid grid-cols-1 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => handleSendAiMessage("Bagaimana cara menyimpan bawang bombay dan kentang agar tidak cepat bertunas?")}
                className="p-3 bg-white border border-neutral-200 rounded-2xl text-left hover:border-emerald-300 transition-all text-neutral-700 font-medium"
              >
                ❓ Cara menyimpan kentang & bawang bombay?
              </button>
              <button
                type="button"
                onClick={() => handleSendAiMessage("Apa tanda-tanda daging ayam mentah sudah busuk dan tidak layak dikonsumsi?")}
                className="p-3 bg-white border border-neutral-200 rounded-2xl text-left hover:border-emerald-300 transition-all text-neutral-700 font-medium"
              >
                ❓ Ciri ayam mentah sudah busuk?
              </button>
              <button
                type="button"
                onClick={() => handleSendAiMessage("Berikan ide resep masakan kreatif dari nasi sisa semalam dan telur!")}
                className="p-3 bg-white border border-neutral-200 rounded-2xl text-left hover:border-emerald-300 transition-all text-neutral-700 font-medium"
              >
                ❓ Ide resep olahan nasi sisa semalam?
              </button>
              <button
                type="button"
                onClick={() => handleSendAiMessage("Apa dampak buruk membuang sampah makanan terhadap emisi gas rumah kaca?")}
                className="p-3 bg-white border border-neutral-200 rounded-2xl text-left hover:border-emerald-300 transition-all text-neutral-700 font-medium"
              >
                ❓ Dampak sampah makanan ke lingkungan?
              </button>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl mt-4 text-[11px] text-emerald-800 leading-relaxed font-light">
              <span className="font-bold block uppercase mb-1">Eco Saving Insights</span>
              Setiap kali Anda menerapkan tips atau menyimpan makanan melalui AI, Anda berkontribusi mengurangi emisi karbon CO2 global. Mari jadi pahlawan pangan hijau!
            </div>
          </div>
        </div>
      )}

      {activeTabSub === "owner" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
          {/* Panel Chat Live Support */}
          <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col h-[520px] justify-between">
            {/* Header chat */}
            <div className="pb-3 border-b border-neutral-100 flex items-center space-x-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#e22718]/10 border border-[#e22718]/25 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-[#e22718]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">Hubungi Admin Platform</h3>
                <span className="text-[10px] font-mono text-[#e22718] font-bold uppercase">KIRIM PESAN LANGSUNG KEPADA ADMIN VORACYCLE</span>
              </div>
            </div>

            {/* Area Pesan */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
              {supportMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-2 p-8">
                  <span className="text-3xl">💬</span>
                  <h4 className="text-xs font-bold text-neutral-700">Belum Ada Riwayat Pesan</h4>
                  <p className="text-[11px] text-neutral-400 max-w-sm">
                    Kirimkan pesan pertama Anda kepada Admin VoraCycle. Pertanyaan mengenai akun, bantuan kemitraan, kendala pembayaran, atau ide sistem akan direspon langsung di sini.
                  </p>
                </div>
              ) : (
                supportMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === usernameKey ? "justify-end" : "justify-start"} animate-fadeIn`}>
                    <div className={`max-w-[85%] rounded-3xl p-4 text-xs leading-relaxed space-y-1 text-left ${
                      msg.sender === usernameKey 
                        ? "bg-zinc-900 text-white rounded-br-none" 
                        : "bg-amber-50 border border-amber-200 text-neutral-800 rounded-bl-none"
                    }`}>
                      <span className="text-[9px] font-mono uppercase font-bold block opacity-60">
                        {msg.sender === usernameKey ? "ANDA" : "ADMIN VORACYCLE"}
                      </span>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <span className={`block text-[8px] text-right font-mono font-bold mt-1 ${
                        msg.sender === usernameKey ? "text-neutral-400" : "text-neutral-500"
                      }`}>
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input Pesan */}
            <div className="pt-3 border-t border-neutral-100 flex items-center space-x-3">
              <input
                type="text"
                placeholder="Ketik pesan keluhan, ide kemitraan, atau pertanyaan kepada admin..."
                value={supportInput}
                onChange={(e) => setSupportInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendSupportMessage();
                }}
                className="flex-1 bg-neutral-50 border border-neutral-200 text-xs px-4 py-3 rounded-2xl outline-none focus:border-neutral-900 transition-all"
              />
              <button
                type="button"
                disabled={!supportInput.trim()}
                onClick={handleSendSupportMessage}
                className="bg-zinc-900 hover:bg-black text-white p-3 rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Panel Info & SLA */}
          <div className="lg:col-span-4 bg-neutral-50 border border-neutral-200 rounded-3xl p-6 shadow-sm space-y-4 text-left">
            <h4 className="text-xs font-mono font-bold tracking-wider text-neutral-400 uppercase">🛡️ SISTEM DUKUNGAN REALTIME</h4>
            <div className="space-y-4 text-xs leading-relaxed">
              <div className="p-3 bg-white border border-neutral-150 rounded-2xl space-y-1">
                <span className="font-bold text-neutral-800 block">Bagaimana Cara Kerjanya?</span>
                <p className="text-neutral-500 font-light text-[11px]">
                  Pesan Anda dikirimkan langsung ke dashboard admin secara instan. Ketika Admin memberikan tanggapan atau instruksi baru, balasan akan langsung muncul di panel obrolan ini secara dinamis.
                </p>
              </div>

              <div className="p-3 bg-white border border-neutral-150 rounded-2xl space-y-1">
                <span className="font-bold text-neutral-800 block">SLA Respon Pimpinan</span>
                <p className="text-neutral-500 font-light text-[11px]">
                  Admin memonitor pesan masuk dari seluruh pahlawan pangan 24 jam sehari secara berkala. Pastikan menyertakan keterangan yang lengkap agar keluhan dapat diatasi secepatnya.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL DETAILED ARTICLE SLIDE-OVER DRAWER (MODAL OVERLAY) */}
      {selectedTip && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 sm:p-6" id="article-detail-modal">
          {/* Backdrop blur element */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            onClick={() => setSelectedTip(null)}
          />

          {/* Drawer Wrapper */}
          <div className="relative bg-white border border-[#e2e2e2] w-full max-w-2xl max-h-[85vh] overflow-y-auto z-10 p-6 sm:p-8 rounded-3xl flex flex-col justify-between shadow-2xl text-left">
            
            {/* Header Area */}
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-[#e2e2e2] mb-6">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-mono bg-red-50 px-2 py-0.5 text-[#e22718] border border-red-100 font-bold uppercase rounded-md">
                    {selectedTip.category}
                  </span>
                  <span className="text-[10px] text-[#7e7e7e] font-mono">DURASI BACA: ~3 MENIT</span>
                </div>
                
                <button
                  onClick={() => setSelectedTip(null)}
                  className="p-1.5 border border-[#e2e2e2] hover:border-[#2e7d32] text-[#7e7e7e] hover:text-[#2e7d32] transition-colors bg-[#f5f5f5] rounded-xl"
                  aria-label="Tutup Artikel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Title Section */}
              <div className="space-y-3">
                <h3 className="text-xl sm:text-2xl font-display font-extrabold text-[#1a1a1a] uppercase tracking-tight leading-tight">
                  {selectedTip.title}
                </h3>
                
                <div className="flex items-center space-x-3 text-[10px] text-[#7e7e7e] font-mono">
                  <span>OLEH: {selectedTip.author.toUpperCase()}</span>
                  <span>•</span>
                  <span>POPULARITAS: {selectedTip.popularity}</span>
                </div>
              </div>

              {/* Scientific Background Segment */}
              <div className="mt-6 bg-[#2e7d32]/10 border-l-2 border-[#2e7d32] p-4 font-sans space-y-2 rounded-r-2xl">
                <span className="text-[10px] font-mono tracking-[1px] text-[#2e7d32] font-bold block uppercase">
                  LATAR BELAKANG ILMIAH PRESERVASI
                </span>
                <p className="text-xs text-[#333333] leading-relaxed font-light">
                  {selectedTip.scientificReason}
                </p>
              </div>

              {/* Step checklist section */}
              <div className="mt-6 space-y-3">
                <span className="text-[10px] font-mono tracking-[1px] text-[#1a1a1a] font-bold block uppercase flex items-center space-x-1.5">
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  <span>PROSEDUR TINDAKAN PRAKTIS (LANGKAH-LANGKAH):</span>
                </span>
                
                <ul className="grid grid-cols-1 gap-2.5">
                  {selectedTip.steps.map((step, sIdx) => (
                    <li 
                      key={sIdx} 
                      className="p-3 bg-[#f5f5f5] border border-[#e2e2e2] flex items-start space-x-3 text-xs font-light text-slate-700 leading-relaxed font-sans rounded-2xl"
                    >
                      <span className="w-5 h-5 rounded-lg bg-white border border-[#e2e2e2] text-[#e22718] font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {sIdx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Myth VS Fact Segment */}
              <div className="mt-8 bg-amber-50/50 border border-amber-200 p-4 font-mono text-xs text-[#555555] space-y-2 rounded-2xl">
                <div className="flex items-center space-x-2 text-amber-600">
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  <span className="font-bold uppercase text-[10px]">MITOS ATAU FAKTA DAPUR?</span>
                </div>

                <div className="font-sans">
                  <p className="text-[#1a1a1a] font-bold text-[13px] tracking-tight">
                    Q: &quot;{selectedTip.mythVsFact.question}&quot;
                  </p>
                  
                  <div className="mt-2.5 flex items-center space-x-2 font-mono">
                    <span className="bg-amber-100 border border-amber-300 text-amber-800 font-black px-2 py-0.5 text-[9px] uppercase tracking-wide rounded">
                      JAWABAN: {selectedTip.mythVsFact.answer}
                    </span>
                  </div>
                  
                  <p className="text-slate-700 font-light text-xs mt-2 leading-relaxed">
                    {selectedTip.mythVsFact.explanation}
                  </p>
                </div>
              </div>
            </div>

            {/* Sticky Actions row within modal */}
            <div className="mt-8 pt-4 border-t border-[#e2e2e2] flex flex-col sm:flex-row gap-3">
              {/* Terapkan Tips Actions */}
              <button
                type="button"
                disabled={appliedTips.includes(selectedTip.id)}
                onClick={() => {
                  handleApplyTip(selectedTip);
                }}
                className={`flex-1 py-4 text-xs font-display font-bold tracking-[1.5px] uppercase transition-all flex items-center justify-center space-x-2 rounded-2xl ${
                  appliedTips.includes(selectedTip.id)
                    ? "bg-emerald-50 border border-emerald-100 text-[#2e7d32] cursor-not-allowed"
                    : "bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-[#2e7d32]"
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>
                  {appliedTips.includes(selectedTip.id) 
                    ? "TELAH DIAPLIKASIKAN HARI INI" 
                    : "SAYA INGIN MENERAPKAN TIPS INI SEKARANG"
                  }
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleBookmark(selectedTip.id, selectedTip.title)}
                className="px-6 py-4 border border-[#e2e2e2] hover:border-[#2e7d32] text-[#555555] hover:text-[#2e7d32] transition-colors text-xs font-display font-medium tracking-[1px] uppercase flex items-center justify-center space-x-1.5 rounded-2xl"
              >
                {bookmarkedTips.includes(selectedTip.id) ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                    <span>HAPUS PENANDA</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>SIMPAN PANDUAN</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
