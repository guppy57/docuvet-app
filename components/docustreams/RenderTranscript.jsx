import { View } from "react-native";
import FontLoader from "../FontLoader";
import Text from "../SexyText";

export default function RenderTranscript(props) {
  if (props.transcript === "" || props.transcript === "No audio transcript available") {
    return <Text style={{ fontSize: 16, color: "#6d6c6d" }}>No audio transcript available.</Text>;
  }

  const displayTranscript = props.transcript
    .split("\n")
    .map((str, index) => {
      return (
        <Text key={index} style={{ marginBottom: 24, fontSize: 18 }}>
          {str}
        </Text>
      );
    });

  return (
    <FontLoader>
      <View>{displayTranscript}</View>
    </FontLoader>
  );
}