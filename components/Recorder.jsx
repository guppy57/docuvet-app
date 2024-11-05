import {
  View,
  Pressable,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigation } from "expo-router";
import {
  addDocustreamRecording,
  setRecordDocustreamProps,
  getDocustreams,
  setDocustreams,
  removeDocustreamRecordings,
} from "../utils/async-storage";
import { createDocustream, deleteDocustream } from "../api/docuvet";
import { useQueryClient } from "@tanstack/react-query";
import { makeTimeDisplay } from "../utils/dates";
import { Pause, Play, Trash } from "phosphor-react-native";
import { FORREST, CHERRY } from "../constants/colors";
import { GENERATING } from "../constants/docustream-statuses";
import { Audio } from "expo-av";
import { getDurationFormatted } from "../utils/av";
import { Portal, PortalHost } from "@gorhom/portal";
import {
  fetch as fetchNetInfo,
  useNetInfo
} from "@react-native-community/netinfo";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import Text from "./SexyText";
import FontLoader from "./FontLoader";
import * as Haptics from "expo-haptics";
import { submitDocustreamAudio } from "../api/docuvet";
import { router } from "expo-router";
import LottieView from "lottie-react-native";
import * as Sentry from "@sentry/react-native";

const PAUSE_PLAY_ICON_PROPS = {
  size: 28,
  color: FORREST,
};

async function createOfflineDocustream() {
  const offlineDocustream = {
    title: "New Docustream",
    start_time: new Date().toISOString(),
    length: 0,
    hasOfflineEdits: true,
    createdOffline: true,
  };

  const storedDocustreams = await getDocustreams();
  await setDocustreams([...storedDocustreams, offlineDocustream]);

  return offlineDocustream;
}

