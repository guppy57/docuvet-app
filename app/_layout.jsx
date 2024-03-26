import { Stack } from 'expo-router';

const SHARED_SCREEN_OPTIONS = {
    headerShown: false,
};

const RootLayout = () => {
    return (
        <Stack>
            <Stack.Screen
                name='index'
                options={SHARED_SCREEN_OPTIONS}
            />
            <Stack.Screen
                name='(tabs)'
                options={SHARED_SCREEN_OPTIONS}
            />
            <Stack.Screen
                name='appointmentDetails'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='editCustomer'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='editPatient'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='editAppointment'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='recordAppointment'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='appointmentPatientRecords'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='editAppointmentPatientRecords'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='appointmentPatientTranscript'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='forbidden'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name='error'
                options={{
                    headerShown: false,
                    presentation: 'modal'
                }}
            />
        </Stack>
    );
};

export default RootLayout;
