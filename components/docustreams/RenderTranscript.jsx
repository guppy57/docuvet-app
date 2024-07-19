import { createIconImage } from "../../utils/icons";
import { FORREST, DEEPOCEAN } from "../../constants/colors";
import { View, Image } from "react-native";
import FontLoader from "../FontLoader";
import Text from "../SexyText";

export default function RenderTranscript(props) {
  if (props.transcript === "" || props.transcript === "No audio transcript available") {
    return <Text style={{ fontSize: 16, color: "#6d6c6d" }}>No audio transcript available.</Text>;
  }

  const nonDoctorSpeakers = [];

  const displayTranscript = props.transcript
    .split("\n")
    .map((str, index) => {
      if (!str.includes(":")) return null;

      const label = str.split(":")[0];
      const isDoctor = label === props.doctorSpeakerLabel;
      const textColor = isDoctor ? DEEPOCEAN : FORREST;

      if (!nonDoctorSpeakers.includes(label) && !isDoctor) {
        nonDoctorSpeakers.push(label);
      }

      if (isDoctor) {
        return (
          <Text key={index} style={{ marginBottom: 24 }}>
            <Image
              source={{ uri: props.doctorAvatar }}
              style={{
                width: 20,
                height: 20,
                borderRadius: 12,
                marginRight: 8,
                marginBottom: -2,
                display: "inline-block",
              }}
            />
            <Text type="Bold" style={{ fontSize: 18, color: textColor }}>
              {props.doctorFullName}:
            </Text>
            <Text style={{ fontSize: 18 }}>{str.split(":")[1]}</Text>
          </Text>
        );
      }

      const speakerIndex = nonDoctorSpeakers.indexOf(label) + 1;
      const displayedLabel = `Speaker ${speakerIndex}`;
      const iconInt =
          parseInt(props.docustreamId.toString().slice(-1)) + speakerIndex;

      return (
        <Text key={index} style={{ marginBottom: 24 }}>
          {createIconImage(`customers/avatars/${iconInt}.png`, {
            width: 20,
            height: 20,
            borderRadius: 12,
            marginRight: 8,
            marginBottom: -2,
          })}
          <Text type="Bold" style={{ fontSize: 18, color: textColor }}>
            {displayedLabel}:
          </Text>
          <Text style={{ fontSize: 18 }}>{str.split(":")[1]}</Text>
        </Text>
      );
    });

  return (
    <FontLoader>
      <View>{displayTranscript}</View>
    </FontLoader>
  );
}