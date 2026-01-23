"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { useAuth } from "@/context/AuthContext";
import { AlarmService, Alarm } from "@/services/alarmService";
import { HistoryService } from "@/services/historyService";
import { History } from "lucide-react";

export default function Home() {
  const { user, signIn } = useAuth();
  const router = useRouter();
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [historyIds, setHistoryIds] = useState<Set<string>>(new Set());
  const [nextAlarm, setNextAlarm] = useState<Alarm | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      // 1. Get Alarms
      const userAlarms = await AlarmService.getUserAlarms(user.uid);
      
      // 2. Get Today's History to know what's taken
      const todayHistory = await HistoryService.getTodayHistory(user.uid);
      const takenIds = new Set(todayHistory.map(h => h.medicineId));
      setHistoryIds(takenIds);

      // 3. Filter "Active" alarms for Next Pill calculation
      const activeAlarms = userAlarms.filter(a => !takenIds.has(a.id!));
      const next = AlarmService.getNextAlarm(activeAlarms);
      
      setAlarms(userAlarms);
      setNextAlarm(next);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleTakePill = async () => {
    if (!user || !nextAlarm || !nextAlarm.id) return;
    try {
      await HistoryService.logIntake(user.uid, nextAlarm.id, nextAlarm.medicineName, "TAKEN");
      // Optimistic Update
      setHistoryIds(prev => new Set(prev).add(nextAlarm.id!));
      setNextAlarm(null); 
      fetchData(); // Sync properly
    } catch (error) {
      console.error(error);
      alert("Failed to log intake");
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this alarm permanently?")) {
        await AlarmService.deleteAlarm(id);
        fetchData();
    }
  }

  const handleEdit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/edit/${id}`);
  }

  // Sort: Active first, then by time
  const sortedAlarms = [...alarms].sort((a, b) => {
     const aTaken = historyIds.has(a.id!) ? 1 : 0;
     const bTaken = historyIds.has(b.id!) ? 1 : 0;
     if (aTaken !== bTaken) return aTaken - bTaken;
     return a.time.localeCompare(b.time);
  });

  return (
    <div className="min-h-screen pb-32 bg-slate-50">
      {/* Hero Header */}
      <header className="relative bg-primary-600 text-white pt-12 pb-24 px-6 rounded-b-[2.5rem] shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
        <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight">Good Morning,</h1>
            <p className="text-primary-100 mt-1 text-lg font-light">{user ? "Here is your daily plan" : "Guest User"}</p>
            {!user && (
            <button onClick={signIn} className="mt-4 bg-white/20 backdrop-blur text-white px-6 py-2 rounded-full text-sm font-semibold border border-white/30 hover:bg-white/30 transition">
                Sign In
            </button>
            )}
        </div>
      </header>

      <main className="px-6 -mt-16 space-y-6 relative z-20">
        {/* Next Pill Card */}
        <section className="bg-white p-6 rounded-[2rem] shadow-lg shadow-slate-200/50 border border-slate-100">
          <div className="flex justify-between items-start mb-4">
             <h2 className="text-slate-400 text-xs font-bold uppercase tracking-widest">UP NEXT</h2>
             <div className="w-8 h-8 bg-primary-50 rounded-full flex items-center justify-center text-primary-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
             </div>
          </div>
          
          {loading ? (
             <div className="animate-pulse h-24 bg-slate-50 rounded-2xl w-full"></div>
          ) : nextAlarm ? (
             <div>
                <div className="flex items-baseline space-x-2">
                    <span className="text-5xl font-bold text-slate-800 tracking-tight">{nextAlarm.time}</span>
                </div>
                <div className="mt-1 text-xl text-primary-600 font-medium">{nextAlarm.medicineName}</div>
                
                <button 
                  onClick={handleTakePill}
                  className="mt-6 w-full bg-primary-600 active:bg-primary-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
                >
                   <span>MARK AS TAKEN</span>
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                </button>
             </div>
          ) : (
             <div className="py-8 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <p className="text-slate-400 font-medium">All caught up! 🎉</p>
                <p className="text-slate-300 text-sm mt-1">No more meds for today.</p>
             </div>
          )}
        </section>

        {/* All Alarms List */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-lg font-bold text-slate-800">Your Medicines</h3>
          </div>
          <div className="space-y-3">
             {sortedAlarms.map(alarm => {
                 const isTaken = historyIds.has(alarm.id!);
                 return (
                 <div key={alarm.id} className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                     isTaken ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-100 shadow-sm'
                 }`}>
                    <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                            isTaken ? 'bg-slate-200 text-slate-400' : 'bg-primary-50 text-primary-500'
                        }`}>
                            {isTaken ? <History size={18}/> : alarm.medicineName[0]}
                        </div>
                        <div>
                            <h4 className={`font-bold ${isTaken ? 'text-slate-500 line-through' : 'text-slate-700'}`}>{alarm.medicineName}</h4>
                            <p className="text-sm text-slate-400 font-mono">{alarm.time}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-1">
                        {!isTaken && (
                            <button 
                                onClick={(e) => handleEdit(alarm.id!, e)}
                                className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-full transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                            </button>
                        )}
                        <button 
                            onClick={(e) => handleDelete(alarm.id!, e)}
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </div>
                 </div>
                 );
             })}
             {!alarms.length && !loading && (
                 <div className="text-center p-6 text-slate-400 text-sm">No medicines added yet.</div>
             )}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
