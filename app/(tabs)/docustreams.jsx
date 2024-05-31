import {
    fetch as fetchNetInfo,
    useNetInfo
} from '@react-native-community/netinfo';
import { useFocusEffect } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import _ from 'lodash';
import { Brain, FlagCheckered, SealCheck } from 'phosphor-react-native';
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Pressable, RefreshControl, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { getDocustreams } from '../../api/docuvet';
import DocustreamRow from '../../components/docustreams/DocustreamRow';
import DocustreamSkeleton from '../../components/docustreams/DocustreamSkeleton';
import FontLoader from '../../components/FontLoader';
import Helmet from '../../components/Helmet';
import NoNetwork from '../../components/NoNetwork';
import Text from '../../components/SexyText';
import {
    COMPLETED,
    GENERATING,
    READY,
} from '../../constants/docustream-statuses';
import { KEYBOARD_EXTRA_HEIGHT, KEYBOARD_OPEN_TIME } from '../../constants/helper';
import { setDocustreamDetails } from '../../utils/async-storage';

const PIPELINE_STATUSES = [
    GENERATING,
    READY,
    COMPLETED,
];

async function docustreamsPipelineQuery() {
    const { isConnected } = await fetchNetInfo();

    if (isConnected) {
        const docustreamsResponse = await getDocustreams(null, null, PIPELINE_STATUSES);

        if (docustreamsResponse) return docustreamsResponse;
    }

    return { docustreams: [] };
}

