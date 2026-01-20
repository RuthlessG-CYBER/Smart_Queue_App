import { View, Text, Pressable } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLocalSearchParams, useRouter } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useEffect, useState } from "react"
import { Ionicons } from "@expo/vector-icons"

export default function VideoCall() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)

  useEffect(() => {
    if (!id) return
    return () => {}
  }, [id])

  return (
    <SafeAreaView className="flex-1 bg-black">
      <StatusBar style="light" backgroundColor="#000000" />

      <View className="flex-1 items-center justify-center">
        <View className="w-32 h-32 rounded-full bg-gray-800 items-center justify-center">
          <Ionicons name="person" size={64} color="#ffffff" />
        </View>

        <Text className="text-white text-xl font-semibold mt-6">
          Video Consultation
        </Text>
        <Text className="text-gray-400 mt-2 text-sm">
          Appointment ID: {id}
        </Text>
      </View>

      <View className="px-6 pb-10">
        <View className="flex-row justify-center gap-6">
          <Pressable
            onPress={() => setMicOn(!micOn)}
            className={`p-4 rounded-full ${
              micOn ? "bg-gray-700" : "bg-red-600"
            }`}
          >
            <Ionicons
              name={micOn ? "mic" : "mic-off"}
              size={24}
              color="white"
            />
          </Pressable>

          <Pressable
            onPress={() => setCamOn(!camOn)}
            className={`p-4 rounded-full ${
              camOn ? "bg-gray-700" : "bg-red-600"
            }`}
          >
            <Ionicons
              name={camOn ? "videocam" : "videocam-off"}
              size={24}
              color="white"
            />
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
