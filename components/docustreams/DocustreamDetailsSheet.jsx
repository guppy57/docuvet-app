// TODO: Implement a Skeleton for the loading state

import { router } from 'expo-router';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
    View,
    Image,
    Pressable,
    Alert,
    ActivityIndicator,
    ScrollView,
    Dimensions,
} from 'react-native';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowRight,
    TrashSimple,
    PencilSimpleLine,
    SealCheck,
    ArrowLineLeft,
    SealQuestion,
    CaretLeft,
} from 'phosphor-react-native';
import { FORREST, MEDICAL_BLUE } from '../../constants/colors';
import { SPECIES } from '../../constants/species';
import { getDocustreamDetails } from '../../utils/async-storage';
import {
    getDocuStreamById,
    deleteDocustream,
    updateDocustream,
    archiveDocustream,
} from '../../api/docuvet';
import { getMonth, makeTimeDisplay, getDay } from '../../utils/dates';
import { createIconImage } from '../../utils/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRefresh } from '../../hooks/use-refresh';
import { READY, COMPLETED } from '../../constants/docustream-statuses';
import CalendarIcon from '../CalendarIcon';
import SectionedInfoCard from '../SectionedCard';
import SingleDocustreamSkeleton from '../docustreams/SingleDocustreamSkeleton';
import AudioFileManager from '../docustreams/AudioFileManager';
import EditDocuStream from '../docustreams/EditDocustream';
import { Portal, PortalHost } from '@gorhom/portal';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';


