import { View, Text, Pressable, Image } from "react-native";
import { UserCircle } from "phosphor-react-native";
import { removeKreativeIdToken, removeAccount } from "../utils/async-storage";
import { router } from "expo-router";
import { getAccount } from "../api/id";
import { useQuery } from "@tanstack/react-query";

export default function Helmet({ children, title, style }) {
  const { data, isSuccess, isLoading } = useQuery({
    queryKey: ["account"],
    queryFn: getAccount,
  });

  if (data) {
    console.log(data.data.data.profilePicture)
  }

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingBottom: 16,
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
        // onPress={async () => {
        //   await removeKreativeIdToken();
        //   await removeAccount();
        //   router.replace("/");
        // }}
        >
          {isSuccess && data && (
            <Image
              source={{
                url: data.data.data.profilePicture,
              }}
              style={{ width: 40, height: 40, borderRadius: 100 }}
            />
          )}
          {isLoading && <UserCircle size={40} />}
        </Pressable>
        <Text
          style={{
            fontSize: 28,
            marginLeft: 8,
          }}
        >
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}
