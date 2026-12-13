import { getAuth } from "@react-native-firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  where,
} from "@react-native-firebase/firestore";
import { calculateOutingRating } from "@/lib/rating";
import { seasonFromDate } from "@/lib/seasons";
import type { Outing } from "@/types/firestore";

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

  const species = await getDocs(collection(db, "species"));
  const knownIds = new Set(species.docs.map((item) => item.id));
  const dentexIds = new Set(
    species.docs
      .filter((item) => item.data().isDentex === true)
      .map((item) => item.id)
  );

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