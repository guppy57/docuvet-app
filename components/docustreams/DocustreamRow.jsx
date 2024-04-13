// eventually when we implement the ability to toggle between
// the clinic's pipeline and the signed in user's pipeline
// we will need to display the provider as per the mockups.
// that will require some finangling with the API to get that data

// import { SvgXml } from 'react-native-svg';
// import AudioFileXml from './AudioFileXml';

import { useState } from 'react';
import { View, Image, TextInput } from 'react-native';
import { getMonth, makeTimeDisplay } from '../../utils/dates';
import { ArrowRight } from 'phosphor-react-native';
import { READY, COMPLETED } from '../../constants/docustream-statuses';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDocustream } from '../../api/docuvet';
import Text from '../SexyText';
import FontLoader from '../FontLoader';
import { FORREST } from '../../constants/colors';

export default function DocustreamRow({
    id,
    title: initialTitle,
    startTime,
    timeUploaded,
    length,
    apptTypeTitle,
    status,
    alignRow = 'center',
}) {
    const [title, setTitle] = useState(initialTitle);

    const month = getMonth(new Date(startTime).getMonth());
    const date = new Date(startTime).getDate();
    const min = Math.floor(length / 60);
    const sec = length % 60;
    const queryClient = useQueryClient();

    const { mutate } = useMutation({
        mutationFn: async (title) => {
            await updateDocustream({ id, title });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['docustreams'] });
        },
    });

    return (
        <FontLoader>
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                }}
            >
                <View
                    style={{
                        flex: 5,
                        flexDirection: 'row',
                        alignItems: alignRow,
                        justifyContent: 'start'
                    }}
                >
                    <Image
                        style={{ height: 58, width: 58, marginRight: 6, marginLeft: -4 }}
                        source={require('../../assets/audio-file-v2-4x.png')}
                    />
                    <View style={{
                        width: '80%'
                    }}>
                        <TextInput
                            style={{
                                fontSize: 18,
                                fontWeight: '600',
                                marginBottom: 6
                            }}
                            onBlur={async () => {
                                mutate(title);
                            }}
                            onChangeText={(text) => setTitle(text)}
                            value={title}
                        >
                        </TextInput>
                        <Text
                            type='Medium'
                            style={{ fontSize: 15, color: '#413F40' }}
                        >
                            {`${month.substring(0, 3)} ${date} `}
                            <Text style={{ color: '#6D6C6D' }}>
                from
                            </Text>
                            {` ${makeTimeDisplay(new Date(startTime))} `}
                            {timeUploaded && (
                                <Text type='Medium'>
                                    <Text type='Regular' style={{ color: '#6D6C6D' }}>
                    →
                                    </Text>
                                    {` ${makeTimeDisplay(new Date(timeUploaded))}`}
                                </Text>
                            )}
                        </Text>
                        {apptTypeTitle && (
                            <Text
                                type='Bold'
                                style={{
                                    fontSize: 18,
                                    color: FORREST,
                                    fontWeight: '600',
                                    marginTop: 6,
                                }}
                            >
                                <Text type='Regular' style={{ color: '#6D6C6D' }}>for</Text>
                                {` ${apptTypeTitle}`}
                            </Text>
                        )}
                    </View>
                </View>
                <View style={{
                    flex: 1,
                    alignItems: 'flex-end',
                }}>
                    {[READY, COMPLETED].includes(status) ? (
                        <ArrowRight weight='bold' size={24} color='#6D6C6D' />
                    ) : (
                        <Text
                            type='Medium'
                            style={{ fontSize: 16, color: '#6D6C6D' }}
                        >{`${min}m ${sec}s`}</Text>
                    )}
                </View>
            </View>
        </FontLoader>
    );
}
