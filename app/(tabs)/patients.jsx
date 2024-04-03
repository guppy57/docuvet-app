import {
    View,
    Pressable,
} from 'react-native';
import { Plus } from 'phosphor-react-native';
import {
    removePatientDetail
} from '../../utils/async-storage';
import { router } from 'expo-router';
import Helmet from '../../components/Helmet';
import PatientList from '../../components/PatientList';


export default function Patients() {
    return (
        <View style={{
            paddingTop: 48,
            padding: 16,
            height: '100%',
            backgroundColor: 'white'
        }}>
            <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
            }}>
                <Pressable
                    style={{
                        padding: 8
                    }}
                    onPress={async () => {
                        await removePatientDetail();
                        router.push('/editPatient');
                    }}
                >
                    <Plus size={24} />
                </Pressable>
            </View>
            <PatientList />
        </View>
    );
}