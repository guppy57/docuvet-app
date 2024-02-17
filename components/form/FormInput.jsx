import {
    TextInput, Pressable
} from 'react-native';
import {
    useMemo,
    useState,
    useEffect,
    useRef
} from 'react';

export default function FormInput({
    value,
    onChange,
    validate = () => true,
    setInvalidInputs = () => {},
    placeholder,
    placeholderColor,
    textColor,
    iconLeft: IconLeft,
    iconRight: IconRight,
    style
}) {
    const [hasNotChanged, setHasNotChanged] = useState(true);
    const [isValid, setIsValid] = useState(true);
    const inputRef = useRef();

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
        <Pressable
            style={{
                borderRadius: 8,
                backgroundColor: '#00000010',
                borderColor: showError ? 'red' : undefined,
                borderWidth: showError ? 1 : 0,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                ...style
            }}
            onPress={() => inputRef.current.focus()}
        >
            {IconLeft && <IconLeft size={20} color={placeholderColor} style={{
                flex: 1,
                marginRight: 8
            }} />}
            <TextInput
                ref={inputRef}
                style={{
                    color: textColor,
                    paddingVertical: 8,
                    fontSize: 16,
                    height: 40,
                    flex: 10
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
            {IconRight && <IconRight size={20} color={placeholderColor} style={{
                flex: 1,
                marginLeft: 8
            }} />}
        </Pressable>
            
    );
}
