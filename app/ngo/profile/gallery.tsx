import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ImagePlus,
  Trash2,
  UserRound,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type GalleryCategory = "Activity" | "Food Distribution" | "Team";

type GalleryPhoto = {
  id: string;
  uri: string;
  category: GalleryCategory;
};

const categories: GalleryCategory[] = [
  "Activity",
  "Food Distribution",
  "Team",
];

export default function NgoGalleryScreen() {
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);

  const [selectedCategory, setSelectedCategory] =
    useState<GalleryCategory>("Activity");

  /* =====================================================
     PROFILE PHOTO
  ===================================================== */

  const chooseProfilePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to choose your NGO profile photo."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (result.canceled) {
        return;
      }

      const selectedImage = result.assets[0];

      setProfilePhoto(selectedImage.uri);
    } catch (error) {
      Alert.alert("Error", "Unable to choose profile photo.");
    }
  };

  /* =====================================================
     ADD GALLERY PHOTOS
  ===================================================== */

  const addGalleryPhotos = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to add NGO photos."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 0.85,
      });

      if (result.canceled) {
        return;
      }

      const newPhotos: GalleryPhoto[] = result.assets.map((asset, index) => ({
        id: `${Date.now()}-${index}`,
        uri: asset.uri,
        category: selectedCategory,
      }));

      setPhotos((currentPhotos) => [...currentPhotos, ...newPhotos]);
    } catch (error) {
      Alert.alert("Error", "Unable to add photos.");
    }
  };

  /* =====================================================
     DELETE PHOTO
  ===================================================== */

  const deletePhoto = (photoId: string) => {
    Alert.alert(
      "Delete Photo",
      "Are you sure you want to delete this photo?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setPhotos((currentPhotos) =>
              currentPhotos.filter((photo) => photo.id !== photoId)
            );
          },
        },
      ]
    );
  };

  /* =====================================================
     SAVE
  ===================================================== */

  const saveGallery = () => {
    Alert.alert(
      "Gallery Saved",
      "Your NGO profile photos have been saved successfully."
    );
  };

  const filteredPhotos = photos.filter(
    (photo) => photo.category === selectedCategory
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* =================================================
            HEADER
        ================================================= */}

        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={() => router.back()}
          >
            <ArrowLeft size={23} color="#0F172A" strokeWidth={2.3} />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>NGO PROFILE</Text>

            <Text style={styles.title}>Photos & Gallery</Text>

            <Text style={styles.subtitle}>
              Show donors the real impact of your NGO.
            </Text>
          </View>
        </View>

        {/* =================================================
            PROFILE PHOTO
        ================================================= */}

        <View style={styles.profileCard}>
          <View style={styles.profilePhotoContainer}>
            {profilePhoto ? (
              <Image
                source={{ uri: profilePhoto }}
                style={styles.profilePhoto}
              />
            ) : (
              <View style={styles.profilePlaceholder}>
                <UserRound
                  size={42}
                  color="#10B981"
                  strokeWidth={1.8}
                />
              </View>
            )}

            <TouchableOpacity
              style={styles.cameraButton}
              activeOpacity={0.85}
              onPress={chooseProfilePhoto}
            >
              <Camera size={17} color="#FFFFFF" strokeWidth={2.3} />
            </TouchableOpacity>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileTitle}>NGO Profile Photo</Text>

            <Text style={styles.profileText}>
              Use your official NGO logo or organization profile photo.
            </Text>

            <TouchableOpacity
              style={styles.changePhotoButton}
              activeOpacity={0.8}
              onPress={chooseProfilePhoto}
            >
              <ImagePlus size={16} color="#047857" strokeWidth={2.2} />

              <Text style={styles.changePhotoText}>
                {profilePhoto ? "Change Photo" : "Choose Photo"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* =================================================
            TRUST MESSAGE
        ================================================= */}

        <View style={styles.trustCard}>
          <View style={styles.trustIcon}>
            <CheckCircle2 size={24} color="#10B981" strokeWidth={2.2} />
          </View>

          <View style={styles.trustContent}>
            <Text style={styles.trustTitle}>Build donor trust</Text>

            <Text style={styles.trustText}>
              Real activity and distribution photos help donors understand your
              NGO's work.
            </Text>
          </View>
        </View>

        {/* =================================================
            GALLERY SECTION
        ================================================= */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>NGO Gallery</Text>

            <Text style={styles.sectionSubtitle}>
              Add photos from your organization's work
            </Text>
          </View>

          <View style={styles.photoCount}>
            <Text style={styles.photoCountText}>{photos.length}</Text>
          </View>
        </View>

        {/* =================================================
            CATEGORY FILTER
        ================================================= */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((category) => {
            const active = selectedCategory === category;

            return (
              <TouchableOpacity
                key={category}
                activeOpacity={0.8}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  active && styles.categoryChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* =================================================
            ADD PHOTOS BUTTON
        ================================================= */}

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.addPhotosButton}
          onPress={addGalleryPhotos}
        >
          <View style={styles.addPhotosIcon}>
            <ImagePlus size={22} color="#10B981" strokeWidth={2.2} />
          </View>

          <View style={styles.addPhotosContent}>
            <Text style={styles.addPhotosTitle}>Add Photos</Text>

            <Text style={styles.addPhotosText}>
              Add {selectedCategory.toLowerCase()} photos
            </Text>
          </View>

          <Camera size={20} color="#64748B" strokeWidth={2} />
        </TouchableOpacity>

        {/* =================================================
            PHOTO GRID
        ================================================= */}

        {filteredPhotos.length === 0 ? (
          <View style={styles.emptyGallery}>
            <View style={styles.emptyIcon}>
              <ImagePlus size={32} color="#10B981" strokeWidth={1.8} />
            </View>

            <Text style={styles.emptyTitle}>No photos yet</Text>

            <Text style={styles.emptyText}>
              Add photos to showcase your NGO's
              {` ${selectedCategory.toLowerCase()}`} work.
            </Text>

            <TouchableOpacity
              style={styles.emptyButton}
              activeOpacity={0.8}
              onPress={addGalleryPhotos}
            >
              <Text style={styles.emptyButtonText}>Add Photos</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.photoGrid}>
            {filteredPhotos.map((photo) => (
              <View key={photo.id} style={styles.photoWrapper}>
                <Image
                  source={{ uri: photo.uri }}
                  style={styles.galleryPhoto}
                />

                <TouchableOpacity
                  style={styles.deleteButton}
                  activeOpacity={0.85}
                  onPress={() => deletePhoto(photo.id)}
                >
                  <Trash2 size={16} color="#FFFFFF" strokeWidth={2.2} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* =================================================
            GUIDELINES
        ================================================= */}

        <View style={styles.guidelineCard}>
          <Text style={styles.guidelineTitle}>📸 Photo guidelines</Text>

          <Text style={styles.guidelineText}>
            • Upload clear and genuine NGO photos{"\n"}
            • Add food distribution activities{"\n"}
            • Add team or volunteer activities{"\n"}
            • Avoid misleading or unrelated photos
          </Text>
        </View>

        {/* =================================================
            SAVE BUTTON
        ================================================= */}

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.saveButton}
          onPress={saveGallery}
        >
          <CheckCircle2 size={21} color="#FFFFFF" strokeWidth={2.4} />

          <Text style={styles.saveButtonText}>Save Gallery</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 110,
  },

  /* HEADER */

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },

  backButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  headerContent: {
    flex: 1,
  },

  eyebrow: {
    fontFamily: "PoppinsMedium",
    fontSize: 11,
    letterSpacing: 1.3,
    color: "#10B981",
    marginBottom: 2,
  },

  title: {
    fontFamily: "PoppinsBold",
    fontSize: 25,
    lineHeight: 33,
    color: "#0F172A",
  },

  subtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },

  /* PROFILE */

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  profilePhotoContainer: {
    width: 88,
    height: 88,
    position: "relative",
    marginRight: 16,
  },

  profilePhoto: {
    width: 88,
    height: 88,
    borderRadius: 28,
  },

  profilePlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    alignItems: "center",
    justifyContent: "center",
  },

  cameraButton: {
    position: "absolute",
    right: -3,
    bottom: -3,
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  profileInfo: {
    flex: 1,
  },

  profileTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 15,
    color: "#0F172A",
  },

  profileText: {
    fontFamily: "PoppinsRegular",
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
    marginTop: 3,
  },

  changePhotoButton: {
    alignSelf: "flex-start",
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
  },

  changePhotoText: {
    fontFamily: "PoppinsMedium",
    fontSize: 12,
    color: "#047857",
  },

  /* TRUST */

  trustCard: {
    backgroundColor: "#ECFDF5",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 26,
  },

  trustIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  trustContent: {
    flex: 1,
  },

  trustTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 14,
    color: "#14532D",
  },

  trustText: {
    fontFamily: "PoppinsRegular",
    fontSize: 12,
    lineHeight: 17,
    color: "#4D7C0F",
    marginTop: 2,
  },

  /* SECTION */

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  sectionTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 19,
    color: "#0F172A",
  },

  sectionSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 3,
  },

  photoCount: {
    minWidth: 36,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },

  photoCountText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 12,
    color: "#047857",
  },

  /* CATEGORY */

  categoryScroll: {
    paddingBottom: 16,
  },

  categoryChip: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  categoryChipActive: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },

  categoryText: {
    fontFamily: "PoppinsMedium",
    fontSize: 13,
    color: "#64748B",
  },

  categoryTextActive: {
    color: "#FFFFFF",
  },

  /* ADD PHOTOS */

  addPhotosButton: {
    minHeight: 75,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  addPhotosIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  addPhotosContent: {
    flex: 1,
  },

  addPhotosTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 14,
    color: "#0F172A",
  },

  addPhotosText: {
    fontFamily: "PoppinsRegular",
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 2,
  },

  /* EMPTY */

  emptyGallery: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 30,
    alignItems: "center",
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 16,
    color: "#0F172A",
  },

  emptyText: {
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    lineHeight: 20,
    color: "#64748B",
    textAlign: "center",
    marginTop: 6,
  },

  emptyButton: {
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },

  emptyButtonText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 13,
    color: "#FFFFFF",
  },

  /* PHOTO GRID */

  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  photoWrapper: {
    width: "31.8%",
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 10,
    position: "relative",
    backgroundColor: "#E2E8F0",
  },

  galleryPhoto: {
    width: "100%",
    height: "100%",
  },

  deleteButton: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(15,23,42,0.72)",
    alignItems: "center",
    justifyContent: "center",
  },

  /* GUIDELINES */

  guidelineCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    marginTop: 8,
  },

  guidelineTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 14,
    color: "#0F172A",
  },

  guidelineText: {
    fontFamily: "PoppinsRegular",
    fontSize: 13,
    lineHeight: 22,
    color: "#64748B",
    marginTop: 6,
  },

  /* SAVE */

  saveButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#10B981",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    gap: 10,

    shadowColor: "#10B981",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },

  saveButtonText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  bottomSpace: {
    height: 35,
  },
});