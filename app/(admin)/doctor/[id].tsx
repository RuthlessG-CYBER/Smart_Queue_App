import {
  View,
  Text,
  ScrollView,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import axios from "axios";
import { useEffect, useState } from "react";
import { BASE_URL } from "../../_layout";
import { Ionicons } from "@expo/vector-icons";

type Patient = {
  _id: string;
  name: string;
};

type Appointment = {
  _id: string;
  patientId: Patient;
  queueNumber: number;
  type: "in_person" | "teleconsultation";
  status: "waiting" | "in_consultation" | "completed" | "cancelled";
  slotStartTime: string;
  slotEndTime: string;
  appointmentDate: string;
  estimatedStartTime?: string;
};

export default function Doctor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [queue, setQueue] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const res = await axios.get<Appointment[]>(
        `${BASE_URL}/doctor/${id}/queue/live`
      );
      setQueue(res.data);
    } catch {
      setQueue([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const startConsultation = async (appointmentId: string) => {
    await axios.patch(`${BASE_URL}/${appointmentId}/start`);
    fetchQueue();
  };

  const endConsultation = async (appointmentId: string) => {
    await axios.patch(`${BASE_URL}/${appointmentId}/end`);
    fetchQueue();
  };

  const cancelAppointment = async (appointmentId: string) => {
    await axios.patch(`${BASE_URL}/${appointmentId}/cancel`);
    fetchQueue();
  };

  const activeAppointment = queue.find((a) => a.status === "in_consultation");

  const nextWaitingAppointment = queue
    .filter((a) => a.status === "waiting")
    .sort((a, b) => a.queueNumber - b.queueNumber)[0];

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-3 pb-32 px-6 rounded-b-[50px]">
          <View className="flex-row items-center gap-4 justify-between">
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2 shadow-lg shadow-blue-400 rounded-full bg-black/20"
            >
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white font-semibold text-lg">
              Doctor Dashboard
            </Text>
          </View>
          <Text className="text-3xl font-extrabold text-white mt-6">
            Patients Queue
          </Text>
          <Text className="text-blue-200 mt-1 text-sm">
            Live consultation workflow
          </Text>
        </View>

        <View className="flex-1 px-4 -mt-24">
          {loading ? (
            <Text className="text-center text-gray-500 mt-12">
              Loading queue...
            </Text>
          ) : !loading && queue.length === 0 ? (
            <View className="flex-1 items-center mt-32">
              <Ionicons name="people-outline" size={64} color="#9ca3af" />
              <Text className="text-lg font-semibold text-gray-800 mt-4">
                No patients in queue
              </Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {queue.map((item) => {
                const showStartCancel =
                  !activeAppointment &&
                  nextWaitingAppointment?._id === item._id &&
                  item.status === "waiting";

                const showEnd =
                  activeAppointment?._id === item._id &&
                  item.status === "in_consultation";

                return (
                  <View
                    key={item._id}
                    className={`rounded-3xl mb-6 shadow-sm border ${
                      item.status === "in_consultation"
                        ? "bg-blue-50 border-blue-200"
                        : item.status === "completed"
                          ? "bg-green-50 border-green-200"
                          : item.status === "cancelled"
                            ? "bg-red-50 border-red-200"
                            : "bg-white border-gray-100"
                    }`}
                  >
                    <View className="px-6 pt-6 pb-4">
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1 pr-4">
                          <Text className="text-lg font-bold text-gray-900">
                            {item.patientId.name}
                          </Text>
                          <Text className="text-gray-500 mt-1 text-sm">
                            {item.type === "in_person"
                              ? "In-Person Consultation"
                              : "Teleconsultation"}
                          </Text>
                        </View>

                        <View className="items-end">
                          <View className="bg-blue-100 px-3 py-1 rounded-full mb-2">
                            <Text className="text-blue-700 text-xs font-semibold">
                              Queue #{item.queueNumber}
                            </Text>
                          </View>

                          <View
                            className={`px-3 py-1 rounded-full ${
                              item.status === "in_consultation"
                                ? "bg-blue-600"
                                : item.status === "completed"
                                  ? "bg-green-600"
                                  : item.status === "cancelled"
                                    ? "bg-red-600"
                                    : "bg-gray-300"
                            }`}
                          >
                            <Text className="text-white text-xs font-semibold capitalize">
                              {item.status.replace("_", " ")}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View className="mt-4 border-t border-gray-100 pt-4">
                        <View className="flex-row justify-between">
                          <Text className="text-gray-500 text-sm">Slot</Text>
                          <Text className="text-gray-700 font-medium text-sm">
                            {item.slotStartTime} – {item.slotEndTime}
                          </Text>
                        </View>

                        {item.estimatedStartTime && (
                          <View className="flex-row justify-between mt-2">
                            <Text className="text-gray-500 text-sm">
                              Estimated Start
                            </Text>
                            <Text className="text-green-600 font-semibold text-sm">
                              {new Date(
                                item.estimatedStartTime
                              ).toLocaleTimeString()}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>

                    {(showStartCancel || showEnd) && (
                      <View className="flex-row gap-3 px-6 pb-6">
                        {showStartCancel && (
                          <>
                            <Pressable
                              onPress={() => startConsultation(item._id)}
                              className="flex-1 bg-blue-600 py-3 rounded-xl"
                            >
                              <Text className="text-white text-center font-semibold">
                                Start Consultation
                              </Text>
                            </Pressable>

                            <Pressable
                              onPress={() => cancelAppointment(item._id)}
                              className="flex-1 bg-red-500 py-3 rounded-xl"
                            >
                              <Text className="text-white text-center font-semibold">
                                Cancel
                              </Text>
                            </Pressable>
                          </>
                        )}

                        {showEnd && (
                          <Pressable
                            onPress={() => endConsultation(item._id)}
                            className="flex-1 bg-green-600 py-3 rounded-xl"
                          >
                            <Text className="text-white text-center font-semibold">
                              End Consultation
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
