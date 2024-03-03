import {
    View,
    Text,
    Pressable
} from 'react-native';
import { Plus } from 'phosphor-react-native';
import { router } from 'expo-router';
import { removePatientDetail } from '../../utils/async-storage';

export default function Patients() {
    return (
        <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            <Text style={{
                fontSize: 24,
            }}>Patient list coming soon 👀</Text>
            <Pressable onPress={async () => {
                await removePatientDetail();
                
                router.push('../editPatient');
            }} >
                <Plus size={32} />
            </Pressable>
        </View>
    );
}
