import { View } from 'react-native';
import Skeleton from '../Skeleton';

export default function PatientTagSkeleton() {
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'start',
        }}>
            <Skeleton height={6.5} width={6.5} rounded={26} />
            <View style={{ paddingLeft: 6 }}>
                <Skeleton height={4} width={24} rounded={4} />
            </View>
        </View>
    );
}