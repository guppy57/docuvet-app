import { Text } from 'react-native';

export default function SexyText({ children, style, type = 'Regular' }) {
    return (
        <Text
            style={{
                fontFamily: `Satoshi-${type}`,
                ...style,
            }}
        >
            {children}
        </Text>
    );
}