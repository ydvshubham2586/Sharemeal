import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  AlertTriangle,
  Apple,
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Clock,
  HeartHandshake,
  MapPin,
  Package,
  Pencil,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Timer,
  Utensils,
} from "lucide-react-native";
import { API_BASE_URL } from "../../constants/api";

// =====================================================
// COLORS
// =====================================================

const GREEN = "#10B981";
const DARK_GREEN = "#064E3B";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const BG = "#F8FAFC";

// =====================================================
// HELPER: SAFELY GET AUTH TOKEN FROM ASYNC STORAGE
// =====================================================

const getStoredToken = async (): Promise<string | null> => {
  const allKeys = await AsyncStorage.getAllKeys();
  console.log("📦 AsyncStorage Keys:", allKeys);

  const possibleKeys = [
    "sharemeal_token",
    "token",
    "userToken",
    "authToken",
    "accessToken",
  ];

  for (const key of possibleKeys) {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      const cleaned = raw.replace(/^"|"$/g, "").trim();
      if (cleaned && cleaned !== "null" && cleaned !== "undefined") {
        console.log(`🔑 Token found under key: "${key}"`);
        return cleaned;
      }
    }
  }

  return null;
};

// =====================================================
// COMPONENT
// =====================================================

export default function DonateScreen() {
  // =========================================
  // FORM STATES
  // =========================================

  const [selectedFood, setSelectedFood] = useState("");
  const [quantity, setQuantity] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [expiryTime, setExpiryTime] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================================
  // LOCATION STATES
  // =========================================

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // =========================================
  // FOOD OPTIONS
  // =========================================

  const foodOptions = [
    "Cooked Food",
    "Bakery",
    "Fruits & Vegetables",
    "Groceries",
    "Packed Meals",
  ];

  // =========================================
  // FOOD ICON
  // =========================================

  const renderFoodIcon = (food: string, selected: boolean) => {
    const iconColor = selected ? GREEN : "#64748B";

    switch (food) {
      case "Cooked Food":
        return <ChefHat size={22} color={iconColor} strokeWidth={2} />;
      case "Bakery":
        return <Utensils size={22} color={iconColor} strokeWidth={2} />;
      case "Fruits & Vegetables":
        return <Apple size={22} color={iconColor} strokeWidth={2} />;
      case "Groceries":
        return <ShoppingBag size={22} color={iconColor} strokeWidth={2} />;
      case "Packed Meals":
        return <Package size={22} color={iconColor} strokeWidth={2} />;
      default:
        return <Package size={22} color={iconColor} strokeWidth={2} />;
    }
  };

  // =========================================
  // CURRENT LOCATION
  // =========================================

  const handleCurrentLocation = async () => {
    try {
      setLoadingLocation(true);

      const servicesEnabled = await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        Alert.alert(
          "Location Services Off",
          "Please turn on Location/GPS on your phone and try again."
        );
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Location Permission Required",
          "Please allow ShareMeal to access your location."
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const lat = currentLocation.coords.latitude;
      const lng = currentLocation.coords.longitude;

      setLatitude(lat);
      setLongitude(lng);

      const addresses = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

      if (addresses.length > 0) {
        const address = addresses[0];

        const parts = [
          address.name,
          address.street,
          address.district,
          address.city,
          address.region,
          address.postalCode,
        ].filter(Boolean);

        const readableAddress = parts.join(", ");

        setLocation(readableAddress || `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      } else {
        setLocation(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    } catch (error) {
      console.log("Location error:", error);

      Alert.alert(
        "Location Error",
        "Unable to detect your current location. Please enter the pickup address manually."
      );
    } finally {
      setLoadingLocation(false);
    }
  };

  // =========================================
  // MANUAL LOCATION CHANGE
  // =========================================

  const handleLocationChange = (text: string) => {
    setLocation(text);
    setLatitude(null);
    setLongitude(null);
  };

  // =========================================
  // CONTINUE & SAVE TO MONGODB BACKEND
  // =========================================

  const handleContinue = async () => {
    if (!selectedFood) {
      Alert.alert("Food Type Required", "Please select what type of food you are donating.");
      return;
    }

    if (!quantity.trim()) {
      Alert.alert("Quantity Required", "Please enter the approximate quantity.");
      return;
    }

    if (!pickupTime.trim()) {
      Alert.alert("Pickup Time Required", "Please enter the pickup deadline.");
      return;
    }

    if (!expiryTime.trim()) {
      Alert.alert("Expiry Time Required", "Please enter when the food will expire or should be consumed by.");
      return;
    }

    if (!location.trim()) {
      Alert.alert("Location Required", "Please enter the pickup location or use your current location.");
      return;
    }

    try {
      setLoading(true);

      const token = await getStoredToken();

      if (!token) {
        Alert.alert(
          "Login Required",
          "Your authentication token is missing. Please log out and log in again."
        );
        return;
      }

      // =========================================
      // MONGODB API CALL
      // =========================================
      const response = await fetch(`${API_BASE_URL}/donations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          foodType: selectedFood,
          quantity: quantity.trim(),
          pickupTime: pickupTime.trim(),
          expiryTime: expiryTime.trim(),
          location: location.trim(),
          notes: notes.trim(),
          latitude: latitude !== null ? latitude : undefined,
          longitude: longitude !== null ? longitude : undefined,
        }),
      });

      const rawText = await response.text();
      let data: any = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = { success: false, message: rawText || "Invalid server response." };
      }

      console.log("Donation API Response:", data);

      if (response.status === 401) {
        Alert.alert(
          "Session Expired",
          data.message || "Please log out and log in again."
        );
        return;
      }

      if (!response.ok || !data.success) {
        Alert.alert("Donation Failed", data.message || "Could not post donation to server.");
        return;
      }

      // =========================================
      // SUCCESS & ROUTING TO NGO MATCHING
      // =========================================
      Alert.alert("Success! 🎉", "Your donation has been saved to the database.", [
        {
          text: "Find NGO Match",
          onPress: () => {
            router.push({
              pathname: "/ngo-matching",
              params: {
                foodType: selectedFood,
                quantity: quantity.trim(),
                pickupTime: pickupTime.trim(),
                expiryTime: expiryTime.trim(),
                location: location.trim(),
                notes: notes.trim(),
                latitude: latitude !== null ? String(latitude) : "",
                longitude: longitude !== null ? String(longitude) : "",
              },
            });
          },
        },
      ]);
    } catch (error) {
      console.log("Donation API error:", error);
      Alert.alert("Connection Error", "Unable to connect to server. Please check backend.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // UI
  // =========================================

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* =====================================
            HEADER
        ===================================== */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={22} color="#334155" strokeWidth={2} />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>MAKE AN IMPACT</Text>
            <Text style={styles.title}>Donate Food</Text>
            <Text style={styles.subtitle}>Turn your surplus food into someone's next meal.</Text>
          </View>
        </View>

        {/* =====================================
            IMPACT BANNER
        ===================================== */}
        <View style={styles.impactBanner}>
          <View style={styles.impactIcon}>
            <HeartHandshake size={24} color={GREEN} strokeWidth={2} />
          </View>
          <View style={styles.impactContent}>
            <Text style={styles.impactTitle}>Every donation matters</Text>
            <Text style={styles.impactText}>Share good food. Reduce waste. Help someone in need.</Text>
          </View>
        </View>

        {/* =====================================
            01 FOOD TYPE
        ===================================== */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionNumber}>01</Text>
            <View>
              <Text style={styles.sectionTitle}>What are you donating?</Text>
              <Text style={styles.sectionSubtitle}>Select the food category</Text>
            </View>
          </View>

          <View style={styles.foodGrid}>
            {foodOptions.map((item) => {
              const selected = selectedFood === item;
              return (
                <TouchableOpacity
                  key={item}
                  activeOpacity={0.8}
                  style={[styles.foodOption, selected && styles.foodOptionSelected]}
                  onPress={() => setSelectedFood(item)}
                >
                  <View style={[styles.foodIcon, selected && styles.foodIconSelected]}>
                    {renderFoodIcon(item, selected)}
                  </View>
                  <Text style={[styles.foodName, selected && styles.foodNameSelected]}>{item}</Text>
                  {selected && (
                    <View style={styles.checkCircle}>
                      <ShieldCheck size={13} color="#FFFFFF" strokeWidth={2.5} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* =====================================
            02 QUANTITY
        ===================================== */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionNumber}>02</Text>
            <View>
              <Text style={styles.sectionTitle}>How much food?</Text>
              <Text style={styles.sectionSubtitle}>Give an approximate quantity</Text>
            </View>
          </View>
          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <Scale size={20} color={GREEN} strokeWidth={2} />
            </View>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              placeholder="e.g. 20 meals or 5 kg"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
          </View>
        </View>

        {/* =====================================
            03 PICKUP DEADLINE
        ===================================== */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionNumber}>03</Text>
            <View>
              <Text style={styles.sectionTitle}>Pickup deadline</Text>
              <Text style={styles.sectionSubtitle}>When should the food be collected?</Text>
            </View>
          </View>
          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <Clock size={20} color={GREEN} strokeWidth={2} />
            </View>
            <TextInput
              value={pickupTime}
              onChangeText={setPickupTime}
              placeholder="e.g. Today, 7:00 PM"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
          </View>
        </View>

        {/* =====================================
            04 FOOD EXPIRY
        ===================================== */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionNumber}>04</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Food expiry / best before</Text>
              <Text style={styles.sectionSubtitle}>When will this food expire?</Text>
            </View>
          </View>
          <View style={styles.expiryInfo}>
            <View style={styles.expiryInfoIcon}>
              <AlertTriangle size={17} color="#D97706" strokeWidth={2} />
            </View>
            <Text style={styles.expiryInfoText}>
              Please provide the latest safe time for the food to be consumed.
            </Text>
          </View>
          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <Timer size={20} color={GREEN} strokeWidth={2} />
            </View>
            <TextInput
              value={expiryTime}
              onChangeText={setExpiryTime}
              placeholder="e.g. Today, 9:00 PM"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
          </View>
        </View>

        {/* =====================================
            05 PICKUP LOCATION
        ===================================== */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionNumber}>05</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Pickup location</Text>
              <Text style={styles.sectionSubtitle}>Where should our volunteer collect it?</Text>
            </View>
          </View>

          <View style={styles.inputWrapper}>
            <View style={styles.inputIcon}>
              <MapPin size={20} color={GREEN} strokeWidth={2} />
            </View>
            <TextInput
              value={location}
              onChangeText={handleLocationChange}
              placeholder="Enter pickup address"
              placeholderTextColor="#94A3B8"
              style={[styles.input, styles.locationInput]}
              multiline
            />
          </View>

          {/* CURRENT LOCATION */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.currentLocation}
            onPress={handleCurrentLocation}
            disabled={loadingLocation}
          >
            <View style={styles.currentLocationIcon}>
              {loadingLocation ? (
                <ActivityIndicator size="small" color="#059669" />
              ) : (
                <MapPin size={19} color="#059669" strokeWidth={2} />
              )}
            </View>
            <View style={styles.currentLocationContent}>
              <Text style={styles.currentLocationText}>
                {loadingLocation ? "Detecting your location..." : "Use my current location"}
              </Text>
              {!loadingLocation && (
                <Text style={styles.currentLocationHint}>
                  GPS will automatically fill the address
                </Text>
              )}
            </View>
          </TouchableOpacity>

          {/* MANUAL LOCATION INFO */}
          <View style={styles.manualLocationCard}>
            <View style={styles.manualLocationIcon}>
              <Pencil size={17} color="#64748B" strokeWidth={2} />
            </View>
            <View style={styles.manualLocationContent}>
              <Text style={styles.manualLocationTitle}>Need another pickup location?</Text>
              <Text style={styles.manualLocationText}>
                No problem. Simply type the restaurant, hotel, home or any other pickup address above.
              </Text>
            </View>
          </View>

          {/* GPS STATUS */}
          {latitude !== null && longitude !== null && (
            <View style={styles.gpsStatus}>
              <ShieldCheck size={13} color="#047857" strokeWidth={2.5} />
              <Text style={styles.gpsStatusText}>GPS location detected</Text>
            </View>
          )}
        </View>

        {/* =====================================
            06 NOTES
        ===================================== */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionNumber}>06</Text>
            <View>
              <Text style={styles.sectionTitle}>Additional notes</Text>
              <Text style={styles.sectionSubtitle}>Anything the NGO should know?</Text>
            </View>
          </View>
          <View style={[styles.inputWrapper, styles.notesWrapper]}>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Example: Food is packed separately..."
              placeholderTextColor="#94A3B8"
              style={[styles.input, styles.notesInput]}
              multiline
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* =====================================
            FOOD SAFETY
        ===================================== */}
        <View style={styles.safetyCard}>
          <View style={styles.safetyIcon}>
            <ShieldCheck size={20} color="#D97706" strokeWidth={2} />
          </View>
          <View style={styles.safetyContent}>
            <Text style={styles.safetyTitle}>Food safety reminder</Text>
            <Text style={styles.safetyText}>
              Please donate food that is fresh, safe to consume and properly packed.
              Never donate expired or spoiled food.
            </Text>
          </View>
        </View>

        {/* =====================================
            CONTINUE / SUBMIT BUTTON
        ===================================== */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.continueButton}
          onPress={handleContinue}
          disabled={loading}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.continueTitle}>
              {loading ? "Posting Donation..." : "Find NGO & Continue"}
            </Text>
            <Text style={styles.continueSubtitle}>We'll find the best match for your donation</Text>
          </View>
          <View style={styles.continueArrow}>
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <ArrowRight size={23} color="#FFFFFF" strokeWidth={2} />
            )}
          </View>
        </TouchableOpacity>

        <Text style={styles.bottomText}>ShareMeal • Sharing Food. Saving Lives.</Text>
        <View style={styles.bottomSpace} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 10,
    letterSpacing: 1.3,
    color: GREEN,
  },
  title: {
    fontFamily: "PoppinsBold",
    fontSize: 30,
    lineHeight: 38,
    color: TEXT,
    marginTop: 1,
  },
  subtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 11,
    lineHeight: 17,
    color: MUTED,
    marginTop: 2,
  },
  impactBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#A7F3D0",
    padding: 14,
    marginBottom: 27,
  },
  impactIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  impactContent: {
    flex: 1,
  },
  impactTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 13,
    color: "#065F46",
  },
  impactText: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    lineHeight: 15,
    color: "#047857",
    marginTop: 2,
  },
  section: {
    marginBottom: 27,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },
  sectionNumber: {
    fontFamily: "PoppinsBold",
    fontSize: 11,
    color: GREEN,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 10,
  },
  sectionTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 17,
    color: TEXT,
  },
  sectionSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    color: MUTED,
    marginTop: 2,
  },
  foodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  foodOption: {
    width: "48%",
    minHeight: 105,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 12,
    position: "relative",
  },
  foodOptionSelected: {
    borderColor: GREEN,
    backgroundColor: "#F0FDF4",
    borderWidth: 1.5,
  },
  foodIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  foodIconSelected: {
    backgroundColor: "#D1FAE5",
  },
  foodName: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 11,
    color: "#334155",
  },
  foodNameSelected: {
    color: "#047857",
  },
  checkCircle: {
    position: "absolute",
    right: 9,
    top: 9,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrapper: {
    minHeight: 58,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },
  inputIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: "PoppinsMedium",
    fontSize: 13,
    color: TEXT,
    paddingVertical: 10,
  },
  locationInput: {
    minHeight: 65,
  },
  expiryInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFBEB",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: 10,
    marginBottom: 10,
  },
  expiryInfoIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  expiryInfoText: {
    flex: 1,
    fontFamily: "PoppinsRegular",
    fontSize: 9.5,
    lineHeight: 14,
    color: "#92400E",
  },
  currentLocation: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    alignSelf: "stretch",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 15,
    padding: 11,
  },
  currentLocationIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  currentLocationContent: {
    flex: 1,
  },
  currentLocationText: {
    fontFamily: "PoppinsBold",
    fontSize: 12,
    color: "#047857",
  },
  currentLocationHint: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    color: "#059669",
    marginTop: 2,
  },
  manualLocationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 15,
    padding: 11,
    marginTop: 10,
  },
  manualLocationIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },
  manualLocationContent: {
    flex: 1,
  },
  manualLocationTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 11,
    color: "#334155",
  },
  manualLocationText: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    lineHeight: 14,
    color: MUTED,
    marginTop: 2,
  },
  gpsStatus: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D1FAE5",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 8,
  },
  gpsStatusText: {
    fontFamily: "PoppinsBold",
    fontSize: 8,
    color: "#047857",
    marginLeft: 4,
  },
  notesWrapper: {
    minHeight: 110,
    alignItems: "flex-start",
  },
  notesInput: {
    minHeight: 90,
    paddingTop: 12,
  },
  safetyCard: {
    flexDirection: "row",
    backgroundColor: "#FFFBEB",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: 13,
    marginBottom: 18,
  },
  safetyIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  safetyContent: {
    flex: 1,
  },
  safetyTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 12,
    color: "#92400E",
  },
  safetyText: {
    fontFamily: "PoppinsRegular",
    fontSize: 9.5,
    lineHeight: 15,
    color: "#A16207",
    marginTop: 2,
  },
  continueButton: {
    minHeight: 72,
    borderRadius: 21,
    backgroundColor: GREEN,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: GREEN,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 5,
  },
  continueTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  continueSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    color: "#D1FAE5",
    marginTop: 2,
  },
  continueArrow: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomText: {
    textAlign: "center",
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    color: "#94A3B8",
    marginTop: 18,
  },
  bottomSpace: {
    height: 20,
  },
});
