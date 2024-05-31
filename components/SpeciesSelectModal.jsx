import {
    Text,
    Pressable
} from 'react-native';
import {
    useEffect,
    useState
} from 'react';
import SearchModal from './SearchModal';
import { getSpecies } from '../api/docuvet';
import * as Haptics from 'expo-haptics';

export default function SpeciesSelectModal({
    isVisible,
    closeModal,
    setSpecies: setSpeciesState
}) {
    const [species, setSpecies] = useState([]);

    useEffect(() => {
        getSpecies().then(({species}) => setSpecies(species));
    }, []);

    return (
        <SearchModal
            data={species}
            renderDatum={species => {
                const {
                    id,
                    name
                } = species;
                
                return (
                    <Pressable
                        key={id}
                        style ={{
                            flexDirection: 'row',
                            paddingVertical: 8,
                            paddingLeft: 4,
                            alignItems: 'center'
                        }}
                        onPress={async () => {
                            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setSpeciesState(species);
                        }}
                    >
                        <Text style={{
                            fontSize: 20
                        }}>{name}</Text>
                    </Pressable>
                );
            }}
            filter={({name}, searchTerm) => {
                const searchTermLower = searchTerm.toLowerCase();
                const nameLower = name.toLowerCase();

                return nameLower.includes(searchTermLower);
            }}
            isVisible={isVisible}
            style={{
                height: '91%',
                width: '100%',
                borderRadius: 8,
                position: 'absolute',
                bottom: 0,
            }}
            closeModal={closeModal}
            searchPlaceholder='Search species'
        />
    );
}
