import {
    View,
    Text,
    Pressable,
    Keyboard,
    TouchableWithoutFeedback,
} from 'react-native';
import { useState, useEffect } from 'react';
import { FORREST } from '../constants/colors';
import { getCustomerDetail, setNewCustomer } from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import { createCustomer, updateCustomer } from '../api/docuvet';
import { useQueryClient } from '@tanstack/react-query';
import FormSubmitButton from '../components/form/FormSubmitButton';
import Chance from 'chance';
import FormInput from '../components/form/FormInput';


export default function EditCustomer() {
    const [isEdit, setIsEdit] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const [loading, setLoading] = useState(false);

    const queryClient = useQueryClient();

    // required fields
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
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
            setFirstName(customer.first_name);
            setLastName(customer.last_name);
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
                            onPress={() => {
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
                        <View style={{ flex: 1 }} />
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
            Required Fields
                    </Text>
                    <View
                        style={{
                            flexDirection: 'row',
                            marginBottom: 8,
                        }}
                    >
                        <FormInput
                            value={firstName}
                            onChange={(text) => {
                                setFirstName(text);
                            }}
                            validate={(text) => text?.length && text.length <= 48}
                            setInvalidInputs={setInvalidInputs}
                            placeholder='First name'
                            placeholderColor={'rgba(0,0,0,0.50)'}
                            textColor='black'
                            style={{
                                flex: 1,
                                marginRight: 8,
                            }}
                        />
                        <FormInput
                            value={lastName}
                            onChange={(text) => {
                                setLastName(text);
                            }}
                            validate={(text) => text?.length && text.length <= 48}
                            setInvalidInputs={setInvalidInputs}
                            placeholder='Last name'
                            placeholderColor={'rgba(0,0,0,0.50)'}
                            textColor='black'
                            style={{
                                flex: 1,
                            }}
                        />
                    </View>
                    <FormInput
                        value={email}
                        onChange={(text) => {
                            setEmail(text);
                        }}
                        validate={(text) =>
                            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) &&
              text.length &&
              text.length <= 64
                        }
                        setInvalidInputs={setInvalidInputs}
                        placeholder='Email address'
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
            Additional Fields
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
                    text='Done!'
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
                            first_name: firstName,
                            last_name: lastName,
                            email,
                            phone,
                            avatar_bg_int: avatarBgInt,
                        };

                        let newCustomerId = customerId;
                        if (isEdit) {
                            await updateCustomer(customer);
                        } else {
                            const { customer: newCustomer } = await createCustomer(customer);
                            setNewCustomer(newCustomer);
                            newCustomerId = newCustomer.id;
                        }

                        await queryClient.invalidateQueries({ queryKey: ['customersQuery']});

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
