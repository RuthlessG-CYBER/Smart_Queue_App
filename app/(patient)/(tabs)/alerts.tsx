import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "@/app/_layout";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";

type Notification = {
  _id?: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  createdAt: string;
  updatedAt: string;
  isRead?: boolean;
};

export default function Alerts() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const patientId = await AsyncStorage.getItem("userID");
      if (!patientId) return;

      const res = await axios.get(
        `${BASE_URL}/patient/${patientId}/notifications`
      );

      setNotifications(res.data || []);
    } catch (error) {
      console.log("Failed to fetch notifications", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleLocalDelete = (id?: string, createdAt?: string) => {
    setNotifications((prev) =>
      prev.filter((n) => (id ? n._id !== id : n.createdAt !== createdAt))
    );
  };

  const getIconByType = (type: string) => {
    switch (type) {
      case "APPOINTMENT_COMPLETED":
        return { icon: "checkmark-circle", color: "#16a34a", bg: "#dcfce7" };
      case "APPOINTMENT_CANCELLED":
        return { icon: "close-circle", color: "#dc2626", bg: "#fee2e2" };
      case "APPOINTMENT_STARTED":
        return { icon: "videocam", color: "#2563eb", bg: "#dbeafe" };
      case "APPOINTMENT_WAITING":
        return { icon: "time", color: "#d97706", bg: "#fef3c7" };
      default:
        return { icon: "notifications", color: "#6b7280", bg: "#f3f4f6" };
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-600">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-600 pt-10 pb-24 px-6 rounded-b-3xl shadow-lg">
          <Text className="text-3xl font-extrabold text-white">Alerts</Text>
          <Text className="text-blue-100 mt-1 text-base">
            Stay updated with your appointments
          </Text>
        </View>

        <ScrollView
          className="-mt-16 px-5"
          showsVerticalScrollIndicator={false}
        >
          {loading && (
            <View className="items-center mt-32">
              <Ionicons
                  name="notifications-outline"
                  size={50}
                  color="#9CA3AF"
                  className="animate-spin"
                />
              <Text className="text-gray-500 mt-5 text-base">
                Loading notifications...
              </Text>
            </View>
          )}

          {!loading && notifications.length === 0 && (
            <View className="items-center mt-28 shadow bg-white p-10 rounded-3xl">
              <Ionicons
                name="notifications-off-outline"
                size={52}
                color="#9ca3af"
              />
              <Text className="text-gray-500 mt-5 text-base">
                No notifications yet
              </Text>
            </View>
          )}

          {!loading &&
            notifications.map((notification, index) => {
              const { icon, color, bg } = getIconByType(notification.type);
              const key =
                notification._id || `${notification.createdAt}-${index}`;

              return (
                <View
                  key={key}
                  className="bg-white rounded-2xl p-5 mb-4 shadow-md"
                >
                  <View className="flex-row items-start">
                    <View
                      className="w-12 h-12 rounded-xl items-center justify-center"
                      style={{ backgroundColor: bg }}
                    >
                      <Ionicons name={icon as any} size={22} color={color} />
                    </View>

                    <View className="flex-1 ml-4">
                      <Text className="text-base font-semibold text-gray-900">
                        {notification.title}
                      </Text>

                      <Text className="text-gray-600 mt-1 text-sm leading-5">
                        {notification.message}
                      </Text>

                      <Text className="text-xs text-gray-400 mt-2">
                        {new Date(notification.createdAt).toLocaleString()}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() =>
                        handleLocalDelete(
                          notification._id,
                          notification.createdAt
                        )
                      }
                      hitSlop={10}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#9ca3af"
                      />
                    </Pressable>
                  </View>
                </View>
              );
            })}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
