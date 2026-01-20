import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { BASE_URL } from "../../_layout";

export default function Profile() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const storedName = await AsyncStorage.getItem("name");
      const storedEmail = await AsyncStorage.getItem("email");
      const storedImage = await AsyncStorage.getItem("profileImage");

      if (storedName) setName(storedName);
      if (storedEmail) setEmail(storedEmail);
      if (storedImage) setProfileImage(storedImage);
    };
    loadUser();
  }, []);

  const getProfileImage = async () => {
    setLoading(true);
    const userId = await AsyncStorage.getItem("userID");
    try {
      const res = await axios.get(`${BASE_URL}/profile-logo/${userId}`);
      return res.data?.profileImage ?? null;
    } catch (error) {
      console.log(error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchProfileImage = async () => {
      const image = await getProfileImage();
      if (image) setProfileImage(image);
    };
    fetchProfileImage();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setProfileImage(uri);
      setLoading(true);
      await uploadImage(uri);
      setLoading(false);
    }
  };

  const uploadImage = async (imageUri: string) => {
    try {
      const formData = new FormData();

      formData.append("file", {
        uri: imageUri,
        type: "image/jpeg",
        name: "profile.jpg",
      } as any);

      formData.append("upload_preset", "sample_image");

      const response = await axios.post(
        "https://api.cloudinary.com/v1_1/dyaazb0ok/image/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const imageUrl = response.data.secure_url;
      const userId = await AsyncStorage.getItem("userID");

      await axios.patch(`${BASE_URL}/profile-image/${userId}`, {
        profileImage: imageUrl,
      });

      await AsyncStorage.setItem("profileImage", imageUrl);
    } catch (error) {
      console.log("Upload error:", error);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            router.replace("/(auth)/login");
          },
        },
      ],
      { cancelable: true }
    )
  };

  return (
    <SafeAreaView className="flex-1 bg-blue-600">
      <View className="flex-1 bg-blue-50">
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="relative">
            <View className="bg-blue-600 pt-16 pb-32 rounded-b-[48px] items-center">
              <TouchableOpacity
                onPress={pickImage}
                activeOpacity={0.8}
                className="w-28 h-28 rounded-full bg-white items-center justify-center shadow-xl overflow-hidden shadow-black"
              >
                {profileImage ? (
                  <Image
                    source={{ uri: profileImage }}
                    resizeMode="cover"
                    className="w-full h-full"
                  />
                ) : (
                  <View className="w-full h-full items-center justify-center bg-gray-200">
                    <Ionicons name="person" size={48} color="#9CA3AF" />
                  </View>
                )}

                {loading && (
                  <View className="absolute inset-0 bg-black/30 items-center justify-center">
                    <ActivityIndicator size="large" color="#ffffff" />
                  </View>
                )}

                {!loading && (
                  <View className="absolute bottom-4 right-4 bg-gray-100/70 rounded-full p-1.5 shadow-md">
                    <Ionicons name="camera" size={16} color="#374151" />
                  </View>
                )}
              </TouchableOpacity>

              <Text className="text-2xl font-bold text-white mt-4">
                {name || "User"}
              </Text>
              <Text className="text-sm text-blue-100 mt-1">
                {email || "user@email.com"}
              </Text>
            </View>

            <View className="px-5 -mt-24">
              <View className="bg-white rounded-[32px] shadow-lg overflow-hidden">
                <View className="flex-row items-center px-6 py-5 border-b border-gray-100">
                  <View className="w-11 h-11 rounded-full bg-blue-50 items-center justify-center">
                    <Ionicons name="person-outline" size={22} color="#2563EB" />
                  </View>
                  <View className="ml-4 flex-1">
                    <Text className="text-xs text-gray-500">Full Name</Text>
                    <Text className="text-base font-semibold text-gray-900">
                      {name || "—"}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center px-6 py-5 border-b border-gray-100">
                  <View className="w-11 h-11 rounded-full bg-blue-50 items-center justify-center">
                    <Ionicons name="mail-outline" size={22} color="#2563EB" />
                  </View>
                  <View className="ml-4 flex-1">
                    <Text className="text-xs text-gray-500">Email</Text>
                    <Text className="text-base font-semibold text-gray-900">
                      {email || "—"}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center px-6 py-5">
                  <View className="w-11 h-11 rounded-full bg-green-50 items-center justify-center">
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={22}
                      color="#22C55E"
                    />
                  </View>
                  <View className="ml-4 flex-1">
                    <Text className="text-xs text-gray-500">
                      Account Status
                    </Text>
                    <Text className="text-base font-semibold text-green-600">
                      Active
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                onPress={handleLogout}
                activeOpacity={0.85}
                className="mt-12 bg-white py-4 rounded-2xl shadow-md flex-row items-center justify-center border border-red-100"
              >
                <Ionicons name="log-out-outline" size={20} color="#DC2626" />
                <Text className="ml-2 text-red-600 font-semibold text-base">
                  Logout
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
