import {
    View,
    Pressable,
    Image,
    Keyboard,
    TouchableWithoutFeedback
} from 'react-native';
import { UserCircle } from 'phosphor-react-native';
import { router } from 'expo-router';
import { getAccount as getStoredAccount } from '../utils/async-storage';
import { useQuery } from '@tanstack/react-query';
import FontLoader from './FontLoader';
import Text from './SexyText';
import * as Haptics from 'expo-haptics';

export default function Helmet({ children, title, style }) {
    const { data, isSuccess, isPending, isError } = useQuery({
        queryKey: ['account'],
        queryFn: getStoredAccount,
    });

    const getPic = () => {
        if (isSuccess && data) {
            if (data.error) {
                return <UserCircle size={40} />;
            }

            return (
                <Image
                    source={{
                        url: data.profilePicture,
                    }}
                    style={{ width: 40, height: 40, borderRadius: 100 }}
                />
            );
        }
        if (isPending || isError) {
            return <UserCircle size={40} />;
        }
    };


    return (
        <FontLoader>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingBottom: 16,
                        paddingHorizontal: 16,
                        paddingTop: 64,
                        ...style,
                    }}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}
                    >
                        <Pressable
                            onPress={async () => {
                                await Haptics.selectionAsync();
                                router.push('profile');
                            }}
                        >
                            {getPic()}
                        </Pressable>
                        <Text
                            type='Medium'
                            style={{
                                fontSize: 28,
                                marginLeft: 8,
                                letterSpacing: -0.3,
                            }}
                        >
                            {title}
                        </Text>
                    </View>
                    {children}
                </View>
            </TouchableWithoutFeedback>
        </FontLoader>
    );
}
