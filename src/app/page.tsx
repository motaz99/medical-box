"use client";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { useAuth } from "@/context/AuthContext";
import { AlarmService, Alarm } from "@/services/alarmService";
import { HistoryService } from "@/services/historyService";
import { History } from "lucide-react";

export default function Home() {
  const { user, signIn } = useAuth();
  const [nextAlarm, setNextAlarm] = useState<Alarm | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    try {
      const alarms = await AlarmService.getUserAlarms(user.uid);
      const next = AlarmService.getNextAlarm(alarms);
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
      alert("Great job! Pill taken.");
      // In a real app, we'd calculate the *next* next alarm here
      fetchData(); 
    } catch (error) {
      console.error(error);
      alert("Failed to log intake");
    }
  };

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
             <div className="py-8 text-center">
                <p className="text-slate-400 font-medium">No meds left for today 🎉</p>
             </div>
          )}
        </section>

        {/* Today's Schedule Preview */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-lg font-bold text-slate-800">Timeline</h3>
            <span className="text-primary-600 text-sm font-semibold">View All</span>
          </div>
          <div className="space-y-3">
             <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <History size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-slate-700">History Log</h4>
                    <p className="text-sm text-slate-400">Track your intake</p>
                </div>
             </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
