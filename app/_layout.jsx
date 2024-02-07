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
                    presentation: 'modal',
                    animation: 'slide_from_right'
                }}
            />
        </Stack>
    );
};

export default RootLayout;
