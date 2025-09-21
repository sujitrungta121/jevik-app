import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, Link } from 'expo-router';

const SearchScreen = () => {
    const { query } = useLocalSearchParams(); // Get search query from URL
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (query) {
            fetchSearchResults(query);
        }
    }, [query]);

    const fetchSearchResults = async (searchQuery) => {
        setLoading(true);

        const payload = new URLSearchParams({
            "search_val": searchQuery,
        });

        try {
            const response = await fetch(`https://api.jevikurja.com/Api/search/`, {
                method: 'POST',
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: payload.toString(),
            });

            const data = await response.json();
            if (data.status === 'success') {
                setProducts(data.list);
            } else {
                setProducts([]);
            }
        } catch (error) {
            console.error('Error fetching search results:', error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {loading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : products.length > 0 ? (
                <FlatList
                    data={products}
                    keyExtractor={(item) => item.product_id}
                    renderItem={({ item }) => (
                        <Link href={`/listing/${item.product_id}`} asChild>
                            <TouchableOpacity style={styles.productItem}>
                                <Image source={{ uri: item.image }} style={styles.productImage} />
                                <View>
                                    <Text style={styles.productTitle}>{item.name}</Text>
                                    
                                    {item.brand_name && (
                                      <Text style={styles.smallText}>{item.brand_name}</Text>
                                    )}
                                    <View style={styles.priceContainer}>
                                        <Text style={styles.productPrice}>${item.price}</Text>
                                        <Text style={styles.oldPrice}>${item.old_price}</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </Link>
                    )}
                />
            ) : (
                <View style={styles.noResults}>
                    <Text style={styles.noResultsText}>No products found</Text>
                </View>
            )}
        </View>
    );
};

export default SearchScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: 10,
        paddingTop: 10,
    },
    productItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    productImage: {
        width: 50,
        height: 50,
        marginRight: 10,
        borderRadius: 5,
    },
    productTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    productPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'green',
        marginRight: 8,
    },
    oldPrice: {
        fontSize: 14,
        color: '#888', // Gray color
        textDecorationLine: 'line-through', // Strikethrough effect
    },
    noResults: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noResultsText: {
        fontSize: 18,
        color: '#888',
        marginTop: 20,
    },
    smallText: {
    fontSize: 10, // or any smaller size you prefer
    color: '#666', // optional: lighter color for less emphasis
    marginBottom: 3
  },
});
