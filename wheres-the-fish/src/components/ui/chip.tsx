import { Pressable, Text } from "react-native";
import { useTheme } from "@/theme/useTheme";

type Props = { label: string; selected?: boolean; onPress: () => void };

export default function Chip({ label, selected = false, onPress }: Props) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderColor: selected ? c.primary : c.border,
        backgroundColor: selected ? c.selected : c.surface,
      }}
    >
      <Text style={{ color: selected ? c.primary : c.text }}>{label}</Text>
    </Pressable>
  );
}
