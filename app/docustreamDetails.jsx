import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { FORREST, MEDICAL_BLUE } from "../constants/colors";

export default function DocuStreamDetails() {
  return (
    <LinearGradient
      colors={[FORREST, MEDICAL_BLUE]}
      style={{
        flex: 1,
        flexDirection: "column",
        padding: 20,
      }}
    >
      <View
        style={{
          paddingTop: 20,
          flexDirection: "column",
        }}
      >
        <Text>DocuStream Page</Text>
      </View>
    </LinearGradient>
  );
}
