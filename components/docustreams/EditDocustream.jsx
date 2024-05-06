import {
    View,
    Pressable,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { router } from 'expo-router';
import FormInput from '../form/FormInput';
import { UploadSimple } from 'phosphor-react-native';
import { getDocustreamDetails } from '../../utils/async-storage';
import { FORREST } from '../../constants/colors';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDocustream } from '../../api/docuvet';
import { setDocustreamDetails } from '../../utils/async-storage';
import PatientSelectModal from '../PatientSelectModal';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';

export default function EditDocuStream({ children }) {
    const [docustream, setDocustream] = useState(null);
    const [title, setTitle] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [invalidInputs, setInvalidInputs] = useState(new Set());
    const queryClient = useQueryClient(); 
    const windowHeight = Dimensions.get('window').height;

    const { mutateAsync, isLoading } = useMutation({
        mutationFn: () =>
            updateDocustream({
                id: docustream.id,
                title,
            }),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['docustreamsPipelineQuery'] });

            const newDS = docustream;
            newDS.title = title;
            await setDocustreamDetails(newDS);

            router.back();
            router.setParams({ refresh: true });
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

    const bottomSheetRef = useRef(null);

    const handleOpenPress = () => {
        bottomSheetRef.current?.snapToIndex(0);
    };

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.7} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);

    return (
        <FontLoader>
            <Pressable onPress={() => handleOpenPress()}>
                {children}
            </Pressable>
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
                                    onPress={() => {
                                        router.back();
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
                                    type='Medium'
                                    style={{
                                        flex: 4,
                                        textAlign: 'center',
                                        fontSize: 18,
                                        color: 'black',
                                        letterSpacing: -0.3,
                                    }}
                                >
                Edit DocuStream
                                </Text>
                                <View style={{ flex: 1 }} />
                            </View>
                            <Text
                                style={{
                                    fontSize: 16,
                                    letterSpacing: -0.2,
                                    marginBottom: 12,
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
                                placeholder='Title'
                                placeholderColor='#838388'
                                textColor='black'
                                height={48}
                            />
                            <PatientSelectModal
                                setSelectedPatient={setSelectedPatient}
                            >
                                <Text>Select patient</Text>
                            </PatientSelectModal>
                        </View>
                        <Pressable
                            disabled={invalidInputs.size > 0 || isLoading}
                            onPress={async () => await mutateAsync()}
                            style={{
                                flex: 1,
                                paddingHorizontal: 24,
                                paddingVertical: 21,
                                backgroundColor: FORREST,
                                position: 'absolute',
                                bottom: windowHeight < 900 ? 28 : 42,
                                left: 20,
                                right: 20,
                                borderRadius: 300,
                            }}
                        >
                            {!isLoading ? (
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
                                        color='rgba(255,255,255,0.9)'
                                    />
                                    <Text
                                        type='Bold'
                                        style={{
                                            fontSize: 17,
                                            marginLeft: 8,
                                            letterSpacing: -0.4,
                                            color: 'white',
                                        }}
                                    >
                  Update DocuStream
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
                                    <ActivityIndicator style='small' color='white' />
                                    <Text
                                        style={{
                                            fontSize: 17,
                                            marginLeft: 8,
                                            fontWeight: '500',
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
                </BottomSheet>
            </Portal>
            <PortalHost name="editDocustream" />
        </FontLoader>
    );
}

