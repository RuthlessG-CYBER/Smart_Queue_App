import { Text, View, Image, Dimensions, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";

const { width } = Dimensions.get("window");

export default function FirstPage() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View className="flex-1">
        <View className="flex-1 items-center justify-center px-6">
          <Image
            source={require("../../assets/images/doctor1.png")}
            resizeMode="contain"
            style={{ width: width * 0.9, height: 300 }}
          />

          <Text className="text-3xl font-bold text-gray-900 text-center mt-10">
            Quality care, built around
            <Text className="text-blue-600"> your loved ones</Text>
          </Text>

          <Text className="text-base text-gray-500 text-center mt-4 leading-6 px-4">
            We provide compassionate, personalized healthcare designed to
            support what matters most to you.
          </Text>
        </View>

        <View className="items-center mb-8">
          <View className="flex-row items-center">
            <View className="w-6 h-1.5 rounded-full bg-blue-600 mx-1" />
            <View className="w-2 h-1.5 rounded-full bg-gray-300 mx-1" />
            <View className="w-2 h-1.5 rounded-full bg-gray-300 mx-1" />
          </View>
        </View>

        <View className="px-6 pb-8">
          <TouchableOpacity
            className="bg-blue-600 rounded-2xl py-4 shadow-lg shadow-blue-600/40"
            onPress={() => router.push("/(splashScreens)/secondPage")}
            activeOpacity={0.9}
          >
            <Text className="text-lg font-semibold text-center text-white">
              Get Started
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
