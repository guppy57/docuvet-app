import {
  View,
  Pressable,
  TextInput,
  TouchableWithoutFeedback,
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
  getDocustreamRecordings,
} from "../utils/async-storage";
import { updateDocustream, createDocustream } from "../api/docuvet";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { makeDateDisplay, makeTimeDisplay } from "../utils/dates";
import { Pause, CloudArrowUp, Play } from "phosphor-react-native";
import { FORREST } from "../constants/colors";
import { Audio } from "expo-av";
import { getDurationFormatted } from "../utils/av";
import { Portal, PortalHost } from "@gorhom/portal";
import {
  fetch as fetchNetInfo,
  useNetInfo
} from "@react-native-community/netinfo";
import Loading from "./Loading";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import Text from "./SexyText";
import FontLoader from "./FontLoader";
import Chance from "chance";
import * as Haptics from "expo-haptics";
import { submitDocustreamAudio } from "../api/docuvet";
import { router } from "expo-router";
import LottieView from "lottie-react-native";

const chance = new Chance();

const PAUSE_PLAY_ICON_PROPS = {
  size: 28,
  color: FORREST,
};

const GPT_ADJECTIVES = [
  "Adorable", "Bubbly", "Charming", "Delightful", "Enchanting", "Fluffy", "Giggly", "Happy",
  "Irresistible", "Joyful", "Kooky", "Lively", "Magical", "Nice", "Optimistic", "Playful",
  "Quirky", "Rosy", "Sparkly", "Twinkly", "Upbeat", "Vibrant", "Whimsical", "Zesty",
  "Amusing", "Beaming", "Cuddly", "Dreamy", "Effervescent", "Frolicsome", "Glittery", "Humorous",
  "Inviting", "Jubilant", "Kind", "Lovable", "Merry", "Nifty", "Outgoing", "Precious",
  "Radiant", "Sunny", "Tender", "Unique", "Velvety", "Witty", "Xoxo", "Yummy", "Zippy",
  "Airy", "Breezy", "Cheery", "Dainty", "Energetic", "Fanciful", "Gentle", "Heartwarming",
  "Imaginative", "Jolly", "Knickknack", "Light-hearted", "Mystical", "Nuzzly", "Ornate", "Peppy",
  "Quaint", "Refreshing", "Snuggly", "Ticklish", "Uplifting", "Vivid", "Warm", "Youthful",
  "Zappy", "Angelic", "Blissful", "Cute", "Dazzling", "Elegant", "Fizzy", "Golden",
  "Hilarious", "Incredible", "Jovial", "Keen", "Lush", "Mirthful", "Opulent", "Plush",
  "Restful", "Sugary", "Thrilling", "Ultra", "Exuberant", "Fancy", "Glowing", "Hip",
  "Idyllic", "Jaunty", "Kitschy", "Luxurious"
];

const GPT_NOUNS = [
  "Apple", "Book", "Cloud", "Desk", "Flower", "Garden", "Hat",
  "Ice", "Jacket", "Kite", "Leaf", "Moon", "Nest", "Ocean", "Pencil", "Quilt",
  "River", "Sun", "Tree", "Umbrella", "Vase", "Window", "Xylophone", "Yarn",
  "Bag", "Egg", "Grass", "Hill", "Island", "Juice",
  "Lamp", "Mountain", "Notebook", "Pillow", "Queen", "Rainbow",
  "Star", "Violin", "Water", "Potato", "Yogurt", "Zoo", "Beach",
  "Chair", "Flowerpot", "Grape", "House", "Iceberg", "Jar", "Key",
  "Lemon", "Mango", "Nut", "Orange", "Pear", "Quill", "Rock", "Sand",
  "Teapot", "Valley", "Zucchini", "Balloon",
  "Coin", "Envelope", "Glove", "Heart", "Ink", "Jungle",
  "Kettle", "Lighthouse", "Mirror", "Napkin", "Paintbrush", "Quest",
  "Rose", "Ship", "Train", "Village", "Wall", "Box", "Candle", "Daisy", "Feather",
  "Basket", "Clock", "Door", "Frame", "Globe", "Keychain", "Letter", "Map",
  "Note", "Paper", "Ribbon", "Spoon", "Tent", "Wheel"
];

