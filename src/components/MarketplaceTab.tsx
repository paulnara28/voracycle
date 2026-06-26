import React, { useState, useEffect, Dispatch, SetStateAction, FormEvent } from "react";
import { MarketItem } from "../types";
import { ShoppingBag, Truck, Check, Store, MapPin, X, Trash2, Plus, Minus, ShoppingCart, QrCode, AlertTriangle, CheckCircle, MessageSquare, Send } from "lucide-react";
import { logUserActivity, getSavedUsers, saveUsersList } from "../lib/activity";

interface MarketplaceTabProps {
  items: MarketItem[];
  setItems: Dispatch<SetStateAction<MarketItem[]>>;
  points: number;
  setPoints: Dispatch<SetStateAction<number>>;
  addToFridge: (name: string, quantity: string, category: string, expiryDays: number) => void;
  user: {
    username: string;
    phone: string;
    address: string;
    role?: "user" | "owner" | "mitra";
  } | null;
  voraPayBalance?: number;
  setVoraPayBalance?: Dispatch<SetStateAction<number>>;
}

interface CartItem {
  goods: MarketItem;
  quantity: number;
}

export default function MarketplaceTab({ items, setItems, points, setPoints, addToFridge, user, voraPayBalance = 150000, setVoraPayBalance }: MarketplaceTabProps) {
  // Shopping Cart systems to buy multiple surplus foods
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOpenCart, setIsOpenCart] = useState(false);
  const [latestCode, setLatestCode] = useState<string>("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Active view: catalogue or purchase history
  const [activeSubView, setActiveSubView] = useState<"catalog" | "history">("catalog");
  const [purchaseHistory, setPurchaseHistory] = useState<any[]>([]);

  // Mitra states
  const [mitraActiveTab, setMitraActiveTab] = useState<"catalog" | "redeem" | "history" | "chat">("catalog");
  const [mitraSupportMessages, setMitraSupportMessages] = useState<any[]>([]);
  const [mitraSupportInput, setMitraSupportInput] = useState("");

  const loadMitraChats = () => {
    try {
      const raw = localStorage.getItem("savebite_support_chats");
      const list = raw ? JSON.parse(raw) : [];
      const usernameKey = user?.username || "Guest";
      const filtered = list.filter((m: any) => 
        (m.sender === usernameKey && m.recipient === "owner") ||
        (m.sender === "owner" && m.recipient === usernameKey)
      );
      setMitraSupportMessages(filtered);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (user?.role === "mitra") {
      loadMitraChats();
      const interval = setInterval(loadMitraChats, 3000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleSendMitraMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!mitraSupportInput.trim() || !user?.username) return;

    const usernameKey = user.username;
    const timestamp = new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";
    const newMsg = {
      id: "msg_" + Date.now(),
      sender: usernameKey,
      recipient: "owner",
      text: mitraSupportInput.trim(),
      timestamp,
      unread: true
    };

    try {
      const raw = localStorage.getItem("savebite_support_chats");
      const list = raw ? JSON.parse(raw) : [];
      list.push(newMsg);
      localStorage.setItem("savebite_support_chats", JSON.stringify(list));
      
      logUserActivity(
        usernameKey,
        "Live Chat Admin (Mitra)",
        `Mengirim pesan kepada admin/owner: "${newMsg.text}"`
      );

      setMitraSupportInput("");
      loadMitraChats();
    } catch (e) {
      console.error(e);
    }
  };

  const [mitraSearchQuery, setMitraSearchQuery] = useState("");
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [newCatalogForm, setNewCatalogForm] = useState({
    name: "",
    category: "Siap Saji",
    originalPrice: "",
    discountPrice: "",
    expiryInfo: "Kedaluwarsa: Malam ini pukul 21.00",
    stock: "10",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=400"
  });

  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState({
    bank: "Bank BCA",
    accountNumber: "",
    amount: "50000"
  });

  const [redemptionInput, setRedemptionInput] = useState("");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [redeemSuccessMsg, setRedeemSuccessMsg] = useState<string | null>(null);
  const [redeemErrorMsg, setRedeemErrorMsg] = useState<string | null>(null);
  const [scannedItemsDetails, setScannedItemsDetails] = useState<any[]>([]);

  // Checkout tracking simulation states
  const [activeItemsTracking, setActiveItemsTracking] = useState<CartItem[]>([]);
  const [trackingStep, setTrackingStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Checkout form modal states
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [chkAddress, setChkAddress] = useState("");
  const [chkPhone, setChkPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("VoraPay");
  const [promoCode] = useState("SAVEBITEZERO");

  // Sync purchase history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("savebite_purchase_history");
      const list = stored ? JSON.parse(stored) : [];
      if (user?.username) {
        const userHistory = list.filter((item: any) => 
          item.username.toLowerCase() === user.username.toLowerCase() || 
          (user.username.toLowerCase().includes("paul") && item.username.toLowerCase().includes("paul"))
        );
        setPurchaseHistory(userHistory);
      } else {
        setPurchaseHistory(list);
      }
    } catch (e) {
      console.error("Gagal memuat riwayat pembelian:", e);
    }
  }, [user, trackingStep, activeSubView]);

  // Vouchers state
  const [claimedVouchers, setClaimedVouchers] = useState<any[]>([]);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string>("");

  useEffect(() => {
    const loadUserVouchers = () => {
      try {
        const stored = localStorage.getItem("savebite_users_list");
        if (stored && user?.username) {
          const usersList = JSON.parse(stored);
          const curr = usersList.find((u: any) => 
            u.username.toLowerCase() === user.username.toLowerCase() ||
            (user.username.toLowerCase().includes("paul") && u.username.toLowerCase().includes("paul"))
          );
          if (curr && curr.gifts) {
            const claimed = curr.gifts.filter((g: any) => typeof g === "object" && g.status === "diklaim");
            setClaimedVouchers(claimed);
          }
        }
      } catch (e) {
        console.error("Gagal meload voucher user:", e);
      }
    };
    if (isCheckoutOpen) {
      loadUserVouchers();
    }
  }, [user, isCheckoutOpen]);

  const startTrackingSimulation = (cartBatch: CartItem[], address: string, phone: string, payMethod: string, totalPaid: number) => {
    setIsProcessing(true);
    setActiveItemsTracking(cartBatch);
    setTrackingStep(1); 

    // Mark these items as sold/bought in market catalogue and decrement stock count!
    setItems(prev => prev.map(m => {
      const cartMatched = cartBatch.find(c => c.goods.id === m.id);
      if (cartMatched) {
        const nextStock = Math.max(0, m.stock - cartMatched.quantity);
        return {
          ...m,
          stock: nextStock,
          isSold: nextStock <= 0 ? true : m.isSold
        };
      }
      return m;
    }));

    const redemptionCode = "VRC-" + Math.floor(100000 + Math.random() * 900000);
    setLatestCode(redemptionCode);

    // Auto-credit Mitra / Restaurant VoraPay immediately on purchase, minus 0.7% admin fee per item purchased
    try {
      const allUsers = getSavedUsers();
      cartBatch.forEach(c => {
        const vendorName = c.goods.vendor;
        const totalCostForThisItem = c.goods.discountPrice * c.quantity;
        const totalPotongan = Math.round(totalCostForThisItem * 0.007);
        const netPayout = Math.max(0, totalCostForThisItem - totalPotongan);

        const matchedMitraIdx = allUsers.findIndex(u => u.username.toLowerCase() === vendorName.toLowerCase());
        if (matchedMitraIdx !== -1) {
          const currentBal = allUsers[matchedMitraIdx].voraPayBalance || 0;
          allUsers[matchedMitraIdx].voraPayBalance = currentBal + netPayout;

          // Also log a transaction for the Mitra
          // (Since it is stored inside savebite_users_list, it is perfectly persisted!)
          const prevTxs = allUsers[matchedMitraIdx].savedVoraPayTxs || [];
          const newTx = {
            id: "tx_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
            type: "income" as const,
            amount: netPayout,
            description: `Pencairan Food Rescue (${c.goods.name} x${c.quantity}) - Potongan Fee Admin 0.7%`,
            timestamp: new Date().toLocaleString("id-ID") + " WIB",
            status: "Berhasil" as const
          };
          allUsers[matchedMitraIdx].savedVoraPayTxs = [newTx, ...prevTxs];
        }
      });
      saveUsersList(allUsers);
    } catch (e) {
      console.error("Gagal kredit otomatis ke Mitra VoraPay:", e);
    }

    // Save purchase record to localStorage
    try {
      const storedHistory = localStorage.getItem("savebite_purchase_history");
      const list = storedHistory ? JSON.parse(storedHistory) : [];
      const newRecord = {
        id: "order_" + Date.now(),
        redemptionCode: redemptionCode,
        username: user?.username || "Guest",
        items: cartBatch.map(c => ({
          id: c.goods.id,
          name: c.goods.name,
          quantity: c.quantity,
          price: c.goods.discountPrice,
          category: c.goods.category,
          image: c.goods.image,
          vendor: c.goods.vendor || "Mitra"
        })),
        amountPaid: totalPaid,
        address: address,
        phone: phone,
        paymentMethod: payMethod,
        date: new Date().toLocaleDateString("id-ID") + " " + new Date().toLocaleTimeString("id-ID") + " WIB",
        status: "Belum Ditukarkan"
      };
      localStorage.setItem("savebite_purchase_history", JSON.stringify([newRecord, ...list]));
    } catch (e) {
      console.error("Gagal menyimpan riwayat pembelian:", e);
    }

    setTimeout(() => {
      setTrackingStep(4); // Instant success transition to show the redemption QR code
      setIsProcessing(false);
      
      // Reward user with eco saving points: 1 point!
      const pointsToReward = 1;
      setPoints(p => p + pointsToReward);

      const itemsDesc = cartBatch.map(c => `'${c.goods.name}' x${c.quantity}`).join(", ");
      const totalCost = cartBatch.reduce((sum, c) => sum + c.goods.discountPrice * c.quantity, 0);

      logUserActivity(
        user?.username || "Guest", 
        "Food Rescue Market (Checkout)", 
        `Membeli multiple sisa pangan lezat [${itemsDesc}] seharga ${formatPrice(totalCost)} dengan ${payMethod}. Kode QR Penukaran: ${redemptionCode}`
      );
    }, 1200);
  };

  // --- MITRA MANAGEMENT HANDLERS ---
  const handleVerifyRedemption = (code: string) => {
    setRedeemErrorMsg(null);
    setRedeemSuccessMsg(null);
    if (!code.trim()) {
      setRedeemErrorMsg("Mohon masukkan kode penukaran QR terlebih dahulu!");
      return;
    }

    try {
      const storedHistory = localStorage.getItem("savebite_purchase_history");
      const list = storedHistory ? JSON.parse(storedHistory) : [];
      const orderIdx = list.findIndex((o: any) => o.redemptionCode?.toUpperCase() === code.trim().toUpperCase());

      if (orderIdx === -1) {
        setRedeemErrorMsg("Kode penukaran QR tidak valid atau tidak terdaftar!");
        return;
      }

      const order = list[orderIdx];
      if (order.status === "Sudah Ditukarkan (Hangus)") {
        setRedeemErrorMsg(`Kode ${code.toUpperCase()} sudah pernah ditukarkan dan hangus!`);
        return;
      }

      // Verify that this order contains items from this specific partner
      const matchedMitraName = user?.username || "Mitra";
      const hasMitraItems = order.items.some((it: any) => it.vendor?.toLowerCase() === matchedMitraName.toLowerCase());
      if (!hasMitraItems) {
        setRedeemErrorMsg(`Pesanan ${code.toUpperCase()} tidak mengandung produk dari toko Anda (${matchedMitraName})!`);
        return;
      }

      // Update order status to "Sudah Ditukarkan (Hangus)"
      order.status = "Sudah Ditukarkan (Hangus)";
      list[orderIdx] = order;
      localStorage.setItem("savebite_purchase_history", JSON.stringify(list));

      // Populate buyer's digital fridge with redeemed items
      const currentFridgeStr = localStorage.getItem("savebite_fridge");
      const fridgeList = currentFridgeStr ? JSON.parse(currentFridgeStr) : [];
      
      order.items.forEach((it: any) => {
        let parsedDays = 3;
        const cat = it.category ? it.category.toUpperCase() : "SIAP SAJI";
        if (cat === "BAKERY") parsedDays = 1;
        else if (cat === "DAGING") parsedDays = 2;
        else if (cat === "DAIRY") parsedDays = 2;

        const newFridgeItem = {
          id: "item_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9),
          name: it.name,
          quantity: `${it.quantity} Porsi`,
          category: it.category || "Siap Saji",
          expiryDays: parsedDays,
          addedAt: new Date().toISOString().split("T")[0]
        };
        fridgeList.unshift(newFridgeItem);
      });
      localStorage.setItem("savebite_fridge", JSON.stringify(fridgeList));

      // Trigger successful UI updates
      setScannedItemsDetails(order.items);
      const totalValue = order.amountPaid;
      const adminCut = Math.round(totalValue * 0.007);
      const netIncome = Math.max(0, totalValue - adminCut);

      setRedeemSuccessMsg(`Sukses! Kode ${code.toUpperCase()} berhasil ditukarkan dan dinonaktifkan secara permanen. Bahan pangan otomatis ditambahkan ke kulkas digital pelanggan.`);
      setRedemptionInput("");
      
      // Log activity
      logUserActivity(
        user?.username || "Mitra",
        "Penukaran QR",
        `Berhasil memproses klaim penukaran QR [${code.toUpperCase()}] oleh pembeli ${order.username}. Total bersih diterima VoraPay: Rp${netIncome.toLocaleString("id-ID")} (setelah potongan fee Admin 0.7%: Rp${adminCut.toLocaleString("id-ID")})`
      );

      // Reload purchase history list
      const updatedHistory = localStorage.getItem("savebite_purchase_history");
      setPurchaseHistory(updatedHistory ? JSON.parse(updatedHistory) : []);
    } catch (e) {
      console.error("Gagal melakukan verifikasi redemption:", e);
      setRedeemErrorMsg("Terjadi kesalahan sistem saat memproses penukaran.");
    }
  };

  const handleWithdrawFunds = (e: React.FormEvent) => {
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
    
    // Fetch current Mitra's wallet balance from the users list
    let currentBalance = voraPayBalance;
    const allUsers = getSavedUsers();
    const currentMitraIdx = allUsers.findIndex(u => u.username.toLowerCase() === (user?.username || "").toLowerCase());
    if (currentMitraIdx !== -1 && allUsers[currentMitraIdx].voraPayBalance !== undefined) {
      currentBalance = allUsers[currentMitraIdx].voraPayBalance!;
    }

    if (amountNum > currentBalance) {
      alert(`Saldo kemitraan Anda (${formatPrice(currentBalance)}) tidak mencukupi untuk melakukan penarikan sebesar ${formatPrice(amountNum)}!`);
      return;
    }
    
    const nextBalance = currentBalance - amountNum;
    setVoraPayBalance(nextBalance);
    localStorage.setItem("savebite_vorapay_balance", nextBalance.toString());

    // Sync to the users list
    if (currentMitraIdx !== -1) {
      allUsers[currentMitraIdx].voraPayBalance = nextBalance;
      saveUsersList(allUsers);
    }

    // Log activity
    logUserActivity(
      user?.username || "Mitra",
      "Penarikan Uang",
      `Menarik saldo kemitraan sebesar Rp ${amountNum.toLocaleString("id-ID")} ke ${withdrawForm.bank} No. Rek ${withdrawForm.accountNumber}.`
    );

    alert(`🎉 Sukses! Penarikan dana sebesar Rp ${amountNum.toLocaleString("id-ID")} ke ${withdrawForm.bank} berhasil diajukan dan otomatis memotong saldo kemitraan Anda!`);
    setShowWithdrawModal(false);
    setWithdrawForm(prev => ({ ...prev, accountNumber: "", amount: "50000" }));
  };

  const handleAddCatalogItem = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, category, originalPrice, discountPrice, expiryInfo, stock, image } = newCatalogForm;
    if (!name.trim() || !originalPrice.trim() || !discountPrice.trim() || !stock.trim()) {
      alert("Mohon lengkapi formulir tambah katalog baru!");
      return;
    }

    const newItem: MarketItem = {
      id: "item_market_" + Date.now(),
      name: name.trim(),
      category: category,
      originalPrice: Number(originalPrice),
      discountPrice: Number(discountPrice),
      expiryInfo: expiryInfo.trim(),
      stock: Number(stock) || 5,
      image: image,
      distance: "0.2 km",
      vendor: user?.username || "Mitra Restoran",
      isSold: false
    };

    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    localStorage.setItem("savebite_market", JSON.stringify(updatedItems));

    // Reset form
    setNewCatalogForm({
      name: "",
      category: "Siap Saji",
      originalPrice: "",
      discountPrice: "",
      expiryInfo: "Kedaluwarsa: Malam ini pukul 21.00",
      stock: "10",
      image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=400"
    });

    alert(`Sukses menambahkan '${name}' ke Food Rescue Market!`);
    logUserActivity(
      user?.username || "Mitra",
      "Katalog Mitra",
      `Menambahkan produk baru ke Food Rescue Market: '${name}' seharga diskon ${formatPrice(Number(discountPrice))}`
    );
  };

  const handleDeleteCatalogItem = (id: string) => {
    const updated = items.filter(it => it.id !== id);
    setItems(updated);
    localStorage.setItem("savebite_market", JSON.stringify(updated));
    logUserActivity(
      user?.username || "Mitra",
      "Katalog Mitra",
      `Menghapus produk dari katalog pasar (ID: ${id})`
    );
  };

  const handleAddToCart = (item: MarketItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.goods.id === item.id);
      if (existing) {
        if (existing.quantity >= item.stock) {
          alert(`Maaf, stok '${item.name}' terbatas hanya sisa ${item.stock} porsi.`);
          return prev;
        }
        return prev.map(c => c.goods.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      } else {
        if (item.stock < 1) {
          alert(`Maaf, stok '${item.name}' sedang kosong.`);
          return prev;
        }
        return [...prev, { goods: item, quantity: 1 }];
      }
    });
    setIsOpenCart(true); // Pop cart sidebar
  };

  const handleUpdateQuantity = (itemId: string, diff: number) => {
    setCart(prev => prev.map(c => {
      if (c.goods.id === itemId) {
        const nextQty = c.quantity + diff;
        if (nextQty > c.goods.stock) {
          alert(`Maaf, stok '${c.goods.name}' terbatas hanya ${c.goods.stock} porsi.`);
          return c;
        }
        return nextQty > 0 ? { ...c, quantity: nextQty } : null;
      }
      return c;
    }).filter((c): c is CartItem => c !== null));
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart(prev => prev.filter(c => c.goods.id !== itemId));
  };

  const handleBeliSekarangClick = (item: MarketItem) => {
    if (item.stock < 1) {
      alert(`Maaf, stok '${item.name}' sedang kosong.`);
      return;
    }
    // Standard direct purchase creates a single-item cart and triggers checkout
    setCart([{ goods: item, quantity: 1 }]);
    setChkAddress(user?.address || "");
    setChkPhone(user?.phone || "");
    setPaymentMethod("VoraPay");
    setIsCheckoutOpen(true);
  };

  const handleOpenCheckoutFromCart = () => {
    setChkAddress(user?.address || "");
    setChkPhone(user?.phone || "");
    setPaymentMethod("VoraPay");
    setIsOpenCart(false);
    setIsCheckoutOpen(true);
  };

  const handleProcessCheckout = () => {
    if (cart.length === 0) return;

    const cartBatch = [...cart];
    const address = chkAddress;
    const phone = chkPhone;
    const payMethod = paymentMethod;

    if (payMethod === "VoraPay") {
      if (voraPayBalance < cartTotalPayable) {
        alert(`Maaf, saldo VoraPay Anda (${formatPrice(voraPayBalance)}) tidak mencukupi untuk melakukan transaksi sebesar ${formatPrice(cartTotalPayable)}. Silakan Top Up terlebih dahulu di tab Dompet VoraPay!`);
        return;
      }
      if (setVoraPayBalance) {
        setVoraPayBalance(b => b - cartTotalPayable);
      }
      try {
        const storedTxs = localStorage.getItem("savebite_vorapay_txs");
        const list = storedTxs ? JSON.parse(storedTxs) : [];
        const newTx = {
          id: "tx_" + Date.now(),
          type: "purchase" as const,
          amount: cartTotalPayable,
          description: `Pembelian Grosir Sisa Pangan (${cartBatch.map(c => c.goods.name).join(", ")})`,
          timestamp: new Date().toLocaleString("id-ID") + " WIB",
          status: "Berhasil" as const
        };
        localStorage.setItem("savebite_vorapay_txs", JSON.stringify([newTx, ...list]));
      } catch (e) {
        console.error("Gagal menyimpan transaksi VoraPay:", e);
      }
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
                  status: "dipakai",
                  usedAt: new Date().toLocaleDateString("id-ID")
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

    setSelectedVoucherId("");
    setIsCheckoutOpen(false);
    setCart([]); // Clear cart
    startTrackingSimulation(cartBatch, address, phone, payMethod, cartTotalPayable);
  };

  const closeTracking = () => {
    setActiveItemsTracking([]);
    setTrackingStep(0);
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(p);
  };

  // Calculations for prices
  const cartSubtotal = cart.reduce((sum, c) => sum + (c.goods.discountPrice * c.quantity), 0);
  const selectedVoucher = claimedVouchers.find(v => v.id === selectedVoucherId);
  const voucherDiscount = selectedVoucher ? (Number(selectedVoucher.discountAmount) || 0) : 0;
  const cartTotalPayable = Math.max(0, cartSubtotal - voucherDiscount);

  if (user?.role === "mitra") {
    // Filter active items belonging to this specific mitra and matching search query
    const rawCatalog = items.filter(it => it.vendor?.toLowerCase() === user.username.toLowerCase());
    const myCatalog = rawCatalog.filter(it => 
      it.name.toLowerCase().includes(mitraSearchQuery.toLowerCase()) ||
      it.category.toLowerCase().includes(mitraSearchQuery.toLowerCase())
    );
    
    // Filter redeemed history belonging to this specific mitra
    let myRedeemedHistory: any[] = [];
    try {
      const storedHistory = localStorage.getItem("savebite_purchase_history");
      const list = storedHistory ? JSON.parse(storedHistory) : [];
      myRedeemedHistory = list.filter((o: any) => 
        o.status === "Sudah Ditukarkan (Hangus)" &&
        o.items.some((it: any) => it.vendor?.toLowerCase() === user.username.toLowerCase())
      );
    } catch (e) {
      console.error(e);
    }

    // Filter unredeemed customer orders that contain items from this specific mitra (for the simulated scanner)
    let pendingCustomerOrders: any[] = [];
    try {
      const storedHistory = localStorage.getItem("savebite_purchase_history");
      const list = storedHistory ? JSON.parse(storedHistory) : [];
      pendingCustomerOrders = list.filter((o: any) => 
        o.status === "Belum Ditukarkan" &&
        o.items.some((it: any) => it.vendor?.toLowerCase() === user.username.toLowerCase())
      );
    } catch (e) {
      console.error(e);
    }

    // Fetch current Mitra's wallet balance from the users list
    let mitraWalletBalance = voraPayBalance;
    try {
      const allUsers = getSavedUsers();
      const currentMitra = allUsers.find(u => u.username.toLowerCase() === user.username.toLowerCase());
      if (currentMitra && currentMitra.voraPayBalance !== undefined) {
        mitraWalletBalance = currentMitra.voraPayBalance;
      }
    } catch (e) {
      console.error(e);
    }

    return (
      <div className="space-y-8 animate-fadeIn text-slate-800" id="mitra-portal-container">
        {/* Portal Header */}
        <div className="bg-[#1e4620] text-[#fbf5dd] p-8 rounded-[24px] shadow-lg relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 z-10">
            <span className="text-xs font-mono tracking-[3px] text-[#a3e635] uppercase font-bold">
              PORTAL KEMITRAAN VORACYCLE
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight uppercase">
              {user.username}
            </h2>
            <p className="text-xs text-white/80 font-sans font-light max-w-xl">
              Selamat datang di dashboard mitra. Atur katalog makanan surplus berlebih Anda di pasar penyelamat pangan, kelola persediaan stok, dan verifikasi klaim kode QR penukaran makanan pelanggan secara instan.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-[10px] font-mono">
              <span className="bg-white/10 px-2.5 py-1 rounded-full text-white">📞 HP: {user.phone}</span>
              <span className="bg-white/10 px-2.5 py-1 rounded-full text-white">📍 Alamat: {user.address}</span>
            </div>
          </div>

          {/* Mitra balance card widget */}
          <div className="bg-white/95 text-[#1e4620] p-6 rounded-[20px] shadow-md z-10 flex flex-col justify-between min-w-[240px] border border-white/20">
            <div>
              <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-[#2e7d32] block">
                SALDO KEMITRAAN VORAPAY
              </span>
              <div className="text-3xl font-display font-black tracking-tight mt-1 text-[#1a1a1a]">
                {formatPrice(mitraWalletBalance)}
              </div>
            </div>
            <div className="text-[9px] font-mono text-[#555] mt-3 uppercase font-bold flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
              Sistem Penarikan Instan Aktif
            </div>

            <button
              type="button"
              onClick={() => setShowWithdrawModal(true)}
              className="mt-4 w-full bg-[#1e4620] hover:bg-[#132c14] text-white text-[10px] font-mono font-bold uppercase py-2.5 px-3 rounded-xl transition-all shadow-sm tracking-wider flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <span>💸 Tarik Saldo Ke Bank</span>
            </button>
          </div>

          {/* SVG Background illustration of plant */}
          <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M10 90 Q 50 10 90 90" stroke="white" strokeWidth="2" fill="none" />
            </svg>
          </div>
        </div>

        {/* Navigation tabs for Mitra */}
        <div className="flex border-b border-[#e2e2e2]">
          <button
            type="button"
            onClick={() => setMitraActiveTab("catalog")}
            className={`px-5 py-3 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              mitraActiveTab === "catalog"
                ? "border-[#2e7d32] text-[#2e7d32] bg-[#2e7d32]/5"
                : "border-transparent text-[#777] hover:text-[#1a1a1a]"
            }`}
          >
            🛍️ Katalog Makanan Saya ({myCatalog.length})
          </button>
          <button
            type="button"
            onClick={() => setMitraActiveTab("redeem")}
            className={`px-5 py-3 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              mitraActiveTab === "redeem"
                ? "border-[#2e7d32] text-[#2e7d32] bg-[#2e7d32]/5"
                : "border-transparent text-[#777] hover:text-[#1a1a1a]"
            }`}
          >
            🔑 Klaim Penukaran QR ({pendingCustomerOrders.length} Pending)
          </button>
          <button
            type="button"
            onClick={() => setMitraActiveTab("history")}
            className={`px-5 py-3 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              mitraActiveTab === "history"
                ? "border-[#2e7d32] text-[#2e7d32] bg-[#2e7d32]/5"
                : "border-transparent text-[#777] hover:text-[#1a1a1a]"
            }`}
          >
            📦 Riwayat Klaim Hangus ({myRedeemedHistory.length})
          </button>
          <button
            type="button"
            onClick={() => setMitraActiveTab("chat")}
            className={`px-5 py-3 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              mitraActiveTab === "chat"
                ? "border-[#2e7d32] text-[#2e7d32] bg-[#2e7d32]/5"
                : "border-transparent text-[#777] hover:text-[#1a1a1a]"
            }`}
          >
            💬 Hubungi Admin
          </button>
        </div>

        {/* TAB CONTENT: CATALOG MANAGEMENT */}
        {mitraActiveTab === "catalog" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left side: Add catalog form */}
            <div className="bg-white border border-[#e2e2e2] p-6 rounded-2xl shadow-xs h-fit space-y-5">
              <div className="border-b border-[#f0f0f0] pb-3">
                <h3 className="text-sm font-mono font-black text-[#1a1a1a] uppercase">Tambah Produk Surplus</h3>
                <p className="text-[11px] text-[#777] font-light font-sans mt-0.5">Input makanan sisa layak konsumsi atau sisa bahan segar toko Anda.</p>
              </div>

              <form onSubmit={handleAddCatalogItem} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Nama Makanan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Roti Manis Cokelat (Setengah Lusin)"
                    value={newCatalogForm.name}
                    onChange={e => setNewCatalogForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full text-xs font-sans px-3 py-2 border border-[#ccc] focus:outline-none focus:border-[#2e7d32] text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Kategori *</label>
                    <select
                      value={newCatalogForm.category}
                      onChange={e => setNewCatalogForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full text-xs font-sans px-2.5 py-2 border border-[#ccc] focus:outline-none focus:border-[#2e7d32] text-slate-800"
                    >
                      <option value="Siap Saji">Siap Saji</option>
                      <option value="Bakery">Bakery / Roti</option>
                      <option value="Daging">Daging / Protein</option>
                      <option value="Dairy">Dairy / Olahan Susu</option>
                      <option value="Sayuran">Sayuran / Buah</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Stok Porsi *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="10"
                      value={newCatalogForm.stock}
                      onChange={e => setNewCatalogForm(prev => ({ ...prev, stock: e.target.value }))}
                      className="w-full text-xs font-sans px-3 py-2 border border-[#ccc] focus:outline-none focus:border-[#2e7d32] text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Harga Asli (Rp) *</label>
                    <input
                      type="number"
                      required
                      placeholder="40000"
                      value={newCatalogForm.originalPrice}
                      onChange={e => setNewCatalogForm(prev => ({ ...prev, originalPrice: e.target.value }))}
                      className="w-full text-xs font-sans px-3 py-2 border border-[#ccc] focus:outline-none focus:border-[#2e7d32] text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Harga Diskon (Rp) *</label>
                    <input
                      type="number"
                      required
                      placeholder="15000"
                      value={newCatalogForm.discountPrice}
                      onChange={e => setNewCatalogForm(prev => ({ ...prev, discountPrice: e.target.value }))}
                      className="w-full text-xs font-sans px-3 py-2 border border-[#ccc] focus:outline-none focus:border-[#2e7d32] text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Info Kedaluwarsa *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Kedaluwarsa: Malam ini pukul 21.00"
                    value={newCatalogForm.expiryInfo}
                    onChange={e => setNewCatalogForm(prev => ({ ...prev, expiryInfo: e.target.value }))}
                    className="w-full text-xs font-sans px-3 py-2 border border-[#ccc] focus:outline-none focus:border-[#2e7d32] text-slate-800"
                  />
                </div>

                 <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Unggah Foto Makanan *</label>
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#ccc] hover:border-[#2e7d32] transition-all p-4 rounded-xl cursor-pointer relative bg-[#fafafa]">
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setNewCatalogForm(prev => ({ ...prev, image: reader.result as string }));
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    {newCatalogForm.image ? (
                      <div className="space-y-2 text-center w-full">
                        <img src={newCatalogForm.image} alt="Preview" className="w-full h-32 object-cover rounded-lg border border-neutral-200" />
                        <span className="text-[10px] text-emerald-700 font-mono font-bold block uppercase">✅ FOTO MAKANAN BERHASIL DIUNGGAH</span>
                        <span className="text-[9px] text-[#777] font-mono block">Klik atau seret file lain untuk mengganti</span>
                      </div>
                    ) : (
                      <div className="text-center py-2">
                        <span className="text-xl">📸</span>
                        <span className="block text-[11px] font-mono font-bold text-neutral-600 uppercase mt-1">SERET & LEPAS FOTO DI SINI</span>
                        <span className="block text-[9px] text-[#777] font-sans font-light">Atau klik untuk menelusuri berkas Anda</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/95 border border-transparent py-3 text-xs font-mono font-bold uppercase tracking-wider select-none shadow-md cursor-pointer transition-all mt-2"
                >
                  🚀 Pasarkan Produk Surplus
                </button>
              </form>
            </div>

            {/* Right side: Catalog listing table */}
            <div className="lg:col-span-2 bg-white border border-[#e2e2e2] p-6 rounded-2xl shadow-xs space-y-4">
              <div className="border-b border-[#f0f0f0] pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left">
                <div>
                  <h3 className="text-sm font-mono font-black text-[#1a1a1a] uppercase">Katalog Surplus Aktif Saya</h3>
                  <p className="text-[11px] text-[#777] font-light font-sans mt-0.5">Daftar menu makanan sisa/surplus yang sedang aktif dipajang di pasar penyelamat.</p>
                </div>
                <div className="w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="🔍 Cari nama atau kategori menu..."
                    value={mitraSearchQuery}
                    onChange={(e) => setMitraSearchQuery(e.target.value)}
                    className="w-full text-xs font-sans px-3 py-1.5 border border-neutral-300 rounded-lg focus:outline-none focus:border-[#2e7d32] text-slate-800"
                  />
                </div>
              </div>

              {myCatalog.length === 0 ? (
                <div className="py-20 text-center border border-dashed border-neutral-300 bg-neutral-50 rounded-2xl">
                  <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
                  {mitraSearchQuery ? (
                    <>
                      <p className="text-xs font-mono font-bold text-neutral-600 uppercase">Tidak Ada Hasil Cocok</p>
                      <p className="text-[11px] text-neutral-400 font-light mt-1 font-sans">
                        Tidak ada menu yang sesuai dengan pencarian "{mitraSearchQuery}".
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-mono font-bold text-neutral-600 uppercase">Katalog Masih Kosong</p>
                      <p className="text-[11px] text-neutral-400 font-light mt-1 font-sans">Gunakan formulir di sebelah kiri untuk memajang bahan makanan sisa Anda ke pasar!</p>
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myCatalog.map((goods) => (
                    <div key={goods.id} className="border border-[#e2e2e2] flex flex-col justify-between bg-[#fafafa] rounded-xl overflow-hidden text-left">
                      <div className="relative aspect-[16/10] overflow-hidden bg-white">
                        <img src={goods.image} alt={goods.name} className="w-full h-full object-cover" />
                        <span className="absolute top-2.5 left-2.5 bg-[#2e7d32] text-[#fbf5dd] px-2 py-0.5 text-[8px] font-mono uppercase tracking-widest font-bold">
                          {goods.category}
                        </span>
                      </div>

                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between bg-white">
                        <div>
                          <h4 className="text-xs font-display font-black text-neutral-800 uppercase leading-snug tracking-tight line-clamp-1">{goods.name}</h4>
                          <span className="text-[10px] text-red-600 font-mono font-semibold block">{goods.expiryInfo}</span>
                          <div className="flex gap-2.5 items-center mt-2">
                            <span className="text-[10px] font-mono text-[#777] line-through">{formatPrice(goods.originalPrice)}</span>
                            <span className="text-xs font-mono font-black text-emerald-700">{formatPrice(goods.discountPrice)}</span>
                          </div>
                        </div>

                        <div className="border-t border-[#f0f0f0] pt-2 flex items-center justify-between text-[11px] font-mono">
                          <span className="text-neutral-500 font-bold uppercase">Stok: {goods.stock} Porsi</span>
                          {itemToDelete === goods.id ? (
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[9px] text-red-600 font-bold">Hapus?</span>
                              <button
                                type="button"
                                onClick={() => {
                                  handleDeleteCatalogItem(goods.id);
                                  setItemToDelete(null);
                                }}
                                className="bg-red-600 hover:bg-red-700 text-white px-2 py-0.5 rounded text-[8px] font-bold uppercase cursor-pointer"
                              >
                                Ya
                              </button>
                              <button
                                type="button"
                                onClick={() => setItemToDelete(null)}
                                className="bg-neutral-200 hover:bg-neutral-300 text-neutral-700 px-2 py-0.5 rounded text-[8px] font-bold uppercase cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setItemToDelete(goods.id)}
                              className="text-red-600 hover:text-red-800 font-bold transition-colors uppercase text-[10px] cursor-pointer"
                            >
                              🗑️ Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB CONTENT: REDEEM CODE / SCANNER */}
        {mitraActiveTab === "redeem" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left side: Code entry and verification */}
            <div className="bg-white border border-[#e2e2e2] p-6 rounded-2xl shadow-xs h-fit space-y-5">
              <div className="border-b border-[#f0f0f0] pb-3">
                <h3 className="text-sm font-mono font-black text-[#1a1a1a] uppercase">Klaim Kode Penukaran</h3>
                <p className="text-[11px] text-[#777] font-light font-sans mt-0.5">Input nomor kode penukaran QR yang diserahkan pelanggan.</p>
              </div>

              {redeemErrorMsg && (
                <div className="p-4 bg-rose-50 border-l-2 border-rose-500 text-rose-800 text-xs font-mono flex items-start gap-2 animate-shake">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <strong className="font-bold uppercase">Klaim Gagal:</strong>
                    <p className="font-sans font-light mt-0.5">{redeemErrorMsg}</p>
                  </div>
                </div>
              )}

              {redeemSuccessMsg && (
                <div className="p-4 bg-emerald-50 border-l-2 border-emerald-500 text-emerald-900 text-xs font-mono space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                    <div>
                      <strong className="font-bold uppercase">Klaim Berhasil!</strong>
                      <p className="font-sans font-light mt-0.5">{redeemSuccessMsg}</p>
                    </div>
                  </div>

                  {scannedItemsDetails.length > 0 && (
                    <div className="bg-white p-3 border border-emerald-100 rounded-lg space-y-1.5">
                      <span className="block text-[8px] font-mono text-neutral-500 font-bold uppercase tracking-wider">Bahan Pangan Ditukarkan:</span>
                      {scannedItemsDetails.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-[10px] font-mono">
                          <span className="truncate text-neutral-700 uppercase font-bold">{it.name} x{it.quantity}</span>
                          <span className="text-[#2e7d32]">{formatPrice(it.price * it.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-[#555] mb-1">Kode Alfanumerik QR *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Contoh: VRC-192803"
                      value={redemptionInput}
                      onChange={e => setRedemptionInput(e.target.value)}
                      className="w-full text-xs font-mono font-bold px-3 py-2 border border-[#ccc] focus:outline-none focus:border-[#2e7d32] text-slate-800 uppercase tracking-widest text-center"
                    />
                    <button
                      type="button"
                      onClick={() => handleVerifyRedemption(redemptionInput)}
                      className="bg-[#2e7d32] text-white hover:bg-[#2e7d32]/95 px-4 font-mono font-bold text-xs uppercase"
                    >
                      Klaim
                    </button>
                  </div>
                </div>

                <div className="relative border-t border-[#f0f0f0] pt-4">
                  <button
                    type="button"
                    onClick={() => setIsScannerOpen(true)}
                    className="w-full bg-slate-900 text-[#fbf5dd] hover:bg-slate-850 border border-transparent py-3.5 text-xs font-mono font-bold uppercase tracking-widest select-none shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
                  >
                    <QrCode className="w-4 h-4 text-[#a3e635]" />
                    <span>📷 Buka Kamera QR Scanner</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right side: Mock Camera Scanning screen */}
            <div className="lg:col-span-2 bg-white border border-[#e2e2e2] p-6 rounded-2xl shadow-xs space-y-4">
              <div className="border-b border-[#f0f0f0] pb-3">
                <h3 className="text-sm font-mono font-black text-[#1a1a1a] uppercase">Simulasi Scan QR Pelanggan</h3>
                <p className="text-[11px] text-[#777] font-light font-sans mt-0.5">Sistem simulasi kamera untuk melacak kode QR aktif yang dibeli pelanggan di toko Anda.</p>
              </div>

              {isScannerOpen ? (
                <div className="space-y-4">
                  {/* Smartphone-like camera frame container */}
                  <div className="relative aspect-[16/9] w-full max-w-lg mx-auto bg-slate-950 rounded-2xl overflow-hidden border-4 border-slate-800 flex flex-col justify-between p-6">
                    {/* Floating HUD elements */}
                    <div className="flex justify-between items-center text-[9px] font-mono text-[#a3e635] font-black tracking-wider uppercase z-10">
                      <span>● SCANNER AKTIF</span>
                      <span className="animate-pulse">FPS: 60.0</span>
                    </div>

                    {/* QR Finder guide outline targeting center */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-40 h-40 border-2 border-dashed border-[#a3e635] relative flex items-center justify-center">
                        {/* Red Laser scan bar moving up & down */}
                        <div className="absolute left-0 right-0 h-0.5 bg-[#a3e635] shadow-[0_0_8px_#a3e635] animate-[bounce_2s_infinite]" />
                        <span className="text-[8px] font-mono text-[#a3e635] uppercase font-bold text-center tracking-widest mt-32 bg-slate-950/80 px-2 py-0.5">TEMPATKAN QR DI SINI</span>
                      </div>
                    </div>

                    <div className="text-center text-[9px] font-mono text-slate-400 font-medium uppercase mt-auto z-10">
                      Menunggu pelanggan menunjukkan kode penukaran QR...
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="block text-[10px] font-mono text-neutral-500 uppercase font-black">
                      [DATA SIMULATOR] PESANAN BELUM DITUKARKAN OLEH PELANGGAN:
                    </span>

                    {pendingCustomerOrders.length === 0 ? (
                      <div className="p-4 border border-dashed border-neutral-200 bg-neutral-50 text-center text-xs font-sans text-neutral-500">
                        Belum ada pelanggan yang membeli produk dari toko Anda baru-baru ini. Cobalah login sebagai akun user lain ("Paul" dll), beli produk surplus {user.username} di "Food Rescue Market" untuk menghasilkan Kode QR!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {pendingCustomerOrders.map((order: any) => (
                          <div key={order.id} className="bg-[#fcfcfa] border border-neutral-200 p-4 rounded-xl flex flex-col justify-between space-y-3">
                            <div className="flex justify-between items-start text-[10px] font-mono">
                              <div>
                                <span className="block text-neutral-400">PEMBELI:</span>
                                <strong className="text-neutral-800 uppercase">{order.username}</strong>
                              </div>
                              <div className="text-right">
                                <span className="block text-neutral-400">KODE QR:</span>
                                <strong className="text-emerald-700 font-bold bg-emerald-50 px-1.5 border border-emerald-100 uppercase tracking-widest">{order.redemptionCode}</strong>
                              </div>
                            </div>

                            <div className="border-t border-dashed border-neutral-100 pt-2 space-y-1">
                              {order.items.map((it: any, idx: number) => (
                                <div key={idx} className="flex justify-between text-[10px] font-mono text-[#555]">
                                  <span className="truncate max-w-[140px] font-bold uppercase">{it.name} x{it.quantity}</span>
                                  <span>{formatPrice(it.price * it.quantity)}</span>
                                </div>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setIsScannerOpen(false);
                                setRedemptionInput(order.redemptionCode);
                                handleVerifyRedemption(order.redemptionCode);
                              }}
                              className="w-full bg-slate-900 hover:bg-slate-850 text-white font-mono text-[9px] py-2 uppercase font-black tracking-wider transition-all cursor-pointer"
                            >
                              ⚡ Simulasi Pindai Kode: {order.redemptionCode}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsScannerOpen(false)}
                      className="text-xs font-mono font-bold text-slate-500 hover:text-slate-800 uppercase block text-center py-2"
                    >
                      Tutup Simulasi Scanner
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center border border-dashed border-neutral-200 bg-neutral-50 rounded-2xl flex flex-col items-center justify-center space-y-3">
                  <QrCode className="w-12 h-12 text-slate-300" />
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-neutral-600 uppercase">Kamera Scanner Tertutup</p>
                    <p className="text-[11px] text-neutral-400 font-light max-w-sm font-sans mx-auto">Klik tombol hitam di sebelah kiri untuk membuka layar simulasi kamera scanner dan memindai QR code transaksi.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsScannerOpen(true)}
                    className="bg-slate-900 text-white px-4 py-2 font-mono text-[10px] uppercase font-bold"
                  >
                    Buka Simulator Kamera Scanner
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB CONTENT: REDEEMED HISTORY */}
        {mitraActiveTab === "history" && (
          <div className="bg-white border border-[#e2e2e2] p-6 rounded-2xl shadow-xs space-y-5">
            <div className="border-b border-[#f0f0f0] pb-3">
              <h3 className="text-sm font-mono font-black text-[#1a1a1a] uppercase">Riwayat Penukaran Hangus</h3>
              <p className="text-[11px] text-[#777] font-light font-sans mt-0.5">Catatan seluruh transaksi kode QR pelanggan yang sudah berhasil diklaim dan hangus di toko Anda.</p>
            </div>

            {myRedeemedHistory.length === 0 ? (
              <div className="py-20 text-center border border-dashed border-neutral-300 bg-neutral-50 rounded-2xl">
                <CheckCircle className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
                <p className="text-xs font-mono font-bold text-neutral-600 uppercase">Belum Ada Transaksi Sukses</p>
                <p className="text-[11px] text-neutral-400 font-light mt-1 font-sans">Belum ada pelanggan yang menukarkan kode QR makanan surplus di kasir Anda.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myRedeemedHistory.map((rec) => {
                  const myItems = rec.items.filter((it: any) => it.vendor?.toLowerCase() === user.username.toLowerCase());
                  const totalPorsi = myItems.reduce((sum: number, it: any) => sum + it.quantity, 0);
                  const baseIncome = myItems.reduce((sum: number, it: any) => sum + it.price * it.quantity, 0);
                  const potongan = Math.round(baseIncome * 0.007);
                  const netPayout = baseIncome - potongan;

                  return (
                    <div key={rec.id} className="border border-[#e2e2e2] bg-white p-5 rounded-xl space-y-3 shadow-xs">
                      <div className="flex justify-between items-start border-b border-neutral-100 pb-2.5">
                        <div className="text-[10px] font-mono">
                          <span className="block text-neutral-400">ID PENUKARAN:</span>
                          <strong className="text-neutral-700 uppercase">{rec.redemptionCode}</strong>
                        </div>
                        <div className="text-right text-[10px] font-mono">
                          <span className="text-rose-600 font-bold uppercase">✘ HANGUS (REDEEMED)</span>
                          <span className="block text-neutral-400 mt-0.5">{rec.date}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="block text-[8px] font-mono text-neutral-400 font-bold uppercase">ITEMS DITARIK:</span>
                        {myItems.map((it: any, idx: number) => (
                          <div key={idx} className="flex justify-between text-[11px] font-mono text-slate-700">
                            <span className="truncate uppercase font-bold">{it.name} x{it.quantity}</span>
                            <span>{formatPrice(it.price * it.quantity)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="bg-emerald-50/50 border border-emerald-100/60 p-3 rounded-lg flex justify-between items-center text-[10px] font-mono">
                        <div>
                          <div className="text-slate-500">Pelanggan: <strong className="text-neutral-700 uppercase">{rec.username}</strong></div>
                          <div className="text-slate-500">Potongan Fee Admin (0.7%): <strong className="text-rose-600">-{formatPrice(potongan)}</strong></div>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] text-neutral-400 uppercase font-black">Pendapatan Bersih VoraPay:</span>
                          <strong className="block text-sm text-[#2e7d32] font-black">{formatPrice(netPayout)}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: SUPPORT CHAT WITH ADMIN */}
        {mitraActiveTab === "chat" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
            {/* Panel Chat Live Support */}
            <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col h-[520px] justify-between">
              <div className="flex items-center space-x-3 border-b border-neutral-100 pb-4">
                <div className="p-2.5 bg-emerald-50 rounded-2xl">
                  <MessageSquare className="w-5 h-5 text-[#2e7d32]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">Hubungi Admin Platform</h3>
                  <span className="text-[10px] font-mono text-[#2e7d32] font-bold uppercase">KIRIM PESAN PERTANYAAN KEMITRAAN & OPERASIONAL</span>
                </div>
              </div>

              {/* Chat Message Box */}
              <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-1">
                {mitraSupportMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-neutral-400 space-y-2">
                    <span className="text-3xl">💬</span>
                    <h4 className="text-xs font-bold text-neutral-700">Belum Ada Riwayat Pesan</h4>
                    <p className="text-[11px] text-neutral-400 max-w-sm">
                      Kirimkan pesan pertama Anda kepada Admin VoraCycle. Pertanyaan mengenai sinkronisasi pembayaran, bantuan logistik penjemputan, atau kendala sistem akan direspon langsung di sini.
                    </p>
                  </div>
                ) : (
                  mitraSupportMessages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === user?.username ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] rounded-3xl p-3.5 text-xs leading-relaxed space-y-0.5 ${
                        msg.sender === user?.username
                          ? "bg-[#2e7d32] text-[#fbf5dd] rounded-br-none"
                          : "bg-amber-50 border border-amber-200 text-neutral-850 rounded-bl-none"
                      }`}>
                        <span className="text-[9px] font-mono uppercase font-bold block opacity-65">
                          {msg.sender === user?.username ? "MITRA (ANDA)" : "ADMIN VORACYCLE"}
                        </span>
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        <span className={`block text-[8px] text-right font-mono font-bold mt-1 ${
                          msg.sender === user?.username ? "text-emerald-200" : "text-neutral-500"
                        }`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Input section */}
              <form onSubmit={handleSendMitraMessage} className="pt-3 border-t border-neutral-100 flex items-center space-x-3">
                <input
                  type="text"
                  placeholder="Ketik pesan pertanyaan, laporan kendala bayar, atau bantuan teknis..."
                  value={mitraSupportInput}
                  onChange={(e) => setMitraSupportInput(e.target.value)}
                  className="flex-1 bg-neutral-50 border border-[#ccc] focus:border-[#1a1a1a] text-xs px-4 py-3 rounded-2xl outline-none transition-all font-sans"
                />
                <button
                  type="submit"
                  disabled={!mitraSupportInput.trim()}
                  className="bg-zinc-900 hover:bg-black text-white p-3 rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Panel Keterangan SLA di Samping */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-neutral-50 border border-neutral-200 rounded-3xl p-5 text-xs space-y-4">
                <div className="p-3 bg-white border border-neutral-150 rounded-2xl space-y-1">
                  <span className="font-bold text-neutral-800 block">Bagaimana Cara Kerjanya?</span>
                  <p className="text-neutral-500 font-light text-[11px] leading-relaxed">
                    Pesan Anda dikirimkan langsung ke dashboard owner/admin secara instan. Ketika Admin memberikan tanggapan atau instruksi baru, balasan akan langsung muncul di panel obrolan ini secara dinamis.
                  </p>
                </div>

                <div className="p-3 bg-white border border-neutral-150 rounded-2xl space-y-1">
                  <span className="font-bold text-neutral-800 block">SLA Respon Pimpinan</span>
                  <p className="text-neutral-500 font-light text-[11px] leading-relaxed">
                    Admin memonitor pesan masuk dari seluruh mitra usaha 24 jam sehari secara berkala. Pastikan menyertakan keterangan lengkap atau ID transaksi jika ada kendala finansial.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WITHDRAWAL TO BANK MODAL OVERLAY */}
        {showWithdrawModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowWithdrawModal(false)} />
            <div className="relative w-full max-w-md bg-white border border-neutral-100 p-6 sm:p-8 z-10 text-left space-y-6 shadow-2xl rounded-3xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-start pb-3 border-b border-neutral-100">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 block">PENARIKAN SALDO KEMITRAAN</span>
                  <h3 className="text-base font-display font-black text-neutral-900 uppercase">Tarik Uang Ke Bank</h3>
                </div>
                <button
                  onClick={() => setShowWithdrawModal(false)}
                  className="p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleWithdrawFunds} className="space-y-4 text-xs font-sans">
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
                    {[20000, 50000, 100000, 250000, 500000, 1000000].map((val) => (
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
      </div>
    );
  }

  return (
    <div className="space-y-8" id="marketplace-tab-container">
      {/* Title Header with Floating Cart Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e2e2] pb-6">
        <div>
          <span className="text-[11px] font-mono tracking-[2px] text-[#2e7d32] font-bold block mb-1">
            TOKO BAHAN MAKANAN BERLEBIH LAYAK KONSUMSI
          </span>
          <h2 className="text-3xl font-display font-bold text-[#1a1a1a] tracking-tight uppercase">
            PASAR SURPLUS BAHAN
          </h2>
          <p className="text-xs text-[#555555] font-light mt-1 max-w-2xl">
            Katalog pangan sisa atau bahan makanan berlebih dari toko dan restoran lokal dengan diskon besar-besaran, dikirim instan dengan kurir cepat. Bisa belanja sekaligus beberapa jenis bahan segar pilihan dapur Anda!
          </p>
        </div>

        {/* Dynamic Cart Summary Widget with ShoppingBag badge */}
        <button
          type="button"
          onClick={() => setIsOpenCart(true)}
          className="relative bg-[#2e7d32] hover:bg-[#2e7d32]/90 text-[#fbf5dd] px-5 py-3 text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-2 shrink-0 select-none shadow-md cursor-pointer border border-[#2e7d32]/25"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>KERANJANG BELANJA ({cart.reduce((total, c) => total + c.quantity, 0)})</span>
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold border border-white">
              {cart.reduce((tot, c) => tot + c.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      {/* Sub-tab view selections */}
      <div className="flex border-b border-neutral-200 mt-2">
        <button
          type="button"
          onClick={() => setActiveSubView("catalog")}
          className={`px-5 py-3 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            activeSubView === "catalog"
              ? "border-[#2e7d32] text-[#2e7d32] bg-[#2e7d32]/5"
              : "border-transparent text-neutral-500 hover:text-neutral-800"
          }`}
        >
          🥬 Katalog Surplus Belanja
        </button>
        <button
          type="button"
          id="btn-view-purchase-history"
          onClick={() => setActiveSubView("history")}
          className={`px-5 py-3 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubView === "history"
              ? "border-[#2e7d32] text-[#2e7d32] bg-[#2e7d32]/5"
              : "border-transparent text-neutral-500 hover:text-neutral-800"
          }`}
        >
          📦 Riwayat Belanja Saya ({purchaseHistory.length})
        </button>
      </div>

      {activeSubView === "catalog" ? (
        /* Grid of marketplace goods */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {items.map((goods) => (
            <div 
              key={goods.id}
              className={`bg-white border ${
                goods.isSold ? "border-[#e2e2e2] opacity-60" : "border-[#ccc] shadow-sm"
              } flex flex-col justify-between`}
              id={`market-item-${goods.id}`}
            >
              {/* Full-bleed Photo Aspect Ratio 16:10 */}
              <div className="relative aspect-[16/10] overflow-hidden bg-[#fafafa]">
                <img 
                  src={goods.image} 
                  alt={goods.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
                />
                {/* Category overlay */}
                <div className="absolute top-3 left-3 bg-[#2e7d32] py-1 px-2.5 border border-[#2e7d32]/30 text-[9px] font-mono font-bold tracking-widest uppercase text-[#fbf5dd]">
                  {goods.category}
                </div>

                {/* Distance distance badge */}
                <div className="absolute bottom-3 right-3 bg-white/95 flex items-center space-x-1 py-1 px-2 text-[9px] font-mono font-semibold text-[#555555] border border-[#e2e2e2] shadow-sm">
                  <MapPin className="w-3 h-3 text-[#e22718]" />
                  <span>{goods.distance}</span>
                </div>
              </div>

              {/* Body Info */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] font-mono text-[#555555] uppercase block flex items-center mb-1">
                    <Store className="w-3 h-3 justify-center shrink-0 mr-1 text-[#2e7d32]" />
                    {goods.vendor}
                  </span>
                  <h3 className="text-base font-display font-bold text-[#1a1a1a] leading-tight uppercase line-clamp-2">
                    {goods.name}
                  </h3>
                  <div className="flex flex-col space-y-1.5 mt-2.5">
                    <span className="text-[11px] font-mono text-[#e22718]">
                      {goods.expiryInfo}
                    </span>
                    <div className="flex items-center space-x-1 font-mono text-[10.5px]">
                      <span className="text-[#555]">Stok Resto:</span>
                      <span className={`font-bold uppercase ${
                        goods.isSold || (goods.stock || 0) <= 0 
                          ? "text-rose-600 bg-rose-50 px-1 py-0.5 border border-rose-100" 
                          : "text-emerald-700 bg-emerald-50 px-1 py-0.5 border border-emerald-100"
                      }`}>
                        {goods.isSold || (goods.stock || 0) <= 0 ? "STOK HABIS" : `${goods.stock} Porsi Tersedia`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Price Calculation */}
                <div className="border-t border-[#e2e2e2] pt-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-[#777777] line-through block">
                      {formatPrice(goods.originalPrice)}
                    </span>
                    <span className="text-sm font-bold text-[#1a1a1a] font-mono">
                      {formatPrice(goods.discountPrice)}
                    </span>
                  </div>

                  <div className="bg-[#2e7d32]/10 border border-[#2e7d32]/30 text-[10px] px-2 py-0.5 text-[#2e7d32] font-mono font-bold">
                    SAVE {Math.round((1 - goods.discountPrice / goods.originalPrice) * 100)}%
                  </div>
                </div>

                {/* Buy CTA - allows direct cart add */}
                <div className="pt-2">
                  {goods.isSold ? (
                    <button
                      disabled
                      className="w-full bg-[#f0f0f0] border border-[#e2e2e2] text-[#888888] py-3 text-xs font-display font-medium tracking-[1.5px] uppercase"
                    >
                      HABIS / TERJUAL
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(goods)}
                        className="bg-white text-[#2e7d32] border border-[#2e7d32] hover:bg-[#2e7d32]/5 py-3 text-[10px] font-display font-bold tracking-[1px] transition-all uppercase flex items-center justify-center space-x-1"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 shrink-0 text-[#2e7d32]" />
                        <span>+ KERANJANG</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBeliSekarangClick(goods)}
                        className="bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-transparent py-3 text-[10px] font-display font-bold tracking-[1px] transition-all uppercase flex items-center justify-center space-x-1"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-[#fbf5dd]" />
                        <span>BELI</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Purchase History list */
        <div className="space-y-6 animate-fadeIn" id="user-purchase-history-section">
          {purchaseHistory.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-neutral-300 bg-neutral-50 rounded-2xl">
              <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
              <p className="text-xs font-mono font-bold text-neutral-600 uppercase">Belum ada Riwayat Belanja</p>
              <p className="text-[11px] text-neutral-400 font-light mt-1 font-sans">Anda belum pernah membeli sisa pangan lezat dari pasar surplus ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {purchaseHistory.map((rec) => (
                <div key={rec.id} className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm space-y-4">
                  {/* Order header */}
                  <div className="flex justify-between items-start border-b border-neutral-100 pb-3">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">ID Transaksi</span>
                      <strong className="text-xs font-mono font-bold text-neutral-700 uppercase">{rec.id}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-emerald-600 uppercase tracking-wider block font-bold">✔ {rec.status}</span>
                      <span className="text-[9px] text-neutral-500 font-mono block mt-0.5">{rec.date}</span>
                    </div>
                  </div>

                  {/* List of items in the order */}
                  <div className="space-y-3">
                    {rec.items?.map((it: any) => (
                      <div key={it.id} className="flex items-center gap-3 border-b border-dashed border-neutral-50 pb-2 last:border-0 last:pb-0">
                        <div className="w-12 h-12 relative rounded-lg overflow-hidden border border-neutral-200 shrink-0 bg-neutral-50">
                          <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-neutral-800 uppercase truncate leading-snug">{it.name}</h4>
                          <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 border border-emerald-100 uppercase font-bold text-[8px] font-mono mt-1 inline-block">
                            {it.category}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-mono font-semibold text-neutral-800 block">x{it.quantity} Porsi</span>
                          <span className="text-[10px] font-mono text-neutral-500">{formatPrice(it.price)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pricing and dispatch footer details */}
                  <div className="bg-neutral-50/50 border border-[#eee] p-3 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs font-mono">
                    <div className="space-y-0.5 text-[9px] text-neutral-500 leading-tight">
                      <div>Metode Bayar: <strong className="text-neutral-700">{rec.paymentMethod}</strong></div>
                      <div className="truncate max-w-[220px]">Kirim Ke: <strong className="text-neutral-700">{rec.address} (HP: {rec.phone})</strong></div>
                    </div>
                    <div className="text-left sm:text-right shrink-0 self-stretch sm:self-center border-t sm:border-t-0 border-neutral-200/50 pt-2 sm:pt-0">
                      <span className="text-[9px] text-neutral-400 block uppercase font-bold">Total Pembayaran:</span>
                      <strong className="text-sm text-[#2e7d32] font-bold">{formatPrice(rec.amountPaid)}</strong>
                    </div>
                  </div>

                  {/* QR Code Expansion Block */}
                  {rec.redemptionCode && (
                    <div className="border-t border-[#f0f0f0] pt-3">
                      <button
                        type="button"
                        onClick={() => setExpandedOrderId(expandedOrderId === rec.id ? null : rec.id)}
                        className={`w-full py-2 text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          rec.status === "Belum Ditukarkan"
                            ? "bg-[#2e7d32]/5 text-[#2e7d32] hover:bg-[#2e7d32]/10 border border-[#2e7d32]/20"
                            : "bg-neutral-50 text-neutral-400 hover:bg-neutral-100 border border-neutral-200"
                        }`}
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>
                          {expandedOrderId === rec.id
                            ? "TUTUP KODE QR PENUKARAN"
                            : rec.status === "Belum Ditukarkan"
                            ? "🎫 TAMPILKAN KODE QR PENUKARAN"
                            : "✘ TAMPILKAN QR HANGUS (SUDAH KLAIM)"}
                        </span>
                      </button>

                      {expandedOrderId === rec.id && (
                        <div className="bg-[#fafafa] border border-neutral-200 p-4 rounded-xl mt-3 text-center space-y-3 relative overflow-hidden">
                          <span className="block text-[8px] font-mono font-bold tracking-widest text-[#2e7d32] uppercase">
                            {rec.status === "Belum Ditukarkan"
                              ? "🎟️ TUNJUKKAN QR BERIKUT DI KASIR"
                              : "✘ KODE QR INI SUDAH HANGUS"}
                          </span>

                          <div className="w-24 h-24 mx-auto bg-white p-2 border border-neutral-200 relative flex flex-col justify-between items-center group">
                            <div className="grid grid-cols-5 gap-0.5 w-full h-full opacity-90">
                              <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" />
                              <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" />
                              <div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" />
                              <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" />
                              <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" />
                            </div>

                            {rec.status === "Belum Ditukarkan" ? (
                              <div className="absolute inset-x-0 h-0.5 bg-[#2e7d32] shadow-[0_0_6px_#2e7d32] top-1/2 animate-[bounce_2s_infinite]" />
                            ) : (
                              <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                                <span className="text-[9px] font-mono font-black text-rose-600 border border-rose-600 px-1 rotate-12 uppercase tracking-wide bg-white">
                                  REDEEMED
                                </span>
                              </div>
                            )}
                          </div>

                          <div>
                            <span className="text-xs font-mono font-black text-neutral-800 tracking-widest bg-neutral-100 border border-neutral-200 px-2.5 py-1 rounded">
                              {rec.redemptionCode}
                            </span>
                          </div>

                          <div className="text-[9px] text-neutral-500 font-sans max-w-sm mx-auto leading-relaxed">
                            {rec.status === "Belum Ditukarkan"
                              ? "Tunjukkan QR/Kode di atas ke kasir Mitra saat mengambil pesanan Anda di restoran."
                              : "Transaksi penukaran selesai. Bahan pangan otomatis dipindahkan ke kulkas digital Anda."}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SHOPPING CART DRAWER / SIDE OVERLAY PANEL */}
      {isOpenCart && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backlayer */}
          <div 
            onClick={() => setIsOpenCart(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity" 
          />
          
          <div className="relative w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl z-10 border-l border-[#ccc] text-slate-800">
            {/* Header */}
            <div className="p-6 border-b border-[#e2e2e2] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5 text-[#2e7d32]" />
                <h3 className="text-lg font-display font-black text-[#1a1a1a] uppercase">KERANJANG SURPLUS</h3>
              </div>
              <button 
                onClick={() => setIsOpenCart(false)}
                className="p-1 border border-[#ccc] hover:border-[#1a1a1a] text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List with scroll */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-center space-y-3">
                  <ShoppingCart className="w-12 h-12 text-[#ccc]" />
                  <p className="text-xs text-neutral-500 uppercase font-mono tracking-wider">KERANJANG BELANJA SURPLUS KOSONG</p>
                  <p className="text-[11px] text-neutral-400 font-sans font-light">Tambahkan bahan sisa lezat untuk menyelamatkannya dari pembaziran.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.goods.id} className="flex items-start space-x-3 p-3 bg-[#fafafa] border border-[#e2e2e2]">
                    <img 
                      src={item.goods.image} 
                      alt={item.goods.name} 
                      className="w-16 h-16 object-cover border border-[#ccc] shrink-0" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-mono text-[#555] uppercase block">{item.goods.vendor}</span>
                      <h4 className="text-xs font-bold text-[#1a1a1a] uppercase leading-tight truncate">{item.goods.name}</h4>
                      <p className="text-xs font-mono font-bold text-[#2e7d32] mt-1">{formatPrice(item.goods.discountPrice)}</p>
                      
                      {/* Quantity adjusting layout */}
                      <div className="flex items-center space-x-2 mt-2.5">
                        <button 
                          onClick={() => handleUpdateQuantity(item.goods.id, -1)}
                          className="w-6 h-6 border border-[#ccc] bg-white flex items-center justify-center text-xs hover:border-[#2e7d32]"
                        >
                          <Minus className="w-3 h-3 text-slate-700" />
                        </button>
                        <span className="text-xs font-mono font-bold px-2">{item.quantity}</span>
                        <button 
                          onClick={() => handleUpdateQuantity(item.goods.id, 1)}
                          className="w-6 h-6 border border-[#ccc] bg-white flex items-center justify-center text-xs hover:border-[#2e7d32]"
                        >
                          <Plus className="w-3 h-3 text-slate-700" />
                        </button>

                        <button 
                          onClick={() => handleRemoveFromCart(item.goods.id)}
                          className="ml-auto p-1.5 border border-[#ccc] text-red-500 hover:text-red-700 hover:border-red-500 bg-white"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary & Action */}
            <div className="p-6 border-t border-[#e2e2e2] bg-[#fafafa] space-y-4">
              <div className="flex justify-between items-center text-sm font-mono text-slate-700">
                <span>SUBTOTAL PANGAN:</span>
                <span className="font-bold text-neutral-800">{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="text-[10px] text-zinc-400 font-sans leading-tight">
                * Ongkir instan otomatis dipotong menggunakan Kupon Sinergi secara gratis.
              </div>
              
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleOpenCheckoutFromCart}
                className="w-full bg-[#2e7d32] text-white hover:bg-[#2e7d32]/90 font-display font-bold py-3.5 text-xs uppercase tracking-wider disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>LANJUT KE CHECKOUT ({cart.reduce((tot, c) => tot + c.quantity, 0)} MAKANAN)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MULTI-ITEM CHECKOUT MODAL DIALOG */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#ccc] max-w-lg w-full p-6 space-y-5 relative rounded-none shadow-2xl text-[#1a1a1a] my-8 max-h-[90vh] overflow-y-auto">
            {/* Close button */}
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-none border border-[#ccc] text-[#7e7e7e] hover:text-[#1a1a1a] hover:border-[#1a1a1a] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="border-b border-[#e2e2e2] pb-3">
              <span className="text-[10px] font-mono tracking-[2px] text-[#2e7d32] font-extrabold block mb-1">
                KONFIRMASI CHECKOUT BELANJA SURPLUS DAPUR
              </span>
              <h3 className="text-xl font-display font-black text-[#1a1a1a] uppercase">
                FORMULIR CHECKOUT STRUKTUR BANYAK BARANG
              </h3>
            </div>

            {/* Items list detail */}
            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
              <span className="text-[9px] font-mono text-[#555] uppercase font-bold block mb-1.5">DAFTAR PENYELAMATAN KONSUMSI:</span>
              {cart.map((item) => (
                <div key={item.goods.id} className="flex items-center justify-between p-2.5 bg-[#fafafa] border border-[#e2e2e2] text-xs">
                  <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                    <img 
                      src={item.goods.image} 
                      alt={item.goods.name} 
                      className="w-10 h-10 object-cover border border-[#ccc] shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="truncate pr-2">
                      <h4 className="font-bold text-[#1a1a1a] uppercase leading-tight truncate">{item.goods.name}</h4>
                      <span className="text-[9px] text-[#777] block font-mono">Toko: {item.goods.vendor}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-mono text-[#7e7e7e] block">{item.quantity} x {formatPrice(item.goods.discountPrice)}</span>
                    <span className="font-mono font-bold text-xs text-[#2e7d32]">{formatPrice(item.goods.discountPrice * item.quantity)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery address & phone */}
            <div className="space-y-3 text-xs font-sans">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">
                  Alamat Pengantaran Dapur Lengkap
                </label>
                <textarea
                  value={chkAddress}
                  onChange={(e) => setChkAddress(e.target.value)}
                  placeholder="Masukkan alamat lengkap rumah/dapur Anda..."
                  rows={2}
                  className="w-full bg-white border border-[#ccc] focus:border-[#2e7d32] p-2.5 outline-none text-xs text-[#1a1a1a] resize-none font-sans font-medium"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">
                  Nomor Telepon / WhatsApp Pembeli
                </label>
                <input
                  type="text"
                  value={chkPhone}
                  onChange={(e) => setChkPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full bg-white border border-[#ccc] focus:border-[#2e7d32] p-2.5 outline-none text-xs text-[#1a1a1a] font-mono font-medium"
                  required
                />
              </div>

              {/* Payment selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold text-[#555] uppercase block">
                  Metode Pembayaran Sinergi
                </label>
                <div className="mt-1.5">
                  <div
                    className="p-3 border font-mono text-xs text-left uppercase transition-all flex flex-col justify-between border-[#2e7d32] bg-[#2e7d32]/5 text-[#2e7d32] font-bold rounded-xl"
                  >
                    <span className="flex items-center space-x-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#2e7d32] inline-block"></span>
                      <span>VoraPay Wallet</span>
                    </span>
                    <span className="text-[10px] text-emerald-800 font-bold mt-1 bg-emerald-100/60 px-2 py-0.5 rounded-md self-start">
                      Saldo Anda: {formatPrice(voraPayBalance)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Voucher Selection Dropdown */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[10px] font-mono font-bold text-emerald-800 uppercase block">
                Pakai Voucher Hadiah Aktif Anda
              </label>
              {claimedVouchers.length === 0 ? (
                <div className="p-3 bg-neutral-50 border border-neutral-200 text-[9.5px] font-mono text-zinc-500 uppercase text-center rounded-none select-none">
                  Tidak ada voucher aktif. Dapatkan voucher dari menu Papan Peringkat / Tab Owner!
                </div>
              ) : (
                <select
                  value={selectedVoucherId}
                  onChange={(e) => setSelectedVoucherId(e.target.value)}
                  className="w-full bg-emerald-50 border border-[#2e7d32]/30 text-neutral-800 p-2.5 outline-none focus:border-[#2e7d32] text-xs font-mono font-bold uppercase rounded-none cursor-pointer"
                >
                  <option value="">-- PILIH VOUCHER POTONGAN BELANJA --</option>
                  {claimedVouchers.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.name} (POTONGAN: Rp {v.discountAmount.toLocaleString("id-ID")})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Price breakdown */}
            <div className="border-t border-[#ccc] pt-3 text-xs font-mono space-y-1 text-slate-700">
              <div className="flex justify-between">
                <span>Total Harga Pangan ({cart.reduce((t, c) => t + c.quantity, 0)} Unit):</span>
                <span>{formatPrice(cartSubtotal)}</span>
              </div>
              {voucherDiscount > 0 && (
                <div className="flex justify-between text-[#e22718] font-bold">
                  <span>Potongan Voucher Hadiah:</span>
                  <span>-{formatPrice(voucherDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm text-[#1a1a1a] border-t border-dashed border-[#ccc] pt-2 mt-1">
                <span>Total Bayar:</span>
                <span>{formatPrice(cartTotalPayable)}</span>
              </div>
            </div>

            {/* Checkout Dialog Action buttons */}
            <div className="flex space-x-2.5 pt-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="flex-1 bg-[#fafafa] border border-[#ccc] hover:border-[#1a1a1a] text-slate-700 hover:text-[#1a1a1a] py-3 uppercase font-bold text-[11px]"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleProcessCheckout}
                disabled={!chkAddress.trim() || !chkPhone.trim() || cart.length === 0}
                className="flex-1 bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-transparent py-3 uppercase font-bold text-[11px] disabled:opacity-50 flex items-center justify-center space-x-1"
              >
                <span>PROSES CHECKOUT ({cart.reduce((tot, c) => tot + c.quantity, 0)} ITEM)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRACKING SIMULATION COMPONENT WIDGET */}
      {activeItemsTracking.length > 0 && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#2e7d32] max-w-md w-full p-6 space-y-6 relative rounded-none shadow-2xl text-slate-800">
            {/* Close */}
            <button
              onClick={closeTracking}
              disabled={isProcessing}
              className="absolute top-4 right-4 p-1.5 border border-[#ccc] text-[#666666] hover:text-[#1a1a1a] hover:border-[#999999] transition-colors disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header telemetry styling */}
            <div className="border-b border-[#e2e2e2] pb-3">
              <span className="text-[10px] font-mono tracking-[2px] text-[#2e7d32] font-bold block mb-1">
                STATUS PENGIRIMAN LOGISTIK INSTAN MULTI-ITEM
              </span>
              <h3 className="text-xl font-display font-bold text-[#1a1a1a] uppercase">
                PELACAK PENGIRIMAN GRUP
              </h3>
            </div>

            {/* Target purchased items scroll */}
            <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1 border-b border-[#e2e2e2] pb-3">
              <span className="text-[9px] font-mono text-[#555] uppercase font-bold block">PAKET BAHAN PANGAN:</span>
              {activeItemsTracking.map((item) => (
                <div key={item.goods.id} className="flex items-center space-x-3 p-2 bg-[#f5f5f5] border border-[#e2e2e2] text-xs">
                  <img 
                    src={item.goods.image} 
                    alt={item.goods.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 object-cover border border-[#ccc]" 
                  />
                  <div className="min-w-0 flex-1 truncate">
                    <h4 className="font-display font-bold text-[#1a1a1a] uppercase truncate leading-tight">{item.goods.name}</h4>
                    <span className="text-[10px] text-[#555555] uppercase font-semibold">Qty: {item.quantity} porsi</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Telemetry Log Steps */}
            <div className="space-y-4 font-mono text-xs">
              <div className="flex items-start space-x-3 p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl">
                <div className="w-6 h-6 rounded-full flex items-center justify-center bg-emerald-600 text-white shrink-0 font-bold text-xs mt-0.5">
                  ✓
                </div>
                <div className="flex-1">
                  <p className="font-display font-black text-neutral-900 uppercase text-xs leading-normal">
                    PESANAN DIPROSES SEKALIGUS SILAKAN AMBIL DI MITRA RESTORAN
                  </p>
                  <p className="text-[11px] text-neutral-600 font-sans mt-1.5 leading-relaxed">
                    Kode QR Penukaran Anda telah dibuat! Tunjukkan kode ini kepada kasir mitra untuk mengambil makanan Anda.
                  </p>
                </div>
              </div>
            </div>

            {trackingStep >= 4 && latestCode && (
              <div className="bg-[#fcfcfa] border-2 border-dashed border-[#2e7d32]/40 p-4 rounded-xl text-center space-y-3 mt-4 text-slate-800">
                <span className="block text-[9px] font-mono font-bold tracking-widest text-[#2e7d32] uppercase">
                  🎟️ KODE QR PENUKARAN MAKANAN SURPLUS
                </span>
                
                {/* Visual mock QR Code utilizing elegant inline layout */}
                <div className="w-28 h-28 mx-auto bg-white p-2 border border-neutral-200 shadow-xs relative flex flex-col justify-between items-center group">
                  <div className="grid grid-cols-5 gap-0.5 w-full h-full opacity-90">
                    <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" />
                    <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" />
                    <div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" />
                    <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-900 rounded-xs" />
                    <div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" /><div className="bg-neutral-100" /><div className="bg-neutral-900 rounded-xs" />
                  </div>
                  {/* Laser scan line bar animation */}
                  <div className="absolute inset-x-0 h-0.5 bg-[#2e7d32] shadow-[0_0_6px_#2e7d32] top-1/2 animate-[bounce_2s_infinite]" />
                </div>

                <div>
                  <span className="text-xs font-mono font-black text-neutral-800 tracking-wider bg-neutral-100 border border-neutral-200 px-3 py-1 rounded">
                    {latestCode}
                  </span>
                </div>

                <div className="text-[10px] text-neutral-500 font-sans leading-relaxed">
                  Tunjukkan QR/Kode di atas ke kasir Mitra saat mengambil makanan Anda. <strong className="text-[#2e7d32] font-bold block mt-1">Status: Belum Ditukarkan</strong>
                </div>
              </div>
            )}

            {/* Delivery Progress bar animation */}
            <div className="h-1 bg-[#eeeeee] w-full relative overflow-hidden">
              {isProcessing && (
                <div className="absolute top-0 bottom-0 left-0 bg-[#2e7d32] animate-[pulse_1.5s_infinite] w-1/2" />
              )}
            </div>

            {/* Button interface */}
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={closeTracking}
                disabled={isProcessing}
                className="w-full bg-[#2e7d32] text-[#fbf5dd] hover:bg-[#2e7d32]/90 border border-transparent py-3 text-xs font-display font-bold tracking-[1.5px] uppercase transition-all disabled:opacity-40 select-none cursor-pointer"
              >
                {isProcessing ? "SEDANG DIKIRIM..." : "KONFIRMASI SELESAI"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

