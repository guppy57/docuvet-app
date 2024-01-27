import { Tabs } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import { centerItems } from '../../styles/layout';

const TabsLayout = () => {
    return (
        // <LinearGradient
        //     style={styles.container}
        //     colors={['#0B7E5B', '#09EAEA']}
        // >
            <Tabs>
                <Tabs.Screen name='index' />
                <Tabs.Screen name='appointments' />
            </Tabs>
        // </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        ...centerItems,
        height: '66%',
    },
});

export default TabsLayout;
