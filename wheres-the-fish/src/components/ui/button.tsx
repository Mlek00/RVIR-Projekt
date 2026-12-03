import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/theme/useTheme";

type Variant = "primary" | "secondary" | "danger" | "ghost";

type Props = Omit<PressableProps, "style" | "children"> & {
  title: string;
  variant?: Variant;
  loading?: boolean;
  icon?: ReactNode;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Button({
  title,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  small = false,
  style,
  ...rest
}: Props) {
  const c = useTheme();
  const inactive = disabled || loading;

  const filled = variant === "primary" || variant === "danger";
  const mainColor = variant === "danger" ? c.error : c.primary;

  const backgroundColor = inactive && filled ? c.border : filled ? mainColor : "transparent";
  const borderColor = variant === "secondary" ? (inactive ? c.border : mainColor) : "transparent";
  const textColor = inactive ? c.textMuted : filled ? c.onPrimary : mainColor;

  return (
    <Pressable
      {...rest}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        { backgroundColor, borderColor, opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.text, small && styles.smallText, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  small: { minHeight: 36, paddingHorizontal: 14, paddingVertical: 6 },
  content: { flexDirection: "row", alignItems: "center", gap: 8 },
  text: { fontSize: 16, fontWeight: "600" },
  smallText: { fontSize: 14 },
});
