// eventually when we implement the ability to toggle between
// the clinic's pipeline and the signed in user's pipeline
// we will need to display the provider as per the mockups.
// that will require some finangling with the API to get that data

import { View, Text, Pressable, Image } from "react-native";
import { getMonth, makeTimeDisplay } from "../../utils/dates";
import { SvgXml } from "react-native-svg";
import AudioFileXml from "./AudioFileXml";
import AudioFileXmlShadow from "./AudioFileXmlShadow";

export default function File({
  title,
  startTime,
  timeSubmitted,
  length,
  apptTypeTitle,
}) {
  return (
    <Pressable
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "start",
        paddingVertical: 8,
      }}
    >
      {/* <SvgXml
        xml={AudioFileXml}
        width={48}
        height={64}
        style={{
          shadowColor: "#C1C1C1",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.8,
          shadowRadius: 5,
        }}
      /> */}
      <Image
        style={{ height: 58, width: 58, marginLeft: -7, marginRight: 6 }}
        source={require("../../assets/audio-file-w-shadow.png")}
      />
      <Text>Hello</Text>
    </Pressable>
  );
}
