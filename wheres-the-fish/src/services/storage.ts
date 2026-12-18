import * as ImagePicker from "expo-image-picker";
import { getAuth } from "@react-native-firebase/auth";
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "@react-native-firebase/firestore";
import type { Photo } from "@/types/firestore";

type PhotoKind = "spots" | "outings";
const MAX_BASE64_LENGTH = 450_000;

function currentUid(): string {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za fotografije se moraš prijaviti.");
  return uid;
}

function photoReference(path: string) {
  if (!/^photoBlobs\/[A-Za-z0-9_-]+$/.test(path)) {
    throw new Error("Pot fotografije ni veljavna.");
  }
  return doc(getFirestore(), path);
}

export async function pickPhotoFromLibrary(): Promise<ImagePicker.ImagePickerAsset | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    quality: 0.2,
    base64: true,
  });

  return result.canceled ? null : result.assets[0];
}

export async function uploadPhoto(
  kind: PhotoKind,
  recordId: string,
  asset: ImagePicker.ImagePickerAsset
): Promise<Photo> {
  const uid = currentUid();

  if (!/^[A-Za-z0-9_-]+$/.test(recordId)) {
    throw new Error("ID zapisa ni veljaven.");
  }

  const imageBase64 = asset.base64;
  if (!imageBase64) {
    throw new Error("Slike ni bilo mogoče pripraviti za shranjevanje.");
  }
  if (imageBase64.length > MAX_BASE64_LENGTH) {
    throw new Error("Slika je prevelika. Izberi manjšo fotografijo.");
  }

  const blobRef = doc(collection(getFirestore(), "photoBlobs"));
  await setDoc(blobRef, {
    ownerId: uid,
    kind,
    recordId,
    contentType: "image/jpeg",
    imageBase64,
  });

  return { path: blobRef.path };
}

export async function addPhotoToRecord(
  kind: PhotoKind,
  recordId: string,
  asset: ImagePicker.ImagePickerAsset
): Promise<Photo> {
  const uid = currentUid();
  const recordRef = doc(getFirestore(), kind, recordId);
  const record = await getDocFromServer(recordRef);

  if (!record.exists() || record.data()?.ownerId !== uid) {
    throw new Error("Mesto ali ribolov ne obstaja oziroma ni tvoj.");
  }

  const photo = await uploadPhoto(kind, recordId, asset);

  try {
    await updateDoc(recordRef, {
      photos: arrayUnion(photo),
      updatedAt: serverTimestamp(),
    });
    return photo;
  } catch (error) {
    try {
      await deleteDoc(photoReference(photo.path));
    } catch (cleanupError) {
      console.error("Čiščenje neuspešnega nalaganja:", cleanupError);
    }
    throw error;
  }
}

// Doda novo sliko in odstrani prejšnjo, da ima zapis eno naslovno sliko.
export async function replaceRecordPhoto(
  kind: PhotoKind,
  recordId: string,
  asset: ImagePicker.ImagePickerAsset,
  previous?: Photo | null
): Promise<Photo> {
  const photo = await addPhotoToRecord(kind, recordId, asset);
  if (previous) {
    try {
      await removePhotoFromRecord(kind, recordId, previous.path);
    } catch (error) {
      console.error("Odstranjevanje stare fotografije:", error);
    }
  }
  return photo;
}

export async function getPhotoLocalUri(photo: Photo): Promise<string> {
  const uid = currentUid();
  const snapshot = await getDoc(photoReference(photo.path));

  if (!snapshot.exists()) {
    throw new Error("Fotografija ne obstaja.");
  }

  const data = snapshot.data();
  if (
    data?.ownerId !== uid ||
    data?.contentType !== "image/jpeg" ||
    typeof data?.imageBase64 !== "string"
  ) {
    throw new Error("Do te fotografije nimaš dostopa.");
  }

  return `data:image/jpeg;base64,${data.imageBase64}`;
}

export async function removePhotoFromRecord(
  kind: PhotoKind,
  recordId: string,
  path: string
): Promise<void> {
  const uid = currentUid();
  const db = getFirestore();
  const recordRef = doc(db, kind, recordId);
  const record = await getDocFromServer(recordRef);

  if (!record.exists() || record.data()?.ownerId !== uid) {
    throw new Error("Mesto ali ribolov ne obstaja oziroma ni tvoj.");
  }

  const photo = (record.data()?.photos as Photo[] | undefined)
    ?.find((item) => item.path === path);
  if (!photo) {
    throw new Error("Fotografija ni povezana s tem zapisom.");
  }

  const blobRef = photoReference(path);
  const blob = await getDocFromServer(blobRef);
  if (
    blob.exists() &&
    (blob.data()?.ownerId !== uid ||
      blob.data()?.kind !== kind ||
      blob.data()?.recordId !== recordId)
  ) {
    throw new Error("Fotografija pripada drugemu zapisu.");
  }

  const batch = writeBatch(db);
  batch.update(recordRef, {
    photos: arrayRemove(photo),
    updatedAt: serverTimestamp(),
  });
  if (blob.exists()) batch.delete(blobRef);
  await batch.commit();
}

export async function deleteStoredPhotos(
  kind: PhotoKind,
  recordId: string,
  photos: Photo[]
): Promise<void> {
  const uid = currentUid();
  let failed = 0;

  for (const photo of photos) {
    // Stare poti so bile samo v lokalnem Storage emulatorju.
    if (photo.path.startsWith("users/")) continue;

    try {
      const blobRef = photoReference(photo.path);
      const blob = await getDocFromServer(blobRef);
      if (!blob.exists()) continue;

      if (
        blob.data()?.ownerId !== uid ||
        blob.data()?.kind !== kind ||
        blob.data()?.recordId !== recordId
      ) {
        failed++;
        continue;
      }

      await deleteDoc(blobRef);
    } catch (error) {
      console.error("Brisanje fotografije iz Firestore:", error);
      failed++;
    }
  }

  if (failed > 0) {
    throw new Error(`${failed} fotografij ni bilo mogoče izbrisati.`);
  }
}