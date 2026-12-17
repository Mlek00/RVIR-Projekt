import { useRef, useState, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import TextField from "@/components/ui/textField";
import Button from "@/components/ui/button";
import { router } from "expo-router";

export default function Profile() {

  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  return (
    <View style={{ padding: 16 }}>

      {/*to je kle sam zacasno da loh testiram*/}
      <Button style={{ alignSelf: "flex-end"}} 
      title="Login?"
      variant="ghost"
      onPress={() => router.push("/login")} />

      
    </View>
  );
}