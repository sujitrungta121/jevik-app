import { StyleSheet, Text, TouchableOpacity, View, Image } from "react-native";
import { API_BASE_URL } from '../../src';
import React, { useEffect, useState } from 'react';
import { Link, useRouter } from "expo-router"; // useRouter for navigation
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';

type Props = {};

const ProfileScreen = (props: Props) => {
  const [data, setData] = useState<any>(null); // Profile data state
  const [utoken, setUtoken] = useState<string | null>(null); // Token state
  const [loading, setLoading] = useState<boolean>(true); // Loading state
  const isFocused = useIsFocused();
  const router = useRouter(); // useRouter for navigation

  // Retrieve token when the componxent mounts
  useEffect(() => {
    const retrieveData = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          setUtoken(token); // Set token state
        }
      } catch (error) {
        console.error('Error retrieving token:', error);
      } finally {
        setLoading(false); // Set loading to false after retrieval
      }
    };
    retrieveData();
  }, []); // Runs only once on mount

  // Fetch data when the token changes
  useEffect(() => {
    const fetchData = async () => {
      if (!utoken) return; // If no token, don't proceed
      const apiUrl = API_BASE_URL+'/Api/myProfileData/mobile/';

      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            token: utoken, // Pass token in the headers
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}), // Add body content if needed
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        setData(result); // Set the profile data
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    // Only fetch data if the token is available
    if (utoken) {
      fetchData();
    }
  }, [utoken]); // Re-run whenever `utoken` changes

  // Logout functionality
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token'); // Remove token from AsyncStorage
      await AsyncStorage.removeItem('parent_state'); // Remove parent_state from AsyncStorage
      setUtoken(null); // Clear token from state
      router.push('/signin'); // Navigate to login page
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.profileContainer}>
        <View style={styles.profileImage}><Ionicons name='person-outline' size={50}  /></View>
        <Text style={styles.username}>{data?.details?.md?.name}</Text>
      </View>

      <Text style={styles.title}>Profile Settings</Text>

      <Link href={"/orderlist"} asChild>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Order List</Text>
        </TouchableOpacity>
      </Link>

      <Link href={"/changepassword"} asChild>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Change Password</Text>
        </TouchableOpacity>
      </Link>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f7fc", // Soft background color
    paddingHorizontal: 20,
  },
  profileContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
        justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#007bff", // Border color for image
  },
  username: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 20,
    color: "#333",
  },
  button: {
    backgroundColor: "#007bff",
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: 15,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  logoutButton: {
    backgroundColor: "#e74c3c", // Brighter red for logout button
    borderWidth: 1,
    borderColor: "#c0392b", // Darker red border
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 25,
    marginBottom: 15,
    width: "100%",
    alignItems: "center",
  },
  logoutText: {
    color: "#fff", // White text for better contrast
    fontSize: 18,
    fontWeight: "700", // Increased font weight for visibility
  },
});
