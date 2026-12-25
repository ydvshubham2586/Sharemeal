import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router, useFocusEffect } from "expo-router";
import {
    Building2,
    CheckCircle2,
    ChevronRight,
    Clock,
    MapPin,
    Navigation,
    Package,
    Power,
    Route,
    Timer,
    Truck,
    UserRound,
    X,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
    Alert,
    Image,
    Linking,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com"; 

const PRIMARY = "#059669";
const DARK_GREEN = "#064E3B";
const TEXT_MAIN = "#0F172A";
const TEXT_MUTED = "#64748B";
const BORDER_COLOR = "#E2E8F0";
const BACKGROUND = "#F8FAFC";
const ACCENT_ORANGE = "#D97706";

type VolunteerTask = {
  id: string;
  donor: string;
  ngoName: string;
  foodType: string;
  quantity: string;
  pickupLocation: string;
  dropLocation: string;
  distance: string;
  timeEst: string;
  pickupTime: string;
};

export default function VolunteerDashboard() {
  const [volunteerName, setVolunteerName] = useState("Rider");
  const [profileImage, setProfileImage] = useState<string | null>(null); 
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [availableRequests, setAvailableRequests] = useState<VolunteerTask[]>([]);
  const [activeTask, setActiveTask] = useState<VolunteerTask | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<VolunteerTask | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = await AsyncStorage.getItem("sharemeal_user");
        if (savedUser) {
          const user = JSON.parse(savedUser);
          if (user.name) setVolunteerName(user.name);
          if (user.profilePic) setProfileImage(user.profilePic); 
        }
      } catch (error) {
        console.log("Failed to load user:", error);
      }
    };
    loadUser();
  }, []);

  const fetchAvailablePickups = async () => {
    if (!isOnline) {
      setAvailableRequests([]);
      return;
    }

    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem("sharemeal_token");
      
      const response = await axios.get(`${BASE_URL}/api/donations/volunteer/available`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const mappedData: VolunteerTask[] = response.data.donations.map((d: any) => {
          const ngoObj = d.assignedNgo;
          const ngoAddress = ngoObj?.location || ngoObj?.address || "NGO Hub, Central City";
          const ngoTitle = ngoObj?.organizationName || ngoObj?.name || "Verified NGO Partner";

          return {
            id: d._id,
            donor: d.donor?.name || "Local Food Donor",
            ngoName: ngoTitle,
            foodType: d.foodType,
            quantity: d.quantity,
            pickupLocation: d.location || "Donor address details unavailable",
            dropLocation: ngoAddress,
            distance: "2.8 km", 
            timeEst: "12 mins",
            pickupTime: d.pickupTime || "ASAP",
          };
        });
        setAvailableRequests(mappedData);
      }
    } catch (error) {
      console.log("Error fetching available pickups:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAvailablePickups();
    }, [isOnline])
  );

  const toggleOnlineStatus = () => {
    const newStatus = !isOnline;
    setIsOnline(newStatus);
    if (newStatus) {
      Alert.alert("You're Online 🟢", "Scanning for nearby food rescue tasks.");
    }
  };

  const handleAcceptDelivery = async () => {
    if (!selectedRequest) return;
    const request = selectedRequest;
    
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      const response = await axios.put(
        `${BASE_URL}/api/donations/${request.id}/start-pickup`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSelectedRequest(null);
        setActiveTask(request);
        setAvailableRequests((prev) => prev.filter((req) => req.id !== request.id));
        Alert.alert("Task Assigned 🚚", `Proceed to pickup from ${request.donor}.`);
      }
    } catch (error: any) {
      Alert.alert("Notice", error.response?.data?.message || "Task might already be accepted by another rider.");
      setSelectedRequest(null);
      fetchAvailablePickups(); 
    }
  };

  const openMapNavigation = (address: string) => {
    if (!address || address === "Donor address details unavailable" || address === "NGO Hub, Central City") {
      Alert.alert("Missing Address", "There is no valid address provided for navigation.");
      return;
    }

    const url = Platform.select({
      ios: `maps:0,0?q=${encodeURIComponent(address)}`,
      android: `geo:0,0?q=${encodeURIComponent(address)}`,
    });

    if (url) {
      Linking.openURL(url).catch(() => {
        Alert.alert("Error", "Could not launch map navigation. Please check if a maps app is installed.");
      });
    }
  };

  const completeDropoff = async () => {
    if (!activeTask) return;
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      const response = await axios.put(
        `${BASE_URL}/api/donations/${activeTask.id}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        Alert.alert("Mission Accomplished 🎉", "Food delivered! 50 Points added to your account.", [
          { text: "Awesome", onPress: () => setActiveTask(null) }
        ]);
      }
    } catch (error: any) {
      console.log("Complete Dropoff Error:", error.response?.data || error.message);
      Alert.alert("Delivery Failed", error.response?.data?.message || "Could not complete delivery. Please try again.");
    }
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Log Out", 
        style: "destructive", 
        onPress: async () => {
          await AsyncStorage.clear();
          router.replace("/login");
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* PROFESSIONAL HEADER */}
      <View style={styles.header}>
        <View style={styles.headerProfile}>
          <TouchableOpacity activeOpacity={0.8} style={styles.avatar} onPress={handleLogout}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={{ width: 36, height: 36, borderRadius: 18 }} />
            ) : (
              <UserRound size={18} color={PRIMARY} />
            )}
          </TouchableOpacity>
          <View>
            <Text style={styles.greeting}>ACTIVE PARTNER</Text>
            <Text style={styles.name}>{volunteerName}</Text>
          </View>
        </View>

        <View style={styles.statusToggle}>
          <Text style={[styles.statusText, isOnline ? styles.onlineText : styles.offlineText]}>
            {isOnline ? "Online" : "Offline"}
          </Text>
          <Switch 
            value={isOnline} 
            onValueChange={toggleOnlineStatus} 
            trackColor={{ false: "#CBD5E1", true: "#A7F3D0" }} 
            thumbColor={isOnline ? PRIMARY : "#FFFFFF"} 
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* METRICS DASHBOARD */}
        <View style={styles.statsCard}>
          <View style={styles.statBox}>
            <Truck size={18} color={ACCENT_ORANGE} />
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Trips</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Package size={18} color={PRIMARY} />
            <Text style={styles.statValue}>250</Text>
            <Text style={styles.statLabel}>Meals Saved</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Timer size={18} color="#3B82F6" />
            <Text style={styles.statValue}>18h</Text>
            <Text style={styles.statLabel}>Active Time</Text>
          </View>
        </View>

        {/* ACTIVE TASK SECTION */}
        {activeTask && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Current Active Delivery</Text>
            <View style={styles.activeTaskCard}>
              <View style={styles.activeTaskHeader}>
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot}/>
                  <Text style={styles.liveText}>IN TRANSIT</Text>
                </View>
                <Text style={styles.taskId}>REF #{activeTask.id.slice(-6).toUpperCase()}</Text>
              </View>

              <View style={styles.routeContainer}>
                <View style={styles.routePoint}>
                  <View style={styles.routeIconPick}><View style={styles.innerDotPick}/></View>
                  <View style={styles.routeTextContainer}>
                    <Text style={styles.routeLabel}>PICKUP LOCATION</Text>
                    <Text style={styles.routeAddress}>{activeTask.donor}</Text>
                    <Text style={styles.routeSubtext}>{activeTask.pickupLocation}</Text>
                  </View>
                </View>
                
                <View style={styles.routeLine} />
                
                <View style={styles.routePoint}>
                  <View style={styles.routeIconDrop}><MapPin size={11} color="#FFFFFF" /></View>
                  <View style={styles.routeTextContainer}>
                    <Text style={styles.routeLabel}>DROP DESTINATION (NGO)</Text>
                    <Text style={styles.routeAddress}>{activeTask.ngoName}</Text>
                    <Text style={styles.routeSubtext}>{activeTask.dropLocation}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity 
                  style={[styles.navBtn, { backgroundColor: ACCENT_ORANGE }]} 
                  onPress={() => openMapNavigation(activeTask.pickupLocation)}
                >
                  <Navigation size={14} color="#FFFFFF" />
                  <Text style={styles.navBtnText}>Route: Donor</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.navBtn, { backgroundColor: '#2563EB' }]} 
                  onPress={() => openMapNavigation(activeTask.dropLocation)}
                >
                  <MapPin size={14} color="#FFFFFF" />
                  <Text style={styles.navBtnText}>Route: NGO</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.completeBtnFull} onPress={completeDropoff}>
                <CheckCircle2 size={16} color="#FFFFFF" />
                <Text style={styles.completeBtnText}>Mark Delivered</Text>
              </TouchableOpacity>

            </View>
          </View>
        )}

        {/* AVAILABLE TASKS LIST */}
        {!activeTask && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Available Requests</Text>
            
            {!isOnline ? (
              <View style={styles.placeholderCard}>
                <Power size={26} color="#94A3B8" />
                <Text style={styles.placeholderTitle}>You are currently offline</Text>
                <Text style={styles.placeholderSubtitle}>Toggle your status to online to start accepting food pickups.</Text>
              </View>
            ) : isLoading ? (
              <View style={styles.placeholderCard}>
                <Route size={26} color={PRIMARY} />
                <Text style={styles.placeholderTitle}>Scanning area...</Text>
                <Text style={styles.placeholderSubtitle}>Finding optimized food delivery tasks near you.</Text>
              </View>
            ) : availableRequests.length === 0 ? (
              <View style={styles.placeholderCard}>
                <CheckCircle2 size={26} color={PRIMARY} />
                <Text style={styles.placeholderTitle}>No Active Requests</Text>
                <Text style={styles.placeholderSubtitle}>Check back soon for new surplus food listings.</Text>
              </View>
            ) : (
              availableRequests.map((req) => (
                <TouchableOpacity 
                  key={req.id} 
                  style={styles.requestCard}
                  activeOpacity={0.85}
                  onPress={() => setSelectedRequest(req)}
                >
                  <View style={styles.reqCardHeader}>
                    <View style={styles.estBadge}>
                      <Clock size={11} color={ACCENT_ORANGE} style={{marginRight: 4}} />
                      <Text style={styles.estText}>{req.timeEst}</Text>
                    </View>
                    <Text style={styles.distanceText}>{req.distance}</Text>
                  </View>
                  
                  <View style={styles.reqCardBody}>
                    <Text style={styles.foodTitle}>{req.foodType}</Text>
                    <Text style={styles.foodQty}>Batch Volume: {req.quantity}</Text>
                  </View>

                  <View style={styles.cardDivider} />
                  
                  <View style={styles.reqCardFooter}>
                    <Text style={styles.inspectText}>Inspect Route & Accept</Text>
                    <ChevronRight size={15} color={TEXT_MUTED} />
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* PROFESSIONAL BOTTOM SHEET MODAL */}
      <Modal
        visible={!!selectedRequest}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedRequest(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedRequest && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Delivery Assignment</Text>
                  <TouchableOpacity onPress={() => setSelectedRequest(null)} style={styles.closeBtn}>
                    <X size={18} color={TEXT_MAIN} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  
                  <View style={styles.modalFoodBox}>
                    <View style={styles.modalFoodIcon}>
                      <Package size={20} color={PRIMARY} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalFoodName}>{selectedRequest.foodType}</Text>
                      <Text style={styles.modalFoodQty}>Total Quantity: {selectedRequest.quantity}</Text>
                    </View>
                    <View style={styles.modalTimeBox}>
                      <Text style={styles.modalTimeLabel}>EST TIME</Text>
                      <Text style={styles.modalTimeVal}>{selectedRequest.timeEst}</Text>
                    </View>
                  </View>

                  <View style={styles.modalRouteCard}>
                    <Text style={styles.modalRouteHeading}>Logistics Route Blueprint</Text>
                    
                    <View style={styles.routeContainer}>
                      <View style={styles.routePoint}>
                        <View style={styles.routeIconPick}><View style={styles.innerDotPick}/></View>
                        <View style={styles.routeTextContainer}>
                          <Text style={styles.routeLabel}>PICKUP POINT (DONOR)</Text>
                          <Text style={styles.routeAddress}>{selectedRequest.donor}</Text>
                          <Text style={styles.routeSubtext}>{selectedRequest.pickupLocation}</Text>
                        </View>
                      </View>
                      
                      <View style={styles.routeLine} />
                      
                      <View style={styles.routePoint}>
                        <View style={styles.routeIconDrop}><Building2 size={11} color="#FFFFFF" /></View>
                        <View style={styles.routeTextContainer}>
                          <Text style={styles.routeLabel}>DROP DESTINATION (NGO PARTNER)</Text>
                          <Text style={styles.routeAddress}>{selectedRequest.ngoName}</Text>
                          <Text style={styles.routeSubtext}>{selectedRequest.dropLocation}</Text>
                        </View>
                      </View>
                    </View>
                  </View>

                </ScrollView>

                <View style={styles.modalActions}>
                  <TouchableOpacity 
                    style={styles.modalDeclineBtn} 
                    onPress={() => setSelectedRequest(null)}
                  >
                    <Text style={styles.modalDeclineText}>Decline</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.modalAcceptBtn} 
                    onPress={handleAcceptDelivery}
                  >
                    <CheckCircle2 size={16} color="#FFFFFF" />
                    <Text style={styles.modalAcceptText}>Confirm & Accept</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BACKGROUND },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 18, paddingTop: Platform.OS === 'ios' ? 50 : 25, paddingBottom: 12, backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: BORDER_COLOR },
  headerProfile: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 10, borderWidth: 1, borderColor: "#A7F3D0" },
  greeting: { fontSize: 8.5, letterSpacing: 0.8, color: TEXT_MUTED, fontWeight: "600" },
  name: { fontSize: 14, color: TEXT_MAIN, fontWeight: "bold" },
  statusToggle: { flexDirection: "row", alignItems: "center", backgroundColor: "#F1F5F9", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16 },
  statusText: { fontSize: 10.5, marginRight: 6, fontWeight: "600" },
  onlineText: { color: PRIMARY },
  offlineText: { color: TEXT_MUTED },
  scroll: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 40 },
  
  statsCard: { flexDirection: "row", backgroundColor: "#FFFFFF", borderRadius: 14, paddingVertical: 12, borderWidth: 1, borderColor: BORDER_COLOR, marginBottom: 18 },
  statBox: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 15, color: TEXT_MAIN, fontWeight: "bold", marginTop: 2 },
  statLabel: { fontSize: 9.5, color: TEXT_MUTED, fontWeight: "500" },
  statDivider: { width: 1, backgroundColor: BORDER_COLOR, height: "70%", alignSelf: "center" },
  
  sectionContainer: { marginBottom: 15 },
  sectionTitle: { fontSize: 15, color: TEXT_MAIN, fontWeight: "bold", marginBottom: 10 },
  
  placeholderCard: { backgroundColor: "#FFFFFF", borderRadius: 14, borderWidth: 1, borderColor: BORDER_COLOR, padding: 22, alignItems: "center" },
  placeholderTitle: { fontSize: 14, color: TEXT_MAIN, fontWeight: "bold", marginTop: 8 },
  placeholderSubtitle: { fontSize: 10.5, color: TEXT_MUTED, textAlign: "center", marginTop: 2 },
  
  requestCard: { backgroundColor: "#FFFFFF", borderRadius: 14, borderWidth: 1, borderColor: BORDER_COLOR, marginBottom: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.02, shadowRadius: 2, elevation: 1 },
  reqCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6 },
  estBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFBEB", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  estText: { fontSize: 10.5, color: ACCENT_ORANGE, fontWeight: "bold" },
  distanceText: { fontSize: 10.5, color: TEXT_MUTED, fontWeight: "600" },
  reqCardBody: { paddingHorizontal: 14, paddingBottom: 10 },
  foodTitle: { fontSize: 15, color: TEXT_MAIN, fontWeight: "bold" },
  foodQty: { fontSize: 11.5, color: TEXT_MUTED, fontWeight: "500", marginTop: 1 },
  cardDivider: { height: 1, backgroundColor: BORDER_COLOR },
  reqCardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, backgroundColor: "#FAFAFA", borderBottomLeftRadius: 14, borderBottomRightRadius: 14 },
  inspectText: { fontSize: 11, color: PRIMARY, fontWeight: "600" },

  activeTaskCard: { backgroundColor: "#FFFFFF", borderRadius: 14, borderWidth: 1.5, borderColor: PRIMARY, padding: 15, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 5, elevation: 2 },
  activeTaskHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  liveBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#FEF2F2", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  liveDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#EF4444", marginRight: 4 },
  liveText: { fontSize: 8.5, color: "#EF4444", letterSpacing: 0.5, fontWeight: "bold" },
  taskId: { fontSize: 9.5, color: TEXT_MUTED, fontWeight: "500" },
  
  routeContainer: { paddingLeft: 4, marginVertical: 2 },
  routePoint: { flexDirection: "row", alignItems: "flex-start" },
  routeIconPick: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: ACCENT_ORANGE, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", zIndex: 2 },
  innerDotPick: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: ACCENT_ORANGE },
  routeIconDrop: { width: 16, height: 16, borderRadius: 8, backgroundColor: PRIMARY, alignItems: "center", justifyContent: "center", zIndex: 2 },
  routeLine: { position: "absolute", left: 7.5, top: 16, width: 2, height: 45, backgroundColor: BORDER_COLOR, zIndex: 1 },
  routeTextContainer: { marginLeft: 10, paddingBottom: 18 },
  routeLabel: { fontSize: 7.5, color: TEXT_MUTED, letterSpacing: 0.5, fontWeight: "bold" },
  routeAddress: { fontSize: 12.5, color: TEXT_MAIN, marginTop: 1, fontWeight: "bold" },
  routeSubtext: { fontSize: 10.5, color: TEXT_MUTED, marginTop: 1 },
  
  actionRow: { flexDirection: "row", gap: 10, marginTop: 4, marginBottom: 10 },
  navBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 10, paddingVertical: 12, gap: 6 },
  navBtnText: { fontSize: 12, color: "#FFFFFF", fontWeight: "bold" },
  completeBtnFull: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: PRIMARY, borderRadius: 10, paddingVertical: 14, gap: 6 },
  completeBtnText: { fontSize: 13, color: "#FFFFFF", fontWeight: "bold" },
  
  bottomSpace: { height: 20 },

  modalOverlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.45)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 22, borderTopRightRadius: 22, maxHeight: "78%", paddingBottom: Platform.OS === 'ios' ? 25 : 15 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: BORDER_COLOR },
  modalTitle: { fontSize: 15, color: TEXT_MAIN, fontWeight: "bold" },
  closeBtn: { padding: 4, backgroundColor: "#F1F5F9", borderRadius: 8 },
  modalScroll: { padding: 16 },
  
  modalFoodBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#F0FDF4", padding: 12, borderRadius: 12, marginBottom: 14, borderWidth: 1, borderColor: "#DCFCE7" },
  modalFoodIcon: { width: 36, height: 36, borderRadius: 8, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", marginRight: 10 },
  modalFoodName: { fontSize: 13.5, color: TEXT_MAIN, fontWeight: "bold" },
  modalFoodQty: { fontSize: 10.5, color: TEXT_MUTED, marginTop: 1, fontWeight: "500" },
  modalTimeBox: { alignItems: "flex-end" },
  modalTimeLabel: { fontSize: 8.5, color: PRIMARY, fontWeight: "bold" },
  modalTimeVal: { fontSize: 11.5, color: DARK_GREEN, fontWeight: "bold" },

  modalRouteCard: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER_COLOR, borderRadius: 12, padding: 12, marginBottom: 8 },
  modalRouteHeading: { fontSize: 12, color: TEXT_MAIN, fontWeight: "bold", marginBottom: 12 },

  modalActions: { flexDirection: "row", paddingHorizontal: 16, paddingTop: 6, gap: 10 },
  modalDeclineBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center" },
  modalDeclineText: { fontSize: 12, color: TEXT_MUTED, fontWeight: "bold" },
  modalAcceptBtn: { flex: 2, flexDirection: "row", paddingVertical: 12, borderRadius: 10, backgroundColor: PRIMARY, alignItems: "center", justifyContent: "center", gap: 6 },
  modalAcceptText: { fontSize: 12, color: "#FFFFFF", fontWeight: "bold" },
});