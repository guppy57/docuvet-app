/* eslint-disable no-undef */
import * as Font from 'expo-font';
import { useEffect, useState } from 'react';

const FontLoader = ({ children }) => {
    const [fontsLoaded, setFontsLoaded] = useState(false);

    useEffect(() => {
        async function loadFonts() {
            try {
                await Font.loadAsync({
                    'Satoshi-Regular': require('../assets/fonts/Satoshi-Regular.otf'),
                    'Satoshi-Medium': require('../assets/fonts/Satoshi-Medium.otf'),
                    'Satoshi-MediumItalic': require('../assets/fonts/Satoshi-MediumItalic.otf'),
                    'Satoshi-Bold': require('../assets/fonts/Satoshi-Bold.otf'),
                    'Satoshi-Black': require('../assets/fonts/Satoshi-Black.otf'),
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
