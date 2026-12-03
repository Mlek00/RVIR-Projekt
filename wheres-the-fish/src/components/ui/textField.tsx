import { useState, type ComponentRef, type Ref } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/theme/useTheme";

type Props = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export default function TextField({
  label,
  error,
  hint,
  containerStyle,
  style,
  multiline,
  editable = true,
  onFocus,
  onBlur,
  ref,
  ...rest
}: Props) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error ? c.error : focused ? c.primary : c.border;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={[styles.label, { color: c.text }]}>{label}</Text> : null}

      <TextInput
        ref={ref}
        {...rest}
        multiline={multiline}
        editable={editable}
        placeholderTextColor={c.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            color: c.text,
            backgroundColor: editable ? c.surface : c.background,
            borderColor,
          },
          multiline && styles.multiline,
          style,
        ]}
      />

      {error ? (
        <Text style={[styles.message, { color: c.error }]}>{error}</Text>
      ) : hint ? (
        <Text style={[styles.message, { color: c.textMuted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "90%", marginBottom: 16, alignSelf: "center" },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  multiline: { minHeight: 100, textAlignVertical: "top" },
  message: { fontSize: 13, marginTop: 4 },
});
