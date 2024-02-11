import {
    Pressable,
    Text,
} from 'react-native';


export default function DocuvetFormSubmitButton({
    text,
    color,
    textColor,
    style,
    onPress
}) {
    return (
        <Pressable
            style={{
                backgroundColor: color,
                padding: 16,
                borderRadius: 20,
                ...style
            }}
            onPress={onPress}
        >
            <Text
                style={{
                    color: textColor,
                    textAlign: 'center',
                    fontSize: 16
                }}
            >
                {text}
            </Text>
        </Pressable>
    );
}