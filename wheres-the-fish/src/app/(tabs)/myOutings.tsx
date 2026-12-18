import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SpotPhotoPlaceholder from "@/components/spots/SpotPhotoPlaceholder";
import { formatDate } from "@/lib/format";
import { listMyOutings, type OutingWithId } from "@/services/outings";
import { listMySpots } from "@/services/spots";
import { useTheme } from "@/theme/useTheme";

export default function MyOutings() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [outings, setOutings] = useState<OutingWithId[]>([]);
  const [spotNames, setSpotNames] = useState<Record<string, string>>({});

  useFocusEffect(
    useCallback(() => {
      listMyOutings()
        .then((all) => setOutings(all.sort((a, b) => b.dateTime.toMillis() - a.dateTime.toMillis())))
        .catch(console.error);
      listMySpots()
        .then((spots) => setSpotNames(Object.fromEntries(spots.map((s) => [s.id, s.name]))))
        .catch(console.error);
    }, [])
  );

  return (
    <FlatList
      data={outings}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      ListHeaderComponent={<Text style={[styles.title, { color: c.text }]}>Moji ribolovi</Text>}
      renderItem={({ item }) => (
        <Pressable
          style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}
          onPress={() => router.push({ pathname: "/outing/[id]/edit", params: { id: item.id } })}
        >
          <SpotPhotoPlaceholder photo={item.photos?.[0]} style={styles.photo} />
          <View>
            <Text style={[styles.name, { color: c.text }]}>{spotNames[item.spotId] ?? ""}</Text>
            <Text style={{ color: c.textMuted }}>
              {formatDate(item.dateTime.toDate())} · ujetih: {item.totalCaught}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 8 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 8 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 8, borderWidth: 1, borderRadius: 10 },
  photo: { width: 56 },
  name: { fontSize: 15, fontWeight: "600" },
});
