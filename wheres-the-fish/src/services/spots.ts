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
import type { Spot, SpotStats, Photo } from "@/types/firestore";
import { calculateSpotStats } from "@/lib/rating";
import { listMyOutings } from "@/services/outings";
import { deleteStoredPhotos } from "@/services/storage";

export type NewSpotInput = Pick<
  Spot,
  "name" | "description" | "location"
> & {
  region?: string;
};

export type SpotWithId = Spot & { id: string, stats: SpotStats };

function currentUid(): string {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za dostop do mest se moraš prijaviti.");
  return uid;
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
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const created = await addDoc(collection(getFirestore(), "spots"), data);
  return created.id;
}

async function loadStatsSource() {
  const [outings, species] = await Promise.all([
    listMyOutings(),
    getDocs(collection(getFirestore(), "species")),
  ]);

  const dentexSpeciesIds = new Set(
    species.docs
      .filter((item) => item.data().isDentex === true)
      .map((item) => item.id)
  );

  return { outings, dentexSpeciesIds };
}

export async function listMySpots(): Promise<SpotWithId[]> {
  const uid = currentUid();
  const db = getFirestore();

  const [result, { outings, dentexSpeciesIds }] = await Promise.all([
    getDocs(query(collection(db, "spots"), where("ownerId", "==", uid))),
    loadStatsSource(),
  ]);

  return result.docs.map((document) => {
    const spot = document.data({ serverTimestamps: "estimate" }) as Spot;
    return {
      ...spot,
      id: document.id,
      stats: calculateSpotStats(
        outings.filter((outing) => outing.spotId === document.id),
        dentexSpeciesIds
      ),
    };
  });
}

export async function getMySpot(id: string): Promise<SpotWithId | null> {
  const uid = currentUid();
  const snapshot = await getDoc(doc(getFirestore(), "spots", id));

  if (!snapshot.exists()) return null;

  const spot = snapshot.data({ serverTimestamps: "estimate" }) as Spot;
  if (spot.ownerId !== uid) throw new Error("To mesto ni tvoje.");

  const { outings, dentexSpeciesIds } = await loadStatsSource();
  return {
    ...spot,
    id: snapshot.id,
    stats: calculateSpotStats(
      outings.filter((outing) => outing.spotId === id),
      dentexSpeciesIds
    ),
  };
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
  const spotPhotos = (spot.data()?.photos ?? []) as Photo[];
  const outingPhotoGroups = relatedOutings.map((outing) => ({
    id: outing.id,
    photos: (outing.data().photos ?? []) as Photo[],
  }));

  const batch = writeBatch(db);
  for (const outing of relatedOutings) {
    batch.delete(outing.ref);
  }
  batch.delete(spotRef);
  await batch.commit();
  const cleanup = await Promise.allSettled([
  deleteStoredPhotos("spots", id, spotPhotos),
  ...outingPhotoGroups.map((outing) =>
    deleteStoredPhotos("outings", outing.id, outing.photos)
  ),
  ]);

  if (cleanup.some((result) => result.status === "rejected")) {
    throw new Error(
      "Mesto in ribolovi so izbrisani, nekaj fotografij pa je ostalo v Firestore."
    );
  }
}