import { useRef, useState, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import TextField from "@/components/ui/textField";
import Button from "@/components/ui/button";
import { router } from "expo-router";

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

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
      onPress={() => router.push("/login")} />  

      <Button style={{ alignSelf: "flex-end",marginRight: 50 }} 
      title="Že imam račun"
      variant="ghost"
      onPress={() => router.push("/login")} />
    </View>
  );
}