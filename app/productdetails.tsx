import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  Button,
  Alert,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker'; // Dropdown picker
import { useForm, Controller } from 'react-hook-form';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, Stack, router } from "expo-router";

export default function productDetails() {
  const [states, setStates] = useState([]); // State list from API
  const [selectedStateId, setSelectedStateId] = useState(''); // Selected state ID
  const { control, handleSubmit, reset } = useForm();
  const [utoken, setUtoken] = useState();
  const [loading, setLoading] = useState(false);

  // Fetch the state list from the API
  useEffect(() => {
    retrieveData();
    const fetchStates = async () => {
      try {
        const response = await fetch('https://api.jevikurja.com/Api/stateList');
        const data = await response.json();

        if (data.status === 'success') {
          setStates(data.state_list || []);
        } else {
          Alert.alert('Error', 'Failed to load states.');
        }
      } catch (error) {
        console.error('Error fetching state list:', error);
        Alert.alert('Error', 'Could not load states.');
      }
    };

    fetchStates();
  }, []);


    const retrieveData = async () => {
       try {
        const token = await AsyncStorage.getItem('token');
        setUtoken(token);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }




  // Handle form submission
  const onSubmit = async (data) => {
    if (!selectedStateId) {
      Alert.alert('Error', 'Please select a state.');
      return;
    }

    const requestData = { ...data, state_id: selectedStateId };
     //alert(utoken);

const payload1 = new URLSearchParams({
  name: requestData.name,
  mobile_no: requestData.mobile_no,
  // pin_code: requestData.pin_code,
  locality: requestData.locality,
  address: requestData.address,
  city: requestData.city,
  state_id: requestData.state_id,
  landmark: requestData.landmark
});

console.log(payload1.toString());

           setLoading(true);
           fetch('https://api.jevikurja.com/Api/saveAddress/mobile/', {
           method: 'POST',
           headers: {
              Accept: "application/json",
              token: utoken,
             'Content-Type': 'application/x-www-form-urlencoded',
           },
           body: payload1.toString(),

           }).then((response) => response.json())
                          .then((responseJson) => {
                            const tmStatus = responseJson.status;
                            if(tmStatus=='success'){

    Alert.alert(
      'Address',
            `Address has been added to your account!`,
            [{ text: 'OK', onPress: () => router.push('/completeorder') }] // Navigate to complete-order page
    );



                            }else{
                               Alert.alert(
                               'Alert',
                               responseJson.msg,
                               [
                               {text: 'OK', onPress: () => console.log('OK Pressed')},
                               ],
                               { cancelable: false }
                               )
                            }

                          }).catch((error) => {
                            console.error(error);
                          }).finally((error) => {
                            setLoading(false);
                           });



  };

    useEffect(() => {
    retrieveData();
  }, []);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
    
      <Text style={styles.heading}>Add Address</Text>

      {/* Name Input */}
      <Controller
        control={control}
        name="name"
        rules={{ required: 'Name is required' }}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TextInput
              style={[styles.input, error && styles.errorBorder]}
              placeholder="Name"
              value={value}
              onChangeText={onChange}
            />
            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      />

      <Controller
        control={control}
        name="mobile_no"
        rules={{ required: 'Mobile No is required' }}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TextInput
              style={[styles.input, error && styles.errorBorder]}
              placeholder="Mobile No."
              value={value}
              onChangeText={onChange}
            />
            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      />

            {/* <Controller
        control={control}
        name="pin_code"
        rules={{ required: 'Pin code is required' }}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TextInput
              style={[styles.input, error && styles.errorBorder]}
              placeholder="Pin code"
              value={value}
              onChangeText={onChange}
            />
            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      /> */}
            <Controller
        control={control}
        name="locality"
        rules={{ required: 'Locality is required' }}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TextInput
              style={[styles.input, error && styles.errorBorder]}
              placeholder="Locality"
              value={value}
              onChangeText={onChange}
            />
            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      />

            {/* Address Input */}
      <Controller
        control={control}
        name="address"
        rules={{ required: 'Address is required' }}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TextInput
              style={[styles.input, error && styles.errorBorder]}
              placeholder="Address"
              value={value}
              onChangeText={onChange}
            />
            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      />


            <Controller
        control={control}
        name="city"
        rules={{ required: 'City is required' }}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TextInput
              style={[styles.input, error && styles.errorBorder]}
              placeholder="City"
              value={value}
              onChangeText={onChange}
            />
            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      />

            {/* State Dropdown */}
      <View style={styles.dropdown}>
        <Picker
          selectedValue={selectedStateId}
          onValueChange={(itemValue) => setSelectedStateId(itemValue)}
        >
          <Picker.Item label="Select a state" value="" />
          {states.map((state) => (
            <Picker.Item key={state.id} label={state.name} value={state.id} />
          ))}
        </Picker>
      </View>

            <Controller
        control={control}
        name="landmark"
        rules={{ required: 'Land mark is required' }}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <TextInput
              style={[styles.input, error && styles.errorBorder]}
              placeholder="Land mark"
              value={value}
              onChangeText={onChange}
            />
            {error && <Text style={styles.errorText}>{error.message}</Text>}
          </>
        )}
      />


      {/* Submit Button */}
      <Button title="Save Address" onPress={handleSubmit(onSubmit)} />
</ScrollView>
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
});
