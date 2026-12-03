import { Text, View, StyleSheet } from "react-native";
import { useTheme } from "@/theme/useTheme";

export default function Template({ name }: { name: string }) {
  const c = useTheme();
  return (
    <View style={styles.container}>
      <Text style={{ color: c.text }}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
