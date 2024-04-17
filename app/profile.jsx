import { router } from "expo-router";
import { FORREST } from "../constants/colors";
import { View, Pressable, Image, ScrollView } from "react-native";
import Text from "../components/SexyText";
import FontLoader from "../components/FontLoader";
import Handlebar from "../components/Handlebar";
import { X, ArrowUpRight, SignOut } from "phosphor-react-native";
import { getAccount as getAccountApi } from "../api/id";
import { getCurrentUser as getCurrentUserApi } from "../api/docuvet";
import {
  getCurrentUser as getStoredCurrentUser,
  getAccount as getStoredAccount,
} from "../utils/async-storage";
import { useQuery } from "@tanstack/react-query";
import SectionedInfoCard from "../components/SectionedCard";
import { Linking } from "react-native";
import {
  removeKreativeIdToken,
  removeAccount,
  removeCurrentUser
} from "../utils/async-storage";
import ProfileSkeleton from "../components/ProfileSkeleton";
import NetInfo from '@react-native-community/netinfo';

async function getAccount() {
  const { isConnected } = await NetInfo.fetch();
  if (isConnected) {
    return await getAccountApi();
  }
  return await getStoredAccount();
}

async function getCurrentUser() {
  const { isConnected } = await NetInfo.fetch();
  if (isConnected) {
    return await getCurrentUserApi();
  }
  return await getStoredCurrentUser();
}

export default function Profile() {
  const {
    data: accountData,
    isLoading: accountIsLoading
  } = useQuery({
    queryKey: ["account"],
    queryFn: getAccount,
  });

  const {
    data: userDetailsData,
    isLoading: userDetailsIsLoading
  } = useQuery({
    queryKey: ["userDetails"],
    queryFn: getCurrentUser,
  });

  return (
    <FontLoader>
      <View
        style={{
          flex: 1,
          flexDirection: "column",
          paddingHorizontal: 20,
          backgroundColor: "white",
        }}
      >
        <Handlebar rgba={"rgba(0,0,0,0.2)"} />
        <View style={{ marginTop: 16 }}>
          <View
            style={{
              flexDirection: "row",
              marginBottom: 16,
            }}
          >
            <View style={{ flex: 1 }} />
            <Text
              type="Medium"
              style={{
                flex: 4,
                letterSpacing: -0.3,
                fontSize: 18,
                textAlign: "center",
              }}
            >
              Your profile
            </Text>
            <Pressable
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={() => {
                router.back();
              }}
            >
              <X
                weight={"bold"}
                size={18}
                style={{
                  marginRight: -20,
                  marginBottom: -4,
                  color: "#5B5A5B",
                }}
              />
            </Pressable>
          </View>
          {(accountIsLoading || userDetailsIsLoading) && <ProfileSkeleton />}
          {accountData && userDetailsData && (
            <ScrollView
              contentContainerStyle={{
                paddingBottom: 96,
              }}
            >
              <View
                style={{
                  marginTop: 24,
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Image
                  source={{
                    url: accountData.data.data.profilePicture,
                  }}
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 200,
                    marginBottom: 16,
                  }}
                />
                <Text
                  type="Medium"
                  style={{
                    fontSize: 32,
                    letterSpacing: -0.5,
                    marginBottom: 6,
                  }}
                >
                  {accountData.data.data.firstName} {accountData.data.data.lastName}
                </Text>
                <Text
                  type="Medium"
                  style={{
                    fontSize: 20,
                    color: "#6D6C6D",
                  }}
                >
                  {userDetailsData.veterinarian.title}
                </Text>
              </View>
              <SectionedInfoCard
                background={"rgba(0,0,0,0.04)"}
                style={{ marginTop: 20 }}
              >
                <View
                  style={{
                    paddingVertical: 3,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: "500" }}>Email</Text>
                  <Text style={{ fontSize: 17, fontWeight: "400" }}>
                    {accountData.data.data.email}
                  </Text>
                </View>
              </SectionedInfoCard>
              <SectionedInfoCard
                background={"rgba(0,0,0,0.04)"}
                style={{ marginTop: 20 }}
              >
                <View style={{ paddingVertical: 3 }}>
                  <Text
                    style={{
                      color: "rgba(0, 0, 0, 0.60)",
                      fontSize: 15,
                      marginBottom: 4,
                      letterSpacing: -0.4,
                    }}
                  >
                    Clinic name
                  </Text>
                  <Text type="Medium" style={{ color: "black", fontSize: 18 }}>
                    {userDetailsData.clinic.name}
                  </Text>
                </View>
                <View style={{ paddingVertical: 3 }}>
                  <Text
                    style={{
                      color: "rgba(0, 0, 0, 0.60)",
                      fontSize: 15,
                      marginBottom: 4,
                      letterSpacing: -0.4,
                    }}
                  >
                    Clinic address
                  </Text>
                  <Text type="Medium" style={{ color: "black", fontSize: 18 }}>
                    {userDetailsData.clinic.address_1}
                  </Text>
                  {userDetailsData.clinic.address_2 && (
                    <Text
                      type="Medium"
                      style={{
                        color: "black",
                        fontSize: 18,
                        marginTop: 3,
                      }}
                    >
                      {userDetailsData.clinic.address_2}
                    </Text>
                  )}
                  <Text
                    type="Medium"
                    style={{
                      color: "black",
                      fontSize: 18,
                      marginTop: 3,
                    }}
                  >
                    {userDetailsData.clinic.city}, {userDetailsData.clinic.state}{" "}
                    {userDetailsData.clinic.zip}
                  </Text>
                </View>
              </SectionedInfoCard>
              <SectionedInfoCard
                background={"rgba(0,0,0,0.04)"}
                style={{ marginVertical: 20 }}
              >
                <Pressable
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 3,
                  }}
                  onPress={async () => {
                    await Linking.openURL("https://my.kreativeusa.com/account");
                  }}
                >
                  <Text
                    type="Medium"
                    style={{
                      fontSize: 16,
                      color: "black",
                      letterSpacing: -0.3,
                    }}
                  >
                    Manage profile on MyKreative
                  </Text>
                  <ArrowUpRight size={22} color="black" />
                </Pressable>
                <Pressable
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 3,
                  }}
                  onPress={async () => {
                    await Linking.openURL(
                      "https://docuvet.kreativeusa.com/dash/settings?tab=clinic"
                    );
                  }}
                >
                  <Text
                    type="Medium"
                    style={{
                      fontSize: 16,
                      color: "black",
                      letterSpacing: -0.3,
                    }}
                  >
                    Manage clinic on the web
                  </Text>
                  <ArrowUpRight size={22} color="black" />
                </Pressable>
              </SectionedInfoCard>
              <Pressable
                style={{
                  paddingVertical: 20,
                  paddingHorizontal: 20,
                  backgroundColor: "rgb(232, 250, 244)",
                  borderRadius: 18,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
                onPress={async () => {
                  await removeKreativeIdToken();
                  await removeAccount();
                  await removeCurrentUser();
                  router.replace("/");
                }}
              >
                <Text
                  type="Bold"
                  style={{
                    color: FORREST,
                    fontSize: 16,
                    letterSpacing: -0.3,
                  }}
                >
                  Logout
                </Text>
                <SignOut size={22} color={FORREST} />
              </Pressable>
            </ScrollView>
          )}
        </View>
      </View>
    </FontLoader>
  );
}
