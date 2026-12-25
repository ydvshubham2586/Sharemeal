import { router } from "expo-router";
import {
  AlertCircle,
  ArrowLeft,
  BellRing,
  Check,
  ChevronDown,
  Clock3,
  MapPin,
  Package,
  Save,
  Utensils
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  LayoutAnimation,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const foodTypes = [
  "Cooked Food",
  "Packed Food",
  "Bakery",
  "Fruits",
  "Vegetables",
  "Groceries",
];

const operatingDaysList = ["All Days", "Mon-Fri", "Weekends"];

const pickupTimes = ["Morning", "Afternoon", "Evening", "Anytime"];

const alertOptions = ["All Donations", "Urgent Only", "Nearby Only"];

export default function NgoPreferencesScreen() {
  const [selectedFoodTypes, setSelectedFoodTypes] = useState<string[]>([
    "Cooked Food",
    "Packed Food",
  ]);

  const [capacity, setCapacity] = useState("500");
  const [operatingDays, setOperatingDays] = useState("All Days");
  const [pickupTime, setPickupTime] = useState("Anytime");
  const [urgentDonation, setUrgentDonation] = useState(true);
  const [serviceAreas, setServiceAreas] = useState("Andheri, Bandra, Goregaon");
  const [alertPreference, setAlertPreference] = useState("All Donations");

  const toggleFoodType = (food: string) => {
    setSelectedFoodTypes((current) => {
      if (current.includes(food)) {
        return current.filter((item) => item !== food);
      }
      return [...current, food];
    });
  };

  // Smooth animation for the toggle switch
  const handleToggleUrgent = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setUrgentDonation(!urgentDonation);
  };

  const handleSave = () => {
    if (selectedFoodTypes.length === 0) {
      Alert.alert(
        "Food Type Required",
        "Please select at least one food type."
      );
      return;
    }

    Alert.alert(
      "Preferences Saved ✅",
      "Your NGO donation preferences have been updated.",
      [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#0F172A" strokeWidth={2.2} />
        </TouchableOpacity>

        <View>
          <Text style={styles.eyebrow}>NGO PROFILE</Text>
          <Text style={styles.title}>Preferences</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* INTRO */}
        <View style={styles.introCard}>
          <View style={styles.introIcon}>
            <Utensils size={24} color="#10B981" strokeWidth={2.2} />
          </View>
          <View style={styles.introContent}>
            <Text style={styles.introTitle}>
              Customize your donation preferences
            </Text>
            <Text style={styles.introText}>
              These preferences help ShareMeal match suitable donations with your
              NGO.
            </Text>
          </View>
        </View>

        {/* FOOD TYPES */}
        <SectionHeader
          title="Food Types"
          subtitle="Choose the food your NGO accepts"
        />

        <View style={styles.foodGrid}>
          {foodTypes.map((food) => {
            const selected = selectedFoodTypes.includes(food);
            return (
              <TouchableOpacity
                key={food}
                activeOpacity={0.8}
                onPress={() => toggleFoodType(food)}
                style={[
                  styles.foodChip,
                  selected && styles.foodChipSelected,
                ]}
              >
                <View
                  style={[
                    styles.checkbox,
                    selected && styles.checkboxSelected,
                  ]}
                >
                  {selected && (
                    <Check size={15} color="#FFFFFF" strokeWidth={3} />
                  )}
                </View>
                <Text
                  style={[
                    styles.foodChipText,
                    selected && styles.foodChipTextSelected,
                  ]}
                >
                  {food}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* CAPACITY */}
        <SectionHeader
          title="Maximum Capacity"
          subtitle="Maximum meals your NGO can receive"
        />

        <View style={styles.capacityCard}>
          <View style={styles.largeIcon}>
            <Package size={24} color="#10B981" strokeWidth={2.2} />
          </View>
          <View style={styles.capacityContent}>
            <Text style={styles.cardTitle}>Daily Donation Capacity</Text>
            <Text style={styles.cardSubtitle}>Type or select meals per day</Text>
          </View>
          <View style={styles.capacityValue}>
            <TextInput
              style={styles.capacityInput}
              value={capacity}
              onChangeText={setCapacity}
              keyboardType="numeric"
              maxLength={5}
            />
            <Text style={styles.capacityUnit}>meals</Text>
          </View>
        </View>

        <View style={styles.capacityButtons}>
          {["100", "250", "500", "1000"].map((value) => {
            const selected = capacity === value;
            return (
              <TouchableOpacity
                key={value}
                activeOpacity={0.8}
                onPress={() => setCapacity(value)}
                style={[
                  styles.capacityButton,
                  selected && styles.capacityButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.capacityButtonText,
                    selected && styles.capacityButtonTextSelected,
                  ]}
                >
                  {value}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* OPERATING DAYS (NEW) */}
        <SectionHeader
          title="Operating Days"
          subtitle="When does your NGO operate?"
        />
        <View style={styles.timeOptions}>
          {operatingDaysList.map((day) => {
            const selected = operatingDays === day;
            return (
              <TouchableOpacity
                key={day}
                activeOpacity={0.8}
                onPress={() => setOperatingDays(day)}
                style={[
                  styles.timeChip,
                  selected && styles.timeChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.timeText,
                    selected && styles.timeTextSelected,
                  ]}
                >
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* PICKUP */}
        <SectionHeader
          title="Pickup Availability"
          subtitle="When your NGO can receive donations"
        />
        <View style={styles.optionCard}>
          <View style={styles.optionIcon}>
            <Clock3 size={24} color="#10B981" />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.cardTitle}>Preferred Pickup Time</Text>
            <Text style={styles.cardSubtitle}>Select your preferred time</Text>
          </View>
          <ChevronDown size={22} color="#64748B" />
        </View>

        <View style={styles.timeOptions}>
          {pickupTimes.map((time) => {
            const selected = pickupTime === time;
            return (
              <TouchableOpacity
                key={time}
                activeOpacity={0.8}
                onPress={() => setPickupTime(time)}
                style={[
                  styles.timeChip,
                  selected && styles.timeChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.timeText,
                    selected && styles.timeTextSelected,
                  ]}
                >
                  {time}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* URGENT (WITH ANIMATION) */}
        <SectionHeader
          title="Urgent Donations"
          subtitle="Receive high-priority donation alerts"
        />

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.toggleCard,
            urgentDonation && styles.toggleCardActive,
          ]}
          onPress={handleToggleUrgent}
        >
          <View
            style={[
              styles.toggleIcon,
              urgentDonation && styles.toggleIconActive,
            ]}
          >
            <AlertCircle
              size={24}
              color={urgentDonation ? "#EF4444" : "#64748B"}
            />
          </View>
          <View style={styles.toggleContent}>
            <Text style={styles.cardTitle}>Emergency / Urgent Donations</Text>
            <Text style={styles.cardSubtitle}>
              Get notified when urgent food is available nearby.
            </Text>
          </View>
          <View
            style={[
              styles.switchOuter,
              urgentDonation && styles.switchOuterActive,
            ]}
          >
            <View
              style={[
                styles.switchThumb,
                urgentDonation && styles.switchThumbActive,
              ]}
            />
          </View>
        </TouchableOpacity>

        {/* SERVICE AREAS */}
        <SectionHeader
          title="Service Areas"
          subtitle="Areas where your NGO can collect food"
        />
        <View style={styles.areaCard}>
          <View style={styles.areaIcon}>
            <MapPin size={24} color="#10B981" />
          </View>
          <View style={styles.areaContent}>
            <Text style={styles.cardTitle}>Operating Areas</Text>
            <Text style={styles.areaText}>{serviceAreas}</Text>
          </View>
        </View>

        {/* ALERT PREFERENCE */}
        <SectionHeader
          title="Donation Alerts"
          subtitle="Choose which donation alerts you receive"
        />
        <View style={styles.alertOptions}>
          {alertOptions.map((option) => {
            const selected = alertPreference === option;
            return (
              <TouchableOpacity
                key={option}
                activeOpacity={0.8}
                onPress={() => setAlertPreference(option)}
                style={[
                  styles.alertOption,
                  selected && styles.alertOptionSelected,
                ]}
              >
                <BellRing
                  size={20}
                  color={selected ? "#10B981" : "#64748B"}
                />
                <Text
                  style={[
                    styles.alertText,
                    selected && styles.alertTextSelected,
                  ]}
                >
                  {option}
                </Text>
                {selected && (
                  <Check size={20} color="#10B981" strokeWidth={2.5} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* SAVE */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.saveButton}
          onPress={handleSave}
        >
          <Save size={22} color="#FFFFFF" strokeWidth={2.3} />
          <Text style={styles.saveText}>Save Preferences</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, flexDirection: "row", alignItems: "center" },
  backButton: { width: 48, height: 48, borderRadius: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center", justifyContent: "center", marginRight: 14 },
  eyebrow: { fontFamily: "PoppinsMedium", fontSize: 12, letterSpacing: 1.2, color: "#10B981" },
  title: { fontFamily: "PoppinsBold", fontSize: 26, color: "#0F172A", marginTop: 2 },
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  introCard: { backgroundColor: "#ECFDF5", borderRadius: 20, borderWidth: 1, borderColor: "#D1FAE5", padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 28 },
  introIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", marginRight: 14 },
  introContent: { flex: 1 },
  introTitle: { fontFamily: "PoppinsSemiBold", fontSize: 15, color: "#065F46" },
  introText: { fontFamily: "PoppinsRegular", fontSize: 13, lineHeight: 18, color: "#047857", marginTop: 4 },
  sectionHeader: { marginTop: 10, marginBottom: 14 },
  sectionTitle: { fontFamily: "PoppinsSemiBold", fontSize: 19, color: "#0F172A" },
  sectionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 13, color: "#94A3B8", marginTop: 3 },
  foodGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  foodChip: { minHeight: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", flexDirection: "row", alignItems: "center" },
  foodChipSelected: { backgroundColor: "#ECFDF5", borderColor: "#10B981" },
  checkbox: { width: 24, height: 24, borderRadius: 8, backgroundColor: "#F1F5F9", borderWidth: 1, borderColor: "#CBD5E1", alignItems: "center", justifyContent: "center", marginRight: 10 },
  checkboxSelected: { backgroundColor: "#10B981", borderColor: "#10B981" },
  foodChipText: { fontFamily: "PoppinsMedium", fontSize: 13, color: "#64748B" },
  foodChipTextSelected: { color: "#047857" },
  capacityCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0", padding: 16, flexDirection: "row", alignItems: "center" },
  largeIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 14 },
  capacityContent: { flex: 1 },
  cardTitle: { fontFamily: "PoppinsSemiBold", fontSize: 15, color: "#0F172A" },
  cardSubtitle: { fontFamily: "PoppinsRegular", fontSize: 13, lineHeight: 18, color: "#64748B", marginTop: 3 },
  capacityValue: { alignItems: "flex-end" },
  
  // 🔥 New input styles
  capacityInput: { fontFamily: "PoppinsBold", fontSize: 24, color: "#10B981", padding: 0, margin: 0, textAlign: "right", minWidth: 50 },
  
  capacityUnit: { fontFamily: "PoppinsRegular", fontSize: 12, color: "#64748B" },
  capacityButtons: { flexDirection: "row", gap: 10, marginTop: 12, marginBottom: 16 },
  capacityButton: { flex: 1, height: 44, borderRadius: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center", justifyContent: "center" },
  capacityButtonSelected: { backgroundColor: "#10B981", borderColor: "#10B981" },
  capacityButtonText: { fontFamily: "PoppinsMedium", fontSize: 13, color: "#64748B" },
  capacityButtonTextSelected: { color: "#FFFFFF" },
  optionCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0", padding: 16, flexDirection: "row", alignItems: "center" },
  optionIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 14 },
  optionContent: { flex: 1 },
  timeOptions: { flexDirection: "row", gap: 10, marginTop: 12, marginBottom: 16 },
  timeChip: { flex: 1, height: 44, borderRadius: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center", justifyContent: "center" },
  timeChipSelected: { backgroundColor: "#10B981", borderColor: "#10B981" },
  timeText: { fontFamily: "PoppinsMedium", fontSize: 13, color: "#64748B" },
  timeTextSelected: { color: "#FFFFFF" },
  toggleCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0", padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 16 },
  toggleCardActive: { borderColor: "#FECACA", backgroundColor: "#FFFBFB" },
  toggleIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center", marginRight: 14 },
  toggleIconActive: { backgroundColor: "#FEF2F2" },
  toggleContent: { flex: 1, marginRight: 12 },
  switchOuter: { width: 52, height: 30, borderRadius: 15, backgroundColor: "#CBD5E1", padding: 3, justifyContent: "center" },
  switchOuterActive: { backgroundColor: "#10B981" },
  switchThumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: "#FFFFFF", alignSelf: "flex-start" },
  switchThumbActive: { alignSelf: "flex-end" },
  areaCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0", padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 16 },
  areaIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center", marginRight: 14 },
  areaContent: { flex: 1 },
  areaText: { fontFamily: "PoppinsRegular", fontSize: 13, lineHeight: 18, color: "#64748B", marginTop: 4 },
  alertOptions: { gap: 10, marginBottom: 20 },
  alertOption: { minHeight: 54, backgroundColor: "#FFFFFF", borderRadius: 16, borderWidth: 1, borderColor: "#E2E8F0", paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  alertOptionSelected: { backgroundColor: "#ECFDF5", borderColor: "#A7F3D0" },
  alertText: { flex: 1, fontFamily: "PoppinsMedium", fontSize: 14, color: "#64748B" },
  alertTextSelected: { color: "#047857" },
  saveButton: { height: 56, borderRadius: 16, backgroundColor: "#10B981", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 10 },
  saveText: { fontFamily: "PoppinsSemiBold", fontSize: 16, color: "#FFFFFF" },
  bottomSpace: { height: 40 },
});