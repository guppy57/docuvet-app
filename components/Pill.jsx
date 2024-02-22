import { View, Text } from 'react-native';

// IconType here is an icon from phosphor
export default function Pill({text, color, textColor, IconType}) {
    return (
        <View style={{
            backgroundColor: color,
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 4,
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            marginRight: 4
        }}>
            <IconType size={16} color={textColor} />
            <Text style={{
                color: textColor,
                marginLeft: 4,
            }}>
                {text}
            </Text>
        </View>
    );
}