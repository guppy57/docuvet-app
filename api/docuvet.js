import axios from "axios";
import { getKreativeIdToken } from "../utils/async-storage";
import { router } from "expo-router";
import { NOT_FOUND, UNAUTHORIZED, FORBIDDEN } from "../constants/status-codes";
import { GET, POST, PUT, DELETE } from "../constants/http-methods";
import { uploadAudioToS3 } from "./s3";
import * as Sentry from "@sentry/react-native";

// dev
const DOCUVET_API_URL = "https://docuvet-api-development.up.railway.app/api";

// prod
//const DOCUVET_API_URL = "https://docuvet-api-us.kreativeusa.com/api";

// TODO: refactor into an api util
export async function tryRequest({ path, method, data, headers, params }) {
  const token = await getKreativeIdToken();

  if (!token) {
    router.replace("../index");
  }

  const requestConfig = {
    url: DOCUVET_API_URL + path,
    method,
    data,
    params,
    headers: {
      ...headers,
      "Kreative-Id-Key": token,
    },
  };

  try {
    const response = await axios.request(requestConfig);
    return response.data;
  } catch (error) {
    if (error.message === "Network Error") {
      try {
        const response = await axios.request(requestConfig);
        return response.data;
      } catch {}
    }

    if (error.response !== undefined && error.response.data !== undefined) {
      if (error.response.data === "Keychain not found") {
        console.log("keychain not found");
        router.replace("/login");
      }
    }

    Sentry.captureException(error);
    /* eslint-disable indent */
    switch (error.response?.status) {
      case UNAUTHORIZED:
        router.replace("/login");
        break;
      case FORBIDDEN:
        router.replace("/forbidden");
        break;
      case NOT_FOUND:
        return {};
      default:
        router.push("/error");
        router.setParams({
          errorMessage: `Error when trying to make a request: ${method} ${path}, with data: ${JSON.stringify(data)}, params: ${JSON.stringify(params || "")}. Error: ${error.toString()}`,
        });
    }
    /* eslint-enable indent */
  }
}

// TODO: refactor into separate api files/'services'
export async function getCurrentUser() {
  return tryRequest({
    path: "/veterinarians/me",
    method: GET,
  });
}

export async function getDocustreams(startTimeISO, endTimeISO, statuses) {
  const params = {};
  if (statuses) {
    params.statuses = statuses.join(",");
  }

  if (startTimeISO) {
    params.start_time = startTimeISO;
  }

  if (endTimeISO) {
    params.end_time = endTimeISO;
  }

  return tryRequest({
    path: "/docustreams",
    method: GET,
    params,
  });
}

export async function getDocuStreamById(id) {
  return tryRequest({
    path: `/docustreams/${id}`,
    method: GET,
  });
}

export async function getDSTranscript(id) {
  return tryRequest({
    path: `/transcripts/docustreams/${id}`,
    method: GET,
  });
}

export async function getDocumentsForDocustream(id) {
  return tryRequest({
    path: `/docustreams/${id}/documents?include_content=true`,
    method: GET,
  });
}

export async function getDocumentTypes() {
  return tryRequest({
    path: "/document_types",
    method: GET,
  });
}

export async function createDocuments(docustreamId, documentTypes) {
  return tryRequest({
    path: `/docustreams/${docustreamId}/documents`,
    method: POST,
    data: { document_types: documentTypes },
  });
}

export async function deleteDocument(documentId) {
  return tryRequest({
    path: `/documents/${documentId}`,
    method: DELETE,
  });
}

export async function createDocustream(status) {
  return tryRequest({
    path: `/docustreams?status=${status}`,
    method: POST,
  });
}

export async function upsertOfflineDocustreams(offline_docustreams) {
  const offline_docustreams_fixed = offline_docustreams.map((docustream) => {
    return {
      ...docustream,
      start_time: new Date(docustream.start_time).toISOString(),
    };
  });
  return tryRequest({
    path: "/docustreams/offline",
    method: PUT,
    data: { offline_docustreams: offline_docustreams_fixed },
  });
}

export async function deleteDocustream(docustreamId) {
  return tryRequest({
    path: `/docustreams/${docustreamId}`,
    method: DELETE,
  });
}

export async function archiveDocustream(docustreamId) {
  return tryRequest({
    path: `/docustreams/${docustreamId}/archive`,
    method: DELETE,
  });
}

export async function updateDocustream(docustream) {
  return tryRequest({
    path: `/docustreams/${docustream.id}`,
    method: PUT,
    data: docustream,
  });
}

export async function getPresignedUrl(docustreamId, length) {
  return tryRequest({
    path: `/docustreams/${docustreamId}/presigned-url?length=${length}`,
    method: GET,
  });
}

export async function submitDocustreamAudio(docustreamId, audioUris, length) {
  console.log(length);
  const response = await getPresignedUrl(docustreamId, length);

  if (response.url === undefined || response.docustream === undefined) {
    console.log("Failed to get presigned URL, response:", response);
    throw new Error("Failed to get presigned URL, response:", response);
  }

  let awsResponse;

  try {
    awsResponse = await uploadAudioToS3(response.url, audioUris[0]);
  } catch (error) {
    console.log("Failed to upload audio file, error:", error);
    throw new Error("Failed to upload audio file, error:", error);
  }

  if (awsResponse.ok === false) {
    console.log("Failed to upload audio file");
    throw new Error("Failed to upload audio file");
  }

  return response.docustream;
}

export async function deleteDocustreamAudio(docustreamId) {
  return tryRequest({
    path: `/docustreams/${docustreamId}/audio`,
    method: DELETE,
  });
}

export async function getScoreForDocustream(docustreamId) {
  return tryRequest({
    path: `/docustreams/${docustreamId}/score`,
    method: GET,
  });
}

export async function setScoreForDocustream(docustreamId, score) {
  return tryRequest({
    path: `/docustreams/${docustreamId}/score`,
    method: POST,
    data: { score },
  });
}