import {
    Pressable,
    Text,
    View,
} from 'react-native';
export default function DocuvetButton(props) {
    const {
        style,
        textStyle,
        icon,
        color,
        textColor,
        text,
        onPress
    } = props;

    return (
        <Pressable onPress={onPress} style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: color,
            borderRadius: 8,
            paddingVertical: 8,
            paddingHorizontal: 16,
            ...style
        }}>
            {icon}
            <Text style={{
                color: textColor,
                ...textStyle
            }}>
                {text}
            </Text>
        </Pressable>
    );
}
