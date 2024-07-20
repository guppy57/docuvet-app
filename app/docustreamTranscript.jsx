import { router, useLocalSearchParams } from "expo-router";
import { View, Pressable, ScrollView } from "react-native";
import Text from "../components/SexyText";
import FontLoader from "../components/FontLoader";
import { getDocustreamDetails } from "../utils/async-storage";
import { getDSTranscript } from "../api/docuvet";
import { X } from "phosphor-react-native";
import Handlebar from "../components/Handlebar";
import TranscriptSkeleton from "../components/docustreams/TranscriptSkeleton";
import PatientTag from "../components/docustreams/PatientTag";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import RenderTranscript from "../components/docustreams/RenderTranscript";
import { getAccount } from "../api/id";

export default function Transcript() {
  const { docustreamId } = useLocalSearchParams();

  const { data, isSuccess, isLoading } = useQuery({
    queryKey: ["docustreamTranscriptAndDetails", docustreamId],
    queryFn: async () => {
      const docuStream = await getDocustreamDetails();
      const transcript = await getDSTranscript(docuStream.id);
      const accountData = await getAccount();
      const account = accountData.data.data;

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
                Transcript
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
              <PatientTag
                name={data.docuStream.patient ? data.docuStream.patient.name : data.docuStream.inferred_patient_name}
                species={data.docuStream.patient ? data.docuStream.patient.species.name : data.docuStream.inferred_patient_species}
                icon_int={data.docuStream.patient ? data.docuStream.patient.icon_int : null}
              />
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
