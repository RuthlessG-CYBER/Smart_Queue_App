import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";
import RazorpayCheckout from "react-native-razorpay";
import { BASE_URL } from "../../_layout";

export default function DoctorDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [doctor, setDoctor] = useState<any>(null);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [consultationType, setConsultationType] = useState<
    "teleconsultation" | "in_person"
  >("in_person");
  const [doctorImage, setDoctorImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/${id}`);
        const doctorData = res.data.doctor;
        setDoctor(doctorData);

        if (doctorData?.userId) {
          const imgRes = await axios.get(
            `${BASE_URL}/profile-logo/${doctorData.userId}`
          );
          setDoctorImage(imgRes.data.profileImage);
        }
      } catch (error) {
        console.log(error);
      }
    };

    if (id) fetchDoctor();
  }, [id]);

  const handleConfirmAppointment = async () => {
    try {
      const patientId = await AsyncStorage.getItem("userID");
      if (!patientId || !selectedSlot || !doctor) {
        Toast.show("Missing booking info", Toast.SHORT);
        return;
      }

      const orderRes = await axios.post(`${BASE_URL}/payment/create-order`, {
        doctorId: id,
        patientId,
      });

      const { orderId, amount, key } = orderRes.data;

      const options = {
        key,
        amount,
        currency: "INR",
        name: doctor.name,
        description: "Doctor Consultation",
        order_id: orderId,
        theme: { color: "#2563EB" },
      };

      RazorpayCheckout.open(options)
        .then(async (data: any) => {
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const verifyRes = await axios.post(`${BASE_URL}/payment/verify`, {
            razorpay_order_id: data.razorpay_order_id,
            razorpay_payment_id: data.razorpay_payment_id,
            razorpay_signature: data.razorpay_signature,
            patientId,
            doctorId: id,
            clinicId: doctor.clinicId._id,
            appointmentDate: today.toISOString(),
            slotStartTime: selectedSlot.startTime,
            slotEndTime: selectedSlot.endTime,
            type: consultationType,
          });

          if (verifyRes.status === 200 || verifyRes.status === 201) {
            Toast.show("Appointment booked successfully", Toast.LONG);
            router.replace("/appointments");
          }
        })
        .catch(() => {
          Toast.show("Payment cancelled", Toast.SHORT);
        });
    } catch (error: any) {
      Toast.show(
        error?.response?.data?.message || "Booking failed",
        Toast.LONG
      );
    }
  };

  if (!doctor) return null;

  return (
    <SafeAreaView className="flex-1 bg-blue-600">
      <View className="flex-1 bg-blue-50">
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: selectedSlot ? 120 : 40 }}
        >
          <View className="bg-blue-600 px-5 pb-16 pt-3 rounded-b-3xl">
            <View className="flex-row items-center gap-4 justify-between">
              <TouchableOpacity
                onPress={() => router.back()}
                className="p-2 shadow-lg shadow-blue-400 rounded-full bg-black/20"
              >
                <Ionicons name="chevron-back" size={24} color="white" />
              </TouchableOpacity>
              <Text className="text-white font-semibold text-lg">
                Doctor Details
              </Text>
            </View>

            <View className="mt-6 flex-row items-center gap-4 justify-between">
              <View>
                <Text className="text-white font-bold text-2xl">
                  Dr. {doctor.name}
                </Text>
                <Text className="text-blue-200 mt-1">
                  {doctor.specialization}
                </Text>
              </View>
              <View className="w-20 h-20 rounded-full bg-white items-center justify-center overflow-hidden">
                {doctorImage ? (
                  <Image
                    source={{ uri: doctorImage }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons name="person-outline" size={40} color="#2563EB" />
                )}
              </View>
            </View>
          </View>

          <View className="mx-5 -mt-8 bg-white rounded-3xl p-5 shadow-lg border border-gray-200">
            <View className="flex-row items-start gap-3">
              <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center">
                <Ionicons name="location-outline" size={20} color="#2563EB" />
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-gray-900 text-base">
                  {doctor.clinicId?.name}
                </Text>
                <Text className="text-sm text-gray-500 mt-1">
                  {doctor.clinicId?.address}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row justify-between mx-5 mt-6 bg-white rounded-3xl p-5 shadow-lg border border-gray-200">
            <View className="items-center flex-1">
              <Ionicons name="briefcase-outline" size={18} color="#2563EB" />
              <Text className="text-base font-semibold mt-2">
                {doctor.experienceYears} yrs
              </Text>
              <Text className="text-xs text-gray-500">Experience</Text>
            </View>

            <View className="items-center flex-1">
              <Ionicons name="time-outline" size={18} color="#2563EB" />
              <Text className="text-base font-semibold mt-2">
                {doctor.avgConsultationTime} min
              </Text>
              <Text className="text-xs text-gray-500">Consultation</Text>
            </View>

            <View className="items-center flex-1">
              <Ionicons name="people-outline" size={18} color="#2563EB" />
              <Text className="text-base font-semibold mt-2">
                {doctor.maxPatientsPerDay}
              </Text>
              <Text className="text-xs text-gray-500">Patients/day</Text>
            </View>
          </View>

          <View className="mt-2 px-5">
            <View className="mt-4 flex-row justify-between items-center">
              <Text className="text-lg font-semibold text-gray-900">
                Consultation Fee
              </Text>
              <View className="bg-blue-100 px-8 py-2 rounded-2xl border border-blue-200 shadow-lg shadow-blue-400">
                <Text className="text-lg font-bold text-gray-900 mt-1">
                  ₹ {doctor.consultationFee}
                </Text>
              </View>
            </View>
          </View>

          <View className="mt-8 px-5">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Choose a Time Slot
            </Text>

            <View className="flex-row flex-wrap gap-3">
              {doctor.schedule.map((slot: any, index: number) => {
                const isSelected =
                  selectedSlot?.day === slot.day &&
                  selectedSlot?.startTime === slot.startTime;

                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setSelectedSlot(slot)}
                    className={`px-5 py-4 rounded-2xl border min-w-[140px] ${
                      isSelected
                        ? "bg-blue-600 border-blue-600 shadow-lg shadow-blue-400"
                        : "bg-white border-gray-200 shadow-lg shadow-gray-400"
                    }`}
                  >
                    <View className="flex-row items-center gap-3">
                      {isSelected ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="white"
                        />
                      ) : (
                        <Ionicons
                          name="ellipse-outline"
                          size={20}
                          color="#9CA3AF"
                        />
                      )}
                      <View>
                        <Text
                          className={`text-sm font-semibold ${
                            isSelected ? "text-white" : "text-gray-800"
                          }`}
                        >
                          {slot.day}
                        </Text>
                        <Text
                          className={`text-xs mt-1 ${
                            isSelected ? "text-blue-100" : "text-gray-500"
                          }`}
                        >
                          {slot.startTime} – {slot.endTime}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text className="text-lg font-semibold text-gray-900 mt-4 mb-3">
              Consultation Type
            </Text>

            <Text className="text-sm text-gray-500 mt-1 mb-5 px-1">
              {consultationType === "teleconsultation"
                ? "Consult with the doctor via video call."
                : "Visit the clinic for an in-person consultation."}
            </Text>

            <View className="flex-row gap-3">
              <TouchableOpacity
                disabled={!doctor.supportsTeleconsultation}
                onPress={() => setConsultationType("teleconsultation")}
                className={`flex-1 py-4 rounded-2xl border items-center ${
                  consultationType === "teleconsultation"
                    ? "bg-blue-600 border-blue-600 shadow-lg shadow-blue-400"
                    : "bg-white border-gray-300 shadow-lg shadow-gray-400"
                } ${!doctor.supportsTeleconsultation ? "opacity-40" : ""}`}
              >
                <Text
                  className={`font-semibold ${
                    consultationType === "teleconsultation"
                      ? "text-white"
                      : "text-gray-800"
                  }`}
                >
                  Teleconsultation
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setConsultationType("in_person")}
                className={`flex-1 py-4 rounded-2xl border items-center ${
                  consultationType === "in_person"
                    ? "bg-blue-600 border-blue-600"
                    : "bg-white border-gray-300"
                }`}
              >
                <Text
                  className={`font-semibold ${
                    consultationType === "in_person"
                      ? "text-white"
                      : "text-gray-800"
                  }`}
                >
                  In Person
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
        {selectedSlot && (
          <View className="absolute bottom-0 left-0 right-0 bg-white px-5 py-4 shadow-2xl">
            <TouchableOpacity
              onPress={handleConfirmAppointment}
              className="bg-blue-600 py-4 rounded-2xl active:scale-95"
            >
              <Text className="text-center text-white font-semibold text-lg">
                Confirm Appointment
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
