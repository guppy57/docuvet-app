import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { View, Pressable, ScrollView } from "react-native";
import Text from "../components/SexyText";
import FontLoader from "../components/FontLoader";
import { getDocustreamDetails } from "../utils/async-storage";
import { getDSTranscript, getCurrentUser } from "../api/docuvet";
import { X, Copy, Check } from "phosphor-react-native";
import Handlebar from "../components/Handlebar";
import TranscriptSkeleton from "../components/docustreams/TranscriptSkeleton";
import PatientTag from "../components/docustreams/PatientTag";
import { useQuery } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import RenderTranscript from "../components/docustreams/RenderTranscript";
import { getAccount } from "../api/id";

export default function Transcript() {
  const { docustreamId } = useLocalSearchParams();
  const [showCopy, setShowCopy] = useState(true);
  const [clipboardText, setClipboardText] = useState("");

  const { data, isSuccess, isLoading } = useQuery({
    queryKey: ["docustreamTranscriptAndDetails", docustreamId],
    queryFn: async () => {
      const docuStream = await getDocustreamDetails();
      const transcript = await getDSTranscript(docuStream.id);
      const accountData = await getAccount();
      const account = accountData.data.data;

      if (transcript === "" || transcript === "No audio transcript available") {
        setClipboardText("No audio transcript available");
      } else {
        setClipboardText(transcript.transcript);
      }

      return { transcript: transcript.transcript, docuStream, account };
    },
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
                🎙️ Transcript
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
                  marginRight: -20,
                  marginBottom: -4,
                  color: "#5B5A5B",
                }}
              />
            </Pressable>
          </View>
          {isLoading && <TranscriptSkeleton />}
          {isSuccess && data && (
            <View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <PatientTag
                  name={data.docuStream.patient ? data.docuStream.patient.name : data.docuStream.inferred_patient_name}
                  species={data.docuStream.patient ? data.docuStream.patient.species.name : data.docuStream.inferred_patient_species}
                  icon_int={data.docuStream.patient ? data.docuStream.patient.icon_int : null}
                />
                {showCopy ? (
                  <Pressable
                    style={{ padding: 4 }}
                    onPress={async () => {
                      await Clipboard.setStringAsync(clipboardText);
                      await Haptics.notificationAsync(
                        Haptics.NotificationFeedbackType.Success,
                      );
                      setShowCopy(false);
                    }}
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
              </View>
              <ScrollView style={{ marginTop: 24 }}>
                <View style={{ paddingBottom: 200 }}>
                  <RenderTranscript 
                    docustreamId={data.docuStream.id}
                    transcript={data.transcript}
                    doctorSpeakerLabel={data.docuStream.doctor_speaker_label}
                    doctorAvatar={data.account.profilePicture}
                    doctorFullName={`${data.account.firstName} ${data.account.lastName}`}
                  />
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      </View>
    </FontLoader>
  );
}
