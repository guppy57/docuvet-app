import {
    TextInput
} from 'react-native';
import {
    useMemo,
    useState,
    useEffect
} from 'react';

export default function DocuvetFormInput({
    value,
    onChange,
    validate = () => true,
    setInvalidInputs,
    placeholder,
    placeholderColor,
    textColor,
    style
}) {
    const [hasNotChanged, setHasNotChanged] = useState(true);
    const [isValid, setIsValid] = useState(true);

    const showError = useMemo(() => {
        return !hasNotChanged && !isValid;
    }, [hasNotChanged, isValid]);

    function checkValidity(text) {
        const validated = validate(text);

        if (!validated) {
            setInvalidInputs(prevInvalidInputs => {
                const newInvalidInputs = new Set(prevInvalidInputs);

                newInvalidInputs.add(placeholder);

                return newInvalidInputs;
            })
        } else {
            setInvalidInputs(prevInvalidInputs => {
                const newInvalidInputs = new Set(prevInvalidInputs);

                newInvalidInputs.delete(placeholder);

                return newInvalidInputs;
            })
        }

        setIsValid(validated);
    }

    useEffect(() => {
        checkValidity(value)
    }, []);

    return (
            <TextInput
                style={{
                    borderRadius: 8,
                    backgroundColor: '#00000010',
                    borderColor: showError ? 'red' : undefined,
                    borderWidth: showError ? 1 : 0,
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    height: 40,
                    color: textColor,
                    fontSize: 16,
                    ...style
                }}
                placeholderTextColor={placeholderColor}
                value={value}
                onChangeText={text => {
                    setHasNotChanged(false);
                    checkValidity(text);
                    onChange(text)
                }}
                placeholder={placeholder}
            />
    );
}
