import { collection, getDocs, getFirestore } from "@react-native-firebase/firestore";
import type { Species } from "@/types/firestore";

export type SpeciesWithId = Species & { id: string };

// Šifrant rib, urejen po imenu.
export async function listSpecies(): Promise<SpeciesWithId[]> {
  const result = await getDocs(collection(getFirestore(), "species"));
  return result.docs
    .map((document) => ({ ...(document.data() as Species), id: document.id }))
    .sort((a, b) => a.name.localeCompare(b.name, "sl"));
}
