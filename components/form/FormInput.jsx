import {
    View,
    Text,
    TextInput
} from 'react-native';

export default function DocuvetFormInput({
    value,
    onChange,
    placeholder,
    placeholderColor,
    textColor,
    style
}) {
    return (
            <TextInput
                style={{
                    borderRadius: 8,
                    backgroundColor: '#00000010',
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    height: 40,
                    color: textColor,
                    fontSize: 16,
                    ...style
                }}
                placeholderTextColor={placeholderColor}
                value={value}
                onChangeText={text => onChange(text)}
                placeholder={placeholder}
            />
    );
}
