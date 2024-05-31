import {
    View,
    Pressable,
    ActivityIndicator,
    Dimensions,
    TouchableWithoutFeedback,
    Keyboard,
} from 'react-native';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import { useState, useEffect, useRef, useCallback } from 'react';
import FormInput from '../form/FormInput';
import { UploadSimple } from 'phosphor-react-native';
import { getDocustreamDetails } from '../../utils/async-storage';
import { FORREST, CHERRY } from '../../constants/colors';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDocustream } from '../../api/docuvet';
import { setDocustreamDetails } from '../../utils/async-storage';
import PatientSelectModal from '../PatientSelectModal';
import PatientRow from '../PatientRow';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';
import { Stethoscope, ArrowRight } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';

export default function EditDocuStream({ children, parentOnSuccess }) {
    const [docustream, setDocustream] = useState(null);
    const [title, setTitle] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [invalidInputs, setInvalidInputs] = useState(new Set());
    const queryClient = useQueryClient();
    const windowHeight = Dimensions.get('window').height;
    const bottomSheetRef = useRef(null);

    const { mutateAsync, isPending } = useMutation({
        mutationFn: async () =>
            await updateDocustream({
                id: docustream.id,
                title,
                patient_id: selectedPatient?.id,
                is_updating_patient: true,
            }),
        onSuccess: async (data) => {
            await setDocustreamDetails(data?.docustream);

            queryClient.invalidateQueries({
                queryKey: ['docustreamsPipelineQuery'],
            });

            if (parentOnSuccess) await parentOnSuccess();
            bottomSheetRef.current?.close();
        },
    });

    useEffect(() => {
        getDocustreamDetails().then((docustream) => {
            if (!docustream) {
                return;
            }

            if (docustream.patient_id !== null) {
                setSelectedPatient(docustream.patient);
            }

            setDocustream(docustream);
            setTitle(docustream.title);
        });
    }, []);

    const handleOpenPress = () => {
        bottomSheetRef.current?.snapToIndex(0);
    };

    const renderBackdrop = useCallback(
        (props) => (
            <BottomSheetBackdrop
                opacity={0.7}
                appearsOnIndex={0}
                disappearsOnIndex={-1}
                {...props}
            />
        ),
        [],
    );

    const getDisabled = () => {
        if (!docustream) return true;

        return (
            invalidInputs.size > 0 ||
			isPending ||
			(title === docustream?.title &&
				selectedPatient === docustream?.patient)
        );
    };

    return (
        <FontLoader>
            <Pressable onPress={async () => {
                await Haptics.selectionAsync();
                handleOpenPress();
            }}>{children}</Pressable>
            <Portal>
                <BottomSheet
                    snapPoints={['80%']}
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
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View
                            style={{
                                flex: 1,
                                flexDirection: 'column',
                                paddingHorizontal: 20,
                            }}
                        >
                            <View>
                                <View
                                    style={{
                                        marginTop: 16,
                                        marginBottom: 32,
                                        flexDirection: 'row',
                                    }}
                                >
                                    <Pressable
                                        style={{
                                            flex: 1,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                        onPress={async () => {
                                            await Haptics.selectionAsync();
                                            bottomSheetRef.current?.close();
                                        }}
                                    >
                                        <Text
                                            style={{
                                                fontSize: 16,
                                                color: 'rgba(0,0,0,0.6)',
                                            }}
                                        >
											Cancel
                                        </Text>
                                    </Pressable>
                                    <Text
                                        type="Medium"
                                        style={{
                                            flex: 4,
                                            textAlign: 'center',
                                            fontSize: 18,
                                            color: 'black',
                                            letterSpacing: -0.3,
                                        }}
                                    >
										Edit Docustream
                                    </Text>
                                    <View style={{ flex: 1 }} />
                                </View>
                                <Text
                                    style={{
                                        fontSize: 16,
                                        letterSpacing: -0.2,
                                        marginBottom: 12,
                                        color: 'rgba(0,0,0,0.7)',
                                    }}
                                >
									Title
                                </Text>
                                <FormInput
                                    value={title}
                                    onChange={(text) => {
                                        setTitle(text);
                                    }}
                                    validate={(text) => text?.length > 0}
                                    setInvalidInputs={setInvalidInputs}
                                    placeholder="Title"
                                    placeholderColor="#838388"
                                    textColor="black"
                                    height={48}
                                />
                                <Text
                                    style={{
                                        fontSize: 16,
                                        letterSpacing: -0.2,
                                        marginBottom: 12,
                                        marginTop: 20,
                                        color: 'rgba(0,0,0,0.7)',
                                    }}
                                >
									Attached patient (optional)
                                </Text>
                                <PatientSelectModal
                                    setPatient={setSelectedPatient}
                                >
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            width: '100%',
                                            paddingHorizontal: 12,
                                            paddingVertical: 13,
                                            borderRadius: 8,
                                            backgroundColor: 'rgba(0,0,0,0.04)',
                                            borderColor: 'rgba(0,0,0,0.08)',
                                            borderWidth: 1,
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                        }}
                                    >
                                        {selectedPatient ? (
                                            <PatientRow
                                                patient={selectedPatient}
                                                showDivider={false}
                                                customerText={
                                                    selectedPatient > 550
                                                        ? 'owned by '
                                                        : ''
                                                }
                                                verticalPadding={0}
                                                disabled={true}
                                                style={{
                                                    flex: 1,
                                                    paddingRight: 8,
                                                }}
                                            />
                                        ) : (
                                            <View
                                                style={{
                                                    flex: 1,
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <Stethoscope
                                                    weight="bold"
                                                    size={20}
                                                    color="rgba(0,0,0,0.6)"
                                                />
                                                <Text
                                                    style={{
                                                        color: 'rgba(0,0,0,0.6)',
                                                        fontSize: 16,
                                                        marginLeft: 8,
                                                    }}
                                                >
													Attach a patient
                                                </Text>
                                            </View>
                                        )}
                                        <ArrowRight
                                            size={20}
                                            color="rgba(0,0,0,0.6)"
                                        />
                                    </View>
                                </PatientSelectModal>
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    {selectedPatient && (
                                        <Pressable
                                            style={{
                                                paddingVertical: 24,
                                                paddingHorizontal: 16,
                                            }}
                                            onPress={async () => {
                                                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                                setSelectedPatient(null);
                                            }}
                                        >
                                            <Text
                                                type="Medium"
                                                style={{
                                                    color: CHERRY,
                                                    fontSize: 16,
                                                    letterSpacing: -0.3,
                                                }}
                                            >
												Unselect {selectedPatient?.name}
                                            </Text>
                                        </Pressable>
                                    )}
                                </View>
                            </View>
                            <Pressable
                                disabled={getDisabled()}
                                onPress={async () => {
                                    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                    await mutateAsync();
                                }}
                                style={{
                                    flex: 1,
                                    paddingHorizontal: 24,
                                    paddingVertical: 21,
                                    backgroundColor: FORREST,
                                    opacity: getDisabled() ? 0.6 : 1,
                                    position: 'absolute',
                                    bottom: windowHeight < 900 ? 28 : 42,
                                    left: 20,
                                    right: 20,
                                    borderRadius: 300,
                                }}
                            >
                                {!isPending ? (
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <UploadSimple
                                            weight={'bold'}
                                            size={22}
                                            color="rgba(255,255,255,0.9)"
                                        />
                                        <Text
                                            type="Bold"
                                            style={{
                                                fontSize: 17,
                                                marginLeft: 8,
                                                letterSpacing: -0.4,
                                                color: 'white',
                                            }}
                                        >
											Update Docustream
                                        </Text>
                                    </View>
                                ) : (
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <ActivityIndicator
                                            style="small"
                                            color="white"
                                        />
                                        <Text
                                            type="Bold"
                                            style={{
                                                fontSize: 17,
                                                marginLeft: 8,
                                                letterSpacing: -0.4,
                                                color: 'white',
                                            }}
                                        >
											Updating...
                                        </Text>
                                    </View>
                                )}
                            </Pressable>
                        </View>
                    </TouchableWithoutFeedback>
                </BottomSheet>
            </Portal>
            <PortalHost name="editDocustream" />
        </FontLoader>
    );
}
