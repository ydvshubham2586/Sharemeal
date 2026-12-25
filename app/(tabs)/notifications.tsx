import { Bell, CheckCircle2, ChevronRight, Sparkles, Truck } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type NotificationType = "accepted" | "pickup" | "milestone" | "system";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  time: string;
  type: NotificationType;
  unread: boolean;
};

const initialNotifications: NotificationItem[] = [
  {
    id: "1",
    title: "Donation Accepted! 🎉",
    message: "Hope Foundation has accepted your donation of Cooked Food.",
    time: "5 mins ago",
    type: "accepted",
    unread: true,
  },
  {
    id: "2",
    title: "Driver Arriving Soon 🚚",
    message: "The NGO volunteer is 10 minutes away from your location.",
    time: "15 mins ago",
    type: "pickup",
    unread: true,
  },
  {
    id: "3",
    title: "Impact Milestone Reached 🏆",
    message: "You've successfully shared 100+ meals. Thank you for your generosity!",
    time: "Yesterday",
    type: "milestone",
    unread: false,
  },
  {
    id: "4",
    title: "Welcome to ShareMeal 💚",
    message: "Complete your profile to unlock tax-saving certificates for your donations.",
    time: "2 days ago",
    type: "system",
    unread: false,
  },
];

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => item.unread).length;
  }, [notifications]);

  const handleNotificationPress = (item: NotificationItem) => {
    // Mark as read
    setNotifications((curr) =>
      curr.map((notif) => (notif.id === item.id ? { ...notif, unread: false } : notif))
    );

    // Show Alert based on type
    let title = "";
    let msg = item.message;

    if (item.type === "accepted") title = "Donation Accepted";
    else if (item.type === "pickup") title = "Pickup Status";
    else if (item.type === "milestone") title = "Milestone Unlocked!";
    else title = "ShareMeal Update";

    Alert.alert(title, msg, [{ text: "Awesome!", style: "default" }]);
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0) {
      Alert.alert("All caught up!", "You have no new notifications.");
      return;
    }
    setNotifications((curr) => curr.map((notif) => ({ ...notif, unread: false })));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>STAY UPDATED</Text>
            <Text style={styles.title}>Notifications</Text>
            <Text style={styles.subtitle}>Track your donations and pickups.</Text>
          </View>
          <View style={styles.headerIcon}>
            <Bell size={23} color="#10B981" strokeWidth={2.2} />
            {unreadCount > 0 && <View style={styles.headerDot} />}
          </View>
        </View>

        {/* SUMMARY CARD */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Sparkles size={23} color="#6EE7B7" strokeWidth={2} />
          </View>
          <View style={styles.summaryContent}>
            <Text style={styles.summaryLabel}>YOUR ALERTS</Text>
            <Text style={styles.summaryTitle}>
              {unreadCount === 0 ? "You're all caught up" : `You have ${unreadCount} new updates`}
            </Text>
            <Text style={styles.summaryText}>
              {unreadCount === 0 ? "No pending actions right now." : "Tap on a notification to view details."}
            </Text>
          </View>
          {unreadCount > 0 && (
            <View style={styles.summaryBadge}>
              <Text style={styles.summaryBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        {/* SECTION HEADER */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent updates</Text>
            <Text style={styles.sectionSubtitle}>From NGOs and ShareMeal</Text>
          </View>
          <TouchableOpacity activeOpacity={0.7} onPress={handleMarkAllRead}>
            <Text style={styles.markText}>Mark all read</Text>
          </TouchableOpacity>
        </View>

        {/* NOTIFICATION LIST */}
        {notifications.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            style={[styles.notificationCard, item.unread && styles.unreadCard]}
            onPress={() => handleNotificationPress(item)}
          >
            <NotificationIcon type={item.type} />
            
            <View style={styles.notificationContent}>
              <View style={styles.titleRow}>
                <Text style={styles.notificationTitle}>{item.title}</Text>
                {item.unread && <View style={styles.unreadDot} />}
              </View>
              <Text style={styles.notificationMessage} numberOfLines={2}>{item.message}</Text>
              <Text style={styles.timeText}>{item.time}</Text>
            </View>

            <ChevronRight size={18} color="#CBD5E1" />
          </TouchableOpacity>
        ))}

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* HELPER COMPONENT FOR ICON */
function NotificationIcon({ type }: { type: NotificationType }) {
  if (type === "accepted") {
    return (
      <View style={[styles.iconBox, { backgroundColor: "#ECFDF5", borderColor: "#D1FAE5" }]}>
        <CheckCircle2 size={22} color="#10B981" strokeWidth={2.2} />
      </View>
    );
  }
  if (type === "pickup") {
    return (
      <View style={[styles.iconBox, { backgroundColor: "#FFF7ED", borderColor: "#FFEDD5" }]}>
        <Truck size={22} color="#F59E0B" strokeWidth={2.2} />
      </View>
    );
  }
  if (type === "milestone") {
    return (
      <View style={[styles.iconBox, { backgroundColor: "#EFF6FF", borderColor: "#DBEAFE" }]}>
        <Sparkles size={22} color="#3B82F6" strokeWidth={2.2} />
      </View>
    );
  }
  return (
    <View style={[styles.iconBox, { backgroundColor: "#F8FAFC", borderColor: "#E2E8F0" }]}>
      <Bell size={22} color="#64748B" strokeWidth={2.2} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 110 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  headerContent: { flex: 1 },
  eyebrow: { fontFamily: "PoppinsSemiBold", fontSize: 10, letterSpacing: 1.3, color: "#10B981", marginBottom: 3 },
  title: { fontFamily: "PoppinsBold", fontSize: 28, color: "#0F172A" },
  subtitle: { fontFamily: "PoppinsRegular", fontSize: 11, color: "#64748B", marginTop: 2 },
  headerIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: "#ECFDF5", borderWidth: 1, borderColor: "#D1FAE5", alignItems: "center", justifyContent: "center", marginLeft: 12 },
  headerDot: { position: "absolute", width: 8, height: 8, borderRadius: 4, backgroundColor: "#EF4444", top: 10, right: 11, borderWidth: 1.5, borderColor: "#ECFDF5" },

  summaryCard: { backgroundColor: "#064E3B", borderRadius: 23, padding: 17, flexDirection: "row", alignItems: "center", marginBottom: 25 },
  summaryIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.11)", alignItems: "center", justifyContent: "center", marginRight: 12 },
  summaryContent: { flex: 1 },
  summaryLabel: { fontFamily: "PoppinsMedium", fontSize: 9, letterSpacing: 1, color: "#6EE7B7" },
  summaryTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: "#FFFFFF", marginTop: 2 },
  summaryText: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#A7F3D0", marginTop: 3 },
  summaryBadge: { width: 36, height: 36, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center", marginLeft: 8 },
  summaryBadgeText: { fontFamily: "PoppinsBold", fontSize: 14, color: "#FFFFFF" },

  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 13 },
  sectionTitle: { fontFamily: "PoppinsBold", fontSize: 17, color: "#0F172A" },
  sectionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#94A3B8", marginTop: 2 },
  markText: { fontFamily: "PoppinsSemiBold", fontSize: 10, color: "#059669", marginBottom: 2 },

  notificationCard: { backgroundColor: "#FFFFFF", borderRadius: 19, borderWidth: 1, borderColor: "#E2E8F0", padding: 14, flexDirection: "row", alignItems: "center", marginBottom: 11, shadowColor: "#0F172A", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  unreadCard: { borderColor: "#D1FAE5", backgroundColor: "#F0FDF4" },
  
  iconBox: { width: 49, height: 49, borderRadius: 15, borderWidth: 1, alignItems: "center", justifyContent: "center", marginRight: 12 },
  notificationContent: { flex: 1, marginRight: 5 },
  titleRow: { flexDirection: "row", alignItems: "center" },
  notificationTitle: { fontFamily: "PoppinsSemiBold", fontSize: 13, color: "#0F172A", flexShrink: 1 },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#10B981", marginLeft: 6 },
  notificationMessage: { fontFamily: "PoppinsRegular", fontSize: 10, lineHeight: 15, color: "#64748B", marginTop: 3 },
  timeText: { fontFamily: "PoppinsMedium", fontSize: 9, color: "#94A3B8", marginTop: 6 },

  bottomSpace: { height: 25 },
});