import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import {
  BadgeCheck,
  ChevronRight,
  FileCheck2,
  Globe2,
  HeartHandshake,
  Images,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  UserRound,
  Utensils,
} from "lucide-react-native";
import React from "react";
import {
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function NgoProfileScreen() {
  
  // =====================================================
  // ✅ 100% FIXED LOGOUT CODE (CLEARS CACHE)
  // =====================================================
  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              // App ki memory ekdum clear kar dega
              await AsyncStorage.clear();
              router.replace("/login");
            } catch (error) {
              console.log("Logout Error:", error);
              router.replace("/login");
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8FAFC"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* =====================================================
            HEADER
        ===================================================== */}

        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>NGO PROFILE</Text>

            <Text style={styles.title}>Your Profile</Text>

            <Text style={styles.subtitle}>
              Manage your NGO information and account.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.settingsButton}
            onPress={() => router.push("/ngo/profile/settings")}
          >
            <Settings
              size={21}
              color="#10B981"
              strokeWidth={2.2}
            />
          </TouchableOpacity>
        </View>

        {/* =====================================================
            PROFILE HEADER CARD
        ===================================================== */}

        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            {/* PROFILE PHOTO */}

            <View style={styles.profilePhotoWrapper}>
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1559027615-cd4628902d4a",
                }}
                style={styles.profilePhoto}
              />

              <View style={styles.verifiedPhotoBadge}>
                <BadgeCheck
                  size={17}
                  color="#FFFFFF"
                  strokeWidth={2.5}
                />
              </View>
            </View>

            {/* NGO INFO */}

            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.ngoName}>
                  Helping Hands NGO
                </Text>

                <View style={styles.verifiedBadge}>
                  <ShieldCheck
                    size={13}
                    color="#059669"
                    strokeWidth={2.4}
                  />

                  <Text style={styles.verifiedText}>
                    Verified
                  </Text>
                </View>
              </View>

              <View style={styles.locationRow}>
                <MapPin
                  size={14}
                  color="#64748B"
                  strokeWidth={2}
                />

                <Text style={styles.locationText}>
                  Mumbai, Maharashtra
                </Text>
              </View>

              <Text
                style={styles.description}
                numberOfLines={2}
              >
                Helping communities by collecting and
                distributing surplus food to people in need.
              </Text>
            </View>
          </View>

          {/* EDIT PROFILE */}

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.editButton}
            onPress={() => router.push("/ngo/edit-profile")}
          >
            <UserRound
              size={17}
              color="#FFFFFF"
              strokeWidth={2.2}
            />

            <Text style={styles.editButtonText}>
              Edit Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* =====================================================
            TRUST & VERIFICATION
        ===================================================== */}

        <SectionTitle
          title="Trust & Verification"
          subtitle="Build donor confidence"
        />

        <ProfileOption
          icon={<FileCheck2 size={21} color="#2563EB" />}
          iconBackground="#EFF6FF"
          title="Certificates & Documents"
          description="Registration, 80G, 12A, FCRA and other documents"
          onPress={() =>
            router.push("/ngo/profile/certificates")
          }
        />

        <ProfileOption
          icon={<Images size={21} color="#7C3AED" />}
          iconBackground="#F5F3FF"
          title="Photos & Gallery"
          description="Activity, food distribution and team photos"
          onPress={() =>
            router.push("/ngo/profile/gallery")
          }
        />

        {/* =====================================================
            IMPACT
        ===================================================== */}

        <SectionTitle
          title="Impact"
          subtitle="Show the difference your NGO makes"
        />

        <ProfileOption
          icon={
            <HeartHandshake
              size={21}
              color="#059669"
            />
          }
          iconBackground="#ECFDF5"
          title="Our Impact"
          description="Meals distributed, people helped and pickups"
          onPress={() =>
            router.push("/ngo/impact")
          }
        />

        {/* =====================================================
            AVAILABILITY
        ===================================================== */}

        <SectionTitle
          title="Availability"
          subtitle="Control the donations your NGO can accept"
        />

        <ProfileOption
          icon={
            <Utensils
              size={21}
              color="#EA580C"
            />
          }
          iconBackground="#FFF7ED"
          title="Donation Preferences"
          description="Food types, capacity, pickup and service areas"
          onPress={() =>
            router.push("/ngo/profile/preferences")
          }
        />

        {/* =====================================================
            ACCOUNT & SETTINGS
        ===================================================== */}

        <SectionTitle
          title="Account & App Settings"
          subtitle="Manage your ShareMeal account"
        />

        <ProfileOption
          icon={
            <Settings
              size={21}
              color="#475569"
            />
          }
          iconBackground="#F1F5F9"
          title="Account & App Settings"
          description="Notifications, language, privacy and security"
          onPress={() =>
            router.push("/ngo/profile/settings")
          }
        />

        {/* =====================================================
            LOGOUT
        ===================================================== */}

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <View style={styles.logoutIcon}>
            <LogOut
              size={19}
              color="#DC2626"
              strokeWidth={2.2}
            />
          </View>

          <View style={styles.logoutContent}>
            <Text style={styles.logoutTitle}>
              Logout
            </Text>

            <Text style={styles.logoutText}>
              Sign out from your NGO account
            </Text>
          </View>
        </TouchableOpacity>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <View style={styles.footer}>
          <Globe2
            size={14}
            color="#94A3B8"
          />

          <Text style={styles.footerText}>
            ShareMeal • Sharing Food. Saving Lives.
          </Text>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* =========================================================
   SECTION TITLE
