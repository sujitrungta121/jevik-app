import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator, ScrollView, Alert, FlatList, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Stack, useLocalSearchParams, Link } from 'expo-router';
import RenderHtml from "react-native-render-html";
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = {};

const ListingDetails = (props: Props) => {

  const [selectedPrice, setSelectedPrice] = useState();
  const [oldPrice, setOldPrice] = useState<number | null>(null);  // Add oldPrice stat
const [discount, setDiscount] = useState<number | null>(null);  // Add oldPrice stat


  const handleVariantChange = (itemValue: any) => {
    setSelectedVariant(itemValue);
    const selected = product.details.options.find((option: any) => option.id === itemValue);
    if (selected) {
      setSelectedPrice(selected.price);  // Update selected price
      setOldPrice(selected.old_price);  // Update old price for the selected variant
      setDiscount(selected.disc);
    }
  };


  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [utoken, setUtoken] = useState();
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { id } = useLocalSearchParams();

  useEffect(() => {

    retrieveData();
    fetchProductDetails();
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
  };

  const fetchProductDetails = async () => {
    setLoading(true);
    const payload = new URLSearchParams({ "product_id": id });
    try {
      const response = await fetch('https://api.jevikurja.com/Api/productDetails/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload.toString(),
      });
      if (!response.ok) throw new Error('Failed to fetch product details');
      const data = await response.json();
      setProduct(data);
      setSelectedPrice(data.details.price);
      setOldPrice(data.details.old_price);
      setDiscount(data.details.disc);
      setSelectedVariant(data.details.selected_option_id);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!selectedVariant) {
      Alert.alert("Error", "Please select a variant before adding to cart");
      return;
    }
    const payload1 = new URLSearchParams({
      product_id: product.details.product_id,
      variant_id: selectedVariant,
      qty: quantity,
      operator: '+',
    });
    setLoading(true);
    fetch('https://api.jevikurja.com/Api/addToCart/mobile/', {
      method: 'POST',
      headers: {
        Accept: "application/json",
        token: utoken,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: payload1.toString(),
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson.status === 'success') {
          Alert.alert('Added to Cart', `${product.details.name} has been added to your cart!`, [{ text: 'OK' }]);
        } else {
          Alert.alert('Alert', responseJson.status, [{ text: 'OK' }]);
        }
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text>No product details available</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerTransparent: true, headerTitle: "" }} />
      <ScrollView style={styles.container}>
        <View style={styles.imageContainer}>
        <Image source={{ uri: product.details.image }} style={styles.productImage} />
        </View>
        <View style={styles.detailsContainer}>
        
          <Text style={styles.productName}>{product.details.name}</Text>


          
          {/* Category and Brand Section side by side */}
          <View style={styles.categoryBrandContainer}>
            <View style={styles.categoryContainer}>
              <Text style={styles.categoryLabel}>Category:</Text>
              <Text style={styles.categoryName}>{product.details.category_name}</Text>
            </View>

            <View style={styles.categoryContainer}>
              <Text style={styles.categoryLabel}>Brand:</Text>
              <Text style={styles.categoryName}>{product.details.brand_name}</Text>
            </View>
          </View>



          <Text style={styles.sectionTitle}>Select Size</Text>
          <Picker
  selectedValue={selectedVariant}
  onValueChange={handleVariantChange}
  style={styles.picker}
>
  {product.details.options.map((variant) => (
    <Picker.Item key={variant.id} label={variant.option_name} value={variant.id} />
  ))}
</Picker>
{/*          <View style={styles.priceContainer}>
            <Text style={styles.newPrice}>Rs.{product.details.price}</Text>
            <Text style={styles.oldPrice}>Rs.{product.details.old_price}</Text>
            <Text style={styles.discount}>({product.details.disc}% off)</Text>
          </View>*/}

          <View style={styles.priceContainer}>
<Text style={styles.newPrice}>Rs.{selectedPrice}</Text>

{selectedPrice !== oldPrice && (
  <>
    <Text style={styles.oldPrice}>Rs.{oldPrice}</Text>
    <Text style={styles.discount}>({discount}% off)</Text>
  </>
)}
  
</View>


          <Text style={styles.sectionTitle}>Description</Text>
          <RenderHtml contentWidth={300} source={{ html: product.details.details }} baseStyle={styles.description} />
                    <View style={styles.quantityContainer}>
            <TouchableOpacity onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.quantityButton}>
              <Text style={styles.quantityText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantityValue}>{quantity}</Text>
            <TouchableOpacity onPress={() => setQuantity(quantity + 1)} style={styles.quantityButton}>
              <Text style={styles.quantityText}>+</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>Related Products</Text>

          <FlatList
            data={product.details.related_products}
            horizontal
            keyExtractor={(item) => item.product_id}
            renderItem={({ item }) => (
              <Link href={`/listing/${item.product_id}`} asChild>
                <TouchableOpacity style={styles.relatedProduct}>
                  <Image source={{ uri: item.image }} style={styles.relatedImage} />
                  <Text style={styles.relatedName}>{item.name}</Text>
                  <Text style={styles.relatedPrice}>Rs.{item.price}</Text>
                </TouchableOpacity>
              </Link>
            )}
          />
        </View>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  imageContainer:{
    padding:20,
  },
  productImage: {
    width: "100%",
    height: 300,
    resizeMode: "cover",
    
  },
  detailsContainer: {
    padding: 20,
  },
  productName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  categoryBrandContainer: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 20,
  },
  categoryContainer: {
    flex: 1, 
    backgroundColor: '#f4f4f4',
    borderRadius: 8,
    padding: 10,
    marginRight: 10, // Add margin between category and brand
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  categoryName: {
    fontSize: 16,
    color: '#555',
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  newPrice: {
    fontSize: 20,
    fontWeight: "bold",
    color: "green",
  },
  oldPrice: {
    fontSize: 16,
    color: "#999",
    textDecorationLine: "line-through",
    marginLeft: 10,
  },
  discount: {
    fontSize: 16,
    color: "red",
    marginLeft: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
  },
  relatedProduct: {
    marginRight: 15,
    alignItems: "center",
  },
  relatedImage: {
    width: 100,
    height: 100,
    resizeMode: "cover",
    borderRadius: 10,
  },
  relatedName: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 5,
  },
  relatedPrice: {
    fontSize: 14,
    color: "green",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  addToCartButton: {
    backgroundColor: '#28a745',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 20,
  },
  addToCartText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantityContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  quantityButton: { padding: 10, backgroundColor: '#ddd', borderRadius: 5, marginHorizontal: 5 },
  quantityText: { fontSize: 18, fontWeight: 'bold' },
  quantityValue: { fontSize: 18, fontWeight: 'bold' },
  picker : {backgroundColor: '#ddd'}
});

export default ListingDetails;
