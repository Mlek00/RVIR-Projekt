import { useEffect, useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import type { ImagePickerAsset } from "expo-image-picker";
import Button from "@/components/ui/button";
import Chip from "@/components/ui/chip";
import Stepper from "@/components/ui/stepper";
import TextField from "@/components/ui/textField";
import { formatDate, formatTime, parseDateTime, parseNumber } from "@/lib/format";
import { listMySpots, type SpotWithId } from "@/services/spots";
import { listSpecies, type SpeciesWithId } from "@/services/species";
import { pickPhotoFromLibrary } from "@/services/storage";
import { useTheme } from "@/theme/useTheme";
import type { Outing, OutingFish } from "@/types/firestore";

export type OutingFormValues = Pick<
  Outing,
  | "spotId" | "fish" | "terrainRating" | "bestFish" | "notes"
  | "timeInWaterMin" | "timeUnderwaterMin" | "maxDepthM" | "longestDiveSec" | "avgDepthM"
> & { dateTime: Date };

type Props = {
  initial?: Partial<OutingFormValues>;
  onSubmit: (values: OutingFormValues, photos: ImagePickerAsset[]) => Promise<void>;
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
  const [spots, setSpots] = useState<SpotWithId[]>([]);
  const [species, setSpecies] = useState<SpeciesWithId[]>([]);

  const start = initial.dateTime ?? new Date();
  const [spotId, setSpotId] = useState(initial.spotId);
  const [date, setDate] = useState(formatDate(start));
  const [time, setTime] = useState(formatTime(start));
  const [fish, setFish] = useState<OutingFish[]>(initial.fish ?? []);
  const [terrain, setTerrain] = useState(initial.terrainRating ?? 3);
  const [dive, setDive] = useState<Record<string, string>>(
    Object.fromEntries(DIVE_FIELDS.map(([key]) => [key, initial[key]?.toString() ?? ""]))
  );
  const [bestFish, setBestFish] = useState(initial.bestFish ?? "");
  const [notes, setNotes] = useState(initial.notes ?? "");
  const [photos, setPhotos] = useState<ImagePickerAsset[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listMySpots().then(setSpots).catch(console.error);
    listSpecies().then(setSpecies).catch(console.error);
  }, []);

  // spremeni vnos ene vrste; vrst brez opažanja in ulova ne hranimo
  function updateFish(speciesId: string, change: Partial<OutingFish>) {
    const current = fish.find((f) => f.speciesId === speciesId) ?? { speciesId, observed: false, caughtCount: 0 };
    const next = { ...current, ...change };
    const others = fish.filter((f) => f.speciesId !== speciesId);
    setFish(next.observed || next.caughtCount > 0 ? [...others, next] : others);
  }

  async function handleSubmit() {
    const dateTime = parseDateTime(date, time);
    if (!spotId) return setError("Izberi mesto.");
    if (!dateTime) return setError("Datum mora biti DD.MM.LLLL, ura HH:MM.");

    setSaving(true);
    try {
      await onSubmit(
        {
          spotId,
          dateTime,
          fish,
          terrainRating: terrain,
          bestFish,
          notes,
          ...Object.fromEntries(DIVE_FIELDS.map(([key]) => [key, parseNumber(dive[key])])),
        },
        photos
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Shranjevanje ni uspelo.");
      setSaving(false);
    }
  }

  const title = (text: string) => (
    <Text style={{ color: c.text, fontWeight: "700", marginTop: 8 }}>{text}</Text>
  );
  const row = { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" } as const;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
      {title("Mesto")}
      <View style={row}>
        {spots.map((s) => (
          <Chip key={s.id} label={s.name} selected={s.id === spotId} onPress={() => setSpotId(s.id)} />
        ))}
      </View>

      <TextField label="Datum" value={date} onChangeText={setDate} />
      <TextField label="Ura" value={time} onChangeText={setTime} />

      {title("Ribe")}
      {species.map((s) => {
        const entry = fish.find((f) => f.speciesId === s.id);
        return (
          <View key={s.id} style={row}>
            <Text style={{ color: c.text, flex: 1 }}>{s.name}{s.isDentex ? " ★" : ""}</Text>
            <Chip label="Opažena" selected={entry?.observed} onPress={() => updateFish(s.id, { observed: !entry?.observed })} />
            <Stepper value={entry?.caughtCount ?? 0} onChange={(caughtCount) => updateFish(s.id, { caughtCount })} />
          </View>
        );
      })}

      {title("Ocena terena")}
      <View style={row}>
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
      <TextField label="Najboljša riba" value={bestFish} onChangeText={setBestFish} />
      <TextField label="Opombe" value={notes} onChangeText={setNotes} multiline />

      {title("Fotografije")}
      <View style={row}>
        {photos.map((p) => (
          <Image key={p.uri} source={{ uri: p.uri }} style={{ width: 70, height: 70, borderRadius: 8 }} />
        ))}
        <Button
          title="+ Slika"
          variant="secondary"
          small
          onPress={() => pickPhotoFromLibrary().then((p) => p && setPhotos([...photos, p]))}
        />
      </View>

      {error ? <Text style={{ color: c.error }}>{error}</Text> : null}
      <Button title="Shrani" onPress={handleSubmit} loading={saving} />
    </ScrollView>
  );
}
