import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { usePhotoUri } from "@/hooks/usePhotoUri";
import { useTheme } from "@/theme/useTheme";
import type { Photo } from "@/types/firestore";

type Props = {
  photo?: Photo | null;
  style?: StyleProp<ViewStyle>;
};

// Prikaže shranjeno fotografijo, če obstaja, sicer ribo.
export default function SpotPhotoPlaceholder({ photo, style }: Props) {
  const c = useTheme();
  const uri = usePhotoUri(photo);

  return (
    <View style={[styles.box, { backgroundColor: c.selected, borderColor: c.border }, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <Text style={styles.fish}>🐟</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    aspectRatio: 1,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  fish: { fontSize: 40 },
});
