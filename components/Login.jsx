import { useState } from "react";
import {
  View,
  Image,
  Pressable,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import Text from "./SexyText";
import FontLoader from "./FontLoader";
import { FORREST } from "../constants/colors";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { setKreativeIdToken } from "../utils/async-storage";
import { useRouter } from "expo-router";
import * as Sentry from "@sentry/react-native";
import* as Haptics from "expo-haptics";
import { get } from "lodash";

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const windowHeight = Dimensions.get("window").height;

  const openAuthWebsite = async () => {
    try {
      const authUrl = "https://id.kreativeusa.com/signin?aidn=289473&platform=mobile&restrict=registration";
      const redirectUrl = Linking.createURL("/");
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

      setLoading(true);
      
      // Check result to handle the authentication response
      if (result.type === "success") {
        const data = Linking.parse(result.url);
        if (data.queryParams && data.queryParams.key) {
          await setKreativeIdToken(data.queryParams.key);
          router.replace("/(tabs)");
        }
      } else if (result.type !== "cancel") {
        console.log("Auth session failed:", result);
        Sentry.captureException(result);
      }
    } catch (error) {
      console.error("Error opening auth session:", error);
      Sentry.captureException(error);
    }

    setLoading(false);
  };

  const getHorseshoeSize = () => {
    if (windowHeight < 900) {
      return 200;
    } else if (windowHeight < 1200) {
      return 300;
    } else {
      return 400;
    }
  };

  return (
    <FontLoader>
      <View style={{
        flex: 1,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingBottom: 36,
        paddingHorizontal: 20,
      }}>
        <Image
          source={require("../assets/0-gradient-horseshoe.png")}
          style={{
            width: "100%",
            height: getHorseshoeSize(),
            resizeMode: "contain",
          }}
        />
        <Image
          source={require("../assets/kdv-hybrid.png")}
          style={{
            width: 200,
            height: 100,
            resizeMode: "contain",
            marginBottom: -20
          }}
        />
        <Text
          type="Bold" 
          style={{ 
            fontSize: windowHeight < 900 ? 28 : 34,
            letterSpacing: -1.3,
            textAlign: "center",
            lineHeight: windowHeight < 900 ? 32 : 38
          }}
        >
          You&apos;re two clicks away from saving hours a day
        </Text>
        <Pressable
          onPress={async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            openAuthWebsite();
          }}
          style={{
            marginTop: 24,
            paddingHorizontal: 24,
            paddingVertical: 21,
            height: 72,
            backgroundColor: FORREST,
            width: "100%",
            borderRadius: 300,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {!loading ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                type="Bold"
                style={{
                  fontSize: 17,
                  letterSpacing: -0.4,
                  color: "white",
                }}
              >
											Log in with
              </Text>
              <Image
                source={require("../assets/kreative-id-white.png")}
                style={{
                  width: 140,
                  height: 32,
                  marginRight: -8,
                  resizeMode: "contain",
                }}
              />
            </View>
          ) : (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ActivityIndicator
                style="small"
                color="white"
              />
              <Text
                type="Bold"
                style={{
                  fontSize: 20,
                  marginLeft: 8,
                  letterSpacing: -0.4,
                  color: "white",
                }}
              >
											Signing in...
              </Text>
            </View>
          )}
        </Pressable>
        {/* <Text type="Regular" style={{
          fontSize: 18,
          marginTop: 20,
          color: "#6D6C6D",
        }}>
          Need an account?
        </Text>
        <Pressable style={{ padding: 8 }} onPress={() => {
          Linking.openURL("https://kreativedocuvet.com");
        }}>
          <Text type="Bold" style={{
            fontSize: 18,
            color: FORREST,
            letterSpacing: -0.4,
            textDecorationLine: "underline",
          }}>
            Sign up on kreativedocuvet.com
          </Text>
        </Pressable> */}
        <Text type="Regular" style={{ color: "#9A999A", textAlign: "center", padding: 12, lineHeight: 20 }}>
          By logging in you acknowledge and accept our Terms of Service and Privacy Policy.
        </Text>
      </View>
    </FontLoader>
  );
}
