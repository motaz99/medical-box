import { db } from "@/lib/firebase";
import { collection, addDoc, query, where, getDocs, Timestamp, orderBy, limit } from "firebase/firestore";

export interface HistoryItem {
  id?: string;
  medicineId: string;
  medicineName: string;
  takenAt: Timestamp;
  userId: string;
  status: "TAKEN" | "SKIPPED";
}

const HISTORY_COLLECTION = "history";

export const HistoryService = {
  async logIntake(userId: string, medicineId: string, medicineName: string, status: "TAKEN" | "SKIPPED") {
    try {
      await addDoc(collection(db, HISTORY_COLLECTION), {
        userId,
        medicineId,
        medicineName,
        status,
        takenAt: Timestamp.now(),
      });
    } catch (e) {
      console.error("Error logging intake: ", e);
      throw e;
    }
  },

  async getTodayHistory(userId: string): Promise<HistoryItem[]> {
    // Get start of today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startTimestamp = Timestamp.fromDate(startOfToday);

    const q = query(
      collection(db, HISTORY_COLLECTION),
      where("userId", "==", userId)
    );

    const querySnapshot = await getDocs(q);
    const docs = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as HistoryItem));
    
    // Client-side sort and filter
    return docs
      .filter(item => item.takenAt.toDate() >= startOfToday)
      .sort((a, b) => b.takenAt.seconds - a.takenAt.seconds);
  },
};
