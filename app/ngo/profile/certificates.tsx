import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileCheck2,
  FileText,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type DocumentStatus = "Pending" | "Verified" | "Rejected";

type NGODocument = {
  id: string;
  title: string;
  description: string;
  required: boolean;
  status: DocumentStatus;
  fileName?: string;
};

const initialDocuments: NGODocument[] = [
  {
    id: "1",
    title: "Registration Certificate",
    description: "Official NGO registration certificate.",
    required: true,
    status: "Verified",
    fileName: "NGO_Registration_Certificate.pdf",
  },
  {
    id: "2",
    title: "NGO Darpan Certificate",
    description: "Government NGO Darpan registration document.",
    required: true,
    status: "Pending",
    fileName: "NGO_Darpan_Certificate.pdf",
  },
  {
    id: "3",
    title: "80G Certificate",
    description: "80G tax exemption certificate.",
    required: false,
    status: "Pending",
  },
  {
    id: "4",
    title: "12A Certificate",
    description: "12A registration / tax exemption certificate.",
    required: false,
    status: "Pending",
  },
  {
    id: "5",
    title: "FCRA Certificate",
    description: "FCRA registration certificate if applicable.",
    required: false,
    status: "Pending",
  },
  {
    id: "6",
    title: "Other Supporting Documents",
    description: "Any additional document supporting your NGO.",
    required: false,
    status: "Pending",
  },
];

export default function CertificatesScreen() {
  const [documents, setDocuments] = useState<NGODocument[]>(initialDocuments);

  const handleUpload = async (documentId: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "image/*",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedFile = result.assets[0];

        setDocuments((current) =>
          current.map((document) =>
            document.id === documentId
              ? {
                  ...document,
                  status: "Pending",
                  fileName: selectedFile.name,
                }
              : document
          )
        );

        Alert.alert(
          "Document Added",
          "Your document has been added and is waiting for verification."
        );
      }
    } catch (error) {
      console.error("Error picking document:", error);
      Alert.alert("Upload Failed", "Could not select the document. Please try again.");
    }
  };

  const handleRemove = (documentId: string) => {
    Alert.alert(
      "Remove Document",
      "Are you sure you want to remove this document?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            setDocuments((current) =>
              current.map((document) =>
                document.id === documentId
                  ? {
                      ...document,
                      fileName: undefined,
                      status: "Pending",
                    }
                  : document
              )
            );
          },
        },
      ]
    );
  };

  const verifiedCount = documents.filter(
    (document) => document.status === "Verified"
  ).length;

  const uploadedCount = documents.filter((document) =>
    Boolean(document.fileName)
  ).length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* =================================================
          HEADER
      ================================================= */}

      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={21} color="#0F172A" strokeWidth={2.2} />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.eyebrow}>NGO PROFILE</Text>

          <Text style={styles.title}>Certificates & Documents</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* =================================================
            TRUST CARD
        ================================================= */}

        <View style={styles.trustCard}>
          <View style={styles.trustIcon}>
            <ShieldCheck size={25} color="#10B981" strokeWidth={2.2} />
          </View>

          <View style={styles.trustContent}>
            <Text style={styles.trustTitle}>Build donor trust</Text>

            <Text style={styles.trustText}>
              Upload valid documents so donors can verify your NGO before donating.
            </Text>
          </View>

          <View style={styles.verifiedBadge}>
            <CheckCircle2 size={15} color="#059669" />

            <Text style={styles.verifiedText}>{verifiedCount} Verified</Text>
          </View>
        </View>

        {/* =================================================
            VERIFICATION STATUS
        ================================================= */}

        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.progressTitle}>Verification progress</Text>

              <Text style={styles.progressSubtitle}>
                {uploadedCount} of {documents.length} documents uploaded
              </Text>
            </View>

            <View style={styles.progressNumber}>
              <Text style={styles.progressNumberText}>
                {uploadedCount}/{documents.length}
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(uploadedCount / documents.length) * 100}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* =================================================
            SECTION HEADER
        ================================================= */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Documents</Text>

          <Text style={styles.sectionSubtitle}>
            Upload official NGO documents
          </Text>
        </View>

        {/* =================================================
            DOCUMENT LIST
        ================================================= */}

        {documents.map((document) => (
          <DocumentCard
            key={document.id}
            document={document}
            onUpload={() => handleUpload(document.id)}
            onRemove={() => handleRemove(document.id)}
          />
        ))}

        {/* =================================================
            VERIFICATION INFO
        ================================================= */}

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <FileCheck2 size={20} color="#10B981" strokeWidth={2.2} />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>How verification works</Text>

            <Text style={styles.infoText}>
              Upload your documents first. Our verification process will review
              them before showing the verified status to donors.
            </Text>
          </View>
        </View>

        {/* =================================================
            SECURITY INFO
        ================================================= */}

        <View style={styles.securityCard}>
          <ShieldCheck size={19} color="#047857" strokeWidth={2} />

          <Text style={styles.securityText}>
            Your documents are securely stored and only used for NGO verification.
          </Text>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* =========================================================
   DOCUMENT CARD
