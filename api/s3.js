import * as FileSystem from "expo-file-system";
import * as Sentry from "@sentry/react-native";

export async function uploadAudioToS3(presignedUrl, audioUri) {
  try {
    // First, get the file info
    const fileInfo = await FileSystem.getInfoAsync(audioUri);
    if (!fileInfo.exists) {
      throw new Error("Audio file does not exist");
    }

    // Read the file as a binary string
    const fileContent = await FileSystem.readAsStringAsync(audioUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Convert base64 to binary
    const binaryString = atob(fileContent);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Make the PUT request
    const uploadResponse = await fetch(presignedUrl, {
      method: "PUT",
      headers: {
        "Content-Length": fileInfo.size.toString(),
      },
      body: bytes,
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      Sentry.captureException(
        `Upload failed with status: ${uploadResponse.status}, Error: ${errorText}`
      );
      throw new Error(
        `Upload failed with status: ${uploadResponse.status}, Error: ${errorText}`
      );
    }

    return uploadResponse;
  } catch (error) {
    console.error("Error uploading audio:", error);
    throw error;
  }
}
