import { router } from "expo-router";
import { View, Text, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { getDocustreamDetails } from "../utils/async-storage";
import { getDSTranscript } from "../api/docuvet";
import Handlebar from "../components/Handlebar";
import TranscriptSkeleton from "../components/docustreams/TranscriptSkeleton";

export default function Transcript() {
  const [transcript, setTranscript] = useState("");

  useEffect(() => {
    async function fetchTranscript() {
      const docuStream = await getDocustreamDetails();
      if (!docuStream) return;
      const dsTranscript = await getDSTranscript(docuStream.id);
    }
    fetchTranscript();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        flexDirection: "column",
        paddingHorizontal: 20,
      }}
    >
      <Handlebar rgba={"rgba(0,0,0,0.2)"} />
      {!transcript && <TranscriptSkeleton />}
      {transcript && (
        <View style={{ marginTop: 16 }}>
          <Text
            style={{
              fontWeight: "500",
              letterSpacing: -0.5,
              fontSize: 18,
              textAlign: "center",
            }}
          >
            Transcript
          </Text>
          <View
            style={{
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
                  color: "#ffffff50",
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
                color: "white",
              }}
            >
              Customer
            </Text>
            <View style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </View>
  );
}
