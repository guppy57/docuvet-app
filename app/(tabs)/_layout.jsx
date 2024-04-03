import {
    View
} from 'react-native';
import { Tabs } from 'expo-router';
import {
    House,
    AddressBook,
    Stethoscope,
    Microphone,
    Bell
} from 'phosphor-react-native';
import { router } from 'expo-router';
import { removeAppointmentDetails } from '../../utils/async-storage';

const SHARED_SCREEN_OPTIONS = {
    headerShown: false,
    tabBarShowLabel: false,
    tabBarIconStyle: {
        marginTop: 12
    }
};
const TAB_ICON_PROPS = {
    size: 28,
    weight: 'bold'
};
const ACTIVE_COLOR = '#232221'
const INACTIVE_COLOR = '#B1ABA7'
const chooseColor = (focused) => focused ? ACTIVE_COLOR : INACTIVE_COLOR;


export default function TabsLayout() {
    return (
        <Tabs>
            <Tabs.Screen
                name='notifications'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({focused}) => <Bell {...{
                        ...TAB_ICON_PROPS,
                        color: chooseColor(focused)
                    }} />
                }}
            />
            <Tabs.Screen
                name='patients'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({focused}) => <Stethoscope {...{
                        ...TAB_ICON_PROPS,
                        color: chooseColor(focused),
                        style: {
                            marginLeft: -20
                        }
                    }} />
                }}
            />
            <Tabs.Screen
                name='newDocustream'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({focused}) => {
                        return <View style={{
                            marginTop: -24,
                            padding: 16,
                            borderRadius: 48,
                            borderWidth: 1,
                            backgroundColor: '#ECFFF3',
                            borderColor: '#0B846440'
                        }}>
                            <Microphone {...{
                                size: 48,
                                color: chooseColor(focused),
                            }} />
                        </View>
                    }
                }}
                listeners={() => ({
                    tabPress: async (event) => {
                        event.preventDefault();
                        await removeAppointmentDetails();
                        router.push('/recordDocustream');
                    }
                })}
            />
            <Tabs.Screen
                name='customersAndPatients'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({focused}) => <AddressBook {...{
                        ...TAB_ICON_PROPS,
                        color: chooseColor(focused),
                        style: {
                            marginRight: -20
                        }
                    }} />
                }}
            />
            <Tabs.Screen
                name='index'
                options={{
                    ...SHARED_SCREEN_OPTIONS,
                    tabBarIcon: ({focused}) => <House {...{
                        ...TAB_ICON_PROPS,
                        color: chooseColor(focused)
                    }} />
                }}
            />
        </Tabs>
    );
};
