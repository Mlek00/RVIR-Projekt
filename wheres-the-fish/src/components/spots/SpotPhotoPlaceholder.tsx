import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@/theme/useTheme";


export default function SpotPhotoPlaceholder({ style }: { style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: c.selected, borderColor: c.border }, style]}>
      <Text style={styles.fish}>🐟</Text>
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
  },
  fish: { fontSize: 40 },
});
