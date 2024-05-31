import {
    View,
    Text,
    Pressable,
    Keyboard,
    TouchableWithoutFeedback,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useState, useEffect } from 'react';
import { FORREST, CHERRY } from '../constants/colors';
import { getCustomerDetail, setNewCustomer, setCustomerDetail } from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import { createCustomer, deleteCustomer, updateCustomer } from '../api/docuvet';
import { useQueryClient } from '@tanstack/react-query';
import FormSubmitButton from '../components/form/FormSubmitButton';
import Chance from 'chance';
import FormInput from '../components/form/FormInput';
import * as Haptics from 'expo-haptics';

export default function EditCustomer() {
    const [isEdit, setIsEdit] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const queryClient = useQueryClient();

    // required fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [avatarBgInt, setAvatarBgInt] = useState(0);

    // additional fields
    const [phone, setPhone] = useState('');

    // form validation
    const [invalidInputs, setInvalidInputs] = useState(new Set());

    useEffect(() => {
        getCustomerDetail().then((customer) => {
            if (!customer) {
                const chance = new Chance();

                setAvatarBgInt(chance.integer({ min: 0, max: 99 }));

                return;
            }

            setIsEdit(true);

            setCustomerId(customer.id);
            setName(customer.name);
            setEmail(customer.email);
            setPhone(customer.phone);
            setAvatarBgInt(customer.avatar_bg_int);
        });
    }, []);

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 20,
                    backgroundColor: 'white',
                }}
            >
                <View>
                    <View
                        style={{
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
                                router.back();
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 16,
                                    color: 'rgba(0,0,0,0.50)',
                                }}
                            >
                                Cancel
                            </Text>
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
                                    textAlign: 'center',
                                    fontSize: 18,
                                    color: 'black',
                                    letterSpacing: -0.2,
                                }}
                            >
                                {isEdit ? 'Edit' : 'New'} Customer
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
                                    'Delete Customer?',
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
                                                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                                await deleteCustomer(customerId);
                                                await queryClient.invalidateQueries({ queryKey: ['customersQuery'] });
                                                await setCustomerDetail(null);
                                                setDeleting(false);
                                                router.back();
                                            },
                                        },
                                    ],
                                );
                            }}
                        >
                            <Text style={{ fontSize: 16, color: CHERRY }}>Delete</Text>
                        </Pressable>
                    </View>
                    <View
                        style={{
                            paddingVertical: 40,
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {createIconImage(`customers/avatars/${avatarBgInt}.png`, {
                            width: 100,
                            height: 100,
                        })}
                    </View>
                    <Text
                        style={{
                            color: 'black',
                            marginBottom: 8,
                        }}
                    >
                        Name
                    </Text>
                    <FormInput
                        value={name}
                        onChange={(text) => {
                            setName(text);
                        }}
                        validate={(text) => text?.length && text.length <= 96}
                        setInvalidInputs={setInvalidInputs}
                        placeholder='Name'
                        placeholderColor={'rgba(0,0,0,0.50)'}
                        textColor='black'
                    />
                    <Text
                        style={{
                            color: 'black',
                            marginTop: 24,
                            marginBottom: 8,
                        }}
                    >
                        Email address (optional)
                    </Text>
                    <FormInput
                        value={email}
                        onChange={(text) => {
                            setEmail(text);
                        }}
                        validate={(text) =>
                            !text?.length ||
                            text.length <= 64 &&
                            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)
                        }
                        setInvalidInputs={setInvalidInputs}
                        placeholder='Email address'
                        placeholderColor={'rgba(0,0,0,0.50)'}
                        textColor='black'
                        style={{
                            marginBottom: 8,
                        }}
                    />
                    <Text
                        style={{
                            color: 'black',
                            marginTop: 8,
                            marginBottom: 8,
                        }}
                    >
                        Phone number (optional)
                    </Text>
                    <FormInput
                        value={phone}
                        onChange={(text) => {
                            setPhone(text);
                        }}
                        validate={(text) => {
                            // remove all non-digits
                            const digits = text?.replace(/\D/g, '');

                            return (
                                !text?.length || (/^\d{10}$/.test(digits) && text.length <= 16)
                            );
                        }}
                        setInvalidInputs={setInvalidInputs}
                        placeholder='Phone number'
                        placeholderColor={'rgba(0,0,0,0.50)'}
                        textColor='black'
                    />
                </View>
                <FormSubmitButton
                    text='Edit Customer'
                    color={FORREST}
                    textColor='white'
                    style={{
                        marginBottom: 20,
                    }}
                    disabled={invalidInputs.size > 0 || loading}
                    onPress={async () => {
                        setLoading(true);

                        const customer = {
                            id: customerId,
                            name: name,
                            email,
                            phone,
                            avatar_bg_int: avatarBgInt,
                        };

                        let newCustomerId = customerId;
                        if (isEdit) {
                            await updateCustomer(customer);
                            await queryClient.invalidateQueries({ queryKey: ['patientsQuery'] });
                        } else {
                            const { customer: newCustomer } = await createCustomer(customer);
                            setNewCustomer(newCustomer);
                            newCustomerId = newCustomer.id;
                        }

                        await queryClient.invalidateQueries({ queryKey: ['customersQuery'] });

                        router.back();
                        router.setParams({
                            newCustomerId,
                        });

                        setLoading(false);
                    }}
                />
            </View>
        </TouchableWithoutFeedback>
    );
}
