import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { centerItems } from '../../styles/layout';

export default function Home() {
    return (
        <View style={styles.container}>
            <Text>Open up app/index.js to start working on your app!</Text>
            <StatusBar style='auto' />
        </View>
    );
}

const styles = StyleSheet.create({
    container: centerItems
});
