import {
    View,
    Text,
    Pressable,
} from 'react-native';
import { UserCircle } from 'phosphor-react-native';
import {
    removeKreativeIdToken,
    removeAccount
} from '../utils/async-storage';
import { router } from 'expo-router'

export default function Helmet({
    children,
    title,
    style
}) {

    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 16,
            ...style
        }}>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
            }}>
                <Pressable onPress={async () => {
                    await removeKreativeIdToken();
                    await removeAccount();
                    router.replace('/');
                }}>
                    <UserCircle size={36} />
                </Pressable>
                <Text
                    style={{
                        fontSize: 28,
                        marginLeft: 8,
                    }}
                >
                    {title}
                </Text>
            </View>
            {children}
        </View>
    )
}