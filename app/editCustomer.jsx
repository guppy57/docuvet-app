import {
    View,
    Text,
    Pressable
} from 'react-native';
import {
    useState,
    useEffect
} from 'react';
import DocuvetFormInput from '../components/form/DocuvetFormInput';
import { LinearGradient } from 'expo-linear-gradient';
import { FORREST, MEDICAL_BLUE } from '../constants/colors';
import { getItem, setItem } from '../utils/async-storage';
import { createIconImage } from '../utils/icons';
import { router } from 'expo-router';
import Chance from 'chance';


export default function EditCustomer() {
    const [isEdit, setIsEdit] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [avatarBgInt, setAvatarBgInt] = useState(0);

    useEffect(() => {
        getItem('customerDetail').then(customer => {
            setIsEdit(!!customer);

            if (!customer) {
                const chance = new Chance();

                setAvatarBgInt(chance.integer({ min: 0, max: 99 }));

                return;
            };

            setFirstName(customer.first_name);
            setAvatarBgInt(customer.avatar_bg_int);
        });
    }, []);

    return (
        <LinearGradient
            colors={[FORREST, MEDICAL_BLUE]}
            style={{
                flex: 1,
                flexDirection: 'column',
                padding: 20
            }}
        >
            <View style={{
                flexDirection: 'row',
            }} >
                <Pressable
                    style={{
                        flex: 1
                    }}
                    onPress={() => {
                        if (isEdit) {
                            setItem('customerDetail', null);
                        }
                        router.back();
                    }}
                >
                    <Text style={{
                        fontSize: 20,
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
            <DocuvetFormInput
                label='First Name'
                value={firstName}
                onChange={text => {
                    setFirstName(text);
                }}
                placeholder='First Name'
                placeholderColor={'#ffffff75'}
            />
        </LinearGradient>
    );
}