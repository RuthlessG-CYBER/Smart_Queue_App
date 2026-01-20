import {
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import axios from "axios";
import { useState } from "react";
import { BASE_URL } from "../../_layout";
import Toast from "react-native-simple-toast";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function Clinic() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const clinicID = Array.isArray(id) ? id[0] : id;

  const [phone, setPhone] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [avgConsultationTime, setAvgConsultationTime] = useState("");
  const [maxPatientsPerDay, setMaxPatientsPerDay] = useState("");
  const [fee, setFee] = useState("");

  const [schedule, setSchedule] = useState<
    { day: string; startTime: string; endTime: string; slotDuration: string }[]
  >([{ day: "", startTime: "", endTime: "", slotDuration: "" }]);

  const addSlot = () => {
    setSchedule([
      ...schedule,
      { day: "", startTime: "", endTime: "", slotDuration: "" },
    ]);
  };

  const updateSlot = (index: number, key: string, value: string) => {
    const updated = [...schedule];
    updated[index] = { ...updated[index], [key]: value };
    setSchedule(updated);
  };

  const createDoctor = async () => {
    try {
      const docName = await AsyncStorage.getItem("name");
      const docEmail = await AsyncStorage.getItem("email");
      const docId = await AsyncStorage.getItem("userID");

      if (!docName || !docEmail || !docId) {
        Toast.show("Doctor profile missing", Toast.LONG);
        return;
      }

      if (
        !phone ||
        !specialization ||
        !qualifications ||
        !experienceYears ||
        !avgConsultationTime ||
        !maxPatientsPerDay
      ) {
        Toast.show("All fields are required", Toast.LONG);
        return;
      }

      const payload = {
        userId: docId,
        clinicId: clinicID,
        name: docName,
        email: docEmail,
        phone,
        specialization,
        qualifications: qualifications
          .split(",")
          .map((q) => q.trim())
          .filter(Boolean),
        experienceYears: Number(experienceYears),
        avgConsultationTime: Number(avgConsultationTime),
        maxPatientsPerDay: Number(maxPatientsPerDay),
        supportsTeleconsultation: true,
        schedule: schedule.map((s) => ({
          day: s.day,
          startTime: s.startTime,
          endTime: s.endTime,
          slotDuration: Number(s.slotDuration),
        })),

        consultationFee: Number(fee),
      };

      await axios.post(`${BASE_URL}/doctors`, payload);
      Toast.show("Doctor created successfully", Toast.LONG);
      router.back();
    } catch (error: any) {
      Toast.show(error.response?.data?.message || "Server Error", Toast.LONG);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-3 pb-28 px-6 rounded-b-[36px]">
          <View className="flex-row items-center gap-4 justify-between">
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2 shadow-lg shadow-blue-400 rounded-full bg-black/20"
            >
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <View className="mt-4">
              <Text className="text-white font-bold text-xl">
                Add details to create
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-1 -mt-20">
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 250 }}
          >
            <View className="bg-white mx-4 rounded-3xl px-5 py-6 shadow-lg gap-6">
              <View className="flex-row items-center border rounded-2xl px-4">
                <Text className="text-black font-semibold mr-2">+91</Text>

                <TextInput
                  placeholder="Phone"
                  keyboardType="phone-pad"
                  placeholderTextColor="gray"
                  value={phone}
                  maxLength={10}
                  onChangeText={(text) => {
                    const numeric = text.replace(/[^0-9]/g, "");
                    setPhone(numeric);
                  }}
                  className="flex-1 text-black"
                />
              </View>

              <TextInput
                placeholder="Specialization"
                placeholderTextColor="gray"
                onChangeText={setSpecialization}
                className="border rounded-2xl px-4 py-3 text-black"
              />

              <TextInput
                placeholder="Qualifications"
                placeholderTextColor="gray"
                onChangeText={setQualifications}
                className="border rounded-2xl px-4 py-3 text-black"
              />

              <View className="flex-row gap-4">
                <TextInput
                  placeholder="Experience (yrs)"
                  placeholderTextColor="gray"
                  keyboardType="numeric"
                  onChangeText={setExperienceYears}
                  className="flex-1 border rounded-2xl px-4 py-3 text-black"
                />
                <TextInput
                  placeholder="Avg Time (min)"
                  placeholderTextColor="gray"
                  keyboardType="numeric"
                  onChangeText={setAvgConsultationTime}
                  className="flex-1 border rounded-2xl px-4 py-3 text-black"
                />
              </View>

              <TextInput
                placeholder="Consultation Fee"
                placeholderTextColor="gray"
                keyboardType="numeric"
                onChangeText={setFee}
                className="border rounded-xl px-3 py-3 bg-white text-black"
              />
              <TextInput
                placeholder="Max Patients / Day"
                placeholderTextColor="gray"
                keyboardType="numeric"
                onChangeText={setMaxPatientsPerDay}
                className="border rounded-2xl px-4 py-3 text-black"
              />

              <Text className="text-lg font-semibold text-gray-900 mt-4">
                Available Time Slots
              </Text>

              {schedule.map((slot, index) => (
                <View key={index} className="bg-blue-50 rounded-2xl p-4 gap-3">
                  <TextInput
                    placeholder="Day (Monday)"
                    placeholderTextColor="gray"
                    value={slot.day}
                    onChangeText={(v) => updateSlot(index, "day", v)}
                    className="border rounded-xl px-3 py-2 bg-white"
                  />

                  <View className="flex-row gap-3">
                    <TextInput
                      placeholder="Start (09:00)"
                      placeholderTextColor="gray"
                      value={slot.startTime}
                      onChangeText={(v) => updateSlot(index, "startTime", v)}
                      className="flex-1 border rounded-xl px-3 py-2 bg-white text-black"
                    />
                    <TextInput
                      placeholder="End (12:00)"
                      placeholderTextColor="gray"
                      value={slot.endTime}
                      onChangeText={(v) => updateSlot(index, "endTime", v)}
                      className="flex-1 border rounded-xl px-3 py-2 bg-white text-black"
                    />
                  </View>

                  <TextInput
                    placeholder="Slot Duration"
                    keyboardType="numeric"
                    placeholderTextColor="gray"
                    value={slot.slotDuration}
                    onChangeText={(v) => updateSlot(index, "slotDuration", v)}
                    className="border rounded-xl px-3 py-2 bg-white"
                  />
                </View>
              ))}

              <TouchableOpacity
                onPress={addSlot}
                className="border border-blue-500 py-3 rounded-2xl"
              >
                <Text className="text-center text-blue-600 font-semibold">
                  + Add Another Slot
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={createDoctor}
                className="bg-blue-800 py-4 rounded-2xl mt-2"
              >
                <Text className="text-white text-center font-semibold text-lg">
                  Create Doctor
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}
