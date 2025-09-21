import React, { useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../../src';
import {
  View,Dimensions,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ScrollView,
  ActivityIndicator,TouchableOpacity,
} from 'react-native';
import { Link, Stack, router,useRouter ,useLocalSearchParams} from "expo-router";
import Header from "@/components/Header";
import PagerView from "react-native-pager-view";
import AsyncStorage from '@react-native-async-storage/async-storage';
const windowWidth = Dimensions.get('window').width - 40;

type Props = {}

const HomeScreen = ({ listings }:Props) => {

const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const pagerRef = useRef<any>(null);
  const newsScrollRef = useRef<any>(null);
  const scrollPositionRef = useRef(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [utoken, setUtoken] = useState<string | null>(null);
  const [newsInfo,setNewInfo] = useState<string[]>([]);
  const [newsDate,setNewsDate] = useState<string>();
  const [parentState,setParentState] = useState<string | null>(null);

useEffect(() => {
  // Fetch data on mount
  retrieveData();
}, []);

useEffect(() => {
  // Fetch data when token is available
  if (utoken) {
    fetchData();
  }
}, [utoken, parentState]);

useEffect(() => {
  // Auto-slide logic for banners
  const bannerInterval = setInterval(() => {
    if (data?.banners?.length) {
      const nextIndex = (currentIndex + 1) % data.banners.length;
      setCurrentIndex(nextIndex);
      pagerRef.current?.setPage(nextIndex);
    }
  }, 3000);

  return () => clearInterval(bannerInterval);
}, [currentIndex, data]);

useEffect(() => {
  // Auto-scroll logic for news ticker - using scrollToIndex with delay
  if (newsInfo?.length > 1) {
    
    // Add a small delay to ensure FlatList is fully rendered
    const setupDelay = setTimeout(() => {
      let currentIndex = 0;
      
      const newsInterval = setInterval(() => {
        if (newsScrollRef.current) {
          currentIndex = (currentIndex + 1) % newsInfo.length;
          
          
          try {
            // First try scrollToIndex
            newsScrollRef.current.scrollToIndex({
              index: currentIndex,
              animated: true,
              viewPosition: 0.3, // Show item at 30% from left
            });
          } catch (error) {
            console.log("ScrollToIndex failed, trying scrollToOffset:", (error as Error).message);
            // Fallback to scrollToOffset
            const itemWidth = 140; // Approximate width including margins
            const offset = currentIndex * itemWidth;
            newsScrollRef.current.scrollToOffset({
              offset: offset,
              animated: true,
            });
          }
        } else {
        }
      }, 2000); // Scroll every 2 seconds
      
      // Store interval ID for cleanup
      newsScrollRef.current.scrollInterval = newsInterval;
    }, 1000); // Wait 1 second before starting auto-scroll

    return () => {
      console.log("Cleaning up news scroll");
      clearTimeout(setupDelay);
      if (newsScrollRef.current?.scrollInterval) {
        clearInterval(newsScrollRef.current.scrollInterval);
      }
    };
  }
}, [newsInfo]);


  const retrieveData = async () => {
       try {
        const token = await AsyncStorage.getItem('token');
        const parent_state = await AsyncStorage.getItem('parent_state');
        // console.log(token,'token being retrieved')
        setUtoken(token);
        setParentState(parent_state);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }




  const fetchData = async () => {
    const apiUrl = API_BASE_URL+'/dashboard/';

    try {
      console.log(utoken,"pirnthe u token")
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          token: utoken || '', // Custom header key and token value
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}), // Add body content if required by the API
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setData(result);
      const wb_news = result?.news?.text?.split(',');
      const up_news_array = result?.news?.up_news_text?.split(',');
      const newsArray = (parentState==='41' || parentState==='0') ? wb_news : up_news_array;
      setNewInfo(newsArray);
      setNewsDate(result?.news?.formatted_date);
    } catch (error) {
      console.error('Error fetching data in the index:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.error}>
        <Text>Failed to fetch data. Please try again later.</Text>
      </View>
    );
  }

const renderProduct = ({ item }) => {
  const stock = parseInt(item.stock);
   const price = (parentState === '41' || parentState === '0') ? item?.wb_price : item?.up_price;
    const old_price = (parentState === '41' || parentState === '0') ? item?.wb_old_price : item?.up_old_price;
  // if(item?.product_stock<=0)return null;
  return (
 <Link href={`/listing/${item.product_id}`} asChild>
      <TouchableOpacity
      style={styles.productCard}
    >
    
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <Text style={styles.productName}>{item.name}</Text>
      {item.brand_name && (
        <Text style={styles.smallText}>{item.brand_name}</Text>
      )}
      <Text style={styles.productPrice}>
        ₹{price}

          {price !== old_price && (
            <>
              <Text style={styles.oldPrice}>₹{old_price}</Text>
            </>
          )}
      </Text>
    
    </TouchableOpacity>
    </Link>
  )
   
};

  const renderCategory = ({ item }) => (
    // console.log(item,'item in the render category'),
   item?.products.length>0 &&  <View style={styles.categoryContainer}>
      <Link href={`/products/${item.category_id}`} asChild>
      <TouchableOpacity
            style={styles.categoryItem}
          >
      <Text style={styles.categoryTitle}>{item.category_name}</Text>
      </TouchableOpacity>
      </Link>
      <FlatList
        data={item.products}
        horizontal
        keyExtractor={(item) => item.product_id.toString()}
        renderItem={renderProduct}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
  const renderBanner = ({ item }) => (
    <Image
      source={{ uri: item.file_path }}
      style={styles.bannerImage}
      resizeMode="cover"
    />
  );

  const renderBrand = ({ item }) => (
    <View style={styles.brandCard}>
      <Link href={`/products?brand_id=${item.id}`} asChild>
      <TouchableOpacity>
        <Image source={{ uri: item.image }} style={styles.brandImage} />
        <Text style={styles.brandName}>{item.name}</Text>
      </TouchableOpacity>
    </Link>
    </View>
  );


  return (
    <ScrollView>
    
    <Stack.Screen options={{
      headerShown: true,
      header : ()=> <Header />
    }}/>
    
    {/* Scrollable Price Categories Header */}
   
      {newsInfo && newsInfo?.length>0 && <View style={styles.priceHeaderContainer}>
      <Text style={styles.priceHeaderTitle}>Date: {newsDate}</Text>
        <FlatList
          ref={newsScrollRef}
          data={newsInfo}
          keyExtractor={(item,index) => index.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          getItemLayout={(data, index) => ({
            length: 140,
            offset: 140 * index,
            index,
          })}
          initialScrollIndex={0}
          renderItem={({ item }) => (
            <TouchableOpacity 
              
              style={[
                styles.priceItem,
                { backgroundColor:  '#ffedea' } // Highlight first item
              ]}
            >
              <Text style={[
                styles.priceItemText,
                { color: '#ff6347' } // Accent color for first item
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
    </View>}

    <View style={styles.container}>
      {/* Banners */}
      {data?.banners && (
        <PagerView
          style={styles.pagerView}
          initialPage={0}
          ref={pagerRef}
          onPageSelected={(e) => setCurrentIndex(e.nativeEvent.position)}
        >
          {data.banners.map((banner, index) => (
            <View key={index}>
              <Image source={{ uri: banner.file_path }} style={styles.bannerImage} />
            </View>
          ))}
        </PagerView>
      )}

            {/* Brands */}
      <Text style={styles.sectionTitle}>Brands</Text>
      <FlatList
        data={data.brands}
        horizontal
        keyExtractor={(item) => item.id}
        renderItem={renderBrand}
        showsHorizontalScrollIndicator={false}
        style={styles.brandList}
      />

      
      {data?.details && (
        <FlatList
          data={data.details}
          keyExtractor={(item) => item.category_id.toString()}
          renderItem={renderCategory}
        />
      )}


    </View>
    </ScrollView>
    

  )
}

export default HomeScreen

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginHorizontal : 20,
  },
  priceHeaderContainer: {
    position: 'sticky',
    top: 0,
    paddingVertical: 4,
    backgroundColor: '#ff6347', // Matching your existing accent color
    borderBottomWidth: 1,
    borderBottomColor: '#ff5233',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    paddingHorizontal: 10,
  },
  priceHeaderTitle: {
    fontSize: 14,
    fontWeight: 'medium',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
    marginLeft: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  priceItem: {
    marginHorizontal: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginLeft: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    borderWidth: 0, // Remove border for a cleaner look
  },
  priceItemText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  brandCard: {
    alignItems: 'center',
  },
  categoryItem: {
    marginBottom: 5,
  },
  productImage: {
    width: "100%",
    height: 100,
    resizeMode: "cover",
    borderRadius: 10,
  },

  bannerImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
    borderRadius: 10,
    marginVertical: 10,
  },
  pagerView: {
    width: "100%",
    height: 200,
    marginVertical: 10,
  },
  brandImage: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    marginRight: 10,
    borderColor : '#8fbc8f',
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
    color:'#ff6347'
  },

  categoryContainer: {
    marginBottom: 20,
  },

  productCard: {
    width: 150,
    marginRight: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    overflow: "hidden",
    padding: 10,
    elevation: 3,
  },
  productName: {
    fontSize: 16,
    fontWeight: "bold",
    marginVertical: 5,
    color:'#696969'
  },
  productPrice: {
    fontSize: 14,
    color: "#4CAF50",
  },
  oldPrice: {
    textDecorationLine: "line-through",
    color: "#999",
  },
    categoryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color:'#ff6347'
  },
  brandList :{
    marginBottom:15,
  },
  brandName: {
  fontSize: 14,
  fontWeight: "bold",
  textAlign: "center",
  width: 80,
  flexWrap: "wrap",
  lineHeight: 18, // Adjust for better spacing
  color: "#333",
},
 smallText: {
    fontSize: 10, // or any smaller size you prefer
    color: '#666', // optional: lighter color for less emphasis
    marginBottom: 3
  },
})