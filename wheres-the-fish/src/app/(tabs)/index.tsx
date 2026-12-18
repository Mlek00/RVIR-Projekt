import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "@/components/ui/button";
import SpotPhotoPlaceholder from "@/components/spots/SpotPhotoPlaceholder";
import { listMySpots, type SpotWithId } from "@/services/spots";
import { useTheme } from "@/theme/useTheme";

export default function Index() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [spots, setSpots] = useState<SpotWithId[]>([]);

  // Osveži ob vsakem prihodu na zaslon
  useFocusEffect(
    useCallback(() => {
      listMySpots().then(setSpots).catch(console.error);
    }, [])
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <Button title="Novo mesto" onPress={() => router.push("/spot/new")} />

      <FlatList
        data={spots}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push({ pathname: "/spot/[id]", params: { id: item.id } })}
          >
            <SpotPhotoPlaceholder photo={item.photos?.[0]} />
            <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
              {item.name}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  list: { paddingVertical: 16, gap: 16 },
  row: { justifyContent: "space-between" },
  card: { width: "48%" },
  name: { fontSize: 15, fontWeight: "600", marginTop: 6 },
});
