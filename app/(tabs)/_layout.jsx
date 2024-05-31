import { Image, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import {
    Spinner,
    AddressBook,
    Tray,
    Bell,
} from 'phosphor-react-native';
import Recorder from '../../components/Recorder';
import * as Haptics from 'expo-haptics';

const SHARED_SCREEN_OPTIONS = {
    headerShown: false,
    tabBarShowLabel: false,
    tabBarStyle: {
        height: 72,
        paddingBottom: 12,
    }
};
const TAB_ICON_PROPS = {
    size: 28,
    weight: 'bold',
};
const ACTIVE_COLOR = '#232221';
const INACTIVE_COLOR = '#B1ABA7';
const chooseColor = (focused) => (focused ? ACTIVE_COLOR : INACTIVE_COLOR);

function HapticIcon({ children }) {
    return (
        <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            {children}
        </Pressable>
    );
}

export default function TabsLayout() {
    return (
        <Tabs>
            <Tabs.Screen
                name='index'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({ focused }) => (
                        <Tray
                            {...{
                                ...TAB_ICON_PROPS,
                                color: chooseColor(focused),
                            }}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name='docustreams'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({ focused }) => (
                        <Spinner
                            {...{
                                ...TAB_ICON_PROPS,
                                color: chooseColor(focused),
                                style: {
                                    marginLeft: -20,
                                },
                            }}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name='recordDocustreamDummy'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: () => (
                        <Recorder>
                            <Image
                                source={require('../../assets/recording-button.png')}
                                style={{ width: 112, height: 112, marginTop: -48 }}
                            />
                        </Recorder>
                    )
                }}
            />
            <Tabs.Screen
                name='customersAndPatients'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({ focused }) => (
                        <AddressBook
                            {...{
                                ...TAB_ICON_PROPS,
                                color: chooseColor(focused),
                                style: {
                                    marginRight: -20,
                                },
                            }}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name='notifications'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({ focused }) => (
                        <Bell
                            {...{
                                ...TAB_ICON_PROPS,
                                color: chooseColor(focused),
                            }}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
