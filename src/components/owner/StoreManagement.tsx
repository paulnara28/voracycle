import React, { useState } from "react";
import { MarketItem } from "../../types";
import { 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Edit, 
  X, 
  AlertCircle,
  Tag,
  MapPin,
  Clock,
  Eye,
  CheckCircle,
  TrendingDown
} from "lucide-react";

interface StoreManagementProps {
  marketplaceItems: MarketItem[];
  isAddingMarketItem: boolean;
  setIsAddingMarketItem: (val: boolean) => void;
  newMarketForm: any;
  setNewMarketForm: (val: any) => void;
  handleCreateMarketSubmit: (e: React.FormEvent) => void;
  editingMarketItem: MarketItem | null;
  setEditingMarketItem: (val: MarketItem | null) => void;
  updatingMarketForm: any;
  setUpdatingMarketForm: (val: any) => void;
  handleUpdateMarketSubmit: (e: React.FormEvent) => void;
  toggleMarketItemStatus: (id: string, name: string, isSold: boolean) => void;
  handleDeleteMarketItem: (id: string, name: string) => void;
  handleEditMarketClick: (item: MarketItem) => void;
}

export default function StoreManagement({
  marketplaceItems,
  isAddingMarketItem,
  setIsAddingMarketItem,
  newMarketForm,
  setNewMarketForm,
  handleCreateMarketSubmit,
  editingMarketItem,
  setEditingMarketItem,
  updatingMarketForm,
  setUpdatingMarketForm,
  handleUpdateMarketSubmit,
  toggleMarketItemStatus,
  handleDeleteMarketItem,
  handleEditMarketClick
}: StoreManagementProps) {

  // Category tags with pretty colors
  const getCatColor = (category: string) => {
    switch (category) {
      case "Sayuran": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Daging": return "bg-rose-50 text-rose-700 border-rose-100";
      case "Dairy": return "bg-blue-50 text-blue-700 border-blue-100";
      case "Buah": return "bg-amber-50 text-amber-700 border-amber-100";
      case "Bakery": return "bg-orange-50 text-orange-700 border-orange-100";
      default: return "bg-neutral-50 text-neutral-700 border-neutral-100";
    }
  };

  return (
    <div className="space-y-6" id="owner-store-management-block">
      {/* Top action header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-display font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
            Aparatus Toko Belanja Murah
          </h3>
          <p className="text-xs text-neutral-500 font-sans font-light">
            Tambahkan stok sayur, daging murni, roti, atau susu di pasar Yogyakarta untuk mendukung kebutuhan harian bergizi.
          </p>
        </div>

        <button
          onClick={() => setIsAddingMarketItem(!isAddingMarketItem)}
          className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-display font-black tracking-wide transition-all shadow-md shadow-emerald-500/10 active:scale-95 flex items-center justify-center space-x-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>UNGGAH STOK BARU</span>
        </button>
      </div>

      {/* Catalog add box expands */}
      {isAddingMarketItem && (
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-lg animate-in fade-in-50 duration-200">
          <form onSubmit={handleCreateMarketSubmit} className="space-y-4 text-xs text-neutral-700">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-2">
              <span className="text-neutral-900 font-extrabold text-sm uppercase tracking-tight flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600" />
                Tambah Menu Komoditas Pangan
              </span>
              <button 
                type="button" 
                onClick={() => setIsAddingMarketItem(false)} 
                className="p-1 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Nama Komoditas Bahan Pangan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Wortel Organik Segar Dieng"
                  value={newMarketForm.name}
                  onChange={(e) => setNewMarketForm({...newMarketForm, name: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Kategori Pangan</label>
                <select
                  value={newMarketForm.category}
                  onChange={(e) => setNewMarketForm({...newMarketForm, category: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl cursor-pointer"
                >
                  <option value="Sayuran">Sayuran</option>
                  <option value="Daging">Daging</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Buah">Buah</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Bumbu">Bumbu</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Toko Mitra / Vendor Petani</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Koperasi Tani Sleman"
                  value={newMarketForm.vendor}
                  onChange={(e) => setNewMarketForm({...newMarketForm, vendor: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Harga Kontrak Asli (Normal) Rp</label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 15000"
                  value={newMarketForm.originalPrice || ""}
                  onChange={(e) => setNewMarketForm({...newMarketForm, originalPrice: Number(e.target.value)})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 font-mono text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Harga Penyelamatan (Diskon) Rp</label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 7000"
                  value={newMarketForm.discountPrice || ""}
                  onChange={(e) => setNewMarketForm({...newMarketForm, discountPrice: Number(e.target.value)})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 font-mono text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  Estimasi Daya Simpan / Expiry
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kedaluwarsa: 3 hari lagi"
                  value={newMarketForm.expiryInfo}
                  onChange={(e) => setNewMarketForm({...newMarketForm, expiryInfo: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                  Jarak Lokasi (Kecamatan)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 1.5 km"
                  value={newMarketForm.distance}
                  onChange={(e) => setNewMarketForm({...newMarketForm, distance: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Stok Bersedia (Porsi)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newMarketForm.stock}
                  onChange={(e) => setNewMarketForm({...newMarketForm, stock: Number(e.target.value)})}
                  className="w-full bg-emerald-50 border border-emerald-200 text-emerald-950 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 font-bold font-mono text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1 lg:col-span-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Tautan Gambar Komoditas</label>
                <input
                  type="text"
                  placeholder="URL Unsplash atau tautan lainnya..."
                  value={newMarketForm.image}
                  onChange={(e) => setNewMarketForm({...newMarketForm, image: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-neutral-100 gap-3">
              <button
                type="button"
                onClick={() => setIsAddingMarketItem(false)}
                className="px-5 py-2.5 border border-neutral-200 rounded-xl hover:bg-neutral-50 text-neutral-600 transition-all font-sans font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 font-sans font-bold rounded-xl transition-all shadow-md shadow-emerald-500/10"
              >
                Simpan & Pajang Makanan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid of Store Items managed by Owner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {marketplaceItems.map((item) => {
          const discountPct = Math.round((1 - item.discountPrice / item.originalPrice) * 100);
          return (
            <div 
              key={item.id} 
              className={`group bg-white rounded-3xl border transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 ${
                item.isSold 
                  ? "border-neutral-150 bg-neutral-50/50" 
                  : "border-neutral-100 hover:border-emerald-300"
              }`}
            >
              
              {/* Photo Header */}
              <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100 shrink-0 select-none">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  referrerPolicy="no-referrer"
                />
                
                {/* Category indicator pill */}
                <span className={`absolute top-3 left-3 border text-[9px] font-mono font-bold px-2.5 py-1 uppercase rounded-full shadow-sm backdrop-blur-md bg-white/90 ${getCatColor(item.category)}`}>
                  {item.category}
                </span>

                {/* Stock indicator badge */}
                <div className={`absolute bottom-3 right-3 text-[9px] font-mono px-2.5 py-1 rounded-full font-bold uppercase tracking-wider shadow-sm border ${
                  item.isSold 
                    ? "bg-rose-100 border-rose-200 text-rose-700 animate-pulse" 
                    : "bg-emerald-100 border-emerald-200 text-emerald-700"
                }`}>
                  {item.isSold ? "Habis Terjual" : `Ada ${item.stock || 5} Porsi`}
                </div>
              </div>

              {/* Core body specs */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4 font-sans text-xs">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-neutral-400 block uppercase tracking-wider">{item.vendor}</span>
                  <h5 className="font-display font-extrabold text-neutral-900 group-hover:text-emerald-700 transition-colors uppercase text-sm leading-tight line-clamp-1">
                    {item.name}
                  </h5>
                  <div className="flex items-center gap-1.5 text-rose-500 text-[10px] font-semibold bg-rose-50 border border-rose-100 rounded-lg px-2 py-1 w-fit">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.expiryInfo}</span>
                  </div>
                </div>

                {/* Pricing section with custom trending icon */}
                <div className="border-t border-neutral-100 pt-2.5 flex items-center justify-between font-mono bg-neutral-50/50 p-2 rounded-2xl border border-neutral-100/50">
                  <div>
                    <span className="text-[10px] text-neutral-400 line-through block">Rp{item.originalPrice.toLocaleString("id-ID")}</span>
                    <span className="text-neutral-950 font-black text-xs">Rp{item.discountPrice.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 shadow-sm">
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>-{discountPct}%</span>
                  </div>
                </div>

                {/* Administrative actions */}
                <div className="space-y-2 pt-2 border-t border-neutral-50 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => toggleMarketItemStatus(item.id, item.name, item.isSold)}
                    className={`w-full py-2.5 rounded-xl font-bold uppercase transition-all duration-200 tracking-wide border flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer ${
                      item.isSold 
                        ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-100 text-[#2e7d32]" 
                        : "bg-rose-50 hover:bg-rose-100 border-rose-100 text-rose-600"
                    }`}
                  >
                    {item.isSold ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Sediakan Kembali</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tandai Habis (Sold)</span>
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditMarketClick(item)}
                      className="bg-neutral-100 hover:bg-emerald-600 hover:text-white border border-neutral-200 hover:border-emerald-600 text-neutral-600 py-2 rounded-xl font-bold uppercase transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMarketItem(item.id, item.name)}
                      className="bg-neutral-100 hover:bg-rose-600 hover:text-white border border-neutral-200 hover:border-rose-600 text-rose-500 py-2 rounded-xl font-bold uppercase transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Edit Market Item Modal */}
      {editingMarketItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingMarketItem(null)} />
          <div className="relative w-full max-w-md bg-white border border-neutral-100 p-6 space-y-4 shadow-2xl rounded-3xl animate-in zoom-in-95 duration-200 text-neutral-800">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
              <span className="font-display font-black uppercase text-sm flex items-center gap-2 text-neutral-900">
                <ShoppingBag className="w-5 h-5 text-emerald-600" />
                Edit Katalog Item Belanja
              </span>
              <button type="button" onClick={() => setEditingMarketItem(null)} className="text-neutral-400 hover:text-neutral-600 rounded-full p-1 hover:bg-neutral-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateMarketSubmit} className="space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Nama Bahan Makanan</label>
                <input
                  type="text"
                  required
                  value={updatingMarketForm.name}
                  onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, name: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Kategori</label>
                  <select
                    value={updatingMarketForm.category}
                    onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, category: e.target.value})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 p-2.5 rounded-xl outline-none focus:bg-white focus:border-emerald-600 text-xs cursor-pointer font-semibold"
                  >
                    <option value="Sayuran">Sayuran</option>
                    <option value="Daging">Daging</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Buah">Buah</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Bumbu">Bumbu</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Vendor Petani Mitra</label>
                  <input
                    type="text"
                    required
                    value={updatingMarketForm.vendor}
                    onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, vendor: e.target.value})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 p-2.5 rounded-xl outline-none focus:bg-white focus:border-emerald-600 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Harga Asli Rp</label>
                  <input
                    type="number"
                    required
                    value={updatingMarketForm.originalPrice}
                    onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, originalPrice: Number(e.target.value)})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 p-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Harga Diskon Rp</label>
                  <input
                    type="number"
                    required
                    value={updatingMarketForm.discountPrice}
                    onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, discountPrice: Number(e.target.value)})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 p-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Daya Simpan / Expiry</label>
                  <input
                    type="text"
                    required
                    value={updatingMarketForm.expiryInfo}
                    onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, expiryInfo: e.target.value})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 p-2.5 rounded-xl outline-none focus:bg-white focus:border-emerald-600 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Jumlah Stok (Porsi)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={updatingMarketForm.stock}
                    onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, stock: Number(e.target.value)})}
                    className="w-full bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 font-bold font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Alamat Gambar</label>
                <input
                  type="text"
                  required
                  value={updatingMarketForm.image}
                  onChange={(e) => setUpdatingMarketForm({...updatingMarketForm, image: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2.5 rounded-xl outline-none focus:bg-white focus:border-emerald-600 text-[11px]"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setEditingMarketItem(null)}
                  className="flex-1 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-neutral-700 py-2.5 font-bold uppercase transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2.5 font-bold uppercase transition-all shadow-sm"
                >
                  Simpan Edit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
