import { useState, useEffect } from 'react';
import { loadAsync } from 'expo-font';

const FontLoader = ({ children }) => {
    const [fontsLoaded, setFontsLoaded] = useState(false);

    useEffect(() => {
        async function loadFonts() {
            try {
                await loadAsync({
                    SatoshiRegular: require('../assets/fonts/SatoshiRegular.ttf'),
                    SatoshiMedium: require('../assets/fonts/SatoshiMedium.ttf'),
                    SatoshiMediumItalic: require('../assets/fonts/SatoshiMediumItalic.ttf'),
                    SatoshiBold: require('../assets/fonts/SatoshiBold.ttf'),
                    SatoshiBlack: require('../assets/fonts/SatoshiBlack.ttf'),
                });
            } catch (error) {
                // TODO: Handle error better
                console.error(error);
            }

            setFontsLoaded(true);
        }

        loadFonts();
    }, []);

    if (!fontsLoaded) {
        return null;
    } else {
        return children;
    }
};

export default FontLoader;
