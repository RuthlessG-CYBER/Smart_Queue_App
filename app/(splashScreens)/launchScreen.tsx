import { View, Text, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function SplashScreen() {
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("token")
        const role = await AsyncStorage.getItem("role")

        setTimeout(() => {
          if (token) {
            if (role === "doctor") {
              router.replace("/(doctor)/(tabs)/home")
            } else if (role === "admin") {
              router.replace("/(admin)/(tabs)/home")
            } else {
              router.replace("/(patient)/(tabs)/home")
            }
          } else {
            router.replace("/(splashScreens)/firstPage")
          }
        }, 1500)
      } catch (err) {
        router.replace("/(auth)/login")
      }
    }

    checkAuth()
  }, [])

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View className="flex-1 items-center justify-center px-6">
        <View className="w-40 h-40 bg-blue-200 rounded-3xl items-center justify-center shadow-lg shadow-blue-200/40">
          <Image
            source={require("../../assets/images/logo4.png")}
            resizeMode="contain"
            className="w-60 h-60 rounded-full"
          />
        </View>

        <Text className="text-4xl font-bold text-gray-900 mt-8">
          SmartQueue
        </Text>

        <Text className="text-base text-gray-500 mt-3 text-center">
          Smart appointments. Less waiting.
        </Text>
      </View>
    </SafeAreaView>
  );
}