========================================================= */

function DocumentCard({
  document,
  onUpload,
  onRemove,
}: {
  document: NGODocument;
  onUpload: () => void;
  onRemove: () => void;
}) {
  return (
    <View style={styles.documentCard}>
      {/* TOP */}

      <View style={styles.documentTop}>
        <View style={styles.documentIcon}>
          <FileText size={22} color="#10B981" strokeWidth={2.1} />
        </View>

        <View style={styles.documentContent}>
          <View style={styles.documentTitleRow}>
            <Text style={styles.documentTitle}>{document.title}</Text>

            {document.required && (
              <View style={styles.requiredBadge}>
                <Text style={styles.requiredText}>Required</Text>
              </View>
            )}
          </View>

          <Text style={styles.documentDescription}>{document.description}</Text>
        </View>
      </View>

      {/* FILE */}

      {document.fileName ? (
        <View style={styles.fileBox}>
          <View style={styles.fileLeft}>
            <View style={styles.fileIcon}>
              <FileText size={16} color="#047857" />
            </View>

            <View style={styles.fileDetails}>
              <Text style={styles.fileName} numberOfLines={1}>
                {document.fileName}
              </Text>

              <StatusBadge status={document.status} />
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.removeButton}
            onPress={onRemove}
          >
            <XCircle size={19} color="#EF4444" />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.uploadButton}
          onPress={onUpload}
        >
          <Upload size={18} color="#059669" strokeWidth={2.2} />

          <Text style={styles.uploadText}>Upload Document</Text>

          <ChevronRight size={17} color="#94A3B8" />
        </TouchableOpacity>
      )}
    </View>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ status }: { status: DocumentStatus }) {
  if (status === "Verified") {
    return (
      <View style={[styles.statusBadge, styles.verifiedStatus]}>
        <CheckCircle2 size={12} color="#059669" />

        <Text style={[styles.statusText, styles.verifiedStatusText]}>
          Verified
        </Text>
      </View>
    );
  }

  if (status === "Rejected") {
    return (
      <View style={[styles.statusBadge, styles.rejectedStatus]}>
        <XCircle size={12} color="#DC2626" />

        <Text style={[styles.statusText, styles.rejectedStatusText]}>
          Rejected
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.statusBadge, styles.pendingStatus]}>
      <Clock3 size={12} color="#D97706" />

      <Text style={[styles.statusText, styles.pendingStatusText]}>Pending</Text>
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

  /* HEADER */

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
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

  headerContent: {
    flex: 1,
  },

  eyebrow: {
    fontFamily: "PoppinsMedium",
    fontSize: 9,
    letterSpacing: 1.2,
    color: "#10B981",
  },

  title: {
    fontFamily: "PoppinsBold",
    fontSize: 21,
    lineHeight: 29,
    color: "#0F172A",
    marginTop: 1,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
  },

  /* TRUST */

  trustCard: {
    backgroundColor: "#ECFDF5",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  trustIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  trustContent: {
    flex: 1,
  },

  trustTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 12.5,
    color: "#065F46",
  },

  trustText: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    lineHeight: 13,
    color: "#047857",
    marginTop: 2,
  },

  verifiedBadge: {
    position: "absolute",
    right: 13,
    top: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  verifiedText: {
    fontFamily: "PoppinsMedium",
    fontSize: 7.5,
    color: "#059669",
  },

  /* PROGRESS */

  progressCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 15,
    marginBottom: 23,
  },

  progressTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  progressTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 12,
    color: "#0F172A",
  },

  progressSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    color: "#94A3B8",
    marginTop: 2,
  },

  progressNumber: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: "#ECFDF5",
  },

  progressNumberText: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 9,
    color: "#047857",
  },

  progressTrack: {
    height: 7,
    borderRadius: 5,
    backgroundColor: "#E2E8F0",
    marginTop: 12,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 5,
    backgroundColor: "#10B981",
  },

  /* SECTION */

  sectionHeader: {
    marginBottom: 12,
  },

  sectionTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 17,
    color: "#0F172A",
  },

  sectionSubtitle: {
    fontFamily: "PoppinsRegular",
    fontSize: 9.5,
    color: "#94A3B8",
    marginTop: 2,
  },

  /* DOCUMENT */

  documentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    marginBottom: 12,

    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 1,
  },

  documentTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  documentIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  documentContent: {
    flex: 1,
  },

  documentTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },

  documentTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 12,
    color: "#0F172A",
  },

  requiredBadge: {
    backgroundColor: "#FEF2F2",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginLeft: 6,
  },

  requiredText: {
    fontFamily: "PoppinsMedium",
    fontSize: 7,
    color: "#DC2626",
  },

  documentDescription: {
    fontFamily: "PoppinsRegular",
    fontSize: 8.8,
    lineHeight: 13,
    color: "#64748B",
    marginTop: 3,
  },

  /* UPLOAD */

  uploadButton: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#A7F3D0",
    backgroundColor: "#F0FDF4",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginTop: 12,
  },

  uploadText: {
    flex: 1,
    fontFamily: "PoppinsMedium",
    fontSize: 10,
    color: "#047857",
    marginLeft: 8,
  },

  /* FILE */

  fileBox: {
    minHeight: 55,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    marginTop: 12,
  },

  fileLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  fileIcon: {
    width: 33,
    height: 33,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  fileDetails: {
    flex: 1,
  },

  fileName: {
    fontFamily: "PoppinsMedium",
    fontSize: 9,
    color: "#334155",
  },

  removeButton: {
    width: 33,
    height: 33,
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  /* STATUS */

  statusBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 7,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginTop: 4,
  },

  verifiedStatus: {
    backgroundColor: "#ECFDF5",
  },

  pendingStatus: {
    backgroundColor: "#FFFBEB",
  },

  rejectedStatus: {
    backgroundColor: "#FEF2F2",
  },

  statusText: {
    fontFamily: "PoppinsMedium",
    fontSize: 7.5,
  },

  verifiedStatusText: {
    color: "#059669",
  },

  pendingStatusText: {
    color: "#D97706",
  },

  rejectedStatusText: {
    color: "#DC2626",
  },

  /* INFO */

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontFamily: "PoppinsSemiBold",
    fontSize: 11.5,
    color: "#0F172A",
  },

  infoText: {
    fontFamily: "PoppinsRegular",
    fontSize: 9,
    lineHeight: 13,
    color: "#64748B",
    marginTop: 2,
  },

  /* SECURITY */

  securityCard: {
    backgroundColor: "#F0FDF4",
    borderRadius: 15,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  securityText: {
    flex: 1,
    fontFamily: "PoppinsRegular",
    fontSize: 8.5,
    lineHeight: 12,
    color: "#166534",
    marginLeft: 8,
  },

  bottomSpace: {
    height: 25,
  },
});