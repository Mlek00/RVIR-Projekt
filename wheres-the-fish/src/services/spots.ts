import { getAuth } from "@react-native-firebase/auth";
import {
  addDoc,
  doc,
  getDoc,
  updateDoc,
  getDocFromServer,
  getDocsFromServer,
  writeBatch,
  collection,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  where,
} from "@react-native-firebase/firestore";
import type { Spot, SpotStats } from "@/types/firestore";

export type NewSpotInput = Pick<
  Spot,
  "name" | "description" | "location"
> & {
  region?: string;
};

export type SpotWithId = Spot & { id: string };

function currentUid(): string {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za dostop do mest se moraš prijaviti.");
  return uid;
}

function emptySpotStats(): SpotStats {
  const emptySeason = () => ({ rating: null, outingCount: 0 });

  return {
    outingCount: 0,
    totalCaught: 0,
    totalUnderwaterMin: 0,
    totalInWaterMin: 0,
    maxDepthM: null,
    longestDiveSec: null,
    avgDepthM: null,
    avgTerrainRating: null,
    hasDentex: false,
    mostFrequentSpeciesId: null,
    bestFishes: [],
    speciesIds: [],
    seasons: [],
    rating: null,
    ratingBySeason: {
      spring: emptySeason(),
      summer: emptySeason(),
      autumn: emptySeason(),
      winter: emptySeason(),
    },
    lastVisitedAt: null,
  };
}

export async function createSpot(input: NewSpotInput): Promise<string> {
  const name = input.name.trim();
  if (!name) throw new Error("Ime mesta je obvezno.");

  const data = {
    ownerId: currentUid(),
    name,
    description: input.description.trim(),
    location: input.location,
    region: input.region?.trim() ?? "",
    photos: [],
    visibility: "private",
    stats: emptySpotStats(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const created = await addDoc(collection(getFirestore(), "spots"), data);
  return created.id;
}

export async function listMySpots(): Promise<SpotWithId[]> {
  const uid = currentUid();
  const spotsQuery = query(
    collection(getFirestore(), "spots"),
    where("ownerId", "==", uid)
  );
  const result = await getDocs(spotsQuery);

  return result.docs.map((document) => ({
    ...(document.data({ serverTimestamps: "estimate" }) as Spot),
    id: document.id,
  }));
}
export async function getMySpot(id: string): Promise<SpotWithId | null> {
  const uid = currentUid();
  const snapshot = await getDoc(doc(getFirestore(), "spots", id));

  if (!snapshot.exists()) return null;

  const spot = snapshot.data({ serverTimestamps: "estimate" }) as Spot;
  if (spot.ownerId !== uid) throw new Error("To mesto ni tvoje.");

  return { ...spot, id: snapshot.id };
}

export type SpotChanges = Partial<
  Pick<Spot, "name" | "description" | "location" | "region">
>;

export async function updateSpot(id: string, changes: SpotChanges): Promise<void> {
  currentUid();

  if (changes.name !== undefined && !changes.name.trim()) {
    throw new Error("Ime mesta je obvezno.");
  }

  await updateDoc(doc(getFirestore(), "spots", id), {
    ...(changes.name !== undefined ? { name: changes.name.trim() } : {}),
    ...(changes.description !== undefined
      ? { description: changes.description.trim() }
      : {}),
    ...(changes.location !== undefined ? { location: changes.location } : {}),
    ...(changes.region !== undefined ? { region: changes.region.trim() } : {}),
    updatedAt: serverTimestamp(),
  });
}
export async function deleteSpot(id: string): Promise<void> {
  const uid = currentUid();
  const db = getFirestore();
  const spotRef = doc(db, "spots", id);

  const spot = await getDocFromServer(spotRef);
  if (!spot.exists() || spot.data()?.ownerId !== uid) {
    throw new Error("Mesto ne obstaja ali ni tvoje.");
  }

  const ownOutings = await getDocsFromServer(
    query(collection(db, "outings"), where("ownerId", "==", uid))
  );
  const relatedOutings = ownOutings.docs.filter(
    (outing) => outing.data().spotId === id
  );

  if (relatedOutings.length > 499) {
    throw new Error("Preveč ribolovov za brisanje v enem koraku.");
  }

  const batch = writeBatch(db);
  for (const outing of relatedOutings) {
    batch.delete(outing.ref);
  }
  batch.delete(spotRef);
  await batch.commit();
}