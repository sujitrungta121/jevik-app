import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator, TouchableOpacity
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
//import { Stack, useLocalSearchParams, Link } from 'expo-router';
import { Stack, useLocalSearchParams, Link,useRouter } from 'expo-router';

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      retrieveData();
    }
  }, [isFocused]);

  const retrieveData = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        console.log("Retrieved token:", token); // Debug token
        fetchCartDetails(token);
      } else {
        console.error("Token not found");
      }
    } catch (error) {
      console.error("Error retrieving token:", error);
    }
  };

  const fetchCartDetails = async (token) => {
    const apiUrl = "https://api.jevikurja.com/Api/myOrders/mobile";

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          token: token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("API Response:", result); // Debug response

      if (result.status === "success") {
        setOrders(result.order_list || []);
      } else {
        console.error("API returned an error:", result);
      }
    } catch (error) {
      console.error("Error fetching cart details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Loading orders...</Text>
      </View>
    );
  }

  if (!orders.length) {
    return (
      <View style={styles.emptyContainer}>
        <Text>No orders found!</Text>
      </View>
    );
  }

  const renderOrderItem = ({ item }) => (
    <>
    <Stack.Screen options={{ title: 'Order List' }} />
    <View style={styles.orderCard}>
      <Text style={styles.orderId}>Order ID: {item.order_id}</Text>
      <Text style={styles.orderDate}>Date: {item.order_date}</Text>
      <Text style={styles.orderStatus}>Status: {item.status_name}</Text>
      <Text style={styles.orderTotal}>Grand Total: ₹{item.grand_total}</Text>

      <Text style={styles.productsHeader}>Products:</Text>
      {item.products.map((product) => (
        <View key={product.product_id} style={styles.productCard}>
<Link href={`/listing/${product.product_id}`} asChild>
                <TouchableOpacity>
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
          />
          <View style={styles.productDetails}>
            <Text style={styles.productName}>{product.product_name}</Text>
            <Text style={styles.productVariant}>
              Size : {product.variant_name}
            </Text>
           <Text style={styles.productVariant}>
            {parseFloat(product.count) % 1 === 0
              ? parseInt(product.count)
              : parseFloat(product.count)} {product.unit}
          </Text>
            <Text style={styles.productPrice}>₹{product.total_price}</Text>
          </View>
</TouchableOpacity>
              </Link>
        </View>
      ))}
    </View>
    </>
  );

  return (
    <FlatList
      data={orders}
      renderItem={renderOrderItem}
      keyExtractor={(item) => item.order_id.toString()}
      contentContainerStyle={styles.listContainer}
    />
  );
};

export default OrderList;

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  listContainer: {
    padding: 10,
    backgroundColor: "#f9f9f9",
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  orderId: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  orderDate: {
    fontSize: 14,
    color: "#555",
    marginVertical: 5,
  },
  orderStatus: {
    fontSize: 14,
    fontWeight: "600",
    color: "#007bff",
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 5,
    color: "#28a745",
  },
  productsHeader: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 10,
    color: "#555",
  },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingBottom: 10,
  },
  productImage: {
    width: 50,
    height: 50,
    borderRadius: 5,
    marginRight: 10,
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  productVariant: {
    fontSize: 12,
    color: "#555",
    marginVertical: 3,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#28a745",
  },
});
