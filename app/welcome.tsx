import { router } from "expo-router";
import React from "react";
import {
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#022C22" />

      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />

      {/* Brand */}
      <View style={styles.brand}>
        <View style={styles.logoBox}>
          <Text style={styles.logoLetter}>S</Text>
        </View>

        <Text style={styles.brandText}>ShareMeal</Text>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.food}>🍱</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>FOOD • COMMUNITY • IMPACT</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.heading}>
          Share what{"\n"}
          <Text style={styles.green}>you have.</Text>
        </Text>

        <Text style={styles.description}>
          Turn surplus food into meaningful meals
          and create a positive impact around you.
        </Text>
      </View>

      {/* Bottom */}
      <View style={styles.bottom}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.button}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.buttonText}>Get Started</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          SHARING FOOD. SAVING LIVES.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#022C22",
    paddingHorizontal: 25,
    paddingTop: 58,
    paddingBottom: 28,
    overflow: "hidden",
  },

  glowOne: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#10B981",
    opacity: 0.12,
    top: -130,
    right: -100,
  },

  glowTwo: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#34D399",
    opacity: 0.08,
    bottom: -80,
    left: -100,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
  },

  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  logoLetter: {
    fontFamily: "PoppinsBold",
    fontSize: 22,
    color: "#FFFFFF",
  },

  brandText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 18,
    color: "#FFFFFF",
  },

  hero: {
    height: 300,
    justifyContent: "center",
    alignItems: "center",
  },

  food: {
    fontSize: 105,
  },

  badge: {
    position: "absolute",
    bottom: 25,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
  },

  badgeText: {
    fontFamily: "PoppinsMedium",
    fontSize: 8,
    letterSpacing: 1.5,
    color: "#A7F3D0",
  },

  content: {
    marginTop: 10,
  },

  heading: {
    fontFamily: "PoppinsBold",
    fontSize: 38,
    lineHeight: 48,
    color: "#FFFFFF",
  },

  green: {
    color: "#34D399",
  },

  description: {
    fontFamily: "PoppinsRegular",
    fontSize: 14,
    lineHeight: 23,
    color: "#A7F3D0",
    marginTop: 15,
  },

  bottom: {
    marginTop: "auto",
  },

  button: {
    height: 59,
    borderRadius: 17,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  buttonText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },

  arrow: {
    position: "absolute",
    right: 20,
    fontSize: 23,
    color: "#FFFFFF",
  },

  footer: {
    fontFamily: "PoppinsMedium",
    textAlign: "center",
    color: "#6EE7B7",
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 15,
  },
});