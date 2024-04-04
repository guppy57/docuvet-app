import _ from "lodash";
import { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable } from "react-native";
import Helmet from "../../components/Helmet";
import { Brain, FlagCheckered, SealCheck } from "phosphor-react-native";
import { getDocuStreams } from "../../api/docuvet";
import DocuStreamSkeleton from "../../components/docustreams/DocuStreamSkeleton";

export default function Docustreams() {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState([]);
  const [ready, setReady] = useState([]);
  const [completed, setCompleted] = useState([]);

  useEffect(() => {
    // const statuses = ['Generating', 'Ready', 'Completed'];
    setLoading(true);
    getDocuStreams().then((data) => {
      const grouped = _.groupBy(data.docustreams, "status");
      setGenerating(grouped["Generating"] || []);
      setReady(grouped["Ready"] || []);
      setCompleted(grouped["Completed"] || []);
      setLoading(false);
    });
  }, []);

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
          {!loading && (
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
                {generating.length}
              </Text>
            </View>
          )}
        </View>
        {loading && (
          <View>
            <DocuStreamSkeleton />
            <DocuStreamSkeleton />
          </View>
        )}
        {/* {!loading && generating.length === 0 && (
          <Text
            style={{
              fontSize: 16,
              letterSpacing: 0.1,
              marginVertical: 8,
              color: "#9a999a",
            }}
          >
            No docustreams are currently generating!
          </Text>
        )} */}
        {!loading && (
          <View>
            {generating.map((docuStream) => (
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
                  <Text
                    style={{
                      fontSize: 14,
                      letterSpacing: 0.1,
                      color: "#0C6F75",
                    }}
                  >
                    {docuStream.description}
                  </Text>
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
          {!loading && (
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
                {ready.length}
              </Text>
            </View>
          )}
        </View>
        {loading && (
          <View>
            <DocuStreamSkeleton />
            <DocuStreamSkeleton />
          </View>
        )}
        {!loading && (
          <View>
            {ready.map((docuStream) => (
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
          {!loading && (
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
                {completed.length}
              </Text>
            </View>
          )}
        </View>
        {loading && (
          <View>
            <DocuStreamSkeleton />
            <DocuStreamSkeleton />
          </View>
        )}
      </View>
    </View>
  );
}
