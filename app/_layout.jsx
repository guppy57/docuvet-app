import { Stack, useNavigationContainerRef } from 'expo-router';
import { useEffect } from 'react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PortalProvider } from '@gorhom/portal';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { isRunningInExpoGo } from 'expo';
import * as Sentry from '@sentry/react-native';
import 'react-native-reanimated';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

// Construct a new instrumentation instance. This is needed to communicate between the integration and React
const routingInstrumentation = new Sentry.ReactNavigationInstrumentation();

Sentry.init({
    dsn: 'https://7669cb6acc4719bedd511592c428c828@o131170.ingest.us.sentry.io/4507149100318720',
    debug: isRunningInExpoGo(), // If `true`, Sentry will try to print out useful debugging information if something goes wrong with sending the event. Set it to `false` in production
    integrations: [
        new Sentry.ReactNativeTracing({
            // Pass instrumentation to be used as `routingInstrumentation`
            routingInstrumentation,
            enableNativeFramesTracking: !isRunningInExpoGo(),
        }),
    ],
});

const RootLayout = () => {
    const [fontsLoaded, fontError] = useFonts({
        SatoshiRegular: require('../assets/fonts/SatoshiRegular.ttf'),
        SatoshiMedium: require('../assets/fonts/SatoshiMedium.ttf'),
        SatoshiMediumItalic: require('../assets/fonts/SatoshiMediumItalic.ttf'),
        SatoshiBold: require('../assets/fonts/SatoshiBold.ttf'),
        SatoshiBlack: require('../assets/fonts/SatoshiBlack.ttf'),
    });

    const navContainerRef = useNavigationContainerRef();

    useEffect(() => {
        async function hide() {
            if (fontsLoaded || fontError) {
                await SplashScreen.hideAsync();
            }
        }  
      
        if (navContainerRef) {
            routingInstrumentation.registerNavigationContainer(navContainerRef);
        }

        hide();

    }, [navContainerRef, fontsLoaded, fontError]);

    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 1 * (1000 * 60),
                cacheTime: 2 * (1000 * 60),
            },
        },
    });

    if (!fontsLoaded && !fontError) {
        console.log('Loading fonts...');
        return null;
    } else {
        console.log('Fonts loaded!');

        return (
            <QueryClientProvider client={queryClient}>
                <SafeAreaProvider>
                    <GestureHandlerRootView style={{ flex: 1 }}>
                        <PortalProvider>
                            <Stack>
                                <Stack.Screen
                                    name='index'
                                    options={{
                                        headerShown: false,
                                    }}
                                />
                                <Stack.Screen
                                    name='(tabs)'
                                    options={{
                                        headerShown: false,
                                    }}
                                />
                                <Stack.Screen
                                    name='editCustomer'
                                    options={{
                                        headerShown: false,
                                        presentation: 'modal',
                                    }}
                                />
                                <Stack.Screen name='forbidden' options={{ headerShown: false }} />
                                <Stack.Screen
                                    name='error'
                                    options={{
                                        headerShown: false,
                                        presentation: 'modal',
                                    }}
                                />
                                <Stack.Screen
                                    name='docustreamDetails'
                                    options={{
                                        headerShown: false,
                                    }}
                                />
                                <Stack.Screen
                                    name='docustreamTranscript'
                                    options={{
                                        headerShown: false,
                                        presentation: 'modal',
                                    }}
                                />
                                <Stack.Screen
                                    name='docustreamNotes'
                                    options={{
                                        headerShown: false,
                                        presentation: 'modal',
                                    }}
                                />
                                <Stack.Screen
                                    name='docustreamEmail'
                                    options={{
                                        headerShown: false,
                                        presentation: 'modal',
                                    }}
                                />
                                <Stack.Screen
                                    name='profile'
                                    options={{
                                        headerShown: false,
                                        presentation: 'modal',
                                    }}
                                />
                            </Stack>
                        </PortalProvider>
                    </GestureHandlerRootView>
                </SafeAreaProvider>
            </QueryClientProvider>
        );
    }
};

export default Sentry.wrap(RootLayout);
