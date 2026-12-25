import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect } from "expo-router";
import { Fuel, Gift, Shirt, Ticket, TrendingUp } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ActivityIndicator, Platform, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

export default function RewardsScreen() {
  const [points, setPoints] = useState(0);
  const [level, setLevel] = useState("Rookie Rider");
  const [isLoading, setIsLoading] = useState(true);

  const fetchRewardData = async () => {
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      const response = await axios.get(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const user = response.data.user;
        const userPoints = user.points || 0; // Backend agar points bheje
        
        setPoints(userPoints);
        
        // Level Logic
        if (userPoints >= 2000) setLevel("Hunger Hero 🥇");
        else if (userPoints >= 500) setLevel("Pro Saver 🥈");
        else setLevel("Rookie Rider 🥉");
      }
    } catch (error) {
      console.log("Error fetching rewards:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRewardData();
    }, [])
  );

  const rewardCatalog = [
    { id: 1, title: "₹100 Fuel Voucher", pts: 1000, icon: <Fuel color="#059669" size={24} />, color: "#ECFDF5" },
    { id: 2, title: "ShareMeal T-Shirt", pts: 2500, icon: <Shirt color="#3B82F6" size={24} />, color: "#EFF6FF" },
    { id: 3, title: "Free Meal Combo", pts: 1500, icon: <Ticket color="#F59E0B" size={24} />, color: "#FFFBEB" },
    { id: 4, title: "Bike Servicing 20% Off", pts: 3000, icon: <Gift color="#8B5CF6" size={24} />, color: "#F5F3FF" },
  ];

  if (isLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#059669" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Rewards</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* POINTS CARD */}
        <View style={styles.pointsCard}>
          <Text style={styles.levelText}>Current Level: {level}</Text>
          <Text style={styles.pointsValue}>{points}</Text>
          <Text style={styles.pointsLabel}>ShareMeal Points</Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${Math.min((points / 2000) * 100, 100)}%` }]} />
            </View>
            <Text style={styles.progressText}>{2000 - points > 0 ? `${2000 - points} pts to next level` : 'Max Level Reached!'}</Text>
          </View>
        </View>

        {/* HOW TO EARN */}
        <View style={styles.infoCard}>
          <TrendingUp size={20} color="#F59E0B" />
          <Text style={styles.infoText}>Earn <Text style={{fontWeight: 'bold'}}>50 Points</Text> for every successful delivery completed.</Text>
        </View>

        {/* CATALOG */}
        <Text style={styles.sectionTitle}>Redeem Points</Text>
        {rewardCatalog.map((item) => (
          <TouchableOpacity key={item.id} style={styles.rewardItem}>
            <View style={[styles.iconBox, { backgroundColor: item.color }]}>
              {item.icon}
            </View>
            <View style={styles.rewardDetails}>
              <Text style={styles.rewardTitle}>{item.title}</Text>
              <Text style={styles.rewardPts}>{item.pts} pts required</Text>
            </View>
            <TouchableOpacity style={[styles.redeemBtn, points < item.pts && styles.redeemBtnDisabled]}>
              <Text style={[styles.redeemBtnText, points < item.pts && styles.redeemBtnTextDisabled]}>
                Redeem
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: Platform.OS === 'ios' ? 50 : 30, paddingBottom: 15, paddingHorizontal: 20, backgroundColor: "#F8FAFC" },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#0F172A" },
  scroll: { padding: 20, paddingBottom: 40 },
  pointsCard: { backgroundColor: "#064E3B", borderRadius: 20, padding: 24, alignItems: "center", marginBottom: 20, shadowColor: "#064E3B", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  levelText: { color: "#A7F3D0", fontSize: 13, fontWeight: "bold", letterSpacing: 1, marginBottom: 10, textTransform: "uppercase" },
  pointsValue: { color: "#FFFFFF", fontSize: 48, fontWeight: "900" },
  pointsLabel: { color: "#D1FAE5", fontSize: 14, marginBottom: 20 },
  progressContainer: { width: "100%", alignItems: "center" },
  progressBar: { width: "100%", height: 8, backgroundColor: "#047857", borderRadius: 4, overflow: "hidden", marginBottom: 8 },
  progressFill: { height: "100%", backgroundColor: "#34D399", borderRadius: 4 },
  progressText: { color: "#A7F3D0", fontSize: 11, fontWeight: "500" },
  infoCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFBEB", padding: 15, borderRadius: 12, borderWidth: 1, borderColor: "#FEF3C7", marginBottom: 25 },
  infoText: { flex: 1, marginLeft: 10, color: "#92400E", fontSize: 13 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#0F172A", marginBottom: 15 },
  rewardItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: "#E2E8F0" },
  iconBox: { width: 50, height: 50, borderRadius: 25, justifyContent: "center", alignItems: "center", marginRight: 15 },
  rewardDetails: { flex: 1 },
  rewardTitle: { fontSize: 15, fontWeight: "bold", color: "#1E293B" },
  rewardPts: { fontSize: 13, color: "#64748B", marginTop: 2 },
  redeemBtn: { backgroundColor: "#059669", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  redeemBtnDisabled: { backgroundColor: "#F1F5F9" },
  redeemBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "bold" },
  redeemBtnTextDisabled: { color: "#94A3B8" },
});