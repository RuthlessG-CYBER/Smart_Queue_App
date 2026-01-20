import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { useEffect, useState } from "react";
import { BASE_URL } from "../../_layout";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Portal, Modal, TextInput } from "react-native-paper";
import { Ionicons, EvilIcons } from "@expo/vector-icons";
import Toast from "react-native-simple-toast";

export type DoctorSchedule = {
  day: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
};

export type Clinic = {
  _id: string;
  name: string;
  address: string;
  phone: string;
};

export type Doctor = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualifications: string[];
  experienceYears: number;
  clinicId: string;
  clinic?: Clinic;
  schedule: DoctorSchedule[];
  avgConsultationTime: number;
  supportsTeleconsultation: boolean;
  maxPatientsPerDay: number;
};

export default function Clinics() {

  const [refreshing, setRefreshing] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const fetchClinicById = async (clinicId: string) => {
    try {
      const res = await axios.get(`${BASE_URL}/clinic/${clinicId}`);
      if (res.data?.clinic) return res.data.clinic;
      return res.data;
    } catch {
      return null;
    }
  };

  const fetchDoctors = async () => {
    try {
      setRefreshing(true);
      const userId = await AsyncStorage.getItem("userID");
      if (!userId) return;

      const res = await axios.get(`${BASE_URL}/doctors/multipledata/${userId}`);
      const doctorsData: Doctor[] = Array.isArray(res.data.doctor)
        ? res.data.doctor
        : [];

      const doctorsWithClinic = await Promise.all(
        doctorsData.map(async (doc) => {
          if (!doc.clinicId) return doc;
          const clinic = await fetchClinicById(doc.clinicId);
          return { ...doc, clinic };
        })
      );

      setDoctors(doctorsWithClinic);
    } catch {
      setDoctors([]);
    } finally {
      setRefreshing(false);
    }
  };

  const openEdit = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setDrawerVisible(true);
  };

  const closeEdit = () => {
    setDrawerVisible(false);
    setSelectedDoctor(null);
  };

  const updateDoctor = async () => {
    if (!selectedDoctor) return;

    try {
      await axios.patch(`${BASE_URL}/doctors/update/${selectedDoctor._id}`, {
        name: selectedDoctor.name,
        email: selectedDoctor.email,
        phone: selectedDoctor.phone,
        specialization: selectedDoctor.specialization,
      });
      Toast.show("Doctor updated!", Toast.LONG);
      closeEdit();
      fetchDoctors();
    } catch (err) {
      Toast.show("Failed to update doctor", Toast.LONG);
      console.log(err);
    }
  };

  const deleteDoctor = async (doctorId: string) => {
    try {
      await axios.delete(`${BASE_URL}/doctor/delete/${doctorId}`);
      setDoctors((prev) => prev.filter((d) => d._id !== doctorId));
    } catch {}
  };

  const confirmDelete = (doctorId: string) => {
    Alert.alert(
      "Delete Doctor",
      "Are you sure you want to delete this doctor?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteDoctor(doctorId),
        },
      ]
    );
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-10 pb-28 px-6 rounded-b-[36px]">
          <Text className="text-3xl font-bold text-white">My Clinics</Text>
          <Text className="text-blue-100 mt-1 text-base">
            Manage doctors & schedules
          </Text>
        </View>

        <View className="flex-1 px-4 -mt-24">
          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={fetchDoctors}
              />
            }
          >
            {refreshing === false && (
              doctors.length === 0 && (
                <View className="mt-32 items-center">
                  <Ionicons name="person" size={48} color="#9CA3AF" />
                  <Text className="text-gray-500 text-lg mt-5">
                    No Doctors Found.
                  </Text>
                </View>
              )
            )}
            {doctors.map((d) => (
              <Pressable
                key={d._id}
                onPress={() => openEdit(d)}
                onLongPress={() => confirmDelete(d._id)}
                delayLongPress={500}
                className="bg-white mb-6 rounded-3xl overflow-hidden border border-gray-200"
              >
                <View className="flex-row items-center px-5 py-4 border-b border-gray-100">
                  <View className="h-14 w-14 rounded-full bg-blue-100 items-center justify-center">
                    <Text className="text-blue-700 font-extrabold text-xl">
                      {d.name.charAt(0)}
                    </Text>
                  </View>

                  <View className="ml-4 flex-1">
                    <Text className="text-lg font-semibold text-gray-900">
                      {d.name}
                    </Text>
                    <Text className="text-sm font-medium text-blue-600">
                      {d.specialization}
                    </Text>
                  </View>
                </View>

                <View className="px-5 py-4">
                  <View className="flex-1 justify-between flex-row">
                    <Text className="font-semibold">Email :</Text>
                    <Text className="text-gray-600">{d.email}</Text>
                  </View>
                  <View className="flex-1 justify-between flex-row">
                    <Text className="font-semibold">Phone :</Text>
                    <Text className="text-gray-600">+91-{d.phone}</Text>
                  </View>
                </View>

                {d.clinic && (
                  <View className="mx-5 mb-2 p-4 bg-white rounded-2xl border">
                    <Text className="font-semibold">{d.clinic.name}</Text>
                    <Text className="text-sm text-gray-600">
                      {d.clinic.address}
                    </Text>
                  </View>
                )}
                <View className="mx-5 mb-5">
                  <View className="flex-row items-center justify-between">
                    <EvilIcons
                      name="pencil"
                      size={24}
                      color="#9CA3AF"
                    />
                    <Text className="ml-2 text-gray-400 text-sm">
                      Press to edit, long press to delete
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>

      <Portal>
        <Modal
          visible={drawerVisible}
          onDismiss={closeEdit}
          dismissable
          contentContainerStyle={{
            backgroundColor: "#FFFFFF",
            marginHorizontal: 16,
            borderRadius: 24,
            elevation: 10,
            maxHeight: "90%",
          }}
        >
          <KeyboardAvoidingView behavior="padding">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 20 }}
            >
              <View className="mb-8 mt-4">
                <Text className="text-xl font-semibold text-black">
                  Edit Doctor
                </Text>
                <Text className="text-gray-500 mt-1">
                  Update profile details
                </Text>
              </View>

              <TextInput
                label="Name"
                mode="outlined"
                textColor="#000"
                value={selectedDoctor?.name}
                onChangeText={(text) =>
                  setSelectedDoctor((p) => (p ? { ...p, name: text } : p))
                }
                style={{ marginBottom: 14, backgroundColor: "#fff" }}
                outlineStyle={{ borderRadius: 14 }}
                outlineColor="#D1D5DB"
                activeOutlineColor="#000"
                theme={{
                  colors: { background: "#fff", onSurfaceVariant: "#000" },
                }}
              />

              <TextInput
                label="Email"
                placeholderTextColor="#fff"
                mode="outlined"
                textColor="#000"
                keyboardType="email-address"
                value={selectedDoctor?.email}
                onChangeText={(text) =>
                  setSelectedDoctor((p) => (p ? { ...p, email: text } : p))
                }
                style={{ marginBottom: 14, backgroundColor: "#fff" }}
                outlineStyle={{ borderRadius: 14 }}
                outlineColor="#D1D5DB"
                activeOutlineColor="#000"
                theme={{
                  colors: { background: "#fff", onSurfaceVariant: "#000" },
                }}
              />

              <View className="flex-row mb-6 gap-3 items-center justify-center">
                <View className="px-4 py-4 justify-center border border-gray-300 rounded-l-xl bg-gray-50">
                  <Text className="font-semibold text-black">+91</Text>
                </View>

                <TextInput
                  label="Phone"
                  mode="outlined"
                  textColor="#000"
                  keyboardType="number-pad"
                  value={selectedDoctor?.phone}
                  onChangeText={(text) =>
                    setSelectedDoctor((p) =>
                      p
                        ? {
                            ...p,
                            phone: text.replace(/[^0-9]/g, "").slice(0, 10),
                          }
                        : p
                    )
                  }
                  style={{
                    flex: 1,
                    backgroundColor: "#fff",
                    borderTopLeftRadius: 0,
                    borderBottomLeftRadius: 0,
                  }}
                  outlineStyle={{ borderRadius: 14 }}
                  outlineColor="#D1D5DB"
                  activeOutlineColor="#000"
                  theme={{
                    colors: { background: "#fff", onSurfaceVariant: "#000" },
                  }}
                />
              </View>

              <TextInput
                label="Specialization"
                mode="outlined"
                textColor="#000"
                value={selectedDoctor?.specialization}
                onChangeText={(text) =>
                  setSelectedDoctor((p) =>
                    p ? { ...p, specialization: text } : p
                  )
                }
                style={{ marginBottom: 24, backgroundColor: "#fff" }}
                outlineStyle={{ borderRadius: 14 }}
                outlineColor="#D1D5DB"
                activeOutlineColor="#000"
                theme={{
                  colors: { background: "#fff", onSurfaceVariant: "#000" },
                }}
              />

              <View className="flex-row justify-end items-center">
                <TouchableOpacity onPress={closeEdit} className="mr-6">
                  <Text className="text-gray-500 font-medium">Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={updateDoctor}
                  className="bg-black px-6 py-3 rounded-xl"
                >
                  <Text className="text-white font-semibold">Save Changes</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
}
