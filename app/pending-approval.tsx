import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Clock, LogOut } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function PendingApprovalScreen() {
  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    router.replace('/'); 
  };

  return (
    <View style={styles.container}>
      <Clock size={60} color="#F59E0B" />
      <Text style={styles.title}>Under Review</Text>
      <Text style={styles.desc}>
        Your account is currently pending verification by our Admin team. 
        You will gain access once your details are verified. This usually takes 24 hours.
      </Text>
      
      <TouchableOpacity style={styles.btn} onPress={handleLogout}>
        <LogOut size={20} color="#EF4444" />
        <Text style={styles.btnText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", justifyContent: "center", alignItems: "center", padding: 30 },
  title: { fontSize: 24, fontWeight: "bold", color: "#0F172A", marginTop: 20 },
  desc: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 10, lineHeight: 22 },
  btn: { flexDirection: "row", alignItems: "center", marginTop: 40, padding: 15, backgroundColor: "#FEF2F2", borderRadius: 10 },
  btnText: { color: "#EF4444", fontWeight: "bold", marginLeft: 8 }
});