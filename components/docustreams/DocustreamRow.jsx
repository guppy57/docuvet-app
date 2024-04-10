// eventually when we implement the ability to toggle between
// the clinic's pipeline and the signed in user's pipeline
// we will need to display the provider as per the mockups.
// that will require some finangling with the API to get that data

// import { SvgXml } from "react-native-svg";
// import AudioFileXml from "./AudioFileXml";

import { View, Image, TextInput } from "react-native";
import { getMonth, makeTimeDisplay } from "../../utils/dates";
import { ArrowRight } from "phosphor-react-native";
import { READY, COMPLETED } from "../../constants/docustream-statuses";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateDocustream } from "../../api/docuvet";
import Text from "../SexyText";
import FontLoader from "../FontLoader";
import { FORREST } from "../../constants/colors";

export default function DocustreamRow({
  id,
  title,
  startTime,
  timeUploaded,
  length,
  apptTypeTitle,
  status,
}) {
  const month = getMonth(new Date(startTime).getMonth());
  const date = new Date(startTime).getDate();
  const min = Math.floor(length / 60);
  const sec = length % 60;
  const queryClient = useQueryClient();
  
  const { mutate } = useMutation({
    mutationFn: async (title) => {
      const response = await updateDocustream({ id, title });
      console.log(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["docustreams"] });
    },
  });

  return (
    <FontLoader>
      <View
        style={{
          flexDirection: "row",
          alignItems: "start",
          justifyContent: "start",
          paddingVertical: 8,
        }}
      >
        <Image
          style={{ height: 58, width: 58, marginLeft: -7, marginRight: 6 }}
          source={require("../../assets/audio-file-v2-4x.png")}
        />
        <View style={{ flexGrow: 1 }}>
          <View
            style={{
              paddingTop: 4,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              flexGrow: 1,
            }}
          >
            <View>
              <TextInput
                editable
                style={{ fontSize: 18, fontWeight: "600", marginBottom: 6, width: 270 }}
                onChangeText={(text) => mutate(text)}
              >
                {title}
              </TextInput>
              <Text
                type="Medium"
                style={{ fontSize: 15, color: "#413F40" }}
              >
                {`${month.substring(0, 3)} ${date} `}
                <Text style={{ color: "#6D6C6D" }}>
                  from
                </Text>
                {` ${makeTimeDisplay(new Date(startTime))} `}
                {timeUploaded && (
                  <Text type="Medium">
                    <Text type="Regular" style={{ color: "#6D6C6D" }}>
                      →
                    </Text>
                    {` ${makeTimeDisplay(new Date(timeUploaded))}`}
                  </Text>
                )}
              </Text>
            </View>
            <View>
              {[READY, COMPLETED].includes(status) ? (
                <View style={{ paddingRight: 6 }}>
                  <ArrowRight weight="bold" size={24} color="#6D6C6D" />
                </View>
              ) : (
                <Text
                  type="Medium"
                  style={{ fontSize: 16, color: "#6D6C6D" }}
                >{`${min}m ${sec}s`}</Text>
              )}
            </View>
          </View>
          {apptTypeTitle && (
            <Text
              type="Bold"
              style={{
                fontSize: 18,
                color: FORREST,
                fontWeight: "600",
                marginTop: 6,
              }}
            >
              <Text type="Regular" style={{ color: "#6D6C6D" }}>for</Text>
              {` ${apptTypeTitle}`}
            </Text>
          )}
        </View>
      </View>
    </FontLoader>
  );
}
