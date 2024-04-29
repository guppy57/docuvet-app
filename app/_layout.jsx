import { Stack } from 'expo-router';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PortalProvider } from '@gorhom/portal';
import { GestureHandlerRootView } from 'react-native-gesture-handler';


const RootLayout = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 1 * (1000 * 60),
                cacheTime: 2 * (1000 * 60),
            },
        },
    });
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
                                    presentation: 'modal',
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
                                name='editDocustream'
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
};

export default RootLayout;
