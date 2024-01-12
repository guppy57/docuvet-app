import Login from '../components/login';
import { Link } from 'expo-router';
import { View } from 'react-native';

const Home = () => {
    return (
        <View>
            <Login />
            <Link href='/(tabs)'>Welcome Screen?</Link>
            <Link href='/(tabs)/appointments'>Appointments</Link>
        </View>
    );
};

export default Home;
