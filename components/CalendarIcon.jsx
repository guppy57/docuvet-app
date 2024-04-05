import { View, Text } from "react-native";

export default function CalendarIcon({ month, date }) {
  return (
    <View
      style={{
        width: 56,
        borderWidth: 2,
        borderColor: "#64BDA3",
        borderRadius: 12,
        backgroundColor: "rgba(255,255,255,0.95)",
      }}
    >
      <View
        style={{
          paddingVertical: 4,
          paddingHorizontal: 5,
          backgroundColor: "#64BDA3",
          borderTopLeftRadius: 9,
          borderTopRightRadius: 9,
        }}
      >
        <Text
          style={{
            color: "white",
            textAlign: "center",
            fontWeight: "bold",
            fontSize: 12,
          }}
        >
          {month.toUpperCase()}
        </Text>
      </View>

      <Text
        style={{
          textAlign: "center",
          fontWeight: "bold",
          fontSize: 16,
          color: "#413f40",
          paddingVertical: 5,
        }}
      >
        {date}
      </Text>
    </View>
  );
}
