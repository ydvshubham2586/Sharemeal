import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect } from "expo-router";
import { Activity, CheckCircle2, Leaf, MapPin, Package, Users } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ActivityIndicator, Platform, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

export default function ImpactScreen() {
  const [stats, setStats] = useState({ meals: 0, co2: 0, people: 0 });
  const [history, setHistory] = useState<any[]>([]); // ✅ Naya state recent activity ke liye
  const [isLoading, setIsLoading] = useState(true);

  const fetchImpactStats = async () => {
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      
      // 1. Fetch User Stats (CO2, Meals)
      const response = await axios.get(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const deliveries = response.data.user.totalDeliveries || 0;
        const totalMeals = deliveries * 20; // 20 meals per trip assumed
        
        setStats({
          meals: totalMeals,
          co2: totalMeals * 0.5, 
          people: totalMeals, 
        });
      }

      // 2. Fetch Recent Deliveries History (✅ Asli history DB se layega)
      const historyResponse = await axios.get(`${BASE_URL}/api/donations/volunteer/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (historyResponse.data.success) {
        setHistory(historyResponse.data.history);
      }

    } catch (error) {
      console.log("Error fetching impact:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchImpactStats();
    }, [])
  );

  if (isLoading) return <View style={styles.center}><ActivityIndicator size="large" color="#059669" /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Impact</Text>
        <Text style={styles.headerSubtitle}>Real change made by you.</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* MAIN STAT */}
        <View style={styles.mainStatCard}>
          <View style={styles.iconCircle}><Package size={30} color="#FFFFFF" /></View>
          <Text style={styles.mainStatValue}>{stats.meals}</Text>
          <Text style={styles.mainStatLabel}>Total Meals Delivered</Text>
        </View>

        {/* SUB STATS */}
        <View style={styles.row}>
          <View style={styles.smallCard}>
            <Leaf size={24} color="#10B981" />
            <Text style={styles.smallStatVal}>{stats.co2} kg</Text>
            <Text style={styles.smallStatLabel}>CO2 Emission Saved</Text>
          </View>
          <View style={styles.smallCard}>
            <Users size={24} color="#3B82F6" />
            <Text style={styles.smallStatVal}>{stats.people}</Text>
            <Text style={styles.smallStatLabel}>People Fed</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        
        {/* ✅ DYNAMIC RECENT ACTIVITY LIST */}
        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Activity size={32} color="#CBD5E1" />
            <Text style={styles.emptyText}>Deliveries you complete will appear here.</Text>
          </View>
        ) : (
          history.map((item, index) => {
            const date = new Date(item.updatedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
            return (
              <View key={item._id || index} style={styles.historyCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.dateText}>{date}</Text>
                  <View style={styles.statusBadge}>
                    <CheckCircle2 size={12} color="#059669" />
                    <Text style={styles.statusText}>Delivered</Text>
                  </View>
                </View>

                <View style={styles.routeBox}>
                  <View style={styles.routeItem}>
                    <View style={styles.dotPick} />
                    <Text style={styles.routeText}>{item.donor?.name || "Local Donor"}</Text>
                  </View>
                  <View style={styles.routeLine} />
                  <View style={styles.routeItem}>
                    <MapPin size={12} color="#10B981" />
                    <Text style={styles.routeText}>{item.assignedNgo?.organizationName || item.assignedNgo?.name || "NGO Partner"}</Text>
                  </View>
                </View>

                <View style={styles.footerRow}>
                  <Text style={styles.mealsText}>🍛 {item.quantity} rescued</Text>
                  <Text style={styles.idText}>ID: {item.donationNumber || item._id.slice(-6).toUpperCase()}</Text>
                </View>
              </View>
            );
          })
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: Platform.OS === 'ios' ? 50 : 30, paddingBottom: 15, paddingHorizontal: 20, backgroundColor: "#F8FAFC" },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#0F172A" },
  headerSubtitle: { fontSize: 13, color: "#64748B", marginTop: 2 },
  scroll: { padding: 20, paddingBottom: 40 },
  mainStatCard: { backgroundColor: "#059669", borderRadius: 20, padding: 30, alignItems: "center", marginBottom: 15, shadowColor: "#059669", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  iconCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: "rgba(255,255,255,0.2)", justifyContent: "center", alignItems: "center", marginBottom: 15 },
  mainStatValue: { fontSize: 40, fontWeight: "900", color: "#FFFFFF" },
  mainStatLabel: { fontSize: 14, color: "#D1FAE5", marginTop: 5, fontWeight: "500" },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 25 },
  smallCard: { width: "48%", backgroundColor: "#FFFFFF", padding: 20, borderRadius: 16, alignItems: "center", borderWidth: 1, borderColor: "#E2E8F0" },
  smallStatVal: { fontSize: 20, fontWeight: "bold", color: "#1E293B", marginTop: 10 },
  smallStatLabel: { fontSize: 11, color: "#64748B", marginTop: 4, textAlign: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#0F172A", marginBottom: 15 },
  
  emptyState: { backgroundColor: "#FFFFFF", padding: 40, borderRadius: 16, alignItems: "center", borderWidth: 1, borderColor: "#E2E8F0", borderStyle: "dashed" },
  emptyText: { color: "#94A3B8", marginTop: 10, fontSize: 13 },
  
  // ✅ History Card Styles added back
  historyCard: { backgroundColor: "#FFFFFF", borderRadius: 18, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: "#E2E8F0" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
  dateText: { fontSize: 12, fontWeight: "600", color: "#0F172A" },
  statusBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#D1FAE5", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: "bold", color: "#059669", marginLeft: 4 },
  routeBox: { paddingLeft: 5, marginBottom: 15 },
  routeItem: { flexDirection: "row", alignItems: "center" },
  dotPick: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#F59E0B", marginLeft: 1 },
  routeLine: { width: 2, height: 15, backgroundColor: "#E2E8F0", marginLeft: 5, marginVertical: 2 },
  routeText: { fontSize: 13, fontWeight: "500", color: "#0F172A", marginLeft: 12 },
  footerRow: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#F1F5F9", paddingTop: 12 },
  mealsText: { fontSize: 12, fontWeight: "bold", color: "#10B981" },
  idText: { fontSize: 10, fontWeight: "500", color: "#64748B" },
});