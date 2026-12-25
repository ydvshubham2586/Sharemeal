import { router } from "expo-router";
import { ArrowLeft, CheckCircle2, HeartHandshake, Map, Navigation, Phone, UserRound } from "lucide-react-native";
import React, { useState } from "react";
import { Alert, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const GREEN = "#10B981";
const TEXT = "#0F172A";
const BORDER = "#E2E8F0";

export default function ActiveDeliveryScreen() {
  const [status, setStatus] = useState("pickup"); // 'pickup' | 'drop'

  const handleAction = () => {
    if (status === "pickup") {
      Alert.alert("Food Collected", "Have you collected the food from the donor?", [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, Collected", onPress: () => setStatus("drop") }
      ]);
    } else {
      Alert.alert("Delivery Complete 🎉", "Thank you for saving a meal!", [
        { text: "Awesome", onPress: () => router.replace("/volunteer") }
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={24} color={TEXT} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.statusTitle}>
            {status === "pickup" ? "Going to Pickup" : "Going to Drop-off"}
          </Text>
          <Text style={styles.timeEst}>15 mins away</Text>
        </View>
      </View>

      {/* MAP PLACEHOLDER */}
      <View style={styles.mapArea}>
        <Map size={40} color="#94A3B8" />
        <Text style={styles.mapText}>Live Tracking Map{"\n"}(Google Maps Integration Here)</Text>
      </View>

      {/* BOTTOM SHEET INFO */}
      <View style={styles.bottomSheet}>
        
        <View style={styles.infoCard}>
          <View style={styles.iconBox}>
            {status === "pickup" ? <UserRound size={24} color="#F59E0B" /> : <HeartHandshake size={24} color={GREEN} />}
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>{status === "pickup" ? "DONOR" : "NGO PARTNER"}</Text>
            <Text style={styles.infoName}>{status === "pickup" ? "Shubham Yadav" : "Hope Foundation"}</Text>
            <Text style={styles.infoAddress}>{status === "pickup" ? "Andheri West, Mumbai" : "Versova, Mumbai"}</Text>
          </View>
          <View style={styles.callBox}>
            <TouchableOpacity style={styles.roundBtn} onPress={() => Alert.alert("Calling...", "Opening dialer")}>
              <Phone size={20} color="#2563EB" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.roundBtn} onPress={() => Alert.alert("Navigation", "Opening Google Maps")}>
              <Navigation size={20} color="#EA580C" />
            </TouchableOpacity>
          </View>
        </View>

        {/* SWIPE TO ACT BUTTON */}
        <TouchableOpacity 
          style={[styles.mainBtn, { backgroundColor: status === "pickup" ? "#F59E0B" : GREEN }]} 
          activeOpacity={0.9} 
          onPress={handleAction}
        >
          <CheckCircle2 size={24} color="#FFFFFF" style={{ marginRight: 10 }} />
          <Text style={styles.mainBtnText}>
            {status === "pickup" ? "Mark as Collected" : "Mark as Delivered"}
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { flexDirection: "row", alignItems: "center", paddingTop: 50, paddingBottom: 15, paddingHorizontal: 20, backgroundColor: "#FFFFFF", zIndex: 10, elevation: 5 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center" },
  headerText: { flex: 1, alignItems: "center", marginRight: 40 },
  statusTitle: { fontFamily: "PoppinsBold", fontSize: 18, color: TEXT },
  timeEst: { fontFamily: "PoppinsMedium", fontSize: 12, color: GREEN },
  
  mapArea: { flex: 1, backgroundColor: "#E2E8F0", alignItems: "center", justifyContent: "center" },
  mapText: { fontFamily: "PoppinsMedium", fontSize: 14, color: "#94A3B8", textAlign: "center", marginTop: 10 },
  
  bottomSheet: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, elevation: 20, shadowColor: "#000", shadowOffset: { width: 0, height: -5 }, shadowOpacity: 0.1, shadowRadius: 10 },
  infoCard: { flexDirection: "row", alignItems: "center", marginBottom: 25 },
  iconBox: { width: 50, height: 50, borderRadius: 16, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center", marginRight: 15 },
  infoContent: { flex: 1 },
  infoLabel: { fontFamily: "PoppinsBold", fontSize: 10, color: "#94A3B8", letterSpacing: 1 },
  infoName: { fontFamily: "PoppinsBold", fontSize: 16, color: TEXT, marginTop: 2 },
  infoAddress: { fontFamily: "PoppinsMedium", fontSize: 11, color: "#64748B", marginTop: 2 },
  callBox: { flexDirection: "row", gap: 10 },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: BORDER },
  
  mainBtn: { flexDirection: "row", height: 60, borderRadius: 16, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 3 },
  mainBtnText: { fontFamily: "PoppinsBold", fontSize: 16, color: "#FFFFFF" },
});