import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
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

import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronRight,
  Clock3,
  HeartHandshake,
  MapPin,
  Navigation,
  ShieldCheck,
  Users,
  Utensils,
} from "lucide-react-native";

// ✅ FIXED: Central API URL use kiya (hardcoded purana IP hataya)
import { API_BASE_URL } from "../constants/api";

// =====================================================
// COLORS
// =====================================================
const GREEN = "#10B981";
const DARK_GREEN = "#065F46";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const BG = "#F8FAFC";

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
// MAIN SCREEN
// =====================================================
export default function PickupConfirmationScreen() {
  const params = useLocalSearchParams<{
    donationId?: string;
    foodType?: string;
    quantity?: string;
    pickupTime?: string;
    expiryTime?: string;
    location?: string;
    notes?: string;
    latitude?: string;
    longitude?: string;
    ngoId?: string;
    ngoName?: string;
    ngoDistance?: string;
    ngoMatch?: string;
  }>();

  // ===================================================
  // DONATION DATA
  // ===================================================
  const donationId = params.donationId || "";
  const foodType = params.foodType || "Cooked Food";
  const quantity = params.quantity || "15 meals";
  const pickupTime = params.pickupTime || "Today, 7:00 PM";
  const expiryTime = params.expiryTime || "Today, 9:00 PM";
  const location = params.location || "Pickup location";
  const notes = params.notes || "";
  const latitude = params.latitude || "";
  const longitude = params.longitude || "";
  const ngoId = params.ngoId || "";
  const ngoName = params.ngoName || "Helping Hands Foundation";
  const ngoDistance = params.ngoDistance || "1.8 km";
  const ngoMatch = params.ngoMatch || "96% match";

  const [confirming, setConfirming] = useState(false);

  // ===================================================
  // CONFIRM DONATION
  // ===================================================
  const handleConfirm = async () => {
    if (confirming) return;

    try {
      setConfirming(true);

      const token = await getStoredToken();

      if (!token) {
        setConfirming(false);
        Alert.alert(
          "Login Required",
          "Your login session has expired. Please login again.",
          [{ text: "Login", onPress: () => router.replace("/login") }]
        );
        return;
      }

      // Note: Donation DonateScreen par already MongoDB mein save ho chuka hai.
      // Agar donationId aaya hai toh backend par selected NGO assign karne ki koshish karega.
      let finalDonationNumber =
        "SM-" +
        new Date().getFullYear() +
        "-" +
        Math.floor(10000 + Math.random() * 90000);

      if (donationId && ngoId) {
        try {
          const response = await fetch(
            `${API_BASE_URL}/donations/${donationId}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ ngo: ngoId, ngoId }),
            }
          );

          const rawText = await response.text();
          if (response.ok && rawText) {
            const parsed = JSON.parse(rawText);
            if (parsed?.donation?.donationNumber) {
              finalDonationNumber = parsed.donation.donationNumber;
            }
          }
        } catch (err) {
          console.log("Optional NGO update skipped:", err);
        }
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      router.replace({
        pathname: "/donation-success",
        params: {
          donationId,
          donationNumber: finalDonationNumber,
          foodType,
          quantity,
          pickupTime,
          expiryTime,
          location,
          notes,
          latitude,
          longitude,
          ngoId,
          ngoName,
          ngoDistance,
          ngoMatch,
        },
      });
    } catch (error) {
      let message = "Something went wrong while confirming your donation.";
      if (error instanceof TypeError)
        message = "Unable to connect to server. Check API URL.";
      else if (error instanceof Error && error.message) message = error.message;

      Alert.alert("Donation Failed", message);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.backButton}
            onPress={() => router.back()}
            disabled={confirming}
          >
            <ArrowLeft size={22} color={TEXT} strokeWidth={2.2} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>FINAL STEP</Text>
            <Text style={styles.title}>Confirm Pickup</Text>
            <Text style={styles.subtitle}>
              Review your donation details before confirming the pickup.
            </Text>
          </View>
        </View>

        {/* MATCHED NGO BANNER */}
        <View style={styles.confirmBanner}>
          <View style={styles.confirmIcon}>
            <Check size={25} color="#FFFFFF" strokeWidth={3} />
          </View>
          <View style={styles.confirmBannerContent}>
            <Text style={styles.confirmBannerTitle}>
              NGO successfully matched
            </Text>
            <Text style={styles.confirmBannerText}>
              We found a nearby verified NGO for your donation.
            </Text>
          </View>
        </View>

        {/* NGO PARTNER */}
        <Text style={styles.sectionTitle}>Selected Pickup Partner</Text>
        <View style={styles.ngoCard}>
          <View style={styles.ngoLogo}>
            <HeartHandshake size={28} color="#059669" strokeWidth={2} />
          </View>
          <View style={styles.ngoContent}>
            <View style={styles.ngoNameRow}>
              <Text style={styles.ngoName} numberOfLines={2}>
                {ngoName}
              </Text>
              <View style={styles.verifiedBadge}>
                <ShieldCheck size={13} color="#FFFFFF" strokeWidth={2.5} />
              </View>
            </View>
            <Text style={styles.ngoDescription}>
              Verified ShareMeal partner
            </Text>
            <View style={styles.ngoStats}>
              <View style={styles.statPill}>
                <MapPin size={13} color="#475569" strokeWidth={2} />
                <Text style={styles.statPillText}>{ngoDistance}</Text>
              </View>
              <View style={styles.matchPill}>
                <Check size={13} color="#059669" strokeWidth={2.5} />
                <Text style={styles.matchPillText}>{ngoMatch}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* DONATION SUMMARY */}
        <Text style={styles.sectionTitle}>Donation Summary</Text>
        <View style={styles.summaryCard}>
          <SummaryRow
            icon={<Utensils size={21} color="#059669" />}
            background="#ECFDF5"
            label="Food Type"
            value={foodType}
          />
          <View style={styles.divider} />
          <SummaryRow
            icon={<Users size={21} color="#2563EB" />}
            background="#EFF6FF"
            label="Quantity"
            value={quantity}
          />
          <View style={styles.divider} />
          <SummaryRow
            icon={<Clock3 size={21} color="#EA580C" />}
            background="#FFF7ED"
            label="Pickup Deadline"
            value={pickupTime}
          />
          <View style={styles.divider} />
          <SummaryRow
            icon={<AlertCircle size={21} color="#7C3AED" />}
            background="#F5F3FF"
            label="Food Expiry"
            value={expiryTime}
          />
        </View>

        {/* LOCATION */}
        <Text style={styles.sectionTitle}>Pickup Location</Text>
        <View style={styles.locationCard}>
          <View style={styles.locationIcon}>
            <Navigation size={22} color={GREEN} strokeWidth={2} />
          </View>
          <View style={styles.locationContent}>
            <Text style={styles.locationTitle}>Donor pickup address</Text>
            <Text style={styles.locationText} numberOfLines={3}>
              {location}
            </Text>
            {latitude && longitude ? (
              <Text style={styles.gpsText}>✓ GPS coordinates available</Text>
            ) : (
              <Text style={styles.manualText}>Manual pickup address</Text>
            )}
          </View>
        </View>

        {/* WHAT HAPPENS NEXT */}
        <Text style={styles.sectionTitle}>What happens next?</Text>
        <View style={styles.timelineCard}>
          <TimelineStep
            number="1"
            title="Donation confirmed"
            text="Your donation will be registered with ShareMeal."
            active
            line
          />
          <TimelineStep
            number="2"
            title="NGO receives request"
            text="The selected NGO will receive your donation details."
            line
          />
          <TimelineStep
            number="3"
            title="Volunteer pickup"
            text="A volunteer will collect the food from your location."
          />
        </View>

        {/* REMINDER */}
        <View style={styles.reminderCard}>
          <View style={styles.reminderIcon}>
            <AlertCircle size={22} color="#D97706" />
          </View>
          <View style={styles.reminderContent}>
            <Text style={styles.reminderTitle}>Before you confirm</Text>
            <Text style={styles.reminderText}>
              Please make sure the food is fresh, properly packed and available
              at the pickup location before the deadline.
            </Text>
          </View>
        </View>

        {/* CONFIRM BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.confirmButton,
            confirming && styles.confirmButtonDisabled,
          ]}
          onPress={handleConfirm}
          disabled={confirming}
        >
          {confirming ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <View style={styles.loadingButtonContent}>
                <Text style={styles.buttonTitle}>Confirming Donation...</Text>
                <Text style={styles.buttonSubtitle}>Saving your donation</Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.buttonIcon}>
                <Check size={22} color="#FFFFFF" strokeWidth={3} />
              </View>
              <View style={styles.buttonContent}>
                <Text style={styles.buttonTitle}>Confirm Donation</Text>
                <Text style={styles.buttonSubtitle} numberOfLines={1}>
                  Schedule pickup with {ngoName}
                </Text>
              </View>
              <ChevronRight size={25} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>

        {/* EDIT */}
        {!confirming && (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.editButton}
            onPress={() => router.back()}
          >
            <Text style={styles.editButtonText}>← Edit Donation Details</Text>
          </TouchableOpacity>
        )}

        {/* BRANDING */}
        <View style={styles.brandFooter}>
          <View style={styles.brandLogo}>
            <HeartHandshake size={22} color="#FFFFFF" strokeWidth={2.3} />
          </View>
          <Text style={styles.brandName}>ShareMeal</Text>
          <Text style={styles.brandTagline}>Sharing Food. Saving Lives.</Text>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

// =====================================================
// REUSABLE COMPONENTS
// =====================================================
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
        <Text style={styles.summaryValue} numberOfLines={3}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function TimelineStep({
  number,
  title,
  text,
  active,
  line,
}: {
  number: string;
  title: string;
  text: string;
  active?: boolean;
  line?: boolean;
}) {
  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <View
          style={[
            styles.timelineCircle,
            active && styles.timelineCircleActive,
          ]}
        >
          {active ? (
            <Check size={15} color="#FFFFFF" strokeWidth={3} />
          ) : (
            <Text style={styles.timelineNumber}>{number}</Text>
          )}
        </View>
        {line && <View style={styles.timelineLine} />}
      </View>
      <View style={styles.timelineContent}>
        <Text style={styles.timelineTitle}>{title}</Text>
        <Text style={styles.timelineText}>{text}</Text>
      </View>
    </View>
  );
}

// =====================================================
// STYLES
// =====================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scroll: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 45 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 22 },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerContent: { flex: 1 },
  eyebrow: {
    fontFamily: "PoppinsBold",
    fontSize: 11,
    letterSpacing: 1.3,
    color: GREEN,
  },
  title: { fontFamily: "PoppinsBold", fontSize: 29, color: TEXT, marginTop: 1 },
  subtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 11,
    color: MUTED,
    marginTop: 2,
  },

  confirmBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 20,
    padding: 15,
    marginBottom: 26,
  },
  confirmIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  confirmBannerContent: { flex: 1 },
  confirmBannerTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 14,
    color: DARK_GREEN,
  },
  confirmBannerText: {
    fontFamily: "PoppinsRegular",
    fontSize: 11,
    color: "#047857",
    marginTop: 3,
  },

  sectionTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 18,
    color: TEXT,
    marginBottom: 11,
  },

  ngoCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 21,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 26,
  },
  ngoLogo: {
    width: 60,
    height: 60,
    borderRadius: 19,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },
  ngoContent: { flex: 1, marginLeft: 12 },
  ngoNameRow: { flexDirection: "row", alignItems: "center" },
  ngoName: {
    fontFamily: "PoppinsBold",
    fontSize: 15,
    color: TEXT,
    flexShrink: 1,
  },
  verifiedBadge: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 7,
  },
  ngoDescription: {
    fontFamily: "PoppinsRegular",
    fontSize: 11,
    color: MUTED,
    marginTop: 2,
  },
  ngoStats: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginRight: 7,
  },
  statPillText: {
    fontFamily: "PoppinsBold",
    fontSize: 10,
    color: "#475569",
    marginLeft: 4,
  },
  matchPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  matchPillText: {
    fontFamily: "PoppinsBold",
    fontSize: 10,
    color: "#059669",
    marginLeft: 4,
  },

  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 21,
    paddingHorizontal: 14,
    marginBottom: 26,
  },
  summaryRow: { minHeight: 74, flexDirection: "row", alignItems: "center" },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryContent: { flex: 1, marginLeft: 12 },
  summaryLabel: { fontFamily: "PoppinsBold", fontSize: 11, color: MUTED },
  summaryValue: {
    fontFamily: "PoppinsBold",
    fontSize: 14,
    color: TEXT,
    marginTop: 3,
  },
  divider: { height: 1, backgroundColor: "#F1F5F9" },

  locationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 19,
    padding: 15,
    marginBottom: 26,
  },
  locationIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  locationContent: { flex: 1, marginLeft: 12 },
  locationTitle: { fontFamily: "PoppinsBold", fontSize: 13, color: TEXT },
  locationText: {
    fontFamily: "PoppinsRegular",
    fontSize: 11,
    color: MUTED,
    marginTop: 4,
  },
  gpsText: {
    fontFamily: "PoppinsBold",
    fontSize: 10,
    color: "#059669",
    marginTop: 5,
  },
  manualText: {
    fontFamily: "PoppinsBold",
    fontSize: 10,
    color: MUTED,
    marginTop: 5,
  },

  timelineCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 21,
    padding: 16,
    marginBottom: 22,
  },
  timelineRow: { flexDirection: "row", minHeight: 82 },
  timelineLeft: { width: 38, alignItems: "center" },
  timelineCircle: {
    width: 33,
    height: 33,
    borderRadius: 17,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineCircleActive: { backgroundColor: GREEN, borderColor: GREEN },
  timelineNumber: { fontFamily: "PoppinsBold", fontSize: 12, color: MUTED },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: BORDER,
    marginVertical: 5,
  },
  timelineContent: { flex: 1, marginLeft: 11, paddingBottom: 14 },
  timelineTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 13,
    color: TEXT,
    marginTop: 2,
  },
  timelineText: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    color: MUTED,
    marginTop: 4,
  },

  reminderCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 19,
    padding: 14,
    marginBottom: 20,
  },
  reminderIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  reminderContent: { flex: 1, marginLeft: 11 },
  reminderTitle: { fontFamily: "PoppinsBold", fontSize: 13, color: "#92400E" },
  reminderText: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: "#A16207",
    marginTop: 4,
  },

  confirmButton: {
    minHeight: 76,
    borderRadius: 21,
    backgroundColor: GREEN,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 5,
  },
  confirmButtonDisabled: { opacity: 0.85 },
  buttonIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonContent: { flex: 1, marginLeft: 12 },
  loadingButtonContent: { flex: 1, marginLeft: 13 },
  buttonTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: "#FFFFFF" },
  buttonSubtitle: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: "#D1FAE5",
    marginTop: 3,
  },

  editButton: {
    height: 54,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 11,
  },
  editButtonText: {
    fontFamily: "PoppinsBold",
    fontSize: 12,
    color: "#334155",
  },

  brandFooter: {
    alignItems: "center",
    marginTop: 28,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  brandLogo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 7,
    elevation: 3,
  },
  brandName: {
    fontFamily: "PoppinsBold",
    fontSize: 18,
    color: TEXT,
    marginTop: 9,
  },
  brandTagline: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: MUTED,
    marginTop: 3,
  },
  bottomSpace: { height: 15 },
});
