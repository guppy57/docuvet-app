import { View } from 'react-native';
import Skeleton from '../Skeleton';
import PatientTagSkeleton from './PatientTagSkeleton';

export default function EmailSkeleton() {
    return (
        <View>
            <PatientTagSkeleton />
            <View style={{
                flexDirection: 'column',
                paddingTop: 24,
            }}>
                <Skeleton height={3} width={32} bottom={24} />
                <View style={{ marginBottom: 16 }}>
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} height={3} bottom={6} fullWidth={true} />
                    ))}
                    <Skeleton height={3} bottom={6} width={54} />
                </View>
                <View style={{ marginBottom: 16 }}>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} height={3} bottom={6} fullWidth={true} />
                    ))}
                    <Skeleton height={3} bottom={6} width={42} />
                </View>
                <View style={{ marginBottom: 16 }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} height={3} bottom={6} fullWidth={true} />
                    ))}
                    <Skeleton height={3} bottom={6} width={68} />
                </View>
                <Skeleton height={3} bottom={24} width={32} />
                <Skeleton height={3} bottom={6} width={24} />
                <Skeleton height={3} bottom={24} width={32} /> 
            </View>
        </View>
    );
}