========================================================= */

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      <Text style={styles.sectionSubtitle}>
        {subtitle}
      </Text>
    </View>
  );
}

/* =========================================================
   PROFILE OPTION
========================================================= */

function ProfileOption({
  icon,
  iconBackground,
  title,
  description,
  onPress,
}: {
  icon: React.ReactNode;
  iconBackground: string;
  title: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      style={styles.optionCard}
      onPress={onPress}
    >
      <View
        style={[
          styles.optionIcon,
          {
            backgroundColor: iconBackground,
          },
        ]}
      >
        {icon}
      </View>

      <View style={styles.optionContent}>
        <Text style={styles.optionTitle}>
          {title}
        </Text>

        <Text
          style={styles.optionDescription}
          numberOfLines={2}
        >
          {description}
        </Text>
      </View>

      <ChevronRight
        size={19}
        color="#CBD5E1"
        strokeWidth={2}
      />
    </TouchableOpacity>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 110,
  },

  /* HEADER */

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  eyebrow: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    letterSpacing: 1.3,
    color: "#10B981",
    marginBottom: 3,
  },

  title: {
    fontFamily: "PoppinsBold",
    fontSize: 28,
    lineHeight: 36,
    color: "#0F172A",
  },

  subtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 10.5,
    lineHeight: 16,
    color: "#64748B",
    marginTop: 2,
  },

  settingsButton: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },

  /* PROFILE CARD */

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 17,
    marginBottom: 27,

    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  profilePhotoWrapper: {
    position: "relative",
  },

  profilePhoto: {
    width: 82,
    height: 82,
    borderRadius: 25,
    backgroundColor: "#E2E8F0",
  },

  verifiedPhotoBadge: {
    position: "absolute",
    right: -4,
    bottom: -3,
    width: 27,
    height: 27,
    borderRadius: 10,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 14,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },

  ngoName: {
    fontFamily: "PoppinsBold",
    fontSize: 17,
    color: "#0F172A",
    marginRight: 7,
  },

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginTop: 2,
  },

  verifiedText: {
    fontFamily: "PoppinsMedium",
    fontSize: 7.5,
    color: "#059669",
    marginLeft: 3,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  locationText: {
    fontFamily: "PoppinsRegular",
    fontSize: 9.5,
    color: "#64748B",
    marginLeft: 4,
  },

  description: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    lineHeight: 13,
    color: "#64748B",
    marginTop: 7,
  },

  editButton: {
    height: 45,
    borderRadius: 13,
    backgroundColor: "#10B981",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 17,
    gap: 7,

    shadowColor: "#10B981",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.18,
    shadowRadius: 7,
    elevation: 3,
  },

  editButtonText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 11.5,
    color: "#FFFFFF",
  },

  /* SECTION */

  sectionHeader: {
    marginBottom: 10,
    marginTop: 2,
  },

  sectionTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 17,
    color: "#0F172A",
  },

  sectionSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 9.5,
    color: "#94A3B8",
    marginTop: 2,
  },

  /* OPTION CARD */

  optionCard: {
    backgroundColor: "#FFFFFF",
    minHeight: 76,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 13,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,

    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.025,
    shadowRadius: 7,
    elevation: 1,
  },

  optionIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  optionContent: {
    flex: 1,
    paddingRight: 8,
  },

  optionTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 12.5,
    color: "#0F172A",
  },

  optionDescription: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    lineHeight: 13,
    color: "#64748B",
    marginTop: 3,
  },

  /* LOGOUT */

  logoutButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },

  logoutIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  logoutContent: {
    flex: 1,
  },

  logoutTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 12,
    color: "#DC2626",
  },

  logoutText: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    color: "#94A3B8",
    marginTop: 2,
  },

  /* FOOTER */

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    gap: 5,
  },

  footerText: {
    fontFamily: "PoppinsRegular",
    fontSize: 8.5,
    color: "#94A3B8",
  },

  bottomSpace: {
    height: 20,
  },
});