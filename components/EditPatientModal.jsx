import {
    useCallback,
    useState,
    useEffect
} from 'react';
import {
    Pressable,
    View,
    Dimensions,
    ActivityIndicator,
    Keyboard,
    TouchableWithoutFeedback,
    Alert
} from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal, PortalHost } from '@gorhom/portal';
import FormInput from './form/FormInput';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RNPickerSelect from 'react-native-picker-select';
import { FORREST, CHERRY } from '../constants/colors';
import { AddressBook, ArrowRight, Plus, X } from 'phosphor-react-native';
import CustomerSelectModal from './CustomerSelectModal';
import CustomerRow from './CustomerRow';
import {
    useMutation,
    useQuery,
    useQueryClient
} from '@tanstack/react-query';
import {
    createPatient,
    updatePatient,
    createCustomer,
    deletePatient,
} from '../api/docuvet';
import { router } from 'expo-router';
import { speciesQuery } from '../utils/tanstack-queries';
import * as Haptics from 'expo-haptics';

export default function EditPatientModal({
    parentOnPress,
    parentOnSubmit,
    children,
    patientToEdit,
    modalRef
}) {
    const [name, setName] = useState('');
    const [selectedSpeciesId, setSelectedSpeciesId] = useState(null);
    const [existingCustomer, setExistingCustomer] = useState(null);
    const [newCustomerName, setNewCustomerName] = useState('');
    const [addingNew, setAddingNew] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [invalidInputs, setInvalidInputs] = useState(new Set());
    const [deleting, setDeleting] = useState(false);
    const queryClient = useQueryClient();

    const windowHeight = Dimensions.get('window').height;

    useEffect(() => {
        if (patientToEdit) {
            setName(patientToEdit.name);
            setSelectedSpeciesId(patientToEdit.species_id);
            setExistingCustomer(patientToEdit.customer);
        }
    }, [patientToEdit]);

    const { data: species, isPending } = useQuery(speciesQuery);

    const customerMutation = useMutation({
        mutationFn: (customer) => {
            return createCustomer(customer);
        }
    });

    const patientMutation = useMutation({
        mutationFn: (patient) => {
            if (patient.id) return updatePatient(patient);
            return createPatient(patient);
        }
    });


    const handlePatientMutation = (customerId) => {
        patientMutation.mutate({
            id: patientToEdit?.id,
            name,
            species_id: selectedSpeciesId,
            customer_id: customerId,
        }, {
            onSuccess: async (data) => {
                await queryClient.invalidateQueries({ queryKey: ['patientsQuery'] });
                setIsSaving(false);
                handleClosePress();
                setName('');
                setSelectedSpeciesId(null);
                setExistingCustomer(null);
                setNewCustomerName('');
                setAddingNew(false);
                if (parentOnSubmit) parentOnSubmit(data.patient);
            },
            onError: () => {
                router.push('/error');
                router.setParams({
                    errorMessage: JSON.stringify(error),
                });
            },
        });
    };

    const disabled = invalidInputs.size > 0 || isSaving || isPending;
    const handleSubmit = () => {
        if (disabled) return;

        setIsSaving(true);

        if (parentOnSubmit) parentOnSubmit();

        if (addingNew) {
            customerMutation.mutate({
                name: newCustomerName,
            }, {
                onSuccess: (data) => {
                    handlePatientMutation(data.customer.id);
                },
                onError: (error) => {
                    router.push('/error');
                    router.setParams({
                        errorMessage: JSON.stringify(error),
                    });
                },
            });
        } else {
            handlePatientMutation(existingCustomer?.id);
        }
    };

    const handleClosePress = () => {
        setName(null);
        setSelectedSpeciesId(null);
        setExistingCustomer(null);
        setNewCustomerName(null);
        setAddingNew(false);
        modalRef.current?.close();
    };

    const handleOpenPress = () => {
        if (parentOnPress) parentOnPress();
        modalRef.current?.snapToIndex(0);
    };

    const renderBackdrop = useCallback((props) =>
        <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);

    const submitButtonText = selectedSpeciesId ? (isSaving ? (
        patientToEdit ? 'Saving...' : 'Creating...'
    ) : (
        patientToEdit ? 'Save changes' : 'Create new patient'
    )) : 'Add details first';

    useEffect(() => {
        if (selectedSpeciesId) {
            setInvalidInputs((prevInvalidInputs) => {
                const newInvalidInputs = new Set(prevInvalidInputs);

                newInvalidInputs.delete('species');

                return newInvalidInputs;
            });

            return;
        }

        setInvalidInputs((prevInvalidInputs) => {
            const newInvalidInputs = new Set(prevInvalidInputs);

            newInvalidInputs.add('species');

            return newInvalidInputs;
        });
    }, [selectedSpeciesId]);

    return (
        <FontLoader>
            <Pressable onPress={async () => {
                await Haptics.selectionAsync();
                handleOpenPress();
            }}>
                {children}
            </Pressable>
            <Portal>
                <BottomSheet
                    index={-1}
                    ref={modalRef}
                    snapPoints={['80%']}
                    enablePanDownToClose={true}
                    backdropComponent={renderBackdrop}
                    onClose={handleClosePress}
                    style={{
                        paddingHorizontal: 16,
                    }}
                    handleIndicatorStyle={{
                        width: 75,
                        height: 4,
                        backgroundColor: 'rgba(0,0,0,0.17)',
                        borderRadius: 100,
                    }}
                    backgroundStyle={{
                        backgroundColor: 'white',
                        borderTopLeftRadius: 28,
                        borderTopRightRadius: 28,
                    }}
                >
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginBottom: 24,
                                paddingTop: 16,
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
                                    handleClosePress();
                                }}
                            >
                                <Text style={{ fontSize: 16 }}>Cancel</Text>
                            </Pressable>
                            {deleting && (
                                <View
                                    style={{
                                        flex: 4,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <ActivityIndicator size='small' color='black' />
                                    <Text type='Medium' style={{      
                                        textAlign: 'center',
                                        fontSize: 18,
                                        color: 'black',
                                        letterSpacing: -0.2,
                                        marginLeft: 8,
                                    }}>
                                    Deleting...
                                    </Text>
                                </View>
                            )}
                            {!deleting && (
                                <Text
                                    type='Medium'
                                    style={{
                                        flex: 4,
                                        letterSpacing: -0.3,
                                        fontSize: 18,
                                        textAlign: 'center',
                                    }}
                                >
                                    {patientToEdit ? 'Edit Patient' : 'New patient'}
                                </Text>
                            )}
                            <Pressable
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                                onPress={async () => {
                                    await Haptics.selectionAsync();

                                    Alert.alert(
                                        'Delete Patient?',
                                        `Are you sure you want to permanently delete ${name}?`,
                                        [
                                            {
                                                text: 'Nevermind',
                                                style: 'cancel',
                                            },
                                            {
                                                text: 'Yes, delete',
                                                onPress: async () => {
                                                    setDeleting(true);
                                                    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                                    await deletePatient(patientToEdit.id);
                                                    queryClient.invalidateQueries({ queryKey: ['patientsQuery'] });
                                                    setDeleting(false);
                                                    handleClosePress();
                                                },
                                            },
                                        ],
                                    );
                                }}
                            >
                                <Text style={{ fontSize: 16, color: CHERRY }}>Delete</Text>
                            </Pressable>
                        </View>
                    </TouchableWithoutFeedback>
                    <KeyboardAwareScrollView contentContainerStyle={{ paddingBottom: 128 }}>
                        <Text type="Medium" style={{ letterSpacing: -0.1, fontSize: 14, color: 'rgba(0,0,0,0.8)', paddingBottom: 6, paddingTop: 8 }}>
                            Patient name
                        </Text>
                        <FormInput
                            height={48}
                            placeholder={'Name'}
                            placeholderColor={'rgba(0,0,0,0.5)'}
                            value={name}
                            onChange={setName}
                            style={{ marginBottom: 12 }}
                            validate={(text) => text?.length}
                            setInvalidInputs={setInvalidInputs}
                        />
                        <Text type="Medium" style={{ letterSpacing: -0.1, fontSize: 14, color: 'rgba(0,0,0,0.8)', paddingBottom: 6, paddingTop: 8 }}>
                            Species
                        </Text>
                        {!isPending && (
                            <RNPickerSelect
                                placeholder={{ label: 'Select a species', value: null }}
                                style={{
                                    placeholder: {
                                        color: 'rgba(0,0,0,0.5)',
                                    },
                                    inputIOS: {
                                        fontSize: 16,
                                        height: 48,
                                        paddingHorizontal: 10,
                                        borderRadius: 8,
                                        color: 'black',
                                        paddingRight: 30,
                                        backgroundColor: '#00000010',
                                        fontFamily: 'Satoshi-Regular',
                                    },
                                    inputAndroid: {
                                        fontSize: 16,
                                        height: 48,
                                        paddingVertical: 8,
                                        borderRadius: 8,
                                        color: 'black',
                                        paddingRight: 30,
                                        backgroundColor: '#00000010',
                                        placeholderColor: 'rgba(0,0,0,0.5)',
                                        fontFamily: 'Satoshi-Regular',
                                    }
                                }}
                                onValueChange={(value) => setSelectedSpeciesId(value)}
                                items={species?.map(({ id, name }) => ({ label: name, value: id }))}
                                value={selectedSpeciesId}
                            />
                        )}
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text type="Medium" style={{ letterSpacing: -0.1, fontSize: 14, color: 'rgba(0,0,0,0.8)', paddingBottom: 20, paddingTop: 24 }}>
                                Add a Customer (optional)
                            </Text>
                            <Pressable
                                onPress={() => {
                                    if (addingNew) setNewCustomerName(null);
                                    else setExistingCustomer(null);
                                    setAddingNew(!addingNew);
                                }}
                                style={{ paddingHorizontal: 8, paddingBottom: 20, paddingTop: 24 }}
                            >
                                {!addingNew ? <Plus size={20} color={'rgba(0,0,0,0.8)'} /> : <X size={20} color={'rgba(0,0,0,0.8)'} />}
                            </Pressable>
                        </View>
                        {addingNew ? (
                            <FormInput
                                height={48}
                                placeholder={'New Customer name'}
                                placeholderColor={'rgba(0,0,0,0.5)'}
                                value={newCustomerName}
                                onChange={setNewCustomerName}
                            />
                        ) : (
                            <View>
                                <CustomerSelectModal
                                    setCustomer={setExistingCustomer}
                                >
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            width: '100%',
                                            padding: 16,
                                            borderRadius: 12,
                                            alignItems: 'center',
                                            backgroundColor: 'rgba(0,0,0,0.04)',
                                            justifyContent: 'space-between',
                                        }}
                                    >
                                        {existingCustomer ? (
                                            <CustomerRow
                                                customer={existingCustomer}
                                                verticalPadding={0}
                                                showDivider={false}
                                            />
                                        ) : (
                                            <View style={{
                                                flex: 1,
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                            }}>
                                                <AddressBook weight="bold" size={20} color="rgba(0,0,0,0.6)" />
                                                <Text style={{
                                                    color: 'rgba(0,0,0,0.6)',
                                                    fontSize: 16,
                                                    marginLeft: 8
                                                }}>Select Existing Customer</Text>
                                            </View>
                                        )}
                                        <ArrowRight size={20} color='rgba(0,0,0,0.6)' />
                                    </View>
                                </CustomerSelectModal>
                                {existingCustomer && (
                                    <View style={{ width: '100%', justifyContent: 'center', alignItems: 'center' }}>
                                        <Pressable style={{ paddingVertical: 24, paddingHorizontal: 16 }} onPress={async () => {
                                            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                            setExistingCustomer(null);
                                        }}>
                                            <Text type="Medium" style={{ color: CHERRY, fontSize: 16 }}>
                                                Unselect {existingCustomer?.name}
                                            </Text>
                                        </Pressable>
                                    </View>
                                )}
                            </View>
                        )}
                    </KeyboardAwareScrollView>
                    <Pressable
                        onPress={async () => {
                            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            handleSubmit();
                        }}
                        style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginTop: 12,
                            paddingHorizontal: 24,
                            paddingVertical: 21,
                            backgroundColor: disabled ? '#54917F' : FORREST,
                            borderRadius: 300,
                            position: 'absolute',
                            bottom: windowHeight < 900 ? 24 : 42,
                            left: 0,
                            right: 0,
                        }}
                    >
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            {isSaving && <ActivityIndicator color="white" />}
                            <Text
                                type="Bold"
                                style={{
                                    fontSize: 17,
                                    marginLeft: 12,
                                    letterSpacing: -0.4,
                                    color: 'white',
                                }}
                            >
                                {submitButtonText}
                            </Text>
                        </View>
                    </Pressable>
                </BottomSheet>
            </Portal>
            <PortalHost name="EditPatientModal" />
        </FontLoader>
    );
}
