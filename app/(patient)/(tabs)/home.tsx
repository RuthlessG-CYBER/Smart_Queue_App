import { Ionicons } from "@expo/vector-icons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { use, useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  RefreshControl,
  Pressable,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BASE_URL } from "../../_layout";
import { get } from "react-native/Libraries/TurboModule/TurboModuleRegistry";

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
  userId: string;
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
  consultationFee: number;
};

export default function Home() {
  const router = useRouter();

  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [logos, setLogos] = useState<Record<string, string>>({});

  const filteredDoctors = doctors.filter((d) => {
    const search = searchText.toLowerCase();

    const matchesSearch =
      d.name.toLowerCase().includes(search) ||
      d.specialization.toLowerCase().includes(search) ||
      d.clinic?.name.toLowerCase().includes(search);

    const matchesCategory = selectedCategory
      ? d.specialization === selectedCategory
      : true;

    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    const loadName = async () => {
      const name = await AsyncStorage.getItem("name");
      if (name) setUserName(name);
    };
    loadName();
  }, []);

  const fetchDoctorLogos = async (doctors: Doctor[]) => {
    const logoMap: Record<string, string> = {};

    await Promise.all(
      doctors.map(async (doc) => {
        try {
          const res = await axios.get(`${BASE_URL}/profile-logo/${doc.userId}`);
          logoMap[doc._id] = res.data.profileImage;
        } catch {}
      })
    );

    setLogos(logoMap);
  };
  useEffect(() => {
    if (doctors.length > 0) {
      fetchDoctorLogos(doctors);
    }
  }, [doctors]);

  const fetchDoctorsWithClinics = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/doctors`);
      const doctorsData: Doctor[] = res.data.doctors || res.data;

      if (!doctorsData.length) {
        setDoctors([]);
        return;
      }

      const uniqueClinicIds = [
        ...new Set(doctorsData.map((d) => d.clinicId).filter(Boolean)),
      ];

      const clinicResponses = await Promise.all(
        uniqueClinicIds.map((id) => axios.get(`${BASE_URL}/clinic/${id}`))
      );

      const clinicMap: Record<string, Clinic> = {};
      clinicResponses.forEach((r) => {
        if (r.data?.clinic?._id) {
          clinicMap[r.data.clinic._id] = r.data.clinic;
        }
      });

      const merged = doctorsData.map((d) => ({
        ...d,
        clinic: clinicMap[d.clinicId],
      }));

      setDoctors(merged);
    } catch (e) {
      console.log(e);
    } finally {
      setRefreshing(false);
    }
  };
  useEffect(() => {
    fetchDoctorsWithClinics();
  }, []);

  const handlePress = () => {
    router.push("/(patient)/(tabs)/alerts");
    console.log("Button pressed");
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-600">
      <View className="flex-1 bg-blue-50">
        <ScrollView
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={fetchDoctorsWithClinics}
            />
          }
        >
          <View className="bg-blue-600 px-5 pt-6 pb-8 rounded-b-[32px] shadow-md shadow-blue-600">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-sm text-blue-100">
                  Hello, {userName || "User"}
                </Text>
                <Text className="text-2xl font-bold text-white mt-1">
                  Find Your Doctor
                </Text>
              </View>

              <TouchableOpacity
                className="bg-white/90 p-3 rounded-full"
                onPress={handlePress}
              >
                <Ionicons name="notifications-outline" size={20} />
              </TouchableOpacity>
            </View>

            <View className="mt-5 bg-white rounded-2xl px-4 py-1 flex-row items-center border border-gray-200">
              <Ionicons name="search-outline" size={18} color="#9CA3AF" />
              <TextInput
                placeholder="Search doctor, clinic, specialization"
                placeholderTextColor="#9CA3AF"
                value={searchText}
                onChangeText={setSearchText}
                className="ml-2 flex-1 text-gray-700"
              />
            </View>
          </View>

          <View className="mt-6">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
            >
              {[
                { label: "Cardio", value: "Cardiologist", icon: "heart-pulse" },
                { label: "Dentist", value: "Dentist", icon: "tooth-outline" },
                {
                  label: "Ortho",
                  value: "Orthopedist",
                  icon: "human-male-female",
                },
                { label: "Neuro", value: "Neurologist", icon: "head-outline" },
                { label: "Gynae", value: "Gynecologist", icon: "human-female" },
                {
                  label: "Pedia",
                  value: "Pediatrician",
                  icon: "baby-face-outline",
                },
                {
                  label: "Darmato",
                  value: "Dermatologist",
                  icon: "medical-bag",
                },
                {
                  label: "ENT",
                  value: "ENT Specialist",
                  icon: "ear-hearing",
                },
                {
                  label: "Psychiatrist",
                  value: "Psychiatrist",
                  icon: "brain",
                },
                {
                  label: "General",
                  value: "General Physician",
                  icon: "stethoscope",
                }
              ].map((item, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() =>
                    setSelectedCategory(
                      selectedCategory === item.value ? null : item.value
                    )
                  }
                  className="items-center"
                >
                  <View
                    className={`w-16 h-16 rounded-2xl items-center justify-center shadow-sm ${
                      selectedCategory === item.value
                        ? "bg-blue-600 shadow-lg shadow-blue-600"
                        : "bg-white shadow-lg shadow-black"
                    }`}
                  >
                    <MaterialCommunityIcons
                      name={item.icon as any}
                      size={22}
                      color={
                        selectedCategory === item.value ? "white" : "#2563EB"
                      }
                    />
                  </View>
                  <Text className="text-xs text-gray-600 mt-2">
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View className="mt-6 px-4">
            <Text className="text-xl font-semibold text-gray-900 mb-4 ml-1">
              Available Doctors
            </Text>

            {filteredDoctors.length === 0 && (
              <View className="bg-white rounded-3xl mb-5 shadow-sm p-6 items-center">
                <Ionicons name="search-outline" size={32} color="#9CA3AF" />

                <Text className="text-lg font-semibold text-gray-900 mt-3">
                  {searchText
                    ? `No doctors found for "${searchText}"`
                    : selectedCategory
                      ? `No ${selectedCategory} available`
                      : "No doctors available"}
                </Text>

                <Text className="text-sm text-gray-500 mt-1 text-center">
                  Try changing your search or selecting another specialization
                </Text>
              </View>
            )}

            {filteredDoctors.map((doctor) => (
              <Pressable
                  android_ripple={{ color: "#E0E7FF", borderless: false }}
                  key={doctor._id}
                  onPress={() =>
                    router.push({
                      pathname: "/doctor/[id]",
                      params: { id: doctor._id },
                    })
                  }
                  className="rounded-3xl bg-white shadow-lg overflow-hidden border border-gray-100 transition-all-smooth hover-lift active:scale-[0.98] mb-3"
                >
                  <View className="px-5 py-4">
                    <View className="flex-row items-center">
                      {logos[doctor._id] ? (
                        <Image
                          source={{ uri: logos[doctor._id] }}
                          className="w-14 h-14 rounded-full shadow-md"
                        />
                      ) : (
                        <View className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 items-center justify-center shadow-md">
                          <Ionicons name="person" size={24} color="#6366F1" />
                        </View>
                      )}

                      <View className="ml-4 flex-1">
                        <Text className="text-lg font-semibold text-gray-900">
                          Dr. {doctor.name}
                        </Text>
                        <Text className="text-[10px] font-medium text-blue-600">
                          {doctor.specialization}
                        </Text>
                        {doctor.clinic && (
                          <View className="mt-1 flex-row items-center">
                            <Ionicons name="location-outline" size={12} color="#9CA3AF" />
                            <Text className="ml-1 text-xs text-gray-500">{doctor.clinic.name}</Text>
                          </View>
                        )}
                      </View>

                      <View className="bg-gray-50 rounded-full p-2 transition-all-smooth">
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#6B7280"
                        />
                      </View>
                    </View>

                    <View className="mt-4 h-[1px] bg-gradient-to-r from-transparent via-gray-100 to-transparent" />

                    <View className="mt- flex-row items-center justify-between">
                      <View className="flex-row items-center space-x-4 gap-4">
                        <View className="flex-row items-center">
                          <Ionicons name="time-outline" size={14} color="#6B7280" />
                          <Text className="ml-1.5 text-xs text-gray-600">
                            {doctor.experienceYears} yrs
                          </Text>
                        </View>
                        {doctor.supportsTeleconsultation && (
                          <View className="flex-row items-center">
                            <Ionicons name="videocam-outline" size={14} color="#10B981" />
                            <Text className="ml-1.5 text-xs text-green-600">
                              Online
                            </Text>
                          </View>
                        )}
                      </View>

                      <View className="px-5 py-1.5 rounded-full bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                        <Text className="text-xs text-green-700 font-semibold">
                          ₹ {doctor.consultationFee}
                        </Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
