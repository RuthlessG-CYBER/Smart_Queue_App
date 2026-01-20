import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { BASE_URL } from "../../_layout";
import { Ionicons } from "@expo/vector-icons";

type Schedule = {
  day: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
};

type Doctor = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualifications: string[];
  experienceYears: number;
  avgConsultationTime: number;
  currentSpeedFactor: number;
  isQueueActive: boolean;
  supportsTeleconsultation: boolean;
  rating: number;
  totalConsultations: number;
  schedule: Schedule[];
};

export default function Appointments() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/doctors`);
        setDoctors(res.data.doctors ?? []);
      } catch {
        setDoctors([]);
      }
    };

    fetchDoctors();
    const interval = setInterval(fetchDoctors, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-10 pb-32 px-6 rounded-b-[50px]">
          <Text className="text-blue-200 text-xs tracking-widest uppercase">
            Hospital Administration
          </Text>
          <Text className="text-3xl font-extrabold text-white mt-2">
            Doctors
          </Text>
          <Text className="text-blue-300 mt-1 text-sm">
            Availability & consultation schedules
          </Text>
        </View>

        <View className="flex-1 -mt-24 px-4">
          <ScrollView showsVerticalScrollIndicator={false}>
            {doctors.length === 0 && (
              <View className="mt-32 items-center">
                <Ionicons name="medkit-outline" size={50} color="#94a3b8" />
                <Text className="text-gray-500 mt-4 text-sm">
                  No doctors found.
                </Text>
              </View>
            )}
            {doctors.map((doctor) => (
              <Pressable
                key={doctor._id}
                onPress={() =>
                  router.push({
                    pathname: "/doctor/[id]",
                    params: { id: doctor._id },
                  })
                }
                android_ripple={{ color: "#E5E7EB" }}
                className="mb-5"
              >
                <View className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                  <View className="flex-row">
                    <View
                      className={`w-1.5 ${
                        doctor.isQueueActive ? "bg-green-500" : "bg-gray-300"
                      }`}
                    />

                    <View className="flex-1 px-5 py-5">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center flex-1">
                          <View className="h-11 w-11 rounded-xl bg-blue-100 items-center justify-center mr-4">
                            <Text className="text-blue-700 font-bold text-base">
                              {doctor.name.charAt(0)}
                            </Text>
                          </View>

                          <View className="flex-1">
                            <Text className="text-base font-bold text-gray-900">
                              Dr. {doctor.name}
                            </Text>
                            <Text className="text-sm text-blue-600 mt-0.5">
                              {doctor.specialization}
                            </Text>
                          </View>
                        </View>

                        <Text
                          className={`text-xs font-semibold ${
                            doctor.isQueueActive
                              ? "text-green-600"
                              : "text-gray-400"
                          }`}
                        >
                          {doctor.isQueueActive ? "ACTIVE" : "CLOSED"}
                        </Text>
                      </View>

                      <View className="mt-4 grid grid-cols-2 gap-y-3">
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-500">
                            Experience
                          </Text>
                          <Text className="text-xs font-semibold text-gray-900">
                            {doctor.experienceYears} yrs
                          </Text>
                        </View>

                        <View className="flex-row justify-between">
                          <Text className="text-xs text-gray-500">
                            Avg Time
                          </Text>
                          <Text className="text-xs font-semibold text-gray-900">
                            {doctor.avgConsultationTime} mins
                          </Text>
                        </View>

                        <View className="flex-row justify-between col-span-2">
                          <Text className="text-xs text-gray-500">
                            Teleconsultation
                          </Text>
                          <Text
                            className={`text-xs font-semibold ${
                              doctor.supportsTeleconsultation
                                ? "text-emerald-600"
                                : "text-red-500"
                            }`}
                          >
                            {doctor.supportsTeleconsultation
                              ? "Available"
                              : "Unavailable"}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {doctor.schedule.length > 0 && (
                    <View className="bg-gray-50 px-5 py-4 border-t border-gray-100">
                      <Text className="text-xs font-semibold text-gray-600 mb-2">
                        Weekly Schedule
                      </Text>

                      {doctor.schedule.map((s) => (
                        <View
                          key={`${doctor._id}-${s.day}`}
                          className="flex-row justify-between items-center mb-1.5"
                        >
                          <Text className="text-xs text-gray-500">{s.day}</Text>
                          <Text className="text-xs font-medium text-gray-800">
                            {s.startTime} – {s.endTime}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}
