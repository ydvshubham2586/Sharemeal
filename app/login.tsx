import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useState } from "react";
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

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // ============================
  // ROLE BASED NAVIGATION
  // ============================

  const navigateByRole = (role: string) => {
    const normalizedRole = role?.toLowerCase();
    console.log("Login user role:", normalizedRole);

    if (normalizedRole === "admin") {
      router.replace("/admin");
      return;
    }

    if (normalizedRole === "donor") {
      router.replace("/(tabs)");
      return;
    }

    if (normalizedRole === "ngo") {
      router.replace("/ngo");
      return;
    }

    if (normalizedRole === "volunteer" || normalizedRole === "driver") {
      router.replace("/volunteer");
      return;
    }

    router.replace("/(tabs)");
  };

  // ============================
  // GOOGLE LOGIN
  // ============================

  const handleGoogleLogin = () => {
    Alert.alert(
      "Google Login",
      "Google authentication will be connected later."
    );
  };

  // ============================
  // LOGIN
  // ============================

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      Alert.alert("Email Required", "Please enter your email address.");
      return;
    }

    if (!password) {
      Alert.alert("Password Required", "Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
          password: password,
        }),
      });

      const rawText = await response.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { success: false, message: "Invalid response from server." };
      }

      console.log("Login response:", data);

      if (!response.ok || !data.success) {
        Alert.alert(
          "Login Failed",
          data.message || "Invalid email or password."
        );
        return;
      }

      const rawToken = data.token || data.data?.token;
      if (!rawToken) {
        console.log("Login response does not contain JWT token.");
        Alert.alert(
          "Login Error",
          "Login was successful but authentication token was not received."
        );
        return;
      }

      const cleanToken = String(rawToken).replace(/^"|"$/g, "").trim();

      // ============================
      // ✅ FIXED: DONO KEYS MEIN SAVE KIYA
      // ============================
      await AsyncStorage.setItem("sharemeal_token", cleanToken);
      await AsyncStorage.setItem("token", cleanToken);

      // ============================
      // SAVE LOGIN STATE
      // ============================
      await AsyncStorage.setItem("sharemeal_logged_in", "true");

      let finalRole = "donor";
      const userObj = data.user || data.data?.user;

      if (userObj) {
        await AsyncStorage.setItem("sharemeal_user", JSON.stringify(userObj));

        if (userObj.name) {
          await AsyncStorage.setItem("sharemeal_user_name", userObj.name);
        }

        if (userObj.email) {
          await AsyncStorage.setItem("sharemeal_user_email", userObj.email);
        }

        if (userObj.role) {
          finalRole = userObj.role;
          await AsyncStorage.setItem("sharemeal_user_role", userObj.role);
        }
      }

      Alert.alert(
        "Welcome Back! 👋",
        `Welcome ${userObj?.name || "to ShareMeal"}!`,
        [
          {
            text: "Continue",
            onPress: () => {
              navigateByRole(finalRole);
            },
          },
        ]
      );
    } catch (error) {
      console.log("Login API error:", error);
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
      <StatusBar barStyle="light-content" />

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
          Welcome{"\n"}
          <Text style={styles.headingGreen}>back.</Text>
        </Text>
        <Text style={styles.subtitle}>
          Sign in and continue making an impact.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign in</Text>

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
          />

          <View style={styles.passwordHeader}>
            <Text style={styles.label}>PASSWORD</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                Alert.alert(
                  "Forgot Password",
                  "Password recovery will be connected later."
                )
              }
            >
              <Text style={styles.forgot}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.passwordBox}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#A7F3D0"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.show}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            activeOpacity={0.85}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Signing in..." : "Continue"}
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
            onPress={handleGoogleLogin}
          >
            <View style={styles.googleLogo}>
              <Text style={styles.googleG}>G</Text>
            </View>
            <Text style={styles.googleText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.signup}>
            <Text style={styles.signupText}>Don't have an account?</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push("/signup")}
            >
              <Text style={styles.signupLink}> Sign up</Text>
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
    top: 250,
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
    marginBottom: 25,
  },
  label: {
    fontFamily: "PoppinsMedium",
    fontSize: 9,
    letterSpacing: 0.7,
    color: "#D1FAE5",
    marginBottom: 8,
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
    marginBottom: 22,
  },
  passwordHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  forgot: {
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: "#6EE7B7",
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
  signup: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 23,
  },
  signupText: {
    fontFamily: "PoppinsRegular",
    fontSize: 10,
    color: "#A7F3D0",
  },
  signupLink: {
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
