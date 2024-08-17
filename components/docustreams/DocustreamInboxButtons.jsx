import { useState } from "react";
import {
  Text,
  View,
  Alert,
  Pressable,
  ActivityIndicator
} from "react-native";
import { SEAFOAM, FORREST, CHERRY } from "../../constants/colors";
import {
  removeDocustreamRecordings,
} from "../../utils/async-storage";
import {
  Play,
  CloudArrowUp,
  TrashSimple
} from "phosphor-react-native";
import ImageButton from "../../components/ImageButton";
import {
  useQueryClient,
  useMutation
} from "@tanstack/react-query";
import {
  getDocustreams,
  setDocustreams
} from "../../utils/async-storage";
import { fetch as fetchNetInfo } from "@react-native-community/netinfo";
import Recorder from "../../components/Recorder";
import InsetShadow from "react-native-inset-shadow";
import * as Haptics from "expo-haptics";
import {
  getDocustreamRecordings,
} from "../../utils/async-storage";
import {
  submitDocustreamAudio,
  updateDocustream,
  deleteDocustream,
} from "../../api/docuvet";
import { router } from "expo-router";

export default function DocustreamInboxButtons({ docustream }) {
  const [discardLoading, setDiscardLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const deleteDocustreamMutation = useMutation({
    mutationFn: async (docustreamId) => {
      const { isConnected } = await fetchNetInfo();

      if (isConnected) {
        await deleteDocustream(docustreamId);
      } else {
        const storedDocustreams = await getDocustreams();
        const indexToDelete = storedDocustreams.findIndex(
          ({ id }) => id === docustreamId
        );

        if (storedDocustreams[indexToDelete].createdOffline) {
          storedDocustreams.splice(indexToDelete, 1);
          await setDocustreams(storedDocustreams);
          return;
        }

        storedDocustreams[indexToDelete].hasOfflineEdits = true;
        storedDocustreams[indexToDelete].deleted = true;

        await setDocustreams(storedDocustreams);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["inProgressDocustreamsQuery"] });
    },
  });

  return <View
    style={{
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 8,
      paddingBottom: 16,
      paddingHorizontal: 16,
    }}
  >
    <View style={{ flex: 1, marginRight: 3 }}>
      <Recorder givenDocustream={docustream}>
        <View style={{
          backgroundColor: SEAFOAM,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.29,
          shadowRadius: 4.65,
          elevation: 7,
          borderRadius: 8,
        }}>
          <InsetShadow shadowRadius={5} shadowColor={"rgba(0,0,0,0.5)"} containerStyle={{
            flex: 1,
            borderRadius: 8,
          }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 15,
                paddingHorizontal: 16
              }}
            >
              <Play size={24} color='white' weight="bold" />
              <Text
                type='Bold'
                style={{
                  color: "white",
                  letterSpacing: -0.02,
                  marginLeft: 8,
                  fontSize: 16,
                }}
              >
                                Resume
              </Text>
            </View>
          </InsetShadow>
        </View>
      </Recorder>
    </View>
    <View style={{ flex: 1, marginHorizontal: 3 }}>
      <Pressable 
        style={{
          backgroundColor: FORREST,
          borderRadius: 8,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.29,
          shadowRadius: 4.65,
          elevation: 7,
        }}
        onPress={async () => {
          setIsSubmitting(true);

          const allRecordingData = await getDocustreamRecordings();
          const uris = allRecordingData[docustream.id]?.map(
            ({ uri }) => uri,
          );

          if (!uris) {
            router.push("/error");
            router.setParams({
              errorMessage: "No URIs found",
              referringPage: "SubmitDocustream.jsx modal",
            });
            return;
          }

          await updateDocustream({ // TODO this seems like it does nothing...?
            id: docustream.id,
          });
          const res = await submitDocustreamAudio(
            docustream.id,
            uris,
          );

          if (!res) {
            router.push("/error");
            router.setParams({
              errorMessage: "submitDocustreamAudio failed, aborting submission",
              referringPage: "SubmitDocustream.jsx modal",
            });
            return;
          }
          await removeDocustreamRecordings(docustream.id);

          Promise.all([
            queryClient.invalidateQueries({
              queryKey: ["inProgressDocustreamsQuery"],
            }),
            queryClient.invalidateQueries({
              queryKey: ["docustreamsPipelineQuery"],
            }),
          ]);

          router.push("(tabs)/docustreams");
          router.setParams({
            scrollToTopOfPipeline: true,
          });

          setIsSubmitting(false);
        }}
      >
        <InsetShadow shadowRadius={5} shadowColor={"rgba(255,255,255,0.6)"} containerStyle={{
          flex: 1,
          borderRadius: 8,
        }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 15,
              paddingHorizontal: 16,
            }}
          >
            {isSubmitting && (
              <ActivityIndicator style="large" color="white" style={{ paddingVertical: 2 }} />
            )}
            {!isSubmitting && (
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center"}}>
                <CloudArrowUp size={24} color='white' weight="bold" />
                <Text
                  type='Bold'
                  style={{
                    color: "white",
                    letterSpacing: -0.02,
                    marginLeft: 8,
                    fontSize: 16,
                  }}
                >
                                Submit
                </Text>
              </View>
            )}
          </View>
        </InsetShadow>
      </Pressable>
    </View>
    <View style={{ flex: 1, marginLeft: 3 }}>
      <ImageButton
        icon={<TrashSimple size={24} color='white' weight="bold" />}
        text='Discard'
        textColor='white'
        textStyle={{
          marginLeft: 8,
          fontSize: 16,
        }}
        loading={discardLoading}
        color={CHERRY}
        onPress={async () => {
          Alert.alert(
            "Discard DocuStream",
            `Are you sure you want to discard ${docustream.title}? You will not be able to recover any recordings.`,
            [
              {
                text: "Nevermind",
                style: "cancel",
              },
              {
                text: "Yes, delete",
                onPress: async () => {
                  await Haptics.selectionAsync();
                  setDiscardLoading(true);
                  await removeDocustreamRecordings(
                    docustream.id
                  );
                  await deleteDocustreamMutation.mutateAsync(
                    docustream.id
                  );
                },
              },
            ]
          );
        }}
      />
    </View>
  </View>;
}
