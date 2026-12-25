import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router, useFocusEffect } from "expo-router";
import {
  Bell, ChevronRight, Clock3, HeartHandshake, MapPin,
  PackageCheck, ShieldCheck, TrendingUp, Truck, Users, UtensilsCrossed
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View
} from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

type DonationItem = {
  _id: string;
  foodName: string;
  donorName: string;
  quantity: string | number;
  timeAgo: string;
};

type DashboardData = {
  stats: {
    mealsReceived: number;
    totalDonations: number;
    successRate: string;
    availableDonations: number;
    activePickups: number;
    peopleHelped: number;
  };
  recentAvailable: DonationItem[];
};

export default function NgoHomeScreen() {
  const [ngoName, setNgoName] = useState("NGO");
  const [ngoLocation, setNgoLocation] = useState("Fetching location...");
  const [hasUnread, setHasUnread] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Default empty data
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    stats: { mealsReceived: 0, totalDonations: 0, successRate: "0%", availableDonations: 0, activePickups: 0, peopleHelped: 0 },
    recentAvailable: []
  });

  // =====================================================
  // FETCH LIVE DASHBOARD DATA & NOTIFICATIONS
  // =====================================================
  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const savedUser = await AsyncStorage.getItem("sharemeal_user");
      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.name) setNgoName(user.name);
        if (user.location) setNgoLocation(user.location);
        else setNgoLocation("Location Verified");
      }

      const token = await AsyncStorage.getItem("sharemeal_token");
      if (!token) return;

      // 1. Check Unread Notifications (Red Dot)
      const notifRes = await axios.get(`${BASE_URL}/api/notifications`, { headers: { Authorization: `Bearer ${token}` } });
      if (notifRes.data.success) setHasUnread(notifRes.data.unreadCount > 0);

      // 2. Fetch Live Dashboard Stats
      const dashRes = await axios.get(`${BASE_URL}/api/ngos/dashboard`, { headers: { Authorization: `Bearer ${token}` } });
      if (dashRes.data.success) {
        setDashboardData(dashRes.data.data);
      }
    } catch (error) {
      console.log("Error loading NGO dashboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>WELCOME BACK</Text>
            <Text style={styles.title} numberOfLines={1}>{ngoName}</Text>
            <View style={styles.locationRow}>
              <MapPin size={14} color="#10B981" strokeWidth={2.5} />
              <Text style={styles.location}>{ngoLocation}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.notificationButton} activeOpacity={0.8} onPress={() => router.push("/notifications")}>
            <Bell size={22} color="#0F172A" strokeWidth={2} />
            {hasUnread && <View style={styles.notificationDot} />}
          </TouchableOpacity>
        </View>

        {isLoading ? (
           <View style={{marginTop: 50, alignItems: "center"}}>
             <ActivityIndicator size="large" color="#10B981" />
             <Text style={{marginTop: 10, color: "#64748B"}}>Loading live data...</Text>
           </View>
        ) : (
          <>
            {/* NGO IMPACT CARD */}
            <View style={styles.impactCard}>
              <View style={styles.impactTop}>
                <View style={styles.impactContent}>
                  <Text style={styles.impactSmall}>NGO IMPACT</Text>
                  <Text style={styles.impactTitle}>Making meals reach{"\n"}those who need them.</Text>
                  <Text style={styles.impactDescription}>Receive surplus food, manage donations, and help your community.</Text>
                </View>
                <View style={styles.impactIconBox}>
                  <HeartHandshake size={28} color="#6EE7B7" strokeWidth={1.8} />
                </View>
              </View>

              <View style={styles.impactStats}>
                <View style={styles.impactStat}>
                  <Text style={styles.impactNumber}>{dashboardData.stats.mealsReceived}</Text>
                  <Text style={styles.impactLabel}>Meals Received</Text>
                </View>
                <View style={styles.impactDivider} />
                <View style={styles.impactStat}>
                  <Text style={styles.impactNumber}>{dashboardData.stats.totalDonations}</Text>
                  <Text style={styles.impactLabel}>Donations</Text>
                </View>
                <View style={styles.impactDivider} />
                <View style={styles.impactStat}>
                  <Text style={styles.impactNumber}>{dashboardData.stats.successRate}</Text>
                  <Text style={styles.impactLabel}>Success Rate</Text>
                </View>
              </View>
            </View>

            {/* STATUS */}
            <View style={styles.statusCard}>
              <View style={styles.statusIcon}><ShieldCheck size={22} color="#10B981" strokeWidth={2.2} /></View>
              <View style={styles.statusContent}>
                <Text style={styles.statusTitle}>NGO is active</Text>
                <Text style={styles.statusText}>Your organization can receive donations.</Text>
              </View>
              <View style={styles.activeBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.activeText}>ACTIVE</Text>
              </View>
            </View>

            {/* OVERVIEW GRID */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Overview</Text>
                <Text style={styles.sectionSubtitle}>Your donation activity at a glance</Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, styles.greenIcon]}><PackageCheck size={21} color="#10B981" /></View>
                <Text style={styles.statNumber}>{dashboardData.stats.availableDonations}</Text>
                <Text style={styles.statLabel}>Available Donations</Text>
              </View>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, styles.blueIcon]}><Truck size={21} color="#3B82F6" /></View>
                <Text style={styles.statNumber}>{dashboardData.stats.activePickups}</Text>
                <Text style={styles.statLabel}>Active Pickups</Text>
              </View>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, styles.purpleIcon]}><Users size={21} color="#8B5CF6" /></View>
                <Text style={styles.statNumber}>{dashboardData.stats.peopleHelped}</Text>
                <Text style={styles.statLabel}>People Helped</Text>
              </View>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, styles.orangeIcon]}><TrendingUp size={21} color="#F59E0B" /></View>
                <Text style={styles.statNumber}>{dashboardData.stats.successRate}</Text>
                <Text style={styles.statLabel}>Success Rate</Text>
              </View>
            </View>

            {/* AVAILABLE DONATIONS LIST */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Available Donations</Text>
                <Text style={styles.sectionSubtitle}>Food waiting for your NGO</Text>
              </View>
              <TouchableOpacity activeOpacity={0.7} onPress={() => router.push("/ngo/(tabs)/donations")}>
                <Text style={styles.viewAll}>View all</Text>
              </TouchableOpacity>
            </View>

            {dashboardData.recentAvailable.length === 0 ? (
              <View style={{padding: 20, alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#E2E8F0'}}>
                <Text style={{color: '#64748B'}}>No new donations available right now.</Text>
              </View>
            ) : (
              dashboardData.recentAvailable.map((item, index) => (
                <TouchableOpacity key={item._id} style={styles.donationCard} activeOpacity={0.85} onPress={() => router.push("/ngo/(tabs)/donations")}>
                  <View style={[styles.foodIcon, index % 2 === 0 ? styles.greenIcon : styles.orangeIcon]}>
                    <UtensilsCrossed size={23} color={index % 2 === 0 ? "#10B981" : "#F59E0B"} strokeWidth={2} />
                  </View>
                  <View style={styles.donationContent}>
                    <Text style={styles.foodName}>{item.foodName}</Text>
                    <Text style={styles.donorName}>{item.donorName}</Text>
                    <View style={styles.metaRow}>
                      <View style={styles.metaItem}>
                        <PackageCheck size={14} color="#64748B" />
                        <Text style={styles.metaText}>{item.quantity} meals</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Clock3 size={14} color="#64748B" />
                        <Text style={styles.metaText}>{item.timeAgo}</Text>
                      </View>
                    </View>
                  </View>
                  <ChevronRight size={20} color="#94A3B8" strokeWidth={2} />
                </TouchableOpacity>
              ))
            )}

            {/* QUICK ACTIONS */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <Text style={styles.sectionSubtitle}>Manage your NGO activities</Text>
              </View>
            </View>

            <View style={styles.quickRow}>
              <TouchableOpacity style={styles.quickCard} activeOpacity={0.85} onPress={() => router.push("/ngo/(tabs)/donations")}>
                <View style={[styles.quickIcon, styles.greenIcon]}><PackageCheck size={22} color="#10B981" /></View>
                <Text style={styles.quickTitle}>Browse Donations</Text>
                <Text style={styles.quickText}>Find available food</Text>
                <View style={styles.quickArrow}><ChevronRight size={16} color="#10B981" /></View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickCard} activeOpacity={0.85} onPress={() => router.push("/ngo/(tabs)/pickups")}>
                <View style={[styles.quickIcon, styles.blueIcon]}><Truck size={22} color="#3B82F6" /></View>
                <Text style={styles.quickTitle}>Manage Pickups</Text>
                <Text style={styles.quickText}>Track your pickups</Text>
                <View style={styles.quickArrow}><ChevronRight size={16} color="#3B82F6" /></View>
              </TouchableOpacity>
            </View>
          </>
        )}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

// STYLES (Same as original)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 35 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 22 },
  headerLeft: { flex: 1, paddingRight: 12 },
  greeting: { fontFamily: "PoppinsMedium", fontSize: 10, letterSpacing: 1.1, color: "#10B981", marginBottom: 3 },
  title: { fontFamily: "PoppinsBold", fontSize: 27, color: "#0F172A" },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  location: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#64748B", marginLeft: 4 },
  notificationButton: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center", justifyContent: "center" },
  notificationDot: { position: "absolute", top: 9, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: "#EF4444", borderWidth: 1.5, borderColor: "#FFFFFF" }, 
  impactCard: { backgroundColor: "#064E3B", borderRadius: 23, padding: 19, marginBottom: 16, overflow: "hidden" },
  impactTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  impactContent: { flex: 1, paddingRight: 10 },
  impactSmall: { fontFamily: "PoppinsMedium", fontSize: 9, letterSpacing: 1.1, color: "#6EE7B7", marginBottom: 5 },
  impactTitle: { fontFamily: "PoppinsBold", fontSize: 19, lineHeight: 26, color: "#FFFFFF" },
  impactDescription: { fontFamily: "PoppinsRegular", fontSize: 9.5, lineHeight: 14, color: "#A7F3D0", marginTop: 5, maxWidth: 245 },
  impactIconBox: { width: 54, height: 54, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.10)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.10)" },
  impactStats: { flexDirection: "row", alignItems: "center", marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.13)" },
  impactStat: { flex: 1, alignItems: "center" },
  impactNumber: { fontFamily: "PoppinsBold", fontSize: 17, color: "#FFFFFF" },
  impactLabel: { fontFamily: "PoppinsRegular", fontSize: 8, color: "#A7F3D0", marginTop: 2, textAlign: "center" },
  impactDivider: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.15)" },
  statusCard: { minHeight: 72, backgroundColor: "#ECFDF5", borderRadius: 18, borderWidth: 1, borderColor: "#A7F3D0", padding: 12, flexDirection: "row", alignItems: "center" },
  statusIcon: { width: 45, height: 45, borderRadius: 14, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  statusContent: { flex: 1, marginLeft: 11 },
  statusTitle: { fontFamily: "PoppinsSemiBold", fontSize: 13, color: "#065F46" },
  statusText: { fontFamily: "PoppinsRegular", fontSize: 9, color: "#047857", marginTop: 2 },
  activeBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, backgroundColor: "#D1FAE5" },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#10B981", marginRight: 4 },
  activeText: { fontFamily: "PoppinsSemiBold", fontSize: 7.5, color: "#047857" },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 27, marginBottom: 13 },
  sectionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 16, color: "#0F172A" },
  sectionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 9.5, color: "#94A3B8", marginTop: 2 },
  viewAll: { fontFamily: "PoppinsSemiBold", fontSize: 10, color: "#059669", marginBottom: 2 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  statCard: { width: "48.2%", minHeight: 133, backgroundColor: "#FFFFFF", borderRadius: 19, padding: 15, marginBottom: 11, borderWidth: 1, borderColor: "#E2E8F0" },
  statIcon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center", marginBottom: 9 },
  greenIcon: { backgroundColor: "#ECFDF5" },
  blueIcon: { backgroundColor: "#EFF6FF" },
  purpleIcon: { backgroundColor: "#F5F3FF" },
  orangeIcon: { backgroundColor: "#FFF7ED" },
  statNumber: { fontFamily: "PoppinsBold", fontSize: 22, color: "#0F172A" },
  statLabel: { fontFamily: "PoppinsRegular", fontSize: 9.5, lineHeight: 13, color: "#64748B", marginTop: 2 },
  donationCard: { minHeight: 82, backgroundColor: "#FFFFFF", borderRadius: 18, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: "#E2E8F0", flexDirection: "row", alignItems: "center" },
  foodIcon: { width: 49, height: 49, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  donationContent: { flex: 1, marginLeft: 11, paddingRight: 7 },
  foodName: { fontFamily: "PoppinsSemiBold", fontSize: 12.5, color: "#0F172A" },
  donorName: { fontFamily: "PoppinsRegular", fontSize: 9.5, color: "#64748B", marginTop: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 7 },
  metaItem: { flexDirection: "row", alignItems: "center", marginRight: 13 },
  metaText: { fontFamily: "PoppinsRegular", fontSize: 8.5, color: "#64748B", marginLeft: 4 },
  quickRow: { flexDirection: "row", justifyContent: "space-between" },
  quickCard: { width: "48.2%", minHeight: 158, backgroundColor: "#FFFFFF", borderRadius: 19, padding: 15, borderWidth: 1, borderColor: "#E2E8F0", position: "relative" },
  quickIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  quickTitle: { fontFamily: "PoppinsSemiBold", fontSize: 12.5, lineHeight: 18, color: "#0F172A", paddingRight: 5 },
  quickText: { fontFamily: "PoppinsRegular", fontSize: 9, color: "#64748B", marginTop: 3 },
  quickArrow: { position: "absolute", right: 13, bottom: 13, width: 29, height: 29, borderRadius: 9, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center" },
  bottomSpace: { height: 30 },
});