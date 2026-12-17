import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { router } from "expo-router";
import Button from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { listMyOutings, type OutingWithId } from "@/services/outings";
import { useTheme } from "@/theme/useTheme";

export default function NewSpot() {
  const c = useTheme();
  const [outings, setOutings] = useState<OutingWithId[]>([]);

  useEffect(() => {
    listMyOutings().then(setOutings).catch(console.error);
  }, []);

  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <FlatList
        data={outings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Text style={{ color: c.text, padding: 8 }}>
            {formatDate(item.dateTime.toDate())} · ujetih: {item.totalCaught}
          </Text>
        )}
      />
      <Button title="Nov ribolov" onPress={() => router.push("/outing/new")} />
      <Button title="Nazaj" variant="secondary" onPress={() => router.back()} />
    </View>
  );
}
