import { View } from 'react-native';
import Skeleton from '../Skeleton';

export default function DocustreamSkeleton() {
    return (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'start',
                paddingVertical: 8,
            }}
        >
            <Skeleton height={12} width={10} rounded={4} />
            <View
                style={{
                    flexDirection: 'column',
                    marginLeft: 8,
                }}
            >
                <View style={{ marginBottom: 6 }}>
                    <Skeleton height={6} width={28} rounded={4} />
                </View>
                <Skeleton height={4} width={52} rounded={4} />
                <View style={{ marginTop: 8 }}>
                    <Skeleton height={4} width={42} rounded={4} />
                </View>
            </View>
        </View>
    );
}
