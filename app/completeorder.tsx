import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../src';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  Button,
  Alert,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { Picker } from '@react-native-picker/picker'; // Dropdown picker
import { useForm, Controller } from 'react-hook-form';
import AsyncStorage from '@react-native-async-storage/async-storage';
//import { Link, Stack, router } from 'expo-router';
import { Stack, useLocalSearchParams, Link,useRouter, router } from 'expo-router';

export default function CompleteOrder() {
  const [states, setStates] = useState([]); // State list from API
  const [selectedStateId, setSelectedStateId] = useState(''); // Selected state ID
  const { control, handleSubmit, reset, formState: { isSubmitting }, } = useForm();
  const [utoken, setUtoken] = useState();
  // const [loading, setLoading] = useState(false);

  // Fetch the state list from the API
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const token = await AsyncStorage.getItem('token'); // Ensure token is retrieved
        if (!token) {
          Alert.alert('Error', 'User token is missing.');
          return;
        }
        setUtoken(token); // Store the token if needed later

        const response = await fetch('https://api.jevikurja.com/Api/addressList/mobile', {
          method: 'POST',
          headers: {
            token: token, // Use the retrieved token
            'Content-Type': 'application/json',
          },
        });

        const result = await response.json();
        if (result.status === 'success' && Array.isArray(result.address_list)) {
          setStates(result.address_list); // Update the dropdown list
        } else {
          Alert.alert('Error', 'Failed to load address list.');
        }
      } catch (error) {
        console.error('Error fetching address list:', error);
        Alert.alert('Error', 'Could not fetch address list.');
      }
    };

    fetchStates(); // Call the function on component mount
  }, []);

  const retrieveData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      setUtoken(token);
    } catch (error) {
      console.error(error);
    } finally {
      // setLoading(false);
    }
  };

  // Handle form submission
  const onSubmit = async (data) => {
    if (!selectedStateId) {
      Alert.alert('Error', 'Please select a state.');
      return;
    }
  //  setLoading(true);
    const requestData = { ...data, state_id: selectedStateId };
    const payload1 = new URLSearchParams({
      payment_mode: 2,
      address_id: requestData.state_id,
      delivery_timming: '10am',
    });

    console.log("request : ",payload1.toString());

    
    fetch('https://api.jevikurja.com/Api/completeOrder/mobile/', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        token: utoken,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: payload1.toString(),
    })
      .then((response) => {
        console.log('Response Status:', response.status); // Log the response status
        if (!response.ok) {
          // If response status is not OK, show error message
          throw new Error(`Error: ${response.statusText}`);
        }
        return response.text(); // Get the response as text to check for HTML errors
      })
      .then((responseText) => {
        console.log('Response Text:', responseText); // Log the raw response text
        try {
          const responseJson = JSON.parse(responseText); // Try parsing the text as JSON
          const tmStatus = responseJson.status;

          if (tmStatus === 'success') {
            Alert.alert(
              'Order Success', // Alert title
              responseJson.msg, // Alert message
              [
                {
                  text: 'OK',
                  onPress: () => {
                    console.log('Navigating to Order List');
                    router.push('/orderlist'); // Navigate to order list page
                  },
                },
              ],
              { cancelable: false } // Make alert modal not dismissable
            );
          } else {
            Alert.alert('Alert', responseJson.status, [
              { text: 'OK', onPress: () => console.log('OK Pressed') },
            ]);
          }
        } catch (error) {
          console.error('Error parsing response:', error);
          Alert.alert('Error', 'Failed to parse the response. Check the response format.');
        }
      })
      .catch((error) => {
        console.error('Error in fetch:', error);
        Alert.alert('Error', 'There was an issue with the request.');
      })
      .finally(() => {
        // setLoading(false);
      });
  };

  useEffect(() => {
    retrieveData();
  }, []);

  console.log(isSubmitting,"the is submitting")

  return (
    <>
    <Stack.Screen options={{ title: 'Complete Order' }} />
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>Add Details</Text>

        {states.length > 0 && (
        <>
          {/* State Dropdown */}
          <View style={styles.dropdown}>
            <Picker
              selectedValue={selectedStateId}
              onValueChange={(itemValue) => setSelectedStateId(itemValue)}
            >
              <Picker.Item label="Select an address" value="" />
              {states.map((state) => (
                <Picker.Item key={state.id} label={state.address} value={state.id} />
              ))}
            </Picker>
          </View>

          {/* Submit Button */}
          <Button title={isSubmitting ? "Processing..." : "Deliver to this address"} onPress={handleSubmit(onSubmit)} />
        </>
      )}

 
      {/* Add New Address Link */}
        <Link href="/productdetails" asChild>
          <TouchableOpacity style={styles.addNewAddressButton}>
            <Text style={styles.addNewAddressText}>Add New Address</Text>
          </TouchableOpacity>
        </Link>

      </ScrollView>
      
      {/* Loading Overlay */}
      {isSubmitting && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1a73e8" />
            <Text style={styles.loadingText}>Processing your order...</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 20,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginBottom: 10,
  },
  errorBorder: {
    borderColor: 'red',
  },
  addNewAddressButton: {
    backgroundColor: '#f1f1f1',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10
  },
  addNewAddressText: {
    color: '#1a73e8',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 150,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  deliverButton: {
    backgroundColor: '#1a73e8',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  deliverButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  deliverButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
