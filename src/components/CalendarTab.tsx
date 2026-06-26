import { useState, useEffect } from "react";
import { FridgeItem } from "../types";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  AlertTriangle, 
  ShieldCheck, 
  Clock 
} from "lucide-react";

interface CalendarTabProps {
  items: FridgeItem[];
}

export default function CalendarTab({ items }: CalendarTabProps) {
  // Live ticking clock state
  const [currentTime, setCurrentTime] = useState(() => new Date());
  
  // View month / year that user can navigate
  const [viewDate, setViewDate] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const todayDate = currentTime.getDate();
  const todayMonthIndex = currentTime.getMonth();
  const todayYear = currentTime.getFullYear();

  const viewMonthIndex = viewDate.getMonth();
  const viewYear = viewDate.getFullYear();

  const monthNames = [
    "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI",
    "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"
  ];
  const monthName = `${monthNames[viewMonthIndex]} ${viewYear}`;

  // Calendar calculations: days in month, raw offset starting day
  const daysInMonth = new Date(viewYear, viewMonthIndex + 1, 0).getDate();
  const rawStartDay = new Date(viewYear, viewMonthIndex, 1).getDay();
  // Monday-first offset (JavaScript 0 is Sunday, 1 is Monday... 6 is Saturday)
  const startDayOffset = rawStartDay === 0 ? 6 : rawStartDay - 1;

  // Track the selected day state
  const [selectedDay, setSelectedDay] = useState<number | null>(() => todayDate);

  // Expiration mapping to view dates:
  // expiryDays of items indicates how many days remaining starting from currentTime/today.
  const getItemsForDay = (day: number) => {
    return items.filter(item => {
      const midnightToday = new Date(todayYear, todayMonthIndex, todayDate, 0, 0, 0, 0);
      const expDate = new Date(midnightToday.getTime());
      expDate.setDate(expDate.getDate() + item.expiryDays);

      return expDate.getDate() === day && 
             expDate.getMonth() === viewMonthIndex && 
             expDate.getFullYear() === viewYear;
    });
  };

  const getDayBadgeBorder = (dayItems: FridgeItem[]) => {
    if (dayItems.length === 0) return "border-[#ccc] bg-white";
    const hasUrgent = dayItems.some(i => i.expiryDays <= 1);
    if (hasUrgent) return "border-[#e22718] bg-red-50/30 text-[#e22718]";
    const hasMedium = dayItems.some(i => i.expiryDays <= 3);
    if (hasMedium) return "border-amber-500 bg-amber-50/30 text-amber-800";
    return "border-[#2e7d32] bg-emerald-50/30 text-[#2e7d32]";
  };

  // Safe selectedDay fallback just in case selectedMonth changes and has fewer days
  const activeSelectedDay = selectedDay && selectedDay <= daysInMonth ? selectedDay : 1;
  const selectedDayItems = getItemsForDay(activeSelectedDay);

  const handlePrevMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleGoToToday = () => {
    const now = new Date();
    setViewDate(now);
    setSelectedDay(now.getDate());
  };

  // Helper formatting for Indonesian local live clock
  const formatTimeIndonesian = (date: Date) => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  const formatDateIndonesianFormatted = (date: Date) => {
    const day = date.getDate();
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    const daysName = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const dayName = daysName[date.getDay()];
    return `${dayName}, ${day} ${month} ${year}`;
  };

  // Calculate approximate seconds left to nearest midnight for real-time countdown feeling!
  const getSecondsToMidnight = () => {
    const tomorrow = new Date(todayYear, todayMonthIndex, todayDate + 1, 0, 0, 0, 0);
    const msDiff = tomorrow.getTime() - currentTime.getTime();
    const totalSecs = Math.max(0, Math.floor(msDiff / 1000));
    const h = String(Math.floor(totalSecs / 3600)).padStart(2, "0");
    const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, "0");
    const s = String(totalSecs % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="space-y-6 text-[#1a1a1a]" id="calendar-tab-container">
      {/* Title & Metadata */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="text-[11px] font-mono tracking-[2px] text-[#2e7d32] font-semibold block mb-1">
            PENGINGAT KEDALUWARSA REAL-TIME & PRESISI
          </span>
          <h2 className="text-3xl font-display font-bold text-[#1a1a1a] tracking-tight uppercase">
            KALENDER EKOSISTEM DAPUR
          </h2>
          <p className="text-xs text-[#555555] font-light mt-1 max-w-2xl">
            Sistem pelacakan visual tanggal kedaluwarsa bahan makanan di dapur Anda agar tidak ada yang terbuang sia-sia.
          </p>
        </div>

        {/* Dynamic Indonesia Time Widget */}
        <button 
          onClick={handleGoToToday}
          className="bg-[#fafafa] border border-[#ccc] hover:border-[#2e7d32] p-3 font-mono text-left block w-full md:w-auto transition-all select-none"
        >
          <div className="flex items-center space-x-2 text-[10px] text-[#7e7e7e]">
            <Clock className="w-3.5 h-3.5 text-[#e22718] animate-pulse" />
            <span className="uppercase tracking-wider">HARI INI (REALTIME)</span>
          </div>
          <div className="text-sm font-bold text-[#1a1a1a] mt-1">
            {formatTimeIndonesian(currentTime)} WIB
          </div>
          <div className="text-[10px] text-[#555555] mt-0.5 font-sans leading-none">
            {formatDateIndonesianFormatted(currentTime)}
          </div>
        </button>
      </div>

      {/* Grid status monitor widget banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#fafafa] border border-[#ccc] p-4 text-xs font-mono">
        <div>
          <span className="text-[#555] block text-[9px]">SITUS STATUS WAKTU</span>
          <span className="text-[#2e7d32] font-bold uppercase tracking-wider">AKTIF & SINGKRON</span>
        </div>
        <div>
          <span className="text-[#555] block text-[9px]">COUNTDOWN PERGANTIAN HARI</span>
          <span className="text-[#1a1a1a] font-bold">{getSecondsToMidnight()}</span>
        </div>
        <div>
          <span className="text-[#555] block text-[9px]">TOTAL BAHAN TERPANTAU</span>
          <span className="text-[#2e7d32] font-black">{items.length} item aktif</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar Grid Sheet */}
        <div className="lg:col-span-8 bg-white border border-[#ccc] p-4 sm:p-6 rounded-none">
          {/* Header Month Control */}
          <div className="flex items-center justify-between border-b border-[#ccc] pb-4 mb-4 sm:mb-6">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <CalendarIcon className="w-5 h-5 text-[#2e7d32]" />
              <span className="font-display font-semibold text-base sm:text-lg text-[#1a1a1a] tracking-[1px]">{monthName}</span>
            </div>
            
            <div className="flex space-x-1.5 sm:space-x-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 px-2 border border-[#ccc] hover:border-[#2e7d32] text-[#555] hover:text-[#2e7d32] bg-[#fafafa] transition-all"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleGoToToday}
                className="px-2.5 py-1 text-[10px] sm:text-xs font-mono font-bold tracking-wider bg-[#fafafa] border border-[#ccc] hover:border-[#2e7d32] text-[#555] hover:text-[#2e7d32] uppercase"
              >
                SEKARANG
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 px-2 border border-[#ccc] hover:border-[#2e7d32] text-[#555] hover:text-[#2e7d32] bg-[#fafafa] transition-all"
                aria-label="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 text-center select-none mb-2">
            {["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"].map((day) => (
              <span key={day} className="text-[10px] sm:text-[11px] font-display font-medium tracking-[1.5px] text-[#7e7e7e] py-1.5 sm:py-2">
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 border-t border-l border-[#ccc]">
            {Array.from({ length: 42 }).map((_, index) => {
              const dayNumber = index + 1 - startDayOffset;
              const isValidDay = dayNumber > 0 && dayNumber <= daysInMonth;
              
              if (!isValidDay) {
                return (
                  <div 
                    key={index} 
                    className="aspect-square bg-[#fafafa]/80 border-r border-b border-[#ccc]" 
                  />
                );
              }

              const isToday = viewMonthIndex === todayMonthIndex && viewYear === todayYear && dayNumber === todayDate;
              const dayItems = getItemsForDay(dayNumber);
              const customBorder = getDayBadgeBorder(dayItems);
              const isSelected = selectedDay === dayNumber;

              return (
                <div
                  key={index}
                  onClick={() => setSelectedDay(dayNumber)}
                  className={`aspect-square p-1 sm:p-2 border-r border-b relative font-mono text-xs cursor-pointer select-none transition-all flex flex-col justify-between ${customBorder} ${
                    isSelected 
                      ? "ring-1 ring-[#2e7d32] z-10 bg-[#2e7d32]/5" 
                      : ""
                  } ${
                    isToday ? "bg-red-50/50 font-bold" : "hover:bg-[#fafafa]"
                  }`}
                >
                  {/* Top: Day digit */}
                  <div className="flex justify-between items-center w-full">
                    <span className={`${isToday ? "text-[#e22718] font-extrabold underline" : "text-[#555555]"} text-[10px] sm:text-xs`}>
                      {dayNumber}
                    </span>
                    {isToday && (
                      <>
                        <span className="text-[7px] sm:text-[8px] bg-[#e22718] text-white px-1 leading-none uppercase hidden sm:inline-block">INI</span>
                        <span className="w-1.5 h-1.5 bg-[#e22718] rounded-full sm:hidden shrink-0 animate-ping" />
                      </>
                    )}
                  </div>

                  {/* Bottom: Warning indicators if expiring items exist */}
                  {dayItems.length > 0 && (
                    <div className="mt-1 flex flex-col space-y-1 w-full">
                      {/* Colored bar reflecting status */}
                      <div className={`h-1 sm:h-1.5 w-full rounded-none ${
                        dayItems.some(i => i.expiryDays <= 1) 
                          ? "bg-[#e22718]" 
                          : dayItems.some(i => i.expiryDays <= 3) 
                          ? "bg-amber-500" 
                          : "bg-[#2e7d32]"
                      }`} />
                      <span className="text-[8px] text-[#555] font-sans text-right truncate block">
                        <span className="hidden sm:inline">{dayItems.length} bahan</span>
                        <span className="sm:hidden">{dayItems.length}b</span>
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legenda warna */}
          <div className="mt-6 pt-4 border-t border-[#ccc] flex flex-wrap gap-4 text-[10px] uppercase font-mono tracking-[1px] text-[#555555]">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-[#e22718]" />
              <span>≤ 24 Jam (Status Kritis)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-amber-500" />
              <span>2 - 3 Hari (Perlu Diolah)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-[#2e7d32]" />
              <span>&gt; 3 Hari (Kondisi Aman)</span>
            </div>
          </div>
        </div>

        {/* Selected Day Details Panel */}
        <div className="lg:col-span-4 bg-white border border-[#ccc] p-6 rounded-none flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono tracking-[1.5px] text-[#7e7e7e] block mb-2">
              DETAIL STOK HARIAN
            </span>
            <div className="border-b border-[#ccc] pb-3 mb-4">
              <h3 className="text-xl font-display font-semibold text-[#1a1a1a] uppercase">
                {monthNames[viewMonthIndex]} {activeSelectedDay}, {viewYear}
              </h3>
              <p className="text-xs text-slate-500 font-light mt-1">
                Bahan makanan terjadwal kedaluwarsa pada tanggal ini.
              </p>
            </div>

            {selectedDayItems.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-[#ccc] flex flex-col items-center justify-center space-y-3">
                <ShieldCheck className="w-8 h-8 text-[#2e7d32]" />
                <p className="text-xs text-[#555] uppercase font-mono tracking-[1px]">Tidak Ada Kedaluwarsa</p>
                <p className="text-[10px] text-[#7e7e7e] font-light px-4 text-center">Kulkas Anda aman dari degradasi bahan di tanggal ini.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayItems.map((item) => {
                  const daysLeft = item.expiryDays;
                  return (
                    <div
                      key={item.id}
                      className="p-3 border border-[#ccc] bg-[#fafafa] flex justify-between items-center text-[#1a1a1a]"
                    >
                      <div>
                        <h4 className="text-sm font-semibold text-[#1a1a1a]">{item.name}</h4>
                        <div className="flex space-x-2 text-[10px] text-slate-500 font-mono mt-1">
                          <span>Porsi: {item.quantity}</span>
                          <span>•</span>
                          <span className="uppercase text-[#e22718]">{item.category}</span>
                        </div>
                      </div>
                      <div>
                        <span className={`text-[10px] font-mono font-bold px-2 py-1 uppercase rounded-none border ${
                          daysLeft <= 1 
                            ? "border-[#e22718]/40 bg-red-50 text-[#e22718]"
                            : "border-amber-500/40 bg-amber-50 text-amber-700"
                        }`}>
                          {daysLeft <= 1 ? "KRITIS" : "OLAH SEGERA"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-8 border-t border-[#ccc] pt-4">
            <span className="text-[9px] font-mono tracking-[1px] text-[#7e7e7e] block mb-2">
              REKOMENDASI PINTAR PRESERVASI
            </span>
            <div className="p-3 bg-amber-50/50 border border-amber-100 flex items-start space-x-2 text-[11px] text-slate-700">
              <AlertTriangle className="w-4 h-4 text-[#e22718] shrink-0 mt-0.5" />
              <p className="font-light leading-relaxed">
                Saran AI: Masak sayuran atau produk hewani yang mau layu terlebih dahulu demi efisiensi dan menghindari pembuangan makanan sisa.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
