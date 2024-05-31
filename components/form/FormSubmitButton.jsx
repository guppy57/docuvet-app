import {
    Pressable,
    View,
} from 'react-native';
import { useState } from 'react';
import {
    SEAFOAM
} from '../../constants/colors';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import * as Haptics from 'expo-haptics';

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

    return showConfirmation ? (
        <FontLoader>
            <View style={{ flexDirection: 'row' }}>
                <Pressable
                    style={{
                        flex: 1,
                        backgroundColor: '#ECECEC',
                        opacity: disabled ? 0.5 : 1,
                        paddingHorizontal: 24,
                        paddingVertical: 21,
                        marginRight: 8,
                        borderRadius: 200,
                        ...style,
                    }}
                    onPress={async () => {
                        await Haptics.selectionAsync();
                        if (!disabled) {
                            setShowConfirmation(false);
                        }
                    }}
                >
                    <Text
                        type='Bold'
                        style={{
                            color: 'black',
                            textAlign: 'center',
                            fontSize: 17,
                            letterSpacing: -0.2,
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
                        borderRadius: 200,
                        paddingHorizontal: 24,
                        paddingVertical: 21,
                        ...style,
                    }}
                    onPress={async () => {
                        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        if (!disabled) {
                            await onPress();
                        }
                    }}
                >
                    <Text
                        type='Bold'
                        style={{
                            color: 'white',
                            textAlign: 'center',
                            fontSize: 17,
                            letterSpacing: -0.2,
                        }}
                    >
              Confirm
                    </Text>
                </Pressable>
            </View>
        </FontLoader>
    ) : (
        <FontLoader>
            <Pressable
                style={{
                    paddingHorizontal: 24,
                    paddingVertical: 21,
                    backgroundColor: color,
                    opacity: disabled ? 0.5 : 1,
                    borderRadius: 200,
                    ...style,
                }}
                onPress={async () => {
                    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    if (!disabled) {
                        if (askConfirmation) {
                            setShowConfirmation(true);
                        } else {
                            await onPress();
                        }
                    }
                }}
            >
                <Text
                    type='Bold'
                    style={{
                        color: textColor,
                        textAlign: 'center',
                        fontSize: 17,
                        letterSpacing: -0.2,
                    }}
                >
                    {text}
                </Text>
            </Pressable>
        </FontLoader>
    );
}