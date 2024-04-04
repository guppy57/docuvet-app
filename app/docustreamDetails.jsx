// TODO: Implement a Skeleton for the loading state

import { useState, useEffect } from "react";
import { View, Text, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { FORREST, MEDICAL_BLUE } from "../constants/colors";
import Handlebar from "../components/Handlebar";
import { getDocuStream } from "../utils/async-storage";
import { getDocuStreamById } from "../api/docuvet";
import { getMonth, makeTimeDisplay } from "../utils/dates";
import SectionedInfoCard from "../components/SectionedCard";
import { createIconImage } from "../utils/icons";
import CalendarIcon from "../components/CalendarIcon";

export default function DocuStreamDetails() {
  const [docustream, setDocustream] = useState(null);
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    const fetchDocustream = async () => {
      const docustream = await getDocuStream();
      setDocustream(docustream);

      // this is kinda dumb, I am fetching the docustream AND the provider
      // but we already have the docustream details in the async storage
      // so we technically only really need to fetch the provider, will fix later
      const data = await getDocuStreamById(docustream.id);
      setProvider(data.provider);
    };

    fetchDocustream();
  }, []);

  const calculateFontSize = () => {
    if (!docustream) return 36;
    if (docustream.title.length < 15) return 36;
    else if (docustream.title.length > 15 && docustream.title.length < 25)
      return 28;
    else if (docustream.title.length > 25 && docustream.title.length < 35)
      return 24;
    else return 20;
  };

  return (
    <LinearGradient
      colors={[FORREST, MEDICAL_BLUE]}
      style={{
        flex: 1,
        flexDirection: "column",
        paddingHorizontal: 20,
      }}
    >
      <Handlebar />
      {(!docustream || !provider) && (
        <View>
          <Text>Loading</Text>
        </View>
      )}
      {docustream && provider && (
        <View
          key={docustream.id}
          style={{
            flexDirection: "column",
            paddingTop: 32,
          }}
        >
          <Text
            style={{
              fontSize: calculateFontSize(),
              fontWeight: "bold",
              color: "white",
              letterSpacing: -0.5,
            }}
          >
            {docustream.title}
          </Text>
          <View
            style={{
              marginTop: 0,
              flexDirection: "row",
              alignItems: "baseline",
              justifyContent: "start",
            }}
          >
            <Text
              style={{
                letterSpacing: -0.5,
                fontSize: 18,
                fontWeight: "400",
                color: "#DDDDDD",
              }}
            >
              for{" "}
            </Text>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "500",
                color: "white",
                marginTop: 8,
                letterSpacing: -0.5,
              }}
            >
              {docustream.appointment_type.title}{" "}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "400",
                  color: "#DDDDDD",
                }}
              >
                by
              </Text>
              <Image
                source={{ uri: provider.profilePicture }}
                style={{
                  width: 24,
                  height: 24,
                  marginLeft: 5,
                  marginRight: 4,
                  borderRadius: 100,
                }}
              />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "500",
                  color: "white",
                  letterSpacing: -0.5,
                }}
              >
                {provider.prefix == "Dr." ? "Dr. " : ""}
                {provider.firstName + " " + provider.lastName}
              </Text>
            </View>
          </View>
          <View style={{ marginTop: 32 }}>
            <SectionedInfoCard style={{ marginBottom: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <CalendarIcon month={"Mar"} date={28} />
                <View style={{ marginLeft: 12 }}>
                  <Text
                    style={{
                      color: "rgba(255, 255, 255, 0.77)",
                      fontSize: 15,
                      fontWeight: "500",
                      marginBottom: 4,
                      letterSpacing: -0.4,
                    }}
                  >
                    {`${getMonth(
                      new Date(docustream.start_time).getMonth()
                    ).substring(0, 3)} ${new Date(
                      docustream.start_time
                    ).getDate()} `}
                  </Text>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "500",
                      color: "white",
                      letterSpacing: -0.5,
                    }}
                  >
                    {makeTimeDisplay(new Date(docustream.start_time))}{" "}
                    <Text style={{ fontWeight: "400", color: "#DDDDDD" }}>
                      →
                    </Text>{" "}
                    {makeTimeDisplay(new Date(docustream.time_uploaded))}{" "}
                    <Text style={{ fontWeight: "400", color: "#DDDDDD" }}>
                      ·
                    </Text>{" "}
                    {`${Math.floor(docustream.length / 60)}m ${
                      docustream.length % 60
                    }s`}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                {createIconImage(
                  `patients/${docustream.inferred_patient_species.toLowerCase()}/${docustream.inferred_patient_species.toLowerCase()}_2.svg`,
                  {
                    width: 52,
                    height: 52,
                    marginRight: 12,
                  }
                )}
                <View>
                  <Text
                    style={{
                      color: "rgba(255, 255, 255, 0.77)",
                      fontSize: 15,
                      fontWeight: "500",
                      marginBottom: 4,
                      letterSpacing: -0.4,
                    }}
                  >
                    Inferred Patient
                  </Text>
                  <Text
                    style={{ color: "white", fontSize: 20, fontWeight: "bold" }}
                  >
                    {docustream.inferred_patient_name}{" "}
                    <Text style={{ color: "#DDDDDD", fontWeight: "400" }}>
                      as{" "}
                    </Text>
                    {`${docustream.inferred_patient_species
                      .substring(0, 1)
                      .toUpperCase()}${docustream.inferred_patient_species.substring(
                      1
                    )}`}
                  </Text>
                </View>
              </View>
            </SectionedInfoCard>
          </View>
        </View>
      )}
    </LinearGradient>
  );
}
