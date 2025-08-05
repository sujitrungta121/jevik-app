import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useRouter } from 'expo-router';

const Header = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const handleSearch = () => {
        if (searchQuery.trim()) {
            router.push(`/search?query=${searchQuery}`);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.imagecontainer}>
                <Image
                    source={{ uri: 'https://api.jevikurja.com/frontend/assets/images/jevik-logo2.png' }}
                    style={styles.image}
                />
            </View>
            <View style={styles.searchbar}>
                <Ionicons name='search-outline' size={20} color='grey' style={{ marginRight: 5 }} />
                <TextInput
                    placeholder="Search..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearch} // Search on Enter
                    style={styles.input}
                />
                <TouchableOpacity onPress={handleSearch}>
                    <Ionicons name="arrow-forward-circle" size={24} color="grey" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default Header;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingBottom: 5,
        gap: 15
    },
    logo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#9acd32',
    },
    searchbar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'aliceblue',
        borderRadius: 5,
        paddingVertical: 4,
        paddingHorizontal: 10,
        marginTop: 5
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    image: {
        width: 35, 
        height: 35,
    },
    imagecontainer: {
        padding: 5,
        width: 40,  // You can adjust this based on your design needs
        height: 40, // This ensures the image has enough space to display fully
        justifyContent: 'center', // Centers the image vertically and horizontally
        alignItems: 'center',
    }
});
