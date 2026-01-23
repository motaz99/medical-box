import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, where, Timestamp, deleteDoc, doc } from "firebase/firestore";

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

  async deleteAlarm(alarmId: string) {
    await deleteDoc(doc(db, ALARMS_COLLECTION, alarmId));
  },

  getNextAlarm(alarms: Alarm[]): Alarm | null {
    if (!alarms.length) return null;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    // Sort alarms by time
    const sortedAlarms = [...alarms].sort((a, b) => {
      const [h1, m1] = a.time.split(":").map(Number);
      const [h2, m2] = b.time.split(":").map(Number);
      return h1 * 60 + m1 - (h2 * 60 + m2);
    });

    // Find first alarm after now
    for (const alarm of sortedAlarms) {
      const [h, m] = alarm.time.split(":").map(Number);
      if (h * 60 + m > currentMinutes) {
        return alarm;
      }
    }

    // If no alarm left today, return first alarm of tomorrow (first in sorted list)
    return sortedAlarms[0];
  }
};
