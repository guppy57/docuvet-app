import { Pressable } from "react-native";
import Text from "./SexyText";
import FontLoader from "./FontLoader";

export default function DocuvetButton(props) {
  const { style, textStyle, icon, color, textColor, text, onPress } = props;

  return (
    <FontLoader>
      <Pressable
        onPress={onPress}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: color,
          borderRadius: 8,
          paddingVertical: 8,
          paddingHorizontal: 16,
          ...style,
        }}
      >
        {icon}
        <Text
          type="Medium"
          style={{
            color: textColor,
            ...textStyle,
          }}
        >
          {text}
        </Text>
      </Pressable>
    </FontLoader>
  );
}
