import { View, Text, Pressable } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLocalSearchParams, useRouter } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useEffect } from "react"
import { Ionicons } from "@expo/vector-icons"

export default function VideoCall() {
  const { id } = useLocalSearchParams()
  const router = useRouter()

  useEffect(() => {
    if (!id) return

    return () => {
    
    }
  }, [id])

  return (
    <SafeAreaView className="flex-1 bg-black">
      <StatusBar style="light" backgroundColor="#000000" translucent={false} />

      <View className="flex-1 items-center justify-center">
        <Ionicons name="videocam" size={72} color="#ffffff" />
        <Text className="text-white text-lg mt-4">
          Video Consultation
        </Text>
        <Text className="text-gray-400 mt-2 text-sm">
          Appointment ID: {id}
        </Text>
      </View>

      <View className="px-6 pb-10">
        <View className="flex-row justify-center space-x-6 gap-5">
          <Pressable className="bg-gray-700 p-4 rounded-full">
            <Ionicons name="mic" size={24} color="white" />
          </Pressable>

          <Pressable className="bg-gray-700 p-4 rounded-full">
            <Ionicons name="videocam" size={24} color="white" />
          </Pressable>

          <Pressable
            onPress={() => router.back()}
            className="bg-red-600 p-4 rounded-full"
          >
            <Ionicons name="call" size={24} color="white" />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  )
}
