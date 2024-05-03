import { View } from 'react-native';
import Skeleton from '../Skeleton';
import PatientTagSkeleton from './PatientTagSkeleton';

export default function TranscriptSkeleton() {
    return (
        <View>
            <PatientTagSkeleton />
            <View
                style={{
                    flexDirection: 'column',
                    paddingTop: 24,
                }}
            >
                {Array.from({ length: 10 }).map((_, i) => (
                    <View key={i}>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'start',
                                marginBottom: 8,
                            }}
                        >
                            <Skeleton
                                height={3}
                                width={24}
                                rounded={4}
                            />
                            <View style={{ paddingLeft: 8 }}>
                                <Skeleton height={3} width={48} rounded={4} />
                            </View>
                        </View>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'start',
                                marginBottom: 8,
                            }}
                        >
                            <Skeleton
                                height={3}
                                width={24}
                                rounded={4}
                                style={{ marginRight: 8 }}
                            />
                            <View style={{ paddingLeft: 8 }}>
                                <Skeleton height={3} width={32} rounded={4} />
                            </View>
                        </View>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'start',
                                marginBottom: 8,
                            }}
                        >
                            <Skeleton
                                height={3}
                                width={24}
                                rounded={4}
                                style={{ marginRight: 8 }}
                            />
                            <View style={{ paddingLeft: 8 }}>
                                <Skeleton height={3} width={28} rounded={4} />
                            </View>
                        </View>
                    </View>
                ))}
            </View>
        </View>
    );
}
