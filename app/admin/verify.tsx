import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router, useFocusEffect } from "expo-router";
import { ArrowLeft, Building2, CheckCircle, FileText, Mail, MapPin, XCircle } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, Modal, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

type NGO = {
  _id: string;
  name: string;
  email: string;
  location?: string;
  documentUrl?: string; // Backend se aane wali photo ka URL
  createdAt: string;
};

export default function VerifyNgosScreen() {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  
  // Image Viewer ke liye states
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fetchPendingNgos = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/api/admin/pending-ngos`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setNgos(response.data.ngos);
      }
    } catch (error) {
      console.log("Fetch NGOs Error:", error);
      Alert.alert("Error", "Could not fetch pending NGOs");
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchPendingNgos(); }, []));

  const handleAction = async (id: string, action: "approve" | "reject") => {
    Alert.alert(
      `${action === "approve" ? "Approve" : "Reject"} NGO?`,
      `Are you sure you want to ${action} this NGO?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Do it",
          style: action === "reject" ? "destructive" : "default",
          onPress: async () => {
            try {
              setActionLoading(id);
              const token = await AsyncStorage.getItem("token");
              const endpoint = action === "approve" ? `/api/admin/verify-ngo/${id}` : `/api/admin/reject-ngo/${id}`;
              const method = action === "approve" ? axios.put : axios.delete;

              const response = await method(`${BASE_URL}${endpoint}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
              });

              if (response.data.success) {
                Alert.alert("Success", response.data.message);
                setNgos((prev) => prev.filter((ngo) => ngo._id !== id));
              }
            } catch (error) {
              Alert.alert("Error", `Failed to ${action} NGO.`);
            } finally {
              setActionLoading(null);
            }
          }
        }
      ]
    );
  };

  // Image kholne ka function
  const openDocument = (url: string | undefined) => {
    if (!url) {
      Alert.alert("No Document", "This NGO has not uploaded any verification document.");
      return;
    }
    setSelectedImage(url);
    setIsModalVisible(true);
  };

  const renderItem = ({ item }: { item: NGO }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.iconBox}>
          <Building2 size={24} color="#3B82F6" />
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.ngoName}>{item.name}</Text>
          <Text style={styles.dateText}>Applied on: {new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
      </View>

      <View style={styles.detailsBox}>
        <View style={styles.detailRow}>
          <Mail size={14} color="#64748B" />
          <Text style={styles.detailText}>{item.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <MapPin size={14} color="#64748B" />
          <Text style={styles.detailText}>{item.location || "Location not provided"}</Text>
        </View>
        
        {/* NAYA BUTTON: VIEW DOCUMENT */}
        <TouchableOpacity style={styles.documentBtn} onPress={() => openDocument(item.documentUrl)}>
           <FileText size={16} color="#3B82F6" />
           <Text style={styles.documentBtnText}>View Uploaded Proof</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity 
          style={[styles.btn, styles.rejectBtn]} 
          disabled={actionLoading === item._id}
          onPress={() => handleAction(item._id, "reject")}
        >
          {actionLoading === item._id ? <ActivityIndicator color="#EF4444" size="small"/> : <XCircle size={18} color="#EF4444" />}
          <Text style={styles.rejectText}>Reject</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.btn, styles.approveBtn]} 
          disabled={actionLoading === item._id}
          onPress={() => handleAction(item._id, "approve")}
        >
          {actionLoading === item._id ? <ActivityIndicator color="#FFFFFF" size="small"/> : <CheckCircle size={18} color="#FFFFFF" />}
          <Text style={styles.approveText}>Approve NGO</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Pending Approvals</Text>
          <Text style={styles.subtitle}>Review & Verify new NGOs</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={{ marginTop: 10, color: "#64748B" }}>Fetching pending NGOs...</Text>
        </View>
      ) : ngos.length === 0 ? (
        <View style={styles.centerBox}>
          <CheckCircle size={50} color="#10B981" />
          <Text style={styles.emptyTitle}>All Caught Up!</Text>
          <Text style={styles.emptyText}>There are no pending NGOs to verify.</Text>
        </View>
      ) : (
        <FlatList
          data={ngos}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* NAYA COMPONENT: IMAGE VIEWER MODAL */}
      <Modal visible={isModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalBg}>
          <TouchableOpacity style={styles.closeModalBtn} onPress={() => setIsModalVisible(false)}>
            <XCircle size={32} color="#FFFFFF" />
          </TouchableOpacity>
          {selectedImage && (
            <Image 
              source={{ uri: selectedImage }} 
              style={styles.fullImage} 
              resizeMode="contain" 
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20, backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  backBtn: { marginRight: 15, padding: 5 },
  title: { fontSize: 20, fontWeight: "bold", color: "#0F172A" },
  subtitle: { fontSize: 12, color: "#64748B", marginTop: 2 },
  list: { padding: 20, paddingBottom: 40 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: "#E2E8F0" },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  iconBox: { width: 50, height: 50, borderRadius: 12, backgroundColor: "#EFF6FF", alignItems: "center", justifyContent: "center", marginRight: 12 },
  infoBox: { flex: 1 },
  ngoName: { fontSize: 16, fontWeight: "bold", color: "#0F172A" },
  dateText: { fontSize: 11, color: "#94A3B8", marginTop: 2 },
  detailsBox: { backgroundColor: "#F8FAFC", padding: 12, borderRadius: 10, marginBottom: 15 },
  detailRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  detailText: { fontSize: 12, color: "#475569", marginLeft: 8 },
  documentBtn: { flexDirection: "row", alignItems: "center", marginTop: 10, padding: 10, backgroundColor: "#DBEAFE", borderRadius: 8, alignSelf: "flex-start" },
  documentBtnText: { color: "#1D4ED8", fontSize: 12, fontWeight: "bold", marginLeft: 6 },
  actionRow: { flexDirection: "row", justifyContent: "space-between" },
  btn: { flex: 1, height: 44, borderRadius: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1 },
  rejectBtn: { backgroundColor: "#FEF2F2", borderColor: "#FECACA", marginRight: 8 },
  rejectText: { color: "#EF4444", fontWeight: "bold", marginLeft: 6 },
  approveBtn: { backgroundColor: "#10B981", borderColor: "#10B981", marginLeft: 8 },
  approveText: { color: "#FFFFFF", fontWeight: "bold", marginLeft: 6 },
  centerBox: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", color: "#0F172A", marginTop: 15 },
  emptyText: { fontSize: 14, color: "#64748B", marginTop: 5 },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.9)", justifyContent: "center", alignItems: "center" },
  closeModalBtn: { position: "absolute", top: 50, right: 20, zIndex: 10, padding: 10 },
  fullImage: { width: "95%", height: "80%" }
});