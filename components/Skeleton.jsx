import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

export default function Skeleton({
    height,
    width,
    rounded = 4,
    top = 0,
    bottom = 0,
    styles = {},
    fullWidth = false,
}) {
    const opacity = useRef(new Animated.Value(1)).current;

    const newHeight = height * 4;
    const newWidth = width * 4;

    // Define the animation
    const pulseAnimation = () => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.5, // 50% opacity
                    duration: 1000, // 1 second
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1, // 100% opacity
                    duration: 1000, // 1 second
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
            ]),
            {
                iterations: -1, // Infinite loop
            }
        ).start();
    };

    // Run the animation when the component mounts
    useEffect(() => {
        pulseAnimation();

        return () => {
            opacity.setValue(1); // Reset the animation value when component unmounts
        };
    }, []);

    return (
        <Animated.View
            style={{
                ...styles,
                height: newHeight,
                width: fullWidth ? "100%" : newWidth,
                borderRadius: rounded,
                backgroundColor: 'rgba(0,0,0,0.2)',
                marginBottom: bottom,
                marginTop: top,
                opacity,
            }}
        />
    );
}