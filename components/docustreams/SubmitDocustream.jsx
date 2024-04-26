import {
    View,
    Pressable,
    ScrollView,
    Dimensions,
} from 'react-native';
import {
    useState,
    useRef,
    useMemo,
    useCallback,
    useEffect,
} from 'react';
import Text from '../../components/SexyText';
import FontLoader from '../../components/FontLoader';
import {
    getDocustreamRecordings,
    removeDocustreamRecordings,
} from '../../utils/async-storage';
import { X } from 'phosphor-react-native';
import { router } from 'expo-router';
import { getMonth, makeTimeDisplay } from '../../utils/dates';
import {
    submitDocustreamAudio,
    getAppointmentTypes,
    updateDocustream,
} from '../../api/docuvet';
import { CHERRY, DEEPOCEAN, FORREST } from '../../constants/colors';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import ButtonSelectList from '../../components/ButtonSelectList';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';
import Loading from '../../components/Loading';
import {
    fetch as fetchNetInfo,
    useNetInfo,
} from '@react-native-community/netinfo';
import NoNetwork from '../NoNetwork';
import {
    Stethoscope,
    ArrowRight
} from 'phosphor-react-native';
import PatientSelectModal from '../../components/PatientSelectModal';
import PatientRow from '../../components/PatientRow';

async function submitDocustreamQuery() {
    const { isConnected } = await fetchNetInfo();

    if (isConnected) {
        const { appointment_types } = await getAppointmentTypes();
        return appointment_types;
    }

    return [];
}

