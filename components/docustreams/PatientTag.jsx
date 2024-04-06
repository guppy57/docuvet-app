import { View, Text } from "react-native";
import { createIconImage } from "../../utils/icons";

export default function PatientTag({ name, species }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {createIconImage(
        `patients/${species.toLowerCase()}/${species.toLowerCase()}_2.svg`,
        {
          width: 26,
          height: 26,
          marginRight: 8,
        }
      )}
      <Text style={{ color: "black", fontSize: 18, fontWeight: "500", letterSpacing: 0.2 }}>
        {name}
      </Text>
    </View>
  );
}
