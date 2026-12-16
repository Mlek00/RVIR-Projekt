import * as ImagePicker from "expo-image-picker";
import { getAuth } from "@react-native-firebase/auth";
import { deleteObject, getStorage, putFile, ref, getMetadata, writeToFile } from "@react-native-firebase/storage";
import {
  arrayUnion,
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  updateDoc,
  getDocFromServer,
  arrayRemove
} from "@react-native-firebase/firestore";
import type { Photo } from "@/types/firestore";
import { FilePath } from "@react-native-firebase/app";

export async function pickPhotoFromLibrary(): Promise<ImagePicker.ImagePickerAsset | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    quality: 0.8,
  });

  return result.canceled ? null : result.assets[0];
}
export async function uploadPhoto(
  kind: "spots" | "outings",
  recordId: string,
  asset: ImagePicker.ImagePickerAsset
): Promise<Photo> {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za nalaganje slike se moraš prijaviti.");

  if (!/^[A-Za-z0-9_-]+$/.test(recordId)) {
    throw new Error("ID zapisa ni veljaven.");
  }

  const contentType = asset.mimeType;
  if (!contentType?.startsWith("image/")) {
    throw new Error("Vrsta slike ni prepoznana.");
  }

  if (asset.fileSize !== undefined && asset.fileSize > 10 * 1024 * 1024) {
    throw new Error("Slika presega 10 MB.");
  }

  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `users/${uid}/${kind}/${recordId}/${fileName}`;
  const storageRef = ref(getStorage(), path);

  await putFile(storageRef, asset.uri, { contentType });
  return { path };
}
export async function addPhotoToRecord(
  kind: "spots" | "outings",
  recordId: string,
  asset: ImagePicker.ImagePickerAsset
): Promise<Photo> {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za shranjevanje slike se moraš prijaviti.");

  const recordRef = doc(getFirestore(), kind, recordId);
  const snapshot = await getDoc(recordRef);

  if (!snapshot.exists() || snapshot.data()?.ownerId !== uid) {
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
      await deleteObject(ref(getStorage(), photo.path));
    } catch (cleanupError) {
      console.error("Brisanje neuspešnega nalaganja:", cleanupError);
    }
    throw error;
  }
}
export async function getPhotoLocalUri(photo: Photo): Promise<string> {
  const uid = getAuth().currentUser?.uid;
  if (!uid || !photo.path.startsWith(`users/${uid}/`)) {
    throw new Error("Do te slike nimaš dostopa.");
  }

  const storageRef = ref(getStorage(), photo.path);
  const metadata = await getMetadata(storageRef);

  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/heic": "heic",
    "image/heif": "heif",
    "image/avif": "avif",
  };
  const extension = extensions[metadata.contentType ?? ""] ?? "img";
  const localPath = `${FilePath.CACHES_DIRECTORY}/${storageRef.name}.${extension}`;

  await writeToFile(storageRef, localPath);
  return localPath.startsWith("file://") ? localPath : `file://${localPath}`;
}
export async function removePhotoFromRecord(
  kind: "spots" | "outings",
  recordId: string,
  path: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za brisanje slike se moraš prijaviti.");

  const recordRef = doc(getFirestore(), kind, recordId);
  const snapshot = await getDocFromServer(recordRef);

  if (!snapshot.exists() || snapshot.data()?.ownerId !== uid) {
    throw new Error("Mesto ali ribolov ne obstaja oziroma ni tvoj.");
  }

  const photo = (snapshot.data()?.photos as Photo[] | undefined)
    ?.find((item) => item.path === path);

  if (!photo || !path.startsWith(`users/${uid}/${kind}/${recordId}/`)) {
    throw new Error("Slika ni povezana s tem zapisom.");
  }

  try {
    await deleteObject(ref(getStorage(), path));
  } catch (error) {
    if ((error as { code?: string }).code !== "storage/object-not-found") {
      throw error;
    }
  }

  await updateDoc(recordRef, {
    photos: arrayRemove(photo),
    updatedAt: serverTimestamp(),
  });
}
export async function deleteStoredPhotos(
  kind: "spots" | "outings",
  recordId: string,
  photos: Photo[]
): Promise<void> {
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error("Za brisanje slik se moraš prijaviti.");

  const prefix = `users/${uid}/${kind}/${recordId}/`;
  let failed = 0;

  for (const photo of photos) {
    if (!photo.path.startsWith(prefix)) {
      failed++;
      continue;
    }

    try {
      await deleteObject(ref(getStorage(), photo.path));
    } catch (error) {
      if ((error as { code?: string }).code !== "storage/object-not-found") {
        console.error("Brisanje slike iz Storage:", error);
        failed++;
      }
    }
  }

  if (failed > 0) {
    throw new Error(`${failed} fotografij ni bilo mogoče izbrisati iz Storage.`);
  }
}