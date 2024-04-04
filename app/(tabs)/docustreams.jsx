import _ from "lodash";
import { View, Text, Pressable } from "react-native";
import Helmet from "../../components/Helmet";
import { Brain, FlagCheckered, SealCheck } from "phosphor-react-native";
import { getDocuStreams } from "../../api/docuvet";
import DocuStreamSkeleton from "../../components/docustreams/DocuStreamSkeleton";
import { useQuery } from "@tanstack/react-query";
import File from "../../components/docustreams/File";

export default function Docustreams() {

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["docustreams"],
    queryFn: getDocuStreams,
  });

  const getGroupedDocuStreams = () => {
    // rewrite this using useMemo
    const groupedDocuStreams = _.groupBy(data.docustreams, "status");
    return groupedDocuStreams;
  }

  return (
    <View
      style={{
        flex: 1,
        flexDirection: "column",
        paddingTop: 64,
      }}
    >
      <View
        style={{
          flexDirection: "column",
          paddingHorizontal: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#EDEDED",
        }}
      >
        <Helmet title="Pipeline" />
      </View>
      <View
        style={{
          marginLeft: 16,
          marginRight: 16,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Brain weight="bold" size={26} style={{ color: "#0C6F75" }} />
            <Text
              style={{
                fontSize: 22,
                fontWeight: "bold",
                letterSpacing: 0.1,
                marginLeft: 6,
                marginTop: -1,
                color: "#0C6F75",
              }}
            >
              GENERATING
            </Text>
          </View>
          {isSuccess && data && (
            <View
              style={{
                marginTop: -2,
                marginLeft: 6,
                height: 22,
                width: 22,
                backgroundColor: "#0C6F75",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 100,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "bold",
                  color: "white",
                }}
              >
                {getGroupedDocuStreams()["Generating"].length}
              </Text>
            </View>
          )}
        </View>
        {isLoading && (
        <View>
            <DocuStreamSkeleton />
            <DocuStreamSkeleton />
          </View>
        )}
        {isSuccess && data && (
          <View>
            {getGroupedDocuStreams()["Generating"].map((docuStream) => (
              <File
                key={docuStream.id}
                title={docuStream.title}
                startTime={docuStream.start_time}
                timeSubmitted={docuStream.time_submitted}
                length={docuStream.length}
                apptTypeTitle={docuStream.appointment_type.title}
              />
            ))}
          </View>
        )}
      </View>
      <View
        style={{
          marginLeft: 16,
          marginRight: 16,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <FlagCheckered
              weight="bold"
              size={26}
              style={{ color: "#0E8F68" }}
            />
            <Text
              style={{
                fontSize: 22,
                fontWeight: "bold",
                letterSpacing: 0.1,
                marginLeft: 6,
                marginTop: -1,
                color: "#0E8F68",
              }}
            >
              READY FOR REVIEW
            </Text>
          </View>
          {!isLoading && (
            <View
              style={{
                marginTop: -2,
                marginLeft: 6,
                height: 22,
                width: 22,
                backgroundColor: "#0E8F68",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 100,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "bold",
                  color: "white",
                }}
              >
                {getGroupedDocuStreams()["Ready"].length}
              </Text>
            </View>
          )}
        </View>
        {isLoading && (
          <View>
            <DocuStreamSkeleton />
            <DocuStreamSkeleton />
          </View>
        )}
        {isSuccess && data && (
          <View>
            {getGroupedDocuStreams()["Ready"].map((docuStream) => (
              <Pressable
                key={docuStream.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "column",
                    marginLeft: 8,
                  }}
                >
                  <View style={{ marginBottom: 6 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "bold",
                        letterSpacing: 0.1,
                        color: "#0C6F75",
                      }}
                    >
                      {docuStream.title}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>
      <View
        style={{
          marginLeft: 16,
          marginRight: 16,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <SealCheck weight="bold" size={26} style={{ color: "#4DAE2A" }} />
            <Text
              style={{
                fontSize: 22,
                fontWeight: "bold",
                letterSpacing: 0.1,
                marginLeft: 6,
                marginTop: -1,
                color: "#4DAE2A",
              }}
            >
              MARKED COMPLETE
            </Text>
          </View>
          {isSuccess && data && (
            <View
              style={{
                marginTop: -2,
                marginLeft: 6,
                height: 22,
                width: 22,
                backgroundColor: "#4DAE2A",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 100,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "bold",
                  color: "white",
                }}
              >
                {getGroupedDocuStreams()["Completed"].length}
              </Text>
            </View>
          )}
        </View>
        {isLoading && (
          <View>
            <DocuStreamSkeleton />
            <DocuStreamSkeleton />
          </View>
        )}
        {isSuccess && data && (
          <View>
            {getGroupedDocuStreams()["Completed"].map((docuStream) => (
              <Pressable
                key={docuStream.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "column",
                    marginLeft: 8,
                  }}
                >
                  <View style={{ marginBottom: 6 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "bold",
                        letterSpacing: 0.1,
                        color: "#0C6F75",
                      }}
                    >
                      {docuStream.title}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
