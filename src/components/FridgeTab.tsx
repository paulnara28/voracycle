import { useState, Dispatch, SetStateAction, FormEvent } from "react";
import { FridgeItem, PointLog } from "../types";
import { Plus, Trash2, Filter, Sparkles, TrendingDown, HelpCircle, ShieldAlert, Camera, Calendar, BookOpen, Heart, Award, ShieldCheck, Wallet, Search } from "lucide-react";
import { triggerAlert } from "../lib/activity";

interface FridgeTabProps {
  items: FridgeItem[];
  setItems: Dispatch<SetStateAction<FridgeItem[]>>;
  pointLogs: PointLog[];
  setActiveTab?: (tabId: string) => void;
  rescuedItems: {
    id: string;
    name: string;
    quantity: string;
    category: string;
    rescuedAt: string;
    estimatedSavings: number;
  }[];
  setRescuedItems: Dispatch<SetStateAction<{
    id: string;
    name: string;
    quantity: string;
    category: string;
    rescuedAt: string;
    estimatedSavings: number;
  }[]>>;
}

export default function FridgeTab({ 
  items, 
  setItems, 
  pointLogs, 
  setActiveTab,
  rescuedItems,
  setRescuedItems
}: FridgeTabProps) {
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Calculate estimated savings by category
  const getSavingsByCategory = (category: string): number => {
    switch (category.toLowerCase()) {
      case "sayuran": return 10000;
      case "daging": return 25000;
      case "dairy": return 18000;
      case "karbohidrat": return 12000;
      case "bumbu": return 5000;
      default: return 10000;
    }
  };

  // Form states for manual additive
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSavingsLog, setShowSavingsLog] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Sayuran");
  const [newItemExpiry, setNewItemExpiry] = useState("3");

  const categories = ["ALL", "SAYURAN", "DAGING", "DAIRY", "BUMBU", "KARBOHIDRAT"];

  const handleManualAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemQty.trim()) return;

    const days = parseInt(newItemExpiry) || 3;
    const addedItem: FridgeItem = {
      id: "f_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9),
      name: newItemName,
      quantity: newItemQty,
      category: newItemCategory,
      expiryDays: days,
      addedAt: new Date().toISOString().split("T")[0]
    };

    setItems(prev => [addedItem, ...prev]);
    triggerAlert(`Bahan pangan "${newItemName}" berhasil dimasukkan ke kulkas digital!`, "success");
    
    // Clear form
    setNewItemName("");
    setNewItemQty("");
    setShowAddForm(false);
  };

  const handleDeleteItem = (id: string) => {
    const itemToRescue = items.find(f => f.id === id);
    if (itemToRescue) {
      const savingsCost = getSavingsByCategory(itemToRescue.category);
      const newRescue = {
        id: "res_" + Date.now(),
        name: itemToRescue.name,
        quantity: itemToRescue.quantity,
        category: itemToRescue.category,
        rescuedAt: new Date().toLocaleDateString("id-ID"),
        estimatedSavings: savingsCost
      };
      const updatedList = [newRescue, ...rescuedItems];
      setRescuedItems(updatedList);
      localStorage.setItem("savebite_rescued_items_list", JSON.stringify(updatedList));
      triggerAlert(`Berhasil memasak/menyelamatkan "${itemToRescue.name}". Anda menghemat ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(savingsCost)}!`, "success");
    }
    setItems(prev => prev.filter(f => f.id !== id));
  };

  const getStatusColorClass = (days: number) => {
    if (days <= 1) return {
      text: "text-[#e22718]",
      border: "border-[#e22718]/40",
      bg: "bg-[#e22718]/10",
      bar: "bg-[#e22718]"
    };
    if (days <= 3) return {
      text: "text-amber-600",
      border: "border-amber-500/40",
      bg: "bg-amber-500/10",
      bar: "bg-amber-500"
    };
    return {
      text: "text-[#2e7d32]",
      border: "border-[#2e7d32]/30",
      bg: "bg-[#2e7d32]/10",
      bar: "bg-[#2e7d32]"
    };
  };

  // Filter lists based on selected tag and search query
  const filteredItems = items.filter(item => {
    const matchesCategory = filterCategory === "ALL" || item.category.toUpperCase() === filterCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate real metrics from actual rescued items list
  const totalSavedCount = rescuedItems.length;
  const totalRupiahSaved = rescuedItems.reduce((acc, curr) => acc + (curr.estimatedSavings || 10000), 0);
  const carbonCO2Saved = totalSavedCount === 0 ? "0" : (totalSavedCount * 1.8).toFixed(1);

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="space-y-8" id="fridge-tab-container">
      
      {/* Overview Analytics Banner (Premium M-Performance Dashboard panel) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-sans">
        {/* Total inventory */}
        <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl flex flex-col justify-between shadow-sm transition-all hover:shadow">
          <span className="text-[10px] font-mono tracking-[1.5px] text-[#2e7d32] font-bold uppercase">ISI KULKAS AKTIF</span>
          <div className="mt-4">
            <span className="text-4xl font-display font-black text-[#1a1a1a] tracking-tight">{items.length}</span>
            <span className="text-xs text-neutral-500 font-sans font-light ml-2 uppercase">Bahan</span>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100/80 lg:max-xl:flex-col flex justify-between text-[11px] font-mono text-neutral-500">
            <span>Aman: {items.filter(i => i.expiryDays > 3).length} sayur/lauk</span>
            <span className="text-[#e22718] font-bold">Harus Masak: {items.filter(i => i.expiryDays <= 1).length}</span>
          </div>
        </div>

        {/* Total Rescue Count */}
        <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl flex flex-col justify-between shadow-sm transition-all hover:shadow">
          <span className="text-[10px] font-mono tracking-[1.5px] text-emerald-600 font-bold uppercase flex items-center">
            <Heart className="w-3 h-3 text-emerald-500 mr-1 shrink-0 animate-pulse" />
            BERHASIL DISELAMATKAN
          </span>
          <div className="mt-4">
            <span className="text-4xl font-display font-black text-emerald-600 tracking-tight">{totalSavedCount}</span>
            <span className="text-xs text-neutral-500 font-sans font-light ml-2 uppercase">Bahan</span>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100/80 flex justify-between text-[11px] font-mono text-neutral-500">
            <span>Dimakan: {rescuedItems.length} macam</span>
            <span className="text-emerald-600 font-bold">Hebat, Zero-Waste!</span>
          </div>
        </div>

        {/* Total Rupiah Saved */}
        <div className="bg-white border-l-4 border-l-emerald-600 border border-neutral-200/80 p-6 rounded-2xl flex flex-col justify-between shadow-sm transition-all hover:shadow">
          <span className="text-[10px] font-mono tracking-[1.5px] text-emerald-700 font-bold uppercase flex items-center">
            <Wallet className="w-3 h-3 text-emerald-500 mr-1 shrink-0" />
            PENGHEMATAN UANG BELANJA
          </span>
          <div className="mt-4">
            <span className="text-2xl font-mono font-bold text-emerald-700 tracking-tight">
              {formatIDR(totalRupiahSaved)}
            </span>
            <span className="text-[10px] text-neutral-500 font-sans block mt-1">Uang belanja yang tidak jadi terbuang</span>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100/80 flex justify-between text-[10px] font-mono text-emerald-600 font-bold">
            <span>SANGAT EFISIEN</span>
            <span className="uppercase text-[9px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">100% UNTUNG</span>
          </div>
        </div>

        {/* CO2 Savings analytics */}
        <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl flex flex-col justify-between shadow-sm transition-all hover:shadow">
          <span className="text-[10px] font-mono tracking-[1.5px] text-neutral-500 uppercase">EMISI KARBON DISELAMATKAN</span>
          <div className="mt-4">
            <span className="text-4xl font-display font-black text-[#e22718] tracking-tight">{carbonCO2Saved}</span>
            <span className="text-xs text-neutral-500 font-sans font-light ml-2 uppercase">kg CO2e</span>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100/80 flex justify-between text-[11px] font-mono text-neutral-500">
            <span>Kontribusi Hijau</span>
            <span className="text-emerald-600 font-bold">Dapur Lestari 🌿</span>
          </div>
        </div>
      </div>

      {/* PANDUAN LANGKAH-LANGKAH SISTEM SAVEBITE (Langkah Penggunaan) */}
      <div className="bg-[#fcfbf9]/95 border border-amber-900/10 p-6 rounded-3xl space-y-4 shadow-sm font-sans">
        <div className="flex items-center space-x-2 border-b border-amber-900/10 pb-3">
          <Sparkles className="w-4.5 h-4.5 text-amber-600 shrink-0" />
          <span className="text-[11px] font-mono tracking-[2.5px] text-neutral-800 font-extrabold uppercase">
            CARA MUDAH KELOLA KULKAS & JADI PAHLAWAN MAKANAN
          </span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* STEP 1 */}
          <div className="p-4.5 bg-white border border-neutral-200/60 rounded-2xl hover:border-emerald-600 transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded-md border border-neutral-200 font-extrabold tracking-wide">LANGKAH 01</span>
                <Camera className="w-4 h-4 text-emerald-600" />
              </div>
              <h4 className="text-xs font-display font-bold text-neutral-900 uppercase tracking-wider">Foto Kulkas dengan AI</h4>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-light">
                Tekan tombol <strong className="text-neutral-800 font-bold">Kamera AI</strong> untuk memotret/menggunggah bahan makanan sisa Anda agar terdeteksi otomatis ke kulkas digital.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveTab?.("scanner")}
                className="text-[10px] font-mono text-[#2e7d32] hover:underline uppercase block tracking-wider font-bold text-left select-none"
              >
                MULAI AMBIL FOTO →
              </button>
            </div>
          </div>

          {/* STEP 2 */}
          <div className="p-4.5 bg-white border border-neutral-200/60 rounded-2xl hover:border-emerald-600 transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded-md border border-neutral-200 font-extrabold tracking-wide">LANGKAH 02</span>
                <Calendar className="w-4 h-4 text-[#e22718]" />
              </div>
              <h4 className="text-xs font-display font-bold text-neutral-900 uppercase tracking-wider">Awas, Hampir Busuk</h4>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-light">
                Sistem akan menghitung sisa hari kesegaran secara langsung. Perhatikan warna merah untuk menandakan bahan pangan yang mendesak dimasak.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveTab?.("calendar")}
                className="text-[10px] font-mono text-[#e22718] hover:underline uppercase block tracking-wider font-bold text-left select-none"
              >
                Cek Kalender Dapur →
              </button>
            </div>
          </div>

          {/* STEP 3 */}
          <div className="p-4.5 bg-white border border-neutral-200/60 rounded-2xl hover:border-emerald-600 transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded-md border border-neutral-200 font-extrabold tracking-wide">LANGKAH 03</span>
                <Sparkles className="w-4 h-4 text-emerald-600" />
              </div>
              <h4 className="text-xs font-display font-bold text-neutral-900 uppercase tracking-wider">Masak Resep AI Instan</h4>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-light">
                Pilih bahan makanan sisa Anda, lalu buka tab <strong className="text-neutral-800 font-semibold">Resep AI</strong> untuk menyulapnya menjadi masakan lezat tak terduga.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveTab?.("recipe")}
                className="text-[10px] font-mono text-[#2e7d32] hover:underline uppercase block tracking-wider font-bold text-left select-none"
              >
                BUAT RESEP LEZAT AI →
              </button>
            </div>
          </div>

          {/* STEP 4 */}
          <div className="p-4.5 bg-white border border-neutral-200/60 rounded-2xl hover:border-emerald-600 transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded-md border border-neutral-200 font-extrabold tracking-wide">LANGKAH 04</span>
                <BookOpen className="w-4 h-4 text-amber-500" />
              </div>
              <h4 className="text-xs font-display font-bold text-neutral-900 uppercase tracking-wider">Tips Simpan Bahan</h4>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-light">
                Masuk ke halaman <strong className="text-neutral-800 font-semibold">Tips</strong> untuk mempelajari instruksi praktis agar sayur, lauk, dan buah di kulkas awet 2 kali lipat lebih lama.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveTab?.("tips")}
                className="text-[10px] font-mono text-amber-500 hover:underline uppercase block tracking-wider font-bold text-left select-none"
              >
                Pelajari Tips Awet →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Savings Log Panel */}
      <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-sm space-y-4 font-sans">
        <div className="flex justify-between items-center cursor-pointer select-none" onClick={() => setShowSavingsLog(!showSavingsLog)}>
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-emerald-600 animate-pulse" />
            <span className="text-[11px] font-mono tracking-[1.5px] text-[#1a1a1a] font-bold uppercase">
              Riwayat Penyelamatan Bahan Makanan ({rescuedItems.length} Item Tersimpan)
            </span>
          </div>
          <button type="button" className="text-xs font-mono text-emerald-600 hover:underline uppercase tracking-wider font-bold">
            {showSavingsLog ? "Sembunyikan Catatan [-]" : "Buka Catatan Detail [+]"}
          </button>
        </div>

        {showSavingsLog && (
          <div className="border-t border-neutral-100 pt-4 overflow-x-auto">
            <table className="w-full text-[11px] font-sans text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[#555555] font-mono uppercase text-[9px] tracking-wider">
                  <th className="p-3">Nama Bahan</th>
                  <th className="p-3">Kuantitas</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3 text-right">Uang Terhemat</th>
                  <th className="p-3 text-right">Tanggal Selamat</th>
                </tr>
              </thead>
              <tbody>
                {rescuedItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center p-6 font-mono text-neutral-400">
                      Belum ada bahan terselamatkan. Masak resep AI atau habiskan kulkas untuk mengumpulkan riwayat penghematan!
                    </td>
                  </tr>
                ) : (
                  rescuedItems.map((res) => (
                    <tr key={res.id} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all">
                      <td className="p-3 font-semibold text-[#1a1a1a] uppercase">{res.name}</td>
                      <td className="p-3 text-neutral-600">{res.quantity}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-500 font-mono text-[9px] uppercase">
                          {res.category}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-emerald-600">{formatIDR(res.estimatedSavings || 10000)}</td>
                      <td className="p-3 text-right font-mono text-neutral-400">{res.rescuedAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Search Input for Digital Fridge */}
      <div className="bg-white border border-neutral-200 p-4 rounded-3xl flex items-center gap-3 shadow-sm font-sans" id="fridge-search-bar">
        <Search className="w-4 h-4 text-neutral-400 shrink-0" />
        <input 
          type="text"
          placeholder="Cari bahan makanan di kulkas digital Anda... (contoh: Ayam, Tomat, Roti)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent border-none outline-none text-xs text-neutral-800 placeholder-neutral-400 w-full"
        />
        {searchQuery && (
          <button 
            type="button" 
            onClick={() => setSearchQuery("")} 
            className="text-[10px] font-mono text-neutral-400 hover:text-neutral-600 bg-neutral-100 px-2 py-1 rounded"
          >
            RESET
          </button>
        )}
      </div>

      {/* Categories Tabs Selector */}
      <div className="border-b border-neutral-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 font-sans">
        {/* Tab elements */}
        <div className="flex space-x-6 overflow-x-auto whitespace-nowrap pb-[1px]" id="category-selector-tabs">
          {categories.map((cat) => {
            const isActive = filterCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`py-3 text-[11px] font-display font-black tracking-[1.5px] transition-all relative uppercase ${
                  isActive ? "text-emerald-700" : "text-neutral-400 hover:text-emerald-700"
                }`}
              >
                {cat}
                {isActive && (
                  <div className="absolute bottom-[0px] left-0 right-0 h-[2px] bg-emerald-600 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Action additive triggers */}
        <div className="pb-3 sm:pb-0 flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <button
            type="button"
            onClick={() => setActiveTab?.("scanner")}
            className="bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent text-xs font-display font-black tracking-[1.5px] uppercase px-5 py-3 transition-all flex items-center justify-center space-x-2 rounded-2xl shadow-sm cursor-pointer"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>FOTO KULKAS DENGAN AI</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 text-xs font-display font-extrabold tracking-[1.5px] uppercase px-5 py-3 transition-all flex items-center justify-center space-x-2 rounded-2xl cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{showAddForm ? "TUTUP MANUAL FORM" : "TAMBAH BAHAN MANUAL"}</span>
          </button>
        </div>
      </div>

      {/* Manual Mutation Input Form */}
      {showAddForm && (
        <form 
          onSubmit={handleManualAdd}
          className="bg-white border border-neutral-200 p-6 space-y-4 rounded-3xl max-w-xl duration-300 transition-all font-sans shadow-lg"
        >
          <div className="border-b border-neutral-100 pb-3 mb-3">
            <span className="text-[10px] font-mono tracking-[1.5px] text-emerald-600 font-bold block uppercase">Pencatatan Bahan Manual</span>
            <h4 className="text-lg font-display font-bold text-neutral-900 uppercase mt-0.5">Masukkan Bahan atau Makanan ke Kulkas</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Input name */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-neutral-500 tracking-[1px] uppercase block">NAMA BAHAN / MAKANAN</label>
              <input
                type="text"
                placeholder="cth: Tempe Bacem, Brokoli Hijau, Ayam Ungkep"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-600 rounded-xl text-xs px-4 py-3 text-neutral-800 focus:outline-none focus:bg-white transition-all"
              />
            </div>

            {/* Input qty */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-neutral-500 tracking-[1px] uppercase block">JUMLAH / KUANTITAS (PORSI/GRAM)</label>
              <input
                type="text"
                placeholder="cth: 1 papan, 300g, 5 biji"
                value={newItemQty}
                onChange={(e) => setNewItemQty(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-emerald-600 rounded-xl text-xs px-4 py-3 text-neutral-800 focus:outline-none focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Select category */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-neutral-500 tracking-[1px] uppercase block">KATEGORI PENYIMPANAN</label>
              <select
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl text-xs px-4 py-3 text-neutral-800 focus:outline-none focus:bg-white transition-all cursor-pointer"
              >
                <option value="Sayuran">Sayuran / Buah</option>
                <option value="Daging">Daging / Protein</option>
                <option value="Dairy">Dairy / Susu</option>
                <option value="Karbohidrat">Karbohidrat / Roti</option>
                <option value="Bumbu">Bumbu Dapur</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            {/* Select estimate expiry days */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-neutral-500 tracking-[1px] uppercase block">KIRA-KIRA KUAT BERAPA HARI?</label>
              <input
                type="number"
                min="1"
                max="30"
                value={newItemExpiry}
                onChange={(e) => setNewItemExpiry(e.target.value)}
                required
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl text-xs px-4 py-3 text-neutral-800 focus:outline-none focus:bg-white transition-all font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="bg-emerald-600 text-white hover:bg-emerald-700 border border-transparent px-6 py-3 rounded-xl text-xs font-display font-bold uppercase tracking-[1.5px] transition-all cursor-pointer shadow-sm"
            >
              SIMPAN KE KULKAS
            </button>
          </div>
        </form>
      )}

      {/* Main Fridge Grid (BMW cards layout) */}
      {filteredItems.length === 0 ? (
        <div className="py-24 text-center border-2 border-dashed border-neutral-200 bg-white rounded-3xl font-sans">
          <TrendingDown className="w-10 h-10 text-neutral-300 mx-auto opacity-80 animate-pulse" />
          <p className="text-sm font-display font-extrabold text-neutral-700 mt-4 uppercase">Kulkas Masih Kosong</p>
          <p className="text-xs text-neutral-400 font-light max-w-sm mx-auto leading-relaxed mt-1">
            Belum ada bahan makanan terdaftar di kategori filter <span className="font-extrabold text-emerald-600">{filterCategory}</span>. Gunakan Kamera Deteksi AI untuk pendaftaran super cepat!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
          {filteredItems.map((item) => {
            const status = getStatusColorClass(item.expiryDays);
            return (
              <div 
                key={item.id}
                className="bg-white border border-neutral-200 p-5 flex flex-col justify-between space-y-4 rounded-3xl hover:border-emerald-555 transition-all hover:shadow-md relative overflow-hidden"
                id={`fridge-item-${item.id}`}
              >
                {/* Visual M performance expiration indicator */}
                <div className={`absolute top-0 left-0 right-0 h-[4px] ${status.bar}`} />

                {/* Info block */}
                <div className="space-y-2 pt-1">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[9px] font-mono font-bold text-neutral-400 tracking-wider bg-neutral-50 border border-neutral-150 px-2 py-0.5 rounded-md uppercase">
                      {item.category}
                    </span>
                    
                    {/* Expiry days remaining */}
                    <span className={`text-[9px] font-mono font-black px-2 py-0.5 rounded-md border uppercase ${status.border} ${status.bg} ${status.text}`}>
                      {item.expiryDays <= 1 ? "⚠️ Ayo Masak!" : `Sisa ${item.expiryDays} Hari`}
                    </span>
                  </div>

                  <h3 className="text-base font-display font-bold text-neutral-900 tracking-[0.3px] uppercase truncate">
                    {item.name}
                  </h3>
                  
                  {/* Quantity and addition detail */}
                  <div className="font-mono text-[10px] text-neutral-500 flex justify-between">
                    <span>JUMLAH: <strong className="text-neutral-800 font-sans font-extrabold">{item.quantity}</strong></span>
                    <span>•</span>
                    <span>MASUK: {item.addedAt}</span>
                  </div>
                </div>

                {/* Gauge bar representing thermal calibration */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-neutral-400">
                    <span>Tingkat Kesegaran</span>
                    <span>{Math.max(10, Math.min(100, item.expiryDays * 12))}%</span>
                  </div>
                  {/* Visual gauge */}
                  <div className="h-1.5 bg-neutral-100 w-full overflow-hidden rounded-full border border-neutral-200/50">
                    <div 
                      className={`h-full ${status.bar} transition-all duration-500`}
                      style={{ width: `${Math.max(10, Math.min(100, item.expiryDays * 12))}%` }} 
                    />
                  </div>
                </div>

                {/* Operations links */}
                <div className="border-t border-neutral-100 pt-3 flex justify-between items-center text-[10px] font-mono">
                  {/* Alerts */}
                  {item.expiryDays <= 1 ? (
                    <span className="text-[#e22718] flex items-center font-black animate-pulse">
                      <ShieldAlert className="w-3.5 h-3.5 inline mr-1" />
                      Darurat! Masak Segera
                    </span>
                  ) : (
                    <span className="text-emerald-600 flex items-center font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 inline mr-1" />
                      🟢 Masih Segar
                    </span>
                  )}

                  {/* Deletion mutation */}
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="text-neutral-400 hover:text-[#e22718] uppercase px-1 transition-colors flex items-center font-bold cursor-pointer hover:underline text-[9px]"
                    title="Sudah digunakan atau dibuang"
                  >
                    <Trash2 className="w-3.5 h-3.5 inline mr-0.5 text-neutral-300" />
                    Belum sempat masak / Habis
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}


    </div>
  );
}
