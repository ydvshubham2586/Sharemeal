import { Stack } from "expo-router";
import React from "react";

export default function NgoLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}