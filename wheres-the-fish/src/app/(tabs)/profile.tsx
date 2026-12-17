import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { getAuth } from "@react-native-firebase/auth";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/textField";
import { logoutAccount } from "@/services/auth";
import { getMyProfile, updateMyProfile } from "@/services/profiles";
import { useTheme } from "@/theme/useTheme";

export default function Profile() {
  const c = useTheme();
  const [name, setName] = useState("");
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [profileReady, setProfileReady] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((profile) => {
        if (!active) return;
        if (!profile) {
          setError("Za ta račun še ni profilnega dokumenta.");
          return;
        }

        setName(profile.displayName);
        setUnits(profile.units);
        setProfileReady(true);
      })
      .catch((error) => {
        if (active) {
          setError(error instanceof Error ? error.message : "Branje profila ni uspelo.");
        }
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await updateMyProfile({ displayName: name, units });
      setName(name.trim());
      setMessage("Profil shranjen.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Shranjevanje ni uspelo.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setError("");
    setLoggingOut(true);

    try {
      await logoutAccount();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Odjava ni uspela.");
      setLoggingOut(false);
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 12 }}>
      <Text style={{ color: c.text }}>{getAuth().currentUser?.email}</Text>

      {loadingProfile ? <ActivityIndicator color={c.primary} /> : null}

      <TextField
        label="Prikazno ime"
        value={name}
        onChangeText={setName}
        editable={profileReady}
      />

      <Text style={{ color: c.text }}>
        Enote: {units === "metric" ? "metrične" : "imperialne"}
      </Text>
      <Button
        title="Spremeni enote"
        variant="secondary"
        disabled={!profileReady}
        onPress={() =>
          setUnits(units === "metric" ? "imperial" : "metric")
        }
      />

      {error ? <Text style={{ color: c.error }}>{error}</Text> : null}
      {message ? <Text style={{ color: c.text }}>{message}</Text> : null}

      <Button
        title="Shrani profil"
        onPress={handleSave}
        loading={saving}
        disabled={!profileReady}
      />
      <Button
        title="Odjava"
        variant="secondary"
        onPress={handleLogout}
        loading={loggingOut}
      />
    </View>
  );
}