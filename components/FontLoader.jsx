import { useState, useEffect } from 'react';
import * as Font from 'expo-font';

const FontLoader = ({ children }) => {
    const [fontsLoaded, setFontsLoaded] = useState(false);

    useEffect(() => {
        async function loadFonts() {
            try {
                await Font.loadAsync({
                    'Satoshi-Regular': require('../assets/fonts/Satoshi-Regular.ttf'),
                    'Satoshi-Medium': require('../assets/fonts/Satoshi-Medium.ttf'),
                    'Satoshi-MediumItalic': require('../assets/fonts/Satoshi-MediumItalic.ttf'),
                    'Satoshi-Bold': require('../assets/fonts/Satoshi-Bold.ttf'),
                    'Satoshi-Black': require('../assets/fonts/Satoshi-Black.ttf'),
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
