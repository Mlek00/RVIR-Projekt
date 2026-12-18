import { Pressable, StyleSheet, Text } from "react-native";
import { Image } from "expo-image";
import type { ImagePickerAsset } from "expo-image-picker";
import { usePhotoUri } from "@/hooks/usePhotoUri";
import { pickPhotoFromLibrary } from "@/services/storage";
import { useTheme } from "@/theme/useTheme";
import type { Photo } from "@/types/firestore";

type Props = {
  photo?: Photo | null; // že shranjena slika
  asset?: ImagePickerAsset | null; // na novo izbrana slika
  onPick: (asset: ImagePickerAsset) => void;
};

export default function ImagePicker({ photo, asset, onPick }: Props) {
  const c = useTheme();
  const storedUri = usePhotoUri(photo);
  const uri = asset?.uri ?? storedUri;

  async function handlePress() {
    const picked = await pickPhotoFromLibrary();
    if (picked) onPick(picked);
  }

  return (
    <Pressable onPress={handlePress} style={[styles.box, { backgroundColor: c.selected, borderColor: c.border }]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <Text style={{ color: c.textMuted }}>📷 Dodaj sliko</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
