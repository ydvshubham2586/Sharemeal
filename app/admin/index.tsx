import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    users: { donors: 0, ngos: 0, volunteers: 0, total: 0 },
    donations: { total: 0, pending: 0, completed: 0 }
  });
  const [loading, setLoading] = useState(true);
  
  const [terminalLogs, setTerminalLogs] = useState([
    "> Initializing SYS_ADMIN...",
    "> Connecting to secure server..."
  ]);

  // Real-time sync: Jab bhi admin is page par wapas aayega, data fresh load hoga
  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  const fetchStats = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      const response = await axios.get(`${BASE_URL}/api/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setStats(response.data.stats);
        setTerminalLogs([
          "> Connection established...",
          "> System Data Synchronized.",
          "> Awaiting new events..."
        ]);
      }
    } catch (error) {
      setTerminalLogs([
        "> ERROR: Connection failed!",
        "> Check backend server status."
      ]);
      console.log("Stats fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "SYS_ADMIN // LOGOUT",
      "Are you sure you want to disconnect root access?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Disconnect", 
          onPress: async () => {
            await AsyncStorage.removeItem('token');
            // Token delete karke user ko seedha login (root) par bhej dega
            router.replace('/'); 
          },
          style: "destructive"
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00FFFF" />
        <Text style={styles.loadingText}>INITIALIZING SYS_ADMIN...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>SYS_ADMIN // ROOT</Text>
          <Text style={styles.headerSub}>Status: ONLINE | Security: Max</Text>
        </View>
        
        {/* Logout Settings Button */}
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="settings-sharp" size={28} color="#555555" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.sectionTitle}>[ LIVE_SYSTEM_STATS ]</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>TOTAL USERS</Text>
            <Text style={[styles.statValue, { color: '#00FFFF' }]}>{stats.users.total}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>TOTAL DONATIONS</Text>
            <Text style={[styles.statValue, { color: '#39FF14' }]}>{stats.donations.total}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>ACTIVE NGOs</Text>
            <Text style={[styles.statValue, { color: '#FF00FF' }]}>{stats.users.ngos}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>PENDING TASKS</Text>
            <Text style={[styles.statValue, { color: '#FF3333' }]}>{stats.donations.pending}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>[ COMMAND_CENTER ]</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/admin/users')}>
          <Ionicons name="people-outline" size={24} color="#00FFFF" />
          <Text style={styles.actionText}>User Management System</Text>
          <Ionicons name="chevron-forward" size={20} color="#555" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/admin/verify')}>
          <Ionicons name="shield-checkmark-outline" size={24} color="#39FF14" />
          <Text style={styles.actionText}>NGO Verification Portal</Text>
          <Ionicons name="chevron-forward" size={20} color="#555" />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>[ LIVE_ACTIVITY_TERMINAL ]</Text>
        <View style={styles.terminal}>
          {terminalLogs.map((log, index) => (
            <Text key={index} style={styles.terminalText}>{log}</Text>
          ))}
          <Text style={styles.terminalBlink}>_</Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  loadingContainer: { flex: 1, backgroundColor: '#050505', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#00FFFF', marginTop: 15, fontFamily: 'monospace', letterSpacing: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#111111', borderBottomWidth: 1, borderBottomColor: '#333333' },
  headerTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', letterSpacing: 2, fontFamily: 'monospace' },
  headerSub: { color: '#39FF14', fontSize: 12, marginTop: 5, fontFamily: 'monospace' },
  scrollContent: { padding: 15 },
  sectionTitle: { color: '#666666', fontSize: 14, fontFamily: 'monospace', letterSpacing: 1, marginTop: 25, marginBottom: 15 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statBox: { width: '48%', backgroundColor: '#111111', padding: 15, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#222222' },
  statLabel: { color: '#888', fontSize: 10, fontFamily: 'monospace', letterSpacing: 1 },
  statValue: { fontSize: 28, fontWeight: 'bold', marginTop: 10, fontFamily: 'monospace' },
  actionButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111111', padding: 18, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#222' },
  actionText: { color: '#FFFFFF', fontSize: 15, flex: 1, marginLeft: 15, fontFamily: 'monospace' },
  terminal: { backgroundColor: '#000000', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#39FF14', minHeight: 120 },
  terminalText: { color: '#39FF14', fontFamily: 'monospace', fontSize: 12, marginBottom: 5 },
  terminalBlink: { color: '#39FF14', fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold' }
});