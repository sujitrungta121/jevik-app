import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../src';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  ScrollView,
  Alert,
  FlatList,
  TouchableOpacity,
  TextInput
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Stack, useLocalSearchParams, Link } from 'expo-router';
import RenderHtml from "react-native-render-html";
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

type Props = {};

const ListingDetails = (props: Props) => {
  const [selectedPrice, setSelectedPrice] = useState('');
  const [oldPrice, setOldPrice] = useState<number | null>(null);
  const [discount, setDiscount] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState('TON');
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [utoken, setUtoken] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [stocks,setStocks] = useState(0);
  const [quantity, setQuantity] = useState("1");
  const [parentState, setParentState] = useState();
  const { id } = useLocalSearchParams();

  const formatPrice = (value: number) => {
    return value % 1 === 0 ? value.toString() : value.toFixed(2);
  };

  const updatePriceByUnit = (variant: any) => {
    if (!variant) return;

   console.log(variant,"printhe variant")
    const basePrice = Number((parentState==='41' || parentState==='0') ? (Number(product.details.wb_price) + Number(variant.wb_price)) : (product.details.up_price)+Number(variant.wb_price ?? 0));
    const baseOldPrice = Number((parentState==='41' || parentState==='0') ?  (Number(product.details.wb_old_price) + Number(variant.old_price)) : (product.details.up_old_price)+Number(variant.old_price));
    const baseDiscount = baseOldPrice > 0
  ? Math.round(((baseOldPrice - basePrice) / baseOldPrice) * 100)
  : 0;

    if (selectedUnit === 'KG') {
      console.log(basePrice, "base price");
      setSelectedPrice(formatPrice(basePrice / 1000));
      setOldPrice(Number(formatPrice(baseOldPrice / 1000)));
    } else {
      setSelectedPrice(formatPrice(basePrice));
      setOldPrice(Number(formatPrice(baseOldPrice)));
    }

    setDiscount(baseDiscount);
  };

  const handleVariantChange = (itemValue: any) => {
    console.log(itemValue, "selected variant");
    setSelectedVariant(itemValue);
    const selected = product.details.options.find((option: any) => option.id === itemValue);
    if (selected) {
      updatePriceByUnit(selected);
    }
  };

  /*const handleUnitChange = (itemValue: any) => {
    setSelectedUnit(itemValue);
    const selected = product?.details.options.find((option: any) => option.id === selectedVariant);
    if (selected) {
      updatePriceByUnit(selected);
    }
  };*/

  const handleUnitChange = (itemValue: any) => {
    setSelectedUnit(itemValue);

    if (selectedVariant) {
      const selected = product?.details.options.find((option: any) => option.id === selectedVariant);
      console.log(selected,"printhe selected variant")
      if (selected) {
        console.log(selected,"printhe selected")
      setStocks(Number(selected.stock));
        updatePriceByUnit(selected);
        return;
      }
    }

    console.log(product.details,"printhe product details")

    // Fallback to base product price if no variant is selected
    const basePrice = Number(parentState==='41' || parentState==='0') ? Number(product.details.wb_price ?? 0) : Number(product.details.up_price ?? 0);
    const baseOldPrice = Number(product.details.old_price ?? 0);
    const baseDiscount = baseOldPrice > 0
      ? Math.round(((baseOldPrice - basePrice) / baseOldPrice) * 100)
      : 0;

    if (itemValue === 'KG') {
      setSelectedPrice(formatPrice(basePrice / 1000));
      setOldPrice(Number(formatPrice(baseOldPrice / 1000)));
    } else {
      setSelectedPrice(formatPrice(basePrice));
      setOldPrice(Number(formatPrice(baseOldPrice)));
    }

    setDiscount(baseDiscount);
  };

  useEffect(() => {
    retrieveData();
    fetchProductDetails();
  }, []);

  useEffect(() => {
    // console.log(selectedVariant,"printhe product and variant")
    if (product && selectedVariant) {
      const selected = product.details.options.find((option: any) => option.id === selectedVariant);
      console.log(selected,"printhe selected variant")
      if (selected) {
        setStocks(Number(selected.stock));
        if(Number(selected.stock) === 0){
          Alert.alert("Out of Stock","The selected variant is out of stock. Please choose a different size or check back later.");
          setQuantity("0");
        }
        updatePriceByUnit(selected);
      }
    }
  }, [selectedUnit,product,selectedVariant]);

  const retrieveData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const parent_state = await AsyncStorage.getItem('parent_state');
      // console.log(parent_state,"printhe parent state")
      setUtoken(token ?? '');
      setParentState(parent_state);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductDetails = async () => {
    setLoading(true);
    console.log( id,"printhe product id")
    const payload = new URLSearchParams({ product_id: id });
    try {
      const response = await fetch(API_BASE_URL+'/productDetails/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: payload.toString(),
      });
      if (!response.ok) throw new Error('Failed to fetch product details');
      const data = await response.json();
      setProduct(data);
      let parent_state;
      if(!parentState){
        parent_state = await AsyncStorage.getItem('parent_state');
        console.log(parent_state,"printhe parent state")
        setParentState(parent_state);
      }
      const selectedPriceOnState = (parent_state==='41' || parent_state==='0') ? data.details.wb_price : data.details.up_price;
      const selectedOldPriceOnState = (parent_state==='41' || parent_state==='0') ? data.details.wb_old_price : data.details.up_old_price;
      setOldPrice(selectedOldPriceOnState);
      // console.log(parent_state,data.details.wb_price,data.details.up_price,"printhe prices")
      console.log(selectedPrice,selectedOldPriceOnState,"printhe prices")
      const baseDiscount = selectedOldPriceOnState > 0
      ? Math.round(((selectedPriceOnState - selectedOldPriceOnState) / selectedOldPriceOnState) * 100)
      : 0;
      setDiscount(baseDiscount);
      // setSelectedVariant("");
      setSelectedVariant(data.details.selected_option_id);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      Alert.alert("Error", "Please select a size before adding to cart");
      return;
    }
    console.log(parentState,"printhe parent state")
    const payload ={
      product_id: product.details.product_id,
      unit: selectedUnit,
      variant_id: selectedVariant,
      qty: quantity,
      operator: '+',
      state_id: (parentState === '0' || parentState === '41') ? '41' : parentState
    }
    console.log(payload,"printhe payload to be sent")

    const response = await axios.post(API_BASE_URL+'/addToCart/mobile/', payload, {
      headers: {
        'Content-Type': "application/json",
        token: utoken,
      },
    });

    console.log(response.data, "response from add to cart");

    setLoading(false);
    if(response.data.status === 'success') {
      Alert.alert('Added to Cart', `${product.details.name} has been added to your cart!`, [{ text: 'OK' }]);
    } else {
      Alert.alert('Error', response.data.message || 'Failed to add to cart', [{ text: 'OK' }]);
    }

    // fetch(API_BASE_URL+'/addToCart/mobile/', {
    //   method: 'POST',
    //   headers: {
    //     Accept: "application/json",
    //     token: utoken,
    //     // 'Content-Type': 'application/x-www-form-urlencoded',
    //   },
    //   body: JSON.stringify(payload),
    // })
    //   .then((response) =>{console.log(response.data); response.json()})
    //   .then((responseJson) => {
    //     console.log(responseJson, "response from add to cart");
    //     if (responseJson.status === 'success') {
    //       Alert.alert('Added to Cart', `${product.details.name} has been added to your cart!`, [{ text: 'OK' }]);
    //     } else {
    //       Alert.alert('Alert', responseJson.status, [{ text: 'OK' }]);
    //     }
    //   })
    //   .catch((error) => console.error(error))
    //   .finally(() => setLoading(false));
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
      <ScrollView style={styles.container}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.details.image }} style={styles.productImage} />
        </View>
        <View style={styles.detailsContainer}>
          <Text style={styles.productName}>{product.details.name}</Text>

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
            <Picker.Item label="Select Size" value="" />
            {product.details.options.map((variant) => (
              <Picker.Item key={variant.id} label={variant.option_name} value={variant.id} />
            ))}
          </Picker>

          <View style={styles.priceContainer}>
            <Text style={styles.newPrice}>Rs.{selectedPrice}</Text> 
            {selectedPrice !== String(oldPrice) && (
              <>
                {/* <Text style={styles.oldPrice}>Rs.{oldPrice}</Text> */}
                <Text style={styles.discount}>({discount}% off)</Text>
              </>
            )}
          </View>

          <Text style={styles.sectionTitle}>Description</Text>
          <RenderHtml contentWidth={300} source={{ html: product.details.details }} baseStyle={styles.description} />

          <View style={styles.quantityContainer}>
            {(stocks>0 && Number(quantity)>1) && <TouchableOpacity
              onPress={() => {
                const num = parseFloat(quantity) || 1;
                const updated = Math.max(num - 1, 1);
                setQuantity(updated.toFixed(3).replace(/\.?0+$/, ''));
              }}
              style={styles.quantityButton}
            >
              <Text style={styles.quantityText}>-</Text>
            </TouchableOpacity>}

            <TextInput
              style={styles.quantityInput}
              keyboardType="decimal-pad"
              value={quantity}
              onChangeText={(text) => {
                const cleaned = text.replace(/[^0-9.]/g, '');
                const valid = cleaned.match(/^(\d+)?(\.\d{0,3})?$/);
                if (valid) {
                  setQuantity(cleaned);
                }
              }}
              onBlur={() => {
                if (!quantity || isNaN(Number(quantity)) || Number(quantity) <= 0) {
                  setQuantity("1");
                }
              }}
            />

           {(stocks > 0 && Number(quantity) < stocks) && <TouchableOpacity
              onPress={() => {
                const num = parseFloat(quantity) || 1;
                const updated = num + 1;
                setQuantity(updated.toFixed(3).replace(/\.?0+$/, ''));
              }}
              style={styles.quantityButton}
            >
              <Text style={styles.quantityText}>+</Text>
            </TouchableOpacity>}
          </View>  

          <Text style={styles.sectionTitle}>Select Unit</Text>
          <Picker selectedValue={selectedUnit} onValueChange={handleUnitChange} style={styles.picker}>
            <Picker.Item label="TON" value="TON" />
            <Picker.Item label="KG" value="KG" />
          </Picker>

         {stocks>0 && <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>}

          <Text style={styles.sectionTitle}>Related Products</Text>
          <FlatList
            data={product.details.related_products}
            horizontal
            keyExtractor={(item) => item.product_id}
            renderItem={({ item }) => {
              
              return (
                <Link href={`/listing/${item.product_id}`} asChild>
                  <TouchableOpacity style={styles.relatedProduct}>
                    <Image source={{ uri: item.image }} style={styles.relatedImage} />
                    <Text style={styles.relatedName}>{item.name}</Text>
                      <Text style={styles.relatedPrice}>Rs.{(parentState==='41' || parentState==='0') ? item.wb_price : item.up_price}</Text>
                </TouchableOpacity>
              </Link>
            )}}
          />
        </View>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  imageContainer: { padding: 20 },
  productImage: { width: "100%", height: 300, resizeMode: "cover" },
  detailsContainer: { padding: 20 },
  productName: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  categoryBrandContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  categoryContainer: { flex: 1, backgroundColor: '#f4f4f4', borderRadius: 8, padding: 10, marginRight: 10 },
  categoryLabel: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  categoryName: { fontSize: 16, color: '#555' },
  priceContainer: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  newPrice: { fontSize: 20, fontWeight: "bold", color: "green" },
  oldPrice: { fontSize: 16, color: "#999", textDecorationLine: "line-through", marginLeft: 10 },
  discount: { fontSize: 16, color: "red", marginLeft: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginVertical: 10 },
  description: { fontSize: 16, lineHeight: 22 },
  relatedProduct: { marginRight: 15, alignItems: "center" },
  relatedImage: { width: 100, height: 100, resizeMode: "cover", borderRadius: 10 },
  relatedName: { fontSize: 14, fontWeight: "bold", marginTop: 5 },
  relatedPrice: { fontSize: 14, color: "green" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  addToCartButton: { backgroundColor: '#28a745', paddingVertical: 10, borderRadius: 5, alignItems: 'center', marginTop: 20 },
  addToCartText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  quantityContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  quantityButton: { padding: 10, backgroundColor: '#ddd', borderRadius: 5, marginHorizontal: 5 },
  quantityText: { fontSize: 18, fontWeight: 'bold' },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    width: 80,
    textAlign: 'center',
    fontSize: 16
  },
  picker: { backgroundColor: '#ddd' }
});

export default ListingDetails;
