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
  console.log(templateContent);
  const fieldsData = useQuery({
    queryKey: ["fields"],
    queryFn: async () => await getFields(),
  });

  const docustreamFieldsDict = useMemo(() => {
    if (!docustreamFields) return {};

    let fieldsDict = {};

    for (const field of docustreamFields) {
      fieldsDict[field.title] = field.value;
    }

    return fieldsDict;
  }, [docustreamFields]);

  const parsedTemplateForDocustream = useMemo(() => {
    if (!templateContent) return "";

    let parsedTemplate = templateContent;

    parsedTemplate = parsedTemplate.replaceAll("<p></p>", "<br>");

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

  const systemFonts = [...defaultSystemFonts, 'Satoshi-Regular', 'Satoshi-Bold'];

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
        },
        strong: {
          fontFamily: "Satoshi-Bold",
        },
        h1: {
          fontSize: 36,
          marginTop: 32,
          marginBottom: 0,
          fontFamily: "Satoshi-Bold",
        },
        h2: {
          fontSize: 28,
          marginTop: 32,
          marginBottom: 0,
          fontFamily: "Satoshi-Bold",
        },
        h3: {
          fontSize: 22,
          marginTop: 32,
          marginBottom: 0,
          fontFamily: "Satoshi-Bold",
        }
      }}
    />
  );
}
