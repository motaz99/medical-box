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
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-white p-4 border-b border-slate-200 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-center text-slate-800">Add Medicine</h1>
      </header>

      <main className="p-6">
         <form onSubmit={handleSubmit} className="space-y-6">
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">Medicine Name</label>
               <input
                 type="text"
                 required
                 placeholder="e.g. Aspirin"
                 className="w-full p-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                 value={formData.medicineName}
                 onChange={(e) => setFormData({...formData, medicineName: e.target.value})}
               />
            </div>

            <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">Time</label>
               <input
                 type="time"
                 required
                 className="w-full p-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                 value={formData.time}
                 onChange={(e) => setFormData({...formData, time: e.target.value})}
               />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
               {loading ? "Saving..." : "Save Alarm"}
            </button>
         </form>
      </main>

      <BottomNav />
    </div>
  );
}
