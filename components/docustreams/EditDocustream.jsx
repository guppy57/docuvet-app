import {
  View,
  Pressable,
  ActivityIndicator,
  Dimensions,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from "react-native";
import Text from "../SexyText";
import FontLoader from "../FontLoader";
import { useState, useEffect, useRef, useCallback } from "react";
import FormInput from "../form/FormInput";
import { UploadSimple } from "phosphor-react-native";
import { getDocustreamDetails } from "../../utils/async-storage";
import { FORREST } from "../../constants/colors";
import { useQueryClient } from "@tanstack/react-query";
import { updateDocustream } from "../../api/docuvet";
import { setDocustreamDetails } from "../../utils/async-storage";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { Portal, PortalHost } from "@gorhom/portal";
import * as Haptics from "expo-haptics";

export default function EditDocuStream({ children, parentOnSuccess }) {
  const [loading, setLoading] = useState(false);
  const [docustream, setDocustream] = useState(null);
  const [title, setTitle] = useState("");
  const [patient, setPatient] = useState({
    name: "",
    species: "",
    breed: "",
    sex: "",
    age: "",
    color: "",
  });
  const [invalidInputs, setInvalidInputs] = useState(new Set());
  const queryClient = useQueryClient();
  const windowHeight = Dimensions.get("window").height;
  const bottomSheetRef = useRef(null);

  const handleUpdate = async () => {
    setLoading(true);

    const response = await updateDocustream({
      id: docustream.id,
      title,
      patient_name: patient?.name,
      patient_species: patient?.species,
      patient_breed: patient?.breed,
      patient_sex: patient?.sex,
      patient_age: patient?.age,
      patient_color: patient?.color,
    });

    console.log(response);

    await setDocustreamDetails(response?.docustream);

    await queryClient.invalidateQueries({
      queryKey: ["docustreamsPipelineQuery"],
    });

    if (parentOnSuccess) await parentOnSuccess();

    setLoading(false);
    bottomSheetRef.current?.close();
  };

  useEffect(() => {
    getDocustreamDetails().then((docustream) => {
      if (!docustream) return;

      setDocustream(docustream);
      setTitle(docustream.title);
      setPatient(docustream.patient);
    });
  }, []);

  const handleOpenPress = () => {
    bottomSheetRef.current?.snapToIndex(0);
  };

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        opacity={0.7}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        {...props}
      />
    ),
    [],
  );

  const getDisabled = () => {
    if (!docustream) return true;

    return (
      invalidInputs.size > 0 ||
			loading
    );
  };

  return (
    <FontLoader>
      <Pressable onPress={async () => {
        await Haptics.selectionAsync();
        handleOpenPress();
      }}>{children}</Pressable>
      <Portal>
        <BottomSheet
          snapPoints={["95%"]}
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
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
              style={{
                flex: 1,
                flexDirection: "column",
                paddingHorizontal: 20,
              }}
            >
              <View>
                <View
                  style={{
                    marginTop: 16,
                    marginBottom: 32,
                    flexDirection: "row",
                  }}
                >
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
                    <Text
                      style={{
                        fontSize: 16,
                        color: "rgba(0,0,0,0.6)",
                      }}
                    >
											Cancel
                    </Text>
                  </Pressable>
                  <Text
                    type="Medium"
                    style={{
                      flex: 4,
                      textAlign: "center",
                      fontSize: 18,
                      color: "black",
                      letterSpacing: -0.3,
                    }}
                  >
										Edit Docustream
                  </Text>
                  <View style={{ flex: 1 }} />
                </View>
                <ScrollView
                  contentContainerStyle={{
                    paddingBottom: windowHeight < 900 ? 100 : 200,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      letterSpacing: -0.2,
                      marginBottom: 12,
                      color: "rgba(0,0,0,0.7)",
                    }}
                  >
									Title
                  </Text>
                  <FormInput
                    value={title}
                    onChange={(text) => {
                      setTitle(text);
                    }}
                    validate={(text) => text?.length > 0}
                    setInvalidInputs={setInvalidInputs}
                    placeholder="Title"
                    placeholderColor="#838388"
                    textColor="black"
                    height={48}
                  />
                  <View style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 12,
                  }}>
                    <View style={{ width: "48%"}}>
                      <Text
                        style={{
                          fontSize: 16,
                          letterSpacing: -0.2,
                          marginBottom: 12,
                          color: "rgba(0,0,0,0.7)",
                        }}
                      >
									Patient Name
                      </Text>
                      <FormInput
                        value={patient?.name}
                        onChange={(text) => {
                          setPatient({ ...patient, name: text });
                        }}
                        validate={(text) => text?.length > 0}
                        setInvalidInputs={setInvalidInputs}
                        placeholder="Title"
                        placeholderColor="#838388"
                        textColor="black"
                        height={48}
                      />
                    </View>
                    <View style={{ width: "48%" }}>
                      <Text
                        style={{
                          fontSize: 16,
                          letterSpacing: -0.2,
                          marginBottom: 12,
                          color: "rgba(0,0,0,0.7)",
                        }}
                      >
									Patient Species
                      </Text>
                      <FormInput
                        value={patient?.species}
                        onChange={(text) => {
                          setPatient({ ...patient, species: text });
                        }}
                        validate={(text) => text?.length > 0}
                        setInvalidInputs={setInvalidInputs}
                        placeholder="Title"
                        placeholderColor="#838388"
                        textColor="black"
                        height={48}
                      />
                    </View>
                  </View>
                  <View style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 12,
                  }}>
                    <View style={{ width: "48%"}}>
                      <Text
                        style={{
                          fontSize: 16,
                          letterSpacing: -0.2,
                          marginBottom: 12,
                          color: "rgba(0,0,0,0.7)",
                        }}
                      >
									Patient Breed
                      </Text>
                      <FormInput
                        value={patient?.breed}
                        onChange={(text) => {
                          setPatient({ ...patient, breed: text });
                        }}
                        validate={(text) => text?.length > 0}
                        setInvalidInputs={setInvalidInputs}
                        placeholder="Title"
                        placeholderColor="#838388"
                        textColor="black"
                        height={48}
                      />
                    </View>
                    <View style={{ width: "48%" }}>
                      <Text
                        style={{
                          fontSize: 16,
                          letterSpacing: -0.2,
                          marginBottom: 12,
                          color: "rgba(0,0,0,0.7)",
                        }}
                      >
									Patient Sex
                      </Text>
                      <FormInput
                        value={patient?.sex}
                        onChange={(text) => {
                          setPatient({ ...patient, sex: text });
                        }}
                        validate={(text) => text?.length > 0}
                        setInvalidInputs={setInvalidInputs}
                        placeholder="Title"
                        placeholderColor="#838388"
                        textColor="black"
                        height={48}
                      />
                    </View>
                  </View>
                  <View style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 12,
                  }}>
                    <View style={{ width: "48%"}}>
                      <Text
                        style={{
                          fontSize: 16,
                          letterSpacing: -0.2,
                          marginBottom: 12,
                          color: "rgba(0,0,0,0.7)",
                        }}
                      >
									Patient Age
                      </Text>
                      <FormInput
                        value={patient?.age}
                        onChange={(text) => {
                          setPatient({ ...patient, age: text });
                        }}
                        validate={(text) => text?.length > 0}
                        setInvalidInputs={setInvalidInputs}
                        placeholder="Title"
                        placeholderColor="#838388"
                        textColor="black"
                        height={48}
                      />
                    </View>
                    <View style={{ width: "48%" }}>
                      <Text
                        style={{
                          fontSize: 16,
                          letterSpacing: -0.2,
                          marginBottom: 12,
                          color: "rgba(0,0,0,0.7)",
                        }}
                      >
									Patient Color
                      </Text>
                      <FormInput
                        value={patient?.color}
                        onChange={(text) => {
                          setPatient({ ...patient, color: text });
                        }}
                        validate={(text) => text?.length > 0}
                        setInvalidInputs={setInvalidInputs}
                        placeholder="Title"
                        placeholderColor="#838388"
                        textColor="black"
                        height={48}
                      />
                    </View>
                  </View>
                </ScrollView>
              </View>
              <Pressable
                onPress={async () => {
                  console.log("pressed");
                  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  await handleUpdate();
                }}
                style={{
                  flex: 1,
                  paddingHorizontal: 24,
                  paddingVertical: 21,
                  backgroundColor: FORREST,
                  opacity: getDisabled() ? 0.6 : 1,
                  position: "absolute",
                  bottom: windowHeight < 900 ? 28 : 42,
                  left: 20,
                  right: 20,
                  borderRadius: 300,
                }}
              >
                {!loading ? (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <UploadSimple
                      weight={"bold"}
                      size={22}
                      color="rgba(255,255,255,0.9)"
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
											Update Docustream
                    </Text>
                  </View>
                ) : (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ActivityIndicator
                      style="small"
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
											Updating...
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>
          </TouchableWithoutFeedback>
        </BottomSheet>
      </Portal>
      <PortalHost name="editDocustream" />
    </FontLoader>
  );
}
