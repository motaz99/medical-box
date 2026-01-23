"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { useAuth } from "@/context/AuthContext";
import { AlarmService, Alarm } from "@/services/alarmService";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function EditPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  
  const [formData, setFormData] = useState({ medicineName: "", time: "" });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    async function fetchAlarm() {
        if (!user || !id) return;
        try {
            const docRef = doc(db, "alarms", id);
            const snap = await getDoc(docRef);
            if (snap.exists()) {
                const data = snap.data() as Alarm;
                setFormData({ medicineName: data.medicineName, time: data.time });
            } else {
                alert("Alarm not found");
                router.push("/");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setFetching(false);
        }
    }
    fetchAlarm();
  }, [user, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const docRef = doc(db, "alarms", id);
      await updateDoc(docRef, {
        medicineName: formData.medicineName,
        time: formData.time
      });
      router.push("/");
    } catch (error) {
      console.error(error);
      alert("Error updating alarm");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-400">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      <header className="bg-white p-6 pt-12 border-b border-slate-100 sticky top-0 z-40">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Edit Medicine</h1>
      </header>

      <main className="p-6">
         <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
               <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider">Medicine Details</label>
               <input
                 type="text"
                 required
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

            <div className="flex space-x-4 fixed bottom-24 left-6 right-6">
                <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 bg-slate-200 text-slate-600 py-4 rounded-2xl font-bold text-lg hover:bg-slate-300 transition-all"
                >
                Cancel
                </button>
                <button
                type="submit"
                disabled={loading}
                className="flex-[2] bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-primary-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                {loading ? "Updating..." : "Update"}
                </button>
            </div>
         </form>
      </main>

      <BottomNav />
    </div>
  );
}
