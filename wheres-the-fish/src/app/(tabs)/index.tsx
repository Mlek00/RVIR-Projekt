import { View } from "react-native";
import { router } from "expo-router";
import Button from "@/components/ui/button";

export default function Index() {
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
      <Button title="Novo mesto" onPress={() => router.push("/spot/new")} />
    </View>
  );
}
