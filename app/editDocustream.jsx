import {
  View,
  Text,
  Pressable,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import FormInput from "../components/form/FormInput";
import { UploadSimple } from "phosphor-react-native";
import { LinearGradient } from "expo-linear-gradient";
import Handlebar from "../components/Handlebar";
import { getDocustreamDetails } from "../utils/async-storage";
import { FORREST } from "../constants/colors";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateDocustream } from "../api/docuvet";
import { setDocustreamDetails } from "../utils/async-storage";

export default function EditDocuStream() {
  const [docustream, setDocustream] = useState(null);
  const [title, setTitle] = useState("");
  const [invalidInputs, setInvalidInputs] = useState(new Set());
  const queryClient = useQueryClient();

  const { mutateAsync, isLoading } = useMutation({
    mutationFn: () =>
      updateDocustream({
        id: docustream.id,
        title,
      }),
    onSuccess: async () => {
      const newDS = docustream;
      newDS.title = title;
      await setDocustreamDetails(newDS);
      await queryClient.invalidateQueries({ queryKey: ["docustreams"] });
      router.setParams({ refresh: true });
      router.push("docustreamDetails");
    },
  });

  useEffect(() => {
    getDocustreamDetails().then((docustream) => {
      if (!docustream) {
        return;
      }
      setDocustream(docustream);
      setTitle(docustream.title);
    });
  }, []);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <LinearGradient
        colors={["#f0f0f0", "#f0f0f0"]}
        style={{
          flex: 1,
          flexDirection: "column",
          paddingHorizontal: 20,
        }}
      >
        <View>
          <Handlebar rgba={"rgba(0,0,0,0.2)"} />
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
              onPress={() => {
                router.back();
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: "grey",
                }}
              >
                Cancel
              </Text>
            </Pressable>
            <Text
              style={{
                flex: 4,
                textAlign: "center",
                fontSize: 20,
                color: "black",
                letterSpacing: -0.3,
              }}
            >
              Edit DocuStream
            </Text>
            <View style={{ flex: 1 }} />
          </View>
          <Text
            style={{
              fontSize: 16,
              letterSpacing: -0.2,
              marginBottom: 12,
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
        </View>
        <Pressable
          disabled={invalidInputs.size > 0 || isLoading}
          onPress={async () => await mutateAsync()}
          style={{
            flex: 1,
            paddingHorizontal: 24,
            paddingVertical: 21,
            backgroundColor: FORREST,
            position: "absolute",
            bottom: 42,
            left: 20,
            right: 20,
            borderRadius: 300,
          }}
        >
          {!isLoading ? (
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
                color="rgba(255,255,255,0.79)"
              />
              <Text
                style={{
                  fontSize: 17,
                  marginLeft: 8,
                  fontWeight: "500",
                  letterSpacing: -0.4,
                  color: "white",
                }}
              >
                Update DocuStream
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
              <ActivityIndicator style="small" color="white" />
              <Text
                style={{
                  fontSize: 17,
                  marginLeft: 8,
                  fontWeight: "500",
                  letterSpacing: -0.4,
                  color: "white",
                }}
              >
                Updating...
              </Text>
            </View>
          )}
        </Pressable>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}
