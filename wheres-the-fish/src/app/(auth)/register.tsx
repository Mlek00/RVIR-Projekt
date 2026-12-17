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
      
      <View style={{ alignSelf: "center", height: "35%" }}>{/*zato da ni vse cist na vrh*/}
        {/*kle bo image*/}
      </View>

      <TextField
        label="Username"
        value={username}
        onChangeText={setUsername}
        placeholder="Uporabniško ime"
        returnKeyType="next"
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

      <Button style={{ alignSelf: "flex-end"}} 
      title="Allready have an account?"
      variant="ghost"
      onPress={() => router.push("/login")} />
    </View>
  );
}