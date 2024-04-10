import {
    View,
    Pressable,
    Alert
} from 'react-native';
import Text from '../../components/SexyText';
import {
    useMemo,
    useState
} from 'react';
import {
    Play,
    CloudArrowUp,
    TrashSimple
} from 'phosphor-react-native';
import {
    IN_PROGRESS,
    GENERATING,
    READY,
    COMPLETED
} from '../../constants/docustream-statuses';
import { SEAFOAM, FORREST } from '../../constants/colors';
import {
    removeDocustreamRecordings,
    setRecordDocustreamProps,
    setSubmitDocustreamProps
} from '../../utils/async-storage';
import {
    deleteDocustream,
    getDocustreams
} from '../../api/docuvet';
import { router } from 'expo-router'
import Helmet from '../../components/Helmet';
import SearchList from '../../components/SearchList';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import Button from '../../components/Button';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';
import {
    useQuery,
    useQueryClient,
    useMutation
} from "@tanstack/react-query";
import * as FileSystem from 'expo-file-system';
import FontLoader from '../../components/FontLoader';

function SkeletonList() {
    return (
        <View>
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
            <DocustreamSkeleton />
        </View>
    );
}

export default function YourDocustreams() {
    const [selectedDocustreamId, setSelectedDocustreamId] = useState(null);

    const queryClient = useQueryClient();

    const deleteDocustreamMutation = useMutation({
        mutationFn: (docustreamId) => deleteDocustream(docustreamId),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["docustreams"] });
        },
    });

    const { data, isLoading } = useQuery({
        queryKey: ["docustreams"],
        queryFn: async () => await getDocustreams(null, null, [IN_PROGRESS, GENERATING, READY, COMPLETED]),
    });

    const inProgressDocustreams = useMemo(
        () => {
            if (!data) return [];
            return data.docustreams.filter(docustream => docustream.status === IN_PROGRESS);
        },
        [data]
    );

    return (
      <FontLoader>
        <View
          style={{
            flex: 1,
            paddingTop: 64,
            paddingHorizontal: 16,
            flexDirection: "column",
          }}
        >
          <Helmet title="Your DocuStreams" />
          {isLoading ? (
            <SkeletonList />
          ) : (
            <SearchList
              data={inProgressDocustreams}
              renderDatum={(docustream) => {
                return (
                  <Pressable
                    key={docustream.id}
                    onPress={() => {
                      const newSelectedDocustreamId =
                        docustream.id === selectedDocustreamId
                          ? null
                          : docustream.id;
                      setSelectedDocustreamId(newSelectedDocustreamId);
                    }}
                  >
                    <DocustreamRow
                      id={docustream.id}
                      title={docustream.title}
                      startTime={docustream.start_time}
                      timeUploaded={docustream.time_uploaded}
                      length={docustream.length}
                      status={docustream.status}
                    />
                    {docustream.id === selectedDocustreamId && (
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          paddingVertical: 8,
                        }}
                      >
                        <View style={{ flex: 1, marginRight: 3 }}>
                          <Button
                            icon={<Play size={24} color="white" />}
                            text="Resume"
                            textColor="white"
                            textStyle={{
                              marginLeft: 8,
                              fontSize: 16,
                            }}
                            color={SEAFOAM}
                            onPress={async () => {
                              await setRecordDocustreamProps(docustream);
                              router.push("/recordDocustream");
                            }}
                          />
                        </View>
                        <View style={{ flex: 1, marginHorizontal: 3 }}>
                          <Button
                            icon={<CloudArrowUp size={24} color="white" />}
                            text="Submit"
                            textColor="white"
                            textStyle={{
                              marginLeft: 8,
                              fontSize: 16,
                            }}
                            color={FORREST}
                            onPress={async () => {
                              await setSubmitDocustreamProps(docustream);
                              router.push("/submitDocustream");
                            }}
                          />
                        </View>
                        <View style={{ flex: 1, marginLeft: 3 }}>
                          <Button
                            icon={<TrashSimple size={24} color="white" />}
                            text="Discard"
                            textColor="white"
                            textStyle={{
                              marginLeft: 8,
                              fontSize: 16,
                            }}
                            color="#5B5A5B"
                            onPress={async () => {
                              Alert.alert(
                                "Discard DocuStream",
                                `Are you sure you want to discard ${docustream.title}? You will not be able to recover any recordings.`,
                                [
                                  {
                                    text: "Nevermind",
                                    style: "cancel",
                                  },
                                  {
                                    text: "Yes, delete",
                                    onPress: async () => {
                                      const removedRecordingData =
                                        await removeDocustreamRecordings(
                                          docustream.id
                                        );
                                      for (const {
                                        uri,
                                      } of removedRecordingData) {
                                        await FileSystem.deleteAsync(uri);
                                      }
                                      await deleteDocustreamMutation.mutateAsync(
                                        docustream.id
                                      );
                                    },
                                  },
                                ]
                              );
                            }}
                          />
                        </View>
                      </View>
                    )}
                  </Pressable>
                );
              }}
              loading={isLoading}
              style={{ paddingBottom: 96 }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <Text>Title</Text>
                <Text>Length</Text>
              </View>
            </SearchList>
          )}
        </View>
      </FontLoader>
    );
}
