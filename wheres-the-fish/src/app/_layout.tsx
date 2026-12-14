import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import {
  getAuth,
  onAuthStateChanged,
  type User,
} from "@react-native-firebase/auth";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/theme/useTheme";

export default function RootLayout() {
  const c = useTheme();
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    return onAuthStateChanged(getAuth(), (nextUser) => setUser(nextUser));
  }, []);

  if (user === undefined) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: c.background,
        }}
      >
        <ActivityIndicator color={c.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.background },
        }}
      >
        <Stack.Screen name="(auth)" />

        <Stack.Protected guard={user !== null}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="location-picker" />
          <Stack.Screen name="spot/new" />
          <Stack.Screen name="spot/[id]/index" />
          <Stack.Screen name="spot/[id]/edit" />
          <Stack.Screen name="outing/new" />
          <Stack.Screen name="outing/[id]/edit" />
        </Stack.Protected>
      </Stack>
    </>
  );
}