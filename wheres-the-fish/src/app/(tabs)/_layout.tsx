import { Redirect, Tabs } from "expo-router";
import { useTheme } from "@/theme/useTheme";

export default function TabsLayout() {
  const c = useTheme();
  return (
    
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.background },
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Domov" }} />
      <Tabs.Screen name="mapScreen" options={{ title: "Zemljevid" }} />
      <Tabs.Screen name="myOutings" options={{ title: "Moji ribolovi" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}
