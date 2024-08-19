import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import SectionedInfoCard from "../SectionedCard";
import { Sparkle, Copy, Check } from "phosphor-react-native";
import ReadMore from "@fawazahmed/react-native-read-more";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";

export default function Summary({ summary, style }) {
  const [showCopy, setShowCopy] = useState(true);
  const trueSummary = (summary !== "NA") ? summary : "Unavailable for this Docustream";

  return (
    <SectionedInfoCard style={style}>
      <View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 12,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "start",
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
          {showCopy && (
            <Pressable style={{ padding: 4 }} onPress={async () => {
              let copyableText = summary;

              if (summary === "NA") {
                copyableText = "Unavailable for this Docustream";
              }

              await Clipboard.setStringAsync(copyableText);
              await Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              );
              setShowCopy(false);
              setTimeout(() => setShowCopy(true), 2000);
            }}>
              <Copy color="rgba(255, 255, 255, 0.67)" weight="bold" size={18} />
            </Pressable>
          )}
          {!showCopy && (
            <View style={{ padding: 4 }}>
              <Check color="rgba(255, 255, 255, 0.67)" weight="bold" size={18} />
            </View>
          )}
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