import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
} from "@react-native-firebase/auth";
import {
  doc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from "@react-native-firebase/firestore";

export async function registerAccount(
  email: string,
  password: string,
  displayName: string
): Promise<string> {
  const cleanEmail = email.trim();
  const cleanName = displayName.trim();

  if (!cleanName) {
    throw new Error("Prikazno ime je obvezno.");
  }

  const { user } = await createUserWithEmailAndPassword(
    getAuth(),
    cleanEmail,
    password
  );

  await setDoc(doc(getFirestore(), "users", user.uid), {
    displayName: cleanName,
    email: user.email ?? cleanEmail,
    units: "metric",
    createdAt: serverTimestamp(),
  });

  await updateProfile(user, { displayName: cleanName });
  return user.uid;
}

export async function loginAccount(
  email: string,
  password: string
): Promise<string> {
  const { user } = await signInWithEmailAndPassword(
    getAuth(),
    email.trim(),
    password
  );
  return user.uid;
}

export async function logoutAccount(): Promise<void> {
  await signOut(getAuth());
}
export async function requestPasswordReset(email: string): Promise<void> {
  const cleanEmail = email.trim();
  if (!cleanEmail) throw new Error("Najprej vnesi e-poštni naslov.");

  await sendPasswordResetEmail(getAuth(), cleanEmail);
}