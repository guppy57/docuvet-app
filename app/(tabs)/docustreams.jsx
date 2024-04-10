import _ from "lodash";
import { router } from "expo-router";
import { View, Pressable, ScrollView, RefreshControl } from "react-native";
import Text from "../../components/SexyText";
import FontLoader from "../../components/FontLoader";
import { useState, useMemo, useCallback, useEffect } from "react";
import Helmet from "../../components/Helmet";
import { Brain, FlagCheckered, SealCheck } from "phosphor-react-native";
import { getDocustreams } from "../../api/docuvet";
import DocustreamSkeleton from "../../components/docustreams/DocustreamSkeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import DocustreamRow from "../../components/docustreams/DocustreamRow";
import { setDocustreamDetails } from "../../utils/async-storage";
import {
  GENERATING,
  READY,
  COMPLETED,
  IN_PROGRESS,
} from "../../constants/docustream-statuses";

// TODO: implement pagination/infinite scroll/filtering by start_time
export default function Docustreams() {
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, isSuccess, refetch } = useQuery({
    queryKey: ["docustreams"],
    queryFn: async () =>
      await getDocustreams(null, null, [
        GENERATING,
        READY,
        COMPLETED,
        IN_PROGRESS,
      ]),
  });

  const docustreamsByStatus = useMemo(() => {
    const sorted = _.sortBy(data?.docustreams || [], "start_time").reverse();
    return _.groupBy(sorted || [], "status");
  }, [data, refreshing]);

  const onRefresh = () => {
    setRefreshing(true);
    queryClient.invalidateQueries({ queryKey: ["docustreams"] }).then(() => {
      setRefreshing(false);
    });
  };

  useEffect(() => {
    const intervalId = setInterval(refetch, 15000);
    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return (
    <FontLoader>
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
          }}
        >
          <Helmet title="Pipeline" />
        </View>
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* {isSuccess && data && (
          <View>
            {data.docustreams.map((docuStream) => (
              <Pressable
                key={docuStream.id}
                onPress={() => {
                  setDocustreamDetails(docuStream).then(() => {
                    router.push("../docustreamDetails");
                  });
                }}
              >
                <DocustreamRow
                  id={docuStream.id}
                  key={docuStream.id}
                  title={docuStream.title}
                  startTime={docuStream.start_time}
                  timeUploaded={docuStream.time_uploaded}
                  length={docuStream.length}
                  apptTypeTitle={docuStream.appointment_type.title}
                  status={docuStream.status}
                />
              </Pressable>
            ))}
          </View>
        )} */}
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
                  type="Black"
                  style={{
                    fontSize: 22,
                    letterSpacing: -0.3,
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
                    height: 24,
                    width: 24,
                    backgroundColor: "#0C6F75",
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 100,
                  }}
                >
                  <Text
                    type="Bold"
                    style={{
                      fontSize: 14,
                      color: "white",
                    }}
                  >
                    {docustreamsByStatus[GENERATING].length}
                  </Text>
                </View>
              )}
            </View>
            {isLoading && (
              <View>
                <DocustreamSkeleton />
                <DocustreamSkeleton />
              </View>
            )}
            {isSuccess && data && (
              <View>
                {docustreamsByStatus[GENERATING].map((docuStream) => (
                  <DocustreamRow
                    id={docuStream.id}
                    key={docuStream.id}
                    title={docuStream.title}
                    startTime={docuStream.start_time}
                    timeUploaded={docuStream.time_uploaded}
                    length={docuStream.length}
                    apptTypeTitle={docuStream.appointment_type.title}
                    status={docuStream.status}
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
                  type="Black"
                  style={{
                    fontSize: 22,
                    fontWeight: "bold",
                    letterSpacing: -0.3,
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
                    height: 24,
                    width: 24,
                    backgroundColor: "#0E8F68",
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 100,
                  }}
                >
                  <Text
                    type="Bold"
                    style={{
                      fontSize: 14,
                      color: "white",
                    }}
                  >
                    {docustreamsByStatus[READY].length}
                  </Text>
                </View>
              )}
            </View>
            {isLoading && (
              <View>
                <DocustreamSkeleton />
                <DocustreamSkeleton />
              </View>
            )}
            {isSuccess && data && (
              <View>
                {docustreamsByStatus[READY].map((docuStream) => (
                  <Pressable
                    key={docuStream.id}
                    onPress={() => {
                      setDocustreamDetails(docuStream).then(() => {
                        router.push("../docustreamDetails");
                      });
                    }}
                  >
                    <DocustreamRow
                      id={docuStream.id}
                      title={docuStream.title}
                      startTime={docuStream.start_time}
                      timeUploaded={docuStream.time_uploaded}
                      length={docuStream.length}
                      apptTypeTitle={docuStream.appointment_type.title}
                      status={docuStream.status}
                    />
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
              marginBottom: 64,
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
                <SealCheck
                  weight="bold"
                  size={26}
                  style={{ color: "#4DAE2A" }}
                />
                <Text
                  type="Black"
                  style={{
                    fontSize: 22,
                    fontWeight: "bold",
                    letterSpacing: -0.3,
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
                    height: 24,
                    width: 24,
                    backgroundColor: "#4DAE2A",
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 100,
                  }}
                >
                  <Text
                    type="Bold"
                    style={{
                      fontSize: 14,
                      color: "white",
                    }}
                  >
                    {docustreamsByStatus[COMPLETED].length}
                  </Text>
                </View>
              )}
            </View>
            {isLoading && (
              <View>
                <DocustreamSkeleton />
                <DocustreamSkeleton />
              </View>
            )}
            {isSuccess && data && (
              <View>
                {docustreamsByStatus[COMPLETED].map((docuStream) => (
                  <Pressable
                    key={docuStream.id}
                    onPress={() => {
                      setDocustreamDetails(docuStream).then(() => {
                        router.push("../docustreamDetails");
                      });
                    }}
                  >
                    <DocustreamRow
                      id={docuStream.id}
                      title={docuStream.title}
                      startTime={docuStream.start_time}
                      timeUploaded={docuStream.time_uploaded}
                      length={docuStream.length}
                      apptTypeTitle={docuStream.appointment_type.title}
                      status={docuStream.status}
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </FontLoader>
  );
}
