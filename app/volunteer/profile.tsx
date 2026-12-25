import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import {
    Bell,
    Camera,
    CarFront,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    ChevronUp,
    Cog,
    FileBadge,
    Globe,
    LogOut,
    MapPin,
    Moon,
    Navigation,
    ShieldCheck,
    UploadCloud,
    UserRound
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch, // ✅ FIXED: Added Switch import here
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com"; 
const PRIMARY = "#059669";
const BACKGROUND = "#F8FAFC";
const TEXT_MAIN = "#0F172A";
const TEXT_MUTED = "#64748B";
const BORDER = "#E2E8F0";

export default function VolunteerProfile() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // App Settings States
  const [notifications, setNotifications] = useState(true);
  const [locationAccess, setLocationAccess] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("English");
  const [navigationApp, setNavigationApp] = useState("Google Maps");
  
  // Accordion State
  const [expandedSection, setExpandedSection] = useState<string | null>("personal");

  // 1. Personal Details
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [profilePic, setProfilePic] = useState<string | null>(null);

  // 2. Vehicle Details
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleImage, setVehicleImage] = useState<string | null>(null);

  // 3. KYC Documents
  const [aadharNumber, setAadharNumber] = useState("");
  const [aadharImage, setAadharImage] = useState<string | null>(null);
  const [dlNumber, setDlNumber] = useState("");
  const [dlImage, setDlImage] = useState<string | null>(null);

  const fetchProfileData = async () => {
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      const response = await axios.get(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const user = response.data.user;
        setName(user.name || "");
        setPhone(user.phone || "");
        setBloodGroup(user.bloodGroup || "");
        setEmergencyContact(user.emergencyContact || "");
        setProfilePic(user.profilePic || null);
        
        if (user.vehicleDetails) {
          setVehicleNumber(user.vehicleDetails.vehicleNumber || "");
          setVehicleImage(user.vehicleDetails.vehicleImage || null);
        }
        if (user.kycDetails) {
          setAadharNumber(user.kycDetails.aadharNumber || "");
          setAadharImage(user.kycDetails.aadharImage || null);
          setDlNumber(user.kycDetails.dlNumber || "");
          setDlImage(user.kycDetails.dlImage || null);
        }
        
        await AsyncStorage.setItem("sharemeal_user", JSON.stringify(user));
      }
    } catch (error) {
      console.log("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfileData();
    }, [])
  );

  const handleImagePick = async (type: string) => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"], 
      allowsEditing: true,
      aspect: type === 'Profile' ? [1, 1] : [4, 3],
      quality: 0.3,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const imageUri = `data:image/jpeg;base64,${result.assets[0].base64}`;
      if (type === 'Profile') setProfilePic(imageUri);
      if (type === 'Vehicle') setVehicleImage(imageUri);
      if (type === 'Aadhar') setAadharImage(imageUri);
      if (type === 'DL') setDlImage(imageUri);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const token = await AsyncStorage.getItem("sharemeal_token");
      const payload = {
        name, phone, bloodGroup, emergencyContact, profilePic,
        vehicleDetails: { vehicleNumber, vehicleImage },
        kycDetails: { aadharNumber, aadharImage, dlNumber, dlImage }
      };

      const response = await axios.put(`${BASE_URL}/api/auth/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        await AsyncStorage.setItem("sharemeal_user", JSON.stringify(response.data.user));
        Alert.alert("Success ✅", "Profile and documents saved securely.");
        setExpandedSection(null);
      }
    } catch (error) {
      Alert.alert("Error", "Could not save profile data.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: async () => { await AsyncStorage.clear(); router.replace("/login"); } }
    ]);
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  if (isLoading) return <View style={styles.center}><ActivityIndicator size="large" color={PRIMARY} /></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}><Text style={styles.headerTitle}>Rider Profile</Text></View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* PROFILE PICTURE SECTION */}
        <View style={styles.profileHeader}>
          <TouchableOpacity style={styles.imageContainer} onPress={() => handleImagePick('Profile')}>
            {profilePic ? (
               <Image source={{ uri: profilePic }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}><UserRound size={40} color="#94A3B8" /></View>
            )}
            <View style={styles.cameraIcon}><Camera size={14} color="#FFFFFF" /></View>
          </TouchableOpacity>
          <Text style={styles.riderName}>{name || "Volunteer Rider"}</Text>
          <View style={styles.badge}>
            <ShieldCheck size={12} color="#059669" />
            <Text style={styles.badgeText}>Verification Pending</Text>
          </View>
        </View>

        {/* 1. PERSONAL DETAILS */}
        <View style={styles.sectionCard}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection("personal")}>
            <View style={styles.sectionTitleRow}>
              <UserRound size={18} color={PRIMARY} />
              <Text style={styles.sectionTitle}>Personal Details</Text>
            </View>
            {expandedSection === "personal" ? <ChevronUp size={20} color={TEXT_MUTED} /> : <ChevronDown size={20} color={TEXT_MUTED} />}
          </TouchableOpacity>
          
          {expandedSection === "personal" && (
            <View style={styles.sectionBody}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your Name" />
              <Text style={styles.label}>Phone Number</Text>
              <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              <View style={styles.row}>
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Blood Group</Text>
                  <TextInput style={styles.input} value={bloodGroup} onChangeText={setBloodGroup} placeholder="e.g. O+" />
                </View>
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Emergency Contact</Text>
                  <TextInput style={styles.input} value={emergencyContact} onChangeText={setEmergencyContact} keyboardType="phone-pad" />
                </View>
              </View>
            </View>
          )}
        </View>

        {/* 2. VEHICLE DETAILS */}
        <View style={styles.sectionCard}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection("vehicle")}>
            <View style={styles.sectionTitleRow}>
              <CarFront size={18} color={PRIMARY} />
              <Text style={styles.sectionTitle}>Vehicle Details</Text>
            </View>
            {expandedSection === "vehicle" ? <ChevronUp size={20} color={TEXT_MUTED} /> : <ChevronDown size={20} color={TEXT_MUTED} />}
          </TouchableOpacity>
          
          {expandedSection === "vehicle" && (
            <View style={styles.sectionBody}>
              <Text style={styles.label}>Vehicle Number (RC)</Text>
              <TextInput style={styles.input} value={vehicleNumber} onChangeText={setVehicleNumber} placeholder="e.g. MH 02 AB 1234" />
              <Text style={styles.label}>Vehicle Photo</Text>
              <TouchableOpacity style={styles.uploadBox} onPress={() => handleImagePick('Vehicle')}>
                {vehicleImage ? <CheckCircle2 size={24} color={PRIMARY} /> : <UploadCloud size={24} color="#94A3B8" />}
                <Text style={[styles.uploadText, vehicleImage && { color: PRIMARY, fontWeight: 'bold' }]}>
                  {vehicleImage ? "Vehicle Photo Attached" : "Tap to upload Bike/Scooter photo"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 3. KYC DOCUMENTS */}
        <View style={styles.sectionCard}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection("kyc")}>
            <View style={styles.sectionTitleRow}>
              <FileBadge size={18} color={PRIMARY} />
              <Text style={styles.sectionTitle}>KYC Verification</Text>
            </View>
            {expandedSection === "kyc" ? <ChevronUp size={20} color={TEXT_MUTED} /> : <ChevronDown size={20} color={TEXT_MUTED} />}
          </TouchableOpacity>
          
          {expandedSection === "kyc" && (
            <View style={styles.sectionBody}>
              <Text style={styles.label}>Aadhar Card Number</Text>
              <TextInput style={styles.input} value={aadharNumber} onChangeText={setAadharNumber} keyboardType="numeric" placeholder="12-digit Aadhar No." />
              <TouchableOpacity style={styles.uploadBox} onPress={() => handleImagePick('Aadhar')}>
                 {aadharImage ? <CheckCircle2 size={24} color={PRIMARY} /> : <UploadCloud size={24} color="#94A3B8" />}
                 <Text style={[styles.uploadText, aadharImage && { color: PRIMARY, fontWeight: 'bold' }]}>
                   {aadharImage ? "Aadhar Front Attached" : "Upload Aadhar Photo"}
                 </Text>
              </TouchableOpacity>

              <Text style={styles.label}>Driving License Number</Text>
              <TextInput style={styles.input} value={dlNumber} onChangeText={setDlNumber} placeholder="DL Number" />
              <TouchableOpacity style={styles.uploadBox} onPress={() => handleImagePick('DL')}>
                 {dlImage ? <CheckCircle2 size={24} color={PRIMARY} /> : <UploadCloud size={24} color="#94A3B8" />}
                 <Text style={[styles.uploadText, dlImage && { color: PRIMARY, fontWeight: 'bold' }]}>
                   {dlImage ? "Driving License Attached" : "Upload DL Photo"}
                 </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 4. SETTINGS */}
        <View style={styles.sectionCard}>
          <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection("settings")}>
            <View style={styles.sectionTitleRow}>
              <Cog size={18} color={PRIMARY} />
              <Text style={styles.sectionTitle}>App Settings</Text>
            </View>
            {expandedSection === "settings" ? <ChevronUp size={20} color={TEXT_MUTED} /> : <ChevronDown size={20} color={TEXT_MUTED} />}
          </TouchableOpacity>
          
          {expandedSection === "settings" && (
            <View style={styles.sectionBody}>
              
              <View style={styles.settingRow}>
                <View style={styles.settingTextRow}>
                  <Bell size={18} color={TEXT_MUTED} />
                  <Text style={styles.settingText}>Push Notifications</Text>
                </View>
                <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: "#A7F3D0", false: "#E2E8F0" }} thumbColor={notifications ? PRIMARY : "#FFFFFF"} />
              </View>
              <View style={styles.divider} />

              <View style={styles.settingRow}>
                <View style={styles.settingTextRow}>
                  <MapPin size={18} color={TEXT_MUTED} />
                  <Text style={styles.settingText}>Background Location</Text>
                </View>
                <Switch value={locationAccess} onValueChange={setLocationAccess} trackColor={{ true: "#A7F3D0", false: "#E2E8F0" }} thumbColor={locationAccess ? PRIMARY : "#FFFFFF"} />
              </View>
              <View style={styles.divider} />

              <TouchableOpacity style={styles.settingRow} onPress={() => Alert.alert("Navigation", "Feature coming soon!")}>
                <View style={styles.settingTextRow}>
                  <Navigation size={18} color={TEXT_MUTED} />
                  <Text style={styles.settingText}>Default Navigation</Text>
                </View>
                <View style={styles.settingActionRow}>
                  <Text style={styles.settingActionText}>{navigationApp}</Text>
                  <ChevronRight size={16} color={TEXT_MUTED} />
                </View>
              </TouchableOpacity>
              <View style={styles.divider} />

              <TouchableOpacity style={styles.settingRow} onPress={() => Alert.alert("Language", "Multiple languages coming soon!")}>
                <View style={styles.settingTextRow}>
                  <Globe size={18} color={TEXT_MUTED} />
                  <Text style={styles.settingText}>App Language</Text>
                </View>
                <View style={styles.settingActionRow}>
                  <Text style={styles.settingActionText}>{language}</Text>
                  <ChevronRight size={16} color={TEXT_MUTED} />
                </View>
              </TouchableOpacity>
              <View style={styles.divider} />

              <View style={styles.settingRow}>
                <View style={styles.settingTextRow}>
                  <Moon size={18} color={TEXT_MUTED} />
                  <Text style={styles.settingText}>Dark Mode</Text>
                </View>
                <Switch value={darkMode} onValueChange={setDarkMode} trackColor={{ true: "#A7F3D0", false: "#E2E8F0" }} thumbColor={darkMode ? PRIMARY : "#FFFFFF"} />
              </View>

            </View>
          )}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={isSaving}>
          {isSaving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>Save Profile Updates</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color="#EF4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BACKGROUND },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { paddingTop: Platform.OS === 'ios' ? 50 : 30, paddingBottom: 15, paddingHorizontal: 20, backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: BORDER },
  headerTitle: { fontSize: 22, fontWeight: "bold", color: TEXT_MAIN },
  scroll: { padding: 16 },
  
  profileHeader: { alignItems: "center", marginBottom: 20 },
  imageContainer: { position: "relative", marginBottom: 12 },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: 45, backgroundColor: "#E2E8F0", justifyContent: "center", alignItems: "center", borderWidth: 3, borderColor: "#FFFFFF" },
  avatarImage: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: "#FFFFFF" },
  cameraIcon: { position: "absolute", bottom: 0, right: 0, backgroundColor: PRIMARY, width: 28, height: 28, borderRadius: 14, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#FFFFFF" },
  riderName: { fontSize: 20, fontWeight: "bold", color: TEXT_MAIN },
  badge: { flexDirection: "row", alignItems: "center", backgroundColor: "#ECFDF5", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginTop: 6, borderWidth: 1, borderColor: "#A7F3D0" },
  badgeText: { fontSize: 11, color: PRIMARY, fontWeight: "600", marginLeft: 4 },

  sectionCard: { backgroundColor: "#FFFFFF", borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: BORDER, overflow: "hidden" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, backgroundColor: "#F8FAFC" },
  sectionTitleRow: { flexDirection: "row", alignItems: "center" },
  sectionTitle: { fontSize: 15, fontWeight: "bold", color: TEXT_MAIN, marginLeft: 10 },
  sectionBody: { padding: 16, borderTopWidth: 1, borderTopColor: BORDER },
  
  label: { fontSize: 12, fontWeight: "600", color: TEXT_MUTED, marginBottom: 6 },
  input: { backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: TEXT_MAIN, marginBottom: 15 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  halfWidth: { width: "48%" },
  uploadBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: BORDER, borderStyle: "dashed", borderRadius: 10, padding: 15, marginBottom: 15, justifyContent: "center" },
  uploadText: { fontSize: 13, color: TEXT_MUTED, marginLeft: 10 },
  
  /* Settings Styles */
  settingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10 },
  settingTextRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  settingText: { fontSize: 14, color: TEXT_MAIN, fontWeight: "500" },
  settingActionRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  settingActionText: { fontSize: 13, color: PRIMARY, fontWeight: "600" },
  divider: { height: 1, backgroundColor: BORDER, marginVertical: 4 },

  saveBtn: { backgroundColor: PRIMARY, paddingVertical: 15, borderRadius: 12, alignItems: "center", marginBottom: 15, marginTop: 5 },
  saveBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "bold" },
  logoutBtn: { flexDirection: "row", justifyContent: "center", alignItems: "center", backgroundColor: "#FEF2F2", paddingVertical: 15, borderRadius: 12, borderWidth: 1, borderColor: "#FECACA" },
  logoutText: { color: "#EF4444", fontSize: 15, fontWeight: "bold", marginLeft: 8 },
});