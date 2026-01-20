import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../_layout";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    try {
      Keyboard.dismiss();
      if (!email || !password) {
        Toast.show("All fields are required", Toast.LONG);
        return;
      }

      setIsLoading(true);

      const response = await axios.post(`${BASE_URL}/auth/login`, {
        email,
        password,
      });

      const { token, name, email: userEmail, id: userId, role } = response.data;

      await AsyncStorage.setItem("token", token);
      await AsyncStorage.setItem("role", role);
      await AsyncStorage.setItem("name", name);
      await AsyncStorage.setItem("email", userEmail);
      await AsyncStorage.setItem("userID", userId);

      Toast.show(response.data.message, Toast.LONG);

      if (role === "patient") {
        router.replace("/(patient)/(tabs)/home");
      } else if (role === "doctor") {
        router.replace("/(doctor)/(tabs)/home");
      } else if (role === "admin") {
        router.replace("/(admin)/(tabs)/home");
      } else {
        router.replace("/(patient)/(tabs)/home");
      }
    } catch(error: any) {
      console.log("LOGIN ERROR:", error?.response || error.message);
      Toast.show(error?.response?.data?.message || "Login failed", Toast.LONG);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-white"
      >
        <SafeAreaView className="flex-1 bg-white">
          <StatusBar style="dark" />

          <View className="flex-1 px-8">
            <View className="mt-20 flex-row items-center justify-center">
              <View className="w-24 h-24 bg-blue-600 rounded-2xl items-center justify-center shadow-lg shadow-blue-600/40">
                <Ionicons name="pulse" size={38} color="#ffffff" />
              </View>

              <View className="ml-4">
                <Text className="text-3xl font-bold text-gray-900">
                  SmartQueue
                </Text>
                <Text className="text-gray-500 mt-1">
                  Professional Healthcare Access
                </Text>
              </View>
            </View>

            <View className="mt-16">
              <Text className="text-2xl font-bold text-gray-900 mb-12 text-center">
                Welcome Back
              </Text>

              <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Email
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                  <Ionicons name="mail-outline" size={20} color="#6B7280" />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    placeholderTextColor="#9CA3AF"
                    className="flex-1 px-3 py-4 text-gray-900"
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Password
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#6B7280"
                  />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor="#9CA3AF"
                    className="flex-1 px-3 py-4 text-gray-900"
                    
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                className={`rounded-xl py-4 mt-10 items-center ${
                  isLoading ? "bg-blue-400" : "bg-blue-600"
                }`}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text className="text-white font-semibold text-base">
                  {isLoading ? "Signing In..." : "Sign In"}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-1 justify-end pb-8">
              <View className="flex-row justify-center">
                <Text className="text-gray-600">Don`t have an account? </Text>
                <TouchableOpacity onPress={() => router.push("/(auth)/signup")}>
                  <Text className="text-blue-600 font-semibold">Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}
