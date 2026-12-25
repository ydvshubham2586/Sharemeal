import AsyncStorage from "@react-native-async-storage/async-storage";

import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import {
  Award,
  Bell,
  ChevronRight,
  Clock,
  Download,
  FileText,
  HeartHandshake,
  Image as ImageIcon,
  Languages,
  LogOut,
  Mail,
  MapPin,
  Moon,
  Phone,
  Plus,
  Settings,
  ShieldCheck,
  Sun,
  Trash2,
  UploadCloud,
  User,
  UserRound,
  X,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ==========================================
// BACKEND API URL (Sync with History)
// ==========================================
const API_URL = "https://sharemeal-backend-2hp9.onrender.com/api";

// ==========================================
// COLORS (Premium Theme)
// ==========================================
const GREEN = "#10B981";
const DARK_GREEN = "#064E3B";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const BG = "#F8FAFC";

type TabType = "Overview" | "Gallery" | "Certificates";
type ModalType = "None" | "Personal" | "Addresses" | "Notifications" | "Preferences";

// Types for Certificates
type Certificate = {
  id: string;
  title: string;
  period: string;
  size: string;
  status: "Approved" | "Pending";
};

// Initial Empty Data for Zero-State
const initialGallery: string[] = [];
const initialCerts: Certificate[] = [];

export default function DonorProfileScreen() {
  const [userName, setUserName] = useState("Donor User");
  const [userEmail, setUserEmail] = useState("donor@sharemeal.com");
  const [userPhone, setUserPhone] = useState("+91 98765 43210");
  
  // DYNAMIC STATS STATE
  const [donationsCount, setDonationsCount] = useState(0);
  const [mealsCount, setMealsCount] = useState(0);
  const [donorTier, setDonorTier] = useState("Beginner");

  const [activeTab, setActiveTab] = useState<TabType>("Overview");
  const [activeModal, setActiveModal] = useState<ModalType>("None");

  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [language, setLanguage] = useState("English");
  const [theme, setTheme] = useState("Light");

  const [addresses, setAddresses] = useState([
    { id: "1", type: "Home", address: "101, Sea View Apts, Bandra West, Mumbai" }
  ]);
  
  const [gallery, setGallery] = useState<string[]>(initialGallery);
  const [certificates, setCertificates] = useState<Certificate[]>(initialCerts);

  // ==========================================
  // LOAD USER DATA & DYNAMIC IMPACT STATS
  // ==========================================
  const loadProfileData = async () => {
    try {
      // 1. Load Local User Details
      const savedUser = await AsyncStorage.getItem("sharemeal_user");
      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.name) setUserName(user.name);
        if (user.email) setUserEmail(user.email);
        if (user.phone) setUserPhone(user.phone);
      }

      // 2. Fetch Live Stats from MongoDB
      const token = await AsyncStorage.getItem("sharemeal_token");
      if (!token) return;

      const response = await fetch(`${API_URL}/donations/my`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (response.ok) {
        const fetchedDonations = data.data || data.donations || data || [];
        
        // Calculate Count
        const count = fetchedDonations.length;
        setDonationsCount(count);

        // Calculate Tier dynamically
        if (count === 0) setDonorTier("Beginner");
        else if (count < 5) setDonorTier("Bronze");
        else if (count < 20) setDonorTier("Silver");
        else if (count < 50) setDonorTier("Gold");
        else setDonorTier("Platinum");

        // Calculate Meals
        let meals = 0;
        fetchedDonations.forEach((d: any) => {
          const num = parseInt(String(d.quantity).replace(/[^0-9]/g, "")) || 0;
          if (!String(d.quantity).toLowerCase().includes("kg")) {
            meals += num;
          }
        });
        setMealsCount(meals);
      }
    } catch (error) {
      console.log("Error loading profile data:", error);
    }
  };

  useFocusEffect(useCallback(() => { loadProfileData(); }, []));

  // =====================================================
  // LOGOUT
  // =====================================================
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: async () => {
          try {
            await AsyncStorage.clear();
            router.replace("/login");
          } catch (error) {
            router.replace("/login");
          }
      }},
    ]);
  };

  // ==========================================
  // MODAL HANDLERS
  // ==========================================
  const openPersonalModal = () => {
    setEditName(userName);
    setEditEmail(userEmail);
    setEditPhone(userPhone);
    setActiveModal("Personal");
  };

  const savePersonalDetails = async () => {
    setUserName(editName);
    setUserEmail(editEmail);
    setUserPhone(editPhone);
    const user = { name: editName, email: editEmail, phone: editPhone };
    await AsyncStorage.setItem("sharemeal_user", JSON.stringify(user));
    setActiveModal("None");
    Alert.alert("Success", "Personal details updated!");
  };

  const deleteAddress = (id: string) => {
    Alert.alert("Delete Address", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => setAddresses(addresses.filter(a => a.id !== id)) }
    ]);
  };

  // ==========================================
  // IMAGE PICKER FOR GALLERY (Step 2 Prep)
  // ==========================================
  const handleAddPhoto = async () => {
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], 
        allowsMultipleSelection: true,
        selectionLimit: 5, 
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newUris = result.assets.map(asset => asset.uri);
        setGallery((prevGallery) => [...newUris, ...prevGallery]);
        Alert.alert("Photo Added", "These photos will be sent to Admin for verification in the next update.");
      }
    } catch (error) {
      Alert.alert("Error", "Could not pick image. Try again.");
    }
  };

  const handleDeletePhoto = (indexToRemove: number) => {
    Alert.alert("Remove Photo", "Do you want to delete this photo?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => {
          setGallery(gallery.filter((_, index) => index !== indexToRemove));
      }}
    ]);
  };

  // ==========================================
  // DOCUMENT PICKER FOR CERTIFICATES
  // ==========================================
  const handleAddCertificate = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (result.canceled === false && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        let fileSizeStr = "Unknown Size";
        if (file.size) {
          if (file.size > 1024 * 1024) {
            fileSizeStr = (file.size / (1024 * 1024)).toFixed(2) + " MB";
          } else {
            fileSizeStr = (file.size / 1024).toFixed(0) + " KB";
          }
        }

        const newCert: Certificate = {
          id: Date.now().toString(),
          title: file.name,
          period: "Recently Uploaded",
          size: fileSizeStr,
          status: "Pending", 
        };

        setCertificates([newCert, ...certificates]);
        Alert.alert("Document Uploaded", "Your document is sent to Admin for approval. Once verified, NGOs can see it.");
      }
    } catch (error) {
      Alert.alert("Error", "Could not pick document. Try again.");
    }
  };

  const handleDeleteCertificate = (id: string) => {
    Alert.alert("Remove Document", "Are you sure you want to delete this file?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => {
          setCertificates(certificates.filter(cert => cert.id !== id));
      }}
    ]);
  };

  const downloadCertificate = (title: string, status: string) => {
    if (status === "Pending") {
      Alert.alert("Pending Approval", "Admin has not verified this document yet.");
      return;
    }
    Alert.alert("Downloading...", `${title} is being saved to your phone.`);
  };

  // ==========================================
  // MODALS RENDERING
  // ==========================================
  const renderModal = () => {
    return (
      <Modal visible={activeModal !== "None"} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContent}>
            
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setActiveModal("None")} style={styles.closeBtn}>
                <X size={22} color={TEXT} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {activeModal === "Personal" && "Personal Details"}
                {activeModal === "Addresses" && "Pickup Addresses"}
                {activeModal === "Notifications" && "Notifications"}
                {activeModal === "Preferences" && "App Preferences"}
              </Text>
              <View style={{ width: 22 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
              
              {/* 1. PERSONAL DETAILS MODAL */}
              {activeModal === "Personal" && (
                <View>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <View style={styles.inputBox}>
                    <UserRound size={18} color={MUTED} />
                    <TextInput style={styles.input} value={editName} onChangeText={setEditName} />
                  </View>

                  <Text style={styles.inputLabel}>Email Address</Text>
                  <View style={styles.inputBox}>
                    <Mail size={18} color={MUTED} />
                    <TextInput style={styles.input} value={editEmail} onChangeText={setEditEmail} keyboardType="email-address" autoCapitalize="none" />
                  </View>

                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <View style={styles.inputBox}>
                    <Phone size={18} color={MUTED} />
                    <TextInput style={styles.input} value={editPhone} onChangeText={setEditPhone} keyboardType="phone-pad" />
                  </View>

                  <TouchableOpacity style={styles.saveBtn} onPress={savePersonalDetails}>
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* 2. ADDRESSES MODAL */}
              {activeModal === "Addresses" && (
                <View>
                  {addresses.map((add) => (
                    <View key={add.id} style={styles.addressCard}>
                      <View style={styles.addressIcon}><MapPin size={20} color={GREEN} /></View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.addressType}>{add.type}</Text>
                        <Text style={styles.addressText}>{add.address}</Text>
                      </View>
                      <TouchableOpacity onPress={() => deleteAddress(add.id)} style={styles.deleteBtn}>
                        <Trash2 size={18} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity style={styles.addAddressBtn} onPress={() => Alert.alert("Coming Soon", "Map integration will be added here.")}>
                    <Plus size={20} color={GREEN} />
                    <Text style={styles.addAddressText}>Add New Address</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* 3. NOTIFICATIONS MODAL */}
              {activeModal === "Notifications" && (
                <View style={styles.settingsGroup}>
                  <View style={styles.switchRow}>
                    <View>
                      <Text style={styles.switchTitle}>Push Notifications</Text>
                      <Text style={styles.switchSubtitle}>Receive alerts on your phone</Text>
                    </View>
                    <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ false: "#CBD5E1", true: "#6EE7B7" }} thumbColor={pushEnabled ? GREEN : "#F8FAFC"} />
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.switchRow}>
                    <View>
                      <Text style={styles.switchTitle}>SMS Alerts</Text>
                      <Text style={styles.switchSubtitle}>Get updates via Text Message</Text>
                    </View>
                    <Switch value={smsEnabled} onValueChange={setSmsEnabled} trackColor={{ false: "#CBD5E1", true: "#6EE7B7" }} thumbColor={smsEnabled ? GREEN : "#F8FAFC"} />
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.switchRow}>
                    <View>
                      <Text style={styles.switchTitle}>Email Newsletter</Text>
                      <Text style={styles.switchSubtitle}>Weekly impact reports</Text>
                    </View>
                    <Switch value={emailEnabled} onValueChange={setEmailEnabled} trackColor={{ false: "#CBD5E1", true: "#6EE7B7" }} thumbColor={emailEnabled ? GREEN : "#F8FAFC"} />
                  </View>
                </View>
              )}

              {/* 4. PREFERENCES MODAL */}
              {activeModal === "Preferences" && (
                <View>
                  <Text style={styles.inputLabel}>Language</Text>
                  <View style={styles.prefGroup}>
                    {["English", "Hindi", "Marathi"].map((lang) => (
                      <TouchableOpacity key={lang} style={[styles.prefOption, language === lang && styles.prefOptionSelected]} onPress={() => setLanguage(lang)}>
                        <Languages size={18} color={language === lang ? GREEN : MUTED} />
                        <Text style={[styles.prefText, language === lang && styles.prefTextSelected]}>{lang}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={[styles.inputLabel, { marginTop: 20 }]}>Theme</Text>
                  <View style={styles.prefGroup}>
                    <TouchableOpacity style={[styles.prefOption, theme === "Light" && styles.prefOptionSelected]} onPress={() => setTheme("Light")}>
                      <Sun size={18} color={theme === "Light" ? GREEN : MUTED} />
                      <Text style={[styles.prefText, theme === "Light" && styles.prefTextSelected]}>Light Mode</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.prefOption, theme === "Dark" && styles.prefOptionSelected]} onPress={() => setTheme("Dark")}>
                      <Moon size={18} color={theme === "Dark" ? GREEN : MUTED} />
                      <Text style={[styles.prefText, theme === "Dark" && styles.prefTextSelected]}>Dark Mode</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              <View style={{ height: 40 }} />
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      {renderModal()}

      {/* HEADER BACKGROUND */}
      <View style={styles.headerBackground}>
        <View style={styles.profileInfoRow}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{userName.substring(0, 2).toUpperCase()}</Text>
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.userName} numberOfLines={1}>{userName}</Text>
            <View style={styles.badgeRow}>
              <ShieldCheck size={14} color="#D1FAE5" strokeWidth={2.5} />
              <Text style={styles.userEmail}>Verified Donor</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={openPersonalModal}>
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* TAB NAVIGATION */}
        <View style={styles.tabContainer}>
          <TouchableOpacity style={[styles.tabButton, activeTab === "Overview" && styles.activeTabButton]} onPress={() => setActiveTab("Overview")}>
            <User size={16} color={activeTab === "Overview" ? "#FFFFFF" : MUTED} />
            <Text style={[styles.tabText, activeTab === "Overview" && styles.activeTabText]}>Overview</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabButton, activeTab === "Gallery" && styles.activeTabButton]} onPress={() => setActiveTab("Gallery")}>
            <ImageIcon size={16} color={activeTab === "Gallery" ? "#FFFFFF" : MUTED} />
            <Text style={[styles.tabText, activeTab === "Gallery" && styles.activeTabText]}>Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabButton, activeTab === "Certificates" && styles.activeTabButton]} onPress={() => setActiveTab("Certificates")}>
            <FileText size={16} color={activeTab === "Certificates" ? "#FFFFFF" : MUTED} />
            <Text style={[styles.tabText, activeTab === "Certificates" && styles.activeTabText]}>Docs</Text>
          </TouchableOpacity>
        </View>

        {/* OVERVIEW TAB */}
        {activeTab === "Overview" && (
          <View>
            <View style={styles.impactWrapper}>
              <View style={styles.impactBox}>
                <Award size={24} color={donorTier === "Beginner" ? MUTED : "#F59E0B"} />
                <Text style={[styles.impactValue, donorTier === "Beginner" && { color: MUTED }]}>{donorTier}</Text>
                <Text style={styles.impactLabel}>Donor Tier</Text>
              </View>
              <View style={styles.impactDivider} />
              <View style={styles.impactBox}>
                <Text style={styles.impactValueNumber}>{donationsCount}</Text>
                <Text style={styles.impactLabel}>Donations</Text>
              </View>
              <View style={styles.impactDivider} />
              <View style={styles.impactBox}>
                <Text style={styles.impactValueNumber}>{mealsCount}</Text>
                <Text style={styles.impactLabel}>Meals</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Account Settings</Text>

            <SettingItem icon={<UserRound size={20} color="#059669" />} title="Personal Details" subtitle={userPhone} onPress={openPersonalModal} />
            <SettingItem icon={<MapPin size={20} color="#2563EB" />} title="Pickup Addresses" subtitle={`${addresses.length} saved addresses`} onPress={() => setActiveModal("Addresses")} />
            <SettingItem icon={<Bell size={20} color="#F59E0B" />} title="Notifications" subtitle="Alerts for pickups and matches" onPress={() => setActiveModal("Notifications")} />
            <SettingItem icon={<Settings size={20} color="#7C3AED" />} title="App Preferences" subtitle={`Language: ${language}, Theme: ${theme}`} onPress={() => setActiveModal("Preferences")} />

            <View style={{ marginTop: 20 }}>
              <TouchableOpacity style={styles.logoutButton} activeOpacity={0.8} onPress={handleLogout}>
                <View style={styles.logoutIconBox}><LogOut size={20} color="#DC2626" /></View>
                <Text style={styles.logoutText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* GALLERY TAB */}
        {activeTab === "Gallery" && (
          <View>
            <View style={styles.galleryHeader}>
              <HeartHandshake size={22} color={GREEN} />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.galleryTitle}>Your Impact in Action</Text>
                <Text style={styles.gallerySubtitle}>Add photos for Admin verification.</Text>
              </View>
            </View>
            
            <View style={styles.galleryGrid}>
              <TouchableOpacity style={styles.addPhotoCard} activeOpacity={0.7} onPress={handleAddPhoto}>
                 <Plus size={28} color={GREEN} />
                 <Text style={styles.addPhotoText}>Add Photos</Text>
              </TouchableOpacity>

              {gallery.length === 0 && (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No photos uploaded yet.</Text>
                </View>
              )}

              {gallery.map((img, index) => (
                <TouchableOpacity key={index} activeOpacity={0.8} style={styles.imageWrapper} onPress={() => handleDeletePhoto(index)}>
                  <Image source={{ uri: img }} style={styles.galleryImage} />
                  <View style={styles.deleteOverlay}>
                    <Trash2 size={16} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* CERTIFICATES TAB */}
        {activeTab === "Certificates" && (
          <View>
            <View style={styles.certHeader}>
              <FileText size={22} color={GREEN} />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.certTitle}>Tax & Appreciation</Text>
                <Text style={styles.certSubtitle}>Upload documents for Admin approval.</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.addCertCard} activeOpacity={0.8} onPress={handleAddCertificate}>
              <View style={styles.addCertIconBox}><UploadCloud size={22} color={GREEN} /></View>
              <Text style={styles.addCertText}>Upload New Document</Text>
            </TouchableOpacity>

            {certificates.length === 0 && (
              <View style={[styles.emptyCard, { width: '100%', aspectRatio: undefined, padding: 20 }]}>
                <Text style={styles.emptyText}>No documents uploaded yet.</Text>
              </View>
            )}

            {certificates.map((cert) => {
              const isApproved = cert.status === "Approved";
              return (
                <View key={cert.id} style={styles.certCard}>
                  <View style={styles.certIcon}>
                    <FileText size={24} color={GREEN} />
                  </View>
                  <View style={styles.certInfo}>
                    <Text style={styles.certName} numberOfLines={1}>{cert.title}</Text>
                    <Text style={styles.certPeriod}>{cert.period} • {cert.size}</Text>
                    
                    <View style={[styles.statusBadge, isApproved ? styles.statusApproved : styles.statusPending]}>
                      {isApproved ? <ShieldCheck size={10} color="#059669" /> : <Clock size={10} color="#D97706" />}
                      <Text style={[styles.statusText, isApproved ? {color: "#059669"} : {color: "#D97706"}]}>
                        {cert.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.certActions}>
                    <TouchableOpacity 
                      style={[styles.downloadBtn, !isApproved && { backgroundColor: "#CBD5E1", shadowOpacity: 0 }]} 
                      onPress={() => downloadCertificate(cert.title, cert.status)}
                    >
                      <Download size={18} color="#FFFFFF" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.certDeleteBtn} onPress={() => handleDeleteCertificate(cert.id)}>
                      <Trash2 size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

// Helper Components
function SettingItem({ icon, title, subtitle, onPress }: any) {
  return (
    <TouchableOpacity style={styles.optionCard} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.iconBox}>{icon}</View>
      <View style={styles.optionContent}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionSubtitle}>{subtitle}</Text>
      </View>
      <ChevronRight size={20} color="#CBD5E1" />
    </TouchableOpacity>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  headerBackground: { backgroundColor: GREEN, paddingTop: 45, paddingBottom: 35, paddingHorizontal: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  profileInfoRow: { flexDirection: "row", alignItems: "center" },
  avatarContainer: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 5 },
  avatarText: { fontFamily: "PoppinsBold", fontSize: 24, color: GREEN },
  textContainer: { flex: 1, marginLeft: 15 },
  userName: { fontFamily: "PoppinsBold", fontSize: 22, color: "#FFFFFF" },
  badgeRow: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  userEmail: { fontFamily: "PoppinsMedium", fontSize: 11, color: "#D1FAE5", marginLeft: 4 },
  editBtn: { backgroundColor: "rgba(255,255,255,0.25)", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  editBtnText: { fontFamily: "PoppinsSemiBold", fontSize: 11, color: "#FFFFFF" },
  
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },

  tabContainer: { flexDirection: "row", backgroundColor: "#FFFFFF", borderRadius: 16, padding: 5, marginBottom: 20, borderWidth: 1, borderColor: BORDER },
  tabButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 10, borderRadius: 12, gap: 6 },
  activeTabButton: { backgroundColor: GREEN },
  tabText: { fontFamily: "PoppinsSemiBold", fontSize: 11, color: MUTED },
  activeTabText: { color: "#FFFFFF" },

  impactWrapper: { flexDirection: "row", backgroundColor: "#FFFFFF", borderRadius: 20, padding: 20, marginBottom: 25, borderWidth: 1, borderColor: BORDER },
  impactBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  impactDivider: { width: 1, backgroundColor: BORDER, height: "100%" },
  impactValue: { fontFamily: "PoppinsBold", fontSize: 15, color: "#F59E0B", marginTop: 4 },
  impactValueNumber: { fontFamily: "PoppinsBold", fontSize: 20, color: TEXT, marginTop: 2 },
  impactLabel: { fontFamily: "PoppinsRegular", fontSize: 10, color: MUTED },

  sectionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 13, color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12, marginLeft: 5 },
  optionCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 18, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: BORDER },
  iconBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center", marginRight: 12, borderWidth: 1, borderColor: "#F1F5F9" },
  optionContent: { flex: 1 },
  optionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 14, color: TEXT },
  optionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: MUTED, marginTop: 2 },

  logoutButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#FEF2F2", borderRadius: 18, padding: 12, borderWidth: 1, borderColor: "#FEE2E2", justifyContent: "center" },
  logoutIconBox: { marginRight: 8 },
  logoutText: { fontFamily: "PoppinsBold", fontSize: 14, color: "#DC2626" },

  // GALLERY TAB STYLES
  galleryHeader: { flexDirection: "row", alignItems: "center", marginBottom: 15, backgroundColor: "#ECFDF5", padding: 15, borderRadius: 16, borderWidth: 1, borderColor: "#D1FAE5" },
  galleryTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: DARK_GREEN },
  gallerySubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#059669" },
  galleryGrid: { flexDirection: "row", flexWrap: "wrap", gap: "4%" },
  imageWrapper: { width: "48%", aspectRatio: 1, marginBottom: 15, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: BORDER, position: "relative" },
  galleryImage: { width: "100%", height: "100%" },
  deleteOverlay: { position: "absolute", top: 8, right: 8, backgroundColor: "rgba(0,0,0,0.6)", width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  addPhotoCard: { width: "48%", aspectRatio: 1, marginBottom: 15, borderRadius: 16, borderWidth: 1.5, borderColor: GREEN, borderStyle: "dashed", backgroundColor: "#F0FDF4", alignItems: "center", justifyContent: "center" },
  addPhotoText: { fontFamily: "PoppinsSemiBold", fontSize: 11, color: GREEN, marginTop: 8 },
  emptyCard: { width: "48%", aspectRatio: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontFamily: "PoppinsRegular", fontSize: 11, color: MUTED, textAlign: "center" },

  // CERTIFICATE TAB STYLES
  certHeader: { flexDirection: "row", alignItems: "center", marginBottom: 15, backgroundColor: "#ECFDF5", padding: 15, borderRadius: 16, borderWidth: 1, borderColor: "#D1FAE5" },
  certTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: DARK_GREEN },
  certSubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: "#059669" },
  certCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: BORDER },
  certIcon: { width: 46, height: 46, borderRadius: 12, backgroundColor: "#F0FDF4", alignItems: "center", justifyContent: "center", marginRight: 12 },
  certInfo: { flex: 1, paddingRight: 5 },
  certName: { fontFamily: "PoppinsSemiBold", fontSize: 13, color: TEXT },
  certPeriod: { fontFamily: "PoppinsMedium", fontSize: 10, color: MUTED, marginTop: 2 },
  
  statusBadge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, marginTop: 4, gap: 4 },
  statusApproved: { backgroundColor: "#D1FAE5" },
  statusPending: { backgroundColor: "#FEF3C7" },
  statusText: { fontFamily: "PoppinsSemiBold", fontSize: 8.5 },

  certActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  downloadBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", shadowColor: GREEN, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 3 },
  certDeleteBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center" },

  addCertCard: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#F0FDF4", borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1.5, borderColor: GREEN, borderStyle: "dashed" },
  addCertIconBox: { marginRight: 10 },
  addCertText: { fontFamily: "PoppinsSemiBold", fontSize: 13, color: GREEN },

  // MODAL STYLES
  modalOverlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#F8FAFC", borderTopLeftRadius: 30, borderTopRightRadius: 30, maxHeight: "80%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: BORDER, backgroundColor: "#FFFFFF", borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  modalTitle: { fontFamily: "PoppinsBold", fontSize: 16, color: TEXT },
  closeBtn: { padding: 5 },
  
  inputLabel: { fontFamily: "PoppinsSemiBold", fontSize: 12, color: TEXT, marginBottom: 8, marginLeft: 5 },
  inputBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER, borderRadius: 15, paddingHorizontal: 15, height: 55, marginBottom: 20 },
  input: { flex: 1, fontFamily: "PoppinsMedium", fontSize: 14, color: TEXT, marginLeft: 10 },
  saveBtn: { backgroundColor: GREEN, height: 55, borderRadius: 15, alignItems: "center", justifyContent: "center", marginTop: 10, shadowColor: GREEN, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 3 },
  saveBtnText: { fontFamily: "PoppinsBold", fontSize: 15, color: "#FFFFFF" },

  addressCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", padding: 15, borderRadius: 16, borderWidth: 1, borderColor: BORDER, marginBottom: 12 },
  addressIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 15 },
  addressType: { fontFamily: "PoppinsBold", fontSize: 14, color: TEXT },
  addressText: { fontFamily: "PoppinsRegular", fontSize: 11, color: MUTED, marginTop: 2, paddingRight: 10 },
  deleteBtn: { padding: 10, backgroundColor: "#FEF2F2", borderRadius: 10 },
  addAddressBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#ECFDF5", padding: 15, borderRadius: 16, borderWidth: 1, borderColor: "#D1FAE5", borderStyle: "dashed", marginTop: 5 },
  addAddressText: { fontFamily: "PoppinsSemiBold", fontSize: 13, color: GREEN, marginLeft: 8 },

  settingsGroup: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: BORDER, overflow: "hidden" },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  switchTitle: { fontFamily: "PoppinsSemiBold", fontSize: 14, color: TEXT },
  switchSubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: MUTED, marginTop: 2 },
  divider: { height: 1, backgroundColor: BORDER },

  prefGroup: { flexDirection: "row", gap: 10 },
  prefOption: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER, height: 50, borderRadius: 14, gap: 8 },
  prefOptionSelected: { backgroundColor: "#ECFDF5", borderColor: GREEN, borderWidth: 1.5 },
  prefText: { fontFamily: "PoppinsMedium", fontSize: 12, color: MUTED },
  prefTextSelected: { color: GREEN, fontFamily: "PoppinsBold" },

  bottomSpace: { height: 30 },
});