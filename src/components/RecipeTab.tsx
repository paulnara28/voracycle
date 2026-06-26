import { useState, useRef, useEffect, Dispatch, SetStateAction, ChangeEvent } from "react";
import { FridgeItem, Recipe } from "../types";
import { Sparkles, Clock, Compass, Activity, CheckSquare, Trash2, HelpCircle, ArrowRight, Check, Camera, Upload, Image, RefreshCw, Award, Search } from "lucide-react";
import { logUserActivity } from "../lib/activity";
import { generateRecipes } from "../lib/geminiClient";

const DISH_PRESETS = [
  {
    name: "Nasi Goreng Sehat Penyelamat",
    imageUrl: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=500&auto=format&fit=crop&q=80",
    description: "Nasi goreng harum bertabur sayuran sisa kulkas dan telur ceplok gurih."
  },
  {
    name: "Tumis Rebus Daging & Sayur",
    imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500&auto=format&fit=crop&q=80",
    description: "Tumisan hangat brokoli renyah, wortel sisa, dan irisan daging empuk."
  },
  {
    name: "Sup Kuah Hangat Praktis",
    imageUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?w=500&auto=format&fit=crop&q=80",
    description: "Sup kaldu hangat bernutrisi meluluhkan sayuran sisa dapur."
  }
];

interface RecipeTabProps {
  fridgeItems: FridgeItem[];
  points: number;
  setPoints: Dispatch<SetStateAction<number>>;
  consumeItems: (itemIds: string[]) => void;
  addPointsLog: (action: string, pts: number, itemName: string) => void;
  user?: any;
}

