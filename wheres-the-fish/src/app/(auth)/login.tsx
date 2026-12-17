import { useRef, useState, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import TextField from "@/components/ui/textField";
import Button from "@/components/ui/button";
import { router } from "expo-router";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  return (
    <View style={{ padding: 16 }}>
      <View style={{ alignSelf: "center", height: "40%" }}>
      </View>
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="ime@primer.si"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextField
        ref={passwordRef}
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        returnKeyType="done"
        error={error}
      />
      <Button style={{ alignSelf: "center", width: "90%", marginBottom: 15 }} 
            title="Forgot password?"
            variant="ghost"
            onPress={() => router.push("/")} />

      <Button style={{ padding: 16, width: "90%", alignSelf: "center" }}
          title="Login"
          onPress={() => router.push("/")} />  

      <Button style={{ alignSelf: "flex-end" }} 
            title="Register"
            variant="ghost"
            onPress={() => router.push("/register")} />

    </View>
  );
}