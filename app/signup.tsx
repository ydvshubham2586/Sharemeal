import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { API_BASE_URL } from "../constants/api";

type UserRole = "donor" | "ngo" | "volunteer";

export default function SignupScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [selectedRole, setSelectedRole] = useState<UserRole>("donor");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const roles = [
    {
      id: "donor" as UserRole,
      icon: "🍱",
      title: "Donor",
      description: "Donate surplus food",
    },
    {
      id: "ngo" as UserRole,
      icon: "🏢",
      title: "NGO",
      description: "Receive & distribute food",
    },
    {
      id: "volunteer" as UserRole,
      icon: "🚚",
      title: "Volunteer",
      description: "Help with pickups & delivery",
    },
  ];

  const handleGoogleSignup = () => {
    Alert.alert(
      "Google Sign Up",
      "Google authentication will be connected later."
    );
  };

  // =====================================================
  // NAVIGATE BY ROLE (✅ FIXED FOR NGO)
  // =====================================================
  const navigateByRole = (role: UserRole | string) => {
    const normalizedRole = role?.toLowerCase();
    console.log("Signup role:", normalizedRole);

    if (normalizedRole === "donor") {
      router.replace("/(tabs)");
      return;
    }

    if (normalizedRole === "ngo") {
      // ✅ YAHAN FIX KIYA HAI: /ngo-matching hata kar /ngo kar diya
      router.replace("/ngo");
      return;
    }

    if (normalizedRole === "volunteer" || normalizedRole === "driver") {
      router.replace("/volunteer");
      return;
    }

    router.replace("/(tabs)");
  };

  const handleCreateAccount = async () => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) { Alert.alert("Name Required", "Please enter your full name."); return; }
    if (cleanName.length < 2) { Alert.alert("Invalid Name", "Please enter a valid name."); return; }
    if (!cleanEmail) { Alert.alert("Email Required", "Please enter your email address."); return; }
    if (!cleanEmail.includes("@")) { Alert.alert("Invalid Email", "Please enter a valid email address."); return; }
    if (!password) { Alert.alert("Password Required", "Please create a password."); return; }
    if (password.length < 6) { Alert.alert("Password Too Short", "Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { Alert.alert("Password Mismatch", "Password and confirm password do not match."); return; }
    if (!selectedRole) { Alert.alert("Select Role", "Please select how you want to use ShareMeal."); return; }

    try {
      setLoading(true);

      console.log("Creating account...");
      console.log("Selected role:", selectedRole);

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password: password,
          role: selectedRole,
        }),
      });

      const data = await response.json();
      console.log("Signup response:", data);

      if (!response.ok || !data.success) {
        Alert.alert(
          "Signup Failed",
          data.message || "Unable to create your account."
        );
        return;
      }

      if (!data.token) {
        Alert.alert(
          "Signup Error",
          "Account was created but authentication token was not received."
        );
        return;
      }

      await AsyncStorage.setItem("sharemeal_token", data.token);
      await AsyncStorage.setItem("sharemeal_logged_in", "true");

      if (data.user) {
        await AsyncStorage.setItem(
          "sharemeal_user",
          JSON.stringify(data.user)
        );
      }

      await AsyncStorage.setItem(
        "sharemeal_user_name",
        data.user?.name || cleanName
      );

      await AsyncStorage.setItem(
        "sharemeal_user_email",
        data.user?.email || cleanEmail
      );

      const finalRole = data.user?.role?.toLowerCase() || selectedRole;
      await AsyncStorage.setItem("sharemeal_user_role", finalRole);
      console.log("Account created with role:", finalRole);

      Alert.alert(
        "Account Created! 🎉",
        `Welcome to ShareMeal, ${data.user?.name || cleanName}!`,
        [
          {
            text: "Continue",
            onPress: () => {
              navigateByRole(finalRole as UserRole);
            },
          },
        ]
      );
    } catch (error) {
      console.log("Signup API error:", error);
      Alert.alert(
        "Connection Error",
        "Unable to connect to ShareMeal server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor="#022C22" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.circleOne} />
        <View style={styles.circleTwo} />
        <View style={styles.circleThree} />

        <TouchableOpacity
          style={styles.back}
          activeOpacity={0.7}
          disabled={loading}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.brand}>
          <View style={styles.logo}>
            <Text style={styles.logoEmoji}>🍽️</Text>
          </View>
          <Text style={styles.brandText}>ShareMeal</Text>
        </View>

        <Text style={styles.heading}>
          Create{"\n"}
          <Text style={styles.headingGreen}>account.</Text>
        </Text>
        <Text style={styles.subtitle}>
          Join ShareMeal and help make every meal count.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Get started</Text>

          <Text style={styles.sectionLabel}>I WANT TO JOIN AS</Text>

          <View style={styles.roleContainer}>
            {roles.map((role) => {
              const isSelected = selectedRole === role.id;

              return (
                <TouchableOpacity
                  key={role.id}
                  activeOpacity={0.8}
                  disabled={loading}
                  onPress={() => setSelectedRole(role.id)}
                  style={[
                    styles.roleCard,
                    isSelected && styles.roleCardSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.roleIcon,
                      isSelected && styles.roleIconSelected,
                    ]}
                  >
                    <Text style={styles.roleEmoji}>{role.icon}</Text>
                  </View>
                  <View style={styles.roleContent}>
                    <Text
                      style={[
                        styles.roleTitle,
                        isSelected && styles.roleTitleSelected,
                      ]}
                    >
                      {role.title}
                    </Text>
                    <Text style={styles.roleDescription}>
                      {role.description}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      isSelected && styles.radioSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>FULL NAME</Text>
          <TextInput
            style={styles.input}
            placeholder="Your full name"
            placeholderTextColor="#A7F3D0"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            autoCorrect={false}
            editable={!loading}
          />

          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="#A7F3D0"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <Text style={styles.label}>PASSWORD</Text>
          <View style={styles.passwordBox}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Create a password"
              placeholderTextColor="#A7F3D0"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              disabled={loading}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.show}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, styles.confirmLabel]}>
            CONFIRM PASSWORD
          </Text>
          <View style={styles.passwordBox}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Confirm your password"
              placeholderTextColor="#A7F3D0"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              disabled={loading}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Text style={styles.show}>
                {showConfirmPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            activeOpacity={0.85}
            onPress={handleCreateAccount}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Creating Account..." : "Create Account"}
            </Text>

            {!loading && <Text style={styles.arrow}>→</Text>}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.googleButton}
            activeOpacity={0.8}
            disabled={loading}
            onPress={handleGoogleSignup}
          >
            <View style={styles.googleLogo}>
              <Text style={styles.googleG}>G</Text>
            </View>
            <Text style={styles.googleText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account?</Text>

            <TouchableOpacity
              activeOpacity={0.7}
              disabled={loading}
              onPress={() => router.push("/login")}
            >
              <Text style={styles.loginLink}> Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footer}>SHARING FOOD • SAVING LIVES</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#022C22",
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: 48,
    paddingBottom: 28,
    overflow: "hidden",
  },
  circleOne: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#10B981",
    opacity: 0.18,
    top: -150,
    right: -110,
  },
  circleTwo: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#34D399",
    opacity: 0.1,
    bottom: -100,
    left: -130,
  },
  circleThree: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#6EE7B7",
    opacity: 0.08,
    top: 350,
    right: 20,
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.10)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  backText: {
    color: "#FFFFFF",
    fontSize: 30,
    lineHeight: 32,
    marginTop: -3,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 32,
  },
  logo: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
  },
  logoEmoji: {
    fontSize: 24,
  },
  brandText: {
    fontFamily: "PoppinsSemiBold",
    color: "#FFFFFF",
    fontSize: 19,
    letterSpacing: 0.2,
  },
  heading: {
    fontFamily: "PoppinsBold",
    fontSize: 39,
    lineHeight: 48,
    color: "#FFFFFF",
    marginTop: 42,
  },
  headingGreen: {
    color: "#6EE7B7",
  },
  subtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    lineHeight: 20,
    color: "#A7F3D0",
    marginTop: 8,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 26,
    padding: 22,
    marginTop: 30,
  },
  cardTitle: {
    fontFamily: "PoppinsSemiBold",
    color: "#FFFFFF",
    fontSize: 20,
    marginBottom: 23,
  },
  sectionLabel: {
    fontFamily: "PoppinsMedium",
    fontSize: 9,
    letterSpacing: 0.7,
    color: "#D1FAE5",
    marginBottom: 10,
  },
  roleContainer: {
    gap: 10,
    marginBottom: 25,
  },
  roleCard: {
    minHeight: 72,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  roleCardSelected: {
    backgroundColor: "rgba(16,185,129,0.18)",
    borderColor: "#10B981",
  },
  roleIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  roleIconSelected: {
    backgroundColor: "rgba(16,185,129,0.22)",
  },
  roleEmoji: {
    fontSize: 23,
  },
  roleContent: {
    flex: 1,
  },
  roleTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 14,
    color: "#FFFFFF",
  },
  roleTitleSelected: {
    color: "#6EE7B7",
  },
  roleDescription: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    color: "#A7F3D0",
    marginTop: 2,
  },
  radio: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  radioSelected: {
    borderColor: "#10B981",
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#10B981",
  },
  label: {
    fontFamily: "PoppinsMedium",
    fontSize: 9,
    letterSpacing: 0.7,
    color: "#D1FAE5",
    marginBottom: 8,
  },
  confirmLabel: {
    marginTop: 20,
  },
  input: {
    height: 53,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 14,
    color: "#FFFFFF",
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    marginBottom: 18,
  },
  passwordBox: {
    height: 53,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  passwordInput: {
    flex: 1,
    color: "#FFFFFF",
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    paddingVertical: 0,
  },
  show: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: "#6EE7B7",
  },
  button: {
    height: 56,
    borderRadius: 14,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 26,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontFamily: "PoppinsSemiBold",
    color: "#FFFFFF",
    fontSize: 15,
  },
  arrow: {
    position: "absolute",
    right: 18,
    color: "#FFFFFF",
    fontSize: 22,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  orText: {
    fontFamily: "PoppinsMedium",
    fontSize: 9,
    color: "#A7F3D0",
    marginHorizontal: 12,
  },
  googleButton: {
    height: 54,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  googleLogo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    backgroundColor: "#FFFFFF",
  },
  googleG: {
    fontFamily: "PoppinsBold",
    fontSize: 19,
    color: "#4285F4",
  },
  googleText: {
    fontFamily: "PoppinsMedium",
    fontSize: 12,
    color: "#18181B",
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 23,
  },
  loginText: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    color: "#A7F3D0",
  },
  loginLink: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 10,
    color: "#FFFFFF",
  },
  footer: {
    fontFamily: "PoppinsMedium",
    fontSize: 8,
    letterSpacing: 1.5,
    color: "#6EE7B7",
    textAlign: "center",
    marginTop: "auto",
    paddingTop: 28,
  },
});