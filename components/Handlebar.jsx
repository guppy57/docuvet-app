import { View } from "react-native";

export default function Handlebar() {
  return (
    <View
      style={{
        flexDirection: "row",
        alignContent: "center",
        justifyContent: "center",
        marginTop: 12,
      }}
    >
      <View
        style={{
          width: 75,
          height: 4,
          backgroundColor: "#fff",
          borderRadius: 100,
          opacity: 0.3,
        }}
      />
    </View>
  );
}