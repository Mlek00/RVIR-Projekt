import { useRef, useState, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import TextField from "@/components/ui/textField";
import Button from "@/components/ui/button";
import { router } from "expo-router";
import { registerAccount } from "@/services/auth";

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [loading, setLoading] = useState(false);

async function handleRegister() {
  setError("");
  setLoading(true);

  try {
    await registerAccount(email, password, username);
    router.replace("/");
  } catch (error) {
    setError(
      error instanceof Error ? error.message : "Registracija ni uspela."
    );
  } finally {
    setLoading(false);
  }
}

  return (
    <View style={{ padding: 16 }}>
      <TextField
        label="Username"
        value={username}
        onChangeText={setUsername}
        placeholder="Uporabniško ime"
      />
    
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
      

      <Button style={{ padding: 16, width: "90%", alignSelf: "center" }}
      title="Register"
      onPress={handleRegister}
      loading = {loading}/>

      <Button style={{ alignSelf: "flex-end"}} 
      title="Allready have an account?"
      variant="ghost"
      onPress={() => router.push("/login")} />
    </View>
  );
}