import { View } from "react-native";
import Skeleton from "../SkeletonLight";
import SectionedInfoCard from "../../components/SectionedCard";
import { ArrowRight, TrashSimple, PencilSimpleLine } from "phosphor-react-native";

export default function SingleDocustreamSkeleton() {
  return (
    <View>
      <View
        style={{
          flexDirection: "column",
          paddingTop: 32,
        }}
      >
        <Skeleton height={10} width={48} bottom={6} />
        <Skeleton height={8} width={72} />
      </View>
      <SectionedInfoCard style={{ marginBottom: 12, marginTop: 24 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Skeleton width={14} height={14} rounded={12} />
          <View style={{ marginLeft: 12 }}>
            <Skeleton height={4} width={30} bottom={4} />
            <Skeleton height={8} width={56} />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Skeleton width={14} height={14} rounded={100} />
          <View style={{ marginLeft: 12 }}>
            <Skeleton height={4} width={24} bottom={4} />
            <Skeleton height={8} width={48} />
          </View>
        </View>
      </SectionedInfoCard>
      <SectionedInfoCard style={{ marginBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 3,
          }}
        >
          <Skeleton width={32} height={6} />
          <ArrowRight size={18} color='rgba(0,0,0,0.6)' />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 3,
          }}
        >
          <Skeleton width={48} height={6} />
          <ArrowRight size={18} color='rgba(0,0,0,0.6)' />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 3,
          }}
        >
          <Skeleton width={42} height={6} />
          <ArrowRight size={18} color='rgba(0,0,0,0.6)' />
        </View>
      </SectionedInfoCard>
      <SectionedInfoCard>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 3,
          }}
        >
          <Skeleton width={38} height={6} />
          <PencilSimpleLine size={18} color='rgba(0,0,0,0.6)' />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 3,
          }}
        >
          <Skeleton width={42} height={6} />
          <TrashSimple size={18} color='rgba(0,0,0,0.6)' />
        </View>
      </SectionedInfoCard>
    </View>
  );
}
