import {
  View,
  Text,
  Pressable,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { router } from "expo-router";
import FormInput from "../components/form/FormInput";
import { LinearGradient } from "expo-linear-gradient";
import Handlebar from "../components/Handlebar";

export default function EditDocuStream() {
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <LinearGradient
        colors={["#f0f0f0", "#f0f0f0"]}
        style={{
          flex: 1,
          flexDirection: "column",
          paddingHorizontal: 20,
        }}
      >
        <View>
          <Handlebar rgba={"rgba(0,0,0,0.2)"} />
          <View
            style={{
              marginTop: 16,
              flexDirection: "row",
            }}
          >
            <Pressable
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={() => {
                router.back();
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: "grey",
                }}
              >
                Cancel
              </Text>
            </Pressable>
            <Text
              style={{
                flex: 4,
                textAlign: "center",
                fontSize: 20,
                color: "black",
                letterSpacing: -0.3,
              }}
            >
              Edit DocuStream
            </Text>
            <View style={{ flex: 1 }} />
          </View>
        </View>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}