import { View, Text } from "react-native";
import { useState, useEffect } from "react";
import { getDocuStream } from "../utils/async-storage";
import { getDSTranscript } from "../api/docuvet";
import Handlebar from "../components/Handlebar";
import TranscriptSkeleton from "../components/docustreams/TranscriptSkeleton";

export default function Transcript() {
  const [transcript, setTranscript] = useState("");

  useEffect(() => {
    async function fetchTranscript() {
      const docuStream = await getDocuStream();
      if (!docuStream) return;
      const dsTranscript = await getDSTranscript(docuStream.id);
      console.log(docuStream.id);
      console.log(dsTranscript);
      setTranscript(dsTranscript.transcript);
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
          <Text style={{
            fontWeight: "500",
            letterSpacing: -0.5,
            fontSize: 18,
            textAlign: "center"
          }}>Transcript</Text>
        </View>
      )}
    </View>
  );
}
