import {request} from '../utils/requests';

const SAMPLE_MOVIES_URL = 'https://reactnative.dev/movies.json';

export async function getSampleMovies() {
    const { movies } = await request(SAMPLE_MOVIES_URL);

    return movies;
}
