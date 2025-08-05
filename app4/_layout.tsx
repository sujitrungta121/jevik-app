import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { View, Text, StyleSheet, StatusBar } from 'react-native';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <>
    <StatusBar
        backgroundColor="#808000" // Background color of the status bar
        barStyle="light-content" // Light text/icons for dark backgrounds
      />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="signin"  options={{ 
          presentation: 'modal',
          headerStyle: {
            backgroundColor: '#6200EE', // Set the background color of the header
          },
        }} />
        <Stack.Screen name="signup" options={{ presentation: 'modal' }} />
      </Stack>
      </>
  );
}
