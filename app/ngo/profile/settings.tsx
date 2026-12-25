import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  FileText,
  HelpCircle,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
} from "lucide-react-native";
import React from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type SettingItemProps = {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress?: () => void;
  danger?: boolean;
};

export default function NgoSettingsScreen() {
  
  // =====================================================
  // ✅ 100% FIXED LOGOUT CODE (CLEARS CACHE)
  // =====================================================
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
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
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action cannot be undone. Are you sure?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            Alert.alert(
              "Account Deletion",
              "Account deletion will be connected to the backend."
            ),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#0F172A" strokeWidth={2.2} />
        </TouchableOpacity>

        <View>
          <Text style={styles.eyebrow}>ACCOUNT</Text>

          <Text style={styles.title}>Settings</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.introCard}>
          <View style={styles.introIcon}>
            <ShieldCheck size={26} color="#10B981" strokeWidth={2.2} />
          </View>

          <View style={styles.introContent}>
            <Text style={styles.introTitle}>Account & App Settings</Text>

            <Text style={styles.introText}>
              Manage your NGO account, security, permissions and app controls.
            </Text>
          </View>
        </View>

        {/* ACCOUNT */}

        <SectionTitle
          title="Account"
          subtitle="Manage your account information"
        />

        <SettingItem
          icon={<Phone size={24} color="#10B981" />}
          title="Phone Number"
          subtitle="+91 98765 43210"
          onPress={() =>
            Alert.alert(
              "Phone Number",
              "Phone number settings will open here."
            )
          }
        />

        <SettingItem
          icon={<Mail size={24} color="#10B981" />}
          title="Email Address"
          subtitle="helpinghands@example.com"
          onPress={() =>
            Alert.alert("Email", "Email settings will open here.")
          }
        />

        <SettingItem
          icon={<KeyRound size={24} color="#10B981" />}
          title="Change Password"
          subtitle="Update your account password"
          onPress={() =>
            Alert.alert(
              "Change Password",
              "Password change screen will open here."
            )
          }
        />

        {/* SECURITY */}

        <SectionTitle
          title="Security & Privacy"
          subtitle="Protect your NGO account"
        />

        <SettingItem
          icon={<Lock size={24} color="#10B981" />}
          title="Privacy & Security"
          subtitle="Manage privacy and security controls"
          onPress={() =>
            Alert.alert(
              "Privacy & Security",
              "Privacy controls will open here."
            )
          }
        />

        <SettingItem
          icon={<MapPin size={24} color="#10B981" />}
          title="Location Permission"
          subtitle="Manage location access"
          onPress={() =>
            Alert.alert(
              "Location",
              "Location permission settings will open here."
            )
          }
        />

        <SettingItem
          icon={<ShieldCheck size={24} color="#10B981" />}
          title="Account Verification"
          subtitle="View your NGO verification status"
          onPress={() =>
            Alert.alert(
              "Verification",
              "Your NGO verification details will appear here."
            )
          }
        />

        {/* APP */}

        <SectionTitle title="App" subtitle="Manage app-level controls" />

        <SettingItem
          icon={<Bell size={24} color="#10B981" />}
          title="Notifications"
          subtitle="Manage notification permissions"
          onPress={() =>
            Alert.alert(
              "Notifications",
              "Notification settings will open here."
            )
          }
        />

        <SettingItem
          icon={<HelpCircle size={24} color="#10B981" />}
          title="Help & Support"
          subtitle="Get help with ShareMeal"
          onPress={() =>
            Alert.alert("Help & Support", "Support center will open here.")
          }
        />

        {/* LEGAL */}

        <SectionTitle
          title="Legal"
          subtitle="ShareMeal policies and information"
        />

        <SettingItem
          icon={<FileText size={24} color="#10B981" />}
          title="Terms & Conditions"
          subtitle="Read ShareMeal terms"
          onPress={() =>
            Alert.alert(
              "Terms & Conditions",
              "Terms page will open here."
            )
          }
        />

        <SettingItem
          icon={<FileText size={24} color="#10B981" />}
          title="Privacy Policy"
          subtitle="Read ShareMeal privacy policy"
          onPress={() =>
            Alert.alert("Privacy Policy", "Privacy policy will open here.")
          }
        />

        {/* DANGER */}

        <SectionTitle
          title="Account Actions"
          subtitle="Logout or permanently remove account"
        />

        <SettingItem
          icon={<LogOut size={24} color="#DC2626" />}
          title="Logout"
          subtitle="Sign out from this account"
          onPress={handleLogout}
          danger
        />

        <SettingItem
          icon={<Trash2 size={24} color="#DC2626" />}
          title="Delete Account"
          subtitle="Permanently delete your NGO account"
          onPress={handleDeleteAccount}
          danger
        />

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
      <Text style={styles.sectionTitle}>{title}</Text>

      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

/* =========================================================
   SETTING ITEM
========================================================= */

function SettingItem({
  icon,
  title,
  subtitle,
  onPress,
  danger = false,
}: SettingItemProps) {
  return (
    <TouchableOpacity
      style={[styles.settingCard, danger && styles.dangerCard]}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={[styles.settingIcon, danger && styles.dangerIcon]}>
        {icon}
      </View>

      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, danger && styles.dangerTitle]}>
          {title}
        </Text>

        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>

      <ChevronRight
        size={22}
        color={danger ? "#FCA5A5" : "#CBD5E1"}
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

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  eyebrow: {
    fontFamily: "PoppinsMedium",
    fontSize: 12,
    letterSpacing: 1.2,
    color: "#10B981",
  },

  title: {
    fontFamily: "PoppinsBold",
    fontSize: 26,
    color: "#0F172A",
    marginTop: 2,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },

  introCard: {
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#D1FAE5",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 28,
  },

  introIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  introContent: {
    flex: 1,
  },

  introTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 15,
    color: "#065F46",
  },

  introText: {
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    lineHeight: 18,
    color: "#047857",
    marginTop: 4,
  },

  sectionHeader: {
    marginTop: 14,
    marginBottom: 14,
  },

  sectionTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 19,
    color: "#0F172A",
  },

  sectionSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 3,
  },

  settingCard: {
    minHeight: 76,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  settingIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  settingContent: {
    flex: 1,
  },

  settingTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 15,
    color: "#0F172A",
  },

  settingSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    lineHeight: 18,
    color: "#64748B",
    marginTop: 3,
  },

  dangerCard: {
    borderColor: "#FEE2E2",
  },

  dangerIcon: {
    backgroundColor: "#FEF2F2",
  },

  dangerTitle: {
    color: "#B91C1C",
  },

  bottomSpace: {
    height: 40,
  },
});