export default function Recorder({ children, givenDocustream, onStop, afterStop }) {
  const [isPaused, setIsPaused] = useState(false);
  const [docustream, setDocustream] = useState({});
  const [length, setLength] = useState(0);
  const [title, setTitle] = useState(null);
  const [recording, setRecording] = useState(null);
  const [initiateRecording, setInitiateRecording] = useState(false);
  const windowHeight = Dimensions.get("window").height;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFirstRecording, setIsFirstRecording] = useState(false);
  const [bottomMessage, setBottomMessage] = useState("Please state the Patient name and species before starting.");

  const intervalId = useRef(null);
  const unsubscribeListener = useRef(null);
  const animation = useRef(null);
  const navigation = useNavigation();
  const { isConnected } = useNetInfo();
  const queryClient = useQueryClient();

  const sleep = async (ms) => {
    return new Promise(function(resolve, reject) {
      setTimeout(function() {
        resolve();
      }, ms);
    });
  };

  const startRecording = async () => {
    await Haptics.selectionAsync();

    let newRecording;

    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      await sleep(500);
    
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      newRecording = recording;

      setRecording(newRecording);
      setIsPaused(false);
    } catch (error) {
      handleClosePress();
      router.push("/error");
      router.setParams({
        errorMessage: "startRecording failed",
        referringPage: "Recorder.jsx bottom sheet",
      });
      return;
    }

    animation.current?.play();

    intervalId.current = setInterval(async () => {
      const { durationMillis } = await newRecording.getStatusAsync();
      console.log("durationMillis", durationMillis);
      const duration = length + (durationMillis / 1000);
      setLength(duration);
    }, 1000);
  };

  const stopRecording = async () => {
    if (onStop) onStop();
    setIsSubmitting(true);
    clearInterval(intervalId.current);
    intervalId.current = null;

    animation.current?.pause();

    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });

    const uri = recording.getURI();
    const recordingData = { uri };

    if (!uri) {
      router.push("/error");
      router.setParams({
        errorMessage: "No URIs found",
        referringPage: "SubmitDocustream.jsx modal",
      });
      return;
    }


    await addDocustreamRecording(docustreamId, recordingData); // storing the audio file locally
    
    setRecording(null);

    let updatedDocustream;

    if (isConnected) {
      const duration = Math.round(length);
      let newDocustream;

      try {
        newDocustream = await submitDocustreamAudio(docustream.id, [uri], duration);
      } catch (error) {
        // TODO better error handling --- allow the user to upload again
        // TODO fix the parameters (it's the Recorder module)
        Sentry.captureException(error);
        console.error("submitDocustreamAudio error", error);
        router.push("/error");
        router.setParams({
          errorMessage: "submitDocustreamAudio failed " + error,
          referringPage: "Recorder.jsx modal",
        });
        return;
      }

      if (!newDocustream) {
        // this is where we are going to handle failed uploads
        // TODO we dont want to just send the user to the error page, but let them retry the upload.
        // TODO fix the parameters (it's the Recorder module)
        Sentry.captureException("submitDocustreamAudio failed, aborting submission");
        router.push("/error");
        router.setParams({
          errorMessage: "submitDocustreamAudio failed, aborting submission",
          referringPage: "SubmitDocustream.jsx modal",
        });
        return;
      }

      updatedDocustream = newDocustream;
      // since the upload passed, we can safely delete the audio
      await removeDocustreamRecordings(docustream.id);
    } else {
      // TODO fix this as it may not make much sense with our current setup
      // TODO ideally warn the user, or move their audio to "Local Storage" when we build it
      const storedDocustreams = await getDocustreams();
      const updatedDocustreamIndex = storedDocustreams.findIndex(
        ({ id }) => id === docustreamId
      );
      updatedDocustream = {
        ...storedDocustreams[updatedDocustreamIndex],
        length,
      };
      storedDocustreams[updatedDocustreamIndex] = updatedDocustream;
      await setDocustreams(storedDocustreams);
    }

    setDocustream(updatedDocustream);
    setInitiateRecording(false);

    await queryClient.invalidateQueries({
      queryKey: ["docustreamsPipelineQuery"],
    });

    setIsSubmitting(false);
    setLength(0);
    if (afterStop) afterStop();
  };

  const pauseRecording = async () => {
    await Haptics.selectionAsync();

    if (recording) {
      try {
        await recording.pauseAsync();
        animation.current?.pause();
        intervalId.current && clearInterval(intervalId.current);
        setIsPaused(true);
      } catch (error) {
        console.error("pauseRecording error", error);
        router.push("/error");
        router.setParams({
          errorMessage: "pauseRecording failed",
          referringPage: "Recorder.jsx bottom sheet",
        });
        return;
      }
    }
  };

  const resumeRecording = async () => {
    await Haptics.selectionAsync();

    if (recording) {
      try {
        intervalId.current = setInterval(async () => {
          const { durationMillis } = await recording.getStatusAsync();
          console.log("durationMillis", durationMillis);
          setLength(durationMillis / 1000);
        }, 1000);

        await recording.startAsync();
        animation.current?.play();
        
        setIsPaused(false);
      } catch (error) {
        console.error("resumeRecord error", error);
        router.push("/error");
        router.setParams({
          errorMessage: "resumeRecord failed",
          referringPage: "Recorder.jsx bottom sheet",
        });
        return;
      }
    }
  };

  const deleteRecordingAndDocustream = async () => {
    setIsDeleting(true);

    clearInterval(intervalId.current);
    intervalId.current = null;

    animation.current?.pause();

    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });

    setRecording(null);

    await removeDocustreamRecordings(docustream.id);

    if (isFirstRecording) {
      if (isConnected) {
        await deleteDocustream(docustream.id);
      } else {
        const storedDocustreams = await getDocustreams();
        const docustreamIndex = storedDocustreams.findIndex(
          (docustream) => docustream.id === id,
        );
        storedDocustreams[docustreamIndex].status = "deleted";
        storedDocustreams[docustreamIndex].hasOfflineEdits = true;
        await setDocustreams(storedDocustreams);
      }
    }

    await queryClient.invalidateQueries({
      queryKey: ["docustreamsPipelineQuery"],
    }),

    setIsDeleting(false);
    setInitiateRecording(false);
    handleClosePress();
  };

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
      "beforeRemove",
      async (e) => {
        if (recording) {
          await stopRecording();
        }
      }
    );
  }, [stopRecording]);

  const { id: docustreamId } = useMemo(() => {
    return {
      id: docustream.id,
    };
  }, [docustream]);

  const snapPoints = useMemo(() => ["60%", "75%"], []);
  const recorderRef = useRef(null);

  const handleClosePress = () => recorderRef.current?.close();

  const handleOpenPress = async () => {
    recorderRef.current?.snapToIndex(windowHeight < 800 ? 1 : 0);
    setLength(0);
    setInitiateRecording(true);

    let docustreamToUse = null;

    const { isConnected } = await fetchNetInfo();

    if (!givenDocustream) {
      setIsFirstRecording(true);
      if (isConnected) {
        // TODO we need error handling here.
        const { docustream } = await createDocustream(GENERATING);
        docustreamToUse = docustream;
      } else {
        docustreamToUse = await createOfflineDocustream();
      }
    } else {
      docustreamToUse = givenDocustream;
    }

    queryClient.invalidateQueries({
      queryKey: ["docustreamsPipelineQuery"],
    });
    await setRecordDocustreamProps(docustreamToUse);
    setDocustream(docustreamToUse);
    setTitle(docustreamToUse.title);
  };

  const renderBackdrop = useCallback((props) =>
    <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);

  return (
    <FontLoader>
      <Pressable disabled={isSubmitting} onPress={async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        handleOpenPress();
      }}>
        {children}
      </Pressable>
      <Portal>
        <BottomSheet
          index={-1}
          ref={recorderRef}
          snapPoints={snapPoints}
          enablePanDownToClose={true}
          backdropComponent={renderBackdrop}
          onClose={async () => {
            if (recording) stopRecording();
          }}
          handleIndicatorStyle={{
            width: 75,
            height: 4,
            backgroundColor: "rgba(0,0,0,0.17)",
            borderRadius: 100,
          }}
          backgroundStyle={{
            backgroundColor: "rgba(247, 255, 250, 1)",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
          }}
        >
          <View
            style={{
              flex: 1,
            }}
          >
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "start",
                paddingTop: 16,
              }}
            >
              {isSubmitting ? (
                <View type="Bold" style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                  <Text type="Bold" style={{
                    fontSize: 28,
                    letterSpacing: -0.3
                  }}>Uploading audio</Text>
                  <ActivityIndicator color={"#6D6C6D"} style={{ marginLeft: 6, marginBottom: -4 }} />
                </View>
              ) : (
                <Text type="Bold" style={{
                  fontSize: 28,
                  textAlign: "center",
                  letterSpacing: -0.3
                }}>
                  {title || "New Docustream"}
                </Text>
              )}
              <Text
                type='Medium'
                style={{
                  paddingTop: 4,
                  fontSize: 20,
                  color: "rgba(0,0,0,0.6)",
                }}
              >
                  Today at {makeTimeDisplay(new Date())}
              </Text>
              <Text
                type='Black'
                style={{
                  marginBottom: 24,
                  marginTop: 18,
                  fontSize: 18,
                  color: "#13CA93",
                }}
              >
                {getDurationFormatted(length * 1000)}
              </Text>
              <View>
                <LottieView
                  ref={animation}
                  style={{
                    width: 800,
                    height: 165,
                    marginTop: -25,
                    marginBottom: -15,
                    backgroundColor: "transparent",
                  }}
                  speed={0.9}
                  source={require("../assets/waveform3.json")}
                />
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "64%",
                }}
              >
                <Pressable
                  style={{ padding: 4 }}
                  onPress={isPaused ? resumeRecording : pauseRecording}
                  disabled={isSubmitting}
                >
                  {!isPaused ? (
                    <Pause weight={"bold"} {...PAUSE_PLAY_ICON_PROPS} />
                  ) : (
                    <Play weight={"bold"} {...PAUSE_PLAY_ICON_PROPS} />
                  )}
                </Pressable>
                <TouchableOpacity
                  activeOpacity={0.7}
                  disabled={isSubmitting}
                  onPress={async () => {
                    setBottomMessage("Please don't close the app until upload is finished.");
                    if (recording) {
                      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      await stopRecording();
                    } else {
                      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }
                    handleClosePress();                 
                  }}
                >
                  <Image
                    source={require("../assets/stop-button.png")}
                    style={{ width: 100, height: 100 }}
                  />
                </TouchableOpacity>
                <Pressable
                  disabled={isSubmitting}
                  onPress={async () => {
                    await Haptics.selectionAsync();
                    await deleteRecordingAndDocustream();
                  }}
                >
                  {isDeleting && (
                    <ActivityIndicator size="small" color={"#6D6C6D"} />
                  )}
                  {!isDeleting && (
                    <Trash weight='bold' size={28} color={CHERRY} style={{ padding: 4 }} />
                  )}
                </Pressable>
              </View>
              <Text
                type='Medium'
                style={{
                  marginTop: 32,
                  fontSize: 18,
                  width: "70%",
                  textAlign: "center",
                }}
              >
                      {bottomMessage}
              </Text>
            </View>
          </View>
        </BottomSheet>
      </Portal>
      <PortalHost name='recorder' />
    </FontLoader>
  );
}
