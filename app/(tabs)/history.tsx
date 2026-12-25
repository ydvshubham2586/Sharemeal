import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ==========================================
// BACKEND API URL
// ==========================================
const API_URL = "http://172.16.24.252:5000/api";

// ==========================================
// COLORS (Premium Theme Sync)
// ==========================================
const GREEN = "#10B981";
const DARK_GREEN = "#064E3B";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const BG = "#F8FAFC";

// ==========================================
// TYPES (Matched with MongoDB)
// ==========================================
type Donation = {
  _id: string;
  donationNumber: string;
  foodType: string;
  quantity: string;
  pickupTime: string;
  status: string;
  assignedNgo?: { name: string } | null;
  createdAt: string;
};

export default function HistoryScreen() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filters = ["All", "pending", "accepted", "completed"];

  // ==========================================
  // FETCH DATA FROM MONGODB
  // ==========================================
  const fetchMyDonations = async () => {
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      if (!token) return;

      const response = await fetch(`${API_URL}/donations/my`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        // Backend returned data
        const fetchedDonations = data.data || data.donations || data || [];
        setDonations(fetchedDonations);
      } else {
        console.log("Failed to fetch donations:", data.message);
      }
    } catch (error) {
      console.log("Error fetching history:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMyDonations();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMyDonations();
  };

  // ==========================================
  // DYNAMIC CALCULATIONS (Zero State Logic)
  // ==========================================
  const totalDonations = donations.length;
  let totalMeals = 0;
  let totalKg = 0;

  donations.forEach((d) => {
    // Extract numbers from quantity string (e.g. "20 meals" -> 20)
    const num = parseInt(d.quantity.replace(/[^0-9]/g, "")) || 0;
    if (d.quantity.toLowerCase().includes("kg")) {
      totalKg += num;
    } else {
      totalMeals += num; // assume meals if kg is not mentioned
    }
  });

  // ==========================================
  // FILTER & SEARCH LOGIC
  // ==========================================
  const filteredDonations = useMemo(() => {
    return donations.filter((item) => {
      const matchesFilter = selectedFilter === "All" || item.status.toLowerCase() === selectedFilter.toLowerCase();

      const searchText = search.toLowerCase();
      const matchesSearch =
        item.foodType.toLowerCase().includes(searchText) ||
        (item.assignedNgo?.name || "Pending").toLowerCase().includes(searchText) ||
        (item.donationNumber || "").toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [selectedFilter, search, donations]);

  // ==========================================
  // UI - LOADING
  // ==========================================
  if (loading) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={GREEN} />
        <Text style={{ marginTop: 10, fontFamily: "PoppinsMedium", color: MUTED }}>Loading your impact...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[GREEN]} />}
      >
        {/* ==============================
            HEADER
        ============================== */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>YOUR CONTRIBUTION</Text>
          <Text style={styles.title}>Donation History</Text>
          <Text style={styles.subtitle}>Every donation tells a story of impact.</Text>
        </View>

        {/* ==============================
            IMPACT STATS (Dynamic)
        ============================== */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>🍱</Text>
            </View>
            <Text style={styles.statNumber}>{totalDonations}</Text>
            <Text style={styles.statLabel}>Donations</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>❤️</Text>
            </View>
            <Text style={styles.statNumber}>{totalMeals}</Text>
            <Text style={styles.statLabel}>Meals Shared</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <Text style={styles.statEmoji}>♻️</Text>
            </View>
            <Text style={styles.statNumber}>{totalKg} kg</Text>
            <Text style={styles.statLabel}>Food Rescued</Text>
          </View>
        </View>

        {/* ==============================
            SEARCH
        ============================== */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔎</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search donations..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={styles.clearText}>×</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ==============================
            FILTERS
        ============================== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {filters.map((filter) => {
            const selected = selectedFilter === filter;
            // Capitalize first letter for UI
            const displayFilter = filter.charAt(0).toUpperCase() + filter.slice(1);
            return (
              <TouchableOpacity
                key={filter}
                activeOpacity={0.8}
                onPress={() => setSelectedFilter(filter)}
                style={[styles.filterButton, selected && styles.filterButtonSelected]}
              >
                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                  {displayFilter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ==============================
            SECTION HEADER
        ============================== */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Donations</Text>
          <Text style={styles.resultText}>{filteredDonations.length} found</Text>
        </View>

        {/* ==============================
            DONATIONS LIST
        ============================== */}
        {filteredDonations.length > 0 ? (
          filteredDonations.map((item) => <DonationCard key={item._id} donation={item} />)
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyEmoji}>{totalDonations === 0 ? "🌱" : "🔍"}</Text>
            </View>
            <Text style={styles.emptyTitle}>
              {totalDonations === 0 ? "Zero Donations Yet" : "No donations found"}
            </Text>
            <Text style={styles.emptyText}>
              {totalDonations === 0 
                ? "Start your journey of sharing food today! Make your first donation." 
                : "Try changing your search or filter."}
            </Text>
          </View>
        )}

        {/* ==============================
            IMPACT MESSAGE
        ============================== */}
        <View style={styles.impactBanner}>
          <View style={styles.impactIcon}>
            <Text style={styles.impactEmoji}>🌟</Text>
          </View>
          <View style={styles.impactContent}>
            <Text style={styles.impactTitle}>Keep sharing, keep helping</Text>
            <Text style={styles.impactText}>
              Your next donation could help someone enjoy their next meal.
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

// ==========================================
// DONATION CARD COMPONENT
// ==========================================
function DonationCard({ donation }: { donation: Donation }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return { badge: styles.completedBadge, text: styles.completedText, label: "Completed" };
      case "accepted":
        return { badge: styles.upcomingBadge, text: styles.upcomingText, label: "Accepted by NGO" };
      case "pending":
      default:
        return { badge: styles.processingBadge, text: styles.processingText, label: "Looking for NGO" };
    }
  };

  const getFoodIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes("bakery")) return "🥐";
    if (t.includes("fruit") || t.includes("veg")) return "🍎";
    if (t.includes("grocer")) return "🛒";
    if (t.includes("pack")) return "🥡";
    return "🍱"; // Cooked food default
  };

  const statusConfig = getStatusStyles(donation.status);

  // Added logic to handle card clicks
  const handleCardPress = () => {
    Alert.alert(
      "Donation Status",
      `ID: ${donation.donationNumber}\nFood: ${donation.foodType}\nNGO: ${donation.assignedNgo?.name || "Not assigned yet"}\nStatus: ${statusConfig.label}\n\nFull tracking screen will be added in the next update.`,
      [{ text: "Close", style: "cancel" }]
    );
  };

  // Format Date (e.g. 2026-09-01T16:10:52.330Z -> 01 Sep 2026)
  const formattedDate = new Date(donation.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  });

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={styles.donationCard}
      onPress={handleCardPress}
    >
      {/* TOP */}
      <View style={styles.cardTop}>
        <View style={styles.foodIcon}>
          <Text style={styles.foodEmoji}>{getFoodIcon(donation.foodType)}</Text>
        </View>

        <View style={styles.foodInfo}>
          <Text style={styles.foodName}>{donation.foodType}</Text>
          <Text style={styles.donationId}>{donation.donationNumber || donation._id.substring(0, 8)}</Text>
        </View>

        <View style={statusConfig.badge}>
          <Text style={statusConfig.text}>{statusConfig.label}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* DETAILS */}
      <View style={styles.detailGrid}>
        <View style={styles.detailItem}>
          <Text style={styles.detailIcon}>📦</Text>
          <View>
            <Text style={styles.detailLabel}>Quantity</Text>
            <Text style={styles.detailValue}>{donation.quantity}</Text>
          </View>
        </View>

        <View style={styles.detailItem}>
          <Text style={styles.detailIcon}>🕒</Text>
          <View>
            <Text style={styles.detailLabel}>Pickup Ready</Text>
            <Text style={styles.detailValue}>{donation.pickupTime}</Text>
          </View>
        </View>
      </View>

      {/* NGO & DATE */}
      <View style={styles.ngoRow}>
        <View style={styles.ngoSmallIcon}>
          <Text style={{ fontSize: 16 }}>🏢</Text>
        </View>
        <View style={styles.ngoContent}>
          <Text style={styles.ngoLabel}>Assigned NGO</Text>
          <Text style={styles.ngoName}>{donation.assignedNgo?.name || "Pending Match..."}</Text>
        </View>
        <View style={styles.dateContent}>
          <Text style={styles.ngoLabel}>Date</Text>
          <Text style={styles.dateText}>{formattedDate}</Text>
        </View>
      </View>

      {/* DETAILS BUTTON */}
      <View style={styles.detailsButton}>
        <Text style={styles.detailsText}>View Donation Details</Text>
        <Text style={styles.detailsArrow}>→</Text>
      </View>
    </TouchableOpacity>
  );
}

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scroll: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 100 },
  header: { marginBottom: 20 },
  eyebrow: { fontFamily: "PoppinsSemiBold", fontSize: 11, letterSpacing: 1.2, color: GREEN },
  title: { fontFamily: "PoppinsBold", fontSize: 29, lineHeight: 37, color: TEXT, marginTop: 2 },
  subtitle: { fontFamily: "PoppinsRegular", fontSize: 12, color: MUTED, marginTop: 4 },
  statsCard: { backgroundColor: DARK_GREEN, borderRadius: 22, paddingVertical: 17, paddingHorizontal: 7, flexDirection: "row", alignItems: "center", marginBottom: 20, shadowColor: DARK_GREEN, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  statItem: { flex: 1, alignItems: "center" },
  statIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center", marginBottom: 5 },
  statEmoji: { fontSize: 18 },
  statNumber: { fontFamily: "PoppinsBold", fontSize: 16, color: "#FFFFFF" },
  statLabel: { fontFamily: "PoppinsRegular", fontSize: 8.5, color: "#A7F3D0", marginTop: 1, textAlign: "center" },
  statDivider: { width: 1, height: 58, backgroundColor: "rgba(255,255,255,0.18)" },
  searchBox: { height: 52, borderRadius: 15, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, marginBottom: 13 },
  searchIcon: { fontSize: 16, marginRight: 9 },
  searchInput: { flex: 1, fontFamily: "PoppinsMedium", fontSize: 12, color: TEXT },
  clearText: { fontSize: 25, color: "#94A3B8" },
  filterContainer: { paddingBottom: 22, gap: 8 },
  filterButton: { height: 38, paddingHorizontal: 15, borderRadius: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER, alignItems: "center", justifyContent: "center" },
  filterButtonSelected: { backgroundColor: GREEN, borderColor: GREEN },
  filterText: { fontFamily: "PoppinsMedium", fontSize: 11, color: MUTED },
  filterTextSelected: { color: "#FFFFFF" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 11 },
  sectionTitle: { fontFamily: "PoppinsBold", fontSize: 18, color: TEXT },
  resultText: { fontFamily: "PoppinsMedium", fontSize: 10, color: MUTED },
  donationCard: { backgroundColor: "#FFFFFF", borderRadius: 21, borderWidth: 1, borderColor: BORDER, padding: 16, marginBottom: 14, shadowColor: "#0F172A", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  cardTop: { flexDirection: "row", alignItems: "center" },
  foodIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: "#FFF7ED", alignItems: "center", justifyContent: "center", marginRight: 11 },
  foodEmoji: { fontSize: 25 },
  foodInfo: { flex: 1 },
  foodName: { fontFamily: "PoppinsBold", fontSize: 14, color: TEXT },
  donationId: { fontFamily: "PoppinsRegular", fontSize: 9.5, color: MUTED, marginTop: 2 },
  completedBadge: { backgroundColor: "#ECFDF5", borderRadius: 9, paddingHorizontal: 8, paddingVertical: 6 },
  upcomingBadge: { backgroundColor: "#FFF7ED", borderRadius: 9, paddingHorizontal: 8, paddingVertical: 6 },
  processingBadge: { backgroundColor: "#EFF6FF", borderRadius: 9, paddingHorizontal: 8, paddingVertical: 6 },
  completedText: { fontFamily: "PoppinsSemiBold", fontSize: 9, color: "#059669" },
  upcomingText: { fontFamily: "PoppinsSemiBold", fontSize: 9, color: "#C2410C" },
  processingText: { fontFamily: "PoppinsSemiBold", fontSize: 9, color: "#2563EB" },
  divider: { height: 1, backgroundColor: "#F1F5F9", marginVertical: 14 },
  detailGrid: { flexDirection: "row", marginBottom: 15 },
  detailItem: { flexDirection: "row", alignItems: "center", width: "50%" },
  detailIcon: { fontSize: 17, marginRight: 8 },
  detailLabel: { fontFamily: "PoppinsRegular", fontSize: 9, color: MUTED },
  detailValue: { fontFamily: "PoppinsBold", fontSize: 11, color: "#334155", marginTop: 1 },
  ngoRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  ngoSmallIcon: { width: 37, height: 37, borderRadius: 11, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center", marginRight: 8 },
  ngoContent: { flex: 1 },
  ngoLabel: { fontFamily: "PoppinsRegular", fontSize: 8.5, color: MUTED },
  ngoName: { fontFamily: "PoppinsSemiBold", fontSize: 11, color: "#334155", marginTop: 1 },
  dateContent: { maxWidth: 105, alignItems: "flex-end" },
  dateText: { fontFamily: "PoppinsSemiBold", fontSize: 9.5, color: MUTED, marginTop: 1, textAlign: "right" },
  detailsButton: { height: 40, borderRadius: 12, backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: BORDER, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  detailsText: { fontFamily: "PoppinsSemiBold", fontSize: 10.5, color: "#059669" },
  detailsArrow: { fontSize: 17, color: GREEN, marginLeft: 7 },
  emptyCard: { backgroundColor: "#FFFFFF", borderRadius: 21, borderWidth: 1, borderColor: BORDER, paddingVertical: 35, alignItems: "center", marginBottom: 18 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center" },
  emptyEmoji: { fontSize: 24 },
  emptyTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: "#334155", marginTop: 11 },
  emptyText: { fontFamily: "PoppinsRegular", fontSize: 11, color: MUTED, marginTop: 3, textAlign: 'center', paddingHorizontal: 20 },
  impactBanner: { backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#A7F3D0", borderRadius: 20, padding: 15, flexDirection: "row", alignItems: "center", marginTop: 5 },
  impactIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", marginRight: 11 },
  impactEmoji: { fontSize: 20 },
  impactContent: { flex: 1 },
  impactTitle: { fontFamily: "PoppinsBold", fontSize: 13, color: "#065F46" },
  impactText: { fontFamily: "PoppinsRegular", fontSize: 10, lineHeight: 15, color: "#059669", marginTop: 3 },
  bottomSpace: { height: 20 },
});