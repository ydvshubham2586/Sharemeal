import { CheckCircle2, Search, X } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ==========================================
// COLORS
// ==========================================
const GREEN = "#10B981";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const BG = "#F8FAFC";

export default function ExploreScreen() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("All");

  const categories = [
    { name: "All", emoji: "✨" },
    { name: "NGOs", emoji: "🤝" },
    { name: "Food", emoji: "🍱" },
    { name: "Nearby", emoji: "📍" },
  ];

  const initiatives = [
    {
      name: "Hope Foundation",
      type: "NGO",
      distance: "1.2 km",
      meals: "120+ meals",
      emoji: "🤝",
      description: "Helping families and communities with daily food support.",
    },
    {
      name: "Green Plate Community",
      type: "Food Initiative",
      distance: "2.4 km",
      meals: "85+ meals",
      emoji: "🍃",
      description: "A local community working to reduce food waste.",
    },
    {
      name: "Care & Share",
      type: "NGO",
      distance: "3.1 km",
      meals: "210+ meals",
      emoji: "❤️",
      description: "Supporting children and families through food donations.",
    },
    {
      name: "Meal Connect",
      type: "Food Initiative",
      distance: "4.5 km",
      meals: "65+ meals",
      emoji: "🍽️",
      description: "Connecting surplus food with people who need it.",
    },
  ];

  // ==========================================
  // FILTER & SEARCH LOGIC
  // ==========================================
  const filtered = useMemo(() => {
    return initiatives.filter((item) => {
      // Search matching
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.type.toLowerCase().includes(search.toLowerCase());

      // Category matching
      let matchesCategory = false;
      if (selected === "All") {
        matchesCategory = true;
      } else if (selected === "NGOs") {
        matchesCategory = item.type === "NGO";
      } else if (selected === "Food") {
        matchesCategory = item.type === "Food Initiative";
      } else if (selected === "Nearby") {
        // Logic for Nearby: Only show if distance is less than 3 km
        const distanceNumber = parseFloat(item.distance.split(" ")[0]);
        matchesCategory = distanceNumber <= 3.0;
      }

      return matchesSearch && matchesCategory;
    });
  }, [search, selected]);

  // ==========================================
  // CARD CLICK HANDLER
  // ==========================================
  const handleCardClick = (ngoName: string) => {
    Alert.alert(
      ngoName,
      `You selected ${ngoName}. In the next update, this will open the full profile of this initiative to donate directly.`,
      [{ text: "Close", style: "cancel" }]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ==============================
            HEADER
        ============================== */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>DISCOVER</Text>
            <Text style={styles.title}>Explore</Text>
            <Text style={styles.subtitle}>
              Discover people and initiatives making a difference.
            </Text>
          </View>
          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>🌍</Text>
          </View>
        </View>

        {/* ==============================
            SEARCH
        ============================== */}
        <View style={styles.searchBox}>
          <Search size={20} color="#64748B" style={styles.searchIcon} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search NGOs or initiatives"
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* ==============================
            CATEGORIES
        ============================== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {categories.map((item) => {
            const active = selected === item.name;
            return (
              <TouchableOpacity
                key={item.name}
                activeOpacity={0.8}
                onPress={() => setSelected(item.name)}
                style={[styles.category, active && styles.activeCategory]}
              >
                <Text style={styles.categoryEmoji}>{item.emoji}</Text>
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.activeCategoryText,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ==============================
            FEATURED SECTION HEADER
        ============================== */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Near you</Text>
            <Text style={styles.sectionSubtitle}>
              Initiatives making an impact nearby
            </Text>
          </View>
          <View style={styles.locationBadge}>
            <Text style={styles.locationBadgeText}>📍 Nearby</Text>
          </View>
        </View>

        {/* ==============================
            INITIATIVE CARDS
        ============================== */}
        {filtered.length > 0 ? (
          filtered.map((item, index) => (
            <TouchableOpacity
              key={item.name}
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => handleCardClick(item.name)} // Added onPress here!
            >
              {/* TOP ROW */}
              <View style={styles.cardTop}>
                <View
                  style={[
                    styles.cardIcon,
                    index % 2 === 0 ? styles.greenIcon : styles.blueIcon,
                  ]}
                >
                  <Text style={styles.cardEmoji}>{item.emoji}</Text>
                </View>

                <View style={styles.cardMain}>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <View style={styles.typeRow}>
                    <Text style={styles.typeText}>{item.type}</Text>
                    <View style={styles.dot} />
                    <Text style={styles.distanceText}>{item.distance}</Text>
                  </View>
                </View>

                <View style={styles.verified}>
                   <CheckCircle2 size={16} color={GREEN} strokeWidth={2.5}/>
                </View>
              </View>

              {/* DESCRIPTION */}
              <Text style={styles.description}>{item.description}</Text>

              {/* BOTTOM ROW */}
              <View style={styles.cardBottom}>
                <View style={styles.mealsBox}>
                  <Text style={styles.mealsEmoji}>🍱</Text>
                  <Text style={styles.mealsText}>{item.meals}</Text>
                </View>
                <View style={styles.viewButton}>
                  <Text style={styles.viewButtonText}>View</Text>
                  <Text style={styles.viewArrow}>→</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          /* EMPTY STATE */
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyEmoji}>🔎</Text>
            </View>
            <Text style={styles.emptyTitle}>Nothing found</Text>
            <Text style={styles.emptyText}>
              Try searching for another NGO or initiative.
            </Text>
          </View>
        )}

        {/* ==============================
            IMPACT BANNER
        ============================== */}
        <View style={styles.impactBanner}>
          <View style={styles.impactBannerIcon}>
            <Text style={styles.impactBannerEmoji}>💚</Text>
          </View>
          <View style={styles.impactBannerContent}>
            <Text style={styles.impactBannerTitle}>
              Together, we can do more.
            </Text>
            <Text style={styles.impactBannerText}>
              Every connection can turn surplus food into someone's next meal.
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 35 },
  
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  eyebrow: { fontFamily: "PoppinsSemiBold", fontSize: 10, letterSpacing: 1.2, color: GREEN, marginBottom: 3 },
  title: { fontFamily: "PoppinsBold", fontSize: 27, color: TEXT },
  subtitle: { fontFamily: "PoppinsRegular", fontSize: 11, lineHeight: 16, color: MUTED, marginTop: 2, maxWidth: 280 },
  headerIcon: { width: 49, height: 49, borderRadius: 16, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center" },
  headerEmoji: { fontSize: 23 },

  searchBox: { height: 54, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER, borderRadius: 17, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, marginBottom: 15 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontFamily: "PoppinsMedium", fontSize: 13, color: TEXT },

  categoryScroll: { marginBottom: 27 },
  category: { height: 43, paddingHorizontal: 14, borderRadius: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: BORDER, flexDirection: "row", alignItems: "center", marginRight: 8 },
  activeCategory: { backgroundColor: GREEN, borderColor: GREEN },
  categoryEmoji: { fontSize: 16, marginRight: 6 },
  categoryText: { fontFamily: "PoppinsMedium", fontSize: 12, color: MUTED },
  activeCategoryText: { color: "#FFFFFF" },

  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 14 },
  sectionTitle: { fontFamily: "PoppinsBold", fontSize: 17, color: TEXT },
  sectionSubtitle: { fontFamily: "PoppinsRegular", fontSize: 10, color: MUTED, marginTop: 2 },
  locationBadge: { backgroundColor: "#ECFDF5", borderRadius: 10, paddingHorizontal: 9, paddingVertical: 6 },
  locationBadgeText: { fontFamily: "PoppinsMedium", fontSize: 10, color: "#059669" },

  card: { backgroundColor: "#FFFFFF", borderRadius: 22, borderWidth: 1, borderColor: BORDER, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, marginBottom: 14, shadowColor: "#0F172A", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  cardTop: { flexDirection: "row", alignItems: "center" },
  cardIcon: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 12 },
  greenIcon: { backgroundColor: "#ECFDF5" },
  blueIcon: { backgroundColor: "#EFF6FF" },
  cardEmoji: { fontSize: 24 },
  cardMain: { flex: 1 },
  cardTitle: { fontFamily: "PoppinsBold", fontSize: 15, color: TEXT },
  typeRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  typeText: { fontFamily: "PoppinsMedium", fontSize: 10, color: "#059669" },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#CBD5E1", marginHorizontal: 6 },
  distanceText: { fontFamily: "PoppinsMedium", fontSize: 10, color: MUTED },
  verified: { width: 28, height: 28, borderRadius: 10, backgroundColor: "#ECFDF5", alignItems: "center", justifyContent: "center" },
  
  description: { fontFamily: "PoppinsRegular", fontSize: 11, lineHeight: 16, color: MUTED, marginTop: 14, marginBottom: 14 },
  
  cardBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTopWidth: 1, borderTopColor: "#F1F5F9" },
  mealsBox: { flexDirection: "row", alignItems: "center" },
  mealsEmoji: { fontSize: 16, marginRight: 6 },
  mealsText: { fontFamily: "PoppinsMedium", fontSize: 11, color: "#475569" },
  viewButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#F0FDF4", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  viewButtonText: { fontFamily: "PoppinsSemiBold", fontSize: 11, color: "#059669" },
  viewArrow: { fontSize: 14, color: "#059669", marginLeft: 5 },

  emptyCard: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: BORDER, paddingVertical: 35, alignItems: "center" },
  emptyIcon: { width: 55, height: 55, borderRadius: 18, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center", marginBottom: 10 },
  emptyEmoji: { fontSize: 24 },
  emptyTitle: { fontFamily: "PoppinsSemiBold", fontSize: 15, color: TEXT },
  emptyText: { fontFamily: "PoppinsRegular", fontSize: 11, color: MUTED, marginTop: 4 },

  impactBanner: { backgroundColor: "#064E3B", borderRadius: 20, padding: 15, flexDirection: "row", alignItems: "center", marginTop: 10 },
  impactBannerIcon: { width: 45, height: 45, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center", marginRight: 12 },
  impactBannerEmoji: { fontSize: 21 },
  impactBannerContent: { flex: 1 },
  impactBannerTitle: { fontFamily: "PoppinsBold", fontSize: 13, color: "#FFFFFF" },
  impactBannerText: { fontFamily: "PoppinsRegular", fontSize: 10, lineHeight: 15, color: "#A7F3D0", marginTop: 3 },

  bottomSpace: { height: 25 },
});