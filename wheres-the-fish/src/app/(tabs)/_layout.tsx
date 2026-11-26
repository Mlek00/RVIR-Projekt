import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: "Domov" }} />
      <Tabs.Screen name="mapScreen" options={{ title: "Zemljevid" }} />
      <Tabs.Screen name="myOutings" options={{ title: "Moji ribolovi" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}