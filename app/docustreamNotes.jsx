import _ from "lodash";
import { router } from "expo-router";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useState, useEffect } from "react";
import { getDocustreamDetails } from "../utils/async-storage";
import { getDSNotes } from "../api/docuvet";
import { X } from "phosphor-react-native";
import Handlebar from "../components/Handlebar";
import TranscriptSkeleton from "../components/docustreams/TranscriptSkeleton";
import { FORREST, DEEPOCEAN } from "../constants/colors";
import PatientTag from "../components/docustreams/PatientTag";

export default function Notes() {
  const [notes, setNotes] = useState(null);
  const [patient, setPatient] = useState(null);
  const [apptType, setApptType] = useState(null);

  useEffect(() => {
    async function fetchNotes() {
      const docuStream = await getDocustreamDetails();
      if (!docuStream) return;
      const dsNotes = await getDSNotes(docuStream.id);
      setNotes(dsNotes.notes);
      setApptType(docuStream.appointment_type.title);
      setPatient({
        name: docuStream.inferred_patient_name,
        species: docuStream.inferred_patient_species,
      });
    }
    fetchNotes();
  }, []);

  function getGroupedRecords() {
    const groupedRecords = _.groupBy(data.notes, "field.section_id");
    return groupedRecords;
  }

  function getSortedSections() {
    const sortedSections = _.sortBy(data.sections, (item) =>
      item.title.toLowerCase()
    );
    return sortedSections;
  }

  return (
    <View
      style={{
        flex: 1,
        flexDirection: "column",
        paddingHorizontal: 20,
      }}
    >
      <Handlebar rgba={"rgba(0,0,0,0.2)"} />
      {!notes && !patient && !apptType && <TranscriptSkeleton />}
      {notes && patient && apptType && (
        <View style={{ marginTop: 16 }}>
          <View
            style={{
              flexDirection: "row",
              marginBottom: 16,
            }}
          >
            <View style={{ flex: 1 }} />
            <Text
              style={{
                flex: 4,
                fontWeight: "500",
                letterSpacing: -0.5,
                fontSize: 18,
                textAlign: "center",
              }}
            >
              AI Notes
            </Text>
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
          <PatientTag name={patient.name} species={patient.species} />
          <View style={{ marginTop: 24 }}>
            <Text
              style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}
            >
              {apptType}
            </Text>
            <Text
              style={{
                color: FORREST,
                fontSize: 18,
                fontWeight: "500",
                letterSpacing: 0.2,
              }}
            >
              Notes go here
            </Text>
            {getSortedSections().map((section) => {
              return (
                <View key={section.id} style={{ marginBottom: 8 }}>
                  <Text
                    style={{
                      color: FORREST,
                      fontWeight: "bold",
                      fontSize: 20,
                      letterSpacing: 0.2,
                    }}
                  >
                    {section.title}
                  </Text>
                  <View style={{ marginBottom: 6 }}>
                    {getGroupedRecords()[section.id].map((field) => {
                      return (
                        <View key={field.title} style={{ paddingBottom: 6 }}>
                          <Text
                            style={{
                              color: DEEPOCEAN,
                              fontWeight: "bold",
                              marginTop: 4,
                              display:
                                getGroupedRecords()[section.id].length > 1
                                  ? "block"
                                  : "none",
                            }}
                          >
                            {field.field.title}
                          </Text>
                          <Text
                            style={{
                              color: "#413f40",
                              // whitespace-pre-line??
                            }}
                          >
                            {field.value.includes("NA") ||
                            field.value.includes("N/A") ? (
                              <Text
                                style={{
                                  fontStyle: "italic",
                                  color: "#6d6c6d",
                                }}
                              >
                                Not mentioned
                              </Text>
                            ) : (
                              <Text>
                                {field.value.trim().replace(/\*/g, "-")}
                              </Text>
                            )}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}
