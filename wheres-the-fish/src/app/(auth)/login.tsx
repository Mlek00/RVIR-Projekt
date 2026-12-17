import { useRef, useState, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import TextField from "@/components/ui/textField";
import Button from "@/components/ui/button";
import { router } from "expo-router";
import { loginAccount, requestPasswordReset } from "@/services/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [loading, setLoading] = useState(false);

async function handleLogin() {
  setError("");
  setLoading(true);

  try {
    await loginAccount(email, password);
    router.replace("/");
  } catch (error) {
    setError(error instanceof Error ? error.message : "Prijava ni uspela.");
  } finally {
    setLoading(false);
  }
}
const [resetting, setResetting] = useState(false);
const [info, setInfo] = useState("");

async function handlePasswordReset() {
  setError("");
  setInfo("");
  setResetting(true);

  try {
    await requestPasswordReset(email);
    setInfo("Če račun obstaja, preveri e-pošto za ponastavitev gesla.");
  } catch (error) {
    setError(
      error instanceof Error ? error.message : "Pošiljanje ni uspelo."
    );
  } finally {
    setResetting(false);
  }
}

  return (
    <View style={{ padding: 16 }}>
      <View style={{ alignSelf: "center", height: "40%" }}>
      </View>
      <TextField
        label="E-mail"
        value={email}
        hint={info}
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
            title="Pozabljeno geslo?"
            variant="ghost"
            onPress={handlePasswordReset}
            loading = {resetting}/>

      <Button style={{ padding: 16, width: "90%", alignSelf: "center" }}
          title="Login"
          onPress={handleLogin}
          loading = {loading}/>

      <Button style={{ alignSelf: "flex-end" }} 
            title="Register"
            variant="ghost"
            onPress={() => router.push("/register")} />

    </View>
  );
}