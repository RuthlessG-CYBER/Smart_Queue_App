import {
  View,
  Text,
  ScrollView,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { useEffect, useState } from "react";
import { BASE_URL } from "../../_layout";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";


type Clinic = {
  _id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
};

export default function Home() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [clinics, setClinics] = useState<Clinic[]>([]);

  const fetchClinics = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/clinics`);
      setClinics(res.data.clinics || []);
    } catch (error) {
      console.log(error);
    }
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchClinics();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClinics();
    const interval = setInterval(fetchClinics, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-10 pb-24 px-6 rounded-b-[40px]">
          <Text className="text-3xl font-bold text-white">
            Choose Your Clinics
          </Text>
          <Text className="text-blue-100 mt-1 text-base">
            Manage doctors & schedules
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          className="-mt-16"
          contentContainerStyle={{ paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#2563EB"
            />
          }
        >
          <View className="px-5 gap-4">
            {clinics.length === 0 && (
              <View className="flex-1 items-center justify-center mt-32">
                <Ionicons name="medkit-outline" size={50} color="#9CA3AF" />
                <Text className="text-gray-500 text-lg mt-5">
                  No clinics found
                </Text>
              </View>
            )}

            {clinics.map((clinic) => (
              <Pressable
                key={clinic._id}
                onPress={() =>
                  router.push({
                    pathname: "/clinic/[id]",
                    params: { id: clinic._id },
                  })
                }
                style={({ pressed }) => ({
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                })}
              >
                {({ pressed }) => (
                  <View
                    className={`rounded-3xl p-5 border ${
                      pressed
                        ? "bg-blue-50 border-blue-400"
                        : "bg-white border-transparent"
                    }`}
                    style={{
                      shadowColor: "#000",
                      shadowOpacity: pressed ? 0.05 : 0.12,
                      shadowRadius: pressed ? 4 : 10,
                      shadowOffset: { width: 0, height: pressed ? 2 : 6 },
                      elevation: pressed ? 2 : 6,
                    }}
                  >
                    <View className="flex-row justify-between items-start">
                      <View className="flex-1 pr-3">
                        <Text className="text-lg font-semibold text-gray-900">
                          {clinic.name}
                        </Text>

                        <View className="flex-row items-center mt-2">
                          <Ionicons
                            name="location-outline"
                            size={15}
                            color="#2563EB"
                          />
                          <Text className="text-sm text-gray-600 ml-2">
                            {clinic.address}
                          </Text>
                        </View>

                        <View className="flex-row items-center mt-1">
                          <Ionicons
                            name="call-outline"
                            size={15}
                            color="#2563EB"
                          />
                          <Text className="text-sm text-gray-600 ml-2">
                            {clinic.phone}
                          </Text>
                        </View>
                      </View>

                      <View
                        className={`px-3 py-1 rounded-full ${
                          clinic.isActive ? "bg-green-100" : "bg-red-100"
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            clinic.isActive
                              ? "text-green-700"
                              : "text-red-700"
                          }`}
                        >
                          {clinic.isActive ? "ACTIVE" : "INACTIVE"}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
