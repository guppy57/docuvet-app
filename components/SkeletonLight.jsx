import { View } from 'react-native';

export default function Skeleton({
    height,
    width,
    rounded = 4,
    top = 0,
    bottom = 0,
    styles = {},
}) {
    const newHeight = height * 4;
    const newWidth = width * 4;

    return (
        <View
            style={{
                ...styles,
                height: newHeight,
                width: newWidth,
                borderRadius: rounded,
                backgroundColor: 'rgba(255,255,255,0.3)',
                marginBottom: bottom,
                marginTop: top,
            }}
        />
    );
}