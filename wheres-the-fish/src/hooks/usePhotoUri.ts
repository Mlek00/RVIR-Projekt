import { useEffect, useState } from "react";
import { getPhotoLocalUri } from "@/services/storage";
import type { Photo } from "@/types/firestore";

// Naloži shranjeno sliko iz Firestore in vrne uri za <Image>.
export function usePhotoUri(photo?: Photo | null): string | null {
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) return setUri(null);
    getPhotoLocalUri(photo).then(setUri).catch(console.error);
  }, [photo?.path]);

  return uri;
}
