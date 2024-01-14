import { Link } from 'expo-router';
import { View } from 'react-native';

const Home = () => {
    return (
        <View>
            <Link href='login'>Login</Link>
        </View>
    );
};

export default Home;
