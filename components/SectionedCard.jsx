import {
    View,
    Text
} from 'react-native';
import { Divider } from 'react-native-paper';


export default function SectionedInfoCard({
    children,
    style = {},
    spacing = 16,
    background = 'rgba(0, 0, 0, 0.1)',
}) {
    return (
        <View
            style={{
                paddingHorizontal: 16,
                paddingVertical: 20,
                flexDirection: 'column',
                backgroundColor: background,
                borderRadius: 18,
                ...style,
            }}
        >
            {children.length === undefined
                ? children
                : children.map((child, index) => {
                    if (child === null || child === undefined) return null;
                    return (
                        <View key={index}>
                            {child}
                            {index != children.length - 1 && (
                                <Divider style={{ marginVertical: spacing }} />
                            )}
                        </View>
                    );
                })}
        </View>
    );
}
