import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router, useFocusEffect } from "expo-router";
import { ArrowLeft, Building2, Heart, ShieldAlert, Trash2, Users } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

type UserItem = {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export default function ManageUsersScreen() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      // BUG FIX: Changed 'sharemeal_token' to 'token'
      const token = await AsyncStorage.getItem("token"); 
      const response = await axios.get(`${BASE_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setUsers(response.data.users);
        setFilteredUsers(response.data.users);
      }
    } catch (error) {
      console.log("Fetch Users Error:", error);
      Alert.alert("Error", "Could not fetch users list.");
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchUsers(); }, []));

  // ==========================================
  // FILTER LOGIC
  // ==========================================
  const handleFilter = (role: string) => {
    setActiveFilter(role);
    if (role === "all") {
      setFilteredUsers(users);
    } else {
      setFilteredUsers(users.filter(u => u.role === role));
    }
  };

  // ==========================================
  // DELETE USER LOGIC
  // ==========================================
  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      "Delete User?",
      `Are you sure you want to permanently delete ${name}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeletingId(id);
              // BUG FIX: Changed 'sharemeal_token' to 'token'
              const token = await AsyncStorage.getItem("token"); 
              const res = await axios.delete(`${BASE_URL}/api/admin/users/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.data.success) {
                // UI se turant hata do
                const newList = users.filter(u => u._id !== id);
                setUsers(newList);
                if (activeFilter === "all") setFilteredUsers(newList);
                else setFilteredUsers(newList.filter(u => u.role === activeFilter));
              }
            } catch (error: any) {
              Alert.alert("Error", error.response?.data?.message || "Failed to delete user.");
            } finally {
              setDeletingId(null);
            }
          }
        }
      ]
    );
  };

  // ==========================================
  // UI COMPONENTS
  // ==========================================
  const renderItem = ({ item }: { item: UserItem }) => {
    // Role ke hisaab se Icon aur Color set karna
    const getRoleUI = (role: string) => {
      switch (role) {
        case 'donor': return { icon: <Heart size={20} color="#F43F5E" />, bg: "#FFE4E6", label: "Donor" };
        case 'ngo': return { icon: <Building2 size={20} color="#3B82F6" />, bg: "#DBEAFE", label: "NGO" };
        case 'admin': return { icon: <ShieldAlert size={20} color="#8B5CF6" />, bg: "#EDE9FE", label: "Admin" };
        default: return { icon: <Users size={20} color="#F59E0B" />, bg: "#FEF3C7", label: "Volunteer" };
      }
    };
    const ui = getRoleUI(item.role);

    return (
      <View style={styles.userCard}>
        <View style={[styles.iconBox, { backgroundColor: ui.bg }]}>
          {ui.icon}
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <View style={styles.roleTag}>
            <Text style={styles.roleText}>{ui.label}</Text>
          </View>
        </View>
        
        {item.role !== 'admin' && (
          <TouchableOpacity 
            style={styles.deleteBtn}
            onPress={() => handleDelete(item._id, item.name)}
            disabled={deletingId === item._id}
          >
            {deletingId === item._id ? <ActivityIndicator size="small" color="#EF4444"/> : <Trash2 size={20} color="#EF4444" />}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Manage Users</Text>
          <Text style={styles.subtitle}>Total Users: {users.length}</Text>
        </View>
      </View>

      {/* FILTERS */}
      <View style={styles.filterContainer}>
        <TouchableOpacity style={[styles.filterBtn, activeFilter === 'all' && styles.activeFilter]} onPress={() => handleFilter('all')}>
          <Text style={[styles.filterText, activeFilter === 'all' && styles.activeFilterText]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, activeFilter === 'donor' && styles.activeFilter]} onPress={() => handleFilter('donor')}>
          <Text style={[styles.filterText, activeFilter === 'donor' && styles.activeFilterText]}>Donors</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, activeFilter === 'ngo' && styles.activeFilter]} onPress={() => handleFilter('ngo')}>
          <Text style={[styles.filterText, activeFilter === 'ngo' && styles.activeFilterText]}>NGOs</Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      ) : filteredUsers.length === 0 ? (
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>No users found in this category.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 15, backgroundColor: "#FFFFFF" },
  backBtn: { marginRight: 15, padding: 5 },
  title: { fontSize: 20, fontWeight: "bold", color: "#0F172A" },
  subtitle: { fontSize: 12, color: "#64748B", marginTop: 2 },
  filterContainer: { flexDirection: "row", paddingHorizontal: 20, paddingVertical: 12, backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#F1F5F9", marginRight: 10 },
  activeFilter: { backgroundColor: "#10B981" },
  filterText: { fontSize: 13, fontWeight: "600", color: "#475569" },
  activeFilterText: { color: "#FFFFFF" },
  list: { padding: 20, paddingBottom: 40 },
  userCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 16, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: "#E2E8F0" },
  iconBox: { width: 50, height: 50, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 15 },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: "bold", color: "#0F172A" },
  userEmail: { fontSize: 12, color: "#64748B", marginTop: 2, marginBottom: 6 },
  roleTag: { alignSelf: "flex-start", backgroundColor: "#F1F5F9", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  roleText: { fontSize: 10, fontWeight: "bold", color: "#475569", textTransform: "uppercase" },
  deleteBtn: { padding: 10, backgroundColor: "#FEF2F2", borderRadius: 10 },
  centerBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 14, color: "#64748B" }
});