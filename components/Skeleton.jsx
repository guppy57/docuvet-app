import { LinearGradient } from 'expo-linear-gradient';
import { createGradientShimmer } from 'react-native-gradient-shimmer';

function easeInOutCirc(value) {
    return value < 0.5
        ? (1 - Math.sqrt(1 - Math.pow(2 * value, 2))) / 2
        : (Math.sqrt(1 - Math.pow(-2 * value + 2, 2)) + 1) / 2;
}

const CreatedGradientShimmer = createGradientShimmer({
    LinearGradientComponent: LinearGradient,
    easing: easeInOutCirc,
});

export default function Skeleton({
    height,
    width,
    rounded = 4,
    top = 0,
    bottom = 0,
    styles = {},
    fullWidth = false,
}) {
    const newHeight = height * 4;
    const newWidth = width * 4;

    return (
        <CreatedGradientShimmer
            LinearGradientComponent={LinearGradient}
            height={newHeight}
            width={fullWidth ? '100%' : newWidth}
            duration={2000}
            style={{
                ...styles,
                marginTop: top,
                marginBottom: bottom,
                borderRadius: rounded,
            }}
        />
    );
}