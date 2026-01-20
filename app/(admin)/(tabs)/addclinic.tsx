import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Keyboard,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";
import { BASE_URL } from "../../_layout";
import { useRef } from "react";

type Clinic = {
  _id: string;
  name: string;
  address: string;
  phone: string;
};

export default function AddClinic() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const keyboardHeight = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      Animated.timing(keyboardHeight, {
        toValue: e.endCoordinates.height,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });

    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      Animated.timing(keyboardHeight, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const fetchClinics = async () => {
    try {
      setRefreshing(true);
      const response = await axios.get(`${BASE_URL}/clinics`);
      setClinics(response.data.clinics || []);
    } catch (error) {
      console.error("Error fetching clinics:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddClinic = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`${BASE_URL}/clinics`, {
        name,
        address,
        phone,
      });
      Toast.show(response.data.message, Toast.LONG);
      setVisible(false);
      setName("");
      setAddress("");
      setPhone("");
      fetchClinics();
    } catch (error) {
      console.error("Error adding clinic:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinics();
  }, []);

  const handleDeleteClinic = async (clinicId: string) => {
    try {
      Alert.alert(
        "Are you sure?",
        "This action will delete the clinic permanently.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Delete",
            style: "destructive",
            onPress: async () => {
              await axios.delete(`${BASE_URL}/clinic/delete/${clinicId}`);
              Toast.show("Clinic deleted successfully", Toast.LONG);
              fetchClinics();
            },
          },
        ]
      );
      fetchClinics();
    } catch (error) {
      console.error("Error deleting clinic:", error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-900">
      <View className="flex-1 bg-blue-50">
        <View className="bg-blue-900 pt-10 pb-36 px-6 rounded-b-[50px]">
          <Text className="text-blue-100 text-xs tracking-wide uppercase">
            Hospital Management
          </Text>
          <Text className="text-3xl font-extrabold text-white mt-1">
            Clinics
          </Text>
          <Text className="text-blue-300 mt-1 text-sm">
            Manage your hospital branches
          </Text>
        </View>

        <View className="flex-1 px-4 -mt-32">
          <TouchableOpacity
            onPress={() => setVisible(true)}
            activeOpacity={0.9}
            className="bg-blue-600 rounded-2xl py-4 mb-8 shadow-xl"
          >
            <View className="flex-row items-center justify-center gap-2">
              <Ionicons name="add-circle" size={16} color="#fff" />
              <Text className="text-white text-center font-bold text-base">
                Add New Clinic
              </Text>
            </View>
          </TouchableOpacity>

          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={fetchClinics}
              />
            }
          >
            {clinics.length === 0 ? (
              <View className="flex-1 items-center mt-32">
                <Ionicons name="business-outline" size={64} color="#9ca3af" />
                <Text className="text-sm text-gray-600 mt-4">
                  No clinics added yet
                </Text>
              </View>
            ) : (
              clinics.map((clinic) => (
                <Pressable
                  key={clinic._id}
                  onLongPress={() => handleDeleteClinic(clinic._id)}
                  android_ripple={{ color: "#E5E7EB" }}
                  style={({ pressed }) => [
                    {
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                      opacity: pressed ? 0.94 : 1,
                    },
                  ]}
                  className="bg-white rounded-2xl px-5 py-4 mb-4 border border-gray-200 shadow-md"
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3 flex-1">
                      <View className="h-10 w-1.5 bg-indigo-500 rounded-full" />

                      <View className="flex-1">
                        <Text
                          numberOfLines={1}
                          className="text-base font-bold text-gray-900"
                        >
                          {clinic.name}
                        </Text>
                        <Text className="text-xs text-gray-400 mt-0.5">
                          Medical Clinic
                        </Text>
                      </View>
                    </View>

                    <View className="bg-emerald-100 px-3 py-1 rounded-full">
                      <Text className="text-emerald-700 text-xs font-semibold tracking-wide">
                        ACTIVE
                      </Text>
                    </View>
                  </View>

                  <View className="mt-4 space-y-3">
                    <View className="flex-row items-center">
                      <View className="bg-indigo-50 p-2 rounded-full mr-3">
                        <Ionicons
                          name="location-outline"
                          size={15}
                          color="#4F46E5"
                        />
                      </View>
                      <Text
                        numberOfLines={2}
                        className="text-sm text-gray-600 flex-1"
                      >
                        {clinic.address}
                      </Text>
                    </View>

                    <View className="flex-row items-center">
                      <View className="bg-indigo-50 p-2 rounded-full mr-3">
                        <Ionicons
                          name="call-outline"
                          size={15}
                          color="#4F46E5"
                        />
                      </View>
                      <Text className="text-sm text-gray-600">
                        {clinic.phone}
                      </Text>
                    </View>
                  </View>

                  <View className="mt-4 flex-row items-center justify-between">
                    <Text className="text-[11px] text-gray-400">
                      Long press for actions
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#9CA3AF"
                    />
                  </View>
                </Pressable>
              ))
            )}
          </ScrollView>
        </View>
      </View>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          className="absolute inset-0 bg-black/50"
          onPress={() => setVisible(false)}
        />

        <Animated.View
          style={{ paddingBottom: keyboardHeight }}
          className="flex-1 justify-end"
        >
          <View className="bg-white rounded-t-[36px] px-6 pt-5">
            <View className="w-14 h-1 bg-gray-300 rounded-full self-center mb-6" />

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text className="text-2xl font-bold text-gray-900">
                Add Clinic
              </Text>
              <Text className="text-gray-500 mt-1 mb-6">
                Enter clinic information
              </Text>

              <TextInput
                placeholder="Clinic Name"
                placeholderTextColor="#6B7280"
                value={name}
                onChangeText={setName}
                className="bg-gray-100 rounded-2xl px-4 py-4 mb-4 text-gray-900"
              />

              <TextInput
                placeholder="Clinic Address"
                placeholderTextColor="#6B7280"
                value={address}
                onChangeText={setAddress}
                className="bg-gray-100 rounded-2xl px-4 py-4 mb-4 text-gray-900"
              />

              <View className="flex-row items-center bg-gray-100 rounded-2xl mb-8">
                <View className="px-4 py-4 border-r border-gray-300">
                  <Text className="font-semibold text-gray-900">+91</Text>
                </View>

                <TextInput
                  placeholder="Phone Number"
                  placeholderTextColor="#6B7280"
                  value={phone}
                  keyboardType="phone-pad"
                  onChangeText={(t) =>
                    setPhone(t.replace(/[^0-9]/g, "").slice(0, 10))
                  }
                  className="flex-1 px-4 py-4 text-gray-900"
                />
              </View>

              <TouchableOpacity
                onPress={handleAddClinic}
                disabled={loading}
                activeOpacity={0.9}
                className={`rounded-2xl py-4 mb-8 ${
                  loading ? "bg-blue-400" : "bg-blue-600"
                }`}
              >
                <Text className="text-white text-center font-bold text-base">
                  {loading ? "Saving Clinic..." : "Save Clinic"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}
