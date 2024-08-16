import { useState } from "react";
import { View, Pressable } from "react-native";
import FontLoader from "../FontLoader";
import Text from "../SexyText";
import { Stethoscope, HandWaving, CaretDown, CaretUp } from "phosphor-react-native";
import * as Haptics from "expo-haptics";

export default function PatientSignalment({ patient }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!patient) {
    return null;
  }

  return (
    <FontLoader>
      <View style={{
        marginBottom: 12,
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: "#f6f6f6",
        borderRadius: 12,
      }}>
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <View style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-start",
          }}>
            <Stethoscope size={14} color="#086268" weight="bold" />
            <Text type="Medium" style={{ fontSize: 14, letterSpacing: -0.1, color: "#086268", marginLeft: 8 }}>
          Patient Signalment
            </Text>
          </View>
          <Pressable
            style={{ padding: 2 }}
            onPress={async () => {
              await Haptics.selectionAsync();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <CaretUp size={16} color="#086268" weight="bold" />
            ) : (
              <CaretDown size={16} color="#086268" weight="bold" />
            )}
          </Pressable>
        </View>
        {isExpanded && (
          <View style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            flexWrap: "wrap",
            marginTop: 18,
          }}>
            <View style={{ marginRight: 18, marginTop: 12 }}>
              <Text>Name</Text>
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
              }}>
                <HandWaving size={14} color="#0e8f68" weight="bold" />
                <Text type="Medium" style={{ fontSize: 18, letterSpacing: -0.5, color: "#0e8f68", marginLeft: 4 }}>
                  {patient.name}
                </Text>
              </View>
            </View>
            <View style={{ marginRight: 18, marginBottom: 12 }}>
              <Text>Species</Text>
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
              }}>
                <HandWaving size={14} color="#0e8f68" weight="bold" />
                <Text type="Medium" style={{ fontSize: 18, letterSpacing: -0.5, color: "#0e8f68", marginLeft: 4 }}>
                  {patient.species}
                </Text>
              </View>
            </View>
            <View style={{ marginRight: 18, marginBottom: 12 }}>
              <Text>Breed</Text>
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
              }}>
                <HandWaving size={14} color="#0e8f68" weight="bold" />
                <Text type="Medium" style={{ fontSize: 18, letterSpacing: -0.5, color: "#0e8f68", marginLeft: 4 }}>
                  {patient.breed}
                </Text>
              </View>
            </View>
            <View style={{ marginRight: 18, marginBottom: 12 }}>
              <Text>Sex</Text>
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
              }}>
                <HandWaving size={14} color="#0e8f68" weight="bold" />
                <Text type="Medium" style={{ fontSize: 18, letterSpacing: -0.5, color: "#0e8f68", marginLeft: 4 }}>
                  {patient.sex}
                </Text>
              </View>
            </View>
            <View style={{ marginRight: 18, marginBottom: 12 }}>
              <Text>Age</Text>
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
              }}>
                <HandWaving size={14} color="#0e8f68" weight="bold" />
                <Text type="Medium" style={{ fontSize: 18, letterSpacing: -0.5, color: "#0e8f68", marginLeft: 4 }}>
                  {patient.age}
                </Text>
              </View>
            </View>
            <View style={{ marginRight: 18, marginBottom: 12 }}>
              <Text>Color</Text>
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
              }}>
                <HandWaving size={14} color="#0e8f68" weight="bold" />
                <Text type="Medium" style={{ fontSize: 18, letterSpacing: -0.5, color: "#0e8f68", marginLeft: 4 }}>
                  {patient.color}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>
      
    </FontLoader>
  );
}