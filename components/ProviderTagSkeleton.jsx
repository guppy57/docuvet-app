import { View } from 'react-native';
import Skeleton from './SkeletonLight';

export default function ProviderTagSkeleton() {
    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'start' }}>
            <View style={{ marginRight: 4 }}>
                <Skeleton width={6} height={6} rounded={24} />
            </View>
            <Skeleton width={28} height={5.5} borderRadius={4} />
        </View>
    );
}
