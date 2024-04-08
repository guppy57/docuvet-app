import { View } from "react-native";
import Skeleton from "../Skeleton";
import SectionedInfoCard from "../../components/SectionedCard";

export default function SingleDocustreamSkeleton() {
  return (
    <View>
      <View
        style={{
          flexDirection: "column",
          paddingTop: 32,
        }}
      >
        <Skeleton height={12} width={28} style={{ marginBottom: 4 }} />
        <Skeleton height={8} width={54} />
      </View>
      <SectionedInfoCard style={{ marginBottom: 12, marginTop: 24 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Skeleton width={14} height={14} rounded={3} />
          <View style={{ marginLeft: 12 }}>
            <Skeleton height={4} width={24} />
            <Skeleton height={8} width={32} />
          </View>
        </View>
      </SectionedInfoCard>
    </View>
  );
}
