import React from "react";
import { 
  Inbox, 
  Trash2, 
  X, 
  CheckCircle, 
  XCircle, 
  Camera, 
  Maximize2,
  Calendar,
  UtensilsCrossed,
  Sparkles
} from "lucide-react";

interface CookedPhotosReviewProps {
  submittedPhotos: any[];
  enlargedPhoto: string | null;
  setEnlargedPhoto: (val: string | null) => void;
  handleApprovePhoto: (id: string, username: string, title: string) => void;
  handleRejectPhoto: (id: string, username: string, title: string) => void;
  handleDeletePhotoRecord: (id: string) => void;
}

export default function CookedPhotosReview({
  submittedPhotos,
  enlargedPhoto,
  setEnlargedPhoto,
  handleApprovePhoto,
  handleRejectPhoto,
  handleDeletePhotoRecord
}: CookedPhotosReviewProps) {
  return (
    <div className="space-y-6" id="owner-photos-management-block">
      
      {/* Intro info card */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50/20 to-white border border-emerald-100 rounded-3xl p-6 shadow-sm">
        <h3 className="text-lg font-display font-black text-neutral-900 uppercase tracking-tight flex items-center gap-2">
          <Camera className="w-5 h-5 text-emerald-600" />
          Verifikasi Visual Bukti Masakan Sisa Pangan
        </h3>
        <p className="text-xs text-neutral-500 font-sans font-light leading-relaxed mt-1">
          Daftar resep yang dimasak warga Yogyakarta. Periksa piring makanan secara visual untuk memastikan kebersihan, pengolahan sisa pangan yang tulus, kemudian setujui poin prestasi mereka.
        </p>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {submittedPhotos.length === 0 ? (
          <div className="col-span-full py-16 text-center border-2 border-dashed border-neutral-200 bg-white rounded-3xl p-8 max-w-xl mx-auto w-full">
            <Inbox className="w-12 h-12 text-neutral-300 mx-auto animate-bounce mb-3" />
            <span className="font-display font-medium text-neutral-700 tracking-wider uppercase block">Belum Ada Pengajuan Masakan</span>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              Foto bukti masakan warga Jogja akan langsung tervalidasi dan muncul di panel audit ini secara live setelah mereka menyelesaikan memasak.
            </p>
          </div>
        ) : (
          submittedPhotos.map((item) => (
            <div 
              key={item.id} 
              className="bg-white rounded-3xl border border-neutral-100 hover:border-emerald-300 transition-all p-5 shadow-sm hover:shadow-md flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[10px] bg-neutral-100 text-neutral-700 px-3 py-1 rounded-full border border-neutral-200 font-mono font-bold uppercase tracking-wider">
                    Warga: {item.username}
                  </span>
                  
                  {/* Styled Status badge */}
                  <span className={`text-[10px] font-mono font-black px-2.5 py-1 rounded-full border uppercase ${
                    item.status === "Pending" ? "bg-amber-50 border-amber-200 text-amber-700 animate-pulse" :
                    item.status === "Disetujui" ? "bg-emerald-50 border-emerald-200 text-emerald-700" :
                    "bg-rose-50 border-rose-200 text-rose-700"
                  }`}>
                    {item.status}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-sm font-display font-extrabold text-neutral-900 uppercase tracking-tight flex items-center gap-1.5 leading-snug">
                    <UtensilsCrossed className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{item.recipeTitle}</span>
                  </h4>
                  <p className="text-[11px] text-neutral-500 leading-relaxed bg-neutral-50 p-2.5 rounded-xl border border-neutral-100/50">
                    <strong className="text-neutral-800 font-semibold block uppercase text-[8.5px] tracking-wider mb-0.5">Bahan yang Diselamatkan:</strong> 
                    {item.ingredients}
                  </p>
                  <p className="text-[9px] font-mono text-neutral-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-neutral-300" />
                    Diajukan pada: {item.submittedAt}
                  </p>
                </div>

                {/* Picture card overlay with max size */}
                {item.photo ? (
                  <div 
                    className="relative group overflow-hidden border border-neutral-200 bg-neutral-50 aspect-video rounded-2xl cursor-zoom-in shadow-inner select-none" 
                    onClick={() => setEnlargedPhoto(item.photo)}
                  >
                    <img 
                      src={item.photo}
                      alt={item.recipeTitle}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-sans font-bold gap-1">
                      <Maximize2 className="w-4 h-4 text-emerald-300" />
                      <span>Klik untuk Memperbesar</span>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video bg-neutral-50 border border-dashed border-neutral-200 rounded-2xl flex flex-col items-center justify-center text-[10px] font-mono text-neutral-400">
                    <span>Lampiran Gambar Kosong</span>
                  </div>
                )}
              </div>

              {/* Action buttons with verification */}
              <div className="pt-3 border-t border-neutral-100 flex items-center gap-2">
                {item.status === "Pending" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleApprovePhoto(item.id, item.username, item.recipeTitle)}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-sans font-black uppercase text-[10px] tracking-wider transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Setujui</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectPhoto(item.id, item.username, item.recipeTitle)}
                      className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-sans font-black uppercase text-[10px] tracking-wider transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Tolak</span>
                    </button>
                  </>
                ) : (
                  <span className="text-neutral-400 italic text-[11px] font-medium flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Sudah diuji ({item.status})
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => handleDeletePhotoRecord(item.id)}
                  className="p-2 text-neutral-400 hover:text-rose-600 border border-transparent hover:border-rose-100 hover:bg-rose-50 rounded-xl transition-all ml-auto shrink-0"
                  title="Hapus Pengajuan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Picture Enlargement Lightbox Modal Overlay */}
      {enlargedPhoto && (
        <div 
          className="fixed inset-0 bg-neutral-950/80 z-50 flex items-center justify-center p-4 cursor-zoom-out select-none" 
          onClick={() => setEnlargedPhoto(null)}
        >
          <div className="relative max-w-2xl w-full bg-white p-2.5 rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setEnlargedPhoto(null)}
              className="absolute -top-12 right-1.5 text-neutral-100 hover:text-white font-sans font-extrabold text-xs flex items-center gap-1 bg-black/40 hover:bg-black/60 px-3.5 py-2 rounded-full cursor-pointer transition-all border border-white/10"
            >
              <X className="w-4 h-4 text-rose-400" />
              <span>TUTUP</span>
            </button>
            <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-neutral-50 max-h-[75vh]">
              <img 
                src={enlargedPhoto}
                alt="Bukti Masakan Besar"
                className="w-full h-auto max-h-[70vh] object-contain block mx-auto"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
