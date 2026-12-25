import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect } from "expo-router"; // ✅ Tab refresh ke liye
import {
    CheckCircle2,
    Clock3,
    MapPin,
    Package,
    Phone,
    Route,
    Search,
    Sparkles,
    Truck,
    UserRound,
    X,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
    Alert,
    Linking,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// ✅ APNA LAPTOP KA IPv4 ADDRESS YAHAN DAALEIN (Jo pichli file mein tha)
const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com"; 

type PickupStatus = "Pending" | "In Progress" | "Completed";

type Pickup = {
  id: string;
  food: string;
  donor: string;
  quantity: string;
  location: string;
  distance: string;
  pickupTime: string;
  status: PickupStatus;
  phone: string;
};

export default function NgoPickupsScreen() {
  const [search, setSearch] = useState<string>("");
  const [selectedFilter, setSelectedFilter] = useState<PickupStatus | "All">("All");

  // ✅ Ab initialPickups ki jagah khali array [] se start hoga
  const [pickupList, setPickupList] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(true);

  // =======================================================
  // ✅ LIVE API FETCH LOGIC
  // =======================================================
  useFocusEffect(
    useCallback(() => {
      const fetchMyPickups = async () => {
        try {
          setLoading(true);
          const token = await AsyncStorage.getItem("sharemeal_token");
          
          const response = await axios.get(`${BASE_URL}/api/donations/ngo/my-pickups`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (response.data.success) {
            // Backend data ko aapke UI wale format mein map kar rahe hain
            const mappedData: Pickup[] = response.data.donations.map((d: any) => {
              // Status mapping
              let uiStatus: PickupStatus = "Pending";
              if (d.status === "accepted") uiStatus = "Pending";
              else if (d.pickupStatus === "in_progress") uiStatus = "In Progress";
              else if (d.status === "completed") uiStatus = "Completed";

              return {
                id: d._id,
                food: d.foodType,
                donor: d.donor?.name || "Unknown Donor",
                quantity: d.quantity,
                location: d.location || "Location not provided",
                distance: "N/A", // Distance live calculate karne ke liye coordinates chahiye
                pickupTime: d.pickupTime,
                status: uiStatus,
                phone: d.donor?.phone || "",
              };
            });

            setPickupList(mappedData);
          }
        } catch (error) {
          console.log("Error fetching pickups:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchMyPickups();
    }, [])
  );

  const filteredPickups = useMemo(() => {
    return pickupList.filter((item) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        item.food.toLowerCase().includes(searchText) ||
        item.donor.toLowerCase().includes(searchText) ||
        item.location.toLowerCase().includes(searchText);

      const matchesFilter =
        selectedFilter === "All" || item.status === selectedFilter;

      return matchesSearch && matchesFilter;
    });
  }, [search, selectedFilter, pickupList]);

  // Handle Start Pickup (Abhi ke liye UI mein hi update hoga)
  const handleStartPickup = (pickup: Pickup) => {
    if (pickup.status === "Completed") {
      Alert.alert(
        "Pickup Completed",
        "This pickup has already been completed."
      );
      return;
    }

    if (pickup.status === "In Progress") {
      Alert.alert(
        "Pickup In Progress",
        `Continue pickup from ${pickup.donor}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Mark Completed",
            onPress: () => {
              setPickupList((current) =>
                current.map((item) =>
                  item.id === pickup.id ? { ...item, status: "Completed" } : item
                )
              );
              Alert.alert(
                "Pickup Completed ✅",
                "The pickup has been successfully completed."
              );
            },
          },
        ]
      );
      return;
    }

    Alert.alert(
      "Start Pickup",
      `Start pickup from ${pickup.donor}?\n\n${pickup.food}\n${pickup.quantity}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Start",
          onPress: () => {
            setPickupList((current) =>
              current.map((item) =>
                item.id === pickup.id ? { ...item, status: "In Progress" } : item
              )
            );
            Alert.alert(
              "Pickup Started 🚚",
              "This pickup is now marked as in progress."
            );
          },
        },
      ]
    );
  };

  const handleCall = async (phone: string) => {
    if (!phone) {
      Alert.alert("No Number", "Donor hasn't provided a phone number.");
      return;
    }
    const phoneNumber = `tel:${phone}`;
    try {
      const supported = await Linking.canOpenURL(phoneNumber);
      if (supported) {
        await Linking.openURL(phoneNumber);
      } else {
        Alert.alert("Unable to Call", `Please call ${phone}`);
      }
    } catch {
      Alert.alert("Unable to Call", `Please call ${phone}`);
    }
  };

  const handleLocation = (location: string) => {
    Alert.alert(
      "Pickup Location",
      `Your pickup location is:\n\n${location}`,
      [
        { text: "Close", style: "cancel" },
        {
          text: "Open Maps",
          onPress: async () => {
            const query = encodeURIComponent(location);
            const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
            try {
              await Linking.openURL(url);
            } catch {
              Alert.alert("Maps Error", "Unable to open Google Maps.");
            }
          },
        },
      ]
    );
  };

  const handlePickupDetails = (pickup: Pickup) => {
    Alert.alert(
      pickup.food,
      `Donor: ${pickup.donor}\nQuantity: ${pickup.quantity}\nLocation: ${pickup.location}\nDistance: ${pickup.distance}\nPickup: ${pickup.pickupTime}`,
      [
        { text: "Close", style: "cancel" },
        { text: "Contact Donor", onPress: () => handleCall(pickup.phone) },
      ]
    );
  };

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
            <Text style={styles.title}>My Pickups</Text>
            <Text style={styles.subtitle}>Track and manage your food pickups.</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.headerIcon}
            onPress={() =>
              Alert.alert(
                "Pickup Dashboard",
                `${pickupList.length} pickups are currently assigned to you.`
              )
            }
          >
            <Truck size={23} color="#10B981" strokeWidth={2.2} />
          </TouchableOpacity>
        </View>

        {/* SUMMARY */}
        <TouchableOpacity
          activeOpacity={0.92}
          style={styles.summaryCard}
          onPress={() => setSelectedFilter("All")}
        >
          <View style={styles.summaryIcon}>
            <Route size={23} color="#6EE7B7" strokeWidth={2} />
          </View>

          <View style={styles.summaryContent}>
            <Text style={styles.summaryLabel}>PICKUP OVERVIEW</Text>
            <Text style={styles.summaryTitle}>
              {loading ? "Loading..." : `${filteredPickups.length} pickups to manage`}
            </Text>
            <Text style={styles.summaryText}>
              Keep track of routes, donors and pickup schedules.
            </Text>
          </View>

          <View style={styles.summaryBadge}>
            <Truck size={18} color="#6EE7B7" strokeWidth={2.2} />
          </View>
        </TouchableOpacity>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Search size={19} color="#64748B" strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search pickups or donors"
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSearch("")}
            >
              <X size={17} color="#64748B" strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>

        {/* FILTER HEADER */}
        <View style={styles.filterHeader}>
          <View>
            <Text style={styles.sectionTitle}>Pickup Schedule</Text>
            <Text style={styles.sectionSubtitle}>Manage your active food collections</Text>
          </View>
        </View>

        {/* FILTER CHIPS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {["All", "Pending", "In Progress", "Completed"].map((filter) => {
            const active = selectedFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                activeOpacity={0.8}
                onPress={() => setSelectedFilter(filter as PickupStatus | "All")}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* PICKUP LIST */}
        {loading ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Loading Pickups...</Text>
          </View>
        ) : filteredPickups.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Truck size={28} color="#10B981" strokeWidth={2} />
            </View>
            <Text style={styles.emptyTitle}>No pickups found</Text>
            <Text style={styles.emptyText}>Try another search or filter.</Text>
          </View>
        ) : (
          filteredPickups.map((pickup) => (
            <TouchableOpacity
              key={pickup.id}
              activeOpacity={0.97}
              style={styles.pickupCard}
              onPress={() => handlePickupDetails(pickup)}
            >
              {/* CARD TOP */}
              <View style={styles.cardTop}>
                <View style={styles.foodIcon}>
                  <Package size={23} color="#10B981" strokeWidth={2.2} />
                </View>

                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>{pickup.food}</Text>
                  <View style={styles.donorRow}>
                    <UserRound size={13} color="#64748B" strokeWidth={2} />
                    <Text style={styles.donorName}>{pickup.donor}</Text>
                  </View>
                </View>

                <StatusBadge status={pickup.status} />
              </View>

              {/* DETAILS */}
              <View style={styles.detailsBox}>
                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <Package size={16} color="#10B981" strokeWidth={2} />
                  </View>
                  <View>
                    <Text style={styles.detailLabel}>QUANTITY</Text>
                    <Text style={styles.detailValue}>{pickup.quantity}</Text>
                  </View>
                </View>

                <View style={styles.verticalLine} />

                <View style={styles.detailItem}>
                  <View style={styles.detailIcon}>
                    <MapPin size={16} color="#10B981" strokeWidth={2} />
                  </View>
                  <View>
                    <Text style={styles.detailLabel}>DISTANCE</Text>
                    <Text style={styles.detailValue}>{pickup.distance}</Text>
                  </View>
                </View>
              </View>

              {/* LOCATION */}
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.locationRow}
                onPress={() => handleLocation(pickup.location)}
              >
                <View style={styles.locationIcon}>
                  <MapPin size={15} color="#047857" strokeWidth={2.2} />
                </View>
                <View style={styles.locationContent}>
                  <Text style={styles.locationLabel}>PICKUP LOCATION</Text>
                  <Text style={styles.locationText}>{pickup.location}</Text>
                </View>
                <Route size={17} color="#10B981" strokeWidth={2} />
              </TouchableOpacity>

              {/* TIME */}
              <View style={styles.timeRow}>
                <View style={styles.timeIcon}>
                  <Clock3 size={15} color="#047857" strokeWidth={2.2} />
                </View>
                <Text style={styles.timeText}>{pickup.pickupTime}</Text>
              </View>

              {/* ACTIONS */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.callButton}
                  onPress={() => handleCall(pickup.phone)}
                >
                  <Phone size={17} color="#047857" strokeWidth={2.2} />
                  <Text style={styles.callText}>Contact</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  style={[
                    styles.pickupButton,
                    pickup.status === "Completed" && styles.completedButton,
                  ]}
                  onPress={() => handleStartPickup(pickup)}
                >
                  {pickup.status === "Completed" ? (
                    <CheckCircle2 size={18} color="#FFFFFF" strokeWidth={2.3} />
                  ) : (
                    <Truck size={18} color="#FFFFFF" strokeWidth={2.2} />
                  )}
                  <Text style={styles.pickupButtonText}>
                    {pickup.status === "Completed"
                      ? "Completed"
                      : pickup.status === "In Progress"
                      ? "Continue Pickup"
                      : "Start Pickup"}
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}

        {/* SMART ROUTE INFO */}
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.infoCard}
          onPress={() =>
            Alert.alert(
              "Smart Pickup Routing",
              "Routes can be optimized using distance, urgency and pickup time."
            )
          }
        >
          <View style={styles.infoIcon}>
            <Sparkles size={19} color="#10B981" strokeWidth={2} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Smart pickup routing</Text>
            <Text style={styles.infoText}>
              Your pickup list can be optimized using distance, urgency and pickup time.
            </Text>
          </View>
          <Route size={18} color="#10B981" strokeWidth={2} />
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ status }: { status: PickupStatus }) {
  const isPending = status === "Pending";
  const isProgress = status === "In Progress";

  return (
    <View
      style={[
        styles.statusBadge,
        isPending
          ? styles.pendingBadge
          : isProgress
          ? styles.progressBadge
          : styles.completedBadge,
      ]}
    >
      <View
        style={[
          styles.statusDot,
          isPending
            ? styles.pendingDot
            : isProgress
            ? styles.progressDot
            : styles.completedDot,
        ]}
      />
      <Text
        style={[
          styles.statusText,
          isPending
            ? styles.pendingText
            : isProgress
            ? styles.progressText
            : styles.completedText,
        ]}
      >
        {status}
      </Text>
    </View>
  );
}

