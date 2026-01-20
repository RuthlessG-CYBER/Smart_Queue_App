import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { BASE_URL } from "../_layout";
import axios from "axios";
import Toast from "react-native-simple-toast";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Chip } from "react-native-paper";

export default function Signup() {
  const router = useRouter();

  const roles = [
    { label: "Patient", value: "patient" },
    { label: "Doctor", value: "doctor" },
    { label: "Admin", value: "admin" },
  ];

  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async () => {
    try {
      Keyboard.dismiss();
      if (!name || !email || !password || !confirmPassword || !selectedRole) {
        Toast.show("All fields are required", Toast.LONG);
        return;
      }

      if (password !== confirmPassword) {
        Toast.show("Passwords do not match", Toast.LONG);
        return;
      }

      if (password.length < 6) {
        Toast.show("Password must be at least 6 characters", Toast.LONG);
        return;
      }

      const response = await axios.post(`${BASE_URL}/auth/register`, {
        name,
        email: email.toLowerCase(),
        password,
        role: selectedRole,
      });

      Toast.show(response.data.message, Toast.LONG);
      router.replace("/(auth)/login");
    } catch(error: any) {
      Toast.show(error?.response?.data?.message || "Login failed", Toast.LONG);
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
                <Ionicons name="person-add-outline" size={38} color="#ffffff" />
              </View>

              <View className="ml-4">
                <Text className="text-3xl font-bold text-gray-900">
                  SmartQueue
                </Text>
                <Text className="text-gray-500 mt-1">Create an account</Text>
              </View>
            </View>

            <View className="mt-10">
              
              <View className="mb-5">
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Name
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                  <Ionicons name="person-outline" size={20} color="#6B7280" />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your name"
                    placeholderTextColor="#9CA3AF"
                    className="flex-1 px-3 py-4 text-gray-900"
                  />
                </View>
              </View>

              <View className="mb-5">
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

              <View className="mb-5">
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
                    placeholder="Create password"
                    placeholderTextColor="#9CA3AF"
                    className="flex-1 px-3 py-4 text-gray-900"
                    secureTextEntry={!showPassword}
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

              <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={20}
                    color="#6B7280"
                  />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm password"
                    placeholderTextColor="#9CA3AF"
                    className="flex-1 px-3 py-4 text-gray-900"
                    secureTextEntry={!showPassword}
                  />
                </View>
              </View>

              <View className="mb-10">
                <Text className="text-sm font-medium text-gray-700 mb-3">
                  Select Role
                </Text>
                <View className="flex-row justify-center gap-3">
                  {roles.map((r) => {
                    const active = selectedRole === r.value;
                    return (
                      <Chip
                        key={r.value}
                        mode={active ? "flat" : "outlined"}
                        onPress={() => setSelectedRole(r.value)}
                        style={{
                          backgroundColor: active ? "#2563EB" : "transparent",
                        }}
                        textStyle={{
                          color: active ? "#fff" : "#2563EB",
                          fontWeight: "600",
                        }}
                      >
                        {r.label}
                      </Chip>
                    );
                  })}
                </View>
              </View>

              <TouchableOpacity
                className="bg-blue-600 rounded-xl py-4 items-center"
                onPress={handleSignup}
              >
                <Text className="text-white font-semibold text-base">
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-1 justify-end pb-8">
              <View className="flex-row justify-center">
                <Text className="text-gray-600">Already have an account? </Text>
                <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
                  <Text className="text-blue-600 font-semibold">Log In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}
