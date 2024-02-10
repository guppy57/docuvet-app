import {
    View,
    Text,
    Pressable
} from 'react-native';
import { Plus } from 'phosphor-react-native';
import { router } from 'expo-router';

export default function Customers() {
    return (
        <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            <Text style={{
                fontSize: 24,
            }}>Customer list coming soon 👀</Text>
            <Pressable onPress={() => {
                router.push('../editCustomer');
            }} >
                <Plus size={32} weight='fill' />
            </Pressable>
        </View>
    );
}