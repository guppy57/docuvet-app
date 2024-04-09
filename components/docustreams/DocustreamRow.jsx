// eventually when we implement the ability to toggle between
// the clinic's pipeline and the signed in user's pipeline
// we will need to display the provider as per the mockups.
// that will require some finangling with the API to get that data

// import { SvgXml } from "react-native-svg";
// import AudioFileXml from "./AudioFileXml";

import { useState } from "react";
import { View, Text, Image, TextInput } from "react-native";
import { getMonth, makeTimeDisplay } from "../../utils/dates";
import { ArrowRight } from "phosphor-react-native";
import { READY, COMPLETED } from "../../constants/docustream-statuses";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateDocustream } from "../../api/docuvet";

export default function DocustreamRow({
  id,
  title,
  startTime,
  timeUploaded,
  length,
  apptTypeTitle,
  status,
}) {
  const [_title, setTitle] = useState(title);
  const month = getMonth(new Date(startTime).getMonth());
  const date = new Date(startTime).getDate();
  const min = Math.floor(length / 60);
  const sec = length % 60;
  const queryClient = useQueryClient();
  
  const { mutate } = useMutation({
    queryKey: ["docustreams", id],
    mutationFn: async (title) => {
      const response = await updateDocustream({ id, title});
      console.log(response)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["docustreams"] });
    },
  });

  const handleChangeText = (text) => {
    setTitle(text)
    mutate(text);
  }

  return (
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
              style={{ fontSize: 16, fontWeight: "bold", marginBottom: 6 }}
              onChangeText={text => handleChangeText(text)}
              value={_title}
            />
            <Text style={{ fontSize: 15, fontWeight: "500", color: "#413F40" }}>
              {`${month.substring(0, 3)} ${date} `}
              <Text style={{ color: "#6D6C6D", fontWeight: "400" }}>from</Text>
              {` ${makeTimeDisplay(new Date(startTime))} `}
              {timeUploaded && (
                <Text>
                  <Text style={{ color: "#6D6C6D", fontWeight: "400" }}>→</Text>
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
                style={{ fontSize: 16, color: "#6D6C6D" }}
              >{`${min}m ${sec}s`}</Text>
            )}
          </View>
        </View>
        {apptTypeTitle && (
          <Text
            style={{
              fontSize: 16,
              color: "black",
              fontWeight: "600",
              marginTop: 6,
            }}
          >
            <Text style={{ color: "#6D6C6D", fontWeight: "400" }}>for</Text>
            {` ${apptTypeTitle}`}
          </Text>
        )}
      </View>
    </View>
  );
}
