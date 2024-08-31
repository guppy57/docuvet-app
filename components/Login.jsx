import { useState } from "react";
import {
  StyleSheet,
  View,
  Keyboard,
  TouchableWithoutFeedback,
  Image,
} from "react-native";
import Text from "./SexyText";
import FontLoader from "./FontLoader";
import Button from "./form/Button";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { setKreativeIdToken } from "../utils/async-storage";
import { useRouter } from "expo-router";
import * as Sentry from "@sentry/react-native";

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const openAuthWebsite = async () => {
    try {
      const authUrl = "https://id.kreativeusa.com/signin?aidn=289473&platform=mobile&restrict=registration";
      const redirectUrl = Linking.createURL("/");

      setLoading(true);
      
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
      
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
  };

  return (
    <FontLoader>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <View style={{ height: 100, width: 250 }}>
            <Image
              source={require("../assets/kdv-hybrid.png")}
              style={{
                flex: 1,
                width: null,
                height: null,
                resizeMode: "contain",
              }}
            />
          </View>
          <Text type="Bold" style={{ fontSize: 32, letterSpacing: -0.5 }}>
            {loading ? "Loading..." : "Sign in to your account"}
          </Text>
          <Text
            type="Medium"
            style={{
              fontSize: 18,
              color: "rgba(0,0,0,0.6)",
              letterSpacing: -0.2,
              marginTop: 8,
              marginBottom: 12,
            }}
          >
                        and continue to Kreative DocuVet
          </Text>
          <Button
            mode="contained"
            buttonColor="black"
            textColor="white"
            onPress={openAuthWebsite}
            contentStyle={{
              width: 350,
              height: 60,
              alignItems: "center",
              justifyContent: "center",
            }}
            style={{ marginVertical: 8, borderRadius: 200, paddingVertical: 4 }}
          >
            <Text type="Medium" style={{ fontSize: 20, letterSpacing: -0.3 }}>
                            Sign in and continue
            </Text>
          </Button>

        </View>
      </TouchableWithoutFeedback>
    </FontLoader>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: "66%",
  },
  signInField: {
    width: 350,
    height: 48,
  },
  signInButtonText: {
    fontSize: 20,
  },
  verticalMargin: {
    marginVertical: "2%",
  },
  bigAndBold: {
    fontSize: 30,
    fontWeight: "bold",
  },
  greyText: {
    color: "#5B5A5B",
  },
});
