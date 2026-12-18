import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ImagePickerAsset } from "expo-image-picker";
import Button from "@/components/ui/button";
import Chip from "@/components/ui/chip";
import ImagePicker from "@/components/ui/imagePicker";
import Stepper from "@/components/ui/stepper";
import TextField from "@/components/ui/textField";
import { formatDate, formatTime, parseDateTime, parseNumber } from "@/lib/format";
import { listSpecies, type SpeciesWithId } from "@/services/species";
import { useTheme } from "@/theme/useTheme";
import type { Outing } from "@/types/firestore";

export type OutingFormValues = Pick<
  Outing,
  | "fish" | "terrainRating" | "bestFish" | "notes"
  | "timeInWaterMin" | "timeUnderwaterMin" | "maxDepthM" | "longestDiveSec" | "avgDepthM"
> & {
  dateTime: Date;
  newPhoto?: ImagePickerAsset | null;
};

type Props = {
  initial?: Partial<OutingFormValues> & { photos?: Outing["photos"] };
  onSubmit: (values: OutingFormValues) => Promise<void>;
};

const DIVE_FIELDS = [
  ["timeInWaterMin", "Čas v vodi (min)"],
  ["timeUnderwaterMin", "Čas pod vodo (min)"],
  ["maxDepthM", "Najgloblji potop (m)"],
  ["longestDiveSec", "Najdaljši potop (s)"],
  ["avgDepthM", "Povprečna globina (m)"],
] as const;

export default function OutingForm({ initial = {}, onSubmit }: Props) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const start = initial.dateTime ?? new Date();

  const [species, setSpecies] = useState<SpeciesWithId[]>([]);
  const [date, setDate] = useState(formatDate(start));
  const [time, setTime] = useState(formatTime(start));
  const [fish, setFish] = useState(initial.fish ?? []);
  const [terrain, setTerrain] = useState(initial.terrainRating ?? 3);
  const [dive, setDive] = useState<Record<string, string>>(
    Object.fromEntries(DIVE_FIELDS.map(([key]) => [key, initial[key]?.toString() ?? ""]))
  );
  const [bestFish, setBestFish] = useState(initial.bestFish ?? "");
  const [notes, setNotes] = useState(initial.notes ?? "");
  const [newPhoto, setNewPhoto] = useState<ImagePickerAsset | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    listSpecies().then(setSpecies).catch(console.error);
  }, []);

  // Hranim samo vrste, ki imajo vsaj eno ujeto ribo.
  function setCaught(speciesId: string, caughtCount: number) {
    const others = fish.filter((f) => f.speciesId !== speciesId);
    setFish(caughtCount > 0 ? [...others, { speciesId, observed: false, caughtCount }] : others);
  }

  async function handleSubmit() {
    const dateTime = parseDateTime(date, time);
    const diveValues = Object.fromEntries(DIVE_FIELDS.map(([key]) => [key, parseNumber(dive[key])]));
    if (!dateTime) return setError("Datum mora biti DD.MM.LLLL, ura HH:MM.");
    if (Object.values(diveValues).some(Number.isNaN)) return setError("Podatki o potopih morajo biti števila.");

    await onSubmit({ dateTime, fish, terrainRating: terrain, bestFish, notes, newPhoto, ...diveValues }).catch((e) =>
      setError(e instanceof Error ? e.message : "Shranjevanje ni uspelo.")
    );
  }

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}>
      <TextField label="Datum" value={date} onChangeText={setDate} />
      <TextField label="Ura" value={time} onChangeText={setTime} />

      <Text style={[styles.title, { color: c.text }]}>Ujete ribe</Text>
      {species.map((s) => (
        <View key={s.id} style={styles.row}>
          <Text style={{ color: c.text, flex: 1 }}>{s.name}</Text>
          <Stepper
            value={fish.find((f) => f.speciesId === s.id)?.caughtCount ?? 0}
            onChange={(n) => setCaught(s.id, n)}
          />
        </View>
      ))}

      <Text style={[styles.title, { color: c.text }]}>Ocena terena</Text>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Chip key={n} label={String(n)} selected={n === terrain} onPress={() => setTerrain(n)} />
        ))}
      </View>

      {DIVE_FIELDS.map(([key, label]) => (
        <TextField
          key={key}
          label={label}
          value={dive[key]}
          onChangeText={(text) => setDive({ ...dive, [key]: text })}
          keyboardType="decimal-pad"
        />
      ))}
      <ImagePicker photo={initial.photos?.[0]} asset={newPhoto} onPick={setNewPhoto} />

      <TextField label="Najboljša riba" value={bestFish} onChangeText={setBestFish} />
      <TextField label="Opombe" value={notes} onChangeText={setNotes} multiline error={error} />

      <Button title="Shrani" onPress={handleSubmit} />
      <Button title="Prekliči" variant="secondary" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 8 },
  title: { fontWeight: "700", marginTop: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
});
