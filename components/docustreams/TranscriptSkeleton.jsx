import { View } from 'react-native';
import Skeleton from '../Skeleton';

export default function TranscriptSkeleton() {
  return (
    <View>
      <View
        style={{
          paddingTop: 24,
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Skeleton height={3} width={24} rounded={4} />
      </View>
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
                style={{ marginRight: 8 }}
              />
              <Skeleton height={3} width={48} rounded={4} />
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
              <Skeleton height={3} width={32} rounded={4} />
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
              <Skeleton height={3} width={28} rounded={4} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
