import React, { useEffect, useState } from "react";
import { API_BASE_URL } from '../../src';
import { 
  View, Text, FlatList, ActivityIndicator, StyleSheet, Image, TouchableOpacity 
} from "react-native";
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import AsyncStorage from "@react-native-async-storage/async-storage";

const PRODUCT_API_URL = API_BASE_URL+'/filterProductList/';

export default function ProductsPage () {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const LIMIT = 10;
  const { brand_id } = useLocalSearchParams();
  const [parentState,setParentState] = useState(null)

  const fetchProducts = async () => {
    if (loading || !hasMore) return;
    const parent_state = await AsyncStorage.getItem('parent_state');
    setParentState(parent_state)
    setLoading(true);
    const payload = new URLSearchParams({
      "brand_id": [brand_id],
      "limit": LIMIT.toString(),
      "offset": offset.toString(),
    });

    try {
      const response = await fetch(PRODUCT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString(),
      });
      // console.log(response,"ritnhe response")

      if (!response.ok) throw new Error("Failed to fetch products");

      const result = await response.json();
      if (result?.status === "success" && result?.products?.length) {
        setProducts((prev) => [...prev, ...result.products]);
        setOffset((prev) => prev + LIMIT);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('in the use effect')

    fetchProducts();
  }, []);

  const renderProduct = ({ item }) => {
    const price = (parentState === '41' || parentState === '0') ? item?.wb_price : item?.up_price;
    const old_price = (parentState === '41' || parentState === '0') ? item?.wb_old_price : item?.up_old_price;
    return (
    <Link href={`/listing/${item.product_id}`} asChild>
      <TouchableOpacity style={styles.productCard}>
        {/* Product Image */}
        <Image source={{ uri: item.image }} style={styles.productImage} />
        {/* Product Info */}
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          {item.brand_name && (
            <Text style={styles.smallText}>{item.brand_name}</Text>
          )}
          {/* Price Section */}
          <View style={styles.priceContainer}>
            <Text style={styles.price}>Rs.{price}</Text>

                      {price !== old_price && (
  <>
  <Text style={styles.oldPrice}>Rs.{old_price}</Text>


  </>
)}

            
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  )
}

  return (
    <>
      <Stack.Screen options={{ headerTransparent: false, headerTitle: "Products" }} />
      <View style={styles.container}>
        {products.length === 0 && !loading ? (
          <Text style={styles.noProductsText}>No products found</Text>
        ) : (
          <FlatList
            data={products}
            keyExtractor={(item) => item.product_id.toString()}
            renderItem={renderProduct}
            onEndReached={fetchProducts}
            onEndReachedThreshold={0.5}
            ListFooterComponent={loading && <ActivityIndicator size="small" />}
            numColumns={2} // Show products in 2 columns
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },

  productCard: {
    flex: 1,
    backgroundColor: "#fff",
    margin: 8,
    borderRadius: 8,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3, 
  },

  productImage: {
    width: "100%",
    height: 120,
    resizeMode: "contain",
    backgroundColor: "#f9f9f9",
  },

  productInfo: { padding: 10 },

  productName: { 
    fontSize: 16, 
    fontWeight: "bold", 
    color: "#333", 
    marginBottom: 5 
  },

  priceContainer: { 
    flexDirection: "row", 
    alignItems: "center" 
  },

  price: { 
    fontSize: 18, 
    fontWeight: "bold", 
    color: "#e53935", 
    marginRight: 6 
  },

  oldPrice: { 
    fontSize: 14, 
    textDecorationLine: "line-through", 
    color: "#888" 
  },

  noProductsText: {
    fontSize: 18,
    color: "#333",
    textAlign: "center",
    marginTop: 20,
  },
  smallText: {
    fontSize: 10, // or any smaller size you prefer
    color: '#666', // optional: lighter color for less emphasis
    marginBottom: 3
  },
});
