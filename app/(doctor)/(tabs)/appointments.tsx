import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../../_layout";
import Toast from "react-native-simple-toast";
import { EvilIcons, Ionicons } from "@expo/vector-icons";
import { useRef } from "react";

type Appointment = {
  _id: string;
  patientId: {
    _id: string;
    name: string;
  };
  slotStartTime: string;
  slotEndTime: string;
  queueNumber: number;
  type: "in_person" | "teleconsultation";
  status: "waiting" | "in_consultation" | "completed" | "cancelled";
  estimatedStartTime?: string;
};

const statusBadge = (status: Appointment["status"]) => {
  switch (status) {
    case "waiting":
      return "bg-yellow-100 text-yellow-700";
    case "in_consultation":
      return "bg-blue-100 text-blue-700";
    case "completed":
      return "bg-green-100 text-green-700";
    default:
      return "bg-red-100 text-red-700";
  }
};

export default function MyAppointments() {
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null);

  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [medicines, setMedicines] = useState([
    { name: "", dosage: "", frequency: "", duration: "" },
  ]);

  const [videoLink, setVideoLink] = useState("");

  useEffect(() => {
    AsyncStorage.getItem("userID").then(setUserId);
  }, []);

  useEffect(() => {
    if (!userId) return;
    axios.get(`${BASE_URL}/doctors/data/${userId}`).then((res) => {
      setDoctorId(res.data.doctor._id);
    });
  }, [userId]);

  const fetchAppointments = async () => {
    if (!doctorId) {
      setRefreshing(false);
      return;
    }

    try {
      setRefreshing(true);

      const res = await axios.get(`${BASE_URL}/doctor/${doctorId}/queue/live`);

      setAppointments(res.data ?? []);
    } catch (err) {
      console.log("Failed to fetch appointments", err);
      Toast.show("Failed to load appointments", Toast.LONG);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!doctorId) return;
    fetchAppointments();
  }, [doctorId]);

  const startConsultation = async (id: string, type: Appointment["type"]) => {
    await axios.patch(`${BASE_URL}/${id}/start`);
    fetchAppointments();
  };

  const endConsultation = async (id: string) => {
    await axios.patch(`${BASE_URL}/${id}/end`);
    fetchAppointments();
  };

  const sendConsultationLink = async (appointmentId: string) => {
    if (!videoLink.trim()) {
      Toast.show("Please enter a video link", Toast.LONG);
      return;
    }

    try {
      await axios.post(
        `${BASE_URL}/appointment/${appointmentId}/send-consultation-link`,
        { link: videoLink }
      );

      Toast.show("Video link sent", Toast.LONG);
      setVideoLink("");
      fetchAppointments();
    } catch {
      Toast.show("Failed to send video link", Toast.LONG);
    }
  };

  const keyboardOffset = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", (e) => {
      Animated.timing(keyboardOffset, {
        toValue: e.endCoordinates.height,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });

    const hide = Keyboard.addListener("keyboardDidHide", () => {
      Animated.timing(keyboardOffset, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const submitPrescription = async () => {
    if (!selectedAppointmentId) return;
    try {
      await axios.post(`${BASE_URL}/prescription/${selectedAppointmentId}`, {
        diagnosis,
        medicines,
        notes,
      });
      setDiagnosis("");
      setNotes("");
      setMedicines([{ name: "", dosage: "", frequency: "", duration: "" }]);
      setShowPrescriptionModal(false);
      Toast.show("Prescription saved", Toast.LONG);
    } catch {
      Toast.show("Failed to save prescription", Toast.LONG);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-10 pb-28 px-6 rounded-b-[36px]">
          <Text className="text-blue-200 text-xs tracking-widest uppercase">
            Doctor Console
          </Text>
          <Text className="text-3xl font-extrabold text-white mt-2">
            Appointments
          </Text>
          <Text className="text-blue-300 mt-1 text-sm">
            Live queue & consultation control
          </Text>
        </View>

        <View className="flex-1 px-4 -mt-20">
          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={fetchAppointments}
              />
            }
          >
            {appointments.length === 0 && (
              <View className="flex-1 items-center justify-center mt-32">
                <Ionicons name="time-outline" size={50} color="#9CA3AF" />
                <Text className="text-lg text-gray-500 mt-5">
                  No appointments found
                </Text>
              </View>
            )}
            {appointments.map((item) => (
              <View
                key={item._id}
                className="mb-6 bg-white rounded-2xl border border-gray-200"
              >
                <View className="px-5 pt-5 pb-4">
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1 pr-4">
                      <Text className="text-lg font-semibold text-gray-900">
                        {item.patientId.name}
                      </Text>
                      <Text className="text-sm text-gray-500 mt-1">
                        {item.type === "teleconsultation"
                          ? "Teleconsultation"
                          : "In-person Consultation"}
                      </Text>
                    </View>

                    <View
                      className={`px-3 py-1 rounded-full ${statusBadge(
                        item.status
                      )}`}
                    >
                      <Text className="text-xs font-semibold">
                        {item.status.replace("_", " ").toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <View className="mt-5 flex-row justify-between">
                    <View>
                      <Text className="text-xs text-gray-500">Queue</Text>
                      <Text className="text-base font-semibold text-gray-900">
                        #{item.queueNumber}
                      </Text>
                    </View>

                    <View>
                      <Text className="text-xs text-gray-500">Slot</Text>
                      <Text className="text-base font-semibold text-gray-900">
                        {item.slotStartTime} – {item.slotEndTime}
                      </Text>
                    </View>

                    {item.estimatedStartTime && (
                      <View>
                        <Text className="text-xs text-gray-500">ETA</Text>
                        <Text className="text-base font-semibold text-gray-900">
                          {new Date(
                            item.estimatedStartTime
                          ).toLocaleTimeString()}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View className="border-t border-gray-100 px-5 py-4 flex-col gap-3">
                  {item.status === "waiting" && (
                    <Pressable
                      onPress={() => startConsultation(item._id, item.type)}
                      className="bg-blue-600 py-3 rounded-xl"
                    >
                      <Text className="text-white text-center font-semibold">
                        Start Consultation
                      </Text>
                    </Pressable>
                  )}

                  {item.status === "in_consultation" && (
                    <Pressable
                      onPress={() => endConsultation(item._id)}
                      className="bg-green-600 py-3 rounded-xl"
                    >
                      <Text className="text-white text-center font-semibold">
                        Complete Consultation
                      </Text>
                    </Pressable>
                  )}

                  {item.type === "teleconsultation" &&
                    item.status === "in_consultation" && (
                      <>
                        <TextInput
                          placeholder="Paste video call link"
                          placeholderTextColor="#000"
                          value={videoLink}
                          onChangeText={setVideoLink}
                          className="border border-gray-300 rounded-xl px-4 py-3 text-black"
                        />

                        <Pressable
                          onPress={() => sendConsultationLink(item._id)}
                          className="bg-black py-3 rounded-xl"
                        >
                          <View className="flex-row items-center justify-center gap-3">
                            <Ionicons name="videocam" size={20} color="white" />
                            <Text className="text-white text-center font-semibold">
                              Send Video Call Link
                            </Text>
                          </View>
                        </Pressable>
                      </>
                    )}

                  {item.status !== "cancelled" && (
                    <Pressable
                      onPress={() => {
                        setSelectedAppointmentId(item._id);
                        setShowPrescriptionModal(true);
                      }}
                      className="bg-indigo-600 py-3 rounded-xl"
                    >
                      <View className="flex-row items-center justify-center gap-3">
                        <Ionicons name="medkit" size={20} color="white" />
                        <Text className="text-white text-center font-semibold">
                          Add Prescription
                        </Text>
                      </View>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {showPrescriptionModal && (
          <View className="absolute inset-0 bg-black/50 justify-end">
            <Animated.View
              style={{
                transform: [
                  {
                    translateY: keyboardOffset.interpolate({
                      inputRange: [0, 50],
                      outputRange: [0, -230],
                      extrapolate: "clamp",
                    }),
                  },
                ],
              }}
              className="bg-white rounded-t-3xl max-h-[85%]"
            >
              <View className="items-center pt-3 pb-2">
                <View className="w-12 h-1.5 bg-gray-300 rounded-full" />
              </View>

              <Text className="text-xl font-bold text-gray-900 px-5 mb-3">
                Prescription
              </Text>

              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 15, paddingTop: 70 }}
                showsVerticalScrollIndicator={false}
              >
                <View className="px-5">
                  <TextInput
                    autoFocus
                    placeholder="Diagnosis"
                    placeholderTextColor="#000"
                    value={diagnosis}
                    onChangeText={setDiagnosis}
                    className="border border-gray-200 rounded-xl px-4 py-3 mb-4 text-black"
                  />

                  {medicines.map((med, index) => (
                    <View
                      key={index}
                      className="mb-4 border border-gray-200 rounded-xl p-3"
                    >
                      <TextInput
                        placeholder="Medicine name"
                        placeholderTextColor="#000"
                        value={med.name}
                        onChangeText={(t) => {
                          const c = [...medicines];
                          c[index].name = t;
                          setMedicines(c);
                        }}
                        className="border-b border-gray-200 pb-2 mb-2 text-black"
                      />

                      <View className="flex-row gap-2">
                        <TextInput
                          placeholder="Dosage"
                          placeholderTextColor="#000"
                          value={med.dosage}
                          onChangeText={(t) => {
                            const c = [...medicines];
                            c[index].dosage = t;
                            setMedicines(c);
                          }}
                          className="flex-1 border border-gray-200 rounded-lg px-2 py-2 text-black"
                        />

                        <TextInput
                          placeholder="Frequency"
                          placeholderTextColor="#000"
                          value={med.frequency}
                          onChangeText={(t) => {
                            const c = [...medicines];
                            c[index].frequency = t;
                            setMedicines(c);
                          }}
                          className="flex-1 border border-gray-200 rounded-lg px-2 py-2 text-black"
                        />
                      </View>

                      <TextInput
                        placeholder="Duration"
                        placeholderTextColor="#000"
                        value={med.duration}
                        onChangeText={(t) => {
                          const c = [...medicines];
                          c[index].duration = t;
                          setMedicines(c);
                        }}
                        className="mt-2 border border-gray-200 rounded-lg px-2 py-2 text-black"
                      />
                    </View>
                  ))}

                  <Pressable
                    onPress={() =>
                      setMedicines([
                        ...medicines,
                        { name: "", dosage: "", frequency: "", duration: "" },
                      ])
                    }
                    className="mb-4"
                  >
                    <Text className="text-indigo-600 font-semibold text-center">
                      + Add another medicine
                    </Text>
                  </Pressable>

                  <TextInput
                    placeholder="Notes"
                    placeholderTextColor="#000"
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    className="border border-gray-200 rounded-xl px-4 py-3  min-h-[80px] text-black"
                  />
                </View>
              </ScrollView>

              <View className="flex-row gap-3 px-5 pb-6">
                <Pressable
                  onPress={() => setShowPrescriptionModal(false)}
                  className="flex-1 bg-gray-100 py-3 rounded-xl"
                >
                  <Text className="text-center font-semibold text-gray-700">
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  onPress={submitPrescription}
                  className="flex-1 bg-blue-900 py-3 rounded-xl"
                >
                  <Text className="text-center font-semibold text-white">
                    Save Prescription
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
