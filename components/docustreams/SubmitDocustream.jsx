import { View, Pressable, ScrollView } from "react-native";
import { useState, useRef, useMemo, useCallback, useEffect } from "react";
import Text from "../../components/SexyText";
import FontLoader from "../../components/FontLoader";
import {
  getDocustreamRecordings,
  removeDocustreamRecordings,
} from "../../utils/async-storage";
import { X } from "phosphor-react-native";
import { router } from "expo-router";
import { getMonth, makeTimeDisplay } from "../../utils/dates";
import {
  submitDocustreamAudio,
  updateDocustream,
} from "../../api/docuvet";
import { FORREST } from "../../constants/colors";
import { useQueryClient } from "@tanstack/react-query";
import ButtonSelectList from "../../components/ButtonSelectList";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { Portal, PortalHost } from "@gorhom/portal";
import { useNetInfo } from "@react-native-community/netinfo";
import NoNetwork from "../NoNetwork";
import * as Haptics from "expo-haptics";

export default function SubmitDocustream({
  children,
  docustream,
  parentOnPress,
  afterSubmit,
  backdropOpacity,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const { isConnected } = useNetInfo();

  useEffect(() => {
    if (isConnected) {
      queryClient.invalidateQueries({ queryKey: ["submitDocustreamQuery"] });
    }
  }, [isConnected]);

  const startDateTime = new Date(docustream?.start_time);
  const day = startDateTime.getDate();
  const month = getMonth(startDateTime.getMonth());

  const snapPoints = useMemo(() => ["60%", "75%", "93%"], []);
  const bottomSheetRef = useRef(null);

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        opacity={backdropOpacity}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        {...props}
      />
    ),
    [],
  );

  return (
    <FontLoader>
      <Pressable
        onPress={async () => {
          await Haptics.selectionAsync();
          await parentOnPress();
          bottomSheetRef.current?.snapToIndex(2);
        }}
      >
        {children}
      </Pressable>
      <Portal>
        <BottomSheet
          snapPoints={snapPoints}
          ref={bottomSheetRef}
          enablePanDownToClose={true}
          index={-1}
          backdropComponent={renderBackdrop}
          handleIndicatorStyle={{
            width: 75,
            height: 4,
            backgroundColor: "rgba(0,0,0,0.17)",
            borderRadius: 100,
          }}
          backgroundStyle={{
            backgroundColor: "#F6F6F6",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
          }}
        >
          <View
            style={{
              flex: 1,
              paddingHorizontal: 20,
              alignItems: !isConnected ? "center" : undefined,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                marginBottom: 24,
                marginTop: 8,
              }}
            >
              <View style={{ flex: 1 }} />
              <Text
                type="Medium"
                style={{
                  flex: 4,
                  letterSpacing: -0.3,
                  fontSize: 16,
                  textAlign: "center",
                }}
              >
                  Submit DocuStream
              </Text>
              <Pressable
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                }}
                onPress={async () => {
                  await Haptics.selectionAsync();
                  bottomSheetRef.current?.close();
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
            {!isConnected ? (
              <NoNetwork
                message={
                  "You'll be able to submit your DocuStream once you're back online."
                }
                //onTryAgain={refetch}
              />
            ) : (
              <ScrollView
                contentContainerStyle={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: 48,
                }}
              >
                <View
                  style={{
                    width: "100%",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    type="Bold"
                    style={{
                      color: FORREST,
                      width: "100%",
                      textAlign: "center",
                      fontSize: 24,
                      letterSpacing: -0.3,
                    }}
                  >
                      What type of DocuStream is this?
                  </Text>
                  <Text
                    type="Medium"
                    style={{
                      fontSize: 18,
                      fontWeight: "500",
                      color: "#413F40",
                      marginTop: 8,
                      marginBottom: 16,
                    }}
                  >
                    {`${month.substring(0, 3)} ${day} `}
                    <Text
                      type="Medium"
                      style={{ color: "#6D6C6D", fontWeight: "400" }}
                    >
                        started at
                    </Text>
                    {` ${makeTimeDisplay(new Date(startDateTime))} `}
                  </Text>
                  <ButtonSelectList
                    buttons={[{
                      id: null,
                      text: "No more appointment types!"
                    }]}
                    onSelect={async () => {
                      setIsSubmitting(true);

                      const allRecordingData =
                            await getDocustreamRecordings();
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

                      await updateDocustream({
                        id: docustream.id,
                      });
                      const res = await submitDocustreamAudio(
                        docustream.id,
                        uris,
                      );

                      if (!res) {
                        router.push("/error");
                        router.setParams({
                          errorMessage:
                                "submitDocustreamAudio failed, aborting submission",
                          referringPage: "SubmitDocustream.jsx modal",
                        });
                        return;
                      }
                      await removeDocustreamRecordings(docustream.id);

                      Promise.all([
                        queryClient.invalidateQueries({
                          queryKey: ["inProgressDocustreams"],
                        }),
                        queryClient.invalidateQueries({
                          queryKey: ["docustreamsPipelineQuery"],
                        }),
                      ]);

                      if (afterSubmit) afterSubmit();

                      bottomSheetRef.current?.close();

                      router.push("(tabs)/docustreams");
                      router.setParams({
                        scrollToTopOfPipeline: true,
                      });

                      setIsSubmitting(false);
                    }}
                    style={{
                      width: "100%",
                    }}
                    containerStyle={{
                      alignItems: "center",
                      justifyContent: "center",
                      paddingBottom: 24,
                    }}
                    buttonStyle={{
                      marginBottom: 8,
                      paddingVertical: 16,
                      borderRadius: 16,
                    }}
                    disabled={isSubmitting}
                  />
                </View>
              </ScrollView>
            )}
          </View>
        </BottomSheet>
      </Portal>
      <PortalHost name="submitDocustream" />
    </FontLoader>
  );
}
