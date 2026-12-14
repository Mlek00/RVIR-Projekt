import { getAuth, updateProfile } from "@react-native-firebase/auth";
import {
  doc,
  getDoc,
  getFirestore,
  updateDoc,
} from "@react-native-firebase/firestore";
import type { UserProfile } from "@/types/firestore";

function currentUser() {
  const user = getAuth().currentUser;
  if (!user) throw new Error("Za ogled profila se moraš prijaviti.");
  return user;
}

export async function getMyProfile(): Promise<UserProfile | null> {
  const user = currentUser();
  const snapshot = await getDoc(doc(getFirestore(), "users", user.uid));

  if (!snapshot.exists()) return null;
  return snapshot.data({ serverTimestamps: "estimate" }) as UserProfile;
}

export type ProfileChanges = Partial<
  Pick<UserProfile, "displayName" | "units">
>;

export async function updateMyProfile(
  changes: ProfileChanges
): Promise<void> {
  const user = currentUser();
  const displayName =
    changes.displayName === undefined
      ? undefined
      : changes.displayName.trim();

  if (displayName === "") {
    throw new Error("Prikazno ime je obvezno.");
  }

  if (
    changes.units !== undefined &&
    changes.units !== "metric" &&
    changes.units !== "imperial"
  ) {
    throw new Error("Neveljavne merske enote.");
  }

  if (displayName === undefined && changes.units === undefined) return;

  await updateDoc(doc(getFirestore(), "users", user.uid), {
    ...(displayName !== undefined ? { displayName } : {}),
    ...(changes.units !== undefined ? { units: changes.units } : {}),
  });

  if (displayName !== undefined) {
    await updateProfile(user, { displayName });
  }
}