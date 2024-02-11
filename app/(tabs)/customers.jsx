import {
    View,
    Text,
    Pressable
} from 'react-native';
import { Plus } from 'phosphor-react-native';
import { router } from 'expo-router';
import { setItem } from '../../utils/async-storage';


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
            <Pressable onPress={async () => {
                await setItem('customerDetail', null);
                
                router.push('../editCustomer');
            }} >
                <Plus size={32} weight='fill' />
            </Pressable>
        </View>
    );
}