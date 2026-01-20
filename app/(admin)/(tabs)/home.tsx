import { View, Text, RefreshControl, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../../_layout";

export default function Home() {
  const [refreshing, setRefreshing] = useState(false);
  const [doctors, setDoctors] = useState(0);
  const [users, setUsers] = useState(0);
  const [appointments, setAppointments] = useState(0);

  const fetchCounts = async () => {
    try {
      setRefreshing(true);

      const [d, u, a] = await Promise.all([
        axios.get(`${BASE_URL}/doctors/count`),
        axios.get(`${BASE_URL}/users/count`),
        axios.get(`${BASE_URL}/appointments/count`),
      ]);

      setDoctors(d.data.doctors || 0);
      setUsers(u.data.users || 0);
      setAppointments(a.data.appointments || 0);
    } catch (err) {
      console.log("Failed to fetch admin stats", err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-12 pb-24 px-6 rounded-b-[40px]">
          <Text className="text-blue-100 text-sm">Admin Panel</Text>
          <Text className="text-3xl font-extrabold text-white mt-1">
            Dashboard
          </Text>
          <Text className="text-blue-200 mt-1">
            System overview & statistics
          </Text>
        </View>

        <ScrollView
          className="flex-1 px-5 -mt-16"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={fetchCounts}
            />
          }
        >
          <View className="bg-white rounded-3xl p-6 shadow-lg mb-5">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-gray-500 text-sm">Total Doctors</Text>
                <Text className="text-3xl font-bold text-gray-900 mt-1">
                  {doctors}
                </Text>
              </View>
              <View className="bg-blue-100 p-4 rounded-2xl">
                <Ionicons name="medkit" size={28} color="#2563eb" />
              </View>
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-lg mb-5">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-gray-500 text-sm">Total Users</Text>
                <Text className="text-3xl font-bold text-gray-900 mt-1">
                  {users}
                </Text>
              </View>
              <View className="bg-green-100 p-4 rounded-2xl">
                <Ionicons name="people" size={28} color="#16a34a" />
              </View>
            </View>
          </View>

          <View className="bg-white rounded-3xl p-6 shadow-lg mb-5">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-gray-500 text-sm">
                  Total Appointments
                </Text>
                <Text className="text-3xl font-bold text-gray-900 mt-1">
                  {appointments}
                </Text>
              </View>
              <View className="bg-purple-100 p-4 rounded-2xl">
                <Ionicons name="calendar" size={28} color="#7c3aed" />
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
