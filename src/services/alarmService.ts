import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, where, Timestamp } from "firebase/firestore";

export interface Alarm {
  id?: string;
  medicineName: string;
  time: string; // "HH:MM"
  userId: string;
  enabled: boolean;
  createdAt: Timestamp;
}

const ALARMS_COLLECTION = "alarms";

export const AlarmService = {
  async addAlarm(userId: string, alarm: Omit<Alarm, "id" | "userId" | "createdAt" | "enabled">) {
    try {
      const docRef = await addDoc(collection(db, ALARMS_COLLECTION), {
        ...alarm,
        userId,
        enabled: true,
        createdAt: Timestamp.now(),
      });
      console.log("Document written with ID: ", docRef.id);
      return docRef.id;
    } catch (e) {
      console.error("Error adding document: ", e);
      throw e;
    }
  },

  async getUserAlarms(userId: string): Promise<Alarm[]> {
    const q = query(collection(db, ALARMS_COLLECTION), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Alarm));
  },
};
