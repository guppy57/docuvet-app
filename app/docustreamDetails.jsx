import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { FORREST, MEDICAL_BLUE } from "../constants/colors";
import Handlebar from "../components/Handlebar";

export default function DocuStreamDetails() {
  return (
    <LinearGradient
      colors={[FORREST, MEDICAL_BLUE]}
      style={{
        flex: 1,
        flexDirection: "column",
        paddingHorizontal: 20,
      }}
    >
      <Handlebar />
      <View
        style={{
          flexDirection: "column",
        }}
      >
        <Text>DocuStream Page</Text>
      </View>
    </LinearGradient>
  );
}
