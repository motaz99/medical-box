"use client";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { useAuth } from "@/context/AuthContext";
import { HistoryService, HistoryItem } from "@/services/historyService";
import { CheckCircle, XCircle, Calendar } from "lucide-react";

export default function HistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      if (!user) return;
      try {
        const data = await HistoryService.getTodayHistory(user.uid);
        setHistory(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [user]);

  function formatTime(timestamp: any) {
    if (!timestamp) return "";
    return timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      <header className="bg-white p-6 pt-12 border-b border-slate-100 sticky top-0 z-40">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">History Log</h1>
      </header>

      <main className="p-6 space-y-4">
        {loading ? (
           [1,2,3].map(i => <div key={i} className="h-20 bg-white rounded-2xl animate-pulse"/>)
        ) : history.length === 0 ? (
           <div className="text-center py-10 opacity-50">
              <Calendar className="w-12 h-12 mx-auto mb-2 text-slate-300"/>
              <p>No intake records for today.</p>
           </div>
        ) : (
          history.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
               <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      item.status === 'TAKEN' ? 'bg-primary-50 text-primary-500' : 'bg-red-50 text-red-500'
                  }`}>
                      {item.status === 'TAKEN' ? <CheckCircle size={20}/> : <XCircle size={20}/>}
                  </div>
                  <div>
                      <h3 className="font-bold text-slate-700 text-lg">{item.medicineName}</h3>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{formatTime(item.takenAt)}</p>
                  </div>
               </div>
               <div className="text-xs font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-full">
                  {item.status}
               </div>
            </div>
          ))
        )}
      </main>

      <BottomNav />
    </div>
  );
}
