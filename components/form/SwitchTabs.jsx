import {
    View,
    Pressable
} from 'react-native';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import * as Haptics from 'expo-haptics';

const BACKGROUND_GREY = '#F1F1F1';

export default function SwitchTabs({
    tabs,
    activeTab,
    setActiveTab,
    style
}) {
    return (
        <FontLoader>
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    backgroundColor: BACKGROUND_GREY,
                    borderRadius: 8,
                    ...style,
                }}
            >
                {tabs.map((tab, index) => {
                    const tabColor = activeTab === tab ? 'white' : BACKGROUND_GREY;

                    return (
                        <Pressable
                            key={index}
                            style={{
                                paddingVertical: 8,
                                paddingHorizontal: 16,
                                backgroundColor: tabColor,
                                borderRadius: 8,
                                margin: 2,
                            }}
                            onPress={async () => {
                                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
                                setActiveTab(tab);
                            }}
                        >
                            <Text
                                type='Medium'
                                style={{
                                    color: 'black',
                                }}
                            >
                                {tab}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </FontLoader>
    );
}
