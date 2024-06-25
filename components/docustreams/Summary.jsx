import { View, Text } from "react-native";
import SectionedInfoCard from "../SectionedCard";
import { Sparkle } from "phosphor-react-native";
import ReadMore from "@fawazahmed/react-native-read-more";


export default function Summary({ summary, style }) {
  const trueSummary = summary && (summary !== "" || summary !== "NA") ? summary : "Unavailable for this Docustream";

  return (
    <SectionedInfoCard style={style}>
      <View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "start",
            paddingBottom: 12,
          }}
        >
          <Sparkle color="rgba(255, 255, 255, 0.77)" weight="bold" size={16} />
          <Text
            type="Medium"
            style={{
              color: "rgba(255, 255, 255, 0.77)",
              fontSize: 16,
              letterSpacing: -0.3,
              marginLeft: 6,
            }}
          >
              Summary
          </Text>
        </View>
        <Text
          type="Medium"
        >
          <ReadMore 
            numberOfLines={5}
            seeMoreStyle={{
              color: "white",
              fontSize: 16.5,
              letterSpacing: -0.2,
              marginBottom: 4,
              opacity: 0.77
            }}
            seeLessStyle={{
              color: "white",
              fontSize: 16.5,
              letterSpacing: -0.2,
              marginBottom: 4,
              opacity: 0.77
            }}
            style={{
              color: "white",
              fontSize: 16.5,
              letterSpacing: -0.2,
              marginBottom: 4,
            }}
          >
            {trueSummary}
          </ReadMore>
        </Text>
      </View>
    </SectionedInfoCard>
  );
}