export default function SubmitDocustream({ children, docustream, parentOnPress, afterSubmit, backdropOpacity }) {
    const [patientSelectVisible, setPatientSelectVisible] = useState(false);
    const [patient, setPatient] = useState(null);  
    const [isSubmitting, setIsSubmitting] = useState(false);
    const windowWidth = Dimensions.get('window').width;

    const queryClient = useQueryClient();

    const { isConnected } = useNetInfo();

    useEffect(() => {
        if (isConnected) {
            queryClient.invalidateQueries(['submitDocustreamQuery']);
        }
    }, [isConnected]);

    const { data: appointmentTypes, isLoading, refetch } = useQuery({
        queryKey: ['submitDocustreamQuery'],
        queryFn: submitDocustreamQuery,
    });

    const startDateTime = new Date(docustream?.start_time);
    const day = startDateTime.getDate();
    const month = getMonth(startDateTime.getMonth());

    const snapPoints = useMemo(() => ['60%', '75%', '93%'], []);
    const bottomSheetRef = useRef(null);

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={backdropOpacity} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);

    return (
        <FontLoader>
            <Pressable onPress={async () => {
                await parentOnPress();
                bottomSheetRef.current?.snapToIndex(2);
            }}>
                {children}
            </Pressable>
            <Portal>
                <BottomSheet
                    snapPoints={snapPoints}
                    ref={bottomSheetRef}
                    enablePanDownToClose={true}
                    index={-1}
                    backdropComponent={renderBackdrop}
                    handleIndicatorStyle={{
                        width: 75,
                        height: 4,
                        backgroundColor: 'rgba(0,0,0,0.17)',
                        borderRadius: 100,
                    }}
                    backgroundStyle={{
                        backgroundColor: '#F6F6F6',
                        borderTopLeftRadius: 28,
                        borderTopRightRadius: 28,
                    }}
                >
                    {isLoading && <Loading />}
                    {!isLoading && (
                        <View style={{
                            flex: 1,
                            paddingHorizontal: 20,
                            alignItems: !isConnected ? 'center' : undefined,
                        }}>
                            <View
                                style={{
                                    flexDirection: 'row',
                                    marginBottom: 24,
                                    marginTop: 8,
                                }}
                            >
                                <View style={{ flex: 1 }} />
                                <Text
                                    type='Medium'
                                    style={{
                                        flex: 4,
                                        letterSpacing: -0.3,
                                        fontSize: 16,
                                        textAlign: 'center',
                                    }}
                                >
                                    Submit DocuStream
                                </Text>
                                <Pressable
                                    style={{
                                        flex: 1,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                    onPress={() => bottomSheetRef.current?.close()}
                                >
                                    <X
                                        weight={'bold'}
                                        size={18}
                                        style={{
                                            marginRight: -36,
                                            marginBottom: -4,
                                            color: '#5B5A5B',
                                        }}
                                    />
                                </Pressable>
                            </View>
                            {
                                !isConnected ? <NoNetwork
                                    message={'You\'ll be able to submit your DocuStream once you\'re back online.'}
                                    onTryAgain={refetch}
                                /> : <ScrollView
                                    contentContainerStyle={{
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        paddingBottom: 48,
                                    }}
                                >
                                    <View
                                        style={{
                                            width: '100%',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Text
                                            type='Bold'
                                            style={{
                                                color: FORREST,
                                                width: '100%',
                                                textAlign: 'center',
                                                fontSize: 24,
                                                letterSpacing: -0.3,
                                            }}
                                        >
                                            What type of DocuStream is this?
                                        </Text>
                                        <Text
                                            type='Medium'
                                            style={{
                                                fontSize: 18,
                                                fontWeight: '500',
                                                color: '#413F40',
                                                marginTop: 8,
                                                marginBottom: 16,
                                            }}
                                        >
                                            {`${month.substring(0, 3)} ${day} `}
                                            <Text type='Medium' style={{ color: '#6D6C6D', fontWeight: '400' }}>
                                                started at
                                            </Text>
                                            {` ${makeTimeDisplay(new Date(startDateTime))} `}
                                        </Text>
                                        <Text
                                            type='Medium'
                                            style={{
                                                fontSize: 16,
                                                textAlign: 'center',
                                                opacity: 0.5,
                                                marginBottom: 18,
                                            }}
                                        >
                                            <Text
                                                type='Bold'
                                                style={{
                                                    fontSize: 16,
                                                }}
                                            >
                                                Note:{' '}
                                            </Text>
                                            You
                                            <Text
                                                type='Medium'
                                                style={{
                                                    fontSize: 16,
                                                    color: 'red',
                                                }}
                                            >
                                                {' '}
                                                cannot{' '}
                                            </Text>
                                            update your recordings after selecting an appointment type
                                        </Text>
                                        {!isLoading && <ButtonSelectList
                                            buttons={appointmentTypes.map(
                                                ({ id, title }) => ({
                                                    datum: id,
                                                    text: title,
                                                })
                                            )}
                                            onSelect={async (appointmentTypeId) => {
                                                setIsSubmitting(true);

                                                const allRecordingData = await getDocustreamRecordings();
                                                const uris = allRecordingData[docustream.id]?.map(({ uri }) => uri);

                                                if (!uris) {
                                                    router.push('/error');
                                                    router.setParams({
                                                        errorMessage: 'No URIs found',
                                                        referringPage: 'SubmitDocustream.jsx modal'
                                                    });
                                                    return;
                                                }

                                                await updateDocustream({
                                                    id: docustream.id,
                                                    appointment_type_id: appointmentTypeId,
                                                });
                                                await submitDocustreamAudio(
                                                    docustream.id,
                                                    uris
                                                );
                                                await removeDocustreamRecordings(docustream.id);

                                                Promise.all([
                                                    queryClient.invalidateQueries(['inProgressDocustreams']),
                                                    queryClient.invalidateQueries(['docustreams']),
                                                ]);

                                                if (afterSubmit) afterSubmit();

                                                bottomSheetRef.current?.close();
                                                router.push('(tabs)/docustreams');
                                                router.setParams({
                                                    scrollToTopOfPipeline: true
                                                });

                                                await queryClient.invalidateQueries({ queryKey: ['inProgressDocustreamsQuery'] });

                                                setIsSubmitting(false);
                                            }}
                                            style={{
                                                width: '100%',
                                            }}
                                            containerStyle={{
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                paddingBottom: 48,
                                            }}
                                            buttonStyle={{
                                                marginBottom: 8,
                                                paddingVertical: 16,
                                                borderRadius: 16,
                                            }}
                                            disabled={isSubmitting}
                                        />}
                                        <Text type="Medium" style={{
                                            fontSize: 16,
                                            color: FORREST,
                                            letterSpacing: -0.1,
                                        }}>Optionally, attach a patient before submitting</Text>
                                        <PatientSelectModal
                                            setPatient={(patient) => {
                                                setPatient(patient);
                                            }}
                                        >
                                            <View
                                                style={{
                                                    flexDirection: 'row',
                                                    width: '100%',  
                                                    padding: 16,
                                                    borderRadius: 12,
                                                    backgroundColor: 'rgba(0,0,0,0.07)',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    marginTop: 16
                                                }}
                                            >
                                                {patient ? <PatientRow
                                                    patient={patient}
                                                    showDivider={false}
                                                    customerText={windowWidth > 550 ? 'owned by ' : ''}
                                                    verticalPadding={0}
                                                    disabled={true}
                                                    style={{
                                                        flex: 1,
                                                        paddingRight: 8
                                                    }}
                                                /> : <View style={{
                                                    flex: 1,
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                }}>
                                                    <Stethoscope weight="bold" size={20} color="rgba(0,0,0,0.6)" />
                                                    <Text style={{
                                                        color: 'rgba(0,0,0,0.6)',
                                                        fontSize: 16,
                                                        marginLeft: 8
                                                    }}>Select Patient</Text>
                                                </View>}
                                                <ArrowRight size={20} color='rgba(0,0,0,0.6)' />
                                            </View>
                                        </PatientSelectModal>
                                        {patient && (
                                            <Pressable style={{ paddingVertical: 24, paddingHorizontal: 16 }} onPress={() => {
                                                setPatient(null);
                                            }}>
                                                <Text type="Medium" style={{ color: CHERRY, fontSize: 16 }}>
                                              Unselect {patient?.name}
                                                </Text>
                                            </Pressable>
                                        )}
                                    </View>
                                </ScrollView>
                            }
                        </View>
                    )}
                </BottomSheet>
            </Portal>
            <PortalHost name="submitDocustream" />
        </FontLoader>
    );
}
