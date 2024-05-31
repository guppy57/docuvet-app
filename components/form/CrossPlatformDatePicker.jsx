import {
    Text,
    Pressable,
    Platform,
} from 'react-native';
import { useState, useMemo } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';

export default function CrossPlatformDatePicker({
    mode,
    onChange,
    value,
    style,
    textColor,
    themeVariant
}) {
    const [pickerVisible, setPickerVisible] = useState(Platform.OS === 'ios');

    const localChange = (event, selectedDate) => {
        onChange(event, selectedDate);
        setPickerVisible(Platform.OS === 'ios');
    };

    // xx:xx ampm if time or mm/dd/yy if date else both
    const displayDate = useMemo(() => {
        if (mode === 'time') {
            return value.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });
        } else if (mode === 'date') {
            return value.toLocaleDateString('en-US', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            });
        } else {
            return value.toLocaleString('en-US', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }, [value, mode]);

    return (
        <Pressable
            onPress={async () => {
                await Haptics.selectionAsync();
                setPickerVisible(true);
            }}
            style={style}
        >
            {pickerVisible && (
                <DateTimePicker
                    value={value}
                    mode={mode ? mode : 'datetime'}
                    display={'default'}
                    onChange={localChange}
                    textColor={textColor}
                    themeVariant={themeVariant}
                />
            )}
            {Platform.OS === 'android' && (
                <Text style={{
                    borderRadius: 8,
                    paddingVertical: 4,
                    paddingHorizontal: 8,
                    backgroundColor: '#ffffff10',
                    color: textColor
                }}>
                    {displayDate}
                </Text>
            )}
        </Pressable>
    );
}
