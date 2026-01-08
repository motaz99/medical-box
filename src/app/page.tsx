"use client";
import { BottomNav } from "@/components/BottomNav";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user, signIn } = useAuth();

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
          <div className="mt-2 flex justify-between items-end">
             <div>
                <div className="text-3xl font-bold text-slate-800">02:00 PM</div>
                <div className="text-lg text-blue-600 font-medium">Aspirin</div>
             </div>
             <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                2 pills
             </div>
          </div>
        </section>

        {/* Today's Schedule Preview */}
        <section>
          <h3 className="text-lg font-bold text-slate-800 mb-3">Today</h3>
          <div className="space-y-3">
             {/* Mock Item */}
             <div className="flex items-center p-4 bg-white rounded-xl border border-slate-100 opacity-50">
                <div className="w-2 h-12 bg-slate-300 rounded-full mr-4"></div>
                <div>
                   <div className="text-slate-800 font-medium line-through">Vitamin D</div>
                   <div className="text-sm text-slate-500">08:00 AM • Taken</div>
                </div>
             </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
