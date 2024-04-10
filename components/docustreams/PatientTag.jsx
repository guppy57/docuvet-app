import { View } from 'react-native';
import { createIconImage } from '../../utils/icons';
import Text from '../SexyText';
import FontLoader from '../FontLoader';

export default function PatientTag({ name, species }) {
  return (
    <FontLoader>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {createIconImage(
          `patients/${species.toLowerCase()}/${species.toLowerCase()}_2.svg`,
          {
            width: 26,
            height: 26,
            marginRight: 8,
          }
        )}
        <Text
          type='Bold'
          style={{
            color: 'black',
            fontSize: 18,
            letterSpacing: 0.2,
          }}
        >
          {name}
        </Text>
      </View>
    </FontLoader>
  );
}
