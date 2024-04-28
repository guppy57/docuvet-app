import {
    View,
    Pressable,
    Keyboard,
    TouchableWithoutFeedback,
} from 'react-native';
import { useState, useEffect } from 'react';
import { FORREST } from '../constants/colors';
import { router, useLocalSearchParams } from 'expo-router';
import { Hash, PaintBrush, Note } from 'phosphor-react-native';
import { createIconImage } from '../utils/icons';
import { updatePatient, createPatient } from '../api/docuvet';
import {
    getPatientDetail,
    getNewCustomer,
    removeNewCustomer
} from '../utils/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useQueryClient } from '@tanstack/react-query';
import FormInput from '../components/form/FormInput';
import FormSubmitButton from '../components/form/FormSubmitButton';
import CustomerSelectModal from '../components/CustomerSelectModal';
import SpeciesSelectModal from '../components/SpeciesSelectModal';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';

export default function EditPatient() {
    const [isEdit, setIsEdit] = useState(false);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showSpeciesModal, setShowSpeciesModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const queryClient = useQueryClient();

    // required fields
    const [name, setName] = useState('');
    const [species, setSpecies] = useState();
    const [customer, setCustomer] = useState();

    // additional fields
    const [breed, setBreed] = useState('');
    const [color, setColor] = useState('');
    const [description, setDescription] = useState('');
    const [invalidInputs, setInvalidInputs] = useState(new Set());

    useEffect(() => {
        getPatientDetail().then((patient) => {
            if (patient) {
                setIsEdit(true);
                setName(patient.name);
                setCustomer(patient.customer);
                setSpecies(patient.species);
                setBreed(patient.breed);
                setColor(patient.color);
                setDescription(patient.description);
            }
        });
    }, []);

    const { newCustomerId } = useLocalSearchParams();

    useEffect(() => {
        if (newCustomerId) {
            getNewCustomer().then((newCustomer) => {
                setCustomer(newCustomer);
                removeNewCustomer();
            });
        }
    }, [newCustomerId]);

    return (
        <FontLoader>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <LinearGradient
                    colors={['#f0f0f0', '#f0f0f0']}
                    style={{
                        flex: 1,
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        padding: 20,
                    }}
                >
                    <View>
                        <View
                            style={{
                                flexDirection: 'row',
                                marginBottom: 24,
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
                                    type='Medium'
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
                                    letterSpacing: -0.2,
                                }}
                            >
                                {isEdit ? 'Edit' : 'New'} Patient
                            </Text>
                            <View style={{ flex: 1 }} />
                        </View>
                        <Text
                            style={{
                                color: 'black',
                                marginBottom: 8,
                            }}
                        >
              Required Fields
                        </Text>
                        <FormInput
                            value={name}
                            onChange={(text) => {
                                setName(text);
                            }}
                            validate={(text) => text?.length > 0}
                            setInvalidInputs={setInvalidInputs}
                            placeholder='Patient Name'
                            placeholderColor='#838388'
                            textColor='black'
                            style={{
                                marginBottom: 8,
                            }}
                        />
                        <Pressable
                            style={{
                                color: 'black',
                                marginBottom: 8,
                                borderRadius: 8,
                                backgroundColor: '#00000010',
                                paddingVertical: 8,
                                paddingHorizontal: 16,
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}
                            onPress={() => {
                                setShowSpeciesModal(true);
                            }}
                        >
                            {species ? (
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: 16,
                                        }}
                                    >
                                        {species.name}
                                    </Text>
                                </View>
                            ) : (
                                <Text
                                    style={{
                                        color: '#838388',
                                        fontSize: 16,
                                    }}
                                >
                  Select Species
                                </Text>
                            )}
                            <SpeciesSelectModal
                                isVisible={showSpeciesModal}
                                closeModal={() => setShowSpeciesModal(false)}
                                setSpecies={(species) => {
                                    setSpecies(species);
                                    setShowSpeciesModal(false);
                                }}
                            />
                        </Pressable>
                        <Pressable
                            style={{
                                color: 'black',
                                marginBottom: 8,
                                borderRadius: 8,
                                backgroundColor: '#00000010',
                                paddingVertical: 8,
                                paddingHorizontal: 16,
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}
                            onPress={() => {
                                setShowCustomerModal(true);
                            }}
                        >
                            {customer ? (
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                    }}
                                >
                                    {createIconImage(
                                        `customers/avatars/${customer.avatar_bg_int}.png`,
                                        {
                                            width: 28,
                                            height: 28,
                                            marginLeft: 0,
                                            marginRight: 8,
                                        }
                                    )}
                                    <Text
                                        style={{
                                            fontSize: 16,
                                        }}
                                    >{`${customer.first_name} ${customer.last_name}`}</Text>
                                </View>
                            ) : (
                                <Text
                                    style={{
                                        color: '#838388',
                                        fontSize: 16,
                                    }}
                                >
                  Select Customer
                                </Text>
                            )}
                            <CustomerSelectModal
                                isVisible={showCustomerModal}
                                closeModal={() => setShowCustomerModal(false)}
                                setCustomer={(customer) => {
                                    setCustomer(customer);
                                    setShowCustomerModal(false);
                                }}
                            />
                        </Pressable>
                        <Text
                            style={{
                                color: 'black',
                                marginTop: 24,
                                marginBottom: 8,
                            }}
                        >
              Additional Fields
                        </Text>
                        <FormInput
                            value={breed}
                            onChange={(text) => {
                                setBreed(text);
                            }}
                            setInvalidInputs={setInvalidInputs}
                            validate={(text) => (text?.length || 0) <= 64}
                            placeholder='Breed'
                            placeholderColor='#838388'
                            textColor='black'
                            style={{
                                marginBottom: 8,
                            }}
                            iconLeft={Hash}
                        />
                        <FormInput
                            value={color}
                            onChange={(text) => {
                                setColor(text);
                            }}
                            setInvalidInputs={setInvalidInputs}
                            validate={(text) => (text?.length || 0) <= 64}
                            placeholder='Color'
                            placeholderColor='#838388'
                            textColor='black'
                            style={{
                                marginBottom: 8,
                            }}
                            iconLeft={PaintBrush}
                        />
                        <FormInput
                            value={description}
                            onChange={(text) => {
                                setDescription(text);
                            }}
                            placeholder='Description'
                            placeholderColor='#838388'
                            textColor='black'
                            style={{
                                marginBottom: 8,
                            }}
                            iconLeft={Note}
                        />
                    </View>
                    <FormSubmitButton
                        text='Done!'
                        color={FORREST}
                        textColor='white'
                        style={{
                            marginBottom: 20,
                        }}
                        disabled={invalidInputs.size > 0 || loading}
                        onPress={async () => {
                            setLoading(true);

                            const patient = {
                                name,
                                species_id: species.id,
                                customer_id: customer.id,
                                breed,
                                color,
                                description,
                            };

                            if (isEdit) {
                                await updatePatient(patient);
                                router.back();
                            } else {
                                await createPatient(patient);
                            }

                            await queryClient.invalidateQueries('patientsQuery');

                            router.back();
                            setLoading(false);
                        }}
                    />
                </LinearGradient>
            </TouchableWithoutFeedback>
        </FontLoader>
    );
}
