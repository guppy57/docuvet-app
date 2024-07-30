import { View } from "react-native";
import Text from "../../components/SexyText";
import FontLoader from "../../components/FontLoader";
import Helmet from "../../components/Helmet";
import { LinearGradient } from "expo-linear-gradient";

export default function Notifications() {
  return (
    <FontLoader>
      <LinearGradient
        colors={["rgba(19, 202, 147, 0.57)", "rgba(23, 202, 214, 0.14)", "rgba(248, 243, 215, 0)"]}
        locations={[0, 0.2, 1]}
        style={{
          flex: 1,
          flexDirection: "column",
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: "column",
          }}
        >

          <Helmet title="Notifications" />
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Text type="Medium" style={{ fontSize: 24, textAlign: "center", paddingHorizontal: 16 }}>Notifications are coming in a release very soon 👀</Text>
          </View>
        </View>
      </LinearGradient>
    </FontLoader>
  );
}