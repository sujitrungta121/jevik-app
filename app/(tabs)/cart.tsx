import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../src';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { Link } from 'expo-router';

const CartScreen = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [utoken, setUtoken] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [editedQuantities, setEditedQuantities] = useState({});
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

      // Initialize edited quantities from fetched cart
      const initialQuantities = {};
      (result.list || []).forEach((item) => {
        initialQuantities[item.oid] = item.count.toString();
      });
      setEditedQuantities(initialQuantities);

      // Calculate total amount
      const total = (result.list || []).reduce((sum, item) => {
        return sum + parseFloat(item.price) * item.count;
      }, 0);
      setTotalAmount(total.toFixed(2));
    } catch (error) {
      console.error('Error fetching cart details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  
  const updateQuantity = async (item) => {
    // Get quantity string from editedQuantities state by item.oid
    const qtyStr = editedQuantities[item.oid];
    // Parse to float, fallback to 1 if invalid
    const qty = parseFloat(qtyStr);
    const finalQty = isNaN(qty) || qty <= 0 ? 1 : qty;

    const payload = new URLSearchParams({
      product_id: item.product_id,
      unit: item.unit,
      variant_id: item.variant_id,
      qty: finalQty.toString(),
      operator: '=',
    });

    console.log("payload string : ", payload.toString());

    const apiUrl = API_BASE_URL+'/addToCart/mobile/';

    try {
      setIsLoading(true);
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          token: utoken,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: payload.toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP error:', response.status, errorText);
        Alert.alert('Error', `Server returned status ${response.status}`);
        setIsLoading(false);
        return;
      }

      const responseJson = await response.json();
      console.log("response : ", responseJson);

      if (responseJson.status === 'success') {
        fetchCartDetails(utoken);
      } else {
        Alert.alert('Failed to update quantity', responseJson.message || responseJson.status);
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      Alert.alert('Error', 'Failed to update quantity. Please try again.');
    } finally {
      setIsLoading(false);
    }
};


  const removeItem = async (oid) => {
    const payload1 = new URLSearchParams({ oid: oid });
    const apiUrl = API_BASE_URL+'/removeFromCart/mobile';

    try {
      setIsLoading(true);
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
      Alert.alert('Error', 'Failed to remove item. Please try again.');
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
          <Text style={styles.itemVariant}>{item.variant_name}</Text>

          <View style={styles.quantityRow}>
            {/* Minus Button */}
            <TouchableOpacity
              style={styles.qtyButton}
              onPress={() =>
                setEditedQuantities((prev) => {
                  const current = parseFloat(prev[item.oid]) || 1;
                  const updated = Math.max(current - 1, 0.001);
                  return {
                    ...prev,
                    [item.oid]: updated.toFixed(3),
                  };
                })
              }
            >
              <Text style={styles.qtyButtonText}>−</Text>
            </TouchableOpacity>

            {/* Quantity Input */}
            <TextInput
              style={styles.quantityInput}
              keyboardType="numeric"
              value={editedQuantities[item.oid]?.toString() || ''}
              onChangeText={(text) => {
                const sanitized = text.replace(/[^0-9.]/g, '');
                const match = sanitized.match(/^(\d*\.?\d{0,3})/);
                setEditedQuantities((prev) => ({
                  ...prev,
                  [item.oid]: match ? match[1] : '',
                }));
              }}
            />

            {/* Plus Button */}
            <TouchableOpacity
              style={styles.qtyButton}
              onPress={() =>
                setEditedQuantities((prev) => {
                  const current = parseFloat(prev[item.oid]) || 0;
                  const updated = current + 1;
                  return {
                    ...prev,
                    [item.oid]: updated.toFixed(3),
                  };
                })
              }
            >
              <Text style={styles.qtyButtonText}>＋</Text>
            </TouchableOpacity>

            <Text style={{ marginLeft: 6 }}>{item.unit}</Text>
          </View>

          {/* Price Display */}
          <Text style={styles.itemPrice}>
            Rs.{parseFloat(item.price).toFixed(2)}{' '}
            {parseFloat(item.price) !== parseFloat(item.old_price) && (
              <Text style={styles.oldPrice}>Rs.{parseFloat(item.old_price).toFixed(2)}</Text>
            )}
          </Text>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={() => updateQuantity(item)}
              style={styles.updateButton}
            >
              <Text style={styles.updateButtonText}>Update</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => removeItem(item.oid)}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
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
          <Link href={'/completeorder'} asChild>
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
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  qtyButton: {
    backgroundColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  qtyButtonText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginHorizontal: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 60,
    fontSize: 16,
    borderRadius: 4,
    textAlign: 'center',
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
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  updateButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  deleteButton: {
    marginLeft: 12,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: '#ff4d4d',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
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
