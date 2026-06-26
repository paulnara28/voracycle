import React from "react";
import { UserActivityLog } from "../../types";
import { 
  History, 
  Search, 
  RefreshCw, 
  Trash2, 
  Inbox, 
  Clock, 
  User, 
  Sparkles,
  Camera
} from "lucide-react";

interface ActivityLogsProps {
  logs: UserActivityLog[];
  logQuery: string;
  setLogQuery: (val: string) => void;
  filteredLogs: UserActivityLog[];
  refreshActivityLogs: () => void;
  handleClearAllLogs: () => void;
  handleRemoveSingleLog: (id: string, feature: string) => void;
}

export default function ActivityLogs({
  logs,
  logQuery,
  setLogQuery,
  filteredLogs,
  refreshActivityLogs,
  handleClearAllLogs,
  handleRemoveSingleLog
}: ActivityLogsProps) {
  return (
    <div className="space-y-6" id="owner-realtime-logs-block">
      {/* Top action details */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h3 className="text-xl font-display font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-600" />
            Jurnal Aktivitas Real-Time
          </h3>
          <p className="text-xs text-neutral-500 font-sans font-light">
            Audit aktivitas, pencadangan poin, unggahan masakan dapur, serta rekap interaksi sistem pahlawan pangan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 font-mono text-[10px] w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={refreshActivityLogs}
            className="flex-1 sm:flex-initial bg-white border border-neutral-200 hover:border-emerald-300 text-neutral-600 hover:text-emerald-700 py-2.5 px-4 rounded-xl font-sans font-bold uppercase transition-all duration-200 flex items-center justify-center space-x-1.5 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Segarkan</span>
          </button>

          <button
            type="button"
            onClick={handleClearAllLogs}
            className="flex-1 sm:flex-initial bg-rose-50 border border-rose-100 hover:bg-rose-600 text-rose-600 hover:text-white py-2.5 px-4 rounded-xl font-sans font-bold uppercase transition-all duration-200 flex items-center justify-center space-x-1.5 shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Kosongkan Jurnal</span>
          </button>
        </div>
      </div>

      {/* Filter and Content details */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari log: 'Paul', 'Belanja', 'resep'..."
            value={logQuery}
            onChange={(e) => setLogQuery(e.target.value)}
            className="w-full bg-white border border-neutral-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs text-neutral-800 py-3 pl-10 pr-4 outline-none transition-all placeholder-neutral-400 rounded-xl"
          />
        </div>

        <div className="bg-white border border-neutral-100 rounded-3xl p-4 shadow-sm max-h-[600px] overflow-y-auto divide-y divide-neutral-50">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-16 text-neutral-400">
              <Inbox className="w-12 h-12 mx-auto mb-3 text-neutral-200 animate-pulse" />
              <span className="font-display font-medium text-neutral-700 uppercase tracking-widest block">Log Kosong</span>
              <p className="text-xs max-w-sm mx-auto mt-1">
                Belum ada aktivitas baru dari pengguna atau pencarian filter tidak menemukan kesamaan kata di Jogja.
              </p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div 
                key={log.id} 
                className="flex items-start justify-between p-4 bg-white hover:bg-neutral-50/40 rounded-2xl transition-all duration-200 gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Timestamp Badge */}
                    <span className="text-neutral-500 font-mono text-[9px] bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-neutral-400" />
                      {log.timestamp}
                    </span>
                    
                    {/* Username Tag */}
                    <span className="text-emerald-700 font-sans font-extrabold text-[10px] uppercase flex items-center gap-1 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-0.5">
                      <User className="w-3 h-3" />
                      {log.username}
                    </span>

                    {/* Feature Badge */}
                    <span className="bg-amber-50 text-amber-700 border border-amber-100 text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      {log.feature}
                    </span>
                  </div>

                  <p className="text-neutral-600 font-sans font-light text-[11px] sm:text-xs leading-relaxed max-w-2xl pl-1">
                    {log.description}
                  </p>

                  {/* Thumbnail attachment */}
                  {log.cookedPhoto && (
                    <div className="mt-3 bg-neutral-50 p-2.5 rounded-2xl border border-neutral-150 inline-block">
                      <div className="text-[9px] text-emerald-700 font-black mb-1.5 flex items-center gap-1.5 font-sans">
                        <Camera className="w-3.5 h-3.5" />
                        <span>LAMPIRAN BUKTI MASAK DARURAT:</span>
                      </div>
                      <div className="overflow-hidden rounded-xl border border-neutral-200 aspect-video max-w-[280px]">
                        <img 
                          src={log.cookedPhoto} 
                          alt="Hasil Masakan" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Single delete action */}
                <button
                  type="button"
                  onClick={() => handleRemoveSingleLog(log.id, log.feature)}
                  className="p-2 border border-neutral-200 hover:border-rose-300 hover:bg-rose-50 text-neutral-400 hover:text-rose-600 rounded-xl transition-all duration-200 shrink-0 self-center"
                  title="Hapus baris log ini"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
