import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../src';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { Link } from "expo-router";

const Address = () => {
  const [addressList, setAddressList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [utoken, setUtoken] = useState(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      // Retrieve token and fetch address list when the screen is focused
      retrieveData();
    }
  }, [isFocused]);

  const retrieveData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        setUtoken(token); // Set the token state
        fetchAddressList(token); // Call fetchAddressList with the retrieved token
      } else {
        console.error('Token not found');
      }
    } catch (error) {
      console.error('Error retrieving token:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch address list
  const fetchAddressList = async (token) => {
    const apiUrl = API_BASE_URL+'/Api/addressList/mobile';

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          token: token, // Use the token passed as a parameter
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}), // Add body content if required by the API
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setAddressList(result.address_list || []);
    } catch (error) {
      console.error('Error fetching address list:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderAddressItem = ({ item }) => (
    <View style={styles.addressCard}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.details}>Mobile: {item.mobile_no}</Text>
      <Text style={styles.details}>Pincode: {item.pin_code}</Text>
      <Text style={styles.details}>Locality: {item.locality}</Text>
      <Text style={styles.details}>Address: {item.address}</Text>
      <Text style={styles.details}>City: {item.city}</Text>
      <Text style={styles.details}>Landmark: {item.landmark}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Addresses</Text>
      <FlatList
        data={addressList}
        renderItem={renderAddressItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
      />
      <Link href="/productdetails" asChild>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>Add New Address</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
};

export default Address;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  listContainer: {
    paddingBottom: 20,
  },
  addressCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#007bff',
  },
  details: {
    fontSize: 14,
    marginBottom: 3,
    color: '#555',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  addButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});
