import _ from "lodash";
import { router, useLocalSearchParams } from "expo-router";
import { View, Pressable, ScrollView } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo, useEffect } from "react";
import { getDocustreamDetails } from "../utils/async-storage";
import { getDSFields, getScoreForDocustream, getCurrentUser } from "../api/docuvet";
import { X, Copy, Check, CaretDown } from "phosphor-react-native";
import Text from "../components/SexyText";
import FontLoader from "../components/FontLoader";
import PatientTag from "../components/docustreams/PatientTag";
import Handlebar from "../components/Handlebar";
import NotesSkeleton from "../components/docustreams/NotesSkeleton";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { getTemplates } from "../api/docuvet";
import RNPickerSelect from "react-native-picker-select";
import TemplateRenderer from "../components/docustreams/TemplateRenderer";
import ScoringPanel from "../components/docustreams/ScoringPanel";
import { FORREST } from "../constants/colors";

function Field({ field }) {
  return (
    <View style={{ paddingBottom: 6 }}>
      {field.format !== "One Line" && (
        <View>
          <Text
            type="Bold"
            style={{
              letterSpacing: -0.05,
              fontSize: 16,
              color: FORREST,
              marginTop: 8,
            }}
          >
            {field.title}
          </Text>
          <Text
            style={{
              marginTop: 6,
              color: "#413f40",
              fontSize: 15,
            }}
          >
            {field.value.trim().replace(/\*/g, "-")}
          </Text>
        </View>
      )}
      {field.format === "One Line" && (
        <View style={{ marginTop: 8 }}>
          <Text>
            <Text
              type="Bold"
              style={{
                fontSize: 16,
                color: FORREST,
              }}
            >
              {`${field.title}:`}{" "}
            </Text>
            <Text style={{ color: "#413f40", fontSize: 15 }}>
              {field.value.trim().replace(/\*/g, "-")}
            </Text>
          </Text>
        </View>
      )}
    </View>
  );
}

export default function Notes() {
  const { docustreamId } = useLocalSearchParams();
  const [clipboardText, setClipboardText] = useState("");
  const [showCopy, setShowCopy] = useState(true);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(null);
  const [template, setTemplate] = useState(null);

  const { data, isPending, isSuccess } = useQuery({
    queryKey: ["docustreamFieldsAndDetails", docustreamId],
    queryFn: async () => {
      const docuStream = await getDocustreamDetails();
      const { docustream_fields: docustreamFields } = await getDSFields(docuStream.id);
      const currentUser = await getCurrentUser();

      const copyableText = _.sortBy(docustreamFields, [
        function (o) {
          return o.title;
        },
      ]).reduce((fieldText, field) => {
        if (field.format === "One Line") {
          fieldText += `${field.title}: ${field.value.trim().replace(/\*/g, "-")}\n\n`;
        } else {
          fieldText += `${field.title}:\n${field.value.trim().replace(/\*/g, "-")}\n\n`;
        }

        return fieldText;
      }, "");

      setClipboardText(copyableText);

      if (currentUser.veterinarian.show_kdv_notice_on_copy) {
        setClipboardText(copyableText + "\n\nMedical Notes generated with Kreative DocuVet AI.");
      }

      return { docustreamFields, docuStream };
    },
  });

  const templatesData = useQuery({
    queryKey: ["templates"],
    queryFn: async () =>  await getTemplates(),
  });

  const scoreQuery = useQuery({
    queryKey: ["score", docustreamId],
    queryFn: async () => {
      const data = await getScoreForDocustream(docustreamId);
      console.log(data);
      return data;
    }
  });

  const sortedTemplates = useMemo(() => {
    if (templatesData.isSuccess && templatesData.data) {
      return _.sortBy(templatesData.data.templates, ["title"]);
    }

    return [];
  }, [templatesData]);

  const selectableTemplates = useMemo(() => {
    let templates = [];

    if (templatesData.isSuccess && templatesData.data) {
      sortedTemplates.forEach((template, index) => {
        templates.push({ label: template.title, value: index });
      });
    }

    templates.push({ label: "No Template", value: "no-template" });
    return templates;
  }, [sortedTemplates, templatesData]);

  useEffect(() => {
    if (templatesData.isSuccess && templatesData.data && !template) {
      setSelectedTemplateIndex(0);
      setTemplate(sortedTemplates[0].template);
    }
  }, [templatesData, sortedTemplates, template]);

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
        <View style={{ marginTop: 16, flexDirection: "column" }}>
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
              Notes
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
                  marginRight: -36,
                  marginBottom: -4,
                  color: "#5B5A5B",
                }}
              />
            </Pressable>
          </View>
          {isPending && !template && <NotesSkeleton />}
          {isSuccess && template && data && (
            <View>
              <View 
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}>
                <PatientTag
                  name={data.docuStream.inferred_patient_name}
                  species={data.docuStream.inferred_patient_species}
                  icon_int={null}
                />
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  {scoreQuery.isSuccess && scoreQuery.data && (
                    <View style={{ paddingRight: 8 }}>
                      <ScoringPanel docustreamId={docustreamId} score={scoreQuery.data?.score} />
                    </View>
                  )}
                  {showCopy ? (
                    <Pressable
                      onPress={async () => {
                        await Clipboard.setStringAsync(clipboardText);
                        await Haptics.notificationAsync(
                          Haptics.NotificationFeedbackType.Success,
                        );
                        setShowCopy(false);
                      }}
                      style={{ padding: 4 }}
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
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "start", marginTop: 18, marginBottom: 16 }}>
                <RNPickerSelect
                  placeholder={{ label: "Choose a template", value: null }}
                  style={{
                    placeholder: {
                      color: "rgba(0,0,0,0.5)",
                    },
                    inputIOS: {
                      fontSize: 18,
                      borderRadius: 8,
                      color: "black",
                      fontFamily: "Satoshi-Bold",
                    },
                    inputAndroid: {
                      fontSize: 18,
                      borderRadius: 8,
                      color: "black",
                      placeholderColor: "rgba(0,0,0,0.5)",
                      fontFamily: "Satoshi-Bold",
                    }
                  }}
                  onValueChange={(value) => {
                    console.log(value);
                    if (sortedTemplates[value] === undefined) {
                      setTemplate(null);
                    }
                    
                    if (value === "no-template") {
                      setTemplate("no-template");
                      setSelectedTemplateIndex(value);
                    } else {
                      setTemplate(sortedTemplates[value].template);
                      setSelectedTemplateIndex(value);
                    }
                    console.log(selectedTemplateIndex);
                  }}
                  items={selectableTemplates}
                  value={selectedTemplateIndex}
                  useNativeAndroidPickerStyle={false}
                  
                />
                <CaretDown size={22} color={"#5B5A5B"} style={{ marginLeft: 4 }} />
              </View>
              <ScrollView>
                <View style={{ flex: 1, paddingBottom: 300 }} id="">
                  {template === "no-template" && _.sortBy(data.docustreamFields, [
                    function (o) {
                      return o.title;
                    },
                  ]).map((field, index) => {
                    return <Field key={index} field={field} />;
                  })}
                  {selectedTemplateIndex !== "no-template" && (
                    <TemplateRenderer 
                      renderingMode="inDocustream" 
                      templateContent={template} 
                      docustreamFields={data?.docustreamFields}
                    />
                  )}
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      </View>
    </FontLoader>
  );
}
