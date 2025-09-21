import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet,Image, Button, ActivityIndicator, ScrollView, Alert , FlatList, TouchableOpacity} from 'react-native';
import {Stack, useLocalSearchParams, useGlobalSearchParams, Link } from 'expo-router';
import RenderHtml from "react-native-render-html";
import AsyncStorage from '@react-native-async-storage/async-storage';
type Props = {}


const ListingDetailsd = (props: Props) => {

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
const [utoken, setUtoken] = useState();
  const {id} = useLocalSearchParams();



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
    }



  const fetchProductDetails = async () => {
    setLoading(true);

    const payload = new URLSearchParams({
        "product_id": id,
    });

    try {
      const response = await fetch('https://api.jevikurja.com/Api/productDetails/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded', // Correct content type
        },
        body: payload.toString(), // Use URL-encoded string
      });

      if (!response.ok) {
        throw new Error('Failed to fetch product details');
      }

      const data = await response.json();
      setProduct(data);
    } catch (error) {
      //Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    retrieveData();
    fetchProductDetails();
  }, []);


  const handleAddToCart = () => {

          //  const payload1 = new URLSearchParams({
          //    product_id: product.details.product_id,
          //    variant_id: product.details.selected_option_id,
          //    qty: 1,
          //    operator: '+',
          //  });
           const payload = {
              product_id: product.details.product_id,
             variant_id: product.details.selected_option_id,
             qty: 1,
             operator: '+',
           }
           console.log(payload,"printhe payload")

           setLoading(true);
           fetch('https://api.jevikurja.com/Api/addToCart/mobile/', {
           method: 'POST',
           headers: {
              Accept: "application/json",
              token: utoken,
             'Content-Type': 'application/x-www-form-urlencoded',
           },
           body: payload.toString(),

           }).then((response) => response.json())
                          .then((responseJson) => {
                            const tmStatus = responseJson.status;
                            if(tmStatus=='success'){

    Alert.alert(
      'Added to Cart',
      `${product.details.name} has been added to your cart!`,
      [{ text: 'OK' }]
    );



                            }else{
                               Alert.alert(
                               'Alert',
                               responseJson.status,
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

const {
    name,
    price,
    old_price,
    disc,
    image,
    details,
    related_products,
    selected_option_name,
  } = product;

  return (
    <>
    <Stack.Screen options={{
      headerTransparent : true,
      headerTitle:"",
    }} />
    <ScrollView style={styles.container}>
      {/* Product Image */}
      <Image source={{ uri: product.details.image }} style={styles.productImage} />

      {/* Product Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.productName}>{product.details.name}</Text>
        <Text style={styles.selectedOption}>{product.details.selected_option_name}</Text>

        <View style={styles.priceContainer}>
          <Text style={styles.newPrice}>Rs.{product.details.price}</Text>
          <Text style={styles.oldPrice}>Rs.{product.details.old_price}</Text>
          <Text style={styles.discount}>({product.details.disc}% off)</Text>
        </View>

        {/* Product Description */}
        <Text style={styles.sectionTitle}>Description</Text>
        <RenderHtml
          contentWidth={300}
          source={{ html: product.details.details }}
          baseStyle={styles.description}
        />

          {/* Add to Cart Button */}
          <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>

      

      {/* Related Products */}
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
  selectedOption: {
    fontSize: 16,
    color: "#666",
    marginBottom: 10,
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
});

export default ListingDetailsd;