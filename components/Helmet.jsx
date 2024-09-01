import {
  View,
  Pressable,
  Image,
  Keyboard,
  TouchableWithoutFeedback
} from "react-native";
import { UserCircle } from "phosphor-react-native";
import { router } from "expo-router";
import { getAccount as getStoredAccount } from "../utils/async-storage";
import { getAccount } from "../api/id";
import { useEffect, useState } from "react";
import FontLoader from "./FontLoader";
import Text from "./SexyText";
import * as Haptics from "expo-haptics";

export default function Helmet({ children, title, style }) {
  const [account, setAccount] = useState(null);

  useEffect(() => {
    async function handleAccount() {
      const account = await getStoredAccount();

      if (account && account.profilePicture !== null) {
        setAccount(account);
      }
      else {
        const account = await getAccount();
        setAccount(account);
      }
    }

    handleAccount();
  }, []);


  return (
    <FontLoader>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 16,
            paddingHorizontal: 16,
            paddingTop: 64,
            ...style,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Pressable
              onPress={async () => {
                await Haptics.selectionAsync();
                router.push("profile");
              }}
            >         
              {account && account?.profilePicture ? (
                <Image
                  source={{
                    uri: account.profilePicture,
                  }}
                  style={{ width: 40, height: 40, borderRadius: 100 }}
                />
              ) : (
                <UserCircle size={40} />
              )}
            </Pressable>
            <Text
              type='Medium'
              style={{
                fontSize: 28,
                marginLeft: 8,
                letterSpacing: -0.3,
              }}
            >
              {title}
            </Text>
          </View>
          {children}
        </View>
      </TouchableWithoutFeedback>
    </FontLoader>
  );
}
