import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable, Linking, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";
import { BASE_URL } from "../../_layout";
import { useRouter } from "expo-router";

type Doctor = {
  _id: string;
  name: string;
  specialization: string;
};

type Clinic = {
  _id: string;
  name: string;
};

type Appointment = {
  _id: string;
  doctorId: Doctor;
  clinicId: Clinic;
  appointmentDate: string;
  slotStartTime: string;
  slotEndTime: string;
  queueNumber: number;
  type: "in_person" | "teleconsultation";
  status: "waiting" | "in_consultation" | "completed" | "cancelled";
  estimatedStartTime: string;
  link: string;
};

const getStatusStyle = (status: Appointment["status"]) => {
  switch (status) {
    case "waiting":
      return { bg: "bg-yellow-100", text: "text-yellow-700" };
    case "in_consultation":
      return { bg: "bg-blue-100", text: "text-blue-700" };
    case "completed":
      return { bg: "bg-green-100", text: "text-green-700" };
    default:
      return { bg: "bg-red-100", text: "text-red-700" };
  }
};

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [queueNumber, setQueueNumber] = useState<number | null>(null);

  const router = useRouter();

  const openVideoLink = async (url: string) => {
    try {
      if (!url) return;

      let finalUrl = url.trim();

      if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
        finalUrl = `https://${finalUrl}`;
      }

      await Linking.openURL(finalUrl);
    } catch (error) {
      Toast.show(
        "Failed to open the video link. Please try again.",
        Toast.LONG
      );
      console.log("Link open error:", error);
    }
  };
  const fetchAppointments = async () => {
    try {
      const patientId = await AsyncStorage.getItem("userID");
      if (!patientId) return;

      const res = await axios.get(`${BASE_URL}/patient/${patientId}`);
      setAppointments(res.data || []);
    } catch (error) {
      console.log("Failed to fetch appointments", error);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 10000);
    return () => clearInterval(interval);
  }, []);

  const doctorId = appointments?.[0]?.doctorId?._id;

  const fetchCurrentConsultation = async () => {
    if (!doctorId) return;
    console.log(doctorId);
    try {
      const res = await axios.get(
        `${BASE_URL}/doctor/${doctorId}/current-consultation`
      );
      const queue = res.data.appointment?.queueNumber ?? null;
      setQueueNumber(queue);
    } catch (error) {
      console.log("Failed to fetch current consultation", error);
      setQueueNumber(null);
    }
  };

  useEffect(() => {
    fetchCurrentConsultation();
  }, [doctorId]);

  const runningAppointment = appointments.find(
    (a) => a.status === "in_consultation"
  );

  const otherAppointments = appointments.filter(
    (a) => a.status !== "in_consultation"
  );

  return (
    <SafeAreaView className="flex-1 bg-blue-600">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-600 pt-8 pb-20 px-6 rounded-b-3xl">
          <Text className="text-2xl font-bold text-white">My Appointments</Text>
          <Text className="text-blue-100 mt-1">
            Live queue & consultation details
          </Text>

          <View className="flex-row items-center mt-4 justify-between">
            <Text className="text-white font-medium">Currently Running</Text>
            <Text className="text-white font-bold">{queueNumber ?? "N/A"}</Text>
          </View>
        </View>

        <ScrollView
          className="px-5 -mt-12"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await fetchAppointments();
                await fetchCurrentConsultation();
                setRefreshing(false);
              }}
            />
          }
        >
          {loading && (
            <View className="items-center mt-32">
              <Ionicons
                name="notifications-off-outline"
                size={50}
                color="#9CA3AF"
                className="animate-spin"
              />
              <Text className="text-gray-500 mt-5 text-base">
                Loading appointments...
              </Text>
            </View>
          )}

          {!loading && runningAppointment && (
            <View className="mb-6 bg-white rounded-3xl p-5 shadow-lg border border-gray-200">
              <Text className="text-xs text-blue-600 uppercase mb-2">
                Currently Running
              </Text>

              <Text className="text-lg font-extrabold text-gray-900">
                Dr. {runningAppointment.doctorId.name}
              </Text>
              <Text className="text-sm text-gray-600">
                {runningAppointment.doctorId.specialization}
              </Text>

              <View className="mt-4 flex-row justify-between items-center">
                <View className="flex-row items-center">
                  <View className="h-2 w-2 rounded-full bg-green-500 mr-2" />
                  <Text className="text-gray-700 font-medium">
                    {runningAppointment.type === "teleconsultation"
                      ? "Online Consultation"
                      : "In-person Consultation"}
                  </Text>
                </View>

                <View className="bg-blue-100 px-4 py-1 rounded-full">
                  <Text className="text-blue-700 font-extrabold text-lg">
                    #{runningAppointment.queueNumber}
                  </Text>
                </View>
              </View>
              {runningAppointment.type === "teleconsultation" &&
                runningAppointment.link && (
                  <Pressable
                    onPress={() => openVideoLink(runningAppointment.link)}
                    className="mt-5 bg-blue-600 py-3 rounded-2xl"
                  >
                    <Text className="text-white text-center font-semibold">
                      Join Video Consultation
                    </Text>
                  </Pressable>
                )}
            </View>
          )}

          {!loading &&
            otherAppointments.length === 0 &&
            !runningAppointment && (
              <View className="flex-1 items-center justify-center mt-28 bg-white p-10 rounded-3xl shadow">
                <Ionicons name="today" size={52} color="#9ca3af" />
                <Text className="text-center text-gray-500 mt-5">
                  No appointments found
                </Text>
              </View>
            )}

          {otherAppointments.map((item) => {
            const statusStyle = getStatusStyle(item.status);

            return (
              <View
                key={item._id}
                className="bg-white rounded-3xl p-5 shadow-md mb-5"
              >
                <View className="flex-row justify-between items-center">
                  <View>
                    <Text className="text-lg font-semibold text-gray-900">
                      {item.doctorId?.name}
                    </Text>
                    <Text className="text-sm text-blue-600 mt-1">
                      {item.doctorId?.specialization}
                    </Text>
                  </View>

                  <View className={`px-3 py-1 rounded-full ${statusStyle.bg}`}>
                    <Text
                      className={`text-xs font-semibold ${statusStyle.text}`}
                    >
                      {item.status.replace("_", " ").toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View className="mt-4 flex-row items-center">
                  <Ionicons name="location-outline" size={16} color="#2563EB" />
                  <Text className="ml-2 text-sm text-gray-600">
                    {item.clinicId?.name}
                  </Text>
                </View>

                <View className="mt-4 flex-row justify-between">
                  <View>
                    <Text className="text-xs text-gray-500">Queue No</Text>
                    <Text className="text-base font-semibold text-gray-900">
                      #{item.queueNumber}
                    </Text>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500">ETA</Text>
                    <Text className="text-base font-semibold text-gray-900">
                      {new Date(item.estimatedStartTime).toLocaleTimeString(
                        [],
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </Text>
                  </View>

                  <View>
                    <Text className="text-xs text-gray-500">Type</Text>
                    <Text className="text-base font-semibold text-gray-900">
                      {item.type === "in_person" ? "In Person" : "Online"}
                    </Text>
                  </View>
                </View>

                {item.status === "completed" && (
                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: "/prescription/[id]",
                        params: { id: item._id },
                      })
                    }
                    className="mt-5 bg-green-600 py-3 rounded-2xl"
                  >
                    <Text className="text-white text-center font-semibold">
                      View Prescription
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
