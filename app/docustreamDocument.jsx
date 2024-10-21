import { router, useLocalSearchParams } from "expo-router";
import { View, Pressable, ScrollView, Dimensions, Alert, Platform } from "react-native";
import Text from "../components/SexyText";
import FontLoader from "../components/FontLoader";
import { useEffect, useState } from "react";
import { getDocustreamDetails  } from "../utils/async-storage";
import { getCurrentUser, deleteDocument } from "../api/docuvet";
import { X, Copy, Check, PaperPlaneTilt, Trash } from "phosphor-react-native";
import Handlebar from "../components/Handlebar";
import EmailSkeleton from "../components/docustreams/EmailSkeleton";
import PatientTag from "../components/docustreams/PatientTag";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { FORREST } from "../constants/colors";
import { Linking } from "react-native";
import { getDocustreamDocuments } from "../utils/async-storage";
import he from "he";
import PatientSignalment from "../components/docustreams/PatientSignalment";

export default function Document() {
  const { docustreamId, documentId, documentName, documentTypeEmoji } = useLocalSearchParams();
  const [showCopy, setShowCopy] = useState(true);
  const [content, setContent] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const windowHeight = Dimensions.get("window").height;
  const queryClient = useQueryClient();

  const shadowStyle = {
    shadowColor: "black",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.45,
    shadowRadius: 4.65,
    elevation: 7,
  };

  const { data, isSuccess } = useQuery({
    queryKey: ["docustreamDetails", docustreamId],
    queryFn: async () => {
      const docuStream = await getDocustreamDetails();
      return { docuStream };
    },
  });

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const user = await getCurrentUser();
      setCurrentUser(user);
    };

    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (documentId) {
      const getDocument = async () => {
        const documents = await getDocustreamDocuments(docustreamId);

        documents.forEach((doc) => {
          if (doc.id === parseInt(documentId)) {
            setContent(doc.content);
          }
        });
      };

      getDocument();
    }
  }, [documentId]);

  return (
    <FontLoader>
      <View
        style={{
          flex: 1,
          flexDirection: "column",
          paddingHorizontal: 20,
          backgroundColor: "white",
          paddingTop: Platform.OS === "ios" ? 0 : 40,
        }}
      >
        {Platform.OS === "ios" && <Handlebar rgba={"rgba(0,0,0,0.2)"} />}
        <View style={{ marginTop: 16, flexDirection: "column" }}>
          <View
            style={{
              flexDirection: "row",
              marginBottom: 16,
            }}
          >
            <View style={{ flex: 1 }} />
            <Text
              type='Medium'
              style={{
                flex: 4,
                letterSpacing: -0.3,
                fontSize: 18,
                textAlign: "center",
              }}
            >
              {documentTypeEmoji && he.decode(documentTypeEmoji)} {documentName}
            </Text>
            <Pressable
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={async () => {
                await Haptics.selectionAsync();
                router.back();
              }}
            >
              <X
                weight={"bold"}
                size={18}
                style={{
                  marginRight: -36,
                  marginBottom: -4,
                  color: "#5B5A5B",
                }}
              />
            </Pressable>
          </View>
          {!content && <EmailSkeleton />}
          {content && (
            <View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 4,
                  marginTop: 12,
                }}
              >
                {isSuccess && (
                  <PatientTag
                    name={data.docuStream.patient ? data.docuStream.patient?.name : ""}
                    species={data.docuStream.patient ? data.docuStream.patient?.species : ""}
                    icon_int={null}
                  />
                )}
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "end"}}>
                  {showCopy ? (
                    <Pressable
                      onPress={async () => {
                        let copyableText = content;

                        if (currentUser.veterinarian.show_kdv_notice_on_copy) {
                          copyableText += "\n\nMedical Notes generated with Kreative DocuVet AI.";
                        }

                        await Clipboard.setStringAsync(copyableText);
                        await Haptics.notificationAsync(
                          Haptics.NotificationFeedbackType.Success
                        );
                        setShowCopy(false);
                        setTimeout(() => setShowCopy(true), 2000);
                      }}
                      style={{ padding: 4 }}
                    >
                      <Copy
                        size={22}
                        color={"#5B5A5B"}
                        style={{ marginRight: 4 }}
                      />
                    </Pressable>
                  ) : (
                    <View style={{ padding: 4 }}>
                      <Check
                        size={22}
                        color={"#5B5A5B"}
                        style={{ marginRight: 4 }}
                      />
                    </View>
                  )}
                  <Pressable
                    onPress={async () => {
                      await Haptics.selectionAsync();
                      Alert.alert(
                        "Delete this Document?",
                        "Deleting this Document will permanently remove it from your account. This action is irreversible.",
                        [
                          {
                            text: "Nevermind",
                            style: "cancel",
                          },
                          {
                            text: "Yes, delete",
                            onPress: async () => {
                              await Haptics.selectionAsync();
                              await deleteDocument(documentId);
                              queryClient.invalidateQueries("docustreamDetails");
                              router.replace("./docustreamDetails");
                            },
                          },
                        ],
                      );
                    }}
                    style={{ padding: 4 }}
                  >
                    <Trash
                      size={22}
                      color={"#5B5A5B"}
                      style={{ marginRight: 4 }}
                    />
                  </Pressable>
                </View>
              </View>
              <View style={{ marginBottom: 200 }}>
                <ScrollView contentContainerStyle={{ marginBottom: 100, marginTop: 12 }}>
                  <View style={{ paddingBottom: 200 }}>
                    <PatientSignalment patient={data.docuStream?.patient} />
                    <Text style={{ fontSize: 16 }}>{content}</Text>
                  </View>
                </ScrollView>
              </View>
            </View>
          )}
        </View>
        <LinearGradient
          colors={["rgba(255,255,255,0)", "rgba(255,255,255,1)"]}
          style={{
            backgroundColor: "transparent",
            position: "absolute",
            bottom: 0,
            right: 0,
            left: 0,
            paddingBottom: windowHeight ? 28 : 42,
            paddingHorizontal: 20,
            paddingTop: 48,
          }}
        >
          <Pressable
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 24,
              paddingVertical: 21,
              backgroundColor: FORREST,
              color: "black",
              borderRadius: 300,
              ...shadowStyle,
            }}
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              let copyableText = content;

              if (currentUser.veterinarian.show_kdv_notice_on_copy) {
                copyableText += "\n\nMedical Notes generated with Kreative DocuVet AI.";
              }

              const body = copyableText.split("\n").map((parts) => encodeURIComponent(parts)).join("%0D%0A");

              Linking.openURL(
                `mailto:customer@example.com?body=${body}`
              );
            }}
          >
            <PaperPlaneTilt
              weight={"bold"}
              size={22}
              color="white"
            />
            <Text
              type="Bold"
              style={{
                fontSize: 17,
                marginLeft: 8,
                letterSpacing: -0.4,
                color: "white",
              }}
            >
              Open in your email app
            </Text>
          </Pressable>
        </LinearGradient>
      </View>
    </FontLoader>
  );
}
