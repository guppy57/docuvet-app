import {
  View,
  Pressable,
  TextInput,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import Text from '../components/SexyText';
import FontLoader from '../components/FontLoader';
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { router, useNavigation } from 'expo-router';
import {
  getRecordDocustreamProps,
  addDocustreamRecording,
  setSubmitDocustreamProps,
} from '../utils/async-storage';
import { updateDocustream } from '../api/docuvet';
import { useQueryClient } from '@tanstack/react-query';
import { makeDateDisplay, makeTimeDisplay } from '../utils/dates';
import { Pause, CloudArrowUp, Square, Play } from 'phosphor-react-native';
import { FORREST } from '../constants/colors';
import { Audio } from 'expo-av';
import { getDurationFormatted } from '../utils/av';
import Loading from '../components/Loading';
import Handlebar from '../components/Handlebar';

const PAUSE_PLAY_ICON_PROPS = {
  size: 28,
  color: FORREST,
};

export default function RecordDocustream() {
  const [loading, setLoading] = useState(true);
  const [docustream, setDocustream] = useState({});
  const [length, setLength] = useState(0);
  const [title, setTitle] = useState(null);
  const [titleFocused, setTitleFocused] = useState(false);
  const [recording, setRecording] = useState(null);
  const [initiateRecording, setInitiateRecording] = useState(false);

  const intervalId = useRef(null);
  const unsubscribeListener = useRef(null);

  const editTitleRef = useRef(null);

  const [recordingPermission, requestPermission] = Audio.usePermissions(
    Audio.RECORD_AUDIO,
    { ask: true }
  );
  const navigation = useNavigation();

  const queryClient = useQueryClient();

  const startRecording = async () => {
    await requestPermission();

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const { recording: newRecording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );
    setRecording(newRecording);

    let currentLength = docustream.length;
    intervalId.current = setInterval(() => {
      setLength(++currentLength);
    }, 1000);
  };

  const stopRecording = async () => {
    clearInterval(intervalId.current);
    intervalId.current = null;
    const { durationMillis } = await recording.getStatusAsync();

    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });

    const uri = recording.getURI();
    const recordingData = {
      uri,
      duration: durationMillis,
    };

    setRecording(null);
    await addDocustreamRecording(docustreamId, recordingData);

    const { docustream: updatedDocustream } = await updateDocustream({
      id: docustreamId,
      length,
    });
    setDocustream(updatedDocustream);
    await queryClient.invalidateQueries({ queryKey: ['inProgressDocustreams'] });
  };

  useEffect(() => {
    getRecordDocustreamProps().then((docustream) => {
      setDocustream(docustream);
      setLength(docustream.length);
      setTitle(docustream.title);
      setLoading(false);
      setInitiateRecording(true);
    });
  }, []);

  useEffect(() => {
    if (initiateRecording) {
      startRecording();
    }

    return () => {
      clearInterval(intervalId);
    };
  }, [initiateRecording]);

  useEffect(() => {
    if (unsubscribeListener.current) {
      unsubscribeListener.current();
    }
    unsubscribeListener.current = navigation.addListener(
      'beforeRemove',
      async (e) => {
        if (recording) {
          await stopRecording();
        }
      }
    );
  }, [stopRecording]);

  const {
    id: docustreamId,
    dateDisplay,
    timeDisplay,
  } = useMemo(() => {
    return {
      id: docustream.id,
      ...makeDateDisplay(new Date(docustream.start_time)),
      timeDisplay: makeTimeDisplay(new Date(docustream.start_time)),
    };
  }, [docustream]);

  if (loading) {
    return <Loading />;
  }

  return (
    <FontLoader>
      <TouchableWithoutFeedback onPress={() => editTitleRef.current.blur()}>
        <View
          style={{
            flex: 1,
          }}
        >
          <Handlebar rgba={'rgba(0,0,0,0.3)'} />
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                width: '80%',
              }}
              onPress={() => editTitleRef.current.focus()}
            >
              <TextInput
                ref={editTitleRef}
                style={{
                  fontSize: 24,
                  fontWeight: '600',
                  textAlign: 'center',
                  paddingBottom: 4,
                  borderBottomWidth: titleFocused ? 1 : 0,
                  borderBottomColor: FORREST,
                }}
                value={title}
                onChangeText={setTitle}
                onFocus={() => setTitleFocused(true)}
                onBlur={async () => {
                  setTitleFocused(false);

                  if (title !== docustream.title) {
                    const { docustream: updatedDocustream } =
                      await updateDocustream({
                        id: docustreamId,
                        title,
                      });
                    queryClient.invalidateQueries({
                      queryKey: ['inProgressDocustreams'],
                    });

                    setDocustream(updatedDocustream);
                  }
                }}
              />
            </Pressable>
            <Text
              type='Medium'
              style={{
                fontSize: 20,
                marginTop: 12,
                color: 'rgba(0,0,0,0.6)',
              }}
            >
              {dateDisplay} at {timeDisplay}
            </Text>
            <Text
              type='Black'
              style={{
                marginBottom: 24,
                marginTop: 18,
                fontSize: 18,
                color: '#13CA93',
              }}
            >
              {getDurationFormatted(length * 1000)}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '64%',
              }}
            >
              <Pressable
                style={{ padding: 4 }}
                onPress={recording ? stopRecording : startRecording}
              >
                {recording ? (
                  <Pause weight={'bold'} {...PAUSE_PLAY_ICON_PROPS} />
                ) : (
                  <Play weight={'bold'} {...PAUSE_PLAY_ICON_PROPS} />
                )}
              </Pressable>
              {/* <Pressable
                onPress={async () => {
                  if (recording) {
                    await stopRecording();
                  }
                  router.back();
                }}
                style={{
                  padding: 16,
                  borderRadius: 48,
                  borderWidth: 1,
                  backgroundColor: '#FFE9E9',
                  borderColor: '#FF000040',
                }}
              >
                <Square weight={'bold'} size={48} color={'#FF000080'} />
              </Pressable> */}
              <Pressable
                onPress={async () => {
                  if (recording) {
                    await stopRecording();
                  }
                  router.back();
                }}
              >
                <Image
                  source={require('../assets/stop-button.png')}
                  style={{ width: 100, height: 100 }}
                />
              </Pressable>
              <Pressable
                style={{ padding: 4 }}
                onPress={async () => {
                  if (recording) {
                    await stopRecording();
                  }
                  await setSubmitDocustreamProps(docustream);
                  router.push('/submitDocustream');
                }}
              >
                <CloudArrowUp weight='bold' size={28} color={FORREST} />
              </Pressable>
            </View>
            <Text
              type='MediumItalic'
              style={{
                marginTop: 32,
                fontSize: 18,
                width: '70%',
                textAlign: 'center',
              }}
            >
              Please state the Patient name and species before starting.
            </Text>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </FontLoader>
  );
}
