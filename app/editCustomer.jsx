import {
    View,
    Text,
    Pressable,
    Keyboard,
    TouchableWithoutFeedback
} from 'react-native';
import {
    useState,
    useEffect
} from 'react';
import FormInput from '../components/form/FormInput';
import { LinearGradient } from 'expo-linear-gradient';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import {
    getCustomerDetail,
    setNewCustomer
} from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import { createCustomer, updateCustomer } from '../api/docuvet';
import FormSubmitButton from '../components/form/FormSubmitButton';
import Chance from 'chance';


export default function EditCustomer() {
    const [isEdit, setIsEdit] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const [loading, setLoading] = useState(false);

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
        getCustomerDetail().then(customer => {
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
            <LinearGradient
                colors={[FORREST, MEDICAL_BLUE]}
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 20
                }}
            >
                <View>
                    <View style={{
                        flexDirection: 'row',
                    }} >
                        <Pressable
                            style={{
                                flex: 1,
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            onPress={() => {
                                router.back();
                            }}
                        >
                            <Text style={{
                                fontSize: 16,
                                color: '#ffffff50'
                            }}>Cancel</Text>
                        </Pressable>
                        <Text style={{
                            flex: 4,
                            textAlign: 'center',
                            fontSize: 20,
                            color: 'white'
                        }}>{isEdit ? 'Edit' : 'New'} Customer</Text>
                        <View style={{ flex: 1 }} />
                    </View>
                    <View style={{
                        paddingVertical: 40,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        {createIconImage(`customers/avatars/${avatarBgInt}.png`, {
                            width: 100,
                            height: 100
                        })}
                    </View>
                    <Text style={{
                        color: 'white',
                        marginBottom: 8
                    }}>Required Fields</Text>
                    <View style={{
                        flexDirection: 'row',
                        marginBottom: 8
                    }}>
                        <FormInput
                            value={firstName}
                            onChange={text => {
                                setFirstName(text);
                            }}
                            validate={text => text?.length && text.length <= 48}
                            setInvalidInputs={setInvalidInputs}
                            placeholder='First name'
                            placeholderColor={'#ffffff75'}
                            textColor='white'
                            style={{
                                flex: 1,
                                marginRight: 8
                            }}
                        />
                        <FormInput
                            value={lastName}
                            onChange={text => {
                                setLastName(text);
                            }}
                            validate={text => text?.length && text.length <= 48}
                            setInvalidInputs={setInvalidInputs}
                            placeholder='Last name'
                            placeholderColor={'#ffffff75'}
                            textColor='white'
                            style={{
                                flex: 1
                            }}
                        />
                    </View>
                    <FormInput
                        value={email}
                        onChange={text => {
                            setEmail(text);
                        }}
                        validate={text => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) && text.length && text.length <= 64}
                        setInvalidInputs={setInvalidInputs}
                        placeholder='Email address'
                        placeholderColor={'#ffffff75'}
                        textColor='white'
                    />
                    <Text style={{
                        color: 'white',
                        marginTop: 24,
                        marginBottom: 8
                    }}>Additional Fields</Text>
                    <FormInput
                        value={phone}
                        onChange={text => {
                            setPhone(text);
                        }}
                        validate={text => {
                            // remove all non-digits
                            const digits = text?.replace(/\D/g, '');

                            return !text?.length || (/^\d{10}$/.test(digits) && text.length <= 16)
                        }}
                        setInvalidInputs={setInvalidInputs}
                        placeholder='Phone number'
                        placeholderColor={'#ffffff75'}
                        textColor='white'
                    />
                </View>
                <FormSubmitButton
                    text='Done!'
                    color='white'
                    textColor='black'
                    style={{
                        marginBottom: 20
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
                            avatar_bg_int: avatarBgInt
                        };

                        if (isEdit) {
                            await updateCustomer(customer);
                            router.back();
                        } else {
                            const {customer: newCustomer} = await createCustomer(customer)
                            const newCustomerId = newCustomer.id;
                            
                            await setNewCustomer(newCustomer);
                            router.back();
                            router.setParams({
                                newCustomerId
                            });
                        }

                        setLoading(false);
                    }}
                />
             </LinearGradient>
        </TouchableWithoutFeedback>
    );
}