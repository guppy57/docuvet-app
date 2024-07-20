import { useWindowDimensions } from "react-native";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getFields } from "../../api/docuvet";
import RenderHtml, { defaultSystemFonts } from "react-native-render-html";

export default function TemplateRenderer({
  renderingMode,
  templateContent,
  docustreamFields,
}) {
  const fieldsData = useQuery({
    queryKey: ["fields"],
    queryFn: async () => await getFields(),
  });

  const docustreamFieldsDict = useMemo(() => {
    if (!docustreamFields) return {};

    let fieldsDict = {};

    for (const field of docustreamFields) {
      let valueForField = "";

      const lines = field.value.split("\n");

      if (lines.length > 1) {
        lines.map((line) => {
          valueForField += line + "<br>";
        });
      } else {
        valueForField = field.value;
      }

      fieldsDict[field.title] = valueForField;
    }

    return fieldsDict;
  }, [docustreamFields]);

  const parsedTemplateForDocustream = useMemo(() => {
    if (!templateContent) return "";

    let parsedTemplate = templateContent;

    parsedTemplate = parsedTemplate.replaceAll("<p></p>", "<br>");
    parsedTemplate = parsedTemplate.replaceAll("\n", "<br>");

    if (fieldsData.data && docustreamFieldsDict) {
      for (const field of fieldsData.data.fields) {
        let valueForField;

        try {
          valueForField = docustreamFieldsDict[field.title];
        } catch (e) {
          continue;
        }

        if (!valueForField) continue;

        parsedTemplate = parsedTemplate.replaceAll(
          field.template_tag,
          valueForField
        );
      }
    }

    return parsedTemplate;
  }, [templateContent, docustreamFieldsDict, fieldsData.data]);

  const parsedTemplateForManager = useMemo(() => {
    let parsedTemplate = templateContent;

    parsedTemplate = parsedTemplate.replaceAll("<p></p>", "<br>");

    return parsedTemplate;
  }, [templateContent]);

  const { width } = useWindowDimensions();

  const systemFonts = [...defaultSystemFonts, "Satoshi-Regular", "Satoshi-Bold"];

  return (
    <RenderHtml
      contentWidth={width}
      source={{ html: renderingMode === "inDocustream" ? parsedTemplateForDocustream : parsedTemplateForManager}}
      baseStyle={{ fontSize: 18  }}
      systemFonts={systemFonts}
      tagsStyles={{
        p: {
          marginBottom: -2,
          fontFamily: "Satoshi-Regular",
          fontSize: 16,
        },
        strong: {
          fontFamily: "Satoshi-Bold",
        },
        h1: {
          fontSize: 32,
          marginTop: 28,
          marginBottom: 0,
          fontFamily: "Satoshi-Bold",
        },
        h2: {
          fontSize: 28,
          marginTop: 24,
          marginBottom: 0,
          fontFamily: "Satoshi-Bold",
        },
        h3: {
          fontSize: 22,
          marginTop: 20,
          marginBottom: 0,
          fontFamily: "Satoshi-Bold",
        },
      }}
    />
  );
}
