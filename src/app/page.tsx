"use client";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { useAuth } from "@/context/AuthContext";
import { AlarmService, Alarm } from "@/services/alarmService";
import { HistoryService } from "@/services/historyService";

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
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-blue-600 text-white p-6 rounded-b-[2rem] shadow-lg">
        <h1 className="text-2xl font-bold">Good Morning,</h1>
        <p className="opacity-90">{user ? "Ready for the day?" : "Guest User"}</p>
        {!user && (
           <button onClick={signIn} className="mt-2 bg-white text-blue-600 px-4 py-1 rounded-full text-sm font-semibold">
             Sign In
           </button>
        )}
      </header>

      <main className="p-6 space-y-6">
        {/* Next Pill Card */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-slate-500 text-sm font-uppercase tracking-wider">NEXT PILL</h2>
          
          {loading ? (
             <div className="animate-pulse mt-4 h-16 bg-slate-100 rounded-xl"></div>
          ) : nextAlarm ? (
             <div className="mt-2 flex justify-between items-end">
                <div>
                   <div className="text-4xl font-bold text-slate-800">{nextAlarm.time}</div>
                   <div className="text-lg text-blue-600 font-medium">{nextAlarm.medicineName}</div>
                </div>
                <button 
                  onClick={handleTakePill}
                  className="bg-blue-600 active:bg-blue-700 text-white px-6 py-2 rounded-full text-sm font-bold shadow-md transition-transform active:scale-95"
                >
                   TAKE NOW
                </button>
             </div>
          ) : (
             <div className="mt-4 text-slate-400">No upcoming alarms today.</div>
          )}
        </section>

        {/* Today's Schedule Preview (Simplified for now) */}
        <section>
          <h3 className="text-lg font-bold text-slate-800 mb-3">Today</h3>
          <div className="space-y-3">
             <div className="p-4 bg-white rounded-xl border border-slate-100 text-slate-500 text-sm text-center">
                History log coming soon...
             </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
