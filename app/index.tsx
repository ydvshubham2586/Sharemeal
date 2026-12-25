import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { StatusBar, StyleSheet, Text, View } from "react-native";

export default function SplashScreen() {
  useEffect(() => {
    const checkUserAndNavigate = async () => {
      // 1. Aapka 2.5 second ka Splash Screen delay
      await new Promise((resolve) => setTimeout(resolve, 2500));

      try {
        // ✅ FIX 1: AsyncStorage.clear() yahan se hata diya hai.
        // Ab user baar-baar logout nahi hoga. Auto-login properly chalega!
        
        // 2. Background mein check karna ki kaun login hai
        const loggedIn = await AsyncStorage.getItem("sharemeal_logged_in");
        const role = await AsyncStorage.getItem("sharemeal_user_role");

        if (loggedIn === "true" && role) {
          if (role === "volunteer" || role === "driver") {
            router.replace("/volunteer");
          } else if (role === "ngo") {
            // ✅ FIX 2: /ngo-matching ko badal kar /ngo kar diya hai
            router.replace("/ngo"); 
          } else {
            router.replace("/(tabs)"); // Default Donor
          }
        } else {
          // Agar login nahi hai, toh seedha Login/Welcome par bhejo
          router.replace("/welcome"); // Ya agar aapka page "/login" hai toh use daal dena
        }
      } catch (error) {
        router.replace("/welcome");
      }
    };

    checkUserAndNavigate();
  }, []);

  // =====================================================
  // AAPKA EXACT SAME BEAUTIFUL UI
  // =====================================================
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#10B981" />

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>🍽</Text>
      </View>

      {/* App Name */}
      <Text style={styles.title}>ShareMeal</Text>

      {/* Tagline */}
      <Text style={styles.tagline}>Sharing Food. Saving Lives.</Text>

      {/* Small description */}
      <Text style={styles.description}>
        Connecting surplus food with people who need it.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  logoContainer: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 7,
  },
  logo: {
    fontSize: 48,
  },
  title: {
    fontFamily: "PoppinsBold",
    fontSize: 36,
    color: "#FFFFFF",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  tagline: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 16,
    color: "#ECFDF5",
    letterSpacing: 0.2,
    textAlign: "center",
  },
  description: {
    fontFamily: "PoppinsRegular",
    fontSize: 12,
    color: "#D1FAE5",
    textAlign: "center",
    marginTop: 14,
    lineHeight: 19,
    paddingHorizontal: 25,
  },
});