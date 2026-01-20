import {
  View,
  Text,
  ScrollView,
  Pressable,
  Linking,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../../_layout";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
};

type Prescription = {
  _id: string;
  diagnosis: string;
  notes: string;
  medicines: Medicine[];
  doctorId: {
    name: string;
    specialization: string;
  };
  patientId: {
    name: string;
  };
  createdAt: string;
};

export default function PrescriptionScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/${id}/prescription`);
        setPrescription(res.data);
      } catch {
        setPrescription(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPrescription();
  }, [id]);

  const downloadPrescription = () => {
    if (!id) return;
    Linking.openURL(`${BASE_URL}/${id}/prescription/pdf`);
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-600">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-600 px-5 pt-3 pb-16 rounded-b-[32px]">
          <View className="flex-row items-center gap-4 justify-between">
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2 shadow-lg shadow-blue-400 rounded-full bg-black/20"
            >
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-white font-semibold text-lg">
              Prescription Details
            </Text>
          </View>

          <View className="mb-4 mt-6">
            <Text className="text-3xl font-extrabold text-white">
              Prescription
            </Text>
            <Text className="text-blue-100 mt-1">
              Consultation summary & medicines
            </Text>
          </View>
        </View>

        <ScrollView
          className="px-5 -mt-8"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {loading && (
            <View className="mt-24 items-center">
              <Text className="text-gray-500 text-base">
                Loading prescription…
              </Text>
            </View>
          )}

          {!loading && !prescription && (
            <View className="mt-24 items-center">
              <Ionicons
                name="document-text-outline"
                size={40}
                color="#9CA3AF"
              />
              <Text className="text-gray-500 mt-3 text-base">
                Prescription not available
              </Text>
            </View>
          )}

          {!loading && prescription && (
            <View className="bg-white rounded-3xl p-6 shadow-md">
              <View className="mb-5">
                <Text className="text-xl font-bold text-gray-900">
                  Dr. {prescription.doctorId.name}
                </Text>
                <Text className="text-sm text-blue-600">
                  {prescription.doctorId.specialization}
                </Text>
              </View>

              <View className="flex-row justify-between mb-5">
                <View>
                  <Text className="text-xs text-gray-500">Patient</Text>
                  <Text className="text-sm font-semibold text-gray-900">
                    {prescription.patientId.name}
                  </Text>
                </View>

                <View>
                  <Text className="text-xs text-gray-500">Date</Text>
                  <Text className="text-sm font-semibold text-gray-900">
                    {new Date(prescription.createdAt).toDateString()}
                  </Text>
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-sm font-semibold text-gray-900 mb-1">
                  Diagnosis
                </Text>
                <View className="bg-slate-100 rounded-xl p-3">
                  <Text className="text-gray-700">
                    {prescription.diagnosis || "—"}
                  </Text>
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-sm font-semibold text-gray-900 mb-3">
                  Medicines
                </Text>

                {prescription.medicines.map((med, index) => (
                  <View
                    key={index}
                    className="border border-gray-200 rounded-2xl p-4 mb-3"
                  >
                    <Text className="font-semibold text-gray-900 text-base">
                      {med.name}
                    </Text>

                    <View className="flex-row justify-between mt-2">
                      <Text className="text-sm text-gray-600">
                        {med.dosage}
                      </Text>
                      <Text className="text-sm text-gray-600">
                        {med.frequency}
                      </Text>
                    </View>

                    <Text className="text-sm text-gray-600 mt-1">
                      Duration: {med.duration}
                    </Text>
                  </View>
                ))}
              </View>

              {prescription.notes ? (
                <View className="mb-6">
                  <Text className="text-sm font-semibold text-gray-900 mb-1">
                    Doctor Notes
                  </Text>
                  <View className="bg-slate-100 rounded-xl p-3">
                    <Text className="text-gray-700">{prescription.notes}</Text>
                  </View>
                </View>
              ) : null}

              <Pressable
                onPress={downloadPrescription}
                className="bg-blue-600 py-4 rounded-2xl flex-row justify-center items-center"
              >
                <Ionicons name="download-outline" size={20} color="white" />
                <Text className="text-white font-semibold ml-2 text-base">
                  Download Prescription
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
