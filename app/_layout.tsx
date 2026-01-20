import { Stack } from "expo-router";
import { PaperProvider } from "react-native-paper"


export const BASE_URL = "https://smart-queue-backend-xv7x.onrender.com/v1/api"

// export const BASE_URL = "http://192.168.0.107:4040/v1/api"

export default function RootLayout() {
  return (
    <PaperProvider>
      <Stack 
        screenOptions={{ headerShown: false }}
        />
    </PaperProvider>
  );
}
