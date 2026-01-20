# SmartQueue Health  
### Real-Time Healthcare Appointment & Queue Management System

SmartQueue Health is a healthcare appointment booking and **live queue management** application designed to reduce patient waiting time in hospitals and clinics by providing **dynamic ETA (Estimated Time of Arrival)** based on real-time doctor consultation speed.

---

## Problem Statement

Hospitals and clinics often face:
- Long and unpredictable waiting times
- Overcrowded waiting areas
- Inefficient appointment systems
- No real-time updates for patients

Patients arrive too early or too late due to lack of accurate waiting information, causing frustration and inefficiency.

---

## Solution

SmartQueue Health solves this problem by introducing:
- Real-time queue tracking
- Dynamic ETA calculation
- Doctor-controlled consultation flow
- Live updates and notifications for patients

Patients arrive closer to their actual consultation time, reducing congestion and waiting.

---

## ETA Calculation Logic

ETA = current_time
+ (patients_before_you × avg_consultation_time)
± doctor_speed_adjustment


### ETA Behavior
- Doctor slower than average → ETA increases
- Doctor faster than average → ETA decreases
- All patient ETAs update automatically in real time

---

## Features

### Patient App
- Browse hospitals and doctors
- View available slots with expected waiting time
- Book appointments
- Get queue number
- Live ETA updates
- Notifications as consultation time approaches
- Online payments
- Post-consultation feedback

### 👨‍⚕️ Doctor App
- Secure login
- Start and end consultations
- View queued patients
- Automatic consultation time tracking
- Real-time ETA updates for patients

---




## Application Flow

<table>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/0350083f-41a5-441d-bf38-21941c95d6eb" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/334655e2-dddd-417c-82fb-f20b16bb6d12" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/324c002e-7d63-47a1-a1f6-7422ea52218a" width="240"/></td>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/55ff79e2-de9d-4ce8-b7e9-ffc4d96452f5" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/1d9e2199-6fd0-4926-b5f9-b6532ad96b20" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/2c35340d-6214-454a-8181-1a20f23c4dfa" width="240"/></td>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/08762fdd-27a8-4633-b17e-f89e5f8ea96f" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/1197cfe5-a472-4e70-b781-9435ee3d4679" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/d5e2d36f-8508-4ef7-893b-9477b45e6120" width="240"/></td>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/b84ed064-a520-4736-9581-146320a59b86" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/0098f181-885c-4ac3-a287-7c8a4a9b6efd" width="240"/></td>
    <td><img src="https://github.com/user-attachments/assets/03df2985-dccf-4af6-88d1-558bebdae427" width="240"/></td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <img src="https://github.com/user-attachments/assets/cb6c9f68-9af4-40ed-b0cd-18698b63a171" width="240"/>
    </td>
  </tr>
</table>


### Patient Flow

Home
→ Select Hospital / Doctor
→ View Slots & Waiting Time
→ Book Appointment & Payment
→ Get Queue Number + Live ETA
→ Notifications
→ Consultation

### Doctor Flow

Login
→ Start Session
→ View Queue
→ Start Consultation
→ End Consultation
→ Queue Updates Automatically


---

## Technology Stack

### Mobile Application
- React Native

### Backend
- Node.js (Express)
- Real-time communication

### Database
- MongoDB
- Redis (real-time queue & ETA calculations)


---

## High-Level Architecture

Mobile App --> 
Backend API (Auth, Booking, Queue Logic) --> 
Redis (Live Queue & ETA) --> 
Mongodb (Persistent Storage)

## Security & Compliance

- JWT / OAuth authentication
- Role-based access (Patient / Doctor / Admin)
- Encrypted sensitive data

## Contact
--- Created by Soumya Panda
