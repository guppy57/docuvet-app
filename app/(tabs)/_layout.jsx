import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import {
    AddressBook,
    Bell,
    Spinner,
    Tray,
} from 'phosphor-react-native';
import { Image } from 'react-native';
import Recorder from '../../components/Recorder';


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

export default function TabsLayout() {

    return (
        <Tabs
            screenListeners={{
                tabPress: () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                },
            }}
        >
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
