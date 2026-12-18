import { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "@/components/ui/button";
import SpotPhotoPlaceholder from "@/components/spots/SpotPhotoPlaceholder";
import { formatDate } from "@/lib/format";
import { listMyOutings, type OutingWithId } from "@/services/outings";
import { deleteSpot, getMySpot, type SpotWithId } from "@/services/spots";
import { useTheme } from "@/theme/useTheme";

export default function SpotDetail() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [spot, setSpot] = useState<SpotWithId | null>(null);
  const [outings, setOutings] = useState<OutingWithId[]>([]);

  // Osveži ob vsakem prihodu na zaslon
  useFocusEffect(
    useCallback(() => {
      getMySpot(id).then(setSpot).catch(console.error);
      listMyOutings()
        .then((all) => setOutings(all.filter((o) => o.spotId === id)))
        .catch(console.error);
    }, [id])
  );

  
  function handleDelete() {
    Alert.alert("Izbriši mesto?", "Izbrisani bodo tudi vsi ribolovi na tem mestu.", [
      { text: "Prekliči", style: "cancel" },
      {
        text: "Izbriši",
        style: "destructive",
        onPress: () =>
          deleteSpot(id)
            .then(() => router.back())
            .catch((e) => Alert.alert("Brisanje ni uspelo", e instanceof Error ? e.message : "")),
      },
    ]);
  }

  if (!spot) return null;

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}>
      <SpotPhotoPlaceholder style={styles.photo} />
      <Text style={[styles.title, { color: c.text }]}>{spot.name}</Text>
      <Text style={{ color: c.textMuted }}>{spot.description}</Text>

      <Text style={[styles.section, { color: c.text }]}>Ribolovi ({outings.length})</Text>
      {outings.map((o) => (
        <Text
          key={o.id}
          style={{ color: c.text, paddingVertical: 6 }}
          onPress={() => router.push({ pathname: "/outing/[id]/edit", params: { id: o.id } })}
        >
          {formatDate(o.dateTime.toDate())} · ujetih: {o.totalCaught}
        </Text>
      ))}

      <Button
        title="Nov ribolov"
        onPress={() => router.push({ pathname: "/outing/new", params: { spotId: id } })}
      />
      <Button title="Nazaj" variant="secondary" onPress={() => router.back()} />
      <Button title="Izbriši mesto" variant="danger" onPress={handleDelete} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 8 },
  photo: { width: "100%", aspectRatio: 16 / 9 },
  title: { fontSize: 24, fontWeight: "700" },
  section: { fontSize: 18, fontWeight: "700", marginTop: 16 },
});