export default function RecipeTab({ fridgeItems, points, setPoints, consumeItems, addPointsLog, user }: RecipeTabProps) {
  // Pre-select items with <= 3 days left
  const initialSelected = fridgeItems
    .filter(item => item.expiryDays <= 3)
    .map(item => item.id);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelected);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [recipeOptions, setRecipeOptions] = useState<Recipe[]>([]);
  const [selectedRecipeIndex, setSelectedRecipeIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cookedSuccess, setCookedSuccess] = useState(false);
  const [cookedPointsGained, setCookedPointsGained] = useState(0);

  const [cookedItemsString, setCookedItemsString] = useState("");
  const [cookedRecipeTitle, setCookedRecipeTitle] = useState("");
  const [pointsClaimed, setPointsClaimed] = useState(false);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const [cameraMode, setCameraMode] = useState<"camera" | "upload">("camera");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [allergyNotes, setAllergyNotes] = useState<string>("");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Stop video captures on unmount
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      setWebcamActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(e => console.warn("Video play error:", e));
        }
      }, 50);
    } catch (err: any) {
      console.warn("Camera device access blocked or missing.", err);
      alert("Kamera tidak dapat diakses atau diblokir oleh iFrame. Silakan gunakan tab Unggah Berkas atau Preset Pilihan Masakan.");
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setWebcamActive(false);
  };

  const captureWebcam = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");
        setUploadedPhoto(dataUrl);
        stopWebcam();
      }
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const base64Str = event.target.result as string;
          setUploadedPhoto(base64Str);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClaimPoints = () => {
    if (!uploadedPhoto) {
      alert("Harap ambil foto, unggah berkas foto hasil masakan, atau pilih preset masakan terlebih dahulu!");
      return;
    }

    // Poin tidak bertambah langsung demi validasi sistem owner
    setCookedPointsGained(0);

    // Save points log in details list as pending
    addPointsLog("Mengajukan Verifikasi Resep AI", 0, cookedItemsString || "Bahan Makanan Campuran");

    // Persist real-time activity log with photo attachment!
    const activeUsername = user?.username || "Paul";
    logUserActivity(
      activeUsername, 
      "Resep Penyelamat AI", 
      `Memasak resep hidangan "${cookedRecipeTitle || "Sisa Kreatif"}" dengan bahan: ${cookedItemsString || "Bahan Kulkas"}. Mengunggah foto hasil masakan dan mengajukan klaim poin ke Owner (Menunggu Persetujuan).`,
      uploadedPhoto
    );

    // Save submission to central local storage list for Owner management
    try {
      const storedPhotos = localStorage.getItem("savebite_submitted_cooked_photos");
      const list = storedPhotos ? JSON.parse(storedPhotos) : [];
      const newPhotoRecord = {
        id: "cooked_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6),
        username: activeUsername,
        recipeTitle: cookedRecipeTitle || "Sisa Kreatif",
        ingredients: cookedItemsString || "Bahan Makanan Campuran",
        photo: uploadedPhoto,
        status: "Pending",
        pointsAwarded: 1, // disesuaikan dengan poin verifikasi Owner
        submittedAt: new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID") + " WIB"
      };
      localStorage.setItem("savebite_submitted_cooked_photos", JSON.stringify([newPhotoRecord, ...list]));
    } catch (e) {
      console.error("Gagal menyimpan data foto masakan:", e);
    }

    setPointsClaimed(true);
    setToastMessage("🎉 Selamat! Foto bukti hidangan berhasil dikirim untuk ditinjau oleh Owner! Poin Anda akan ditambahkan setelah disetujui.");
    setTimeout(() => setToastMessage(null), 5000);
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(x => x !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleGenerateRecipe = async () => {
    if (selectedIds.length === 0) {
      setError("Silakan pilih minimal 1 bahan makanan untuk dijadikan resep.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipe(null);
    setCookedSuccess(false);
    setCompletedSteps({});

    try {
      // Map selected IDs to ingredient names and expiry days
      const requestIngredients = fridgeItems
        .filter(item => selectedIds.includes(item.id))
        .map(item => ({
          name: item.name,
          daysLeft: item.expiryDays
        }));

      const recipeResult = await generateRecipes(requestIngredients, allergyNotes);

      if (recipeResult && Array.isArray(recipeResult.recipes)) {
        setRecipeOptions(recipeResult.recipes);
        setSelectedRecipeIndex(0);
        setRecipe(recipeResult.recipes[0]);
      } else {
        const arrayRes = Array.isArray(recipeResult) ? recipeResult : (recipeResult.recipes || []);
        if (arrayRes.length > 0) {
          setRecipeOptions(arrayRes);
          setSelectedRecipeIndex(0);
          setRecipe(arrayRes[0]);
        } else {
          throw new Error("Format respons tidak valid. Gagal memuat daftar resep.");
        }
      }
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan koneksi database server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCookNow = () => {
    if (!recipe) return;

    const selectedItems = fridgeItems.filter(item => selectedIds.includes(item.id));
    const itemsSavedStr = selectedItems.map(i => i.name).join(", ");
    
    setCookedItemsString(itemsSavedStr);
    setCookedRecipeTitle(recipe.title);
    setPointsClaimed(false);
    setUploadedPhoto(null);
    setCookedPointsGained(0);

    // Consume (remove) the items from digital fridge immediately
    consumeItems(selectedIds);

    // Enter success state
    setCookedSuccess(true);
    
    // Clear selections
    setSelectedIds([]);
  };

  return (
    <div className="space-y-8" id="recipe-tab-container">
      {/* Title */}
      <div>
        <span className="text-[11px] font-mono tracking-[2px] text-[#2e7d32] font-bold block mb-1">
          REKREASI DETAIL MAKANAN INDONESIA DENGAN AI
        </span>
        <h2 className="text-3xl font-display font-bold text-[#1a1a1a] tracking-tight uppercase">
          RESEP AI OTOMATIS
        </h2>
        <p className="text-xs text-[#555555] font-light mt-1 max-w-2xl">
          Kecerdasan buatan Gemini AI akan merancang resep hidangan lezat berdasarkan stok bahan makanan sisa di kulkas Anda untuk mencegah pembuangan makanan secara instan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Ingredient Selection (Left Panel) */}
        <div className="lg:col-span-4 bg-white border border-[#e2e2e2] p-6 rounded-none flex flex-col justify-between shadow-sm">
          <div>
            <div className="pb-3 border-b border-[#e2e2e2] mb-4">
              <span className="text-[10px] font-mono tracking-[1px] text-[#7e7e7e] uppercase block">STOK BAHAN</span>
              <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase mt-0.5">PILIH BAHAN KULKAS</h3>
              <p className="text-[11px] text-[#555555] font-sans font-light mt-1">
                Centang bahan baku yang ingin Anda masak. Bahan yang hampir layu atau kedaluwarsa disarankan untuk segera diolah.
              </p>
            </div>

            {fridgeItems.length > 0 && (
              <div className="relative mb-3 flex items-center border border-[#e2e2e2] p-2 bg-neutral-50/50 font-sans rounded-none" id="recipe-fridge-search-container">
                <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0 mr-1.5" />
                <input 
                  type="text" 
                  placeholder="Cari bahan di kulkas..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs text-neutral-800 placeholder-neutral-400 w-full"
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    onClick={() => setSearchQuery("")} 
                    className="text-[10px] font-mono text-neutral-400 hover:text-neutral-600 px-1"
                  >
                    Batal
                  </button>
                )}
              </div>
            )}

            {fridgeItems.length === 0 ? (
              <p className="text-xs text-[#7e7e7e] font-mono text-center py-8">Kulkas Anda kosong. Silakan scan bahan terlebih dahulu.</p>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {fridgeItems
                  .filter(item => 
                    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    item.category.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((item) => {
                  const isSoonExpiring = item.expiryDays <= 3;
                  const isChecked = selectedIds.includes(item.id);
                  
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className={`w-full p-3 border text-left flex items-center justify-between select-none rounded-none transition-all ${
                        isChecked 
                          ? "bg-[#2e7d32]/10 border-[#2e7d32] text-[#1a1a1a]" 
                          : "bg-white border-[#e2e2e2] text-[#555555] hover:border-[#2e7d32]"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 border flex items-center justify-center rounded-none shrink-0 ${
                          isChecked ? "border-[#2e7d32] bg-[#2e7d32]/15 text-[#2e7d32]" : "border-[#ccc] bg-white"
                        }`}>
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                        <div>
                          <span className="text-xs font-semibold block uppercase">{item.name}</span>
                          <span className="text-[10px] font-mono text-[#7e7e7e] block">
                            Jumlah: {item.quantity} | Kategori: {item.category}
                          </span>
                        </div>
                      </div>

                      {/* Expiry indicator pill */}
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 border ${
                        item.expiryDays <= 1
                          ? "border-[#e22718]/40 bg-[#e22718]/15 text-[#e22718]"
                          : item.expiryDays <= 3
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-500"
                          : "border-green-600/40 bg-green-600/10 text-green-500"
                      }`}>
                        {item.expiryDays <= 1 ? "1 HARI" : `${item.expiryDays} HARI`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Allergy Notes Input */}
            <div className="mt-4 pt-4 border-t border-[#e2e2e2]">
              <label className="text-[10px] font-mono tracking-[1px] text-[#7e7e7e] uppercase block mb-1">
                Catatan Alergi / Pantangan (Opsional):
              </label>
              <textarea
                value={allergyNotes}
                onChange={(e) => setAllergyNotes(e.target.value)}
                placeholder="Contoh: Alergi udang, telur, gluten-free, vegetarian, dsb. (Sistem AI akan menyesuaikan)"
                className="w-full p-2 border border-[#e2e2e2] text-xs font-sans placeholder-neutral-400 focus:outline-none focus:border-[#2e7d32] resize-none h-14 rounded-none bg-neutral-50"
              />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#e2e2e2]">
            {error && (
              <div className="p-3 bg-[#e22718]/15 border border-[#e22718] text-[#e22718] text-xs font-mono mb-4">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerateRecipe}
              disabled={isLoading || fridgeItems.length === 0}
              className="w-full bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-transparent py-3.5 text-xs font-display font-bold tracking-[1.5px] transition-all rounded-none uppercase flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isLoading ? "MEMPROSES RESEP INDAH..." : "FORMULASIKAN RESEP"}</span>
            </button>
          </div>
        </div>

        {/* Recipe Display / Loading / Success Panel (Right Panel) */}
        <div className="lg:col-span-8 bg-white border border-[#e2e2e2] p-6 rounded-none flex flex-col justify-center min-h-[450px] shadow-sm">
          {isLoading && (
            <div className="text-center space-y-6 py-12">
              {/* Spinning high performance calibration wheel */}
              <div className="flex justify-center">
                <div className="w-16 h-16 border-4 border-[#e2e2e2] border-t-[#2e7d32] rounded-full animate-spin flex items-center justify-center animate-spin">
                  <div className="w-10 h-10 border-4 border-transparent border-t-[#388e3c] rounded-full animate-spin flex items-center justify-center" style={{ animationDirection: "reverse" }} />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-[2px] text-[#2e7d32] font-bold block animate-pulse">
                  MENYUSUN REKOMENDASI RESEP TERBAIK
                </span>
                <p className="text-xs text-[#555555] font-light max-w-md mx-auto">
                  Gemini AI sedang menganalisis bahan sisa makanan yang Anda pilih untuk merancang hidangan masakan yang pas dan lezat...
                </p>
              </div>
            </div>
          )}

          {/* Toast Message banner notification */}
          {toastMessage && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-500 text-emerald-800 text-xs font-sans flex items-center space-x-3 shadow-sm transition-all duration-300">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 animate-bounce" />
              <span>{toastMessage}</span>
            </div>
          )}

          {cookedSuccess && (
            <div className="space-y-6 py-4">
              {!pointsClaimed ? (
                <div className="space-y-6">
                  {/* Title Header */}
                  <div className="text-center space-y-2">
                    <div className="inline-block py-1 px-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-700 font-mono text-[9px] font-bold uppercase tracking-widest animate-pulse">
                      VOUCHER & POIN KLAIM MAKANAN
                    </div>
                    <h3 className="text-xl sm:text-2xl font-display font-black text-[#1a1a1a] uppercase">
                      UNGGAH BUKTI FOTO MASAKAN 📸
                    </h3>
                    <p className="text-xs text-[#555] font-light max-w-md mx-auto leading-relaxed">
                      Langkah terakhir: ambil foto hasil masakan resep <span className="font-bold text-[#1a1a1a]">"{cookedRecipeTitle}"</span> Anda untuk membuktikan penyelamatan pangan dan klaim hadiah <span className="text-[#2e7d32] font-semibold">1 poin bulanan</span>!
                    </p>
                  </div>

                  {/* Photo Methods Container */}
                  <div className="border border-[#e2e2e2] p-5 bg-[#fcfcfc] space-y-4">
                    {/* Method Tabs Navigation */}
                    <div className="grid grid-cols-2 border-b border-[#e2e2e2]">
                      <button
                        type="button"
                        onClick={() => { setCameraMode("camera"); startWebcam(); }}
                        className={`py-2 text-[10px] sm:text-xs font-mono font-bold tracking-[0.5px] uppercase border-b-2 transition-all ${
                          cameraMode === "camera"
                            ? "border-[#2e7d32] text-[#2e7d32]"
                            : "border-transparent text-[#7e7e7e] hover:text-[#2e7d32]"
                        }`}
                      >
                        Kamera Aktif
                      </button>
                      <button
                        type="button"
                        onClick={() => { setCameraMode("upload"); stopWebcam(); }}
                        className={`py-2 text-[10px] sm:text-xs font-mono font-bold tracking-[0.5px] uppercase border-b-2 transition-all ${
                          cameraMode === "upload"
                            ? "border-[#2e7d32] text-[#2e7d32]"
                            : "border-transparent text-[#7e7e7e] hover:text-[#2e7d32]"
                        }`}
                      >
                        Unggah Berkas
                      </button>
                    </div>

                    {cameraMode === "camera" && (
                      <div className="space-y-4">
                        {/* Always render the video container so videoRef is never null, but toggle visibility */}
                        <div className={`relative border border-[#ccc] bg-black max-w-sm mx-auto aspect-video flex items-center justify-center overflow-hidden ${webcamActive ? "" : "hidden"}`}>
                          <video 
                            ref={videoRef} 
                            className="w-full h-full object-cover" 
                            autoPlay 
                            playsInline 
                            muted 
                          />
                          <button
                            type="button"
                            onClick={captureWebcam}
                            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#2e7d32] text-white px-5 py-2 font-mono text-[10px] uppercase font-bold tracking-wider hover:bg-[#1b5e20] shadow-md flex items-center space-x-1.5"
                          >
                            <Camera className="w-3.5 h-3.5 animate-pulse" />
                            <span>AMBIL GAMBAR (JEPRET)</span>
                          </button>
                        </div>

                        {!webcamActive && (
                          <div className="text-center p-8 border border-dashed border-[#ccc] bg-white flex flex-col items-center justify-center space-y-3">
                            <Camera className="w-8 h-8 text-slate-400" />
                            <p className="text-[11px] text-[#555] font-light max-w-xs">Tekan tombol di bawah untuk meminta akses media hardware webcam/ponsel pintar.</p>
                            <button
                              type="button"
                              onClick={startWebcam}
                              className="bg-[#2e7d32] text-white px-5 py-2 font-mono text-[10px] uppercase font-bold tracking-wider hover:bg-[#1b5e20]"
                            >
                              BUKA KAMERA AKTIF
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {cameraMode === "upload" && (
                      <div className="space-y-3">
                        <label className="text-[10px] font-mono text-[#7e7e7e] block uppercase">PILIH BERKAS FOTO DARI DISK KOMPUTER LOGAL:</label>
                        <div className="p-6 border border-dashed border-[#ccc] bg-white text-center rounded-none relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="space-y-1.5">
                            <Upload className="w-7 h-7 text-[#7e7e7e] mx-auto" />
                            <p className="text-xs text-[#1a1a1a] font-medium uppercase">Pilih berkas JPG/PNG untuk diunggah</p>
                            <p className="text-[10px] text-[#7e7e7e] font-light">Mendukung seret & lepas berkas langsung</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Image Preview Polaroid */}
                    {uploadedPhoto && (
                      <div className="pt-4 border-t border-[#e2e2e2] flex flex-col items-center">
                        <div className="bg-white border border-[#ccc] p-3 shadow-sm transform rotate-1 max-w-[200px] text-center">
                          <div className="overflow-hidden aspect-square border border-[#eee] mb-2 bg-[#eee]">
                            <img src={uploadedPhoto} alt="Hasil Masakan Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <span className="font-mono text-[8px] text-[#7e7e7e] block uppercase tracking-[1px] truncate">
                            {cookedRecipeTitle || "Sisa Kreatif"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setUploadedPhoto(null)}
                          className="mt-2 text-[10px] text-red-600 font-mono hover:underline uppercase block text-center"
                        >
                          [Ganti/Hapus Foto]
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Claim Button action trigger */}
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={handleClaimPoints}
                      disabled={!uploadedPhoto}
                      className="w-full bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-transparent py-4 text-xs font-display font-bold tracking-[2px] transition-all rounded-none uppercase flex items-center justify-center space-x-2.5 disabled:opacity-50 shadow-md"
                    >
                      <Award className="w-4 h-4 text-[#fbf5dd]" />
                      <span>KLAIM 1 POIN BULANAN SEKARANG</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        // Return to recipe generator without claiming points
                        setCookedSuccess(false);
                        setRecipe(null);
                        setPointsClaimed(false);
                        setUploadedPhoto(null);
                      }}
                      className="w-full bg-white text-rose-600 hover:text-rose-700 border border-rose-300 hover:border-rose-500 py-3 text-xs font-mono font-bold uppercase transition-all rounded-none text-center block"
                    >
                      KEMBALI TANPA KLAIM POIN
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-6 py-6 font-sans">
                  <div className="flex justify-center">
                    <div className="w-16 h-16 bg-amber-50 border-2 border-amber-500 rounded-full flex items-center justify-center scale-110 animate-bounce">
                      <Clock className="w-8 h-8 text-amber-600" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono tracking-[2px] text-amber-600 font-bold block uppercase">
                      [MENUNGGU VALIDASI OWNER]
                    </span>
                    <h3 className="text-2xl font-display font-bold text-[#1a1a1a] uppercase">PENGIRIMAN SELESAI!</h3>
                    <p className="text-xs text-[#555555] font-light max-w-md mx-auto leading-relaxed">
                      Sisa bahan <span className="font-semibold text-slate-800">({cookedItemsString})</span> telah dikeluarkan secara otomatis dari kulkas Anda. Foto bukti kuliner Anda telah dikirim ke Owner untuk ditinjau secara langsung. Poin Anda akan bertambah setelah disetujui.
                    </p>
                  </div>

                  {uploadedPhoto && (
                    <div className="flex justify-center py-2">
                      <div className="bg-white border-2 border-amber-500/30 p-2.5 max-w-[150px] shadow-sm">
                        <img src={uploadedPhoto} alt="Dish cooked" className="w-[130px] h-[130px] object-cover" referrerPolicy="no-referrer" />
                        <span className="font-mono text-[7.5px] text-amber-600 font-black uppercase text-center block pt-1.5 leading-none">PENDING APPROVAL</span>
                      </div>
                    </div>
                  )}

                  <div className="p-3.5 bg-amber-50/70 border border-amber-500/30 inline-block font-mono text-[11px] text-amber-700 font-bold">
                    STATUS POIN: <span className="underline">MENUNGGU VERIFIKASI SELESAI DARI OWNER</span>
                  </div>

                  <div className="pt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setCookedSuccess(false);
                        setRecipe(null);
                        setRecipeOptions([]);
                        setSelectedRecipeIndex(null);
                        setPointsClaimed(false);
                        setUploadedPhoto(null);
                      }}
                      className="bg-[#1a1a1a] text-[#fafafa] lg:hover:bg-[#2e7d32] py-2.5 px-6 text-xs font-mono font-bold uppercase tracking-wider transition-colors"
                    >
                      KEMBALI KE GENERATOR RESEP
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!cookedSuccess && !isLoading && !recipe && (
            <div className="text-center py-12 space-y-4">
              <Compass className="w-12 h-12 text-[#2e7d32] mx-auto opacity-70" />
              <h3 className="text-lg font-display font-bold text-[#1a1a1a] uppercase tracking-[1px]">Belum Ada Formulasi Resep</h3>
              <p className="text-xs text-[#555555] font-sans font-light max-w-sm mx-auto leading-relaxed">
                Pilih sisa bahan yang menumpuk di kulkas Anda di panel kiri, lalu tekan tombol <span className="text-[#2e7d32] hover:underline">Formulasikan Resep</span> untuk memanggil mesin koki Gemini AI.
              </p>
            </div>
          )}

          {!cookedSuccess && !isLoading && recipe && (
            <div className="space-y-6">
              {/* Recipe Selector Tabs */}
              {recipeOptions.length > 0 && (
                <div className="bg-neutral-50/80 p-3 border border-neutral-200/80 rounded-none mb-4 font-sans" id="recipe-options-tabs">
                  <span className="text-[9px] font-mono tracking-[1.5px] text-emerald-700 font-extrabold uppercase block mb-2">5 PILIHAN FORMULASI RESEP (SILAKAN PILIH):</span>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {recipeOptions.map((opt, idx) => {
                      const isSelected = selectedRecipeIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedRecipeIndex(idx);
                            setRecipe(opt);
                            setCompletedSteps({});
                          }}
                          className={`p-2.5 text-left border text-xs transition-all relative flex flex-col justify-between h-[85px] cursor-pointer ${
                            isSelected 
                              ? "bg-emerald-600 border-emerald-600 text-white shadow-md font-extrabold animate-pulse" 
                              : "bg-white border-neutral-200 text-neutral-700 hover:border-emerald-600 hover:bg-neutral-50"
                          }`}
                        >
                          <span className="font-display font-extrabold uppercase truncate w-full block text-[10px] sm:text-[10px] leading-tight">
                            {idx + 1}. {opt.title}
                          </span>
                          <div className="flex justify-between items-center w-full mt-2 border-t border-current/15 pt-1 text-[9px] font-mono">
                            <span className="opacity-90">{opt.cookTime}</span>
                            <span className="font-bold">{opt.matchPct}% match</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* Header */}
              <div className="border-b border-[#e2e2e2] pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="text-[9px] font-mono tracking-[2px] text-green-600 font-bold uppercase block mb-1">
                    [RESEP DARI GEMINI AI]
                  </span>
                  <h3 className="text-xl sm:text-2xl font-display font-bold text-[#1a1a1a]" style={{ textTransform: "uppercase" }}>
                    {recipe.title}
                  </h3>
                </div>

                {/* Telemetry Dashboard Stats */}
                <div className="flex flex-wrap gap-2 sm:gap-4 w-full md:w-auto">
                  {/* Cook time */}
                  <div className="bg-[#f5f5f5] border border-[#e2e2e2] px-2.5 py-1.5 flex items-center space-x-2 flex-grow sm:flex-grow-0 justify-center sm:justify-start">
                    <Clock className="w-4 h-4 text-[#e22718] shrink-0" />
                    <div className="font-mono text-left">
                      <span className="text-[8px] text-[#7e7e7e] block leading-none">DURASI</span>
                      <span className="text-[11px] sm:text-xs font-bold text-[#1a1a1a] leading-none">{recipe.cookTime}</span>
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div className="bg-[#f5f5f5] border border-[#e2e2e2] px-2.5 py-1.5 flex items-center space-x-2 flex-grow sm:flex-grow-0 justify-center sm:justify-start">
                    <Activity className="w-4 h-4 text-[#2e7d32] shrink-0" />
                    <div className="font-mono text-left">
                      <span className="text-[8px] text-[#7e7e7e] block leading-none">TINGKAT</span>
                      <span className="text-[11px] sm:text-xs font-bold text-[#1a1a1a] leading-none">{recipe.difficulty}</span>
                    </div>
                  </div>

                  {/* Match Match */}
                  <div className="bg-[#f5f5f5] border border-[#e2e2e2] px-2.5 py-1.5 flex items-center space-x-2 flex-grow sm:flex-grow-0 justify-center sm:justify-start">
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                    <div className="font-mono text-left">
                      <span className="text-[8px] text-[#7e7e7e] block leading-none">REKOMENDASI</span>
                      <span className="text-[11px] sm:text-xs font-bold text-emerald-600 leading-none">{recipe.matchPct}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ingredients & Seasonings Lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Main Ingredients Card */}
                <div className="bg-[#fcfcfc] border border-neutral-200 p-4 rounded-none">
                  <div className="flex items-center gap-1.5 border-b border-neutral-100 pb-2 mb-2">
                    <span className="w-1.5 h-3.5 bg-[#2e7d32] inline-block" />
                    <h4 className="text-[11px] font-mono font-bold text-[#1a1a1a] uppercase tracking-wider">
                      Bahan Utama yang Dibutuhkan:
                    </h4>
                  </div>
                  {recipe.ingredientsNeeded && recipe.ingredientsNeeded.length > 0 ? (
                    <ul className="space-y-1">
                      {recipe.ingredientsNeeded.map((item, index) => (
                        <li key={index} className="text-xs text-[#333] flex items-start gap-1.5">
                          <span className="text-emerald-600 font-mono text-[10px] mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[11px] text-neutral-400 font-mono">Bahan utama sudah mencakup item kulkas terpilih.</p>
                  )}
                </div>

                {/* Seasonings / Spices Card */}
                <div className="bg-[#fcfcfc] border border-neutral-200 p-4 rounded-none">
                  <div className="flex items-center gap-1.5 border-b border-neutral-100 pb-2 mb-2">
                    <span className="w-1.5 h-3.5 bg-indigo-600 inline-block" />
                    <h4 className="text-[11px] font-mono font-bold text-[#1a1a1a] uppercase tracking-wider">
                      Bumbu & Rempah Tambahan:
                    </h4>
                  </div>
                  {recipe.seasoningsNeeded && recipe.seasoningsNeeded.length > 0 ? (
                    <ul className="space-y-1">
                      {recipe.seasoningsNeeded.map((item, index) => (
                        <li key={index} className="text-xs text-[#333] flex items-start gap-1.5">
                          <span className="text-indigo-600 font-mono text-[10px] mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[11px] text-neutral-400 font-mono">Bumbu dasar dapur standar.</p>
                  )}
                </div>
              </div>

              {/* Steps Area */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#e2e2e2] pb-2">
                  <h4 className="text-xs font-display font-bold text-[#1a1a1a] uppercase tracking-[1px] flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-[#2e7d32]" />
                    LANGKAH MEMASAK INTERAKTIF:
                  </h4>
                  <span className="text-[10px] font-mono text-neutral-500">
                    Klik pada langkah untuk memberi tanda centang
                  </span>
                </div>

                {/* Interactive Cooking Progress */}
                {(() => {
                  const totalSteps = recipe.steps.length;
                  const completedCount = Object.values(completedSteps).filter(Boolean).length;
                  const progressPct = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;
                  return (
                    <div className="bg-emerald-50/40 border border-[#2e7d32]/20 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#2e7d32] animate-ping" />
                          <span className="text-[11px] font-mono font-bold text-[#2e7d32] uppercase tracking-[1px]">Kemajuan Memasak</span>
                        </div>
                        <p className="text-[10px] text-neutral-500 font-light mt-0.5">
                          Pantau langkah pengolahan bahan sisa dengan mencentang setiap pencapaian.
                        </p>
                      </div>
                      <div className="sm:text-right shrink-0 flex items-center gap-3">
                        <div className="w-24 sm:w-32 bg-neutral-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-[#2e7d32] h-full transition-all duration-300" style={{ width: `${progressPct}%` }} />
                        </div>
                        <span className="font-mono text-xs font-bold text-[#2e7d32] bg-white border border-[#2e7d32]/20 px-2 py-0.5">
                          {completedCount}/{totalSteps} ({progressPct}%)
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-3">
                  {recipe.steps.map((stepItem, idx) => {
                    const instruction = typeof stepItem === "string" ? stepItem : stepItem.instruction;
                    const stepIngredients = (typeof stepItem === "string" ? [] : stepItem.ingredients) || [];
                    const isCompleted = !!completedSteps[idx];
                    
                    return (
                      <div 
                        key={idx} 
                        onClick={() => {
                          setCompletedSteps(prev => ({
                            ...prev,
                            [idx]: !prev[idx]
                          }));
                        }}
                        className={`p-4 border transition-all duration-200 cursor-pointer flex items-start space-x-4 select-none ${
                          isCompleted 
                            ? "bg-neutral-50/70 border-neutral-200 text-neutral-400 opacity-75" 
                            : "bg-white border-[#e2e2e2] text-[#333333] hover:border-[#2e7d32]/50 hover:bg-[#2e7d32]/5 shadow-sm"
                        }`}
                      >
                        {/* Checkbox button */}
                        <button
                          type="button"
                          className={`w-5 h-5 border flex items-center justify-center shrink-0 transition-colors ${
                            isCompleted 
                              ? "border-emerald-600 bg-emerald-600 text-white" 
                              : "border-neutral-300 bg-white text-transparent hover:border-emerald-600"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        </button>

                        <div className="flex-grow space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`font-mono text-[8px] font-bold px-1.5 py-0.5 border uppercase ${
                              isCompleted 
                                ? "border-neutral-300 bg-neutral-100 text-neutral-400" 
                                : "border-emerald-600/30 bg-emerald-50 text-[#2e7d32]"
                            }`}>
                              LANGKAH {idx + 1}
                            </span>
                            {isCompleted && (
                              <span className="text-[9px] text-[#2e7d32] font-mono font-bold uppercase tracking-wider">
                                [SELESAI]
                              </span>
                            )}
                          </div>
                          
                          <p className={`text-xs ${isCompleted ? "font-light line-through" : "font-normal text-neutral-800"}`}>
                            {instruction}
                          </p>

                          {/* Step-specific Ingredients */}
                          {stepIngredients.length > 0 && (
                            <div className="pt-1.5 flex flex-wrap items-center gap-1">
                              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider mr-1">Bahan yang digunakan:</span>
                              {stepIngredients.map((ing, iIdx) => (
                                <span 
                                  key={iIdx} 
                                  className={`text-[9.5px] px-1.5 py-0.2 border ${
                                    isCompleted 
                                      ? "bg-neutral-100 text-neutral-400 border-neutral-200 " 
                                      : "bg-emerald-50/50 text-emerald-800 border-emerald-200 font-medium"
                                  }`}
                                >
                                  🍳 {ing}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Storage advice */}
              <div className="p-4 bg-[#2e7d32]/10 border border-[#2e7d32]/30 text-xs flex items-start space-x-3">
                <div className="bg-[#2e7d32] p-1 text-[#fbf5dd] shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-[#2e7d32] uppercase tracking-[0.5px] leading-tight">TIPS CEGAH SAMPAH MAKANAN:</h4>
                  <p className="text-[#333333] mt-1 font-light leading-relaxed">{recipe.advice}</p>
                </div>
              </div>

              {/* Cook Action */}
              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleCookNow}
                  className="w-full sm:w-auto bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-transparent px-6 sm:px-8 py-3.5 text-xs font-display font-bold tracking-[1.5px] uppercase flex items-center justify-center space-x-3 transform transition-transform text-[#fbf5dd] font-bold"
                >
                  <span>SAYA SELESAI MEMASAK ({selectedIds.length} BAHAN)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
