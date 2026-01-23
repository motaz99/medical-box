"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { AlarmService } from "@/services/alarmService";
import { useAuth } from "@/context/AuthContext";

export default function AddAlarm() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    medicineName: "",
    time: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in first (Guest mode active)");
      return;
    }
    setLoading(true);
    try {
      await AlarmService.addAlarm(user.uid, formData);
      router.push("/");
    } catch (error) {
      console.error(error);
      alert("Failed to save alarm");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      <header className="bg-white p-6 pt-12 border-b border-slate-100 sticky top-0 z-40">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Add Medicine</h1>
      </header>

      <main className="p-6">
         <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
               <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider">Medicine Details</label>
               <input
                 type="text"
                 required
                 placeholder="Medicine Name (e.g. Aspirin)"
                 className="w-full p-5 rounded-2xl bg-white border border-slate-100 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all outline-none text-lg font-medium placeholder:text-slate-300 shadow-sm"
                 value={formData.medicineName}
                 onChange={(e) => setFormData({...formData, medicineName: e.target.value})}
               />
            </div>

            <div className="space-y-4">
               <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider">Schedule Time</label>
               <input
                 type="time"
                 required
                 className="w-full p-5 rounded-2xl bg-white border border-slate-100 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 transition-all outline-none text-2xl font-bold text-slate-800 shadow-sm appearance-none"
                 value={formData.time}
                 onChange={(e) => setFormData({...formData, time: e.target.value})}
               />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="fixed bottom-24 left-6 right-6 bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-primary-500/30 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
            >
               {loading ? "Saving..." : "Create Schedule"}
            </button>
         </form>
      </main>

      <BottomNav />
    </div>
  );
}
