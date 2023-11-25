import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import { getSampleMovies } from '../services/sample-movies-service';


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default function SampleMoviesView() {
    const [movies, setMovies] = useState([]);

    useEffect(() => {
        const getSampleMoviesCall = async () => {
            const movies = await getSampleMovies();

            setMovies(movies);
        };

        getSampleMoviesCall();
    }, []);

    return (
        <View style={styles.container}>
            <Text>Open up App.js to start working on your app!</Text>
            <Text>Movies</Text>
            <ul>
                {movies.map(movie => (
                    <li>{movie.title}</li>
                ))}
            </ul>

            <StatusBar style="auto" />
        </View>
    );
}