async function createOfflineDocustream() {
  const randomTitle = `${chance.pickone(GPT_ADJECTIVES)} ${chance.pickone(GPT_NOUNS)}`;
  const nowISO = new Date().toISOString();

  const offlineDocustream = {
    title: randomTitle,
    start_time: nowISO,
    length: 0,
    hasOfflineEdits: true,
    createdOffline: true,
  };

  const storedDocustreams = await getDocustreams();
  await setDocustreams([...storedDocustreams, offlineDocustream]);

  return offlineDocustream;
}

export default function Recorder({ children, givenDocustream }) {
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [docustream, setDocustream] = useState({});
  const [length, setLength] = useState(0);
  const [title, setTitle] = useState(null);
  const [recording, setRecording] = useState(null);
  const [initiateRecording, setInitiateRecording] = useState(false);
  const windowHeight = Dimensions.get("window").height;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const intervalId = useRef(null);
  const unsubscribeListener = useRef(null);

  const editTitleRef = useRef(null);
  const animation = useRef(null);

  const [recordingPermission, requestPermission] = Audio.usePermissions(
    Audio.RECORD_AUDIO,
    { ask: true }
  );
  const navigation = useNavigation();
  const { isConnected } = useNetInfo();
  const queryClient = useQueryClient();

  const startRecording = async () => {
    animation.current?.play();
    await Haptics.selectionAsync();
    await requestPermission();

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const { recording: newRecording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );

    setRecording(newRecording);
    setIsPaused(false);

    intervalId.current = setInterval(async () => {
      const { durationMillis } = await newRecording.getStatusAsync();
      setLength(docustream.length + durationMillis / 1000);
    }, 1000);
  };

  const stopRecording = async () => {
    await Haptics.selectionAsync();
    clearInterval(intervalId.current);
    intervalId.current = null;

    animation.current?.pause();

    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });

    const uri = recording.getURI();
    const recordingData = { uri };

    setRecording(null);
    await addDocustreamRecording(docustreamId, recordingData);


    if (!uri) {
      router.push("/error");
      router.setParams({
        errorMessage: "No URIs found",
        referringPage: "SubmitDocustream.jsx modal",
      });
      return;
    }

    const res = await submitDocustreamAudio(docustream.id, [uri]);

    if (!res) {
      // this is where we are going to handle failed uploads
      router.push("/error");
      router.setParams({
        errorMessage: "submitDocustreamAudio failed, aborting submission",
        referringPage: "SubmitDocustream.jsx modal",
      });
      return;
    }

    // since the upload passed, we can safely delete the audio
    await removeDocustreamRecordings(docustream.id);

    // ?? is there a way to not await this so it can update 'in the background'?
    let updatedDocustream;

    if (isConnected) {
      const { docustream: updatedDocustreamApi } = await updateDocustream({
        id: docustreamId,
        length,
      });
      updatedDocustream = updatedDocustreamApi;
    } else {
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

    Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["inProgressDocustreamsQuery"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["docustreamsPipelineQuery"],
      }),
    ]);
  };

  const pauseRecording = async () => {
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
    if (recording) {
      try {
        await recording.startAsync();
        animation.current?.play();
        intervalId.current = setInterval(async () => {
          const { durationMillis } = await recording.getStatusAsync();
          setLength(docustream.length + durationMillis / 1000);
        }, 1000);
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

  const snapPoints = useMemo(() => ["60%", "75%"], []);
  const recorderRef = useRef(null);

  const handleClosePress = () => recorderRef.current?.close();

  const handleOpenPress = async () => {
    let docustreamToUse = null;

    const { isConnected } = await fetchNetInfo();

    if (!givenDocustream) {
      if (isConnected) {
        const { docustream } = await createDocustream();
        docustreamToUse = docustream;
      } else {
        docustreamToUse = await createOfflineDocustream();
      }
    } else {
      docustreamToUse = givenDocustream;
    }

    await setRecordDocustreamProps(docustreamToUse);
    setDocustream(docustreamToUse);
    setLength(docustreamToUse.length);
    setTitle(docustreamToUse.title);
    setLoading(false);
    setInitiateRecording(true);
    recorderRef.current?.snapToIndex(windowHeight < 800 ? 1 : 0);
  };

  const renderBackdrop = useCallback((props) =>
    <BottomSheetBackdrop opacity={0.75} appearsOnIndex={0} disappearsOnIndex={-1} {...props} />, []);


  const { mutate: updateTitle } = useMutation({
    mutationFn: async (title) => {
      const { isConnected } = await fetchNetInfo();

      if (isConnected) {
        await updateDocustream({ id: docustreamId, title });
      } else {
        const storedDocustreams = await getDocustreams();
        const docustreamIndex = storedDocustreams.findIndex((docustream) => docustream.id === id);
        storedDocustreams[docustreamIndex].title = title;
        storedDocustreams[docustreamIndex].hasOfflineEdits = true;
        await setDocustreams(storedDocustreams);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["inProgressDocustreamsQuery"] });
    },
  });

  return (
    <FontLoader>
      <Pressable onPress={async () => {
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
          {loading && <Loading />}
          {!loading && (
            <TouchableWithoutFeedback onPress={() => editTitleRef.current.blur()}>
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
                  <Text type="Bold" style={{
                    fontSize: 28,
                    textAlign: "center",
                    paddingBottom: 4,
                    letterSpacing: -0.3,
                  }}>
                    {title}
                  </Text>
                  <Text
                    type='Medium'
                    style={{
                      fontSize: 20,
                      color: "rgba(0,0,0,0.6)",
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
                      color: "#13CA93",
                    }}
                  >
                    {getDurationFormatted(length * 1000)}
                  </Text>
                  <View>
                    <LottieView
                      autoPlay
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
                    >
                      {!isPaused ? (
                        <Pause weight={"bold"} {...PAUSE_PLAY_ICON_PROPS} />
                      ) : (
                        <Play weight={"bold"} {...PAUSE_PLAY_ICON_PROPS} />
                      )}
                    </Pressable>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={async () => {
                        if (recording) {
                          await stopRecording();
                        } else {
                          await Haptics.selectionAsync();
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
                      onPress={async () => {
                        if (recording) await stopRecording();
                        else await Haptics.selectionAsync();

                        setIsSubmitting(true);

                        const allRecordingData = await getDocustreamRecordings();
                        const uris = allRecordingData[docustream.id]?.map(
                          ({ uri }) => uri,
                        );

                        if (!uris) {
                          router.push("/error");
                          router.setParams({
                            errorMessage: "No URIs found",
                            referringPage: "SubmitDocustream.jsx modal",
                          });
                          return;
                        }

                        await updateDocustream({
                          id: docustream.id,
                        });
                        const res = await submitDocustreamAudio(
                          docustream.id,
                          uris,
                        );

                        if (!res) {
                          router.push("/error");
                          router.setParams({
                            errorMessage: "submitDocustreamAudio failed, aborting submission",
                            referringPage: "SubmitDocustream.jsx modal",
                          });
                          return;
                        }
                        await removeDocustreamRecordings(docustream.id);

                        Promise.all([
                          queryClient.invalidateQueries({
                            queryKey: ["inProgressDocustreamsQuery"],
                          }),
                          queryClient.invalidateQueries({
                            queryKey: ["docustreamsPipelineQuery"],
                          }),
                        ]);

                        router.push("(tabs)/docustreams");
                        router.setParams({
                          scrollToTopOfPipeline: true,
                        });

                        recorderRef.current?.close();
                        setIsSubmitting(false);
                      }}
                    >
                      {isSubmitting && (
                        <ActivityIndicator size="small" color={FORREST} />
                      )}
                      {!isSubmitting && (
                        <CloudArrowUp weight='bold' size={28} color={FORREST} style={{ padding: 4 }} />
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
                      Please state the Patient name and species before starting.
                  </Text>
                </View>
              </View>
            </TouchableWithoutFeedback>
          )}
        </BottomSheet>
      </Portal>
      <PortalHost name='recorder' />
    </FontLoader>
  );
}
