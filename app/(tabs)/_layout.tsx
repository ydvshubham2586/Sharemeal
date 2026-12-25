import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#10B981",
        tabBarInactiveTintColor: "#94A3B8",

        tabBarStyle: {
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "#E2E8F0",
          elevation: 10,
        },

        tabBarLabelStyle: {
          fontFamily: "PoppinsMedium",
          fontSize: 10,
          marginTop: 2,
        },

        tabBarHideOnKeyboard: true,
      }}
    >
      {/* HOME */}

      <Tabs.Screen
        name="index"
        options={{
          title: "Home",

          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* DONATE */}

      <Tabs.Screen
        name="donate"
        options={{
          title: "Donate",

          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused
                  ? "heart"
                  : "heart-outline"
              }
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* HISTORY */}

      <Tabs.Screen
        name="history"
        options={{
          title: "History",

          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused
                  ? "time"
                  : "time-outline"
              }
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* NOTIFICATIONS */}

      <Tabs.Screen
        name="notifications"
        options={{
          title: "Alerts",

          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused
                  ? "notifications"
                  : "notifications-outline"
              }
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* PROFILE */}

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",

          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused
                  ? "person"
                  : "person-outline"
              }
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* EXPLORE
          Hidden for now — file remains safe.
      */}

      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}