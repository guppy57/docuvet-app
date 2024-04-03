import {
    View,
    Text,
    Pressable
} from 'react-native';

const BACKGROUND_GREY = '#F1F1F1';

export default function SwitchTabs({
    tabs,
    activeTab,
    setActiveTab,
    style
}) {
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            backgroundColor: BACKGROUND_GREY,
            borderRadius: 8,
            ...style
        }}>
            {tabs.map((tab, index) => {
                const tabColor = activeTab === tab ? 'white' : BACKGROUND_GREY;

                return <Pressable
                    key={index}
                    style={{
                        paddingVertical: 8,
                        paddingHorizontal: 16,
                        backgroundColor: tabColor,
                        borderRadius: 8,
                        margin: 2
                    }}
                    onPress={() => setActiveTab(tab)}
                >
                    <Text style={{
                        color: 'black'
                    }}>
                        {tab}
                    </Text>
                </Pressable>
            })}
        </View>
    )
}
