import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router, useFocusEffect } from "expo-router";
import { ArrowLeft, Bell, CheckCircle2, Clock, PackageCheck } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";
const PRIMARY = "#10B981"; // Green color
const TEXT_MAIN = "#0F172A";
const TEXT_MUTED = "#64748B";

type Notification = {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ==========================================
  // FETCH NOTIFICATIONS & MARK AS READ
  // ==========================================
  const fetchAndMarkNotifications = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem("sharemeal_token");
      if (!token) return;

      // 1. Fetch Notifications
      const response = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setNotifications(response.data.notifications);

        // 2. Agar koi Unread (0) hai, toh usko Read mark kar do
        if (response.data.unreadCount > 0) {
          await axios.put(`${BASE_URL}/api/notifications/mark-read`, {}, {
            headers: { Authorization: `Bearer ${token}` }
          });
        }
      }
    } catch (error) {
      console.log("Error fetching notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAndMarkNotifications();
    }, [])
  );

  // Time formatter helper
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " • " + date.toLocaleDateString();
  };

  const renderItem = ({ item }: { item: Notification }) => (
    <View style={[styles.notificationCard, !item.isRead && styles.unreadCard]}>
      <View style={styles.iconContainer}>
        {item.title.includes("Delivered") ? (
          <CheckCircle2 size={24} color={PRIMARY} />
        ) : (
          <PackageCheck size={24} color="#3B82F6" />
        )}
      </View>
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.message}>{item.message}</Text>
        <View style={styles.timeRow}>
          <Clock size={12} color={TEXT_MUTED} style={{ marginRight: 4 }} />
          <Text style={styles.timeText}>{formatTime(item.createdAt)}</Text>
        </View>
      </View>
      {!item.isRead && <View style={styles.unreadDot} />}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color={TEXT_MAIN} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 40 }} /> {/* Empty view for balance */}
      </View>

      {/* LIST */}
      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={PRIMARY} />
          <Text style={styles.loadingText}>Fetching messages...</Text>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centerBox}>
          <View style={styles.emptyIconBox}>
            <Bell size={40} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>All Caught Up!</Text>
          <Text style={styles.emptyText}>You have no new notifications.</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between", 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'ios' ? 60 : 30, 
    paddingBottom: 15, 
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0"
  },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: TEXT_MAIN },
  listContent: { padding: 20, paddingBottom: 40 },
  notificationCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  unreadCard: {
    backgroundColor: "#F0FDF4", // Light green for unread
    borderColor: "#DCFCE7",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  contentContainer: { flex: 1, justifyContent: "center" },
  title: { fontSize: 15, fontWeight: "bold", color: TEXT_MAIN, marginBottom: 4 },
  message: { fontSize: 13, color: "#475569", lineHeight: 18, marginBottom: 8 },
  timeRow: { flexDirection: "row", alignItems: "center" },
  timeText: { fontSize: 11, color: TEXT_MUTED },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: PRIMARY,
    position: "absolute",
    top: 16,
    right: 16,
  },
  centerBox: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
  emptyIconBox: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", color: TEXT_MAIN, marginBottom: 8 },
  emptyText: { fontSize: 14, color: TEXT_MUTED, textAlign: "center" },
  loadingText: { marginTop: 12, fontSize: 14, color: TEXT_MUTED }
});