import React, { useState } from "react";
import { AppUser } from "../../types";
import { 
  Users, 
  Search, 
  Plus, 
  UserCheck, 
  Trash2, 
  Edit, 
  Inbox, 
  X, 
  Phone, 
  MapPin, 
  Calendar, 
  Coins, 
  ShoppingBag,
  Gift,
  ShieldCheck
} from "lucide-react";

interface UsersManagementProps {
  users: AppUser[];
  userQuery: string;
  setUserQuery: (val: string) => void;
  filteredUsers: AppUser[];
  isAddingUser: boolean;
  setIsAddingUser: (val: boolean) => void;
  newUserForm: any;
  setNewUserForm: (val: any) => void;
  handleCreateUserSubmit: (e: React.FormEvent) => void;
  editingUser: AppUser | null;
  setEditingUser: (val: AppUser | null) => void;
  updatingUserForm: any;
  setUpdatingUserForm: (val: any) => void;
  handleUpdateUserSubmit: (e: React.FormEvent) => void;
  handleDeleteUser: (id: string, username: string) => void;
  handleEditUserClick: (u: AppUser) => void;
}

export default function UsersManagement({
  users,
  userQuery,
  setUserQuery,
  filteredUsers,
  isAddingUser,
  setIsAddingUser,
  newUserForm,
  setNewUserForm,
  handleCreateUserSubmit,
  editingUser,
  setEditingUser,
  updatingUserForm,
  setUpdatingUserForm,
  handleUpdateUserSubmit,
  handleDeleteUser,
  handleEditUserClick
}: UsersManagementProps) {
  
  // Quick avatar generator
  const getAvatarLetter = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : "?";
  };

  const getAvatarBg = (name: string) => {
    const code = name ? name.charCodeAt(0) % 5 : 0;
    const colors = [
      "bg-emerald-100 text-emerald-800 border-emerald-200",
      "bg-amber-100 text-amber-800 border-amber-200",
      "bg-blue-100 text-blue-800 border-blue-200",
      "bg-rose-100 text-rose-800 border-rose-200",
      "bg-teal-100 text-teal-800 border-teal-200"
    ];
    return colors[code];
  };

  return (
    <div className="space-y-6" id="owner-users-management-block">
      {/* Header filter actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-display font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            Keanggotaan & Hak Akses
          </h3>
          <p className="text-xs text-neutral-500 font-sans font-light">
            Cari, daftarkan, saring, atau edit profil masyarakat yang berpartisipasi menjaga stabilitas sampah pangan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch w-full md:w-auto">
          {/* Elegant Search bar with rounded borders */}
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Cari nama, No HP, alamat..."
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              className="w-full bg-white border border-neutral-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs text-neutral-800 py-3 pl-10 pr-4 outline-none transition-all placeholder-neutral-400 rounded-xl"
            />
          </div>

          <button
            onClick={() => setIsAddingUser(!isAddingUser)}
            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-display font-extrabold tracking-wide transition-all duration-200 shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 active:scale-95 flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>BUAT AKUN BARU</span>
          </button>
        </div>
      </div>

      {/* Form Create Account Expand */}
      {isAddingUser && (
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-lg animate-in fade-in-50 duration-200">
          <form onSubmit={handleCreateUserSubmit} className="space-y-5 text-xs text-neutral-700">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-2">
              <span className="text-neutral-900 font-extrabold text-sm uppercase tracking-tight flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-600" />
                Registrasi Pahlawan Pangan Baru
              </span>
              <button 
                type="button" 
                onClick={() => setIsAddingUser(false)} 
                className="p-1 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Nama Lengkap / Username</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Paul McCartney"
                  value={newUserForm.username}
                  onChange={(e) => setNewUserForm({...newUserForm, username: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">No HP / WhatsApp Aktif</label>
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 08123456789"
                  value={newUserForm.phone}
                  onChange={(e) => setNewUserForm({...newUserForm, phone: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Alamat Domisili Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Sleman, Yogyakarta"
                  value={newUserForm.address}
                  onChange={(e) => setNewUserForm({...newUserForm, address: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Eco Poin Awal</label>
                <input
                  type="number"
                  value={newUserForm.points}
                  onChange={(e) => setNewUserForm({...newUserForm, points: Number(e.target.value)})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl transition-all font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Jumlah Resep Terselamatkan</label>
                <input
                  type="number"
                  value={newUserForm.savesCount}
                  onChange={(e) => setNewUserForm({...newUserForm, savesCount: Number(e.target.value)})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl transition-all font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Kata Sandi Masuk</label>
                <input
                  type="text"
                  required
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({...newUserForm, password: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl transition-all font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider block">Peran Sistem (Role)</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({...newUserForm, role: e.target.value as "user" | "owner" | "mitra"})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3.5 py-2.5 outline-none focus:bg-white focus:border-emerald-600 text-xs rounded-xl transition-all cursor-pointer font-sans"
                >
                  <option value="user">USER (Pahlawan Sisa Pangan)</option>
                  <option value="owner">OWNER (Pemilik / Pengelola)</option>
                  <option value="mitra">MITRA (Restoran / UMKM)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-neutral-100 gap-3">
              <button
                type="button"
                onClick={() => setIsAddingUser(false)}
                className="px-5 py-2.5 border border-neutral-200 rounded-xl hover:bg-neutral-50 text-neutral-600 transition-all font-sans font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 font-sans font-bold rounded-xl transition-all tracking-wider shadow-sm"
              >
                Simpan Ke Server
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Desktop Visual Table & Mobile Cards */}
      <div className="bg-white border border-neutral-100 rounded-3xl shadow-sm overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="p-16 text-center text-neutral-400">
            <Inbox className="w-12 h-12 mx-auto mb-3 text-neutral-200 animate-bounce" />
            <span className="font-display font-bold text-neutral-700 uppercase tracking-wide block">Data Tidak Ditemukan</span>
            <p className="text-xs max-w-sm mx-auto mt-1">
              Kata kunci pencarian Anda tidak cocok dengan record user mana pun di database Yogyakarta kami.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full border-collapse font-sans text-xs text-neutral-700">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-400 font-mono text-[9px] text-left uppercase tracking-wider">
                    <th className="p-4 pl-6">Profil Pengguna</th>
                    <th className="p-4">Kontak Handphone</th>
                    <th className="p-4">Alamat Dapur / Lokasi</th>
                    <th className="p-4 text-center">Simpanan Eco Poin</th>
                    <th className="p-4 text-center">Bebas Sampah</th>
                    <th className="p-4">Hadiah Tersimpan</th>
                    <th className="p-3 pr-6 text-right">Tindakan Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          {/* Beautiful letter avatar */}
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border shadow-sm shrink-0 ${getAvatarBg(u.username)}`}>
                            {getAvatarLetter(u.username)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-neutral-950 uppercase text-xs">{u.username}</span>
                              {u.role === "owner" ? (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[8px] font-mono font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                  Owner
                                </span>
                              ) : u.role === "mitra" ? (
                                <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-[8px] font-mono font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                                  Mitra Resto/UMKM
                                </span>
                              ) : (
                                <span className="bg-blue-50 text-blue-700 border border-blue-100 text-[8px] font-mono px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                                  User
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-neutral-400 font-mono flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3 text-neutral-300" />
                              Join: {u.joinedAt}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="font-mono text-neutral-800 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-neutral-300" />
                          {u.phone}
                        </span>
                      </td>

                      <td className="p-4 max-w-xs">
                        <div className="flex items-center gap-1.5 text-neutral-500 leading-normal" title={u.address}>
                          <MapPin className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                          <span className="truncate">{u.address}</span>
                        </div>
                      </td>

                      <td className="p-4 text-center">
                        <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full px-2.5 py-1 font-mono font-bold text-xs">
                          <Coins className="w-3 h-3 text-emerald-500" />
                          {u.points}
                        </div>
                      </td>

                      <td className="p-4 text-center">
                        <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-full px-2.5 py-1 font-mono font-semibold text-xs">
                          <ShoppingBag className="w-3.5 h-3.5 text-amber-500" />
                          {u.savesCount}x
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {u.gifts && u.gifts.length > 0 ? (
                            u.gifts.map((gift, gIdx) => {
                              const giftName = typeof gift === "object" && gift !== null ? (gift as any).name : String(gift);
                              return (
                                <span 
                                  key={gIdx} 
                                  className="bg-neutral-50 border border-neutral-200 text-neutral-600 rounded-lg text-[9px] px-2 py-0.5 flex items-center gap-1 font-mono hover:bg-neutral-100/50 cursor-default"
                                >
                                  <Gift className="w-2.5 h-2.5 text-emerald-500" />
                                  {giftName}
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-[10px] text-neutral-300 font-mono uppercase tracking-wide">Belum Ada</span>
                          )}
                        </div>
                      </td>

                      <td className="p-3 pr-6 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditUserClick(u)}
                            className="bg-white text-neutral-600 hover:text-emerald-700 border border-neutral-200 hover:border-emerald-300 hover:bg-emerald-50/20 p-2 rounded-xl transition-all"
                            title="Edit Akun"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.username)}
                            className="bg-white text-rose-500 hover:text-white hover:bg-rose-600 border border-rose-100 hover:border-rose-600 p-2 rounded-xl transition-all"
                            title="Hapus Akun"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="lg:hidden divide-y divide-neutral-100 p-4 space-y-4">
              {filteredUsers.map((u) => (
                <div key={u.id} className="bg-neutral-50/50 p-4 rounded-2xl border border-neutral-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 ${getAvatarBg(u.username)}`}>
                        {getAvatarLetter(u.username)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display font-extrabold text-neutral-900 text-sm uppercase">{u.username}</h4>
                          {u.role === "owner" ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[8px] font-mono px-1 rounded uppercase font-black">Owner</span>
                          ) : u.role === "mitra" ? (
                            <span className="bg-indigo-100 text-indigo-800 text-[8px] font-mono px-1 rounded uppercase font-black">Mitra</span>
                          ) : (
                            <span className="bg-blue-100 text-blue-800 text-[8px] font-mono px-1 rounded uppercase">User</span>
                          )}
                        </div>
                        <span className="text-[9px] text-neutral-400 font-mono">Join: {u.joinedAt}</span>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditUserClick(u)}
                        className="bg-white text-neutral-600 hover:text-emerald-700 border border-neutral-200 p-1.5 rounded-lg transition-all"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u.id, u.username)}
                        className="bg-white text-rose-500 border border-rose-100 hover:bg-rose-600 hover:text-white p-1.5 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[11px] font-sans text-neutral-600">
                    <div className="bg-white p-2 rounded-xl border border-neutral-100 space-y-0.5">
                      <span className="text-[9px] text-neutral-400 uppercase tracking-widest block font-bold">Telepon</span>
                      <span className="font-mono font-medium text-neutral-900">{u.phone}</span>
                    </div>

                    <div className="bg-white p-2 rounded-xl border border-neutral-100 space-y-0.5">
                      <span className="text-[9px] text-neutral-400 uppercase tracking-widest block font-bold">Domisili</span>
                      <span className="truncate block font-light text-neutral-900">{u.address}</span>
                    </div>

                    <div className="bg-white p-2 rounded-xl border border-neutral-100 space-y-0.5">
                      <span className="text-[9px] text-neutral-400 uppercase tracking-widest block font-bold">Eco Poin</span>
                      <span className="font-mono font-black text-emerald-700">{u.points} pts</span>
                    </div>

                    <div className="bg-white p-2 rounded-xl border border-neutral-100 space-y-0.5">
                      <span className="text-[9px] text-neutral-400 uppercase tracking-widest block font-bold">Resep Hemat</span>
                      <span className="font-mono font-black text-amber-700">{u.savesCount}x</span>
                    </div>
                  </div>

                  {u.gifts && u.gifts.length > 0 && (
                    <div className="space-y-1 bg-white p-3 rounded-xl border border-neutral-100">
                      <span className="text-[8px] text-neutral-400 uppercase tracking-widest block font-bold">Hadiah Kepemilikan</span>
                      <div className="flex flex-wrap gap-1">
                        {u.gifts.map((gift, gIdx) => (
                          <span key={gIdx} className="bg-neutral-50 border border-neutral-200 text-neutral-600 px-1.5 py-0.5 rounded text-[9px] font-mono">
                            🎁 {typeof gift === "object" ? (gift as any).name : String(gift)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Edit User Floating Modal Dialog */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingUser(null)} />
          <div className="relative w-full max-w-md bg-white border border-neutral-100 p-6 space-y-4 shadow-2xl rounded-3xl animate-in zoom-in-95 duration-200 text-neutral-800">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
              <span className="font-display font-black uppercase text-sm flex items-center gap-2 text-neutral-900">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Modifikasi Detail Anggota
              </span>
              <button 
                type="button" 
                onClick={() => setEditingUser(null)} 
                className="p-1 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateUserSubmit} className="space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Username / Nama</label>
                <input
                  type="text"
                  required
                  value={updatingUserForm.username}
                  onChange={(e) => setUpdatingUserForm({...updatingUserForm, username: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">No WhatsApp/HP</label>
                <input
                  type="text"
                  required
                  value={updatingUserForm.phone}
                  onChange={(e) => setUpdatingUserForm({...updatingUserForm, phone: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Alamat Rumah Dapur</label>
                <textarea
                  required
                  rows={2}
                  value={updatingUserForm.address}
                  onChange={(e) => setUpdatingUserForm({...updatingUserForm, address: e.target.value})}
                  className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all resize-none font-light"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Eco Kredit Poin</label>
                  <input
                    type="number"
                    value={updatingUserForm.points}
                    onChange={(e) => setUpdatingUserForm({...updatingUserForm, points: Number(e.target.value)})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Resep Diolah</label>
                  <input
                    type="number"
                    value={updatingUserForm.savesCount}
                    onChange={(e) => setUpdatingUserForm({...updatingUserForm, savesCount: Number(e.target.value)})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-900 px-3 py-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Sandi Masuk</label>
                  <input
                    type="text"
                    required
                    value={updatingUserForm.password}
                    onChange={(e) => setUpdatingUserForm({...updatingUserForm, password: e.target.value})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-950 px-3 py-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider block">Akses Otoritas</label>
                  <select
                    value={updatingUserForm.role}
                    onChange={(e) => setUpdatingUserForm({...updatingUserForm, role: e.target.value as "user" | "owner" | "mitra"})}
                    className="w-full bg-neutral-50 border border-neutral-200 text-neutral-950 px-3 py-2 rounded-xl outline-none focus:bg-white focus:border-emerald-600 transition-all cursor-pointer"
                  >
                    <option value="user">USER (Pahlawan Sisa Pangan)</option>
                    <option value="owner">OWNER (Pengelola Utama)</option>
                    <option value="mitra">MITRA (Restoran / UMKM)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-neutral-700 py-2.5 font-bold uppercase tracking-wider transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2.5 font-bold uppercase tracking-wider transition-all shadow-sm shadow-emerald-500/10"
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
