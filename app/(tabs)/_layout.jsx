import { View, Image } from "react-native";
import { Tabs } from "expo-router";
import {
  Spinner,
  AddressBook,
  Tray,
  Microphone,
  CalendarBlank,
} from "phosphor-react-native";
import { router } from "expo-router";
import { createDocustream } from "../../api/docuvet";
import { setRecordDocustreamProps } from "../../utils/async-storage";

const SHARED_SCREEN_OPTIONS = {
  headerShown: false,
  tabBarShowLabel: false,
  tabBarIconStyle: {
    marginTop: 12,
  },
};
const TAB_ICON_PROPS = {
  size: 28,
  weight: "bold",
};
const ACTIVE_COLOR = "#232221";
const INACTIVE_COLOR = "#B1ABA7";
const chooseColor = (focused) => (focused ? ACTIVE_COLOR : INACTIVE_COLOR);

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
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
        name="docustreams"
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
        name="recordDocustreamDummy"
        options={{
          ...SHARED_SCREEN_OPTIONS,
          tabBarIcon: () => {
            return (
              // <View
              //   style={{
              //     marginTop: -24,
              //     padding: 16,
              //     borderRadius: 48,
              //     borderWidth: 1,
              //     backgroundColor: "#ECFFF3",
              //     borderColor: "#0B846440",
              //   }}
              // >
              //   <Microphone
              //     weight="bold"
              //     {...{
              //       size: 48,
              //       color: "#0B7E5B",
              //     }}
              //   />
              // </View>
              <Image
                source={require("../../assets/recording-button.png")}
                style={{ width: 112, height: 112, marginTop: -48  }}
              />
            );
          },
        }}
        listeners={() => ({
          tabPress: async (event) => {
            event.preventDefault();
            const { docustream } = await createDocustream();

            await setRecordDocustreamProps(docustream);

            router.push("/recordDocustream");
          },
        })}
      />
      <Tabs.Screen
        name="customersAndPatients"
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
        name="appointments"
        options={{
          ...SHARED_SCREEN_OPTIONS,
          tabBarIcon: ({ focused }) => (
            <CalendarBlank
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