/* =========================================================
   STYLES
========================================================= */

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
  filters: { paddingBottom: 15 },
  filterChip: { paddingHorizontal: 16, height: 34, borderRadius: 11, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center", justifyContent: "center", marginRight: 8 },
  filterChipActive: { backgroundColor: "#10B981", borderColor: "#10B981" },
  filterChipText: { fontFamily: "PoppinsMedium", fontSize: 10, color: "#64748B" },
  filterChipTextActive: { color: "#FFFFFF" },
  pickupCard: { backgroundColor: "#FFFFFF", borderRadius: 21, borderWidth: 1, borderColor: "#E2E8F0", padding: 15, marginBottom: 13, shadowColor: "#0F172A", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 10, elevation: 2 },
  cardTop: { flexDirection: "row", alignItems: "center" },
  foodIcon: { width: 50, height: 50, borderRadius: 15, backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5", alignItems: "center", justifyContent: "center" },
  foodInfo: { flex: 1, marginLeft: 12 },
  foodName: { fontFamily: "PoppinsSemiBold", fontSize: 14, color: "#0F172A" },
  donorRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  donorName: { fontFamily: "PoppinsRegular", fontSize: 9.5, color: "#64748B", marginLeft: 5 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 9, flexDirection: "row", alignItems: "center", marginLeft: 5 },
  pendingBadge: { backgroundColor: "#FFF7ED" },
  progressBadge: { backgroundColor: "#EFF6FF" },
  completedBadge: { backgroundColor: "#ECFDF5" },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  pendingDot: { backgroundColor: "#F97316" },
  progressDot: { backgroundColor: "#3B82F6" },
  completedDot: { backgroundColor: "#10B981" },
  statusText: { fontFamily: "PoppinsMedium", fontSize: 7.5 },
  pendingText: { color: "#EA580C" },
  progressText: { color: "#2563EB" },
  completedText: { color: "#047857" },
  detailsBox: { marginTop: 15, padding: 12, borderRadius: 14, backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#F1F5F9", flexDirection: "row", alignItems: "center" },
  detailItem: { flex: 1, flexDirection: "row", alignItems: "center" },
  detailIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 8 },
  detailLabel: { fontFamily: "PoppinsMedium", fontSize: 7, letterSpacing: 0.7, color: "#94A3B8" },
  detailValue: { fontFamily: "PoppinsSemiBold", fontSize: 10.5, color: "#334155", marginTop: 1 },
  verticalLine: { width: 1, height: 31, backgroundColor: "#E2E8F0", marginHorizontal: 5 },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  locationIcon: { width: 29, height: 29, borderRadius: 9, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 8 },
  locationContent: { flex: 1 },
  locationLabel: { fontFamily: "PoppinsMedium", fontSize: 7, letterSpacing: 0.7, color: "#94A3B8" },
  locationText: { fontFamily: "PoppinsMedium", fontSize: 10, color: "#334155", marginTop: 1 },
  timeRow: { flexDirection: "row", alignItems: "center", marginTop: 9, paddingHorizontal: 2 },
  timeIcon: { width: 27, height: 27, borderRadius: 9, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 7 },
  timeText: { fontFamily: "PoppinsMedium", fontSize: 9.5, color: "#047857" },
  actionRow: { flexDirection: "row", marginTop: 14, gap: 8 },
  callButton: { height: 47, width: "31%", borderRadius: 13, backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 5 },
  callText: { fontFamily: "PoppinsSemiBold", fontSize: 9.5, color: "#047857" },
  pickupButton: { flex: 1, height: 47, borderRadius: 13, backgroundColor: "#10B981", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, shadowColor: "#10B981", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 7, elevation: 3 },
  completedButton: { backgroundColor: "#047857" },
  pickupButtonText: { fontFamily: "PoppinsSemiBold", fontSize: 10.5, color: "#FFFFFF" },
  emptyCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0", padding: 30, alignItems: "center", marginTop: 5 },
  emptyIcon: { width: 60, height: 60, borderRadius: 20, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginBottom: 13 },
  emptyTitle: { fontFamily: "PoppinsSemiBold", fontSize: 15, color: "#0F172A" },
  emptyText: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#64748B", marginTop: 4 },
  infoCard: { backgroundColor: "#FFFFFF", borderRadius: 18, borderWidth: 1, borderColor: "#D1FAE5", padding: 14, flexDirection: "row", alignItems: "center", marginTop: 8 },
  infoIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 10 },
  infoContent: { flex: 1 },
  infoTitle: { fontFamily: "PoppinsSemiBold", fontSize: 11.5, color: "#0F172A" },
  infoText: { fontFamily: "PoppinsRegular", fontSize: 9, lineHeight: 13, color: "#64748B", marginTop: 2 },
  bottomSpace: { height: 25 },
});