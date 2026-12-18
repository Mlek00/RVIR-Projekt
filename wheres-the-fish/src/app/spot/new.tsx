import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { GeoPoint } from "@react-native-firebase/firestore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ImagePickerAsset } from "expo-image-picker";
import ImagePicker from "@/components/ui/imagePicker";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/textField";
import { createSpot } from "@/services/spots";
import { addPhotoToRecord } from "@/services/storage";
import { useTheme } from "@/theme/useTheme";

export default function NewSpot() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");
    setSaving(true);
    try {
      const id = await createSpot({
        name,
        description,
        // Izbira lokacije še ni narehena
        location: new GeoPoint(0, 0),
      });
      if (photo) {
        await addPhotoToRecord("spots", id, photo).catch(console.error);
      }
      router.replace({ pathname: "/spot/[id]", params: { id } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Shranjevanje ni uspelo.");
      setSaving(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: c.text }]}>Novo mesto</Text>

      <ImagePicker asset={photo} onPick={setPhoto} />

      <TextField label="Ime" value={name} onChangeText={setName} placeholder="npr. Rt Kamenjak" />
      <TextField
        label="Opis"
        value={description}
        onChangeText={setDescription}
        placeholder="Teren, dostop, posebnosti …"
        multiline
        error={error}
      />

      <Button title="Shrani mesto" onPress={handleSave} loading={saving} style={styles.button} />
      <Button title="Prekliči" variant="secondary" onPress={() => router.back()} style={styles.button} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 4 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16, width: "90%", alignSelf: "center" },
  button: { width: "90%", alignSelf: "center", marginTop: 8 },
});
