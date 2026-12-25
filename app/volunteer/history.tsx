import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router } from "expo-router";
import { ArrowLeft, CalendarCheck, CheckCircle2, ChevronRight, MapPin, Package } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";
const PRIMARY = "#059669";
const BACKGROUND = "#F8FAFC";

export default function VolunteerHistory() {
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = await AsyncStorage.getItem("sharemeal_token");
        const response = await axios.get(`${BASE_URL}/api/donations/volunteer/history`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          setHistory(response.data.history);
        }
      } catch (error) {
        console.log("Error fetching history:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const renderItem = ({ item }: { item: any }) => {
    const date = new Date(item.updatedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.dateBadge}>
            <CalendarCheck size={14} color={PRIMARY} />
            <Text style={styles.dateText}>{date}</Text>
          </View>
          <Text style={styles.pointsText}>+50 Pts</Text>
        </View>

        <View style={styles.foodRow}>
          <Package size={18} color="#475569" />
          <Text style={styles.foodText}>{item.foodType} ({item.quantity})</Text>
        </View>

        <View style={styles.routeRow}>
          <MapPin size={14} color="#94A3B8" />
          <Text style={styles.routeText}>{item.donor?.name} <ChevronRight size={12} color="#94A3B8"/> {item.assignedNgo?.name || item.assignedNgo?.organizationName}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery History</Text>
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={PRIMARY} /></View>
      ) : history.length === 0 ? (
        <View style={styles.center}>
          <CheckCircle2 size={40} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Deliveries Yet</Text>
          <Text style={styles.emptySub}>Your completed tasks will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BACKGROUND },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", alignItems: "center", paddingTop: 50, paddingBottom: 15, paddingHorizontal: 20, backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#0F172A" },
  list: { padding: 16 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#E2E8F0" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  dateBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#ECFDF5", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  dateText: { fontSize: 12, color: PRIMARY, fontWeight: "600", marginLeft: 6 },
  pointsText: { fontSize: 14, color: "#D97706", fontWeight: "bold" },
  foodRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  foodText: { fontSize: 15, fontWeight: "bold", color: "#0F172A", marginLeft: 8 },
  routeRow: { flexDirection: "row", alignItems: "center" },
  routeText: { fontSize: 12, color: "#64748B", marginLeft: 6 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", color: "#0F172A", marginTop: 12 },
  emptySub: { fontSize: 14, color: "#64748B", marginTop: 6 }
});