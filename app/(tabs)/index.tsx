import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router"; // ✅ Fixed: Imported from expo-router
import { Bell, ChevronRight, HeartHandshake, PackageCheck, Search } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type User = {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  phone?: string;
  isVerified?: boolean;
};

export default function DonorHomeScreen() {
  const [userName, setUserName] = useState<string>("ShareMeal");

  // ============================
  // LOAD LOGGED-IN USER (Fixed Logic)
  // ============================
  useFocusEffect(
    useCallback(() => {
      // Function ko useCallback ke andar rakha hai taaki React warning na de
      const loadUserData = async (): Promise<void> => {
        try {
          const savedUser = await AsyncStorage.getItem("sharemeal_user");
          if (savedUser) {
            const user: User = JSON.parse(savedUser);
            if (user.name && user.name.trim()) {
              setUserName(user.name);
              return;
            }
          }

          const savedName = await AsyncStorage.getItem("sharemeal_user_name");
          if (savedName && savedName.trim()) {
            setUserName(savedName);
          }
        } catch (error) {
          console.log("Error loading user data:", error);
        }
      };

      loadUserData();
    }, [])
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>GOOD MORNING 👋</Text>
            <Text style={styles.title}>{userName}</Text>
            <Text style={styles.subtitle}>Sharing Food. Saving Lives.</Text>
          </View>

          <TouchableOpacity style={styles.notificationButton} onPress={() => router.push("/notifications")}>
            <Bell size={22} color="#0F172A" strokeWidth={2} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* IMPACT CARD */}
        <View style={styles.impactCard}>
          <View style={styles.impactTop}>
            <View>
              <Text style={styles.impactSmall}>YOUR IMPACT</Text>
              <Text style={styles.impactTitle}>Every meal matters.</Text>
              <Text style={styles.impactText}>
                Together, we're reducing food waste and helping people in need.
              </Text>
            </View>
            <View style={styles.impactEmojiBox}>
              <HeartHandshake size={28} color="#6EE7B7" strokeWidth={1.8} />
            </View>
          </View>

          <View style={styles.impactStats}>
            <View style={styles.impactStat}>
              <Text style={styles.statNumber}>24</Text>
              <Text style={styles.statLabel}>Meals Shared</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.impactStat}>
              <Text style={styles.statNumber}>8</Text>
              <Text style={styles.statLabel}>Donations</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.impactStat}>
              <Text style={styles.statNumber}>5</Text>
              <Text style={styles.statLabel}>People Helped</Text>
            </View>
          </View>
        </View>

        {/* QUICK ACTION */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Make an impact</Text>
            <Text style={styles.sectionSubtitle}>What would you like to do today?</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          {/* DONATE */}
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.85} onPress={() => router.push("/donate")}>
            <View style={[styles.actionIcon, styles.greenIcon]}>
              <PackageCheck size={24} color="#10B981" strokeWidth={2} />
            </View>
            <Text style={styles.actionTitle}>Donate Food</Text>
            <Text style={styles.actionText}>Share surplus food{"\n"}with someone in need.</Text>
            <View style={styles.actionArrow}>
               <ChevronRight size={18} color="#10B981" strokeWidth={2.5}/>
            </View>
          </TouchableOpacity>

          {/* EXPLORE */}
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.85} onPress={() => router.push("/explore")}>
            <View style={[styles.actionIcon, styles.blueIcon]}>
               <Search size={22} color="#3B82F6" strokeWidth={2} />
            </View>
            <Text style={styles.actionTitle}>Explore</Text>
            <Text style={styles.actionText}>Discover nearby{"\n"}food initiatives.</Text>
            <View style={styles.actionArrow}>
              <ChevronRight size={18} color="#3B82F6" strokeWidth={2.5}/>
            </View>
          </TouchableOpacity>
        </View>

        {/* RECENT ACTIVITY */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent activity</Text>
            <Text style={styles.sectionSubtitle}>Your latest ShareMeal activity</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/history")}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        {/* ACTIVITY 1 */}
        <TouchableOpacity style={styles.activityCard} activeOpacity={0.85}>
          <View style={[styles.activityIcon, styles.activityGreen]}>
             <PackageCheck size={22} color="#10B981" strokeWidth={2} />
          </View>
          <View style={styles.activityContent}>
            <Text style={styles.activityTitle}>Cooked Food Donation</Text>
            <Text style={styles.activityDescription}>5 kg • 15 meals</Text>
            <Text style={styles.activityTime}>Today, 10:30 AM</Text>
          </View>
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>Completed</Text>
          </View>
        </TouchableOpacity>

        {/* ACTIVITY 2 */}
        <TouchableOpacity style={styles.activityCard} activeOpacity={0.85}>
          <View style={[styles.activityIcon, styles.activityOrange]}>
            <PackageCheck size={22} color="#F59E0B" strokeWidth={2} />
          </View>
          <View style={styles.activityContent}>
            <Text style={styles.activityTitle}>Bakery Items</Text>
            <Text style={styles.activityDescription}>2 kg • 8 meals</Text>
            <Text style={styles.activityTime}>Yesterday, 6:20 PM</Text>
          </View>
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>Completed</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 35 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  greeting: { fontFamily: "PoppinsMedium", fontSize: 10, letterSpacing: 1.1, color: "#10B981", marginBottom: 3 },
  title: { fontFamily: "PoppinsBold", fontSize: 27, color: "#0F172A" },
  subtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#64748B", marginTop: 1 },
  notificationButton: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center", justifyContent: "center" },
  notificationDot: { position: "absolute", top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: "#10B981", borderWidth: 1.5, borderColor: "#FFFFFF" },
  impactCard: { backgroundColor: "#064E3B", borderRadius: 23, padding: 18, marginBottom: 29 },
  impactTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  impactSmall: { fontFamily: "PoppinsMedium", fontSize: 9, letterSpacing: 1.1, color: "#6EE7B7", marginBottom: 5 },
  impactTitle: { fontFamily: "PoppinsBold", fontSize: 19, color: "#FFFFFF" },
  impactText: { fontFamily: "PoppinsRegular", fontSize: 9.5, lineHeight: 14, color: "#A7F3D0", maxWidth: 245, marginTop: 4 },
  impactEmojiBox: { width: 52, height: 52, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" },
  impactStats: { flexDirection: "row", alignItems: "center", marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.12)" },
  impactStat: { flex: 1, alignItems: "center" },
  statNumber: { fontFamily: "PoppinsBold", fontSize: 17, color: "#FFFFFF" },
  statLabel: { fontFamily: "PoppinsRegular", fontSize: 8, color: "#A7F3D0", marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.15)" },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 14 },
  sectionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 16, color: "#0F172A" },
  sectionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#94A3B8", marginTop: 2 },
  viewAll: { fontFamily: "PoppinsSemiBold", fontSize: 10, color: "#059669", marginBottom: 2 },
  actionRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 28 },
  actionCard: { width: "48%", minHeight: 178, backgroundColor: "#FFFFFF", borderRadius: 20, padding: 15, borderWidth: 1, borderColor: "#E2E8F0" },
  actionIcon: { width: 45, height: 45, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  greenIcon: { backgroundColor: "#ECFDF5" },
  blueIcon: { backgroundColor: "#EFF6FF" },
  actionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 14, color: "#0F172A" },
  actionText: { fontFamily: "PoppinsRegular", fontSize: 9.5, lineHeight: 14, color: "#64748B", marginTop: 4 },
  actionArrow: { position: "absolute", bottom: 13, right: 14, width: 30, height: 30, borderRadius: 10, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center" },
  activityCard: { minHeight: 83, backgroundColor: "#FFFFFF", borderRadius: 17, borderWidth: 1, borderColor: "#E2E8F0", padding: 12, flexDirection: "row", alignItems: "center", marginBottom: 10 },
  activityIcon: { width: 48, height: 48, borderRadius: 15, alignItems: "center", justifyContent: "center", marginRight: 11 },
  activityGreen: { backgroundColor: "#ECFDF5" },
  activityOrange: { backgroundColor: "#FFF7ED" },
  activityContent: { flex: 1 },
  activityTitle: { fontFamily: "PoppinsSemiBold", fontSize: 12, color: "#0F172A" },
  activityDescription: { fontFamily: "PoppinsRegular", fontSize: 9.5, color: "#64748B", marginTop: 2 },
  activityTime: { fontFamily: "PoppinsRegular", fontSize: 8.5, color: "#94A3B8", marginTop: 2 },
  completedBadge: { backgroundColor: "#ECFDF5", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, alignSelf: "flex-start" },
  completedText: { fontFamily: "PoppinsMedium", fontSize: 8, color: "#059669" },
  bottomSpace: { height: 25 },
});