import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock3,
  HeartHandshake,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  Utensils,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ✅ FIXED: Hardcoded IP hatakar central API_BASE_URL use kiya
// Note: Agar ye file subfolder (jaise app/(donor)/) mein hai, toh "../constants/api" ko "../../constants/api" kar lena
import { API_BASE_URL } from "../constants/api";

// =====================================================
// COLORS
// =====================================================
const GREEN = "#10B981";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const BG = "#F8FAFC";

// =====================================================
// NGO TYPE
// =====================================================
type NGO = {
  _id?: string;
  id?: string;
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  distance?: number;
  capacity?: string;
  foodCapacity?: number;
  mealsPerDay?: number;
  meals?: string;
  description?: string;
  location?: string;
  matchScore?: number;
  bestMatch?: boolean;
  isVerified?: boolean;
  latitude?: number;
  longitude?: number;
};

// =====================================================
// HELPER: SAFELY GET AUTH TOKEN
// =====================================================
const getStoredToken = async (): Promise<string | null> => {
  const possibleKeys = [
    "sharemeal_token",
    "token",
    "userToken",
    "authToken",
    "accessToken",
  ];

  for (const key of possibleKeys) {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      const cleaned = raw.replace(/^"|"$/g, "").trim();
      if (cleaned && cleaned !== "null" && cleaned !== "undefined") {
        return cleaned;
      }
    }
  }
  return null;
};

// =====================================================
// HELPER: CALCULATE DISTANCE IN KM (IF GPS AVAILABLE)
// =====================================================
const calculateDistanceKm = (
  lat1?: number,
  lon1?: number,
  lat2?: number,
  lon2?: number
): number | undefined => {
  if (
    lat1 === undefined ||
    lon1 === undefined ||
    lat2 === undefined ||
    lon2 === undefined ||
    Number.isNaN(lat1) ||
    Number.isNaN(lon1) ||
    Number.isNaN(lat2) ||
    Number.isNaN(lon2)
  ) {
    return undefined;
  }

  const toRad = (val: number) => (val * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
};

// =====================================================
// HELPER: SAFE JSON FETCH
// =====================================================
const safeFetchJson = async (url: string, token: string | null) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, { method: "GET", headers });
  const rawText = await response.text();

  let data: any = {};
  try {
    data = JSON.parse(rawText);
  } catch {
    data = { success: false, message: "Invalid JSON response from server." };
  }

  return { ok: response.ok, status: response.status, data };
};

