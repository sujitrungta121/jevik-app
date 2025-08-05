import React, { useState, useEffect } from 'react';
import {   Alert,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  BackHandler,
  StatusBar,
  Platform, } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter,Stack } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';

const ResetPassword = () => {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [mobile, setMobile] = useState('');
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

    if (!otp || !mobile || !newPassword || !confirmNewPassword) {
      Alert.alert('Error', 'Please fill all the fields.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      Alert.alert('Error', 'New password and confirm password do not match.');
      return;
    }

    // Prepare the payload to send
    const payload = new URLSearchParams({
      otp: otp,
      mobile: mobile,
      new_password: newPassword,
      confirm_password: confirmNewPassword,
    });

    setLoading(true); // Show loading spinner while making the request
    fetch('https://api.jevikurja.com/Api/resetPassword', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: payload.toString(),
  })
      .then((response) => response.json())
      .then((responseJson) => {
        const status = responseJson.status;
        if (status === 'success') {
                    Alert.alert('Success', responseJson.msg, [
      {
        text: 'OK',
        onPress: () => router.push('/signin'),
      },
    ]);
        } else {
          Alert.alert('Error', responseJson.msg, [{ text: 'OK' }]);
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
      <Stack.Screen options={{ title: 'Reset Password' }} />  {/* Header Title */}
    <SafeAreaView style={styles.container}>
      {isLoading ? (
        <View style={styles.activityIndicatorBody}>
          <ActivityIndicator size="large" color="orange" />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContainer}>
                    <View style={styles.loginmenu}>
            <View style={styles.signin}>
              <View style={styles.imagecontainer}>
                <Image
                  source={{
                    uri: 'https://api.jevikurja.com/frontend/assets/images/jevik-logo.png',
                  }}
                  style={styles.image2}
                />
              </View>
              <Text style={styles.title}>JEVIK URJA</Text>
            </View>
          </View>
        <View style={styles.formContainer}>
          <Text style={styles.inputLabel}>Otp</Text>
          <TextInput
            style={styles.inputField}
            onChangeText={setOtp}
            value={otp}
            placeholder="Otp"
          />

          <Text style={styles.inputLabel}>Mobile No.</Text>
          <TextInput
            style={styles.inputField}
            onChangeText={setMobile}
            value={mobile}
            placeholder="Mobile No."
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
      loginmenu: {
    flexDirection: 'row',
    marginTop: 15,
    justifyContent: 'center',
  },
  signin: {
    alignItems: 'center',
  },
  imagecontainer: {},
    image2: {
    width: 100,
    height: 100,
  },
  title: {
    color: '#8d41c5',
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    color: '#414242',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default ResetPassword;
