import { useState, useEffect } from "react";
import { View, Image, TextInput, ActivityIndicator } from "react-native";
import { getMonth, makeTimeDisplay } from "../../utils/dates";
import {
  ArrowRight,
  CloudWarning,
} from "phosphor-react-native";
import {
  READY,
  COMPLETED,
  IN_PROGRESS,
  GENERATING,
} from "../../constants/docustream-statuses";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateDocustream } from "../../api/docuvet";
import {
  getDocustreams as getStoredDocustreams,
  setDocustreams as setStoredDocustreams,
} from "../../utils/async-storage";
import { CHERRY } from "../../constants/colors";
import { fetch as fetchNetInfo } from "@react-native-community/netinfo";
import Text from "../SexyText";
import FontLoader from "../FontLoader";

export default function DocustreamRow({
  id,
  title: initialTitle,
  startTime,
  timeUploaded,
  length,
  status,
  hasOfflineEdits,
  alignRow = "center",
}) {
  const [title, setTitle] = useState(initialTitle);

  useEffect(() => {
    setTitle(initialTitle);
  }, [initialTitle]);

  const month = getMonth(new Date(startTime).getMonth());
  const date = new Date(startTime).getDate();
  const min = Math.floor(length / 60);
  const sec = length % 60;
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationFn: async (title) => {
      const { isConnected } = await fetchNetInfo();

      if (isConnected) {
        await updateDocustream({ id, title });
      } else {
        const storedDocustreams = await getStoredDocustreams();
        const docustreamIndex = storedDocustreams.findIndex(
          (docustream) => docustream.id === id,
        );
        storedDocustreams[docustreamIndex].title = title;
        storedDocustreams[docustreamIndex].hasOfflineEdits = true;
        await setStoredDocustreams(storedDocustreams);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["docustreamsPipelineQuery"],
      });
    },
  });

  return (
    <FontLoader>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 8,
          paddingHorizontal: 16,
        }}
      >
        <View
          style={{
            flex: 5,
            flexDirection: "row",
            alignItems: alignRow,
            justifyContent: "start",
          }}
        >
          <Image
            style={{ height: 58, width: 58, marginRight: 6, marginLeft: -6 }}
            source={require("../../assets/file-shadow-2x.png")}
          />
          <View
            style={{
              width: "80%",
            }}
          >
            <TextInput
              style={{
                fontSize: 18,
                marginBottom: 6,
                letterSpacing: -0.3,
                fontFamily: "Satoshi-Bold",
              }}
              onBlur={async () => {
                mutate(title);
              }}
              onChangeText={(text) => setTitle(text)}
              value={title}
            />
            {!timeUploaded && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "start",
                }}
              >
                <Text type="Bold" style={{ fontSize: 14, color: "#413F40", paddingRight: 2 }}>
                  <Text type="Regular" style={{ color: "#6D6C6D" }}>
                    started from
                  </Text>
                  {` ${makeTimeDisplay(new Date(startTime))} `}
                </Text>
              </View>
            )}
            {timeUploaded && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "start",
                }}
              >
                <Text type="Bold" style={{ fontSize: 14, color: "#413F40" }}>
                  {` ${makeTimeDisplay(new Date(startTime))} `}
                  <Text type="Bold">
                    <Text type="Regular" style={{ color: "#6D6C6D" }}>
                      →
                    </Text>
                    {` ${makeTimeDisplay(new Date(timeUploaded))}`}{" "}
                  </Text>
                </Text>
                <Text type="Regular" style={{ color: "#6D6C6D" }}>
                for{" "}
                </Text>
                <Text
                  type="Bold"
                  style={{ fontSize: 14, color: "#413F40" }}
                >{`${min}m ${sec}s`}</Text>
                {hasOfflineEdits && (
                  <CloudWarning
                    key="icon"
                    size={16}
                    color={CHERRY}
                    weight="bold"
                    style={{
                      marginLeft: 4,
                      marginBottom: -1,
                    }}
                  />
                )}
              </View>
            )}
          </View>
        </View>
        <View
          style={{
            flex: 1,
            alignItems: "flex-end",
          }}
        >
          {[READY, COMPLETED].includes(status) && (
            <ArrowRight weight="bold" size={24} color="#6D6C6D" />
          )}
          {[GENERATING].includes(status) && (
            <ActivityIndicator size="small" color="#6D6C6D" style={{ marginLeft: 6 }} />
          )}
        </View>
      </View>
    </FontLoader>
  );
}