// TODO: implement pagination/infinite scroll/filtering by start_time
export default function Docustreams() {
    const [refreshing, setRefreshing] = useState(false);
    const { isConnected } = useNetInfo();

    const scrollViewRef = useRef(null);
    const intervalId = useRef(null);

    const queryClient = useQueryClient();

    const { data, isPending, isSuccess, refetch } = useQuery({
        queryKey: ['docustreamsPipelineQuery'],
        queryFn: docustreamsPipelineQuery
    });

    const docustreamsByStatus = useMemo(() => {
        const sorted = data?.docustreams || [];

        sorted.sort((a, b) => {
            const dateA = new Date(a.start_time);
            const dateB = new Date(b.start_time);
            return dateB - dateA;
        });

        const grouped = _.groupBy(sorted, 'status');

        PIPELINE_STATUSES.forEach((status) => {
            if (!grouped[status]) {
                grouped[status] = [];
            }
        });

        return grouped;
    }, [data, refreshing]);

    const refresh = async () => {
        setRefreshing(true);
        await queryClient.invalidateQueries({ queryKey: ['docustreamsPipelineQuery'] });
        setRefreshing(false);
    };

    useFocusEffect(
        useCallback(() => {
            if (isConnected) {
                // should only throw error for network error. see docuvet.js tryRequest
                refetch().catch(async () => await refetch());
                clearInterval(intervalId.current);
                intervalId.current = setInterval(refetch, 5000);
                return () => {
                    clearInterval(intervalId.current);
                };
            }
            return () => {
                clearInterval(intervalId.current);
            };
        }, [refetch, isConnected, intervalId.current])
    );

    const { scrollToTopOfPipeline } = useLocalSearchParams();
    useEffect(() => {
        if (scrollToTopOfPipeline) {
            if (scrollViewRef.current?.scrollTo !== undefined) {
                scrollViewRef.current?.scrollTo({ y: 0 });
            }
            router.setParams({
                scrollToTopOfPipeline: false,
            });
        }
    }, [scrollToTopOfPipeline]);

    return (
        <FontLoader>
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                }}
            >
                <Helmet title="Pipeline" />
                {!isConnected ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 52 }}>
                        <NoNetwork message="You’ll be able to load your pipeline once you're connected to a network." onTryAgain={refetch} />
                    </View>
                ) : <KeyboardAwareScrollView
                    keyboardOpeningTime={KEYBOARD_OPEN_TIME}
                    extraHeight={KEYBOARD_EXTRA_HEIGHT}
                    scrollForExtraHeightOnAndroid={true} 
                    enableOnAndroid={true}
                    ref={scrollViewRef}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={refresh} />
                    }
                    contentContainerStyle={{ paddingBottom: 148 }}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginVertical: 16,
                            paddingHorizontal: 16,
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Brain weight="bold" size={26} style={{ color: '#0C6F75' }} />
                            <Text
                                type="Black"
                                style={{
                                    fontSize: 22,
                                    letterSpacing: -0.3,
                                    marginLeft: 6,
                                    color: '#0C6F75',
                                }}
                            >
                                GENERATING
                            </Text>
                        </View>
                        {isSuccess && data && (
                            <View
                                style={{
                                    marginLeft: 6,
                                    height: 24,
                                    width: 24,
                                    backgroundColor: '#0C6F75',
                                    flexDirection: 'row',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    borderRadius: 100,
                                }}
                            >
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: 14,
                                        color: 'white',
                                    }}
                                >
                                    {docustreamsByStatus[GENERATING].length}
                                </Text>
                            </View>
                        )}
                    </View>
                    {isPending && (
                        <View style={{ paddingHorizontal: 16 }}>
                            <DocustreamSkeleton />
                            <DocustreamSkeleton />
                        </View>
                    )}
                    {isSuccess && data && (
                        docustreamsByStatus[GENERATING].map((docuStream) => (
                            <View key={docuStream.id} style={{ borderBottomWidth: 1, borderBottomColor: '#DBDBDB' }}>
                                <DocustreamRow
                                    id={docuStream.id}
                                    title={docuStream.title}
                                    startTime={docuStream.start_time}
                                    timeUploaded={docuStream.time_uploaded}
                                    length={docuStream.length}
                                    apptTypeTitle={docuStream.appointment_type.title}
                                    status={docuStream.status}
                                    alignRow={'start'}
                                />
                            </View>
                        ))
                    )}
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingTop: 24,
                            paddingBottom: 16,
                            paddingHorizontal: 16,
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <FlagCheckered
                                weight="bold"
                                size={26}
                                style={{ color: '#0E8F68' }}
                            />
                            <Text
                                type="Black"
                                style={{
                                    fontSize: 22,
                                    fontWeight: 'bold',
                                    letterSpacing: -0.3,
                                    marginLeft: 6,
                                    color: '#0E8F68',
                                }}
                            >
                                READY FOR REVIEW
                            </Text>
                        </View>
                        {isSuccess && data && (
                            <View
                                style={{
                                    marginLeft: 6,
                                    height: 24,
                                    width: 24,
                                    backgroundColor: '#0E8F68',
                                    flexDirection: 'row',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    borderRadius: 100,
                                }}
                            >
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: 14,
                                        color: 'white',
                                    }}
                                >
                                    {docustreamsByStatus[READY].length}
                                </Text>
                            </View>
                        )}
                    </View>
                    {isPending && (
                        <View style={{ paddingHorizontal: 16 }}>
                            <DocustreamSkeleton />
                            <DocustreamSkeleton />
                        </View>
                    )}
                    {isSuccess && data && (
                        <View>
                            {docustreamsByStatus[READY].map((docuStream) => (
                                <Pressable
                                    style={{ borderBottomWidth: 1, borderBottomColor: '#DBDBDB' }}
                                    key={docuStream.id}
                                    onPress={() => {
                                        setDocustreamDetails(docuStream).then(() => {
                                            router.push('../docustreamDetails');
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
                                        alignRow={'start'}
                                    />
                                </Pressable>
                            ))}
                        </View>
                    )}
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingTop: 24,
                            paddingBottom: 16,
                            paddingHorizontal: 16,
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <SealCheck weight="bold" size={26} style={{ color: '#4DAE2A' }} />
                            <Text
                                type="Black"
                                style={{
                                    fontSize: 22,
                                    fontWeight: 'bold',
                                    letterSpacing: -0.3,
                                    marginLeft: 6,
                                    color: '#4DAE2A',
                                }}
                            >
                                MARKED COMPLETE
                            </Text>
                        </View>
                        {isSuccess && data && (
                            <View
                                style={{
                                    marginLeft: 6,
                                    height: 24,
                                    width: 24,
                                    backgroundColor: '#4DAE2A',
                                    flexDirection: 'row',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    borderRadius: 100,
                                }}
                            >
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: 14,
                                        color: 'white',
                                    }}
                                >
                                    {docustreamsByStatus[COMPLETED].length}
                                </Text>
                            </View>
                        )}
                    </View>
                    {isPending && (
                        <View style={{ paddingHorizontal: 16 }}>
                            <DocustreamSkeleton />
                            <DocustreamSkeleton />
                        </View>
                    )}
                    {isSuccess && data && (
                        <View>
                            {docustreamsByStatus[COMPLETED].map((docuStream) => (
                                <Pressable
                                    style={{ borderBottomWidth: 1, borderBottomColor: '#DBDBDB' }}
                                    key={docuStream.id}
                                    onPress={() => {
                                        setDocustreamDetails(docuStream).then(() => {
                                            router.push('../docustreamDetails');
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
                                        alignRow={'start'}
                                    />
                                </Pressable>
                            ))}
                        </View>
                    )}
                </KeyboardAwareScrollView>}
            </View>
        </FontLoader>
    );
}
