import { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable } from "react-native";
import Helmet from "../../components/Helmet";
import { Brain, FlagCheckered, SealCheck } from "phosphor-react-native";

export default function Docustreams() {
  const [loading, setLoading] = useState(true);
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "column",
        paddingTop: 64,
      }}
    >
      <View
        style={{
          flexDirection: "column",
          paddingHorizontal: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#EDEDED",
        }}
      >
        <Helmet title="Pipeline" />
      </View>
      <View
        style={{
          marginLeft: 16,
          marginRight: 16,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Brain weight="bold" size={26} style={{ color: "#0C6F75" }} />
          <Text
            style={{
              fontSize: 22,
              fontWeight: "bold",
              letterSpacing: 0.1,
              marginLeft: 6,
              marginTop: -1,
              color: "#0C6F75",
            }}
          >
            GENERATING
          </Text>
        </View>
        <View style={{}}>
          <Text>Docustreams will go here</Text>
        </View>
      </View>
      <View
        style={{
          marginLeft: 16,
          marginRight: 16,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <FlagCheckered weight="bold" size={26} style={{ color: "#0E8F68" }} />
          <Text
            style={{
              fontSize: 22,
              fontWeight: "bold",
              letterSpacing: 0.1,
              marginLeft: 6,
              marginTop: -1,
              color: "#0E8F68",
            }}
          >
            READY FOR REVIEW
          </Text>
        </View>
        <View style={{}}>
          <Text>Docustreams will go here</Text>
        </View>
      </View>
      <View
        style={{
          marginLeft: 16,
          marginRight: 16,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <SealCheck weight="bold" size={26} style={{ color: "#4DAE2A" }} />
          <Text
            style={{
              fontSize: 22,
              fontWeight: "bold",
              letterSpacing: 0.1,
              marginLeft: 6,
              marginTop: -1,
              color: "#4DAE2A",
            }}
          >
            MARKED COMPLETE
          </Text>
        </View>
        <View style={{}}>
          <Text>Docustreams will go here</Text>
        </View>
      </View>
    </View>
  );
}
