import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import {
    CheckCircle2,
    Clock3,
    Filter,
    MapPin,
    Package,
    Search,
    ShoppingBag,
    Sparkles,
    Truck,
    Utensils,
    X,
} from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

/* =========================================================
   TYPES
========================================================= */

type Donation = {
  _id: string;
  foodItem: string; // ✅ FIXED: foodType se foodItem kar diya
  donor: { name: string; _id: string; location?: string };
  quantity: string;
  location: string;
  distance?: number;
  pickupTime: string;
  status: string;
};

type FilterType = "All" | "Urgent" | "Today" | "Flexible";

/* =========================================================
   MAIN SCREEN
========================================================= */

export default function NgoDonationsScreen(): React.JSX.Element {
  const [search, setSearch] = useState<string>("");
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("All");
  
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  /* =======================================================
     FETCH LIVE DONATIONS FROM BACKEND
  ======================================================= */
  
  const fetchPendingDonations = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("sharemeal_token");
      
      // ✅ FIXED: '/available' route use kiya jo humne backend mein banaya tha
      const response = await axios.get(`${BASE_URL}/api/donations/available`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setDonations(response.data.donations);
      }
    } catch (error) {
      console.log("Error fetching donations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingDonations();
  }, []);

  /* =======================================================
     FILTER DONATIONS
  ======================================================= */

  const filteredDonations = useMemo<Donation[]>(() => {
    const searchText = search.toLowerCase().trim();

    return donations.filter((item: Donation) => {
      const donorName = item.donor?.name || "Unknown Donor";
      const foodName = item.foodItem || ""; // ✅ FIXED
      
      const matchesSearch =
        foodName.toLowerCase().includes(searchText) ||
        donorName.toLowerCase().includes(searchText);

      return matchesSearch;
    });
  }, [search, donations]);

  /* =======================================================
     ACCEPT DONATION API CALL
  ======================================================= */

  const handleAccept = (donation: Donation): void => {
    Alert.alert(
      "Accept Donation",
      `Would you like to accept ${donation.quantity} meals from ${donation.donor?.name}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Accept",
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem("sharemeal_token");
              
              const response = await axios.put(
                `${BASE_URL}/api/donations/${donation._id}/accept`,
                {}, 
                { headers: { Authorization: `Bearer ${token}` } }
              );

              if (response.data.success) {
                Alert.alert("Success ✅", "Donation accepted successfully!");
                setDonations(prev => prev.filter(d => d._id !== donation._id));
              }
            } catch (error: any) {
              Alert.alert("Error", error.response?.data?.message || "Failed to accept donation.");
            }
          },
        },
      ]
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>NGO NETWORK</Text>
            <Text style={styles.title}>Available Donations</Text>
            <Text style={styles.subtitle}>Find food donations ready for pickup.</Text>
          </View>
          <View style={styles.headerIcon}>
            <Package size={23} color="#10B981" strokeWidth={2.2} />
          </View>
        </View>

        {/* SUMMARY */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Sparkles size={23} color="#6EE7B7" strokeWidth={2} />
          </View>
          <View style={styles.summaryContent}>
            <Text style={styles.summaryLabel}>DONATIONS NEAR YOU</Text>
            <Text style={styles.summaryTitle}>
              {loading ? "Loading..." : `${filteredDonations.length} opportunities available`}
            </Text>
            <Text style={styles.summaryText}>Accept food and help turn surplus into meals.</Text>
          </View>
          <View style={styles.summaryBadge}>
            <CheckCircle2 size={18} color="#6EE7B7" strokeWidth={2.2} />
          </View>
        </View>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Search size={19} color="#64748B" strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search donations or donors"
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity activeOpacity={0.8} onPress={() => setSearch("")} style={styles.clearButton}>
              <X size={17} color="#64748B" strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>

        {/* FILTER HEADER */}
        <View style={styles.filterHeader}>
          <View>
            <Text style={styles.sectionTitle}>Donations</Text>
            <Text style={styles.sectionSubtitle}>Food donations available near your NGO</Text>
          </View>
          <TouchableOpacity
            style={styles.filterButton}
            activeOpacity={0.8}
            onPress={() => Alert.alert("Filters", "Use the urgency filters below.")}
          >
            <Filter size={15} color="#047857" strokeWidth={2.3} />
            <Text style={styles.filterText}>Filter</Text>
          </TouchableOpacity>
        </View>

        {/* DONATION LIST */}
        {loading ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Fetching Donations...</Text>
          </View>
        ) : filteredDonations.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Package size={28} color="#10B981" strokeWidth={2} />
            </View>
            <Text style={styles.emptyTitle}>No donations found</Text>
            <Text style={styles.emptyText}>Try another search or check back later.</Text>
          </View>
        ) : (
          filteredDonations.map((donation: Donation) => (
            <TouchableOpacity
              key={donation._id}
              activeOpacity={0.95}
              onPress={() => handleAccept(donation)}
              style={styles.donationCard}
            >
              <View style={styles.cardTop}>
                <View style={styles.foodIcon}>
                  <Utensils size={23} color="#10B981" strokeWidth={2.2} />
                </View>
                <View style={styles.foodInfo}>
                  {/* ✅ FIXED: foodType ki jagah foodItem use kiya */}
                  <Text style={styles.foodName}>{donation.foodItem || "Fresh Food"}</Text> 
                  <View style={styles.donorRow}>
                    <ShoppingBag size={13} color="#64748B" strokeWidth={2} />
                    <Text style={styles.donorName}>{donation.donor?.name || "Unknown Donor"}</Text>
                  </View>
                </View>
                <UrgencyBadge urgency="Today" />
              </View>

              <View style={styles.detailsBox}>
                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <Package size={16} color="#10B981" strokeWidth={2} />
                  </View>
                  <View>
                    <Text style={styles.detailLabel}>QUANTITY</Text>
                    <Text style={styles.detailValue}>{donation.quantity} Meals</Text>
                  </View>
                </View>
                <View style={styles.verticalLine} />
                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <MapPin size={16} color="#10B981" strokeWidth={2} />
                  </View>
                  <View>
                    <Text style={styles.detailLabel}>LOCATION</Text>
                    <Text style={styles.detailValue} numberOfLines={1}>
                      {donation.donor?.location || "Not Provided"}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.pickupRow}>
                <View style={styles.pickupIcon}>
                  <Clock3 size={15} color="#047857" strokeWidth={2.2} />
                </View>
                <Text style={styles.pickupText}>Pickup: {donation.pickupTime || "Anytime today"}</Text>
              </View>

              <View style={styles.acceptButton}>
                <CheckCircle2 size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.acceptButtonText}>Accept Donation</Text>
                <Truck size={17} color="#FFFFFF" strokeWidth={2} />
              </View>
            </TouchableOpacity>
          ))
        )}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

function UrgencyBadge({ urgency }: { urgency: string }): React.JSX.Element {
  const isUrgent = urgency === "Urgent";
  return (
    <View style={[styles.urgencyBadge, isUrgent ? styles.urgentBadge : styles.normalBadge]}>
      <View style={[styles.urgencyDot, isUrgent ? styles.urgentDot : styles.normalDot]} />
      <Text style={[styles.urgencyText, isUrgent ? styles.urgentText : styles.normalText]}>
        {urgency}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 105 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  headerText: { flex: 1 },
  eyebrow: { fontFamily: "PoppinsMedium", fontSize: 10, letterSpacing: 1.3, color: "#10B981", marginBottom: 3 },
  title: { fontFamily: "PoppinsBold", fontSize: 27, lineHeight: 35, color: "#0F172A" },
  subtitle: { fontFamily: "PoppinsRegular", fontSize: 10.5, lineHeight: 16, color: "#64748B", marginTop: 2 },
  headerIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  summaryCard: { backgroundColor: "#064E3B", borderRadius: 23, padding: 17, flexDirection: "row", alignItems: "center", marginBottom: 20 },
  summaryIcon: { width: 47, height: 47, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.11)", alignItems: "center", justifyContent: "center", marginRight: 12 },
  summaryContent: { flex: 1 },
  summaryLabel: { fontFamily: "PoppinsMedium", fontSize: 8.5, letterSpacing: 1, color: "#6EE7B7" },
  summaryTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: "#FFFFFF", marginTop: 2 },
  summaryText: { fontFamily: "PoppinsRegular", fontSize: 9, lineHeight: 13, color: "#A7F3D0", marginTop: 2 },
  summaryBadge: { width: 35, height: 35, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center", marginLeft: 8 },
  searchBox: { height: 52, backgroundColor: "#FFFFFF", borderRadius: 15, borderWidth: 1, borderColor: "#E2E8F0", flexDirection: "row", alignItems: "center", paddingHorizontal: 14, marginBottom: 22 },
  searchInput: { flex: 1, fontFamily: "PoppinsRegular", fontSize: 11, color: "#0F172A", marginLeft: 9, paddingVertical: 0 },
  clearButton: { width: 28, height: 28, borderRadius: 9, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center" },
  filterHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  sectionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 17, color: "#0F172A" },
  sectionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 9.5, color: "#94A3B8", marginTop: 2 },
  filterButton: { height: 34, paddingHorizontal: 11, borderRadius: 10, backgroundColor: "#ECFDF5", flexDirection: "row", alignItems: "center", gap: 5 },
  filterText: { fontFamily: "PoppinsMedium", fontSize: 9.5, color: "#047857" },
  donationCard: { backgroundColor: "#FFFFFF", borderRadius: 21, borderWidth: 1, borderColor: "#E2E8F0", padding: 15, marginBottom: 13, shadowColor: "#0F172A", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 10, elevation: 2 },
  cardTop: { flexDirection: "row", alignItems: "center" },
  foodIcon: { width: 50, height: 50, borderRadius: 15, backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5", alignItems: "center", justifyContent: "center" },
  foodInfo: { flex: 1, marginLeft: 12 },
  foodName: { fontFamily: "PoppinsSemiBold", fontSize: 14, color: "#0F172A" },
  donorRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  donorName: { fontFamily: "PoppinsRegular", fontSize: 9.5, color: "#64748B", marginLeft: 5 },
  urgencyBadge: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 9, flexDirection: "row", alignItems: "center", marginLeft: 5 },
  urgentBadge: { backgroundColor: "#FEF2F2" },
  normalBadge: { backgroundColor: "#ECFDF5" },
  urgencyDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  urgentDot: { backgroundColor: "#EF4444" },
  normalDot: { backgroundColor: "#10B981" },
  urgencyText: { fontFamily: "PoppinsMedium", fontSize: 8 },
  urgentText: { color: "#DC2626" },
  normalText: { color: "#047857" },
  detailsBox: { marginTop: 15, padding: 12, borderRadius: 14, backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#F1F5F9", flexDirection: "row", alignItems: "center" },
  detailItem: { flex: 1, flexDirection: "row", alignItems: "center" },
  detailIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 8 },
  detailLabel: { fontFamily: "PoppinsMedium", fontSize: 7, letterSpacing: 0.7, color: "#94A3B8" },
  detailValue: { fontFamily: "PoppinsSemiBold", fontSize: 10.5, color: "#334155", marginTop: 1 },
  verticalLine: { width: 1, height: 31, backgroundColor: "#E2E8F0", marginHorizontal: 5 },
  pickupRow: { flexDirection: "row", alignItems: "center", marginTop: 12, paddingHorizontal: 2 },
  pickupIcon: { width: 27, height: 27, borderRadius: 9, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 7 },
  pickupText: { fontFamily: "PoppinsMedium", fontSize: 9.5, color: "#047857" },
  acceptButton: { height: 48, borderRadius: 13, backgroundColor: "#10B981", flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 14, gap: 8, shadowColor: "#10B981", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 7, elevation: 3 },
  acceptButtonText: { fontFamily: "PoppinsSemiBold", fontSize: 12, color: "#FFFFFF" },
  emptyCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0", padding: 30, alignItems: "center", marginTop: 5 },
  emptyIcon: { width: 60, height: 60, borderRadius: 20, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginBottom: 13 },
  emptyTitle: { fontFamily: "PoppinsSemiBold", fontSize: 15, color: "#0F172A" },
  emptyText: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#64748B", marginTop: 4 },
  bottomSpace: { height: 25 },
});