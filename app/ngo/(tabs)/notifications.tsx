import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect } from "expo-router";
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock3,
  HeartHandshake,
  PackageCheck,
  Sparkles,
  Truck,
  Utensils,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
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

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

type NotificationType = "donation" | "pickup" | "success" | "system";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  time: string;
  type: NotificationType;
  unread?: boolean;
};

export default function NgoNotificationsScreen() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => item.unread).length;
  }, [notifications]);

  // =====================================================
  // HELPER: FORMAT TIME AGO
  // =====================================================
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "Yesterday";
    return date.toLocaleDateString();
  };

  // =====================================================
  // FETCH NOTIFICATIONS FROM BACKEND
  // =====================================================
  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem("sharemeal_token");
      if (!token) return;

      const response = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        // Map backend data to your UI format
        const mappedData: NotificationItem[] = response.data.notifications.map((n: any) => {
          let nType: NotificationType = "system";
          if (n.title.includes("Delivered") || n.title.includes("Arrived")) nType = "success";
          else if (n.title.includes("Pickup") || n.title.includes("Reminder")) nType = "pickup";
          else if (n.title.includes("Donation")) nType = "donation";

          return {
            id: n._id,
            title: n.title,
            message: n.message,
            time: formatTimeAgo(n.createdAt),
            type: nType,
            unread: !n.isRead
          };
        });
        setNotifications(mappedData);
      }
    } catch (error) {
      console.log("Error fetching notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [])
  );

  // =====================================================
  // OPEN NOTIFICATION
  // =====================================================
  const handleNotificationPress = (notification: NotificationItem) => {
    // Mark selected notification as read locally
    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id ? { ...item, unread: false } : item
      )
    );

    if (notification.type === "donation") {
      Alert.alert(
        "New Donation 🍱",
        `${notification.message}\n\nDonation details are ready to review.`,
        [
          { text: "Close", style: "cancel" },
          {
            text: "View Donation",
            onPress: () => {
              Alert.alert("Donation", "Donation details screen will be connected later.");
            },
          },
        ]
      );
      return;
    }

    if (notification.type === "pickup") {
      Alert.alert(
        "Pickup Reminder 🚚",
        `${notification.message}\n\nPlease make sure your pickup is completed on time.`,
        [
          { text: "Close", style: "cancel" },
          {
            text: "View Pickup",
            onPress: () => {
              Alert.alert("Pickup", "Pickup details screen will be connected later.");
            },
          },
        ]
      );
      return;
    }

    if (notification.type === "success") {
      Alert.alert("Donation Successful 🎉", notification.message, [{ text: "OK", style: "default" }]);
      return;
    }

    Alert.alert("ShareMeal Update 💚", notification.message, [{ text: "OK", style: "default" }]);
  };

  // =====================================================
  // MARK ALL AS READ (CALLS BACKEND API)
  // =====================================================
  const handleMarkAllRead = async () => {
    if (unreadCount === 0) {
      Alert.alert("All caught up", "There are no unread notifications.");
      return;
    }

    // Local UI update
    setNotifications((current) =>
      current.map((item) => ({ ...item, unread: false }))
    );

    // Backend API call
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      if (token) {
        await axios.put(`${BASE_URL}/api/notifications/mark-read`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (error) {
      console.log("Error marking all read in DB:", error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* =================================================
            HEADER
        ================================================= */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>NGO NETWORK</Text>
            <Text style={styles.title}>Notifications</Text>
            <Text style={styles.subtitle}>Stay updated with your donations and pickups.</Text>
          </View>

          <View style={styles.headerIcon}>
            <Bell size={23} color="#10B981" strokeWidth={2.2} />
            {unreadCount > 0 && <View style={styles.headerDot} />}
          </View>
        </View>

        {/* =================================================
            SUMMARY CARD
        ================================================= */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Sparkles size={23} color="#6EE7B7" strokeWidth={2} />
          </View>

          <View style={styles.summaryContent}>
            <Text style={styles.summaryLabel}>SHAREMEAL UPDATES</Text>
            <Text style={styles.summaryTitle}>
              {unreadCount === 0
                ? "You're all caught up"
                : `You have ${unreadCount} new ${unreadCount === 1 ? "update" : "updates"}`}
            </Text>
            <Text style={styles.summaryText}>
              {unreadCount === 0
                ? "You have no unread notifications right now."
                : "New donations and pickup activities need your attention."}
            </Text>
          </View>

          {unreadCount > 0 && (
            <View style={styles.summaryBadge}>
              <Text style={styles.summaryBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        {/* =================================================
            SECTION HEADER
        ================================================= */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent notifications</Text>
            <Text style={styles.sectionSubtitle}>Your latest ShareMeal activity</Text>
          </View>

          <TouchableOpacity activeOpacity={0.75} onPress={handleMarkAllRead}>
            <Text style={styles.markText}>Mark all read</Text>
          </TouchableOpacity>
        </View>

        {/* =================================================
            NOTIFICATION LIST
        ================================================= */}
        {isLoading ? (
          <View style={{ alignItems: "center", marginTop: 40 }}>
            <ActivityIndicator size="large" color="#10B981" />
            <Text style={{ marginTop: 10, color: "#64748B" }}>Fetching messages...</Text>
          </View>
        ) : notifications.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: 40 }}>
            <Bell size={40} color="#CBD5E1" />
            <Text style={{ marginTop: 15, fontFamily: "PoppinsMedium", color: "#64748B" }}>No notifications yet.</Text>
          </View>
        ) : (
          notifications.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.82}
              style={[styles.notificationCard, item.unread && styles.unreadCard]}
              onPress={() => handleNotificationPress(item)}
            >
              <NotificationIcon type={item.type} />

              <View style={styles.notificationContent}>
                <View style={styles.titleRow}>
                  <Text style={styles.notificationTitle}>{item.title}</Text>
                  {item.unread && <View style={styles.unreadDot} />}
                </View>

                <Text style={styles.notificationMessage}>{item.message}</Text>

                <View style={styles.timeRow}>
                  <Clock3 size={13} color="#94A3B8" strokeWidth={2} />
                  <Text style={styles.timeText}>{item.time}</Text>
                </View>
              </View>

              <ChevronRight size={18} color="#CBD5E1" strokeWidth={2} />
            </TouchableOpacity>
          ))
        )}

        {/* =================================================
            IMPACT CARD
        ================================================= */}
        <View style={styles.impactCard}>
          <View style={styles.impactIcon}>
            <HeartHandshake size={22} color="#10B981" strokeWidth={2} />
          </View>

          <View style={styles.impactContent}>
            <Text style={styles.impactTitle}>Keep making an impact 💚</Text>
            <Text style={styles.impactText}>
              Every donation you collect helps turn surplus food into meaningful meals.
            </Text>
          </View>
        </View>

        {/* =================================================
            QUICK INFO
        ================================================= */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.quickInfo}
          onPress={() => {
            Alert.alert(
              "Donation Alerts",
              "Check notifications regularly to accept urgent food donations near your NGO."
            );
          }}
        >
          <View style={styles.quickIcon}>
            <PackageCheck size={20} color="#10B981" strokeWidth={2} />
          </View>

          <View style={styles.quickContent}>
            <Text style={styles.quickTitle}>Don't miss new donations</Text>
            <Text style={styles.quickText}>
              Check notifications regularly to accept urgent food donations near your NGO.
            </Text>
          </View>

          <ChevronRight size={18} color="#86EFAC" strokeWidth={2} />
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* =========================================================
   NOTIFICATION ICON
========================================================= */
function NotificationIcon({ type }: { type: NotificationType }) {
  if (type === "donation") {
    return (
      <View style={[styles.notificationIcon, styles.greenIcon]}>
        <Utensils size={22} color="#10B981" strokeWidth={2.2} />
      </View>
    );
  }

  if (type === "pickup") {
    return (
      <View style={[styles.notificationIcon, styles.blueIcon]}>
        <Truck size={22} color="#2563EB" strokeWidth={2.2} />
      </View>
    );
  }

  if (type === "success") {
    return (
      <View style={[styles.notificationIcon, styles.successIcon]}>
        <CheckCircle2 size={22} color="#10B981" strokeWidth={2.2} />
      </View>
    );
  }

  return (
    <View style={[styles.notificationIcon, styles.purpleIcon]}>
      <HeartHandshake size={22} color="#7C3AED" strokeWidth={2.2} />
    </View>
  );
}

/* =========================================================
   STYLES
========================================================= */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 110 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  headerContent: { flex: 1 },
  eyebrow: { fontFamily: "PoppinsMedium", fontSize: 10, letterSpacing: 1.3, color: "#10B981", marginBottom: 3 },
  title: { fontFamily: "PoppinsBold", fontSize: 28, lineHeight: 36, color: "#0F172A" },
  subtitle: { fontFamily: "PoppinsRegular", fontSize: 10.5, lineHeight: 16, color: "#64748B", marginTop: 2 },
  headerIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5", alignItems: "center", justifyContent: "center", marginLeft: 12, position: "relative" },
  headerDot: { position: "absolute", width: 8, height: 8, borderRadius: 4, backgroundColor: "#EF4444", top: 9, right: 9, borderWidth: 1.5, borderColor: "#ECFDF5" },
  summaryCard: { backgroundColor: "#064E3B", borderRadius: 23, padding: 17, flexDirection: "row", alignItems: "center", marginBottom: 27, overflow: "hidden" },
  summaryIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.11)", alignItems: "center", justifyContent: "center", marginRight: 12 },
  summaryContent: { flex: 1 },
  summaryLabel: { fontFamily: "PoppinsMedium", fontSize: 8.5, letterSpacing: 1, color: "#6EE7B7" },
  summaryTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: "#FFFFFF", marginTop: 2 },
  summaryText: { fontFamily: "PoppinsRegular", fontSize: 9, lineHeight: 13, color: "#A7F3D0", marginTop: 3 },
  summaryBadge: { width: 36, height: 36, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center", marginLeft: 8 },
  summaryBadgeText: { fontFamily: "PoppinsBold", fontSize: 14, color: "#FFFFFF" },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 13 },
  sectionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 17, color: "#0F172A" },
  sectionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#94A3B8", marginTop: 2 },
  markText: { fontFamily: "PoppinsSemiBold", fontSize: 9.5, color: "#059669", marginBottom: 2 },
  notificationCard: { backgroundColor: "#FFFFFF", borderRadius: 19, borderWidth: 1, borderColor: "#E2E8F0", padding: 14, flexDirection: "row", alignItems: "center", marginBottom: 11, shadowColor: "#0F172A", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.035, shadowRadius: 8, elevation: 1 },
  unreadCard: { borderColor: "#D1FAE5", backgroundColor: "#FEFFFE" },
  notificationIcon: { width: 49, height: 49, borderRadius: 15, alignItems: "center", justifyContent: "center", marginRight: 12 },
  greenIcon: { backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5" },
  blueIcon: { backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#DBEAFE" },
  successIcon: { backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5" },
  purpleIcon: { backgroundColor: "#F5F3FF", borderWidth: 1, borderColor: "#EDE9FE" },
  notificationContent: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center" },
  notificationTitle: { fontFamily: "PoppinsSemiBold", fontSize: 12.5, color: "#0F172A", flexShrink: 1 },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#10B981", marginLeft: 6 },
  notificationMessage: { fontFamily: "PoppinsRegular", fontSize: 9.5, lineHeight: 14, color: "#64748B", marginTop: 3, paddingRight: 4 },
  timeRow: { flexDirection: "row", alignItems: "center", marginTop: 7 },
  timeText: { fontFamily: "PoppinsRegular", fontSize: 8.5, color: "#94A3B8", marginLeft: 4 },
  impactCard: { backgroundColor: "#FFFFFF", borderRadius: 19, borderWidth: 1, borderColor: "#D1FAE5", padding: 15, flexDirection: "row", alignItems: "center", marginTop: 13 },
  impactIcon: { width: 45, height: 45, borderRadius: 14, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 11 },
  impactContent: { flex: 1 },
  impactTitle: { fontFamily: "PoppinsSemiBold", fontSize: 12.5, color: "#0F172A" },
  impactText: { fontFamily: "PoppinsRegular", fontSize: 9, lineHeight: 13, color: "#64748B", marginTop: 3 },
  quickInfo: { backgroundColor: "#F0FDF4", borderRadius: 18, padding: 14, flexDirection: "row", alignItems: "center", marginTop: 12, borderWidth: 1, borderColor: "#DCFCE7" },
  quickIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", marginRight: 10 },
  quickContent: { flex: 1 },
  quickTitle: { fontFamily: "PoppinsSemiBold", fontSize: 11.5, color: "#14532D" },
  quickText: { fontFamily: "PoppinsRegular", fontSize: 9, lineHeight: 13, color: "#4D7C0F", marginTop: 2 },
  bottomSpace: { height: 25 },
});