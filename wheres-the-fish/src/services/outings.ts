import { getAuth } from "@react-native-firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  deleteField,
  updateDoc,
  getFirestore,
  query,
  serverTimestamp,
  where,
} from "@react-native-firebase/firestore";
import { calculateOutingRating } from "@/lib/rating";
import { seasonFromDate } from "@/lib/seasons";
import type { Outing } from "@/types/firestore";
import { deleteStoredPhotos } from "@/services/storage";
import { listSpecies } from "@/services/species";

async function loadSpeciesIds() {
  const species = await listSpecies();
  return {
    knownIds: new Set(species.map((item) => item.id)),
    dentexIds: new Set(species.filter((item) => item.isDentex === true).map((item) => item.id)),
  };
}

export type NewOutingInput = Omit<
  Outing,
  | "ownerId"
  | "season"
  | "totalCaught"
  | "rating"
  | "createdAt"
  | "updatedAt"
  | "photos"
> & {
  photos?: Outing["photos"];
};

export type OutingWithId = Outing & { id: string };

function currentUid(): string {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za dostop do ribolovov se moraš prijaviti.");
  return uid;
}

export async function createOuting(input: NewOutingInput): Promise<string> {
  const uid = currentUid();
  const db = getFirestore();

  const spot = await getDoc(doc(db, "spots", input.spotId));
  if (!spot.exists() || spot.data()?.ownerId !== uid) {
    throw new Error("Izbrano mesto ne obstaja ali ni tvoje.");
  }

  const { knownIds, dentexIds } = await loadSpeciesIds();

  if (input.fish.some((item) => !knownIds.has(item.speciesId))) {
    throw new Error("Ribolov vsebuje neznano vrsto ribe.");
  }

  const totalCaught = input.fish.reduce(
    (sum, item) => sum + item.caughtCount,
    0
  );
  const rating = calculateOutingRating(
    input.fish,
    input.terrainRating,
    dentexIds
  );

  const { photos, ...rest } = input;
  const definedFields = Object.fromEntries(
    Object.entries(rest).filter(([, value]) => value !== undefined)
  );

  const created = await addDoc(collection(db, "outings"), {
    ...definedFields,
    ownerId: uid,
    spotId: input.spotId,
    dateTime: input.dateTime,
    fish: input.fish,
    terrainRating: input.terrainRating,
    photos: photos ?? [],
    season: seasonFromDate(input.dateTime.toDate()),
    totalCaught,
    rating,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return created.id;
}

export async function listMyOutings(): Promise<OutingWithId[]> {
  const uid = currentUid();
  const outingsQuery = query(
    collection(getFirestore(), "outings"),
    where("ownerId", "==", uid)
  );
  const result = await getDocs(outingsQuery);

  return result.docs.map((document) => ({
    ...(document.data({ serverTimestamps: "estimate" }) as Outing),
    id: document.id,
  }));
}
export async function getMyOuting(id: string): Promise<OutingWithId | null> {
  const uid = currentUid();
  const snapshot = await getDoc(doc(getFirestore(), "outings", id));

  if (!snapshot.exists()) return null;

  const outing = snapshot.data({ serverTimestamps: "estimate" }) as Outing;
  if (outing.ownerId !== uid) {
    throw new Error("Ta ribolov ni tvoj.");
  }

  return { ...outing, id: snapshot.id };
}

export type OutingChanges = Partial<
  Pick<
    Outing,
    | "dateTime"
    | "fish"
    | "terrainRating"
    | "timeInWaterMin"
    | "timeUnderwaterMin"
    | "maxDepthM"
    | "longestDiveSec"
    | "avgDepthM"
    | "bestFish"
    | "notes"
  >
>;

export async function updateOuting(
  id: string,
  changes: OutingChanges
): Promise<void> {
  const existing = await getMyOuting(id);
  if (!existing) throw new Error("Ribolov ne obstaja.");

  const fish = changes.fish ?? existing.fish;
  const terrainRating = changes.terrainRating ?? existing.terrainRating;
  const dateTime = changes.dateTime ?? existing.dateTime;

  const { knownIds, dentexIds } = await loadSpeciesIds();

  if (fish.some((item) => !knownIds.has(item.speciesId))) {
    throw new Error("Ribolov vsebuje neznano vrsto ribe.");
  }

  const rating = calculateOutingRating(fish, terrainRating, dentexIds);
  const totalCaught = fish.reduce(
    (sum, item) => sum + item.caughtCount,
    0
  );

  // Polje, ki je podano kot undefined (npr. izbrisana globina), se iz dokumenta odstrani.
  const changesWithDeletes = Object.fromEntries(
    Object.entries(changes).map(([key, value]) => [
      key,
      value === undefined ? deleteField() : value,
    ])
  );

  await updateDoc(doc(getFirestore(), "outings", id), {
    ...changesWithDeletes,
    season: seasonFromDate(dateTime.toDate()),
    totalCaught,
    rating,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteOuting(id: string): Promise<void> {
  const existing = await getMyOuting(id);
  if (!existing) throw new Error("Ribolov ne obstaja.");

  await deleteDoc(doc(getFirestore(), "outings", id));

  try {
    await deleteStoredPhotos("outings", id, existing.photos);
  } catch (error) {
    console.error("Čiščenje slik ribolova:", error);
    throw new Error(
      "Ribolov je izbrisan, nekaj fotografij pa je ostalo v Firestore."
    );
  }
}