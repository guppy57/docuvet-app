import { Tabs } from 'expo-router';

const SHARED_SCREEN_OPTIONS = {
    headerShown: false,
};

export default function TabsLayout() {
    return (
        <Tabs>
            <Tabs.Screen
                name='index'
                options={SHARED_SCREEN_OPTIONS}
            />
            <Tabs.Screen
                name='appointments'
                options={SHARED_SCREEN_OPTIONS}
            />
        </Tabs>
    );
};
