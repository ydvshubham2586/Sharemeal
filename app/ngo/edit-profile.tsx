import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';
import { ArrowLeft, Save } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

// ✅ Apna Backend IP
const BASE_URL = "https://sharemeal-backend-2hp9.onrender.com";

export default function EditProfileScreen() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // States
  const [ngoName, setNgoName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(''); // Note: Email edit allowed in UI, but backend won't change it for security
  
  // Location States
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  // =====================================================
  // FETCH EXISTING PROFILE DATA
  // =====================================================
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const token = await AsyncStorage.getItem("sharemeal_token");
        if (!token) return;

        const response = await axios.get(`${BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          const user = response.data.user;
          setNgoName(user.name || '');
          setEmail(user.email || '');
          setPhone(user.phone || '');
          
          // NGO Details
          if (user.ngoDetails && user.ngoDetails.description) {
            setDescription(user.ngoDetails.description);
          }

          // Location mapping (Putting full location in Address field)
          if (user.location) {
            setAddress(user.location);
          }
        }
      } catch (error) {
        console.log("Error fetching profile", error);
        Alert.alert("Error", "Could not load profile data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  // =====================================================
  // SAVE PROFILE DATA
  // =====================================================
  const handleSaveChanges = async () => {
    if (!ngoName || !address) {
      Alert.alert("Missing Fields", "NGO Name and Address are required.");
      return;
    }

    try {
      setIsSaving(true);
      const token = await AsyncStorage.getItem("sharemeal_token");

      // Combine address parts into one location string for backend
      let fullLocation = address.trim();
      if (city) fullLocation += `, ${city.trim()}`;
      if (state) fullLocation += `, ${state.trim()}`;
      if (pincode) fullLocation += ` - ${pincode.trim()}`;

      const payload = {
        name: ngoName,
        phone: phone,
        description: description,
        location: fullLocation, // Combined location string
      };

      const response = await axios.put(`${BASE_URL}/api/auth/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        // Update local storage so the rest of the app knows the new name/details
        await AsyncStorage.setItem("sharemeal_user", JSON.stringify(response.data.user));
        
        Alert.alert("Success ✅", "Your NGO profile and address have been updated!", [
          { text: "OK", onPress: () => router.back() }
        ]);
      }
    } catch (error: any) {
      console.log("Save error:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to save profile changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={{ marginTop: 10, color: '#64748B' }}>Loading Profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={22} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit NGO Profile</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        
        {/* Section 1: Basic Information */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <Text style={styles.label}>NGO Name *</Text>
          <TextInput 
            style={styles.input} 
            value={ngoName} 
            onChangeText={setNgoName} 
            placeholder="Enter NGO Name" 
            placeholderTextColor="#94A3B8"
          />

          <Text style={styles.label}>Registration Number</Text>
          <TextInput 
            style={styles.input} 
            value={registrationNumber} 
            onChangeText={setRegistrationNumber} 
            placeholder="Enter Reg. Number" 
            placeholderTextColor="#94A3B8"
          />

          <Text style={styles.label}>About / Description</Text>
          <TextInput 
            style={[styles.input, styles.textArea]} 
            value={description} 
            onChangeText={setDescription} 
            placeholder="About the NGO" 
            placeholderTextColor="#94A3B8"
            multiline
          />
        </View>

        {/* Section 2: Contact Information */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          
          <Text style={styles.label}>Phone Number</Text>
          <TextInput 
            style={styles.input} 
            value={phone} 
            onChangeText={setPhone} 
            placeholder="Phone Number" 
            placeholderTextColor="#94A3B8"
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Email Address (Unchangeable)</Text>
          <TextInput 
            style={[styles.input, { backgroundColor: '#F1F5F9', color: '#94A3B8' }]} 
            value={email} 
            editable={false}
          />
        </View>

        {/* Section 3: Location Details */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Location Details *</Text>
          
          <Text style={styles.label}>Street Address / Area</Text>
          <TextInput 
            style={styles.input} 
            value={address} 
            onChangeText={setAddress} 
            placeholder="Flat, Building, Street Area" 
            placeholderTextColor="#94A3B8"
          />

          <View style={styles.row}>
            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>City</Text>
              <TextInput 
                style={styles.input} 
                value={city} 
                onChangeText={setCity} 
                placeholder="City" 
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>State</Text>
              <TextInput 
                style={styles.input} 
                value={state} 
                onChangeText={setState} 
                placeholder="State" 
                placeholderTextColor="#94A3B8"
              />
            </View>
          </View>

          <Text style={styles.label}>PIN Code</Text>
          <TextInput 
            style={styles.input} 
            value={pincode} 
            onChangeText={setPincode} 
            placeholder="PIN Code" 
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity 
          style={[styles.saveButton, isSaving && { opacity: 0.7 }]} 
          onPress={handleSaveChanges}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Save size={18} color="#FFFFFF" />
          )}
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  formContainer: { padding: 16 },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    fontSize: 15,
    color: '#1E293B',
    marginBottom: 14,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  halfInputContainer: { width: '48%' },
  saveButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});