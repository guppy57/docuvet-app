import { View } from 'react-native';
import Skeleton from '../Skeleton';
import PatientTagSkeleton from './PatientTagSkeleton';

export default function NotesSkeleton() {
    return (
        <View>
            <PatientTagSkeleton />
            <View style={{
                flexDirection: 'column',
                paddingTop: 24,
            }}>
                {Array.from({ length: 3 }).map((_, i) => (
                    <View key={i}>
                        <View style={{ marginBottom: 24 }}>
                            <View style={{ borderBottomColor: '#c7c7c7', borderBottomWidth: 1.5 }}>
                                <Skeleton height={5} width={32} bottom={4} />
                            </View>
                            <View style={{ marginTop: 12 }}>
                                <Skeleton height={3} width={28} bottom={8} />
                                <Skeleton height={2} width={64} bottom={2} />
                            </View>
                            <View style={{ marginTop: 12 }}>
                                <Skeleton height={3} width={32} bottom={8}/>
                                <Skeleton height={2} width={56} bottom={2} />
                            </View>
                            <View style={{ marginTop: 12 }}>
                                <Skeleton height={3} width={22} bottom={8} />
                                <Skeleton height={2} width={84} bottom={2} />
                            </View>
                        </ View>
                        <View style={{ marginBottom: 24 }}>
                            <View style={{ borderBottomColor: '#c7c7c7', borderBottomWidth: 1.5 }}>
                                <Skeleton height={5} width={48} bottom={4} />
                            </View>
                            <View style={{ marginTop: 12 }}>
                                <Skeleton height={3} width={28} bottom={8} />
                                <Skeleton height={2} width={64} bottom={2} />
                            </View>
                            <View style={{ marginTop: 12 }}>
                                <Skeleton height={3} width={32} bottom={8}/>
                                <Skeleton height={2} width={56} bottom={2} />
                            </View>
                            <View style={{ marginTop: 12 }}>
                                <Skeleton height={3} width={22} bottom={8} />
                                <Skeleton height={2} width={84} bottom={2} />
                            </View>
                        </ View>
                    </View>
                ))}
            </View>
        </View>
    );
}