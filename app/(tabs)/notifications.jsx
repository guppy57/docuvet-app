import { View, Pressable, ScrollView, RefreshControl } from 'react-native';
import Text from '../../components/SexyText';
import FontLoader from '../../components/FontLoader';
import Helmet from '../../components/Helmet';

export default function Notifications() {
    return (
        <FontLoader>
            <View
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    paddingTop: 64,
                }}
            >
                <View
                    style={{
                        flexDirection: 'column',
                        paddingHorizontal: 16,
                    }}
                >
                    <Helmet title="Notifications" />
                </View>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text type="Medium" style={{ fontSize: 24, textAlign: 'center', paddingHorizontal: 16 }}>Notifications are coming in a release very soon 👀</Text>
                </View>
            </View>
        </FontLoader>
    );
}