// =====================================================
// SCREEN COMPONENT
// =====================================================
export default function NgoMatchingScreen() {
  const {
    donationId,
    foodType,
    quantity,
    pickupTime,
    expiryTime,
    location,
    notes,
    latitude,
    longitude,
  } = useLocalSearchParams<{
    donationId?: string;
    foodType?: string;
    quantity?: string;
    pickupTime?: string;
    expiryTime?: string;
    location?: string;
    notes?: string;
    latitude?: string;
    longitude?: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [selectedNgo, setSelectedNgo] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchNGOs();
  }, []);

  // ===================================================
  // FETCH REAL NGOs FROM MONGODB (WITH AUTO FALLBACK)
  // ===================================================
  const fetchNGOs = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const token = await getStoredToken();
      let fetchedNgos: NGO[] = [];

      // 1. Pehle match-ngos try karein (agar donationId aur token dono hain)
      if (donationId && token) {
        const matchUrl = `${API_BASE_URL}/donations/${donationId}/match-ngos`;
        console.log("🔍 Trying match endpoint:", matchUrl);
        const matchRes = await safeFetchJson(matchUrl, token);

        if (matchRes.ok) {
          const list =
            matchRes.data?.ngos ||
            matchRes.data?.data ||
            (Array.isArray(matchRes.data) ? matchRes.data : []);
          if (Array.isArray(list) && list.length > 0) {
            fetchedNgos = list;
          }
        }
      }

      // 2. Fallback: Public /ngos endpoint (hamesha kaam karega)
      if (fetchedNgos.length === 0) {
        const allNgosUrl = `${API_BASE_URL}/ngos`;
        console.log("🔍 Fetching all NGOs from:", allNgosUrl);
        const allRes = await safeFetchJson(allNgosUrl, token);

        if (!allRes.ok) {
          throw new Error(
            allRes.data?.message || `Server error (${allRes.status})`
          );
        }

        const list =
          allRes.data?.ngos ||
          allRes.data?.data ||
          (Array.isArray(allRes.data) ? allRes.data : []);

        if (Array.isArray(list)) {
          fetchedNgos = list;
        }
      }

      // 3. Distance calculate & nearest-first sort (agar GPS coords available hain)
      const donorLat = latitude ? parseFloat(latitude) : undefined;
      const donorLng = longitude ? parseFloat(longitude) : undefined;

      const enrichedNgos = fetchedNgos
        .map((ngo) => ({
          ...ngo,
          distance:
            ngo.distance !== undefined
              ? ngo.distance
              : calculateDistanceKm(
                  donorLat,
                  donorLng,
                  ngo.latitude,
                  ngo.longitude
                ),
        }))
        .sort((a, b) => {
          if (a.distance !== undefined && b.distance !== undefined) {
            return a.distance - b.distance;
          }
          return 0;
        });

      console.log(`✅ Loaded ${enrichedNgos.length} NGOs`);

      if (enrichedNgos.length > 0) {
        setNgos(enrichedNgos);
        setSelectedNgo(enrichedNgos[0]._id || enrichedNgos[0].id || null);
      } else {
        setNgos([]);
      }
    } catch (error) {
      console.log("Fetch NGOs Error:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to load NGOs. Please check your Wi-Fi and backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  // ===================================================
  // CONFIRM NGO SELECTION
  // ===================================================
  const handleConfirm = () => {
    if (!selectedNgo) {
      Alert.alert("Select NGO", "Please select an NGO from the list first.");
      return;
    }

    const ngo = ngos.find((item) => (item._id || item.id) === selectedNgo);
    if (!ngo) return;

    router.push({
      pathname: "/pickup-confirmation",
      params: {
        donationId: donationId ?? "",
        foodType: foodType ?? "",
        quantity: quantity ?? "",
        pickupTime: pickupTime ?? "",
        expiryTime: expiryTime ?? "",
        location: location ?? "",
        notes: notes ?? "",
        latitude: latitude ?? "",
        longitude: longitude ?? "",
        ngoId: ngo._id || ngo.id || "",
        ngoName: ngo.name,
        ngoDistance: String(ngo.distance ?? "0"),
      },
    });
  };

  // ===================================================
  // UI - LOADING STATE
  // ===================================================
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loadingIcon}>
          <Search size={42} color={GREEN} strokeWidth={2} />
        </View>
        <Text style={styles.loadingTitle}>Finding the best NGO</Text>
        <Text style={styles.loadingSubtitle}>
          Scanning verified NGOs in your area based on live database data...
        </Text>
        <ActivityIndicator size="large" color={GREEN} style={styles.loader} />
        <View style={styles.loadingSteps}>
          <LoadingStep text="Connecting to MongoDB" done />
          <LoadingStep text="Scanning registered NGOs" done />
          <LoadingStep text="Finding the best match" active />
        </View>
      </View>
    );
  }

  // ===================================================
  // UI - MAIN SCREEN
  // ===================================================
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={21} color={TEXT} strokeWidth={2.2} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>SMART MATCHING</Text>
            <Text style={styles.title}>Choose an NGO</Text>
            <Text style={styles.subtitle}>
              Live verified NGOs registered on ShareMeal.
            </Text>
          </View>
        </View>

        {/* SUMMARY SECTION */}
        <View style={styles.sectionHeading}>
          <View style={styles.sectionNumber}>
            <Text style={styles.sectionNumberText}>01</Text>
          </View>
          <View>
            <Text style={styles.sectionTitle}>Your donation</Text>
            <Text style={styles.sectionSubtitle}>
              Information you're sharing
            </Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <SummaryRow
            icon={<Utensils size={20} color="#059669" strokeWidth={2} />}
            background="#ECFDF5"
            label="Food"
            value={foodType || "Food donation"}
          />
          <View style={styles.divider} />
          <SummaryRow
            icon={<Users size={20} color="#2563EB" strokeWidth={2} />}
            background="#EFF6FF"
            label="Quantity"
            value={quantity || "Not specified"}
          />
          <View style={styles.divider} />
          <SummaryRow
            icon={<Clock3 size={20} color="#EA580C" strokeWidth={2} />}
            background="#FFF7ED"
            label="Food expiry"
            value={expiryTime || "Not specified"}
          />
          <View style={styles.divider} />
          <SummaryRow
            icon={<MapPin size={20} color="#7C3AED" strokeWidth={2} />}
            background="#F5F3FF"
            label="Pickup"
            value={location || "Location not specified"}
          />
        </View>

        {/* NGO HEADING SECTION */}
        <View style={[styles.sectionHeading, { marginTop: 10 }]}>
          <View style={styles.sectionNumber}>
            <Text style={styles.sectionNumberText}>02</Text>
          </View>
          <View>
            <Text style={styles.sectionTitle}>Recommended NGOs</Text>
            <Text style={styles.sectionSubtitle}>
              Real verified organisations
            </Text>
          </View>
        </View>

        {/* ERROR MESSAGE */}
        {errorMessage ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Unable to find NGOs</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchNGOs}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* EMPTY STATE */}
        {!errorMessage && ngos.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <HeartHandshake size={30} color={GREEN} />
            </View>
            <Text style={styles.emptyTitle}>No NGO Found</Text>
            <Text style={styles.emptyText}>
              We couldn't find any verified NGOs in the database right now.
              Please try again later.
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchNGOs}>
              <Text style={styles.retryText}>Refresh List</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* NGO LIST */}
        {ngos.map((ngo, index) => {
          const ngoId = ngo._id || ngo.id || String(index);
          const selected = selectedNgo === ngoId;

          const capacityLabel =
            ngo.capacity ||
            (ngo.foodCapacity
              ? `${ngo.foodCapacity} meals capacity`
              : ngo.mealsPerDay
              ? `${ngo.mealsPerDay} meals/day`
              : "100+ meals");

          return (
            <TouchableOpacity
              key={ngoId}
              activeOpacity={0.85}
              style={[styles.ngoCard, selected && styles.ngoCardSelected]}
              onPress={() => setSelectedNgo(ngoId)}
            >
              <View style={styles.ngoTop}>
                <View
                  style={[
                    styles.ngoIcon,
                    {
                      backgroundColor:
                        index === 0
                          ? "#ECFDF5"
                          : index === 1
                          ? "#EFF6FF"
                          : "#F5F3FF",
                    },
                  ]}
                >
                  <HeartHandshake
                    size={23}
                    color={
                      index === 0
                        ? "#059669"
                        : index === 1
                        ? "#2563EB"
                        : "#7C3AED"
                    }
                    strokeWidth={2}
                  />
                </View>

                <View style={styles.ngoMain}>
                  <View style={styles.ngoNameRow}>
                    <Text style={styles.ngoName}>
                      {ngo.name || "ShareMeal NGO"}
                    </Text>
                    {index === 0 ? (
                      <View style={styles.bestMatchBadge}>
                        <Text style={styles.bestMatchText}>BEST MATCH</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.verifiedRow}>
                    <ShieldCheck size={13} color={GREEN} />
                    <Text style={styles.verifiedText}>
                      {ngo.isVerified === false
                        ? "Registered ShareMeal NGO"
                        : "Verified ShareMeal NGO"}
                    </Text>
                  </View>

                  <Text style={styles.ngoDescription} numberOfLines={2}>
                    {ngo.description ||
                      ngo.location ||
                      "Dedicated to distributing food to those in need."}
                  </Text>
                </View>

                <View
                  style={[
                    styles.selectCircle,
                    selected && styles.selectCircleSelected,
                  ]}
                >
                  {selected ? (
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  ) : null}
                </View>
              </View>

              <View style={styles.ngoDetails}>
                <View style={styles.ngoDetail}>
                  <MapPin size={15} color="#64748B" />
                  <Text style={styles.detailText}>
                    {ngo.distance !== undefined
                      ? `${ngo.distance} km`
                      : ngo.location || "Nearby"}
                  </Text>
                </View>
                <View style={styles.ngoDetail}>
                  <Users size={15} color="#64748B" />
                  <Text style={styles.detailText}>{capacityLabel}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* CONFIRM BUTTON */}
        {ngos.length > 0 ? (
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.confirmButton}
            onPress={handleConfirm}
          >
            <View style={styles.confirmContent}>
              <Text style={styles.confirmTitle}>Confirm NGO & Continue</Text>
              <Text style={styles.confirmSubtitle}>
                Schedule your food pickup
              </Text>
            </View>
            <View style={styles.confirmArrow}>
              <ChevronRight size={25} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        ) : null}

        <Text style={styles.bottomText}>
          ShareMeal • Sharing Food. Saving Lives.
        </Text>
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

// =====================================================
// REUSABLE COMPONENTS
// =====================================================
function LoadingStep({
  text,
  done,
  active,
}: {
  text: string;
  done?: boolean;
  active?: boolean;
}) {
  return (
    <View style={styles.loadingStep}>
      <View
        style={[
          styles.loadingStepIcon,
          done && styles.loadingStepDone,
          active && styles.loadingStepActive,
        ]}
      >
        {done ? (
          <Check size={12} color="#FFFFFF" strokeWidth={3} />
        ) : (
          <ActivityIndicator size="small" color={GREEN} />
        )}
      </View>
      <Text style={styles.loadingStepText}>{text}</Text>
    </View>
  );
}

function SummaryRow({
  icon,
  background,
  label,
  value,
}: {
  icon: React.ReactNode;
  background: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.summaryRow}>
      <View style={[styles.summaryIcon, { backgroundColor: background }]}>
        {icon}
      </View>
      <View style={styles.summaryContent}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text style={styles.summaryValue} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  );
}

// =====================================================
// STYLES
// =====================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 40 },

  // LOADING
  loadingContainer: {
    flex: 1,
    backgroundColor: BG,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
  },
  loadingIcon: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  loadingTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 22,
    color: TEXT,
    textAlign: "center",
  },
  loadingSubtitle: {
    fontFamily: "PoppinsMedium",
    fontSize: 11,
    lineHeight: 19,
    color: MUTED,
    textAlign: "center",
    marginTop: 7,
  },
  loader: { marginTop: 25 },
  loadingSteps: {
    width: "100%",
    marginTop: 28,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 16,
  },
  loadingStep: { minHeight: 48, flexDirection: "row", alignItems: "center" },
  loadingStepIcon: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  loadingStepDone: { backgroundColor: GREEN },
  loadingStepActive: { backgroundColor: "#ECFDF5" },
  loadingStepText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 11,
    color: "#334155",
  },

  // HEADER
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerText: { flex: 1 },
  eyebrow: {
    fontFamily: "PoppinsBold",
    fontSize: 10,
    letterSpacing: 1.3,
    color: GREEN,
  },
  title: { fontFamily: "PoppinsBold", fontSize: 28, color: TEXT, marginTop: 1 },
  subtitle: {
    fontFamily: "PoppinsMedium",
    fontSize: 11,
    color: MUTED,
    marginTop: 2,
  },

  // SECTIONS
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionNumber: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  sectionNumberText: {
    fontFamily: "PoppinsBold",
    fontSize: 11,
    color: GREEN,
  },
  sectionTitle: { fontFamily: "PoppinsBold", fontSize: 16, color: TEXT },
  sectionSubtitle: { fontFamily: "PoppinsMedium", fontSize: 10, color: MUTED },

  // SUMMARY
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  summaryRow: { minHeight: 70, flexDirection: "row", alignItems: "center" },
  summaryIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  summaryContent: { flex: 1 },
  summaryLabel: { fontFamily: "PoppinsSemiBold", fontSize: 10, color: MUTED },
  summaryValue: {
    fontFamily: "PoppinsBold",
    fontSize: 12,
    color: TEXT,
    marginTop: 2,
  },
  divider: { height: 1, backgroundColor: "#F1F5F9" },

  // NGO CARD
  ngoCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 21,
    padding: 14,
    marginBottom: 12,
  },
  ngoCardSelected: {
    borderColor: GREEN,
    borderWidth: 1.5,
    backgroundColor: "#F7FFFB",
  },
  ngoTop: { flexDirection: "row", alignItems: "flex-start" },
  ngoIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  ngoMain: { flex: 1, paddingRight: 5 },
  ngoNameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  ngoName: {
    fontFamily: "PoppinsBold",
    fontSize: 14,
    color: TEXT,
    flexShrink: 1,
  },
  bestMatchBadge: {
    backgroundColor: "#D1FAE5",
    borderRadius: 7,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginLeft: 6,
    marginTop: 2,
  },
  bestMatchText: {
    fontFamily: "PoppinsBold",
    fontSize: 8,
    letterSpacing: 0.4,
    color: "#047857",
  },
  verifiedRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  verifiedText: {
    fontFamily: "PoppinsBold",
    fontSize: 9,
    color: "#059669",
    marginLeft: 4,
  },
  ngoDescription: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    lineHeight: 16,
    color: MUTED,
    marginTop: 4,
  },
  selectCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },
  selectCircleSelected: { backgroundColor: GREEN, borderColor: GREEN },

  ngoDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    gap: 12,
  },
  ngoDetail: { flexDirection: "row", alignItems: "center", flex: 1 },
  detailText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 9.5,
    color: MUTED,
    marginLeft: 4,
  },

  // ERROR & EMPTY
  errorCard: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  errorTitle: { fontFamily: "PoppinsBold", fontSize: 14, color: "#991B1B" },
  errorText: {
    fontFamily: "PoppinsMedium",
    fontSize: 11,
    color: "#B91C1C",
    marginTop: 5,
  },
  retryButton: {
    alignSelf: "flex-start",
    backgroundColor: "#047857",
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 12,
  },
  retryText: { fontFamily: "PoppinsBold", fontSize: 11, color: "#FFFFFF" },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 15,
    color: TEXT,
    textAlign: "center",
  },
  emptyText: {
    fontFamily: "PoppinsMedium",
    fontSize: 11,
    color: MUTED,
    textAlign: "center",
    marginTop: 5,
  },

  // CONFIRM
  confirmButton: {
    minHeight: 72,
    borderRadius: 21,
    backgroundColor: GREEN,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 5,
  },
  confirmContent: { flex: 1 },
  confirmTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: "#FFFFFF" },
  confirmSubtitle: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: "#D1FAE5",
    marginTop: 2,
  },
  confirmArrow: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  // FOOTER
  bottomText: {
    textAlign: "center",
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 18,
  },
  bottomSpace: { height: 20 },
});
