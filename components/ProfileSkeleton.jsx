import { View } from 'react-native';
import Skeleton from './Skeleton';
import SectionedInfoCard from './SectionedCard';

export default function ProfileSkeleton() {
    return (
        <View>
            <View
                style={{
                    marginTop: 24,
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <Skeleton width={20} height={20} rounded={200} bottom={16} />
                <Skeleton width={38} height={13} bottom={6} />
                <Skeleton width={22} height={10} bottom={20} />
            </View>
            <SectionedInfoCard
                background={'rgba(0,0,0,0.04)'}
                style={{ marginTop: 20 }}
            >
                <View
                    style={{
                        paddingVertical: 3,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Skeleton width={12} height={8} />
                    <Skeleton width={28} height={9} />
                </View>
            </SectionedInfoCard>
            <SectionedInfoCard
                background={'rgba(0,0,0,0.04)'}
                style={{ marginTop: 20 }}
            >
                <View style={{ paddingVertical: 3 }}>
                    <Skeleton width={16} height={6} bottom={4} />
                    <Skeleton width={32} height={8} />
                </View>
                <View style={{ paddingVertical: 3 }}>
                    <Skeleton width={18} height={6} bottom={4} />
                    <Skeleton width={30} height={8} bottom={4} />
                    <Skeleton width={36} height={8} />
                </View>
            </SectionedInfoCard>
        </View>
    );
}