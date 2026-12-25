import { router } from "expo-router";
import {
    ArrowLeft,
    Award,
    CheckCircle2,
    Heart,
    PackageCheck,
    TrendingUp,
    Users,
} from "lucide-react-native";
import React from "react";
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ImpactScreen() {
  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
      />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => router.back()}
        >
          <ArrowLeft
            size={21}
            color="#0F172A"
            strokeWidth={2.2}
          />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>NGO PROFILE</Text>

          <Text style={styles.title}>Our Impact</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <Heart
              size={25}
              color="#6EE7B7"
              strokeWidth={2.2}
            />
          </View>

          <Text style={styles.heroTitle}>
            Making a difference together 💚
          </Text>

          <Text style={styles.heroText}>
            Every donation collected through ShareMeal
            helps provide nutritious food to people in need.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Impact Overview
        </Text>

        <Text style={styles.sectionSubtitle}>
          Your NGO's contribution through ShareMeal
        </Text>

        <View style={styles.statsGrid}>
          <ImpactCard
            icon={
              <Heart size={21} color="#10B981" />
            }
            value="25,000"
            label="Meals Distributed"
          />

          <ImpactCard
            icon={
              <PackageCheck
                size={21}
                color="#10B981"
              />
            }
            value="640"
            label="Donations Received"
          />

          <ImpactCard
            icon={
              <Users size={21} color="#10B981" />
            }
            value="8,450"
            label="People Helped"
          />

          <ImpactCard
            icon={
              <CheckCircle2
                size={21}
                color="#10B981"
              />
            }
            value="512"
            label="Completed Pickups"
          />
        </View>

        <View style={styles.largeCard}>
          <View style={styles.cardIcon}>
            <Users
              size={22}
              color="#10B981"
              strokeWidth={2.2}
            />
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardLabel}>
              ACTIVE VOLUNTEERS
            </Text>

            <Text style={styles.largeValue}>
              32
            </Text>

            <Text style={styles.cardDescription}>
              Volunteers currently helping your NGO
              collect and distribute food.
            </Text>
          </View>
        </View>

        <View style={styles.monthlyCard}>
          <View style={styles.monthlyHeader}>
            <View>
              <Text style={styles.monthlyTitle}>
                Monthly Impact
              </Text>

              <Text style={styles.monthlySubtitle}>
                Meals distributed this month
              </Text>
            </View>

            <View style={styles.trendBadge}>
              <TrendingUp
                size={15}
                color="#047857"
              />

              <Text style={styles.trendText}>
                +18%
              </Text>
            </View>
          </View>

          <Text style={styles.monthlyValue}>
            3,240 meals
          </Text>

          <View style={styles.progressBackground}>
            <View style={styles.progressFill} />
          </View>

          <Text style={styles.goalText}>
            81% of monthly goal completed
          </Text>
        </View>

        <View style={styles.achievementCard}>
          <View style={styles.achievementIcon}>
            <Award
              size={23}
              color="#10B981"
              strokeWidth={2.2}
            />
          </View>

          <View style={styles.achievementContent}>
            <Text style={styles.achievementTitle}>
              ShareMeal Achievement
            </Text>

            <Text style={styles.achievementText}>
              Your NGO has successfully distributed
              more than 25,000 meals through ShareMeal.
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

function ImpactCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <View style={styles.impactCard}>
      <View style={styles.impactIcon}>
        {icon}
      </View>

      <Text style={styles.impactValue}>
        {value}
      </Text>

      <Text style={styles.impactLabel}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  headerText: {
    flex: 1,
  },

  eyebrow: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    letterSpacing: 1.2,
    color: "#10B981",
  },

  title: {
    fontFamily: "PoppinsBold",
    fontSize: 24,
    lineHeight: 32,
    color: "#0F172A",
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 35,
  },

  heroCard: {
    backgroundColor: "#064E3B",
    borderRadius: 23,
    padding: 20,
    alignItems: "center",
    marginBottom: 25,
  },

  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  heroTitle: {
    fontFamily: "PoppinsBold",
    fontSize: 18,
    color: "#FFFFFF",
    textAlign: "center",
  },

  heroText: {
    fontFamily: "PoppinsRegular",
    fontSize: 11,
    lineHeight: 17,
    color: "#A7F3D0",
    textAlign: "center",
    marginTop: 7,
  },

  sectionTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 18,
    color: "#0F172A",
  },

  sectionSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 15,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  impactCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 15,
    marginBottom: 2,
  },

  impactIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  impactValue: {
    fontFamily: "PoppinsBold",
    fontSize: 20,
    color: "#0F172A",
  },

  impactLabel: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    color: "#64748B",
    marginTop: 2,
  },

  largeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 13,
  },

  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  cardContent: {
    flex: 1,
  },

  cardLabel: {
    fontFamily: "PoppinsMedium",
    fontSize: 9,
    letterSpacing: 0.8,
    color: "#94A3B8",
  },

  largeValue: {
    fontFamily: "PoppinsBold",
    fontSize: 22,
    color: "#0F172A",
    marginTop: 1,
  },

  cardDescription: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    lineHeight: 14,
    color: "#64748B",
    marginTop: 2,
  },

  monthlyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 17,
    marginTop: 13,
  },

  monthlyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  monthlyTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 14,
    color: "#0F172A",
  },

  monthlySubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 2,
  },

  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: "#ECFDF5",
    gap: 4,
  },

  trendText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 9,
    color: "#047857",
  },

  monthlyValue: {
    fontFamily: "PoppinsBold",
    fontSize: 23,
    color: "#0F172A",
    marginTop: 15,
  },

  progressBackground: {
    height: 9,
    borderRadius: 5,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
    marginTop: 10,
  },

  progressFill: {
    width: "81%",
    height: "100%",
    backgroundColor: "#10B981",
    borderRadius: 5,
  },

  goalText: {
    fontFamily: "PoppinsRegular",
    fontSize: 9.5,
    color: "#64748B",
    marginTop: 7,
  },

  achievementCard: {
    backgroundColor: "#F0FDF4",
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#DCFCE7",
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 13,
  },

  achievementIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  achievementContent: {
    flex: 1,
  },

  achievementTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 12.5,
    color: "#14532D",
  },

  achievementText: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    lineHeight: 14,
    color: "#4D7C0F",
    marginTop: 3,
  },

  bottomSpace: {
    height: 25,
  },
});