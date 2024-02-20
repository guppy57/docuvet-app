import {
    Pressable,
    Text,
    View,
} from 'react-native';
import { useState } from 'react';
import {
    SEAFOAM
} from '../../constants/colors';


export default function FormSubmitButton({
    text,
    color,
    textColor,
    style,
    onPress,
    disabled,
    askConfirmation,
}) {
    const [showConfirmation, setShowConfirmation] = useState(false);

    return showConfirmation ? <View style ={{ flexDirection: 'row' }}>
        <Pressable
            style={{
                flex: 1,
                backgroundColor: '#ECECEC',
                opacity: disabled ? 0.5 : 1,
                padding: 16,
                marginRight: 8,
                borderRadius: 20,
                ...style
            }}
            onPress={async () => {
                if (!disabled) {
                    setShowConfirmation(false);
                }
            }}
        >
            <Text
                style={{
                    color: 'black',
                    textAlign: 'center',
                    fontSize: 16
                }}
            >
                Cancel
            </Text>
        </Pressable>
        <Pressable
            style={{
                flex: 1,
                backgroundColor: SEAFOAM,
                opacity: disabled ? 0.5 : 1,
                padding: 16,
                borderRadius: 20,
                ...style
            }}
            onPress={async () => {
                if (!disabled) {
                    await onPress();
                }
            }}
        >
            <Text
                style={{
                    color: 'white',
                    textAlign: 'center',
                    fontSize: 16
                }}
            >
                Confirm
            </Text>
        </Pressable>
    </View> : <Pressable
            style={{
                backgroundColor: color,
                opacity: disabled ? 0.5 : 1,
                padding: 16,
                borderRadius: 20,
                ...style
            }}
            onPress={async () => {
                if (!disabled) {
                    if (askConfirmation) {
                        setShowConfirmation(true);
                    }
                    else {
                        await onPress();
                    }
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
                {text}
            </Text>
        </Pressable>;
}