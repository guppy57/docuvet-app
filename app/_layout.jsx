import { Stack } from 'expo-router';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PortalProvider } from '@gorhom/portal';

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
        <SafeAreaProvider>
            <PortalProvider>
                <QueryClientProvider client={queryClient}>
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
                            name='appointmentDetails'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='editCustomer'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='editPatient'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='editAppointment'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='recordAppointment'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='appointmentPatientRecords'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='editAppointmentPatientRecords'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='appointmentPatientTranscript'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name='forbidden'
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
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
                            name='submitDocustream'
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
                </QueryClientProvider>
            </PortalProvider>
        </SafeAreaProvider>
    );
};

export default RootLayout;
