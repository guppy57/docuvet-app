import { View } from 'react-native';
import Text from './SexyText';
import FontLoader from './FontLoader';

// IconType here is an icon from phosphor
export default function Pill({ text, color, textColor, IconType }) {
  return (
    <FontLoader>
      <View
        style={{
          backgroundColor: color,
          borderRadius: 8,
          paddingHorizontal: 8,
          paddingVertical: 4,
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          marginRight: 4,
        }}
      >
        <IconType size={16} color={textColor} />
        <Text
          type='Bold'
          style={{
            color: textColor,
            marginLeft: 4,
          }}
        >
          {text}
        </Text>
      </View>
    </FontLoader>
  );
}
