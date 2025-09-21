import React, { useState, useEffect } from 'react';
import { Button, SafeAreaView, ScrollView, StyleSheet, Text, Alert, View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { Stack, useLocalSearchParams, Link,useRouter } from 'expo-router';

const ChangePassword = () => {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [utoken, setUtoken] = useState(null);  // State to store token
  const [isLoading, setLoading] = useState(false);

  const isFocused = useIsFocused();

  // Function to retrieve token from AsyncStorage
  const retrieveData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        setUtoken(token); // Set token if found
      } else {
        console.error('Token not found');
      }
    } catch (error) {
      console.error('Error retrieving token:', error);
    } finally {
      setLoading(false); // Hide loading spinner after token retrieval
    }
  };

  // Use useEffect to trigger token retrieval when screen is focused
  useEffect(() => {
    if (isFocused) {
      setLoading(true); // Show loading spinner while retrieving token
      retrieveData();
    }
  }, [isFocused]);

  const doChangePassword = () => {
    if (!utoken) {
      Alert.alert('Error', 'Token not found. Please login again.');
      return;
    }

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert('Error', 'Please fill all the fields.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      Alert.alert('Error', 'New password and confirm password do not match.');
      return;
    }

    // Prepare the payload to send
    const payload = new URLSearchParams({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_new_password: confirmNewPassword,
    });

    setLoading(true); // Show loading spinner while making the request
    fetch('https://api.jevikurja.com/Api/updatePassword/mobile', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
      token: utoken, // Pass token in headers
    },
    body: payload.toString(),
  })
      .then((response) => response.json())
      .then((responseJson) => {
        const status = responseJson.status;
        if (status === 'success') {
          Alert.alert('Success', 'Password updated successfully.');
        } else {
          Alert.alert('Error', responseJson.status);
        }
      })
      .catch((error) => {
        console.error(error);
        Alert.alert('Error', 'Something went wrong while updating the password.');
      })
      .finally(() => {
        setLoading(false); // Hide loading spinner after the request is completed
      });
  };

  return (
    <>
    <Stack.Screen options={{ title: ' Change Password' }} />
    <SafeAreaView style={styles.container}>
      {isLoading ? (
        <View style={styles.activityIndicatorBody}>
          <ActivityIndicator size="large" color="orange" />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.headerContainer}>
          <Text style={styles.headerText}>JEVIK URJA</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.inputLabel}>Current Password</Text>
          <TextInput
            style={styles.inputField}
            onChangeText={setCurrentPassword}
            value={currentPassword}
            placeholder="* * * * * *"
            secureTextEntry
          />

          <Text style={styles.inputLabel}>New Password</Text>
          <TextInput
            style={styles.inputField}
            onChangeText={setNewPassword}
            value={newPassword}
            placeholder="* * * * * *"
            secureTextEntry
          />

          <Text style={styles.inputLabel}>Confirm Password</Text>
          <TextInput
            style={styles.inputField}
            onChangeText={setConfirmNewPassword}
            value={confirmNewPassword}
            placeholder="* * * * * *"
            secureTextEntry
          />

          <TouchableOpacity onPress={doChangePassword} style={styles.updateButton}>
            <Text style={styles.updateButtonText}>Update</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    color: '#8d41c5',
    fontSize: 32,
    fontWeight: '700',
  },
  formContainer: {
    marginTop: 10,
  },
  inputLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  inputField: {
    backgroundColor: '#eaeaea',
    borderRadius: 8,
    height: 50,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    color: '#333',
  },
  updateButton: {
    backgroundColor: '#673ab7',
    borderRadius: 8,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 18,
  },
  activityIndicatorBody: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 10,
    backgroundColor: 'rgba(52, 52, 52, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChangePassword;
