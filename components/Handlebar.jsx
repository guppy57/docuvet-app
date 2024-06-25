import { View } from "react-native";

export default function Handlebar({ rgba }) {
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
          backgroundColor: rgba,
          borderRadius: 100,
        }}
      />
    </View>
  );
}