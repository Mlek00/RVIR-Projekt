import { Text, View } from "react-native";
import Button from "@/components/ui/button";
import { useTheme } from "@/theme/useTheme";

type Props = { value: number; onChange: (value: number) => void };

export default function Stepper({ value, onChange }: Props) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Button title="−" small variant="secondary" onPress={() => onChange(Math.max(0, value - 1))} />
      <Text style={{ color: c.text, minWidth: 20, textAlign: "center" }}>{value}</Text>
      <Button title="+" small variant="secondary" onPress={() => onChange(value + 1)} />
    </View>
  );
}
