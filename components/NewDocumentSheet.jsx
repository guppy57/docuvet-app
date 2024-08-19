import { useMemo, useRef, useCallback, useState } from "react";
import { View, Pressable, ScrollView, Dimensions, ActivityIndicator } from "react-native";
import FontLoader from "./FontLoader";
import Text from "./SexyText";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { Portal, PortalHost } from "@gorhom/portal";
import * as Haptics from "expo-haptics";
import { X, Check, Checks } from "phosphor-react-native";
import { FORREST } from "../constants/colors";
import he from "he";
import { LinearGradient } from "expo-linear-gradient";
import { createDocuments } from "../api/docuvet";
import { router } from "expo-router";

export default function NewDocumentSheet({
  children,
  isPending,
  documentTypes,
  docustreamId,
  parentOnPress,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [selectTypes, setSelectedTypes] = useState([]);
  const snapPoints = useMemo(() => ["75%", "93%"], []);
  const bottomSheetRef = useRef(null);
  const windowHeight = Dimensions.get("window").height;

  const handleSubmit = async () => {
    setSubmitting(true);
    
    try {
      await createDocuments(docustreamId, selectTypes);
    } catch (error) {
      router.push("/error");
      router.setParams({
        errorMessage: 
          `Error when trying to create new documents: ${docustreamId} with types ${selectTypes}, Error: ${error.toString()}`,
      });
    }

    if (parentOnPress) await parentOnPress();
    
    setSubmitting(false);
    setSelectedTypes([]);

    bottomSheetRef.current?.close();
  };

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        opacity={0.5}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        {...props}
      />
    ),
    []
  );

  return (
    <FontLoader>
      <Pressable
        onPress={async () => {
          await Haptics.selectionAsync();
          if (parentOnPress) await parentOnPress();
          bottomSheetRef.current?.snapToIndex(1);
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
            backgroundColor: "#FAFAFA",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
          }}
        >
          <View
            style={{
              flex: 1,
              paddingHorizontal: 20,
              flexDirection: "column",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                marginBottom: 16,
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
                New Documents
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
                  weight={"regular"}
                  size={18}
                  style={{
                    marginRight: -36,
                    marginBottom: -4,
                    //color: "#5B5A5B",
                  }}
                />
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={{
                paddingBottom: 48,
                marginHorizontal: 3,
              }}
            >
              <View
                style={{
                  width: "100%",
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
                    marginBottom: 8,
                  }}
                >
                  Select Document Type
                </Text>
                <Text
                  type="Regular"
                  style={{
                    fontSize: 18,
                    textAlign: "center",
                    color: "#5B5A5B",
                    marginBottom: 20,
                  }}
                >
                  You can select as many Documents as you&apos;d as you&apos;d like.
                </Text>
              </View>
              {!isPending && documentTypes && (
                documentTypes.map((docType) => {
                  const isSelected = selectTypes.includes(docType.id);
                  return (
                    <Pressable
                      key={docType.id}
                      onPress={() => {
                        setSelectedTypes((prev) =>
                          isSelected
                            ? prev.filter((id) => id !== docType.id)
                            : [...prev, docType.id]
                        );
                      }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        paddingVertical: 14,
                        paddingHorizontal: 12,
                        backgroundColor: "white",
                        borderWidth: 1,
                        marginBottom: 8,
                        borderRadius: 12,
                        borderColor: isSelected ? "#b6efde" : "#D8D8D8",
                        shadowColor: FORREST,
                        shadowOffset: {
                          width: 0,
                          height: 1,
                        },
                        shadowOpacity: isSelected ? 0.50 : 0,
                        shadowRadius: 4.65,
                        elevation: 4,
                      }}
                    >
                      <Text type="Medium" style={{ fontSize: 16 }}>
                        {he.decode(docType.emoji_icon)}{"  "}
                        {docType.name}
                      </Text>
                      {isSelected && (
                        <Check weight="bold" size={20} color={FORREST} />
                      )}
                    </Pressable>
                  );
                })
              )}
              
            </ScrollView>
            <LinearGradient
              colors={["rgba(250, 250, 250, 0)", "rgba(250, 250, 250, 1)"]}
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
                  paddingHorizontal: 22,
                  paddingVertical: 21,
                  backgroundColor: FORREST,
                  width: "100%",
                  borderRadius: 300,
                }}
                disabled={submitting}
                onPress={async () => {
                  await Haptics.notificationAsync(
                    Haptics.NotificationFeedbackType.Success,
                  );
                  await handleSubmit();
                }}
              >
                <Text
                  type="Bold"
                  style={{
                    fontSize: 17,
                    marginRight: 8,
                    letterSpacing: -0.4,
                    color: "white",
                  }}
                >
                  {submitting ? "Generating" : "Generate Document"}
                </Text>
                {!submitting ? (
                  <Checks weight="bold" size={24} color="white" />
                ) : (
                  <ActivityIndicator size="small" color="white" />
                )}
                
              </Pressable>
            </LinearGradient>
          </View>
        </BottomSheet>
      </Portal>
      <PortalHost name="NewDocumentSheet" />
    </FontLoader>
  );
}