export default function DocustreamDetailsSheet({ isOpen, closeOpen, docustream }) {
    const [provider, setProvider] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [deletingText, setDeletingText] = useState('Deleting...');
    const [updating, setUpdating] = useState(false);
    const queryClient = useQueryClient();
    const windowHeight = Dimensions.get('window').height;

    const shadowStyle = {
        shadowColor: 'white',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.45,
        shadowRadius: 4.65,
        elevation: 7,
    };

    const deleteMutation = useMutation({
        mutationFn: async () => {
            return await deleteDocustream(docustream.id);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['docustreamsPipelineQuery'] });
            router.replace('docustreams');
        },
    });

    const archiveMutation = useMutation({
        mutationFn: async () => {
            return await archiveDocustream(docustream.id);
        },
        onSuccess: async (data) => {
            await queryClient.invalidateQueries({ queryKey: ['docustreamsPipelineQuery'] });
            router.replace('docustreams');
        },
    });

    const updateStatusMutation = useMutation({
        mutationFn: async (status) => {
            return await updateDocustream({
                id: docustream.id,
                status,
            });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['docustreamsPipelineQuery'] });
            router.replace('docustreams');
        },
    });

    useEffect(() => {
        // const fetchDocustream = async () => {
        //     const docustream = await getDocustreamDetails();
        //     setDocustream(docustream);

        //     // this is kinda dumb, I am fetching the docustream AND the provider
        //     // but we already have the docustream details in the async storage
        //     // so we technically only really need to fetch the provider, will fix later
        //     // const data = await getDocuStreamById(docustream.id);
        //     // setProvider(data.provider);
        // };

        if (isOpen) {
            handleOpenPress();
            //fetchDocustream();
        } else {
            closeOpen();
            handleClosePress();
        }
    }, [getDocustreamDetails, isOpen]);

    const calculateFontSize = () => {
        if (!docustream) return 36;
        if (docustream.title.length < 15) return 36;
        else if (docustream.title.length > 15 && docustream.title.length < 25)
            return 28;
        else if (docustream.title.length > 25 && docustream.title.length < 35)
            return 24;
        else return 20;
    };

    const bottomSheetRef = useRef(null);

    const handleOpenPress = () => {
        bottomSheetRef.current?.snapToIndex(0);
    };

    const handleClosePress = () => {
        bottomSheetRef.current?.close(); 
    };

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.7} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);

    return (
        <FontLoader>
            <Portal>
                <BottomSheet
                    snapPoints={['95%']}
                    ref={bottomSheetRef}
                    enablePanDownToClose={true}
                    index={-1}
                    onClose={() => {
                        closeOpen();
                    }}
                    backdropComponent={renderBackdrop}
                    backgroundStyle={{
                        backgroundColor: '#F6F6F6',
                        borderTopLeftRadius: 28,
                        borderTopRightRadius: 28,
                    }}
                >
                    <LinearGradient
                        colors={[FORREST, MEDICAL_BLUE]}
                        style={{
                            flex: 1,
                            flexDirection: 'column',
                        }}
                    >
                        <View
                            style={{
                                flexDirection: 'row',
                                alignContent: 'center',
                                justifyContent: 'start',
                            }}
                        >
                            <Pressable
                                style={{
                                    paddingTop: 32,
                                    paddingHorizontal: 20,
                                    paddingBottom: 12,
                                }}
                                onPress={() => router.back()}
                            >
                                <CaretLeft weight="bold" size={24} color="rgba(255,255,255,0.5)" />
                            </Pressable>
                        </View>
                        {(!docustream || !provider) && (
                            <View style={{ paddingHorizontal: 20 }}>
                                <SingleDocustreamSkeleton />
                            </View>
                        )}
                        {docustream && provider && (
                            <ScrollView
                                key={docustream.id}
                                style={{
                                    flexDirection: 'column',
                                    paddingTop: 12,
                                }}
                                contentContainerStyle={{
                                    paddingBottom: 170,
                                    paddingHorizontal: 20,
                                }}
                            >
                                <Text
                                    type="Bold"
                                    style={{
                                        fontSize: calculateFontSize(),
                                        color: 'white',
                                        letterSpacing: -0.5,
                                    }}
                                >
                                    {docustream.title}
                                </Text>
                                <View
                                    style={{
                                        marginTop: 0,
                                        flexDirection: 'row',
                                        alignItems: 'baseline',
                                        justifyContent: 'start',
                                        flexWrap: 'wrap',
                                    }}
                                >
                                    <Text
                                        style={{
                                            letterSpacing: -0.5,
                                            fontSize: 18,
                                            color: '#DDDDDD',
                                        }}
                                    >
                for{' '}
                                    </Text>
                                    <Text
                                        type="Medium"
                                        style={{
                                            fontSize: 18,
                                            color: 'white',
                                            marginTop: 8,
                                            letterSpacing: -0.3,
                                        }}
                                    >
                                        {docustream.appointment_type.title}{' '}
                                    </Text>
                                    {/* <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginTop: 6
                                }}
                            >
                                <Text
                                    style={{
                                        fontSize: 18,
                                        color: '#DDDDDD',
                                    }}
                                >
                  by
                                </Text>
                                <Image
                                    source={{ uri: provider.profilePicture }}
                                    style={{
                                        width: 24,
                                        height: 24,
                                        marginLeft: 5,
                                        marginRight: 4,
                                        borderRadius: 100,
                                    }}
                                />
                                <Text
                                    type="Medium"
                                    style={{
                                        fontSize: 18,
                                        color: 'white',
                                        letterSpacing: -0.3,
                                    }}
                                >
                                    {provider.prefix == 'Dr.' ? 'Dr. ' : ''}
                                    {provider.firstName + ' ' + provider.lastName}
                                </Text>
                            </View> */}
                                </View>
                                <SectionedInfoCard style={{ marginBottom: 12, marginTop: 24 }}>
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <CalendarIcon month={'Mar'} date={28} />
                                        <View style={{ marginLeft: 12 }}>
                                            <Text
                                                type="Medium"
                                                style={{
                                                    color: 'rgba(255, 255, 255, 0.77)',
                                                    fontSize: 16,
                                                    marginBottom: 4,
                                                    letterSpacing: -0.3,
                                                }}
                                            >
                                                {`${getDay(
                                                    new Date(docustream.start_time).getDay()
                                                )}, ${getMonth(
                                                    new Date(docustream.start_time).getMonth()
                                                )} ${new Date(docustream.start_time).getDate()} `}
                                            </Text>
                                            <Text
                                                type="Medium"
                                                style={{
                                                    fontSize: 16,
                                                    color: 'white',
                                                    letterSpacing: -0.5,
                                                }}
                                            >
                                                {makeTimeDisplay(new Date(docustream.start_time))}{' '}
                                                <Text style={{ color: '#DDDDDD' }}>→</Text>{' '}
                                                {makeTimeDisplay(new Date(docustream.time_uploaded))}
                                            </Text>
                                        </View>
                                    </View>
                                    {docustream.patient ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            {createIconImage(
                                                `patients/${docustream.patient.species.name.toLowerCase()}/${docustream.patient.species.name.toLowerCase()}_${docustream.patient.icon_int}.svg`,
                                                {
                                                    width: 52,
                                                    height: 52,
                                                    marginRight: 12,
                                                }
                                            )}
                                            <View>
                                                <Text
                                                    type="Medium"
                                                    style={{
                                                        color: 'rgba(255, 255, 255, 0.77)',
                                                        fontSize: 16,
                                                        marginBottom: 4,
                                                        letterSpacing: -0.3,
                                                    }}
                                                >
                      Attached patient
                                                </Text>
                                                <Text type="Bold" style={{ color: 'white', fontSize: 20 }}>
                                                    {docustream.patient.name}{' '}
                                                    <Text style={{ color: '#DDDDDD' }}>as </Text>
                                                    {`${docustream.patient.species.name
                                                        .substring(0, 1)
                                                        .toUpperCase()}${docustream.patient.species.name.substring(
                                                        1
                                                    )}`}
                                                </Text>
                                            </View>
                                        </View>
                                    ) : (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            {!SPECIES.includes(
                                                docustream.inferred_patient_species.toLowerCase()
                                            ) ? (
                                                    <View
                                                        style={{
                                                            width: 52,
                                                            height: 52,
                                                            marginRight: 12,
                                                            backgroundColor: 'rgba(255,255,255,0.6)',
                                                            borderRadius: 100,
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <SealQuestion size={36} weight="bold" color="white" />
                                                    </View>
                                                ) : (
                                                    createIconImage(
                                                        `patients/${docustream.inferred_patient_species.toLowerCase()}/${docustream.inferred_patient_species.toLowerCase()}_2.svg`,
                                                        {
                                                            width: 52,
                                                            height: 52,
                                                            marginRight: 12,
                                                        }
                                                    )
                                                )}
                                            <View>
                                                <Text
                                                    type="Medium"
                                                    style={{
                                                        color: 'rgba(255, 255, 255, 0.77)',
                                                        fontSize: 16,
                                                        marginBottom: 4,
                                                        letterSpacing: -0.3,
                                                    }}
                                                >
                      Inferred patient
                                                </Text>
                                                <Text type="Bold" style={{ color: 'white', fontSize: 20 }}>
                                                    {docustream.inferred_patient_name}{' '}
                                                    <Text style={{ color: '#DDDDDD' }}>as </Text>
                                                    {`${docustream.inferred_patient_species
                                                        .substring(0, 1)
                                                        .toUpperCase()}${docustream.inferred_patient_species.substring(
                                                        1
                                                    )}`}
                                                </Text>
                                            </View>
                                        </View>
                                    )}
                                </SectionedInfoCard>
                                <View style={{ marginBottom: 12 }}>
                                    <AudioFileManager
                                        docustreamId={docustream.id}
                                        patientName={
                                            docustream.patient ? docustream.patient.name : docustream.inferred_patient_name
                                        }
                                        length={docustream.length}
                                        isCurrentlyDeleted={docustream.is_audio_deleted}
                                    />
                                </View>
                                <SectionedInfoCard style={{ marginBottom: 12 }}>
                                    <Pressable
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            paddingVertical: 3,
                                        }}
                                        onPress={() => {
                                            router.push('docustreamTranscript');
                                            router.setParams({ docustreamId: docustream.id });
                                        }}
                                    >
                                        <Text
                                            type="Medium"
                                            style={{
                                                fontSize: 16,
                                                color: 'white',
                                                letterSpacing: -0.3,
                                            }}
                                        >
                  View transcript
                                        </Text>
                                        <ArrowRight size={18} color="white" />
                                    </Pressable>
                                    <Pressable
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            paddingVertical: 3,
                                        }}
                                        onPress={() => {
                                            router.push('docustreamNotes');
                                            router.setParams({ docustreamId: docustream.id });
                                        }}
                                    >
                                        <Text
                                            type="Medium"
                                            style={{
                                                fontSize: 16,
                                                color: 'white',
                                                letterSpacing: -0.3,
                                            }}
                                        >
                  View AI-powered notes
                                        </Text>
                                        <ArrowRight size={18} color="white" />
                                    </Pressable>
                                    <Pressable
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            paddingVertical: 3,
                                        }}
                                        onPress={() => {
                                            router.push('docustreamEmail');
                                            router.setParams({ docustreamId: docustream.id });
                                        }}
                                    >
                                        <Text
                                            type="Medium"
                                            style={{
                                                fontSize: 16,
                                                color: 'white',
                                                letterSpacing: -0.3,
                                            }}
                                        >
                  View client-facing email
                                        </Text>
                                        <ArrowRight size={18} color="white" />
                                    </Pressable>
                                </SectionedInfoCard>
                                <SectionedInfoCard>
                                    <EditDocuStream>
                                        <View
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                paddingVertical: 1,
                                            }}
                                        >
                                            <Text
                                                type="Bold"
                                                style={{
                                                    fontSize: 16,
                                                    color: 'white',
                                                    letterSpacing: -0.3,
                                                }}
                                            >
                  Edit this Docustream
                                            </Text>
                                            <PencilSimpleLine weight="bold" size={20} color="white" />
                                        </View>
                                    </EditDocuStream>
                                    <Pressable
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            paddingVertical: 1,
                                        }}
                                        onPress={() => {
                                            Alert.alert(
                                                'Archive or delete?',
                                                'Archiving will remove it from your Pipeline view and allow you to restore it at any point. Deleting will remove all data for this docustream from your clinic and isunrecoverable.',
                                                [
                                                    {
                                                        text: 'Nevermind',
                                                        style: 'cancel',
                                                    },
                                                    {
                                                        text: 'Delete',
                                                        onPress: () => {
                                                            setDeletingText('Deleting...');
                                                            setDeleting(true);
                                                            deleteMutation.mutateAsync();
                                                        },
                                                    },
                                                    {
                                                        text: 'Archive',
                                                        onPress: () => {
                                                            setDeletingText('Archiving...');
                                                            setDeleting(true);
                                                            archiveMutation.mutateAsync();
                                                        },
                                                    },
                                                ]
                                            );
                                        }}
                                    >
                                        <Text
                                            type="Bold"
                                            style={{
                                                fontSize: 16,
                                                color: 'white',
                                                letterSpacing: -0.3,
                                            }}
                                        >
                  Delete this Docustream
                                        </Text>
                                        <TrashSimple weight="bold" size={20} color="white" />
                                    </Pressable>
                                </SectionedInfoCard>
                            </ScrollView>
                        )}
                        <LinearGradient colors={['rgba(10, 222, 218, 0)','rgba(10, 222, 218, 1)']} style={{ backgroundColor: 'transparent', position: 'absolute',
                            bottom: 0,
                            right: 0,
                            left: 0,
                            paddingBottom: windowHeight ? 28 : 42,
                            paddingHorizontal: 20,
                            paddingTop: 48,
                        }}>
                            {docustream &&
          provider &&
          !deleting && !updating &&
          docustream.status === 'Ready' && (
                                <Pressable
                                    style={{
                                        flex: 1,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        paddingHorizontal: 24,
                                        paddingVertical: 21,
                                        backgroundColor: 'white',
                                        color: 'black',                                
                                        width: '100%',
                                        borderRadius: 300,
                                        ...shadowStyle,
                                    }}
                                    onPress={async () => {
                                        setUpdating(true);
                                        setDeletingText('Updating...');
                                        await updateStatusMutation.mutateAsync(COMPLETED);
                                    }}
                                >
                                    <SealCheck
                                        weight={'bold'}
                                        size={22}
                                        color="rgba(52, 51, 48, 0.79)"
                                    />
                                    <Text
                                        type="Bold"
                                        style={{
                                            fontSize: 17,
                                            marginLeft: 8,
                                            letterSpacing: -0.4,
                                            color: '#333333',
                                        }}
                                    >
                Mark this DocuStream complete
                                    </Text>
                                </Pressable>
                            )}
                            {docustream &&
          provider &&
          !deleting && !updating &&
          docustream.status === 'Completed' && (
                                <Pressable
                                    style={{
                                        flex: 1,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        paddingHorizontal: 24,
                                        paddingVertical: 21,
                                        backgroundColor: 'white',
                                        color: 'black',
                                        borderRadius: 300,
                                        ...shadowStyle,
                                    }}
                                    onPress={async () => {
                                        setUpdating(true);
                                        setDeletingText('Updating...');
                                        await updateStatusMutation.mutateAsync(READY);
                                    }}
                                >
                                    <ArrowLineLeft
                                        weight={'bold'}
                                        size={22}
                                        color="rgba(52, 51, 48, 0.79)"
                                    />
                                    <Text
                                        type="Bold"
                                        style={{
                                            fontSize: 17,
                                            marginLeft: 8,
                                            letterSpacing: -0.4,
                                            color: '#333333',
                                        }}
                                    >
                Move back to Review
                                    </Text>
                                </Pressable>
                            )}
                            {docustream && provider && (deleting || updating) && (
                                <View
                                    style={{
                                        flex: 1,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        paddingHorizontal: 24,
                                        paddingVertical: 21,
                                        backgroundColor: 'white',
                                        color: 'black',
                                        borderRadius: 300,
                                        ...shadowStyle,
                                    }}
                                >
                                    <ActivityIndicator style="small" color={FORREST} />
                                    <Text
                                        type="Bold"
                                        style={{
                                            fontSize: 17,
                                            marginLeft: 8,
                                            letterSpacing: -0.4,
                                            color: '#333333',
                                        }}
                                    >
                                        {deletingText}
                                    </Text>
                                </View>
                            )}
                        </LinearGradient>
                    </LinearGradient>
                </BottomSheet>
            </Portal>
            <PortalHost name="docustreamDetails" />
        </FontLoader>
    );
}
