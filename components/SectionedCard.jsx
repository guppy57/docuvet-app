import {
    View,
    Text
} from 'react-native';
import { Divider } from 'react-native-paper';


export default function SectionedInfoCard({
    children,
    style = {},
    spacing = 16
}) {
    return (
        <View
            style={{
                paddingHorizontal: 20,
                paddingVertical: 16,
                flexDirection: 'column',
                backgroundColor: '#00000020',
                borderRadius: 12,
                ...style
            }}
        >
            {children.length === undefined ? children : children.map((child, index) => (
                <View key={index}>
                    {child}
                    {index != children.length - 1 && <Divider style={{ marginVertical: spacing }} />}
                </View>
            ))}
        </View>
    );
}
