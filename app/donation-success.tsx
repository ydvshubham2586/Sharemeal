import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// =====================================================
// COLORS
// =====================================================
const GREEN = "#10B981";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const BG = "#F8FAFC";

// =====================================================
// MAIN SCREEN
// =====================================================
export default function DonationSuccess(): React.JSX.Element {
  const [totalDonations, setTotalDonations] = useState(1);

  // ===================================================
  // PARAMS (Received from Pickup Confirm)
  // ===================================================
  const params = useLocalSearchParams<{
    donationNumber?: string;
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
  // DONATION DATA FALLBACKS
  // ===================================================
  const donationNumber = params.donationNumber || "SM-2026-00000";
  const foodType = params.foodType || "Cooked Food";
  const quantity = params.quantity || "15 meals";
  const pickupTime = params.pickupTime || "Today, 7:00 PM";
  const location = params.location || "Pickup location";
  const ngoName = params.ngoName || "Hope Foundation";
  const ngoDistance = params.ngoDistance || "1.2 km";
  const ngoMatch = params.ngoMatch || "96% match";

  // ===================================================
  // INCREMENT DONATION COUNTER LOGIC
  // ===================================================
  useEffect(() => {
    const updateStats = async () => {
      try {
        const storedDonations = await AsyncStorage.getItem("total_donations");
        let newTotal = 1;
        if (storedDonations) {
          newTotal = parseInt(storedDonations) + 1;
        }
        await AsyncStorage.setItem("total_donations", newTotal.toString());
        setTotalDonations(newTotal);
      } catch (error) {
        console.error("Error updating stats", error);
      }
    };
    updateStats();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* =========================================
            SUCCESS ANIMATION AREA
        ========================================= */}
        <View style={styles.successArea}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Text style={styles.check}>✓</Text>
            </View>
          </View>

          <Text style={styles.eyebrow}>DONATION CONFIRMED</Text>
          <Text style={styles.title}>You made a difference!</Text>
          <Text style={styles.subtitle}>
            Your food donation has been successfully registered and is ready for pickup.
          </Text>
        </View>

        {/* =========================================
            IMPACT
        ========================================= */}
        <View style={styles.impactCard}>
          <Text style={styles.impactSmall}>YOUR IMPACT</Text>
          <Text style={styles.impactTitle}>A meal shared is a life touched.</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statIcon}>🍱</Text>
              <Text style={styles.statNumber}>{quantity}</Text>
              <Text style={styles.statLabel}>Quantity</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>🍽️</Text>
              <Text style={styles.statNumber}>{foodType}</Text>
              <Text style={styles.statLabel}>Food Type</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>♻️</Text>
              {/* Using Dynamic State Here */}
              <Text style={styles.statNumber}>{totalDonations}</Text>
              <Text style={styles.statLabel}>Total Donations</Text>
            </View>
          </View>
        </View>

        {/* =========================================
            DONATION ID
        ========================================= */}
        <View style={styles.idCard}>
          <View>
            <Text style={styles.idLabel}>DONATION ID</Text>
            <Text style={styles.idValue}>{donationNumber}</Text>
          </View>
          <View style={styles.confirmBadge}>
            <Text style={styles.confirmText}>CONFIRMED</Text>
          </View>
        </View>

        {/* =========================================
            PICKUP
        ========================================= */}
        <View style={styles.pickupCard}>
          <View style={styles.pickupIconBox}>
            <Text style={styles.pickupIcon}>🚚</Text>
          </View>

          <View style={styles.pickupTextBox}>
            <Text style={styles.pickupTitle}>Pickup scheduled</Text>
            <Text style={styles.pickupText}>
              Your donation will be collected before {pickupTime}.
            </Text>
          </View>

          <View style={styles.activeBadge}>
            <Text style={styles.activeText}>ACTIVE</Text>
          </View>
        </View>

        {/* =========================================
            PICKUP PARTNER
        ========================================= */}
        <Text style={styles.sectionTitle}>Pickup Partner</Text>

        <View style={styles.ngoCard}>
          <View style={styles.ngoLogo}>
            <Text style={styles.ngoLogoText}>
              {ngoName.substring(0, 2).toUpperCase()}
            </Text>
          </View>

          <View style={styles.ngoInfo}>
            <Text style={styles.ngoName}>{ngoName}</Text>
            <Text style={styles.ngoDescription}>Verified ShareMeal partner</Text>
            <Text style={styles.ngoDistance}>
              ⌖ {ngoDistance} away • {ngoMatch}
            </Text>
          </View>

          <View style={styles.verifiedCircle}>
            <Text style={styles.verifiedText}>✓</Text>
          </View>
        </View>

        {/* =========================================
            DONATION DETAILS
        ========================================= */}
        <Text style={styles.sectionTitle}>Donation Details</Text>

        <View style={styles.detailsCard}>
          {/* FOOD TYPE */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.detailIconText}>🍱</Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Food Type</Text>
              <Text style={styles.detailValue}>{foodType}</Text>
            </View>
          </View>

          <View style={styles.detailDivider} />

          {/* QUANTITY */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.detailIconText}>⚖️</Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Quantity</Text>
              <Text style={styles.detailValue}>{quantity}</Text>
            </View>
          </View>

          <View style={styles.detailDivider} />

          {/* PICKUP LOCATION */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.detailIconText}>⌖</Text>
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Pickup Location</Text>
              <Text style={styles.detailValue}>{location}</Text>
            </View>
          </View>
        </View>

        {/* =========================================
            THANK YOU
        ========================================= */}
        <View style={styles.thankYouCard}>
          <Text style={styles.thankYouIcon}>🌱</Text>
          <View style={styles.thankYouTextBox}>
            <Text style={styles.thankYouTitle}>Thank you for sharing.</Text>
            <Text style={styles.thankYouText}>
              Together we're reducing food waste and helping create a stronger community.
            </Text>
          </View>
        </View>

        {/* =========================================
            BUTTONS
        ========================================= */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.primaryButton}
          onPress={() => router.push("/(tabs)/history")}
        >
          <Text style={styles.primaryButtonText}>View Donation History</Text>
          <Text style={styles.primaryArrow}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.secondaryButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.secondaryButtonText}>Back to Home</Text>
        </TouchableOpacity>

        {/* =========================================
            FOOTER (Your Custom Design Kept Intact)
        ========================================= */}
        <View style={styles.footer}>
          <View style={styles.footerLogo}>
            <View style={styles.footerPlate} />

            <View style={styles.footerFork}>
              <View style={styles.footerForkTop}>
                <View style={styles.footerForkLine} />
                <View style={styles.footerForkLine} />
                <View style={styles.footerForkLine} />
                <View style={styles.footerForkLine} />
              </View>
              <View style={styles.footerForkHandle} />
            </View>

            <View style={styles.footerKnife}>
              <View style={styles.footerKnifeBlade} />
              <View style={styles.footerKnifeHandle} />
            </View>
          </View>

          <Text style={styles.footerBrand}>ShareMeal</Text>
          <Text style={styles.footerTagline}>Sharing Food. Saving Lives.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

// =====================================================
// STYLES
// =====================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scroll: { paddingHorizontal: 20, paddingTop: 25, paddingBottom: 50 },

  successArea: { alignItems: "center", marginBottom: 25 },
  outerCircle: { width: 125, height: 125, borderRadius: 63, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center" },
  innerCircle: { width: 82, height: 82, borderRadius: 41, backgroundColor: GREEN, alignItems: "center", justifyContent: "center" },
  check: { fontSize: 48, fontFamily: "PoppinsBold", color: "#FFFFFF" },
  eyebrow: { fontFamily: "PoppinsBold", fontSize: 10, letterSpacing: 1.4, color: GREEN, marginTop: 17 },
  title: { fontFamily: "PoppinsBold", fontSize: 28, color: TEXT, textAlign: "center", marginTop: 5 },
  subtitle: { fontFamily: "PoppinsRegular", fontSize: 12, lineHeight: 18, color: MUTED, textAlign: "center", marginTop: 8 },

  impactCard: { backgroundColor: "#064E3B", borderRadius: 22, padding: 17, marginBottom: 14 },
  impactSmall: { fontFamily: "PoppinsBold", fontSize: 10, letterSpacing: 1, color: "#6EE7B7" },
  impactTitle: { fontFamily: "PoppinsBold", fontSize: 16, color: "#FFFFFF", marginTop: 4 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 18 },
  statBox: { alignItems: "center", width: "31%" },
  statIcon: { fontSize: 20 },
  statNumber: { fontFamily: "PoppinsBold", fontSize: 14, color: "#FFFFFF", marginTop: 3, textAlign: "center" },
  statLabel: { fontFamily: "PoppinsMedium", fontSize: 10, color: "#A7F3D0", marginTop: 3, textAlign: "center" },

  idCard: { backgroundColor: "#FFFFFF", borderRadius: 18, borderWidth: 1, borderColor: BORDER, padding: 15, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  idLabel: { fontFamily: "PoppinsBold", fontSize: 10, color: "#94A3B8" },
  idValue: { fontFamily: "PoppinsBold", fontSize: 18, color: TEXT, marginTop: 3 },
  confirmBadge: { backgroundColor: "#ECFDF5", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 },
  confirmText: { fontFamily: "PoppinsBold", fontSize: 8, color: "#059669" },

  pickupCard: { backgroundColor: "#ECFDF5", borderRadius: 19, borderWidth: 1, borderColor: "#A7F3D0", padding: 14, flexDirection: "row", alignItems: "center", marginBottom: 25 },
  pickupIconBox: { width: 47, height: 47, borderRadius: 14, backgroundColor: "#D1FAE5", alignItems: "center", justifyContent: "center" },
  pickupIcon: { fontSize: 23 },
  pickupTextBox: { flex: 1, marginLeft: 11 },
  pickupTitle: { fontFamily: "PoppinsBold", fontSize: 13, color: "#065F46" },
  pickupText: { fontFamily: "PoppinsMedium", fontSize: 10, lineHeight: 15, color: "#047857", marginTop: 3 },
  activeBadge: { backgroundColor: "#D1FAE5", borderRadius: 7, paddingHorizontal: 6, paddingVertical: 4, marginLeft: 6 },
  activeText: { fontFamily: "PoppinsBold", fontSize: 7, color: "#059669" },

  sectionTitle: { fontFamily: "PoppinsBold", fontSize: 19, color: TEXT, marginBottom: 10 },

  ngoCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: BORDER, padding: 15, flexDirection: "row", alignItems: "center", marginBottom: 25 },
  ngoLogo: { width: 55, height: 55, borderRadius: 17, backgroundColor: "#D1FAE5", alignItems: "center", justifyContent: "center" },
  ngoLogoText: { fontFamily: "PoppinsBold", fontSize: 15, color: "#047857" },
  ngoInfo: { flex: 1, marginLeft: 11 },
  ngoName: { fontFamily: "PoppinsBold", fontSize: 14, color: "#1E293B" },
  ngoDescription: { fontFamily: "PoppinsRegular", fontSize: 10, color: MUTED, marginTop: 3 },
  ngoDistance: { fontFamily: "PoppinsBold", fontSize: 9, color: "#059669", marginTop: 6 },
  verifiedCircle: { width: 27, height: 27, borderRadius: 14, backgroundColor: GREEN, alignItems: "center", justifyContent: "center" },
  verifiedText: { fontFamily: "PoppinsBold", fontSize: 14, color: "#FFFFFF" },

  detailsCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: BORDER, paddingHorizontal: 14, marginBottom: 16 },
  detailRow: { minHeight: 67, flexDirection: "row", alignItems: "center" },
  detailIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center" },
  detailIconText: { fontSize: 18 },
  detailContent: { marginLeft: 11, flex: 1 },
  detailLabel: { fontFamily: "PoppinsMedium", fontSize: 10, color: "#94A3B8" },
  detailValue: { fontFamily: "PoppinsBold", fontSize: 13, color: "#334155", marginTop: 2 },
  detailDivider: { height: 1, backgroundColor: "#F1F5F9" },

  thankYouCard: { backgroundColor: "#FFF7ED", borderWidth: 1, borderColor: "#FED7AA", borderRadius: 19, padding: 14, flexDirection: "row", alignItems: "center", marginBottom: 18 },
  thankYouIcon: { fontSize: 24 },
  thankYouTextBox: { flex: 1, marginLeft: 10 },
  thankYouTitle: { fontFamily: "PoppinsBold", fontSize: 13, color: "#9A3412" },
  thankYouText: { fontFamily: "PoppinsMedium", fontSize: 10, lineHeight: 15, color: "#C2410C", marginTop: 3 },

  primaryButton: { height: 57, borderRadius: 18, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", flexDirection: "row", marginBottom: 10 },
  primaryButtonText: { fontFamily: "PoppinsBold", fontSize: 14, color: "#FFFFFF" },
  primaryArrow: { fontFamily: "PoppinsBold", fontSize: 22, color: "#FFFFFF", marginLeft: 9 },

  secondaryButton: { height: 53, borderRadius: 18, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#CBD5E1", alignItems: "center", justifyContent: "center" },
  secondaryButtonText: { fontFamily: "PoppinsBold", fontSize: 13, color: "#334155" },

  footer: { alignItems: "center", marginTop: 28 },
  footerLogo: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER, alignItems: "center", justifyContent: "center", position: "relative", elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3 },
  footerPlate: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: "#B8B8B8" },
  footerFork: { position: "absolute", left: 14, top: 18, alignItems: "center" },
  footerForkTop: { flexDirection: "row", alignItems: "flex-start" },
  footerForkLine: { width: 2, height: 10, backgroundColor: "#B8B8B8", marginRight: 2, borderRadius: 1 },
  footerForkHandle: { width: 2.5, height: 19, backgroundColor: "#B8B8B8", marginTop: 1, borderRadius: 2 },
  footerKnife: { position: "absolute", right: 14, top: 17, alignItems: "center" },
  footerKnifeBlade: { width: 5, height: 21, backgroundColor: "#B8B8B8", borderTopLeftRadius: 5, borderTopRightRadius: 2 },
  footerKnifeHandle: { width: 2.5, height: 14, backgroundColor: "#B8B8B8", marginTop: 1, borderRadius: 2 },
  footerBrand: { fontFamily: "PoppinsBold", fontSize: 18, color: GREEN, marginTop: 9, letterSpacing: 0.2 },
  footerTagline: { fontFamily: "PoppinsMedium", fontSize: 10, color: MUTED, marginTop: 2, letterSpacing: 0.2 },
});