import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { Link } from "expo-router";

const CartScreen = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [utoken, setUtoken] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0); // New state for total amount
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      retrieveData();
    }
  }, [isFocused]);

  const retrieveData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        setUtoken(token);
        fetchCartDetails(token);
      } else {
        console.error('Token not found');
      }
    } catch (error) {
      console.error('Error retrieving token:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCartDetails = async (token) => {
    const apiUrl = 'https://api.jevikurja.com/Api/cartDetails/mobile';
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          token: token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setCartItems(result.list || []);

      // Calculate total amount
      const total = result.list.reduce((sum, item) => {
        return sum + (parseFloat(item.price) * item.count); // Sum of price * quantity for each item
      }, 0);
      setTotalAmount(total.toFixed(2)); // Store the total amount
    } catch (error) {
      console.error('Error fetching cart details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const removeItem = async (oid) => {
    const payload1 = new URLSearchParams({ oid: oid });
    const apiUrl = 'https://api.jevikurja.com/Api/removeFromCart/mobile';

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          token: utoken,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: payload1.toString(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      fetchCartDetails(utoken);
    } catch (error) {
      console.error('Error removing item:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderCartItem = ({ item }) => (
    <View style={styles.cartItem}>
      <Link href={`/listing/${item.product_id}`} asChild>
        <TouchableOpacity style={styles.itemLink}>
          <Image source={{ uri: item.image }} style={styles.itemImage} />
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.product_name}</Text>
            <Text style={styles.itemVariant}>Variant: {item.variant_name}</Text>
            <Text style={styles.itemQuantity}>Quantity: {item.count}</Text>
            <Text style={styles.itemPrice}>
              Rs.{parseFloat(item.price).toFixed(2)}{' '}
              <Text style={styles.oldPrice}>Rs.{parseFloat(item.old_price).toFixed(2)}</Text>
            </Text>
          </View>
        </TouchableOpacity>
      </Link>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeItem(item.oid)}
      >
        <Text style={styles.removeButtonText}>Remove</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cart Items</Text>
      {cartItems.length > 0 ? (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.oid.toString()}
            contentContainerStyle={styles.flatListContent}
          />
                    <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total Amount: Rs.{totalAmount}</Text>
          </View>
          <Link href={"/completeorder"} asChild>
            <TouchableOpacity style={styles.completeOrderButton}>
              <Text style={styles.completeOrderButtonText}>Complete Order</Text>
            </TouchableOpacity>
          </Link>

        </>
      ) : (
        <Text style={styles.noItemsText}>No cart items found</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    alignItems: 'center',
  },
  itemLink: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
  },
  itemImage: {
    width: 90,
    height: 90,
    borderRadius: 10,
    marginRight: 15,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  itemVariant: {
    fontSize: 14,
    color: '#777',
  },
  itemQuantity: {
    fontSize: 14,
    color: '#555',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'green',
    marginTop: 8,
  },
  oldPrice: {
    textDecorationLine: 'line-through',
    color: '#999',
    marginLeft: 5,
  },
  removeButton: {
    backgroundColor: '#ff5c5c',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginLeft: 15,
  },
  removeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  completeOrderButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 25,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  completeOrderButtonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  noItemsText: {
    fontSize: 18,
    color: '#555',
    textAlign: 'center',
    marginTop: 50,
  },
  flatListContent: {
    paddingBottom: 20,
  },
  totalContainer: {
    marginTop: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    alignItems: 'center',
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default CartScreen;
