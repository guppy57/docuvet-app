import {
    Pressable,
    Text,
} from 'react-native';


export default function DocuvetFormSubmitButton({
    text,
    color,
    textColor,
    style,
    onPress,
    disabled
}) {
    return (
        <Pressable
            style={{
                backgroundColor: color,
                opacity: disabled ? 0.5 : 1,
                padding: 16,
                borderRadius: 20,
                ...style
            }}
            onPress={() => {
                if (!disabled) {
                    onPress();
                }
            }}
        >
            <Text
                style={{
                    color: textColor,
                    textAlign: 'center',
                    fontSize: 16
                }}
            >
                {disabled ? 'disabled' : text}
            </Text>
        </Pressable>
    );
}